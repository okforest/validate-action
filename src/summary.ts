import { type ReportFinding, relaxedSummary, type ValidationReport } from "@okforest/validate"
import { findingUrl, type Links } from "./locations.js"
import type { Secret } from "./secrets.js"

/** Rows beyond this are left to the JSON report (a step summary is capped at 1 MiB). */
export const MAX_ROWS = 1000

const ICON = { error: "❌", warning: "⚠️", info: "ℹ️" } as const
const LABEL = { error: "Error", warning: "Warning", info: "Info" } as const

/** The job summary: totals, the rules the tree relaxes, then every finding as a table row. */
export function summaryMarkdown(
  report: ValidationReport,
  options: { toWorkspace: (file: string) => string; links?: Links; maxRows?: number },
): string {
  const { summary, findings } = report
  const max = options.maxRows ?? MAX_ROWS
  const scope = `${plural(summary.concepts, "concept")} in ${plural(summary.files, "file")}`
  const tree = `\`${report.path}\``
  const relaxed = relaxedSummary(report.adjusted)
  const out = ["## OKForest Validate", ""]
  if (findings.length === 0) {
    out.push(`✅ No problems · ${scope} · ${tree}`)
    if (relaxed) out.push("", relaxed)
    return `${out.join("\n")}\n`
  }
  const counts = `${plural(summary.errors, "error")}, ${plural(summary.warnings, "warning")}, ${summary.infos} info`
  out.push(`${summary.ok ? "✅" : "❌"} ${counts} · ${scope} · ${tree}`, "")
  if (relaxed) out.push(relaxed, "")
  out.push("| | Location | Finding | Rule |", "|---|---|---|---|")
  for (const finding of findings.slice(0, max)) {
    out.push(row(finding, options.toWorkspace(finding.file), options.links))
  }
  if (findings.length > max) {
    out.push(
      "",
      `…and ${findings.length - max} more. Every finding is in the JSON report (the \`report\` output).`,
    )
  }
  return `${out.join("\n")}\n`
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
