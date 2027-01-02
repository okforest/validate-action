import { readFileSync } from "node:fs"
import { appendFile, mkdir, readFile, stat, writeFile } from "node:fs/promises"
import { join, resolve } from "node:path"
import * as core from "@actions/core"
import { parseTree } from "@okforest/okf"
import { readTreeFiles } from "@okforest/okf/node"
import {
  type D2Module,
  type DiagramLoaders,
  type Finding,
  type MermaidModule,
  type ReportFinding,
  relaxedSummary,
  toReport,
  type ValidateOptions,
  type ValidationReport,
  validate,
} from "@okforest/validate"
import { type Change, type ChangeEvent, type Compared, compareWithBase, NoBase } from "./base.js"
import { type FailOn, type Inputs, readInputs } from "./inputs.js"
import { linksFromEnvironment, workspacePath } from "./locations.js"
import { type SecretsScan, scanSecrets } from "./secrets.js"
import { secretsMarkdown, summaryMarkdown } from "./summary.js"

/** The action's own name and version, as the JSON report records them. */
export const TOOL = {
  name: "okforest/validate-action",
  version: (
    JSON.parse(readFileSync(new URL("../package.json", import.meta.url), "utf8")) as {
      version: string
    }
  ).version,
}

const DIAGRAM_RULES = [
  "okforest/d2-syntax",
  "okforest/mermaid-syntax",
  "okforest/diagram-unchecked",
]

export interface RunOptions {
  /** Diagram engines; defaults to the D2 and Mermaid shipped with the action. */
  diagrams?: DiagramLoaders
  /** The secrets scan, given the tree's folder; defaults to Betterleaks, downloaded on demand. */
  scan?: (tree: string) => Promise<SecretsScan>
  env?: NodeJS.ProcessEnv
  /** The workspace the `path` input is relative to; defaults to the current directory. */
  workspace?: string
}

/** The action: scan for secrets, validate the tree, then annotate, summarize, report, and pass or fail. */
export async function run(options: RunOptions = {}): Promise<void> {
  try {
    await validateTree(options)
  } catch (error) {
    core.setFailed(error instanceof Error ? error.message : String(error))
  }
}

async function validateTree(options: RunOptions): Promise<void> {
  const env = options.env ?? process.env
  const workspace = options.workspace ?? process.cwd()
  const inputs = readInputs((name) => core.getInput(name))
  const root = resolve(workspace, inputs.path)
  const info = await stat(root).catch(() => undefined)
  if (!info?.isDirectory()) {
    throw new Error(`No such directory: ${inputs.path} (the path input is the tree's root folder).`)
  }

  // First, and alone when it finds anything: validation's messages can quote a
  // page's values, which would copy a secret into the log.
  if (inputs.secretsScan) {
    const scan =
      options.scan ??
      ((tree) => scanSecrets(tree, { env, warn: (message) => core.warning(message) }))
    const found = await scan(root)
    if (found.secrets.length > 0) {
      await reportSecrets(found, inputs, workspace, env)
      return
    }
    core.info("No secrets found.")
  }

  const files = await readTreeFiles(root)
  const validating: ValidateOptions = {
    now: new Date(),
    diagrams: options.diagrams ?? {
      d2: () => import("@d2lang/d2") as Promise<D2Module>,
      mermaid: () => import("mermaid") as Promise<MermaidModule>,
    },
    ...(inputs.diagrams
      ? {}
      : { severity: Object.fromEntries(DIAGRAM_RULES.map((id) => [id, "off"])) }),
  }
  const result = await validate(parseTree(files), validating)
  const event = await readEvent(env)
  const change = inputs.enforce === "new" ? changeOf(env, event) : undefined
  const compared =
    change && result.findings.length > 0
      ? await compare(() =>
          compareWithBase(root, change, files, result.findings, fails(inputs.failOn), validating),
        )
      : undefined
  const report = toReport(
    { ...result, ...(compared ? { findings: compared.findings } : {}) },
    { tool: TOOL, path: inputs.path },
  )
  const toWorkspace = workspacePath(workspace, inputs.path)

  const reportPath = await writeReport(report, env)
  core.setOutput("ok", String(report.summary.ok))
  core.setOutput("errors", String(report.summary.errors))
  core.setOutput("warnings", String(report.summary.warnings))
  core.setOutput("infos", String(report.summary.infos))
  core.setOutput("report", reportPath)

  if (inputs.annotations) {
    for (const finding of report.findings) {
      if (!finding.existing) annotate(finding, toWorkspace(finding.file))
    }
  }
  if (inputs.summary && env.GITHUB_STEP_SUMMARY) {
    const links = linksFromEnvironment(env, event)
    await appendFile(
      env.GITHUB_STEP_SUMMARY,
      summaryMarkdown(report, {
        toWorkspace,
        compared: compared !== undefined,
        ...(links ? { links } : {}),
      }),
    )
  }

  core.info(totals(report))
  if (compared) {
    const added = report.findings.filter((finding) => !finding.existing).length
    core.info(
      `${added} of them new since ${compared.base.slice(0, 7)}, which this was compared with.`,
    )
    if (compared.byNewRules > 0) core.warning(rulesWarning(compared.byNewRules))
  }
  const relaxed = relaxedSummary(report.adjusted)
  if (relaxed) core.info(relaxed)
  const failure = failureMessage(report, inputs.failOn)
  if (failure) core.setFailed(failure)
}

