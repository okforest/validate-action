import { n as cellWidth, t as cellMeasurer } from "./measurer-004ea04d.js";
import { r as layoutLabel } from "./markdown-warning-040546e1.js";
import { i as armOf, o as glyphFor, r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { D as losesEmphasis, T as flatRuns, f as glyphSetOf, k as markRuns, t as asciiDropped } from "./diagram-37dcaef0.js";
import { i as plainTitle, o as eachCause, r as plainLabel, t as ishikawaLabelSource } from "./label-source-f87071a2.js";
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/ascii/outline.js
/** `tree(1)`'s connectors, a branch to a cause, to the last one, and the trunk past a cause. */
const TREE = {
	unicode: {
		tee: "├── ",
		last: "└── ",
		bar: "│   "
	},
	ascii: {
		tee: "|-- ",
		last: "`-- ",
		bar: "|   "
	}
};
/** The column the tree's trunk hangs from: the effect's first, after the border and a space. */
const TRUNK = 2;
/**
* The outline of `effect` (plain text) and `causes`, each written as `textOf` gives it: `\n`
* line ends, no trailing spaces, never cropped (an `ASCII_TOO_WIDE` warning is the API's). The
* front-matter `title` (one line, `labels.ts`), when given, is centred on the first line (D82).
*/
function drawOutline(effect, causes, textOf, glyphs, title, mark) {
	const plain = (l) => glyphs.name === "ascii" && l.left ? plainLabel(l.lines, (t) => t.replace(/^(\s*)[•◦]/u, "$1-")) : plainLabel(l.lines);
	const titleRows = title ? 1 : 0;
	const box = new Canvas();
	const width = cellWidth(plain(effect)) + 4;
	drawBox(box, glyphs, {
		x: 0,
		y: 0,
		width,
		height: 3
	});
	drawText(box, TRUNK, 1, plain(effect));
	if (mark) {
		for (let i = 0; i < 3; i++) mark(0, titleRows + i, width, { role: "border" });
		mark(1, titleRows + 1, width - 2, { role: "fill" });
		markRuns(mark, TRUNK, titleRows + 1, flatRuns(effect.lines, true));
	}
	if (causes.length > 0) box.set(TRUNK, 2, glyphFor(armOf(3, 1) | armOf(1, 1) | armOf(2, 1), glyphs));
	const lines = box.toString().split("\n");
	const t = TREE[glyphs.name];
	const prefixes = ["", " ".repeat(TRUNK)];
	eachCause(causes, (cause, depth, last) => {
		const prefix = prefixes[depth];
		const branch = prefix + (last ? t.last : t.tee);
		const label = textOf(cause);
		if (mark) {
			const y = titleRows + lines.length;
			mark(0, y, branch.length, { role: "connector" });
			markRuns(mark, branch.length, y, flatRuns(label.lines, true));
		}
		lines.push((branch + plain(label)).trimEnd());
		prefixes[depth + 1] = prefix + (last ? " ".repeat(t.bar.length) : t.bar);
	});
	if (title) {
		mark?.(0, 0, 1e400, { role: "label" });
		const across = lines.reduce((m, l) => Math.max(m, cellWidth(l)), 0);
		lines.unshift(" ".repeat(Math.max(0, Math.floor((across - cellWidth(title)) / 2))) + title);
	}
	return lines.join("\n");
}
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/ascii.js
/** The cell measurer ignores the font: one key for every label. */
const FONT = {
	family: "",
	size: 1,
	weight: 400
};
/**
* The ishikawa `ascii` hook (DESIGN §12.1): the outline as text, `\n` line ends, no trailing
* spaces, never cropped (the API adds `ASCII_TOO_WIDE`, R-ASCII-8). The layout is not read. An
* empty body (no effect) is its front-matter title alone, or the empty string with no title, as
* the SVG draws nothing.
*/
function ascii(model, _layout, ctx) {
	const { effect } = model;
	const title = plainTitle(model.title);
	if (!effect) {
		if (title) ctx.styleCells?.(0, 0, 1e400, { role: "label" });
		return title ?? "";
	}
	const glyphs = glyphSetOf(ctx.config);
	const options = ctx.inline ? { inline: ctx.inline } : {};
	const dropped = [];
	const measure = (text, ast) => {
		const source = ishikawaLabelSource(text, ctx);
		const label = layoutLabel(source.text, FONT, 1e400, cellMeasurer, {
			...options,
			...source
		});
		if (losesEmphasis(label, Boolean(ctx.styleCells))) dropped.push(ast);
		return label;
	};
	const text = drawOutline(measure(effect.text, effect.ast), model.causes, (c) => measure(c.text, c.ast), glyphs, title, ctx.styleCells);
	if (dropped.length > 0) ctx.warn(asciiDropped("emphasis", dropped, "support for some inline label styles"));
	return text;
}
export { ascii };
