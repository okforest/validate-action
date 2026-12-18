import { t as readLabel } from "./markdown-warning-040546e1.js";
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/model.js
/**
* The side of the spine the top-level cause at 0-based `index` is drawn on, and its sub-causes
* with it: v12's alternation, even indices (the 1st, 3rd, … cause) above, odd ones below.
*/
const sideOf = (index) => index % 2 === 0 ? "upper" : "lower";
/**
* Visits every cause under `causes`, at any depth, in source order (pre-order), with its depth
* (1 for a top-level cause) and whether it is the last of its siblings. A loop, not recursion:
* chains run thousands of causes deep.
*/
function eachCause(causes, visit) {
	const stack = [];
	const push = (nodes, depth) => {
		for (let i = nodes.length - 1; i >= 0; i--) stack.push([
			nodes[i],
			depth,
			i === nodes.length - 1
		]);
	};
	push(causes, 1);
	for (let top = stack.pop(); top !== void 0; top = stack.pop()) {
		const [cause, depth, last] = top;
		visit(cause, depth, last);
		push(cause.causes, depth + 1);
	}
}
/** The number of causes under `causes`, at any depth. */
function causeCount(causes) {
	let n = 0;
	eachCause(causes, () => n++);
	return n;
}
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/labels.js
/**
* Every text the ishikawa layout hands to core's label layout (D176, D178), as written: the
* effect, then every cause and sub-cause in source order (pre-order).
*/
function ishikawaLabels(model) {
	const out = [];
	if (model.effect) out.push(model.effect.text);
	eachCause(model.causes, (c) => out.push(c.text));
	return out;
}
/**
* A laid-out label as one line of plain text, as the SVG's `<title>` and the text output write
* it: its lines as laid out (entities decoded, markup gone), joined by a space, so a `<br>` or
* a wrap reads as one, blanks collapsed. `line` rewrites each line first (the text output's
* ASCII bullets).
*/
function plainLabel(lines, line = (t) => t) {
	return lines.map((runs) => line(runs.map((r) => r.text).join(""))).join(" ").replace(/\s+/g, " ").trim();
}
/**
* The front-matter `title` as one line, as the SVG's `<title>` and the text output's first line
* write it: blanks collapsed and trimmed; `undefined` when it has no text.
*/
function plainTitle(title) {
	return title?.replace(/\s+/g, " ").trim() || void 0;
}
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/label-source.js
/**
* How the effect, a cause or a sub-cause is read (#1368), in SVG and in text alike. The parser
* keeps each line as written, so the handler finds a line that is wholly a quoted markdown
* string itself; with `markdownAlwaysOn` every line is markdown. A plain line that holds an
* emphasis pair gives the render its `MARKDOWN_NOT_READ` warning.
*/
const ishikawaLabelSource = (text, ctx) => readLabel(text, void 0, ctx);
export { causeCount as a, plainTitle as i, ishikawaLabels as n, eachCause as o, plainLabel as r, sideOf as s, ishikawaLabelSource as t };
