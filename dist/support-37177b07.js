import { t as Kind } from "./tokens-6abe55eb.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/ast.js
/**
* AST base types and semantic AST ids (DESIGN §4.2, R-PARSE-8, D53, D69).
*
* An `AstId` is built from the user's own names, never from offsets, so it survives edits
* elsewhere in the text, including edits to the element's own label:
*
* | element                       | id          |
* | ----------------------------- | ----------- |
* | node `A`                      | `n:A`       |
* | the 2nd mention of node `A`   | `n:A@2`     |
* | edge `A --> B`                | `e:A>B`     |
* | the 2nd parallel `A`→`B` edge | `e:A>B#2`   |
* | subgraph `one`                | `s:one`     |
* | 3rd unnamed `st` statement    | `st:3`      |
*
* `%`, `>`, `@` and `#` inside names are percent-encoded (`%25`, `%3E`, `%40`, `%23`).
* Renderers write the id as `data-ast`.
*/
/**
* The arguments of an {@link AstCallback} as v12's `setClickFunc` passed them: `args` split at
* each comma followed by an even number of `"` up to the end
* (`/,(?=(?:(?:[^"]*"){2})*[^"]*$)/`, here a linear scan), each item trimmed and stripped of
* one pair of surrounding quotes (a lone `"` both starts and ends with one, so it becomes `''`,
* as v12's `substr(1, length - 2)` gave); `[id]`, the element's id, when there are no
* arguments (D675).
*/
function callbackArgs(id, args) {
	if (args === void 0) return [id];
	let after = 0;
	for (const c of args) if (c === "\"") after++;
	const out = [];
	let from = 0;
	for (let i = 0; i <= args.length; i++) {
		const c = args[i];
		if (c === "\"") after--;
		else if (i === args.length || c === "," && after % 2 === 0) {
			const item = args.slice(from, i).trim();
			out.push(item.startsWith("\"") && item.endsWith("\"") ? item.slice(1, -1) : item);
			from = i + 1;
		}
	}
	return out;
}
function esc(name) {
	for (let i = 0; i < name.length; i++) {
		const c = name.charCodeAt(i);
		if (c === 37 || c === 62 || c === 64 || c === 35) return name.replace(/[%>@#]/g, (ch) => `%${ch.charCodeAt(0).toString(16).toUpperCase()}`);
	}
	return name;
}
function bump(seen, key) {
	const n = (seen.get(key) ?? 0) + 1;
	seen.set(key, n);
	return n;
}
/** `n:<name>`: the id of a node's first mention, which is also its vertex's id. */
function nodeId(name) {
	return `n:${esc(name)}`;
}
/**
* Hands out the ids of one parse. Create one per parse; ids depend on call order. Mentions are
* counted by the names as written, per kind: escaping is one-to-one, so this counts the same
* as counting the ids without building them first.
*/
var AstIds = class {
	nodes = /* @__PURE__ */ new Map();
	edges = /* @__PURE__ */ new Map();
	subgraphs = /* @__PURE__ */ new Map();
	statements = /* @__PURE__ */ new Map();
	/** `n:<name>`, then `n:<name>@2`, `@3`, … for later mentions. */
	node(name) {
		const n = bump(this.nodes, name);
		const id = nodeId(name);
		return n === 1 ? id : `${id}@${n}`;
	}
	/** `e:<from>><to>`, then `#2`, `#3`, … for parallel edges. */
	edge(from, to) {
		let ends = this.edges.get(from);
		if (!ends) this.edges.set(from, ends = /* @__PURE__ */ new Map());
		const n = bump(ends, to);
		const id = `e:${esc(from)}>${esc(to)}`;
		return n === 1 ? id : `${id}#${n}`;
	}
	/** `s:<id>`, then `@2`, … if the same subgraph id is opened again. */
	subgraph(name) {
		const n = bump(this.subgraphs, name);
		const id = `s:${esc(name)}`;
		return n === 1 ? id : `${id}@${n}`;
	}
	/** `<kind>:<n>`: 1-based ordinal among the statements of `kind` with no user name. */
	statement(kind) {
		return `${kind}:${bump(this.statements, kind)}`;
	}
};
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/support.js
/**
* Small pieces every hand-written parser repeats: the statement-level stop sentinel, the
* "got …" text of an unexpected token, and the escaping of names inside AST ids.
*/
/**
* Thrown inside a parser after a diagnostic is recorded; caught at statement level. One
* instance, so its stack is captured once.
*/
var Stop = class extends Error {};
const STOP = /* @__PURE__ */ new Stop();
/** The characters every AST id escapes: the id grammar's own (`%`, `>`, `@`, `#`). */
const ID_RESERVED = "%>@#";
/** Control characters, lone surrogates and non-characters, which some diagrams escape too. */
const ID_CONTROL = "\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f\\ud800-\\udfff\\ufffe\\uffff";
const TWO_DIGITS = 128;
/**
* An escaper of names inside AST ids: each UTF-16 unit in `set` (the inside of a regex
* character class) becomes `%XX` (`%XXXX` from U+0080 on). Diagrams differ in what they
* escape, so each passes its own set.
*/
function idEscaper(set = ID_RESERVED) {
	const needs = new RegExp(`[${set}]`, "u");
	const all = new RegExp(`[${set}]`, "gu");
	const hex = (c) => {
		const n = c.charCodeAt(0);
		return `%${n.toString(16).toUpperCase().padStart(n < TWO_DIGITS ? 2 : 4, "0")}`;
	};
	return (name) => needs.test(name) ? name.replace(all, hex) : name;
}
/**
* What an "Expected …, got …" message says was found: the end, a line break, or the token's
* text (trimmed, its first line, at most 24 characters) in backticks.
*/
function foundText(kind, raw) {
	if (kind === Kind.EOF) return "the end of the text";
	if (kind === Kind.Newline) return "a line break";
	const text = raw.trim();
	const line = text.split("\n", 1)[0] ?? "";
	return line.length > 24 || line !== text ? `\`${line.slice(0, 24)}…\`` : `\`${line}\``;
}
/** A `related` entry marking the end of the text for an unclosed construct. */
function eofRelated(src, range = {
	start: src.length,
	end: src.length
}) {
	return {
		message: "The text ends here.",
		range
	};
}
/** Diagnostic `extra` holding an end-of-text `related` note for an unclosed construct. */
function eofNote(src, range) {
	return { related: [eofRelated(src, range)] };
}
export { eofNote as a, idEscaper as c, nodeId as d, Stop as i, AstIds as l, ID_RESERVED as n, eofRelated as o, STOP as r, foundText as s, ID_CONTROL as t, callbackArgs as u };
