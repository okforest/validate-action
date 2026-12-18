import { t as SourceOffsets } from "./source-view-4c83cce3.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/drop.js
/**
* The end of the character v12 dropped at `b` (a `drop` hole at or after `holes[from]`), which
* belongs to the token before it; else `b`.
*/
function dropAt(holes, from, b) {
	let k = from;
	while (k < holes.length && (holes[k]?.start ?? b) < b) k++;
	const h = holes[k];
	return h && h.start === b && h.kind === "drop" ? h.end : b;
}
/** The view's text with the tag-attribute quotes v12 turned into `'` turned so too. */
function tagQuotes(view) {
	const { text, mask, runs } = view;
	if (!mask) return text;
	const at = runs ? new SourceOffsets(runs) : void 0;
	let out = "";
	let from = 0;
	for (let i = text.indexOf("\""); i !== -1; i = text.indexOf("\"", i + 1)) {
		if (((mask[at ? at.source(i) : i] ?? 0) & 1) === 0) continue;
		out += text.slice(from, i) + "'";
		from = i + 1;
	}
	return out + text.slice(from);
}
export { tagQuotes as n, dropAt as t };
