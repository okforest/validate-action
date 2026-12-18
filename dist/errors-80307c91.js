import { n as LIMIT_CODES, r as LimitError, u as isLimitCode } from "./limits-ae4e8715.js";
import { n as clampDiagnosticEof, r as clampEofRange } from "./diagnostics-03673152.js";
import { t as LineIndex } from "./positions-f3f5e844.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/format.js
/**
* Plain-text rendering of a diagnostic with a source snippet and a caret (R-ERR-2): the form
* error messages and the error image show. Positions are 1-based for people.
*/
function snippet(src, lines, range, gutter) {
	const { line, column } = lines.position(range.start);
	const start = lines.offset(line, 0);
	const text = src.slice(start, lines.offset(line, Number.MAX_SAFE_INTEGER)).replace(/\t/g, " ");
	const width = Math.max(1, Math.min(range.end, start + text.length) - range.start);
	return [`${String(line + 1).padStart(gutter)} | ${text}`, `${" ".repeat(gutter)} | ${" ".repeat(column)}${"^".repeat(width)}`];
}
/**
* ```text
* Error at line 3, column 3: Unclosed node label: … Add `]` to close it.
* 3 |   A[one
*   |    ^
* Expected: label text or `]`
* Note at line 5, column 1: The text ends here.
* ```
*/
const SEVERITY_LABEL = {
	error: "Error",
	warning: "Warning",
	info: "Note"
};
function formatDiagnostic(src, d, lines = new LineIndex(src)) {
	const clamped = clampDiagnosticEof(src, d);
	const at = lines.position(clamped.range.start);
	const related = clamped.related ?? [];
	const gutter = String(Math.max(at.line, ...related.map((r) => lines.position(r.range.start).line)) + 1).length;
	const out = [`${SEVERITY_LABEL[clamped.severity]} at line ${at.line + 1}, column ${at.column + 1}: ${clamped.message}`];
	out.push(...snippet(src, lines, clamped.range, gutter));
	if (clamped.expected?.length) out.push(`Expected: ${clamped.expected.join(", ")}`);
	for (const r of related) {
		const p = lines.position(r.range.start);
		out.push(`Note at line ${p.line + 1}, column ${p.column + 1}: ${r.message}`);
		out.push(...snippet(src, lines, r.range, gutter));
	}
	return out.join("\n");
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/pipeline/errors.js
/**
* Typed errors of the render pipeline (DESIGN §11, R-ERR-1, R-COMPAT-7, R-API-2).
*/
const LIMIT_BY_CODE = new Map(Object.entries(LIMIT_CODES).map(([name, code]) => [code, name]));
function firstLine(text) {
	const end = text.search(/[\r\n]/);
	return end === -1 ? text : text.slice(0, end);
}
function resolvePosition(source, rawOffset, length) {
	if (source === void 0) return {
		offset: rawOffset,
		line: 1,
		column: 1
	};
	const offset = length === 0 && rawOffset === source.length ? clampEofRange(source, {
		start: rawOffset,
		end: rawOffset
	}).start : rawOffset;
	const at = new LineIndex(source).position(offset);
	return {
		offset,
		line: at.line + 1,
		column: at.column + 1
	};
}
function resolveDiagnostics(source, diagnostics) {
	if (!diagnostics) return [];
	if (source === void 0) return diagnostics;
	return diagnostics.map((d) => clampDiagnosticEof(source, d));
}
function resolveLimit(init, diagnostics) {
	if (init.limit !== void 0) return init.limit;
	if (init.cause instanceof LimitError) return init.cause.limit;
	return diagnostics.map((d) => LIMIT_BY_CODE.get(d.code)).find((n) => n !== void 0);
}
/**
* The one error type `render`, `renderSync`, `prepare` and `parse` reject or throw with.
*
* - `message` is the full formatted error text: a multi-line code frame with source snippet and
*   caret for diagnostic errors (matching v12 and `renderErrorSvg`; `DESIGN §11`, `R-ERR-2`,
*   `D85`, `D947`), or the full error message (which may include a hint line) otherwise.
* - `shortMessage` is always a single-line summary (`D947`): `diagnostics[0].message` when
*   `diagnostics` is non-empty, otherwise the first line of `message` (before any `\r` or `\n`).
* - `diagnostics[0].message` holds the primary diagnostic's message when `diagnostics` is
*   non-empty (syntax, semantic, and parser-limit errors); `diagnostics` is empty for errors
*   without parse diagnostics.
*/
var MermaidError = class extends Error {
	code;
	/**
	* Single-line summary of the error (`D947`): `diagnostics[0].message` when `diagnostics` is
	* non-empty, otherwise the first line of `message` (before any `\r` or `\n`).
	*/
	shortMessage;
	/** 1-based, in the original source (front matter included). */
	line;
	/** 1-based. */
	column;
	offset;
	length;
	expected;
	/** Every diagnostic; the first is the primary one (`diagnostics[0].message`). */
	diagnostics;
	/** For `code: 'LIMIT'`: which limit was breached (`maxEdges`, `maxSourceLength`, …). */
	limit;
	constructor(code, message, init = {}) {
		super(message, init.cause === void 0 ? void 0 : { cause: init.cause });
		this.name = "MermaidError";
		this.code = code;
		this.length = init.length ?? 0;
		const pos = resolvePosition(init.source, init.offset ?? 0, this.length);
		this.offset = pos.offset;
		this.line = pos.line;
		this.column = pos.column;
		if (init.expected) this.expected = init.expected;
		this.diagnostics = resolveDiagnostics(init.source, init.diagnostics);
		this.shortMessage = this.diagnostics[0]?.message ?? firstLine(message);
		if (code === "LIMIT") {
			const limit = resolveLimit(init, this.diagnostics);
			if (limit !== void 0) this.limit = limit;
		}
	}
};
/** `renderSync` was asked to draw with something `prepare`/`preload` has not loaded. */
var NotLoadedError = class extends MermaidError {
	missing;
	constructor(missing) {
		super("NOT_LOADED", `Not loaded: ${missing.map((r) => `${r.kind} "${r.name}"`).join(", ")}. Call prepare() or preload() first, or use render().`);
		this.name = "NotLoadedError";
		this.missing = missing;
	}
};
/** A diagram type does not support the requested output format (R-ASCII-5, D58). */
var UnsupportedFormatError = class extends MermaidError {
	diagramType;
	format;
	constructor(diagramType, format) {
		super("UNSUPPORTED_FORMAT", `Diagram type "${diagramType}" cannot be rendered as ${format}.`);
		this.name = "UnsupportedFormatError";
		this.diagramType = diagramType;
		this.format = format;
	}
};
function errorClass(code) {
	if (isLimitCode(code)) return "LIMIT";
	return SEMANTIC.has(code) ? "SEMANTIC" : "SYNTAX";
}
const SEMANTIC = /* @__PURE__ */ new Set([
	"UNKNOWN_SHAPE",
	"SHAPE_DATA",
	"LINK_STYLE_INDEX",
	"UNKNOWN_DIRECTION",
	"EMBED_DUPLICATE_ID"
]);
/**
* The error for a parse whose diagnostics include errors, or undefined when there are none.
* The message is the primary diagnostic with its snippet and caret (R-ERR-2).
*/
function errorFromDiagnostics(source, diagnostics) {
	const all = diagnostics.filter((d) => d.severity === "error");
	const limit = all.find((d) => isLimitCode(d.code));
	const errors = (limit ? [limit, ...all.filter((d) => d !== limit)] : all).map((d) => clampDiagnosticEof(source, d));
	const first = errors[0];
	if (!first) return void 0;
	let message = formatDiagnostic(source, first, new LineIndex(source));
	if (errors.length > 1) message += `\n(${errors.length - 1} more error${errors.length > 2 ? "s" : ""})`;
	return new MermaidError(errorClass(first.code), message, {
		source,
		offset: first.range.start,
		length: first.range.end - first.range.start,
		expected: first.expected,
		diagnostics: errors
	});
}
export { formatDiagnostic as a, errorFromDiagnostics as i, NotLoadedError as n, UnsupportedFormatError as r, MermaidError as t };
