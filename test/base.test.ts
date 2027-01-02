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
      expect.stringMatching(/^::warning::The change to the tree's rules leaves 1 problem on pages/),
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
