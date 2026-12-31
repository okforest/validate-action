import { execFile } from "node:child_process"
import { createHash } from "node:crypto"
import { existsSync } from "node:fs"
import { mkdtemp, readFile, rm, stat } from "node:fs/promises"
import { tmpdir } from "node:os"
import { basename, dirname, join, resolve } from "node:path"
import { fileURLToPath } from "node:url"
import * as toolCache from "@actions/tool-cache"
import { BETTERLEAKS_PIN } from "./betterleaks-pin.js"

/** A secret Betterleaks found: where it is and which rule matched, never its value. */
export interface Secret {
  rule: string
  description: string
  /** The file, relative to the repository's root, as of `commit`. */
  path: string
  line: number
  commit: string
}

export interface SecretsScan {
  secrets: Secret[]
  /** The repository's root folder, which `path`s are relative to. */
  repository: string
}

export interface BetterleaksPin {
  version: string
  /** By Node's `platform-arch`. */
  archives: Record<string, { url: string; sha256: string }>
}

export interface ScanOptions {
  pin?: BetterleaksPin
  platform?: string
  toolCache?: Pick<
    typeof toolCache,
    "find" | "downloadTool" | "extractTar" | "extractZip" | "cacheDir"
  >
  exec?: (file: string, args: string[], env: NodeJS.ProcessEnv) => Promise<Exit>
  env?: NodeJS.ProcessEnv
  warn?: (message: string) => void
}

export interface Exit {
  code: number | string
  stderr: string
}

/** The tool-cache name; self-hosted runners keep it between jobs. */
const TOOL = "okforest-betterleaks"
const CONFIG = fileURLToPath(new URL("../betterleaks.toml", import.meta.url))
const OPT_OUT = "To validate without scanning for secrets, set secrets-scan: false."

/**
 * Scans the Git repository holding `tree` for secrets, in its files and its
 * history, with Betterleaks and the rules in betterleaks.toml. Throws unless
 * the scan finishes: a scan that didn't run must never look like a clean one.
 */
export async function scanSecrets(tree: string, options: ScanOptions = {}): Promise<SecretsScan> {
  const env = options.env ?? process.env
  const warn = options.warn ?? (() => {})
  const repository = repositoryRoot(tree)
  if (!repository) {
    throw new Error(
      `Could not scan for secrets: ${tree} is not in a Git repository (is actions/checkout missing, or Git not installed when it ran?). ${OPT_OUT}`,
    )
  }
  if (await isShallow(repository)) {
    warn(
      "The secrets scan covers only the commits that were checked out, so a secret in an earlier commit would be missed. Set fetch-depth: 0 on actions/checkout to scan the full history.",
    )
  }

  const binary = await betterleaks(options, env)
  const temp = await mkdtemp(join(env.RUNNER_TEMP ?? tmpdir(), "okforest-secrets-"))
  try {
    const output = join(temp, "findings.json")
    const ignore = join(repository, ".betterleaksignore")
    const { code, stderr } = await (options.exec ?? exec)(
      binary,
      [
        "git",
        repository,
        ...["--config", CONFIG],
        ...["--output", output],
        ...(existsSync(ignore) ? ["--ignore-file", ignore] : []),
        // The report only; and even there, values are redacted.
        ...["--redact", "--silent", "--no-color", "--log-level", "warn"],
      ],
      // Its settings are the ones above, not whatever the job's environment
      // holds (BETTERLEAKS_VALIDATE would send what it finds to providers).
      Object.fromEntries(Object.entries(env).filter(([key]) => !/^BETTERLEAKS_/i.test(key))),
    )
    for (const [, message] of stderr.matchAll(/^warning: (.*)$/gm)) warn(`Betterleaks: ${message}`)

    // Not the exit code alone: Betterleaks 2.0.3 also exits 1, its code for
    // secrets found, when it couldn't read the repository or its config.
    const report = await readReport(output)
    if (report?.scan.state !== "complete" || (code !== 0 && code !== 1)) {
      throw new Error(`The secrets scan did not finish: ${reason(stderr, code)} ${OPT_OUT}`)
    }
    return { secrets: report.findings.map(toSecret), repository }
  } finally {
    await rm(temp, { recursive: true, force: true })
  }
}

