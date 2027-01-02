import { mkdtemp, readFile, writeFile } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import type { D2Module, MermaidModule, ValidationReport } from "@okforest/validate"
import { type RunOptions, run } from "../src/main.js"

export const workspace = fileURLToPath(new URL("..", import.meta.url))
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
export async function act(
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
    // Not the event of the CI run these tests are in.
    GITHUB_EVENT_NAME: "push",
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
