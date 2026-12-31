import { execFileSync } from "node:child_process"
import { createHash } from "node:crypto"
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { basename, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"
// @ts-expect-error: a plain .mjs script with no type declarations.
import { pinSource } from "../scripts/pin-betterleaks.mjs"
import { BETTERLEAKS_PIN } from "../src/betterleaks-pin.js"
import { type Exit, type ScanOptions, scanSecrets } from "../src/secrets.js"

/** Made up, and in pieces so that scanning this repository doesn't find it. */
const SECRET = ["Xk9m", "Q2vL", "p7wR"].join("")
const PROSE = [
  `The admin password is ${SECRET} for now.`,
  `**Password:** ${SECRET}`,
  `| Wi-Fi password | ${SECRET} |`,
  `Wi-Fi password — ${SECRET}`,
  `Password: ${SECRET}`,
  `- Password: \`${SECRET}\``,
]
const POINTERS = [
  "Passwords: 1Password, Engineering vault",
  "Password: Bitwarden (Engineering).",
  "Passwords are kept in 1Password, never here.",
  "The password is https://acme.example/reset",
]

const git = (cwd: string, ...args: string[]) =>
  execFileSync(
    "git",
    [
      ...["-c", "user.name=Ada", "-c", "user.email=ada@acme.example"],
      ...["-c", "commit.gpgsign=false", "-c", "core.autocrlf=false", ...args],
    ],
    { cwd, encoding: "utf8", stdio: "pipe" },
  ).trim()

const folder = () => mkdtemp(join(tmpdir(), "secrets-test-"))

/** A repository with one commit for each version of `okf/page.md`. */
async function repository(...versions: string[]) {
  const dir = await folder()
  git(dir, "init", "--quiet")
  await mkdir(join(dir, "okf"))
  for (const [i, text] of versions.entries()) {
    await writeFile(join(dir, "okf", "page.md"), text)
    git(dir, "add", ".")
    git(dir, "commit", "--quiet", "-m", `version ${i + 1}`)
  }
  return dir
}

// The real Betterleaks, at the pinned version, with the action's own rules:
// upgrading it runs these before a release does.
describe("scanSecrets with the pinned Betterleaks", () => {
  const cache = fileURLToPath(new URL("../node_modules/.cache/betterleaks", import.meta.url))

  async function scan(tree: string, env: NodeJS.ProcessEnv = {}) {
    vi.stubEnv("RUNNER_TOOL_CACHE", cache)
    vi.stubEnv("RUNNER_TEMP", await folder())
    const warnings: string[] = []
    try {
      const result = await scanSecrets(tree, {
        env: { ...process.env, ...env },
        warn: (message) => warnings.push(message),
      })
      return { ...result, warnings }
    } finally {
      vi.unstubAllEnvs()
    }
  }

  it("finds each way of writing a password, and never returns its value", async () => {
    const dir = await repository(`${PROSE.join("\n")}\n`)
    const result = await scan(join(dir, "okf"))
    expect(result.repository).toBe(dir)
    expect(result.secrets.map((s) => s.line)).toEqual([1, 2, 3, 4, 5, 6])
    expect(result.secrets[0]).toEqual({
      rule: "prose-password",
      description: "A password written out in text",
      path: "okf/page.md",
      line: 1,
      commit: git(dir, "rev-parse", "HEAD"),
    })
    expect(JSON.stringify(result)).not.toContain(SECRET)
    expect(result.warnings).toEqual([])
  })

  it("passes text that says where a password is kept", async () => {
    const dir = await repository(`${POINTERS.join("\n")}\n`)
    expect((await scan(dir)).secrets).toEqual([])
  })

  it("still finds a password that starts with a password manager's name", async () => {
    const dir = await repository(`Password: 1Password${"!2027x"}\n`)
    expect((await scan(dir)).secrets).toHaveLength(1)
  })

  it("applies the prose rule to prose, not code", async () => {
    const dir = await repository("Nothing here.\n")
    await writeFile(join(dir, "schema.ts"), "const user = { password: z.string().min(12) }\n")
    git(dir, "add", ".")
    git(dir, "commit", "--quiet", "-m", "code")
    expect((await scan(dir)).secrets).toEqual([])
  })

  it("finds a secret that only an earlier commit holds", async () => {
    const dir = await repository(`Password: ${SECRET}\n`, "Nothing here.\n")
    const { secrets } = await scan(dir)
    expect(secrets.map((s) => s.commit)).toEqual([git(dir, "rev-parse", "HEAD~1")])
  })

  it("scans what a shallow clone has, and warns that it's not everything", async () => {
    const dir = await repository(`Password: ${SECRET}\n`, "Nothing here.\n")
    const clone = await folder()
    git(clone, "clone", "--quiet", "--depth", "1", pathToFileURL(dir).href, "shallow")
    const result = await scan(join(clone, "shallow"))
    expect(result.secrets).toEqual([])
    expect(result.warnings).toEqual([expect.stringContaining("Set fetch-depth: 0")])
  })

  it("honors .betterleaksignore, and reports a line in it that can't be read", async () => {
    const dir = await repository(`Password: ${SECRET}\n`)
    expect((await scan(dir)).secrets).toHaveLength(1)
    // The fingerprint is Betterleaks' own, so take it from a report.
    const binary = join(
      cache,
      "okforest-betterleaks",
      BETTERLEAKS_PIN.version,
      process.arch,
      process.platform === "win32" ? "betterleaks.exe" : "betterleaks",
    )
    const output = join(await folder(), "findings.json")
    const config = fileURLToPath(new URL("../betterleaks.toml", import.meta.url))
    expect(() =>
      execFileSync(binary, ["git", dir, "-c", config, "--redact", "-s", "-o", output], {
        stdio: "pipe",
      }),
    ).toThrow()
    const fingerprint = JSON.parse(await readFile(output, "utf8")).findings[0].match.fingerprint
    await writeFile(join(dir, ".betterleaksignore"), `# An example\n${fingerprint}\nnonsense\n`)
    const result = await scan(dir)
    expect(result.secrets).toEqual([])
    expect(result.warnings).toEqual([expect.stringMatching(/^Betterleaks: .*:3: .*ignored$/)])
  })

  it("honors an allow marker on the line", async () => {
    const dir = await repository(`Password: ${SECRET} <!-- betterleaks:allow -->\n`)
    expect((await scan(dir)).secrets).toEqual([])
  })

  it("ignores Betterleaks settings in the job's environment", async () => {
    const dir = await repository(`Password: ${SECRET}\n`)
    const config = join(await folder(), "empty.toml")
    await writeFile(config, "")
    expect((await scan(dir, { BETTERLEAKS_CONFIG: config })).secrets).toHaveLength(1)
  })

  it("fails when the history can't be read in full", async () => {
    const dir = await repository("Nothing here.\n")
    git(dir, "config", "uploadpack.allowFilter", "true")
    const clone = await folder()
    const from = pathToFileURL(dir).href
    git(clone, "clone", "--quiet", "--no-checkout", "--filter=blob:none", from, "partial")
    await expect(scan(join(clone, "partial"))).rejects.toThrow(
      /^The secrets scan did not finish: .*object not found.* secrets-scan: false\.$/,
    )
  })
})

describe("scanSecrets", () => {
  const ARCHIVE = Buffer.from("not really an archive")
  const url = "https://github.com/betterleaks/betterleaks/releases/download/v2.0.3/betterleaks"
  const sha256 = createHash("sha256").update(ARCHIVE).digest("hex")
  const pin = {
    version: "2.0.3",
    archives: {
      "linux-x64": { url: `${url}_linux.tar.gz`, sha256 },
      "win32-x64": { url: `${url}_windows.zip`, sha256 },
    },
  }

  /** A tool cache and a Betterleaks that record what they were asked to do. */
  async function fake(
    options: {
      cached?: boolean
      download?: Buffer | Error | string
      report?: string
      exit?: Partial<Exit>
    } = {},
  ) {
    const calls: string[] = []
    const temp = await folder()
    const scan: ScanOptions = {
      pin,
      platform: "linux-x64",
      env: { RUNNER_TEMP: temp },
      toolCache: {
        find: () => (options.cached ? "/cache" : ""),
        downloadTool: async (from, dest) => {
          calls.push(`download ${from}`)
          if (options.download instanceof Error || typeof options.download === "string") {
            throw options.download
          }
          await writeFile(dest as string, options.download ?? ARCHIVE)
          return dest as string
        },
        extractTar: async (file) => {
          calls.push(`untar ${basename(file)}`)
          return "/extracted"
        },
        extractZip: async (file) => {
          calls.push(`unzip ${basename(file)}`)
          return "/extracted"
        },
        cacheDir: async (source, tool, version) => {
          calls.push(`cache ${source} ${tool} ${version}`)
          return "/cache"
        },
      },
      exec: async (file, args) => {
        calls.push(`run ${basename(file)}`)
        const report = options.report ?? '{"findings":[],"scan":{"state":"complete"}}'
        await writeFile(args[args.indexOf("--output") + 1] as string, report)
        return { code: 0, stderr: "", ...options.exit }
      },
    }
    return { calls, scan, temp }
  }

  it("downloads, verifies, extracts, and caches Betterleaks on first use", async () => {
    const { calls, scan, temp } = await fake()
    await scanSecrets(await repository("a\n"), scan)
    expect(calls).toEqual([
      `download ${url}_linux.tar.gz`,
      "untar betterleaks_linux.tar.gz",
      "cache /extracted okforest-betterleaks 2.0.3",
      "run betterleaks",
    ])
    expect(await readdir(temp)).toEqual([])
  })

  it("unzips the Windows build", async () => {
    const { calls, scan } = await fake()
    await scanSecrets(await repository("a\n"), { ...scan, platform: "win32-x64" })
    expect(calls).toContain("unzip betterleaks_windows.zip")
    expect(calls).toContain("run betterleaks.exe")
  })

  it("uses a cached copy without downloading", async () => {
    const { calls, scan } = await fake({ cached: true })
    await scanSecrets(await repository("a\n"), scan)
    expect(calls).toEqual(["run betterleaks"])
  })

  it.each([
    ["a tampered download", { download: Buffer.from("tampered") }, /did not match its pinned/],
    ["a failed download", { download: new Error("HTTP 503") }, /could not be downloaded.*HTTP 503/],
    ["a failure that isn't an Error", { download: "socket hang up" }, /socket hang up/],
  ])("fails on %s, without running it", async (_, options, message) => {
    const { calls, scan } = await fake(options)
    await expect(scanSecrets(await repository("a\n"), scan)).rejects.toThrow(message)
    expect(calls).not.toContain("run betterleaks")
  })

  it.each([
    [
      "an incomplete scan, though its exit code says secrets were found",
      {
        report: '{"findings":[],"scan":{"state":"incomplete"}}',
        exit: { code: 1, stderr: '11:58AM ERR failed to scan Git repository error="no"' },
      },
      'did not finish: failed to scan Git repository error="no". To validate',
    ],
    ["no report", { report: "" }, "did not finish: Betterleaks ended with 0."],
    ["an unknown exit code", { exit: { code: 2 } }, "did not finish: Betterleaks ended with 2."],
  ])("fails on %s", async (_, options, message) => {
    const { scan } = await fake(options)
    await expect(scanSecrets(await repository("a\n"), scan)).rejects.toThrow(message)
  })

  it("fails when Betterleaks can't be started", async () => {
    const { scan } = await fake({ cached: true })
    const { exec: _, ...real } = scan
    await expect(scanSecrets(await repository("a\n"), real)).rejects.toThrow(
      "Betterleaks ended with ENOENT.",
    )
  })

  it("fails on a platform Betterleaks has no build for", async () => {
    const { scan } = await fake()
    await expect(
      scanSecrets(await repository("a\n"), { ...scan, platform: "linux-arm" }),
    ).rejects.toThrow("has no build for linux-arm")
  })

  it("fails outside a Git repository", async () => {
    await expect(scanSecrets(await folder())).rejects.toThrow("is not in a Git repository")
  })

  it("warns about a shallow submodule, whose .git is a file", async () => {
    const { scan } = await fake()
    const dir = await folder()
    await mkdir(join(dir, "modules"))
    await writeFile(join(dir, "modules", "shallow"), "")
    await writeFile(join(dir, ".git"), "gitdir: modules\n")
    const warnings: string[] = []
    await scanSecrets(dir, { ...scan, warn: (message) => warnings.push(message) })
    expect(warnings).toHaveLength(1)
    await rm(dir, { recursive: true })
  })
})

describe("the Betterleaks pin", () => {
  it("is what its script writes", async () => {
    const checksums = Object.values(BETTERLEAKS_PIN.archives)
      .map(({ url, sha256 }) => `${sha256}  ${basename(url)}`)
      .join("\n")
    const file = await readFile(new URL("../src/betterleaks-pin.ts", import.meta.url), "utf8")
    expect(file).toBe(pinSource(BETTERLEAKS_PIN.version, checksums))
  })

  it("needs a checksum for every platform", () => {
    expect(() => pinSource("2.0.3", "")).toThrow("No checksum for betterleaks_2.0.3_darwin_arm64")
  })
})