/** The nearest folder, from `tree` up, with a `.git`. */
function repositoryRoot(tree: string): string | undefined {
  for (let dir = resolve(tree); ; dir = dirname(dir)) {
    if (existsSync(join(dir, ".git"))) return dir
    if (dirname(dir) === dir) return undefined
  }
}

/** Whether the clone lacks earlier commits, without needing Git installed. */
async function isShallow(repository: string): Promise<boolean> {
  let gitDir = join(repository, ".git")
  if ((await stat(gitDir)).isFile()) {
    // A submodule's `.git` is a file naming the folder.
    const target = /^gitdir: (.+)$/m.exec(await readFile(gitDir, "utf8"))?.[1]
    if (target) gitDir = resolve(repository, target.trim())
  }
  return existsSync(join(gitDir, "shallow"))
}

/** Path to the pinned Betterleaks: from the tool cache, else downloaded and verified. */
async function betterleaks(options: ScanOptions, env: NodeJS.ProcessEnv): Promise<string> {
  const pin: BetterleaksPin = options.pin ?? BETTERLEAKS_PIN
  const platform = options.platform ?? `${process.platform}-${process.arch}`
  const tc = options.toolCache ?? toolCache
  const name = `Betterleaks ${pin.version}`
  const archive = pin.archives[platform]
  if (!archive) {
    throw new Error(`Could not scan for secrets: ${name} has no build for ${platform}. ${OPT_OUT}`)
  }

  let dir = tc.find(TOOL, pin.version)
  if (!dir) {
    const temp = await mkdtemp(join(env.RUNNER_TEMP ?? tmpdir(), "okforest-betterleaks-"))
    try {
      let file: string
      try {
        // Keeps the archive's name: Windows only unzips a file ending in .zip.
        file = await tc.downloadTool(archive.url, join(temp, basename(archive.url)))
      } catch (error) {
        const cause = error instanceof Error ? error.message : String(error)
        throw new Error(
          `Could not scan for secrets: ${name} could not be downloaded from ${archive.url}: ${cause}. ${OPT_OUT}`,
        )
      }
      const actual = createHash("sha256")
        .update(await readFile(file))
        .digest("hex")
      if (actual !== archive.sha256) {
        throw new Error(
          `Could not scan for secrets: the download from ${archive.url} did not match its pinned checksum, so it was not run. ${OPT_OUT}`,
        )
      }
      const extracted = await (file.endsWith(".zip") ? tc.extractZip(file) : tc.extractTar(file))
      dir = await tc.cacheDir(extracted, TOOL, pin.version)
    } finally {
      await rm(temp, { recursive: true, force: true })
    }
  }
  return join(dir, platform.startsWith("win32") ? "betterleaks.exe" : "betterleaks")
}

function exec(file: string, args: string[], env: NodeJS.ProcessEnv): Promise<Exit> {
  return new Promise((done) => {
    execFile(file, args, { env, maxBuffer: 64 * 1024 * 1024 }, (error, _stdout, stderr) => {
      // `code` is the exit code, or a string such as ENOENT when it never ran.
      done({ code: error ? (error.code ?? error.signal ?? "unknown") : 0, stderr })
    })
  })
}

/** The parts of Betterleaks' JSON report the action reads. */
interface BetterleaksReport {
  findings: {
    rule_id: string
    description: string
    attributes: Record<string, string>
    location: { path: string; start_line: number }
  }[]
  scan: { state: string }
}

async function readReport(path: string): Promise<BetterleaksReport | undefined> {
  try {
    return JSON.parse(await readFile(path, "utf8")) as BetterleaksReport
  } catch {
    return undefined
  }
}

/** Only these fields: the report's match and commit author stay out of the log. */
function toSecret(finding: BetterleaksReport["findings"][number]): Secret {
  return {
    rule: finding.rule_id,
    description: finding.description,
    path: finding.location.path,
    line: finding.location.start_line,
    commit: finding.attributes["git.sha"] ?? "",
  }
}

/** Betterleaks' own error, without its timestamp, else how it exited. */
function reason(stderr: string, code: number | string): string {
  const error = /\b(?:ERR|FTL) (.+)$/m.exec(stderr)?.[1]
  return error ? `${error.trim()}.` : `Betterleaks ended with ${code}.`
}
