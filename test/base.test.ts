import { execFileSync } from "node:child_process"
import { mkdir, mkdtemp, rename, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { pathToFileURL } from "node:url"
import { act } from "./act.js"

const git = (cwd: string, ...args: string[]) =>
  execFileSync(
    "git",
    [
      ...["-c", "user.name=Ada", "-c", "user.email=ada@acme.example"],
      ...["-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args],
    ],
    { cwd, encoding: "utf8", stdio: "pipe" },
  ).trim()

const page = (body = "", type = "Metric") =>
  `---\ntype: ${type}\ntitle: A page\ndescription: What it says.\n---\n\n${body}\n`
/** Its error: a date that isn't one. */
const bad = (when: string) => page().replace("title:", `stale_after: ${when}\ntitle:`)
const INDEX = '---\nokf_version: "0.3"\n---\n\n# Acme\n\n* [Old](old.md)\n'

/** A repository whose tree, in `okf/`, has one error on its target branch. */
async function repository(target = "main", files: Record<string, string> = {}) {
  const repo = await mkdtemp(join(tmpdir(), "base-"))
  git(repo, "init", "--quiet", "--initial-branch", target)
  const write = async (path: string, text: string) => {
    await mkdir(dirname(join(repo, "okf", path)), { recursive: true })
    await writeFile(join(repo, "okf", path), text)
  }
  const commit = (message: string) => {
    git(repo, "add", "--all")
    git(repo, "commit", "--quiet", "--allow-empty", "-m", message)
    return git(repo, "rev-parse", "HEAD")
  }
  for (const [path, text] of Object.entries({
    "index.md": INDEX,
    "old.md": bad("next year"),
    ...files,
  })) {
    await write(path, text)
  }
  const first = commit("The tree")
  git(repo, "switch", "--quiet", "-c", "change")

  /** Run the action on the pull request, checked out merged as GitHub does. */
  const check = async (inputs: Record<string, string> = {}) => {
    const head = git(repo, "rev-parse", "change")
    git(repo, "switch", "--quiet", "--detach", target)
    git(repo, "merge", "--quiet", "--no-ff", "-m", "Merge", "change")
    const result = await on(
      { pull_request: { base: { ref: target, sha: first }, head: { sha: head } } },
      inputs,
    )
    git(repo, "switch", "--quiet", "change")
    return result
  }
  const on = async (
    event: object,
    inputs: Record<string, string> = {},
    name = "pull_request",
    tree = repo,
  ) => {
    const path = join(await mkdtemp(join(tmpdir(), "event-")), "event.json")
    await writeFile(path, JSON.stringify(event))
    return act(
      { path: "okf", ...inputs },
      { tree, env: { GITHUB_EVENT_NAME: name, GITHUB_EVENT_PATH: path } },
    )
  }
  return { repo, target, first, write, commit, check, on }
}

type Result = Awaited<ReturnType<typeof act>>
/** Each finding, as `new` or `old`. */
const found = (result: Result) =>
  result.report.findings.map((f) => `${f.existing ? "old" : "new"} ${f.file} ${f.ruleId}`)
const problems = (result: Result) =>
  result.stdout.filter((line) => /^::(error|warning|notice)/.test(line))

afterEach(() => vi.unstubAllEnvs())

describe("a pull request", () => {
  it("passes when it adds no errors, and says what was there", async () => {
    const { write, commit, check } = await repository()
    await write("fine.md", page())
    commit("Add a page")
    const result = await check()
    expect(result.exitCode).toBeUndefined()
    expect(found(result)).toEqual(["old old.md okf/datetime"])
    expect(problems(result)).toEqual([])
    expect(result.outputs).toMatchObject({ ok: "false", errors: "1" })
    expect(result.summary).toContain("✅ No new problems")
    expect(result.summary).toContain("### Already there")
  })

  it("fails for an error it adds, and still does when a second push doesn't fix it", async () => {
    const { write, commit, check } = await repository()
    await write("new.md", bad("soon"))
    commit("Add a page")
    const first = await check()
    expect(found(first)).toEqual(["new new.md okf/datetime", "old old.md okf/datetime"])
    expect(first.exitCode).toBe(1)
    expect(problems(first)).toEqual([
      expect.stringMatching(/^::error title=okf\/datetime,file=okf\/new\.md,line=3/),
      "::error::OKForest found 1 new error in okf.",
    ])

    await write("new.md", bad("later"))
    commit("Try to fix it")
    const second = await check()
    expect(found(second)).toEqual(found(first))
    expect(second.exitCode).toBe(1)

    await write("new.md", page())
    commit("Fix it")
    expect((await check()).exitCode).toBeUndefined()
  })

  it("counts them all with enforce: all, and on a push", async () => {
    const { check, on } = await repository()
    const all = await check({ enforce: "all" })
    expect(all.exitCode).toBe(1)
    expect(problems(all)).toContain("::error::OKForest found 1 error in okf.")
    expect(found(await on({}, {}, "push"))).toEqual(["new old.md okf/datetime"])
  })

  it("counts warnings too with fail-on: warning", async () => {
    const { write, commit, check } = await repository("main", {
      "old.md": page("[Gone](gone.md)"),
    })
    commit("Nothing")
    expect((await check({ "fail-on": "warning" })).exitCode).toBeUndefined()
    await write("new.md", page("[Gone](gone.md)"))
    commit("Add a page")
    const result = await check({ "fail-on": "warning" })
    expect(problems(result)).toContain(
      "::error::OKForest found 1 new warning in okf (fail-on: warning).",
    )
  })

  it("compares with the branch it's going into as it is now, whatever its name", async () => {
    const { repo, target, write, commit, check } = await repository("release/2.0")
    await write("fine.md", page())
    commit("Add a page")
    // Someone else's error, after the event's base.sha.
    git(repo, "switch", "--quiet", target)
    await write("theirs.md", bad("whenever"))
    commit("Their page")
    git(repo, "switch", "--quiet", "change")
    const result = await check()
    expect(found(result)).toEqual(["old old.md okf/datetime", "old theirs.md okf/datetime"])
    expect(result.exitCode).toBeUndefined()
  })

  it("finds the base when the branch itself is checked out, not its merge", async () => {
    const { write, commit, on, first } = await repository()
    await write("new.md", bad("soon"))
    const head = commit("Add a page")
    const event = { pull_request: { base: { ref: "main", sha: first }, head: { sha: head } } }
    expect(found(await on(event))).toEqual(["new new.md okf/datetime", "old old.md okf/datetime"])
  })

  it("knows what a checked-out branch merged in from its target", async () => {
    const { repo, write, commit, on, first } = await repository()
    git(repo, "switch", "--quiet", "main")
    await write("theirs.md", bad("whenever"))
    commit("Their page")
    git(repo, "switch", "--quiet", "change")
    await write("fine.md", page())
    commit("Add a page")
    git(repo, "merge", "--quiet", "--no-ff", "-m", "Catch up", "main")
    const head = git(repo, "rev-parse", "HEAD")
    const clone = join(await mkdtemp(join(tmpdir(), "branch-")), "clone")
    git(repo, "clone", "--quiet", "--branch", "change", pathToFileURL(repo).href, clone)
    // The event's base.sha is from before their page.
    const event = { pull_request: { base: { ref: "main", sha: first }, head: { sha: head } } }
    expect(found(await on(event, {}, "pull_request", clone))).toEqual([
      "old old.md okf/datetime",
      "old theirs.md okf/datetime",
    ])
  })

  it("compares a merge queue's commit with the one before it", async () => {
    const { write, commit, on, first } = await repository()
    await write("new.md", bad("soon"))
    commit("Add a page")
    const queued = await on({ merge_group: { base_sha: first } }, {}, "merge_group")
    expect(found(queued)).toEqual(["new new.md okf/datetime", "old old.md okf/datetime"])
  })

  it("counts them all, and says why, when the base wasn't checked out", async () => {
    const { repo, write, commit, on, first } = await repository()
    await write("fine.md", page())
    const head = commit("Add a page")
    const clone = join(await mkdtemp(join(tmpdir(), "shallow-")), "clone")
    git(
      repo,
      "clone",
      "--quiet",
      "--depth",
      "1",
      "--branch",
      "change",
      pathToFileURL(repo).href,
      clone,
    )
    const event = { pull_request: { base: { ref: "main", sha: first }, head: { sha: head } } }
    const result = await on(event, {}, "pull_request", clone)
    expect(result.exitCode).toBe(1)
    expect(problems(result)).toContainEqual(
      expect.stringMatching(/^::warning::Every finding counts.*fetch-depth: 0/),
    )
  })

  it("counts them all when what's checked out isn't the pull request", async () => {
    const mine = await repository()
    const other = await repository()
    await other.write("new.md", bad("soon"))
    other.commit("Add a page")
    git(other.repo, "update-ref", "refs/remotes/origin/main", "HEAD")
    const head = mine.commit("Nothing")
    const event = {
      pull_request: { base: { ref: "main", sha: mine.first }, head: { sha: head } },
    }
    const result = await mine.on(event, {}, "pull_request", other.repo)
    expect(found(result)).toEqual(["new new.md okf/datetime", "new old.md okf/datetime"])

    // Nor the target itself, in the pull request's own repository.
    git(mine.repo, "switch", "--quiet", "main")
    const target = await mine.on(event)
    expect(found(target)).toEqual(["new old.md okf/datetime"])
    expect(problems(target)).toContainEqual(
      expect.stringMatching(/^::warning::Every finding counts/),
    )
  })

  it("doesn't compare with a fork's own branches", async () => {
    const { repo, write, commit, on, first } = await repository()
    await write("new.md", bad("soon"))
    commit("Add a page to the fork's main")
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD")
    await write("fine.md", page())
    const head = commit("Add another to its branch")
    const event = {
      pull_request: {
        base: { ref: "main", sha: first, repo: { full_name: "acme/knowledge" } },
        head: { sha: head, repo: { full_name: "ada/knowledge" } },
      },
    }
    expect(found(await on(event))).toEqual(["new new.md okf/datetime", "old old.md okf/datetime"])
  })

  it("still finds what it added when run again once merged", async () => {
    const { repo, write, commit, on, first } = await repository()
    await write("new.md", bad("soon"))
    const head = commit("Add a page")
    git(repo, "update-ref", "refs/remotes/origin/main", "HEAD")
    const event = { pull_request: { base: { ref: "main", sha: first }, head: { sha: head } } }
    expect(found(await on(event))).toEqual(["new new.md okf/datetime", "old old.md okf/datetime"])
  })

  it("doesn't look for the base in history that's cut short", async () => {
    // main: first, then a merge of a longer branch, whose first commit fixes
    // the page. The change starts at that fix, and brings the error back.
    const { repo, write, commit, on, first } = await repository()
    await write("old.md", page())
    commit("Fix it")
    git(repo, "branch", "side")
    await write("old.md", bad("next year"))
    const head = commit("Break it again")
    git(repo, "switch", "--quiet", "side")
    commit("More")
    commit("And more")
    git(repo, "switch", "--quiet", "main")
    git(repo, "merge", "--quiet", "--no-ff", "-m", "Merge", "side")
    git(repo, "branch", "--quiet", "-D", "side")
    const clone = join(await mkdtemp(join(tmpdir(), "cut-")), "clone")
    const url = pathToFileURL(repo).href
    git(repo, "clone", "--quiet", "--depth", "3", "--no-single-branch", "-b", "change", url, clone)
    expect(git(clone, "merge-base", "HEAD", "origin/main")).toBe(first)
    const event = { pull_request: { base: { ref: "main", sha: first }, head: { sha: head } } }
    expect(found(await on(event, {}, "pull_request", clone))).toEqual(["new old.md okf/datetime"])
  })

  it("counts them all, and says why, when Git can't read the base", async () => {
    const { repo, write, commit, on, first } = await repository()
    await write("fine.md", page())
    const head = commit("Add a page")
    const event = { pull_request: { base: { ref: "main", sha: first }, head: { sha: head } } }
    const reasons = {
      // A clone without the contents of every file, or its folders.
      "HEAD:okf/index.md": /Git doesn't have index\.md as it was before/,
      [`${first}:okf`]: /Git couldn't read what was there before \(.+\)/,
    }
    for (const [object, reason] of Object.entries(reasons)) {
      const id = git(repo, "rev-parse", object)
      await rm(join(repo, ".git", "objects", id.slice(0, 2), id.slice(2)), { force: true })
      const result = await on(event)
      expect(found(result)).toEqual(["new old.md okf/datetime"])
      expect(problems(result)).toContainEqual(expect.stringMatching(reason))
    }
    const outside = await mkdtemp(join(tmpdir(), "outside-"))
    await mkdir(join(outside, "okf"))
    await writeFile(join(outside, "okf", "old.md"), bad("next year"))
    expect(problems(await on(event, {}, "pull_request", outside))).toContainEqual(
      expect.stringMatching(/^::warning::Every finding counts.*not a git repository/),
    )
  })

  it.each([
    ["in a new folder", undefined],
    ["where only files that aren't its pages were", ".github/PULL_REQUEST_TEMPLATE.md"],
    ["where only files it ignores were", "README.md"],
  ])("counts all of a tree it adds %s", async (_, there) => {
    const { repo, commit, check } = await repository("main", {
      ...(there ? { [`../docs/${there}`]: "Hello.\n" } : {}),
    })
    await mkdir(join(repo, "docs", ".okforest"), { recursive: true })
    await writeFile(
      join(repo, "docs", ".okforest", "settings.yaml"),
      "rules:\n  okf/okf-version: error\nignore:\n  - README.md\n",
    )
    await writeFile(join(repo, "docs", "page.md"), page())
    commit("Add a tree")
    const result = await check({ path: "docs" })
    expect(found(result)).toContain("new index.md okf/okf-version")
    expect(found(result).filter((line) => line.startsWith("old"))).toEqual([])
    expect(result.exitCode).toBe(1)
    expect(problems(result).filter((line) => line.startsWith("::warning::"))).toEqual([])
  })

  it("compares a tree that's the whole repository, whatever its pages hold", async () => {
    const { repo, on } = await repository()
    const tree = join(repo, "okf")
    git(tree, "init", "--quiet", "--initial-branch", "main")
    await writeFile(join(tree, "a.md"), page("Łódź, 東京, 🌲."))
    await writeFile(join(tree, "b.md"), "")
    await writeFile(join(tree, "c.md"), bad("né"))
    git(tree, "add", "--all")
    git(tree, "commit", "--quiet", "-m", "The tree")
    const base = git(tree, "rev-parse", "HEAD")
    await writeFile(join(tree, "d.md"), bad("soon"))
    git(tree, "add", "--all")
    git(tree, "commit", "--quiet", "-m", "Add a page")
    const head = git(tree, "rev-parse", "HEAD")
    const event = { pull_request: { base: { ref: "main", sha: base }, head: { sha: head } } }
    const result = await on(event, { path: "." }, "pull_request", tree)
    expect(found(result).filter((line) => line.startsWith("new"))).toEqual([
      "new d.md okf/datetime",
    ])
    expect(found(result)).toContain("old c.md okf/datetime")
    expect(found(result)).toContain("old b.md okf/not-a-concept")
  })

  it("follows a renamed page, and counts a link that deleting one breaks", async () => {
    const { repo, write, commit, check } = await repository("main", {
      "a.md": page("[B](b.md)"),
      "b.md": page("B."),
    })
    await rename(join(repo, "okf", "old.md"), join(repo, "okf", "renamed é.md"))
    await write("index.md", INDEX.replace("old.md", "a.md"))
    await rm(join(repo, "okf", "b.md"))
    commit("Rename one, and delete another")
    expect(found(await check()).filter((line) => !line.includes("slug"))).toEqual([
      "new a.md okf/broken-link",
      "old renamed é.md okf/datetime",
    ])
  })
})

describe("a pull request that changes the rules", () => {
  const settings = ".okforest/settings.yaml"
  const link = { "old.md": page(), "a.md": page("[Gone](gone.md)") }

  it("passes with old pages a raised rule fails, but warns, and fails for a new one", async () => {
    const { write, commit, check } = await repository("main", link)
    await write(settings, "rules:\n  okf/broken-link: error\n")
    commit("Raise a rule")
    const raised = await check()
    expect(found(raised)).toEqual(["old a.md okf/broken-link"])
    expect(raised.exitCode).toBeUndefined()
    expect(problems(raised)).toEqual([
      expect.stringMatching(
        /^::warning::The change to the tree's rules leaves 1 problem on existing pages/,
      ),
    ])

    await write("b.md", page("[Gone](gone.md)"))
    commit("Add a page that breaks it")
    const broken = await check()
    expect(found(broken)).toEqual(["old a.md okf/broken-link", "new b.md okf/broken-link"])
    expect(broken.exitCode).toBe(1)
  })

  it("does the same for a tightened schema, and a newer OKF version", async () => {
    const schema = ".okforest/types/metric.schema.json"
    const text = (required: string[]) =>
      JSON.stringify({ title: "Metric", type: "object", properties: { "x-owner": {} }, required })
    const tightened = await repository("main", { "old.md": page(), [schema]: text([]) })
    await tightened.write(schema, text(["x-owner"]))
    tightened.commit("Ask for an owner")
    const one = await tightened.check()
    expect(found(one)).toEqual(["old old.md okforest/type-schema"])
    expect(problems(one)).toEqual([expect.stringContaining("leaves 1 problem")])

    const older = await repository("main", {
      "index.md": INDEX.replace("0.3", "0.2"),
      "old.md": bad("2026-06-30T14:00Z"),
    })
    await older.write("index.md", INDEX)
    older.commit("Move to OKF 0.3")
    const two = await older.check()
    expect(found(two)).toEqual(["old old.md okf/datetime"])
    expect(problems(two)).toEqual([expect.stringContaining("leaves 1 problem")])
  })

  it("fails for a mistake in the settings, but not for one that was there", async () => {
    const { write, commit, check } = await repository("main", {
      ...link,
      [settings]: "rules:\n  okf/broken-link: loud\n",
    })
    await write("b.md", page())
    commit("Add a page")
    const before = await check()
    expect(found(before)).toEqual([`old ${settings} okforest/settings`, "old a.md okf/broken-link"])
    expect(before.exitCode).toBeUndefined()

    await write(settings, "rules:\n  okf/broken-link: loud\n  okf/title: louder\n")
    commit("Make another")
    const after = await check()
    expect(found(after)).toEqual([
      `old ${settings} okforest/settings`,
      `new ${settings} okforest/settings`,
      "old a.md okf/broken-link",
    ])
    expect(after.exitCode).toBe(1)
  })

  it("doesn't take CRLF line endings for a change", async () => {
    const { repo, write, commit, on, first } = await repository("main", {
      ...link,
      [settings]: "rules:\n  okf/broken-link: error\n",
    })
    const head = commit("Nothing")
    await write(settings, "rules:\r\n  okf/broken-link: error\r\n")
    await write("a.md", link["a.md"].replaceAll("\n", "\r\n"))
    const event = { pull_request: { base: { ref: "main", sha: first }, head: { sha: head } } }
    const result = await on(event, {}, "pull_request", repo)
    expect(found(result)).toEqual(["old a.md okf/broken-link"])
    expect(problems(result)).toEqual([])
  })
})
