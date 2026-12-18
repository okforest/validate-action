// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/facet.js
const span = (start, end) => ({
	start,
	end
});
/**
* `r` without the blanks at its ends. A range of blanks only comes out empty, or, with
* `keepBlank`, as it is.
*/
function trimmed(text, r, keepBlank = false) {
	let { start, end } = r;
	while (start < end && /\s/.test(text[start])) start++;
	while (end > start && /\s/.test(text[end - 1])) end--;
	return start < end || !keepBlank ? span(start, end) : span(r.start, r.end);
}
/** Markdown inline code holding `text` as written, whatever backticks it has. */
function code(text) {
	const runs = text.match(/`+/g) ?? [];
	const fence = "`".repeat(Math.max(0, ...runs.map((r) => r.length)) + 1);
	const pad = text.startsWith("`") || text.endsWith("`") || text === "" ? " " : "";
	return `${fence}${pad}${text}${pad}${fence}`;
}
export { span as n, trimmed as r, code as t };
