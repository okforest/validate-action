import { type ReportFinding, relaxedSummary, type ValidationReport } from "@okforest/validate"
import { findingUrl, type Links } from "./locations.js"
import type { Secret } from "./secrets.js"

/** Rows beyond this are left to the JSON report (a step summary is capped at 1 MiB). */
export const MAX_ROWS = 1000

const ICON = { error: "❌", warning: "⚠️", info: "ℹ️" } as const
const LABEL = { error: "Error", warning: "Warning", info: "Info" } as const

/** The job summary: totals, the rules the tree relaxes, then every finding as
 * a table row. `compared` with the branch a change is going into, its new
 * findings come first, and those already there after them. */
export function summaryMarkdown(
  report: ValidationReport,
  options: {
    toWorkspace: (file: string) => string
    links?: Links
    maxRows?: number
    compared?: boolean
  },
): string {
  const { summary, findings } = report
  const max = options.maxRows ?? MAX_ROWS
  const added = findings.filter((finding) => !finding.existing)
  const existing = findings.filter((finding) => finding.existing)
  const scope = `${plural(summary.concepts, "concept")} in ${plural(summary.files, "file")}`
  const tree = `\`${report.path}\``
  const relaxed = relaxedSummary(report.adjusted)
  const table = (rows: readonly ReportFinding[]) => [
    "",
    "| | Location | Finding | Rule |",
    "|---|---|---|---|",
    ...rows.map((finding) => row(finding, options.toWorkspace(finding.file), options.links)),
  ]
  const isNew = options.compared ? "new " : ""
  const icon = added.some((finding) => finding.severity === "error") ? "❌" : "✅"
  const out = ["## OKForest Validate", ""]
  out.push(
    `${added.length === 0 ? `✅ No ${isNew}problems` : `${icon} ${counts(added, isNew)}`} · ${scope} · ${tree}`,
  )
  if (relaxed) out.push("", relaxed)
  const shown = added.slice(0, max)
  if (shown.length > 0) out.push(...table(shown))
  const rest = existing.slice(0, max - shown.length)
  if (existing.length > 0) {
    out.push("", "### Already there", "")
    out.push(`${counts(existing)} from before this change, which it doesn't have to fix.`)
  }
  if (rest.length > 0) out.push(...table(rest))
  const hidden = findings.length - shown.length - rest.length
  if (hidden > 0) {
    out.push(
      "",
      `…and ${hidden} more. Every finding is in the JSON report (the \`report\` output).`,
    )
  }
  return `${out.join("\n")}\n`
}

/** `1 error, 2 warnings, 0 info`, each of them `new ` when said to be. */
function counts(findings: readonly ReportFinding[], isNew = ""): string {
  const of = (severity: ReportFinding["severity"]) =>
    findings.filter((finding) => finding.severity === severity).length
  return `${plural(of("error"), `${isNew}error`)}, ${plural(of("warning"), `${isNew}warning`)}, ${of("info")} ${isNew}info`
}

/** The job summary when secrets are found: where each one is, never its value. */
export function secretsMarkdown(
  secrets: Secret[],
  options: { advice: string; links?: Links; maxRows?: number },
): string {
  const max = options.maxRows ?? MAX_ROWS
  const out = [
    "## OKForest Validate",
    "",
    `❌ ${plural(secrets.length, "secret")} found, so the tree was not validated`,
    "",
    options.advice,
    "",
    "| Location | Commit | Secret | Rule |",
    "|---|---|---|---|",
  ]
  for (const secret of secrets.slice(0, max)) {
    const text = cell(`${secret.path}:${secret.line}`)
    // The file as of the commit that added the secret, where the line is right.
    const url = findingUrl(
      options.links && { ...options.links, sha: secret.commit },
      secret.path,
      secret,
    )
    out.push(
      `| ${url ? `[${text}](${url})` : text} | ${secret.commit.slice(0, 7)} | ${cell(secret.description)} | \`${cell(secret.rule)}\` |`,
    )
  }
  if (secrets.length > max) out.push("", `…and ${secrets.length - max} more.`)
  return `${out.join("\n")}\n`
}

function row(finding: ReportFinding, path: string, links: Links | undefined): string {
  const position =
    finding.line === undefined
      ? ""
      : `:${finding.line}${finding.column ? `:${finding.column}` : ""}`
  const text = `${path}${position}`
  const url = findingUrl(links, path, finding)
  const location = url ? `[${cell(text)}](${url})` : cell(text)
  const severity = `${ICON[finding.severity]} ${LABEL[finding.severity]}`
  // The rule links to its documentation page on www.okforest.ai.
  const rule = `[\`${finding.ruleId}\`](${finding.docs})`
  return `| ${severity} | ${location} | ${cell(finding.message)} | ${rule} |`
}

/**
 * Text that is safe inside a GitHub-flavored markdown table cell: one line,
 * pipes escaped (GFM does this before parsing code spans, so it holds inside
 * them too), and HTML escaped outside code spans, where entities would show
 * literally.
 */
export function cell(text: string): string {
  return text
    .replace(/\r?\n/g, " ")
    .split(/(`[^`]*`)/)
    .map((part, i) =>
      i % 2 === 1 ? part : part.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"),
    )
    .join("")
    .replace(/\|/g, "\\|")
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`
