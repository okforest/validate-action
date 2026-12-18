import { t as Kind } from "./tokens-6abe55eb.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/document.js
/**
* Document-building, token-range, probe, mention-id and found-text helpers shared by
* non-flowchart parsers, kept out of `@mermaid-js/shared/parser/support` so flowchart's
* closure stays lean.
*/
/**
* `raw` trimmed and clipped to 24 characters in backticks; `empty` when `raw` trims to empty and
* `empty` is set.
*/
function quoteFound(raw, empty) {
	const text = raw.trim();
	if (empty !== void 0 && text === "") return empty;
	return text.length > 24 ? `\`${text.slice(0, 24)}…\`` : `\`${text}\``;
}
/** Range of token `j` in `tokens`, or `{ start: 0, end: 0 }` past the end. */
function tokenRange(tokens, j) {
	return {
		start: tokens.start[j] ?? 0,
		end: tokens.end[j] ?? 0
	};
}
/** Record that the rules test `kinds` at token `j` of `tokens` when `probe` is positioned there. */
function probeTested(probe, tokens, j, kinds, from = 0) {
	if (probe?.isAt(tokens, j, from)) probe.tested(kinds, tokens.start[j] ?? 0);
}
/** `base`, then `base@2`, `base@3`, … for later mentions. */
function mentionId(mentions, base) {
	const n = (mentions.get(base) ?? 0) + 1;
	mentions.set(base, n);
	return n === 1 ? base : `${base}@${n}`;
}
/** Warning diagnostics recorded on `st`. */
function parseWarnings(st) {
	return st.diagnostics.list.filter((d) => d.severity === "warning");
}
/** Wrap `children` in a `Document` AST node and return `st.result(...)`. */
function finishDocument(st, model, doc, tokens, options, probe) {
	const ast = {
		id: "doc",
		type: "Document",
		range: {
			start: doc.start,
			end: doc.end
		},
		children: doc.children
	};
	return st.result(model, ast, tokens, options, probe);
}
/**
* Shared token-kind indexing over a {@link TokenView}.
*/
var TokenParser = class {
	src;
	i = 0;
	constructor(src) {
		this.src = src;
	}
	kind(j = this.i) {
		return this.tokens.kind[j] ?? Kind.EOF;
	}
};
/**
* {@link TokenParser} with `start(j)` and `end(j)` offset accessors (`?? 0` past the end).
*/
var OffsetTokenParser = class extends TokenParser {
	start(j) {
		return this.tokens.start[j] ?? 0;
	}
	end(j) {
		return this.tokens.end[j] ?? 0;
	}
};
export { parseWarnings as a, tokenRange as c, mentionId as i, TokenParser as n, probeTested as o, finishDocument as r, quoteFound as s, OffsetTokenParser as t };
