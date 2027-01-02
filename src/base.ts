import { execFile } from "node:child_process"
import {
  declaredOkfVersion,
  isTypeFilePath,
  outlineTree,
  SETTINGS_PATH,
  type TreeFile,
} from "@okforest/okf"
import { type Finding, markExisting, treeChecker, type ValidateOptions } from "@okforest/validate"

interface Side {
  sha?: string
  /** Null for a fork since deleted. */
  repo?: { full_name?: string } | null
}

/** The parts of GitHub's event the comparison reads. */
export interface ChangeEvent {
  pull_request?: { base?: Side & { ref?: string }; head?: Side }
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

/** Why there's nothing to compare with, as the end of a sentence. */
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
  const was = await filesAt(root, base)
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
  // With no pages there was no tree yet, so nothing was missing from it.
  if (outline.markdown.length === 0) return []
  const checker = treeChecker(outline, options)
  for (const path of outline.markdown) {
    await checker.check(outline.read(path, texts.get(path) ?? ""))
  }
  return (await checker.finish()).findings
}

type Git = (...args: string[]) => Promise<Buffer>

const NOT_CHECKED_OUT =
  "the branch this is going into wasn't checked out to compare with. Set fetch-depth: 0 on actions/checkout."

/**
 * The commit a change goes on top of. GitHub checks out a merge of the pull
 * request into its target, whose first parent is the target as merged: newer
 * than the event's `base.sha` can be, which would make others' recent findings
 * look new. When the workflow checks out the branch itself, where it left the
 * target.
 */
async function baseCommit(git: Git, { name, event }: Change): Promise<string> {
  const text = async (...args: string[]) => (await git(...args)).toString().trim()
  // First, and outside the `try`: when Git can't read the repository at all,
  // its own reason is the one to give.
  const shallow = (await text("rev-parse", "--is-shallow-repository")) === "true"
  try {
    if (name === "merge_group") {
      return await text("rev-parse", "--verify", `${event.merge_group?.base_sha}^{commit}`)
    }
    const { base, head } = event.pull_request ?? {}
    const [, first, second] = (await text("rev-list", "--parents", "-n", "1", "HEAD")).split(" ")
    if (first && second && second === head?.sha) return first
    // History that's cut short can miss where the branch left its target, and
    // find an older commit.
    if (head?.sha && !shallow) {
      // Fails when something else is checked out, such as the target, which
      // would be compared with itself.
      await git("merge-base", "--is-ancestor", head.sha, "HEAD")
      // A fork's `origin` can be the fork, whose branches anyone can have changed.
      const fork = head.repo?.full_name !== base?.repo?.full_name
      for (const target of [fork ? undefined : `refs/remotes/origin/${base?.ref}`, base?.sha]) {
        if (!target) continue
        const left = await text("merge-base", "HEAD", target).catch(() => undefined)
        // Once merged, the target has the change itself.
        if (left && (await text("merge-base", left, head.sha)) !== head.sha) return left
      }
    }
  } catch {
    // As below.
  }
  throw new NoBase(NOT_CHECKED_OUT)
}

/** The files of the tree's folder in a commit, by path, with the texts that
 * checking them reads; none when the commit doesn't have the folder. */
async function filesAt(root: string, commit: string): Promise<Map<string, string | undefined>> {
  // Run in a folder, this lists that folder, with paths from it.
  const listing = await run(root, ["ls-tree", "-r", "-z", commit])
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
    const size = /^\w+ blob (\d+)\n$/.exec(contents.toString("utf8", at, start))?.[1]
    // `<object> missing`, in a clone without every file's contents.
    if (size === undefined) throw new NoBase(`Git doesn't have ${path} as it was before.`)
    const end = start + Number(size)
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

/** Runs Git, which when it fails leaves nothing to compare with. */
function run(cwd: string, args: string[], input = ""): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const child = execFile(
      "git",
      args,
      { cwd, encoding: "buffer", maxBuffer: Number.POSITIVE_INFINITY },
      (error, stdout, stderr) => {
        if (!error) return resolve(stdout)
        const reason = stderr.toString().trim().split("\n")[0] || error.message
        reject(new NoBase(`Git couldn't read what was there before (${reason}).`))
      },
    )
    // Git that isn't there, or stops early, is the callback's error.
    child.stdin?.on("error", () => {})
    child.stdin?.end(input)
  })
}
