import { type Finding, ruleUrl, type ValidationReport } from "@okforest/validate"
import { cell, secretsMarkdown, summaryMarkdown } from "../src/summary.js"

const report = (
  findings: Finding[],
  adjusted: ValidationReport["adjusted"] = [],
): ValidationReport => ({
  schemaVersion: 1,
  tool: { name: "okforest/validate-action", version: "1.0.0" },
  path: "docs",
  summary: {
    ok: !findings.some((f) => f.severity === "error"),
    errors: findings.filter((f) => f.severity === "error").length,
    warnings: findings.filter((f) => f.severity === "warning").length,
    infos: findings.filter((f) => f.severity === "info").length,
    concepts: 3,
    files: 4,
  },
  adjusted,
  findings: findings.map((f) => ({ ...f, docs: ruleUrl(f.ruleId) })),
})

const toWorkspace = (file: string) => `docs/${file}`
const links = { server: "https://github.com", repository: "acme/knowledge", sha: "abc123" }

describe("summaryMarkdown", () => {
  it("says so when there are no findings", () => {
    expect(summaryMarkdown(report([]), { toWorkspace })).toBe(
      "## OKForest Validate\n\n✅ No problems · 3 concepts in 4 files · `docs`\n",
    )
  })

  it("says how many rules the tree relaxes, with findings or none", () => {
    const off = [
      { ruleId: "okforest/slug", defaultSeverity: "warning", severity: "off" },
    ] satisfies ValidationReport["adjusted"]
    const line = "\n\n1 rule relaxed in .okforest/settings.yaml (1 off)\n"
    expect(summaryMarkdown(report([], off), { toWorkspace })).toMatch(`\`docs\`${line}`)
    const finding: Finding = { ruleId: "okf/type", severity: "error", message: "No.", file: "a.md" }
    expect(summaryMarkdown(report([finding], off), { toWorkspace })).toMatch(
      `\`docs\`${line}\n| | Location`,
    )
  })

  it("lists a change's new findings, then those already there", () => {
    const error: Finding = { ruleId: "okf/type", severity: "error", message: "No.", file: "a.md" }
    const old: Finding = { ...error, severity: "warning", file: "b.md", existing: true }
    const mixed = report([error, old])
    expect(summaryMarkdown(mixed, { toWorkspace, compared: true })).toBe(
      [
        "## OKForest Validate",
        "",
        "❌ 1 new error, 0 new warnings, 0 new info · 3 concepts in 4 files · `docs`",
        "",
        "| | Location | Finding | Rule |",
        "|---|---|---|---|",
        "| ❌ Error | docs/a.md | No. | [`okf/type`](https://www.okforest.ai/docs/rules/okf/type/) |",
        "",
        "### Already there",
        "",
        "0 errors, 1 warning, 0 info from before this change, which it doesn't have to fix.",
        "",
        "| | Location | Finding | Rule |",
        "|---|---|---|---|",
        "| ⚠️ Warning | docs/b.md | No. | [`okf/type`](https://www.okforest.ai/docs/rules/okf/type/) |",
        "",
      ].join("\n"),
    )
    // New ones first, when there isn't room for all of them.
    const short = summaryMarkdown(mixed, { toWorkspace, compared: true, maxRows: 1 })
    expect(short).toContain("docs/a.md")
    expect(short).not.toContain("docs/b.md")
    expect(short).toContain("…and 1 more.")

    const oldError = report([{ ...error, existing: true }])
    expect(summaryMarkdown(oldError, { toWorkspace, compared: true })).toContain(
      "✅ No new problems · 3 concepts in 4 files · `docs`\n\n### Already there\n\n1 error,",
    )
  })

  it("lists every finding with a link to its line", () => {
    const markdown = summaryMarkdown(
      report([
        {
          ruleId: "okf/type",
          severity: "error",
          message: "Missing `type`.",
          file: "a.md",
          line: 1,
          column: 1,
        },
        {
          ruleId: "okf/broken-link",
          severity: "warning",
          message: "`b.md` does not exist.",
          file: "a.md",
          line: 9,
        },
        {
          ruleId: "okf/okf-version",
          severity: "info",
          message: "Declare the OKF version.",
          file: "index.md",
        },
      ]),
      { toWorkspace, links },
    )
    expect(markdown).toBe(
      [
        "## OKForest Validate",
        "",
        "❌ 1 error, 1 warning, 1 info · 3 concepts in 4 files · `docs`",
        "",
        "| | Location | Finding | Rule |",
        "|---|---|---|---|",
        "| ❌ Error | [docs/a.md:1:1](https://github.com/acme/knowledge/blob/abc123/docs/a.md#L1) | Missing `type`. | [`okf/type`](https://www.okforest.ai/docs/rules/okf/type/) |",
        "| ⚠️ Warning | [docs/a.md:9](https://github.com/acme/knowledge/blob/abc123/docs/a.md#L9) | `b.md` does not exist. | [`okf/broken-link`](https://www.okforest.ai/docs/rules/okf/broken-link/) |",
        "| ℹ️ Info | [docs/index.md](https://github.com/acme/knowledge/blob/abc123/docs/index.md) | Declare the OKF version. | [`okf/okf-version`](https://www.okforest.ai/docs/rules/okf/okf-version/) |",
        "",
      ].join("\n"),
    )
  })

  it("passes with a check mark when there are only warnings", () => {
    const markdown = summaryMarkdown(
      report([
        {
          ruleId: "okf/description",
          severity: "warning",
          message: "No description.",
          file: "a.md",
        },
      ]),
      { toWorkspace },
    )
    expect(markdown).toContain("✅ 0 errors, 1 warning, 0 info")
    expect(markdown).toContain("| ⚠️ Warning | docs/a.md | No description. |")
  })

  it("leaves rows past the limit to the JSON report", () => {
    const findings: Finding[] = ["a", "b", "c"].map((name) => ({
      ruleId: "okf/type",
      severity: "error",
      message: "Missing `type`.",
      file: `${name}.md`,
    }))
    const markdown = summaryMarkdown(report(findings), { toWorkspace, maxRows: 2 })
    expect(markdown).toContain("docs/b.md")
    expect(markdown).not.toContain("docs/c.md")
    expect(markdown).toContain(
      "…and 1 more. Every finding is in the JSON report (the `report` output).",
    )
  })
})

describe("cell", () => {
  it("keeps a table cell on one line and escapes pipes and HTML outside code", () => {
    expect(cell("a | b\n<br> & `x | <y>`")).toBe("a \\| b &lt;br&gt; &amp; `x \\| <y>`")
  })
})

describe("secretsMarkdown", () => {
  const secret = { rule: "r", description: "A | key", path: "a.md", line: 2, commit: "0123456789" }

  it("lists each secret, without links when the run has no repository", () => {
    expect(secretsMarkdown([secret], { advice: "Replace it." })).toContain(
      "❌ 1 secret found, so the tree was not validated\n\nReplace it.",
    )
    expect(secretsMarkdown([secret], { advice: "" })).toContain(
      "| a.md:2 | 0123456 | A \\| key | `r` |",
    )
  })

  it("stops at the most rows a summary holds", () => {
    const text = secretsMarkdown([secret, secret, secret], { advice: "", maxRows: 1 })
    expect(text.match(/a\.md:2/g)).toHaveLength(1)
    expect(text).toContain("…and 2 more.")
  })
})
