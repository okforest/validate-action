import { execFile } from "node:child_process"
import {
  declaredOkfVersion,
  isTypeFilePath,
  outlineTree,
  SETTINGS_PATH,
  type TreeFile,
} from "@okforest/okf"
import { type Finding, markExisting, treeChecker, type ValidateOptions } from "@okforest/validate"

/** The parts of GitHub's event the comparison reads. */
export interface ChangeEvent {
  pull_request?: { base?: { ref?: string; sha?: string }; head?: { sha?: string } }
  merge_group?: { base_sha?: string }
}

/** A run that checks a change: the name of GitHub's event, and its contents. */
export interface Change {
  name: "pull_request" | "merge_group"
  event: ChangeEvent
}

export interface Compared {
  /** What was found, with what was there before the change marked `existing`. */
  findings: Finding[]
  /** How many existing findings fail only by the rules the change leaves: its
   * settings, type schemas, or OKF version. */
  byNewRules: number
  /** The commit compared with. */
  base: string
}

/** Why there's nothing to compare with. */
export class NoBase extends Error {}

/**
 * Compares a change's findings with those of the commit it goes on top of,
 * read from Git's history. The rules are the change's for both, so a raised
 * rule or a tightened schema doesn't make old findings new; only what's found
 * on the settings and type files themselves is compared with them as they
 * were. Throws {@link NoBase} when that commit isn't there.
 */
export async function compareWithBase(
  root: string,
  change: Change,
  files: readonly TreeFile[],
  found: readonly Finding[],
  fails: (finding: Finding) => boolean,
  options: ValidateOptions,
): Promise<Compared> {
  const git = (...args: string[]) => run(root, args)
  const base = await baseCommit(git, change)
  const prefix = (await git("rev-parse", "--show-prefix")).toString().trim()
  const was = await filesAt(root, `${base}:${prefix}`)
  const now = new Map(files.map((file) => [file.path, file.text]))

  const pages = new Map([...was].filter(([path]) => !isRuleFile(path)))
  const rules = new Map([...now].filter(([path]) => isRuleFile(path)))
  const version = declaredOkfVersion(now.get("index.md"))
  const before = await check(new Map([...pages, ...rules]), version, options)

  const sameRules =
    version === declaredOkfVersion(was.get("index.md")) &&
    [...new Set([...rules.keys(), ...[...was.keys()].filter(isRuleFile)])].every(
      (path) => rules.get(path) === was.get(path),
    )
  const asItWas = sameRules
    ? before
    : await check(was, declaredOkfVersion(was.get("index.md")), options)

  const renamed = await renames(git, base)
  const findings = markExisting(
    found,
    [
      ...before.filter((finding) => !isRuleFile(finding.file)),
      ...asItWas.filter((finding) => isRuleFile(finding.file)),
    ],
    renamed,
  )
  // A warning raised to an error wasn't there as an error.
  const failing = findings
    .filter((finding) => finding.existing && fails(finding))
    .map(({ existing: _, ...finding }): Finding => finding)
  const byNewRules = sameRules
    ? 0
    : markExisting(failing, asItWas.filter(fails), renamed).filter((f) => !f.existing).length
  return { findings, byNewRules, base }
}

/** Whether a file decides how the others are checked. */
const isRuleFile = (path: string) => path === SETTINGS_PATH || isTypeFilePath(path)

async function check(
  texts: ReadonlyMap<string, string | undefined>,
  okfVersion: unknown,
  options: ValidateOptions,
): Promise<Finding[]> {
  const types = new Map<string, string>()
  for (const [path, text] of texts) {
    if (text !== undefined && isTypeFilePath(path)) types.set(path, text)
  }
  const outline = outlineTree(texts.keys(), texts.get(SETTINGS_PATH), types, { okfVersion })
  const checker = treeChecker(outline, options)
  for (const path of outline.markdown) {
    await checker.check(outline.read(path, texts.get(path) ?? ""))
  }
  return (await checker.finish()).findings
}

type Git = (...args: string[]) => Promise<Buffer>

/**
 * The commit a change goes on top of. GitHub checks out a merge of the pull
 * request into its target, whose first parent is the target as merged: newer
 * than the event's `base.sha` can be, which would make others' recent findings
 * look new. When the workflow checks out the branch itself, where it left the
 * target.
 */
async function baseCommit(git: Git, { name, event }: Change): Promise<string> {
  const text = async (...args: string[]) => (await git(...args)).toString().trim()
  try {
    if (name === "merge_group") {
      return await text("rev-parse", "--verify", `${event.merge_group?.base_sha}^{commit}`)
    }
    const { base, head } = event.pull_request ?? {}
    const [, first, second] = (await text("rev-list", "--parents", "-n", "1", "HEAD")).split(" ")
    if (first && second && second === head?.sha) return first
    const target = await text("rev-parse", "--verify", `refs/remotes/origin/${base?.ref}`).catch(
      () => base?.sha ?? "",
    )
    return await text("merge-base", "HEAD", target)
  } catch {
    throw new NoBase()
  }
}

/** The files of a folder in a commit, by path, with the texts that checking
 * them reads; none when the commit doesn't have the folder. */
async function filesAt(root: string, folder: string): Promise<Map<string, string | undefined>> {
  const listing = await run(root, ["ls-tree", "-r", "-z", "--full-tree", folder]).catch(() => "")
  const files = listing
    .toString()
    .split("\0")
    .flatMap((entry) => {
      const [, mode, object, path] = /^(\d+) \w+ (\w+)\t(.+)$/s.exec(entry) ?? []
      // Files only, as in the working tree: neither links nor submodules.
      return mode?.startsWith("100") && object && path ? [{ object, path }] : []
    })
  const read = files.filter(({ path }) => path.endsWith(".md") || isRuleFile(path))
  const contents = await run(
    root,
    ["cat-file", "--batch"],
    read.map(({ object }) => `${object}\n`).join(""),
  )
  const texts = new Map<string, string | undefined>(files.map(({ path }) => [path, undefined]))
  let at = 0
  for (const { path } of read) {
    // `<object> blob <size>`, a line break, the contents, and a line break.
    const start = contents.indexOf("\n", at) + 1
    const end = start + Number(contents.toString("utf8", at, start).split(" ")[2])
    texts.set(path, contents.toString("utf8", start, end))
    at = end + 1
  }
  return texts
}

/** The files renamed since `base`: path now → path then, within the tree. */
async function renames(git: Git, base: string): Promise<Map<string, string>> {
  const args = ["-r", "-z", "-M", "--diff-filter=R", "--name-status", "--relative"]
  const fields = (await git("diff-tree", ...args, base, "HEAD")).toString().split("\0")
  const renamed = new Map<string, string>()
  for (let i = 0; i + 2 < fields.length; i += 3) {
    renamed.set(fields[i + 2] as string, fields[i + 1] as string)
  }
  return renamed
}

function run(cwd: string, args: string[], input = ""): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = execFile(
      "git",
      args,
      { cwd, encoding: "buffer", maxBuffer: Number.POSITIVE_INFINITY },
      (error, stdout) => (error ? reject(error) : resolve(stdout)),
    )
    // Git that isn't there, or stops early, is the callback's error.
    child.stdin?.on("error", () => {})
    child.stdin?.end(input)
  })
}
