import { mkdir, mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import type { D2Module, MermaidModule, ValidationReport } from "@okforest/validate"
import { failureMessage, type RunOptions, run, TOOL } from "../src/main.js"

const workspace = fileURLToPath(new URL("..", import.meta.url))
const diagrams = {
  d2: () => import("@d2lang/d2") as Promise<D2Module>,
  mermaid: () => import("mermaid") as Promise<MermaidModule>,
}

interface Run {
  stdout: string[]
  outputs: Record<string, string>
  summary: string
  report: ValidationReport
  exitCode: typeof process.exitCode
}

/** Run the action as GitHub would: inputs and files through the environment. */
async function act(
  inputs: Record<string, string>,
  options: {
    tree?: string
    env?: Record<string, string>
    defaultDiagrams?: boolean
    scan?: RunOptions["scan"]
  } = {},
): Promise<Run> {
  const temp = await mkdtemp(join(tmpdir(), "validate-action-"))
  const files = { output: join(temp, "output"), summary: join(temp, "summary") }
  await writeFile(files.output, "")
  await writeFile(files.summary, "")
  const env = {
    GITHUB_OUTPUT: files.output,
    GITHUB_STEP_SUMMARY: files.summary,
    GITHUB_ACTION: "__okforest_validate",
    GITHUB_SERVER_URL: "https://github.com",
    GITHUB_REPOSITORY: "acme/knowledge",
    GITHUB_SHA: "abc123",
    GITHUB_EVENT_PATH: join(temp, "missing-event.json"),
    RUNNER_TEMP: temp,
    ...Object.fromEntries(Object.entries(inputs).map(([k, v]) => [`INPUT_${k.toUpperCase()}`, v])),
    ...options.env,
  }
  for (const [key, value] of Object.entries(env)) vi.stubEnv(key, value)
  const stdout: string[] = []
  vi.spyOn(process.stdout, "write").mockImplementation((chunk) => {
    stdout.push(String(chunk).trimEnd())
    return true
  })
  process.exitCode = undefined
  await run({
    ...(options.defaultDiagrams ? {} : { diagrams }),
    scan: options.scan ?? (async () => ({ secrets: [], repository: workspace })),
    workspace: options.tree ?? workspace,
  })
  const exitCode = process.exitCode
  process.exitCode = undefined
  vi.restoreAllMocks()

  const outputs: Record<string, string> = {}
  for (const m of (await readFile(files.output, "utf8")).matchAll(
    /^(\w+)<<(\S+)\n([\s\S]*?)\n\2$/gm,
  )) {
    outputs[m[1] as string] = m[3] as string
  }
  const report = outputs.report
    ? (JSON.parse(await readFile(outputs.report, "utf8")) as ValidationReport)
    : (undefined as unknown as ValidationReport)
  return { stdout, outputs, summary: await readFile(files.summary, "utf8"), report, exitCode }
}

afterEach(() => vi.unstubAllEnvs())

describe("the action", () => {
  it("annotates, summarizes, reports, and fails on errors", async () => {
    const result = await act({ path: "fixtures/broken" })
    expect(
      result.stdout.filter((line) => line.startsWith("::") && !line.startsWith("::debug")),
    ).toEqual([
      "::warning title=okf/description,file=fixtures/broken/diagrams.md,line=1,col=1::No `description`: index entries, search snippets, and previews use it.%0A%0ARule docs: https://www.okforest.ai/docs/rules/okf/description/",
      "::error title=okforest/d2-syntax,file=fixtures/broken/diagrams.md,line=10,col=1::D2 syntax error: connection missing destination%0A%0ARule docs: https://www.okforest.ai/docs/rules/okforest/d2-syntax/",
      "::error title=okforest/d2-syntax,file=fixtures/broken/diagrams.md,line=10,col=8::D2 syntax error: maps must be terminated with }%0A%0ARule docs: https://www.okforest.ai/docs/rules/okforest/d2-syntax/",
      "::error title=okforest/mermaid-syntax,file=fixtures/broken/diagrams.md,line=15,col=8::Mermaid syntax error: Expected a node id, got the end of the text.%0A%0ARule docs: https://www.okforest.ai/docs/rules/okforest/mermaid-syntax/",
      "::warning title=okf/broken-link,file=fixtures/broken/diagrams.md,line=18,col=10::`missing.md` does not exist in this tree.%0A%0ARule docs: https://www.okforest.ai/docs/rules/okf/broken-link/",
      "::warning title=okforest/okf-version-current,file=fixtures/broken/index.md,line=2,col=1::This tree declares OKF 0.2; 0.3 is current. Move when you're ready: declare `okf_version: \"0.3\"` and fix what's then reported (how: https://www.okforest.ai/docs/guides/upgrade-to-okf-0-3/).%0A%0ARule docs: https://www.okforest.ai/docs/rules/okforest/okf-version-current/",
      "::warning title=okf/description,file=fixtures/broken/no-type.md,line=1,col=1::No `description`: index entries, search snippets, and previews use it.%0A%0ARule docs: https://www.okforest.ai/docs/rules/okf/description/",
      "::error title=okf/type,file=fixtures/broken/no-type.md,line=1,col=1::Missing `type`, the one required key.%0A%0ARule docs: https://www.okforest.ai/docs/rules/okf/type/",
      "::error::OKForest found 4 errors in fixtures/broken.",
    ])
    expect(result.stdout).toContain(
      "4 errors, 4 warnings, and 0 info in fixtures/broken (2 concepts, 3 files)",
    )
    expect(result.exitCode).toBe(1)
    expect(result.outputs).toEqual({
      ok: "false",
      errors: "4",
      warnings: "4",
      infos: "0",
      report: join(process.env.RUNNER_TEMP ?? "", "okforest-validate", "__okforest_validate.json"),
    })
    expect(result.report).toMatchObject({
      schemaVersion: 1,
      tool: TOOL,
      path: "fixtures/broken",
      summary: { ok: false, errors: 4, warnings: 4, infos: 0, concepts: 2, files: 3 },
    })
    expect(result.report.findings).toHaveLength(8)
    expect(result.summary).toContain("❌ 4 errors, 4 warnings, 0 info · 2 concepts in 3 files")
    expect(result.summary).toContain(
      "[fixtures/broken/no-type.md:1:1](https://github.com/acme/knowledge/blob/abc123/fixtures/broken/no-type.md#L1)",
    )
    expect(result.summary).toContain("[`okf/type`](https://www.okforest.ai/docs/rules/okf/type/)")
  })

  it("passes a clean tree", async () => {
    const result = await act({ path: "fixtures/clean" })
    expect(result.exitCode).toBeUndefined()
    expect(result.outputs.ok).toBe("true")
    expect(result.stdout.filter((line) => /^::(error|warning|notice)/.test(line))).toEqual([])
    expect(result.summary).toContain("✅ No problems")
  })

  it("checks a tree by the rules its settings choose, and says what they relax", async () => {
    const tree = await mkdtemp(join(tmpdir(), "validate-action-rules-"))
    await mkdir(join(tree, ".okforest"))
    await writeFile(
      join(tree, "index.md"),
      '---\nokf_version: "0.3"\n---\n\n# Acme\n\n* [Churn](churn.md)\n',
    )
    await writeFile(
      join(tree, "churn.md"),
      "---\ntype: Metric\ndescription: Customers lost.\n---\n\n[Old](old.md)\n",
    )
    const settings = join(tree, ".okforest", "settings.yaml")
    await writeFile(settings, "rules:\n  okf/broken-link: error\n")
    const raised = await act({}, { tree })
    expect(raised.outputs).toMatchObject({ ok: "false", errors: "1" })
    expect(raised.summary).not.toContain("relaxed")

    await writeFile(settings, "rules:\n  okf/broken-link: off\n")
    const off = await act({}, { tree })
    expect(off.exitCode).toBeUndefined()
    expect(off.report.findings.map((f) => f.ruleId)).not.toContain("okf/broken-link")
    expect(off.report.adjusted).toEqual([
      { ruleId: "okf/broken-link", defaultSeverity: "warning", severity: "off" },
    ])
    const relaxed = "1 rule relaxed in .okforest/settings.yaml (1 off)"
    expect(off.stdout).toContain(relaxed)
    expect(off.summary).toContain(relaxed)
  })

  it("never fails with fail-on: never", async () => {
    const result = await act({ path: "fixtures/broken", "fail-on": "never" })
    expect(result.exitCode).toBeUndefined()
    expect(result.outputs.errors).toBe("4")
  })

  it("fails on warnings with fail-on: warning", async () => {
    const tree = await mkdtemp(join(tmpdir(), "tree-"))
    await writeFile(join(tree, "a.md"), "---\ntype: note\ntitle: A\n---\n\n# A\n")
    const result = await act({ path: ".", "fail-on": "warning" }, { tree })
    expect(result.outputs.ok).toBe("true")
    expect(result.exitCode).toBe(1)
    expect(result.stdout).toContain("::error::OKForest found 1 warning in . (fail-on: warning).")
  })

  it("skips diagram checks with diagrams: false", async () => {
    const result = await act({ path: "fixtures/broken", diagrams: "false" })
    expect(result.report.findings.map((f) => f.ruleId)).not.toContain("okforest/d2-syntax")
    expect(result.report.findings.map((f) => f.ruleId)).not.toContain("okforest/mermaid-syntax")
    expect(result.outputs.errors).toBe("1")
  })

  it("leaves out annotations and the summary when asked", async () => {
    const result = await act({ path: "fixtures/broken", annotations: "false", summary: "false" })
    expect(result.stdout.filter((line) => line.startsWith("::error title="))).toEqual([])
    expect(result.summary).toBe("")
    expect(result.exitCode).toBe(1)
  })

  it("links to the pull request's head commit", async () => {
    const temp = await mkdtemp(join(tmpdir(), "event-"))
    const event = join(temp, "event.json")
    await writeFile(event, JSON.stringify({ pull_request: { head: { sha: "head456" } } }))
    const result = await act({ path: "fixtures/broken" }, { env: { GITHUB_EVENT_PATH: event } })
    expect(result.summary).toContain("/blob/head456/fixtures/broken/no-type.md#L1")
  })

  it("checks Mermaid with the bundled engine by default", async () => {
    const tree = await mkdtemp(join(tmpdir(), "tree-"))
    const concept = "---\ntype: note\ntitle: A\n---\n\n```mermaid\ngraph TD\n  A -->\n```\n"
    await writeFile(join(tree, "a.md"), concept)
    const result = await act({ path: "." }, { tree, defaultDiagrams: true })
    expect(result.report.findings.map((f) => f.ruleId)).toContain("okforest/mermaid-syntax")
  })

  it("checks pie charts and git graphs with the bundled engine too", async () => {
    const tree = await mkdtemp(join(tmpdir(), "tree-"))
    const mermaid = (source: string) => `\`\`\`mermaid\n${source}\n\`\`\``
    const body = [
      mermaid('pie title Pets\n  "Dogs" : 3'),
      mermaid("gitGraph\n  commit\n  branch dev\n  commit"),
      mermaid('pie title Pets\n  "Cats" 2'),
    ].join("\n\n")
    await writeFile(join(tree, "a.md"), `---\ntype: note\ntitle: A\n---\n\n${body}\n`)
    const result = await act({ path: "." }, { tree, defaultDiagrams: true })
    const diagrams = result.report.findings.filter((f) =>
      /^okforest\/(mermaid|diagram)/.test(f.ruleId),
    )
    expect(diagrams.map((f) => `${f.line}:${f.column} ${f.ruleId}`)).toEqual([
      "20:10 okforest/mermaid-syntax",
    ])
  })

  it("checks D2 as D2 v0.12 reads it", async () => {
    const tree = await mkdtemp(join(tmpdir(), "tree-"))
    const d2 = (source: string) => `\`\`\`d2\n${source}\n\`\`\``
    const body = [
      d2("Orders.place.shape: port\nStore -> Orders.place"),
      d2("a -> b\n(a -> b)[0] -> c"),
      d2("layout -> b"),
    ].join("\n\n")
    await writeFile(join(tree, "a.md"), `---\ntype: note\ntitle: A\n---\n\n${body}\n`)
    const result = await act({ path: "." }, { tree })
    const d2Findings = result.report.findings.filter((f) => f.ruleId === "okforest/d2-syntax")
    expect(d2Findings.map((f) => `${f.line} ${f.message}`)).toEqual([
      expect.stringMatching(/^17 D2 syntax error: reserved keywords are prohibited in edges/),
    ])
  })

  it("warns about the diagrams setting OKForest no longer reads", async () => {
    const tree = await mkdtemp(join(tmpdir(), "tree-"))
    await mkdir(join(tree, ".okforest"))
    await writeFile(
      join(tree, ".okforest/settings.yaml"),
      "name: Acme\ndiagrams:\n  mermaid:\n    renderer: pele\n",
    )
    await writeFile(join(tree, "a.md"), "---\ntype: note\ntitle: A\n---\n\nA note.\n")
    const result = await act({ path: "." }, { tree })
    const settings = result.report.findings.filter((f) => f.ruleId.startsWith("okforest/settings"))
    expect(settings.map((f) => `${f.ruleId} ${f.severity} ${f.message}`)).toEqual([
      expect.stringMatching(/^okforest\/settings-keys warning Unknown setting `diagrams`/),
    ])
    expect(result.stdout.some((l) => /^::warning .*Unknown setting `diagrams`/.test(l))).toBe(true)
  })

  it("warns about a source's path written from the tree's root under OKF 0.3", async () => {
    const tree = await mkdtemp(join(tmpdir(), "tree-"))
    await writeFile(join(tree, "index.md"), '---\nokf_version: "0.3"\n---\n')
    await mkdir(join(tree, "metrics"))
    await mkdir(join(tree, "policies"))
    await writeFile(join(tree, "policies/refunds.md"), "---\ntype: Policy\ntitle: Refunds\n---\n")
    await writeFile(
      join(tree, "metrics/refund-rate.md"),
      "---\ntype: Metric\ntitle: Refund rate\nsources:\n  - resource: policies/refunds.md\n  - resource: all queries in project acme\n---\n",
    )
    const result = await act({ path: "." }, { tree })
    const broken = result.report.findings.filter((f) => f.ruleId === "okf/broken-link")
    expect(broken.map((f) => `${f.file}:${f.line} ${f.severity} ${f.message}`)).toEqual([
      expect.stringMatching(
        /^metrics\/refund-rate\.md:5 warning `policies\/refunds\.md` .* write `\/policies\/refunds\.md`\.$/,
      ),
    ])
    expect(result.exitCode).toBeUndefined()
  })

  it("fails with a clear message when the path is not a directory", async () => {
    const result = await act({ path: "fixtures/nowhere" })
    expect(result.stdout).toContain(
      "::error::No such directory: fixtures/nowhere (the path input is the tree's root folder).",
    )
    expect(result.exitCode).toBe(1)
    expect(result.outputs).toEqual({})
  })

  it("fails with a clear message on a bad input", async () => {
    const result = await act({ path: "fixtures/clean", "fail-on": "sometimes" })
    expect(result.stdout).toContain(
      '::error::fail-on must be one of error, warning, never (got "sometimes").',
    )
    expect(result.exitCode).toBe(1)
  })
})

describe("the secrets scan", () => {
  const secret = {
    rule: "prose-password",
    description: "A password written out in text",
    path: "fixtures/broken/no-type.md",
    line: 3,
    commit: "0123456789abcdef",
  }
  const scan = async () => ({ secrets: [secret, { ...secret, line: 9 }], repository: workspace })

  it("fails without validating, even with fail-on: never", async () => {
    const result = await act({ path: "fixtures/broken", "fail-on": "never" }, { scan })
    const annotations = result.stdout.filter((line) => line.startsWith("::"))
    expect(annotations).toEqual([
      expect.stringMatching(
        /^::error title=Secret found,file=fixtures\/broken\/no-type\.md,line=3::A password written out in text \(prose-password\), in commit 0123456\. Replace it/,
      ),
      expect.stringContaining("line=9::"),
      "::error::Found 2 secrets in the repository or its history, so fixtures/broken was not validated.",
    ])
    expect(result.exitCode).toBe(1)
    expect(result.outputs).toEqual({ ok: "false" })
    expect(result.summary).toContain("❌ 2 secrets found, so the tree was not validated")
    expect(result.summary).toContain(
      "| [fixtures/broken/no-type.md:3](https://github.com/acme/knowledge/blob/0123456789abcdef/fixtures/broken/no-type.md#L3) | 0123456 | A password written out in text | `prose-password` |",
    )
  })

  it("lists them in the log without annotations or the summary", async () => {
    const result = await act(
      { path: "fixtures/clean", annotations: "false", summary: "false" },
      { scan },
    )
    expect(result.stdout).toContain(
      "fixtures/broken/no-type.md:3: A password written out in text (prose-password), in commit 0123456",
    )
    expect(result.stdout.filter((line) => line.startsWith("::error title="))).toEqual([])
    expect(result.summary).toBe("")
    expect(result.exitCode).toBe(1)
  })

  it("fails when the scan can't finish", async () => {
    const failing = () => Promise.reject(new Error("The secrets scan did not finish."))
    const result = await act({ path: "fixtures/clean", "fail-on": "never" }, { scan: failing })
    expect(result.stdout).toContain("::error::The secrets scan did not finish.")
    expect(result.outputs).toEqual({})
    expect(result.exitCode).toBe(1)
  })

  it("doesn't run with secrets-scan: false", async () => {
    const never = () => Promise.reject(new Error("scanned"))
    const result = await act({ path: "fixtures/clean", "secrets-scan": "false" }, { scan: never })
    expect(result.outputs.ok).toBe("true")
    expect(result.exitCode).toBeUndefined()
  })
})

describe("failureMessage", () => {
  const report = (errors: number, warnings: number) =>
    ({ path: "docs", summary: { errors, warnings } }) as ValidationReport

  it.each([
    ["error", 1, 0, "OKForest found 1 error in docs."],
    ["error", 0, 2, undefined],
    ["warning", 2, 2, "OKForest found 2 errors in docs."],
    ["warning", 0, 2, "OKForest found 2 warnings in docs (fail-on: warning)."],
    ["warning", 0, 0, undefined],
    ["never", 3, 3, undefined],
  ] as const)(
    "fail-on: %s with %i errors and %i warnings",
    (failOn, errors, warnings, expected) => {
      expect(failureMessage(report(errors, warnings), failOn)).toBe(expected)
    },
  )
})