/** The change a run checks, or undefined when it checks the tree as it is. */
function changeOf(env: NodeJS.ProcessEnv, event: ChangeEvent | undefined): Change | undefined {
  const name = env.GITHUB_EVENT_NAME
  return event && (name === "pull_request" || name === "merge_group") ? { name, event } : undefined
}

/** The comparison, or undefined, with a warning, when there's nothing to compare with. */
async function compare(comparing: () => Promise<Compared>): Promise<Compared | undefined> {
  try {
    return await comparing()
  } catch (error) {
    if (!(error instanceof NoBase)) throw error
    core.warning(
      "Every finding counts, not only new ones: the branch this is going into wasn't checked out to compare with. Set fetch-depth: 0 on actions/checkout.",
    )
    return undefined
  }
}

const rulesWarning = (count: number) =>
  `The change to the tree's rules leaves ${plural(count, "problem")} on pages that had none by the old ones. They don't fail this run, but will fail the next one that checks the whole tree, such as the push that merges this.`

/** Annotate, summarize, and fail, whatever `fail-on` says, without the secrets' values. */
async function reportSecrets(
  { secrets, repository }: SecretsScan,
  inputs: Inputs,
  workspace: string,
  env: NodeJS.ProcessEnv,
): Promise<void> {
  const toWorkspace = workspacePath(workspace, repository)
  core.setOutput("ok", "false")
  for (const secret of secrets) {
    const text = `${secret.description} (${secret.rule}), in commit ${secret.commit.slice(0, 7)}`
    const file = toWorkspace(secret.path)
    if (inputs.annotations) {
      core.error(`${text}. ${SECRET_ADVICE}`, {
        title: "Secret found",
        file,
        startLine: secret.line,
      })
    } else {
      core.info(`${file}:${secret.line}: ${text}`)
    }
  }
  if (inputs.summary && env.GITHUB_STEP_SUMMARY) {
    const links = linksFromEnvironment(env, undefined)
    await appendFile(
      env.GITHUB_STEP_SUMMARY,
      secretsMarkdown(secrets, { advice: SECRET_ADVICE, ...(links ? { links } : {}) }),
    )
  }
  core.setFailed(
    `Found ${plural(secrets.length, "secret")} in the repository or its history, so ${inputs.path} was not validated.`,
  )
}

const SECRET_ADVICE =
  "Replace it with a new one wherever it's used: deleting it here isn't enough, since it stays in the Git history. Not a secret? See https://github.com/okforest/validate-action#false-positives"

const ANNOTATE = { error: core.error, warning: core.warning, info: core.notice } as const

/** One annotation per finding, titled with its rule, and ending with the
 * rule's documentation page. */
function annotate(finding: ReportFinding, file: string): void {
  ANNOTATE[finding.severity](`${finding.message}\n\nRule docs: ${finding.docs}`, {
    title: finding.ruleId,
    file,
    ...(finding.line === undefined ? {} : { startLine: finding.line }),
    ...(finding.column === undefined ? {} : { startColumn: finding.column }),
  })
}

/** Whether a finding fails the step under `fail-on`. */
const fails =
  (failOn: FailOn) =>
  ({ severity }: Pick<Finding, "severity">) =>
    failOn !== "never" && (severity === "error" || (failOn === "warning" && severity === "warning"))

/** Why the step fails under `fail-on`, or undefined when it passes: what was
 * there before the change doesn't count. */
export function failureMessage(report: ValidationReport, failOn: FailOn): string | undefined {
  const failing = report.findings.filter((f) => !f.existing && fails(failOn)(f))
  const errors = failing.filter((f) => f.severity === "error").length
  const added = report.findings.some((f) => f.existing) ? "new " : ""
  if (errors > 0) return `OKForest found ${plural(errors, `${added}error`)} in ${report.path}.`
  if (failing.length > 0) {
    return `OKForest found ${plural(failing.length, `${added}warning`)} in ${report.path} (fail-on: warning).`
  }
  return undefined
}

function totals({ summary, path }: ValidationReport): string {
  return `${plural(summary.errors, "error")}, ${plural(summary.warnings, "warning")}, and ${summary.infos} info in ${path} (${plural(summary.concepts, "concept")}, ${plural(summary.files, "file")})`
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`

/** Writes the report under RUNNER_TEMP, one file per step, and returns its path. */
async function writeReport(report: ValidationReport, env: NodeJS.ProcessEnv): Promise<string> {
  const dir = join(env.RUNNER_TEMP ?? process.cwd(), "okforest-validate")
  await mkdir(dir, { recursive: true })
  const step = (env.GITHUB_ACTION ?? "report").replace(/[^\w.-]/g, "_")
  const path = join(dir, `${step}.json`)
  await writeFile(path, `${JSON.stringify(report, null, 2)}\n`)
  return path
}

async function readEvent(env: NodeJS.ProcessEnv) {
  if (!env.GITHUB_EVENT_PATH) return undefined
  try {
    return JSON.parse(await readFile(env.GITHUB_EVENT_PATH, "utf8"))
  } catch {
    return undefined
  }
}
