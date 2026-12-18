import { n as cellWidth, r as graphemes, t as cellMeasurer } from "./measurer-004ea04d.js";
import { l as Style } from "./table-5029bc73.js";
import { _ as parseColor } from "./url-policy-bb5e2aa0.js";
import { n as labelSource, r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { a as ascii, c as sideOf, i as armOf, l as unicode, o as glyphFor, r as drawText, s as junction } from "./draw-8016fe06.js";
import { t as asciiOptions } from "./options-6d24d0e6.js";
/** Column step per direction. */
const DX = [
	0,
	1,
	0,
	-1
];
/** Row step per direction. */
const DY = [
	-1,
	0,
	1,
	0
];
/** The direction from an edge's end cell into the box behind it: an end off the top points down. */
const INTO = {
	top: 2,
	right: 3,
	bottom: 0,
	left: 1
};
/** The direction back the way `d` goes. */
const opposite = (d) => (d + 2) % 4;
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/ascii/run-widths.js
/** A cluster belongs to the source run containing its first code unit. Formatting can change
* inside a combining sequence or emoji, while a terminal has only one style for that cluster. */
function runCellWidths(runs, line = runs.map((r) => r.text).join("")) {
	const widths = runs.map(() => 0);
	let index = 0, offset = 0, next = runs[0]?.text.length ?? 0;
	for (const grapheme of graphemes(line)) {
		while (offset >= next && index + 1 < runs.length) next += runs[++index].text.length;
		widths[index] += grapheme.width;
		offset += grapheme.text.length;
	}
	return widths;
}
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/ascii/styles.js
const color = (value) => typeof value === "string" && parseColor(value) ? value : void 0;
function ownerFor(role, checked, bits = 0) {
	const label = role === "label";
	const foreground = role === "fill" ? void 0 : color(label ? checked?.text.fill : checked?.shape.stroke);
	const background = role === "fill" || label ? color(checked?.shape.fill) : void 0;
	const weight = checked?.text["font-weight"];
	const bold = label && (Boolean(bits & Style.Bold) || weight === "bold" || String(weight) === "700");
	const italic = label && (Boolean(bits & Style.Italic) || checked?.text["font-style"] === "italic");
	return {
		role,
		...foreground || background || bold || italic ? { style: {
			...foreground && { foreground },
			...background && { background },
			...bold && { bold },
			...italic && { italic }
		} } : {}
	};
}
function droppedStyleKeys(checked, edge) {
	const shape = Object.entries(checked.shape).filter(([key, value]) => {
		if (edge && key === "fill") return value !== "none";
		return key !== "stroke" && key !== "fill" || !color(value);
	});
	const text = Object.entries(checked.text).filter(([key, value]) => {
		if (key === "fill") return !color(value);
		return !(key === "font-weight" && [
			"bold",
			"normal",
			"400",
			"700"
		].includes(String(value)) || key === "font-style" && ["italic", "normal"].includes(String(value)));
	});
	return [...shape.map(([key]) => "shape." + key), ...text.map(([key]) => "text." + key)];
}
function partiallyStyled(checked, edge) {
	return droppedStyleKeys(checked, edge).length > 0;
}
function boxOwnership(canvas, checked, rect) {
	const owners = canvas.ownership;
	if (!owners) return;
	const fill = ownerFor("fill", checked);
	for (let y = rect.y + 1; y < rect.y + rect.height - 1; y++) owners.mark(rect.x + 1, y, rect.width - 2, fill);
	owners.owner = ownerFor("border", checked);
}
function labelOwnership(canvas, label, x, y, width, { style, base = 0, leftAligned, centerLines } = {}) {
	if (!canvas.ownership) return;
	label.lines.forEach((runs, i) => {
		let col = label.left && !centerLines ? x + Math.floor((width - label.width) / 2) + (label.indents[i] ?? 0) : x + Math.floor((width - (label.widths[i] ?? 0)) / 2);
		if (leftAligned) col = x;
		const widths = runCellWidths(runs);
		for (const [j, run] of runs.entries()) {
			const cells = widths[j];
			canvas.ownership?.mark(col, y + i, cells, ownerFor("label", style, base | run.style));
			col += cells;
		}
	});
}
/** Mark measured runs on an already placed line, clipping the last run at a truncation. */
function markRuns(mark, x, y, runs, room = 1e400, { base = 0, style, title = false } = {}) {
	let used = 0;
	let previous;
	const widths = runCellWidths(runs);
	for (const [i, run] of runs.entries()) {
		const width = Math.min(room - used, widths[i]);
		const bits = base | run.style;
		if (previous?.bits !== bits) previous = {
			bits,
			owner: ownerFor("label", style, bits)
		};
		if (width > 0) mark(x + used, y, width, previous.owner);
		used += width;
		if (title && run.text.endsWith("​")) mark(x + used, y, 0, previous.owner);
		if (used >= room) break;
	}
}
const unsupportedEmphasis = Style.Sub | Style.Sup | Style.Strike | Style.Underline;
const terminalEmphasis = Style.Bold | Style.Italic;
function hasBits(label, bits) {
	return label?.lines.some((line) => line.some((run) => (run.style & bits) !== 0)) ?? false;
}
/** Plain callers keep their historical emphasis warning. Styled callers retain bold and italic. */
function losesEmphasis(label, styled) {
	return hasBits(label, styled ? unsupportedEmphasis : terminalEmphasis);
}
/** Formatting omitted from a measured label in the selected output. Monospace is native to both. */
function losesLabelStyle(label, styled) {
	return hasBits(label, unsupportedEmphasis | (styled ? 0 : terminalEmphasis));
}
/** Join the label's lines as one trimmed row, preserving style through whitespace handling. */
function flatRuns(lines, collapse) {
	const tokens = lines.flatMap((line, index) => {
		const parts = line.flatMap((run) => (run.text.match(/\s+|\S+/gu) ?? []).map((text) => ({
			text,
			style: run.style
		})));
		if (index) parts.unshift({
			text: " ",
			style: 0
		});
		return parts;
	});
	const first = tokens.findIndex((run) => run.text.trim() !== "");
	if (first < 0) return [];
	let end = tokens.length;
	while (tokens[end - 1].text.trim() === "") end--;
	const trimmed = tokens.slice(first, end);
	if (!collapse) return trimmed;
	const out = [];
	for (const run of trimmed) if (run.text.trim() !== "") out.push(run);
	else if (out.at(-1)?.text !== " ") out.push({
		text: " ",
		style: run.style
	});
	return out;
}
/** Match wrapped source words to their measured runs before applying display widths. */
function titleMarker(mark, label, top, style) {
	if (!mark || !label) return void 0;
	const tokens = flatRuns(label.lines, false).flatMap((run) => run.text.split(/(?<=\u200b)/u).map((text) => ({
		...run,
		text
	})));
	let next = 0;
	function take(piece) {
		if (piece === " " && tokens[next]?.text.trim() === "") return [{
			text: piece,
			style: tokens[next++].style
		}];
		if (piece.trim()) while (next < tokens.length && !tokens[next].text.trim()) next++;
		const out = [];
		let length = 0;
		while (length < piece.length && tokens[next] && piece.startsWith(tokens[next].text, length)) {
			const token = tokens[next++];
			out.push(token);
			length += token.text.length;
		}
		if (length < piece.length) out.push({
			text: piece.slice(length),
			style: 0
		});
		return out;
	}
	return (line, left, row) => {
		if (left) mark(0, top + row, left, { role: "label" });
		const pieces = line.match(/\s+|\S+/gu) ?? [];
		markRuns(mark, left, top + row, pieces.flatMap(take), 1e400, {
			title: true,
			style
		});
	};
}
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/ascii/diagram.js
/** Whether the route still joins the cells immediately outside its two ports. */
function joinsPorts(points, source, target) {
	const first = points[0];
	const last = points.at(-1);
	return first?.x === source.x && first.y === source.y && last?.x === target.x && last.y === target.y;
}
/** The cells of a box from its centre and size (the grid model's convention, `LayoutGraph.grid`). */
function cellRect(b) {
	const x = Math.round(b.x - b.width / 2 + .5);
	const y = Math.round(b.y - b.height / 2 + .5);
	return {
		x,
		y,
		width: Math.round(b.x + b.width / 2 - .5) - x + 1,
		height: Math.round(b.y + b.height / 2 - .5) - y + 1
	};
}
/** The direction from `a` to `b`, two cells on one row or column. */
function dirOf(a, b) {
	if (b.x !== a.x) return b.x > a.x ? 1 : 3;
	return b.y > a.y ? 2 : 0;
}
/** The cells a corner polyline passes, in order. */
function cellsOf(points) {
	const out = [];
	points.forEach((p, i) => {
		if (i === 0) return void out.push(p);
		const prev = points[i - 1];
		const d = dirOf(prev, p);
		const n = Math.abs(p.x - prev.x) + Math.abs(p.y - prev.y);
		for (let k = 1; k <= n; k++) out.push({
			x: prev.x + DX[d] * k,
			y: prev.y + DY[d] * k
		});
	});
	return out;
}
/**
* Draws a line over `cells`, its ends reaching `intoSource` and `intoTarget`. `line.dotted`
* draws its straight runs with those glyphs; `line.weight` 2 is a thick line.
*/
function drawLineCells(canvas, glyphs, cells, intoSource, intoTarget, line = {}) {
	const owners = canvas.ownership;
	const automatic = owners && owners.owner === owners.defaultOwner;
	if (automatic) owners.owner = { role: "connector" };
	const { dotted, weight = 1 } = line;
	const last = cells.length - 1;
	cells.forEach((c, i) => {
		let arms = 0;
		const arm = (d) => void (arms |= armOf(d, weight));
		if (i > 0) arm(dirOf(c, cells[i - 1]));
		if (i < last) arm(dirOf(c, cells[i + 1]));
		if (i === 0) arm(intoSource);
		if (i === last) arm(intoTarget);
		let glyph = glyphFor(arms, glyphs);
		if (dotted && arms === (armOf(3, weight) | armOf(1, weight))) glyph = dotted.h;
		if (dotted && arms === (armOf(0, weight) | armOf(2, weight))) glyph = dotted.v;
		if (glyph) canvas.draw(c.x, c.y, glyph);
	});
	if (automatic) owners.owner = owners.defaultOwner;
}
/**
* A rule across box `r` on row `y`, its ends merged into the box's sides (`├───┤`): under a
* header or a title. What is already drawn on the row merges too (a divider crosses it).
*/
function drawRule(canvas, glyphs, r, y) {
	const right = r.x + r.width - 1;
	for (let x = r.x; x <= right; x++) {
		const arms = (x > r.x ? armOf(3, 1) : 0) | (x < right ? armOf(1, 1) : 0);
		canvas.draw(x, y, glyphFor(arms, glyphs));
	}
}
/**
* A tee where a line leaves a box: on the border cell `end.into` of `end.cell`. With `merge`
* (the Unicode set) a one-armed stub towards the edge is merged into the border; else, or when
* nothing merges, the plain tee of `tees`.
*/
function tee(canvas, tees, merge, end, weight = 1) {
	const x = end.cell.x + DX[end.into];
	const y = end.cell.y + DY[end.into];
	const out = opposite(end.into);
	const fallback = sideOf(tees, out);
	if (!merge) return void canvas.set(x, y, fallback);
	const stub = glyphFor(armOf(out, weight), unicode);
	const merged = junction(canvas.get(x, y), stub);
	canvas.set(x, y, merged === stub ? fallback : merged);
}
/** The text of line `line` of a measured label, its runs joined; empty past its last line. */
const textOf = (label, line = 0) => (label.lines[line] ?? []).map((r) => r.text).join("");
/**
* Writes a label in a box `width` wide at `x`: each line centred, a list left-aligned as one
* block. `bullet` replaces a list item's own marker (ASCII has no `•`).
*/
function writeLabel(canvas, label, x, y, width, bullet) {
	label.lines.forEach((_, i) => {
		let text = textOf(label, i);
		if (bullet !== void 0 && label.left) text = text.replace(/^(\s*)[•◦]/, `$1${bullet}`);
		const left = x + Math.floor((width - label.width) / 2) + (label.indents[i] ?? 0);
		const centred = x + Math.floor((width - (label.widths[i] ?? 0)) / 2);
		drawText(canvas, label.left ? left : centred, y + i, text);
	});
}
/** `text` in at most `width` cells, cut with `mark` when it is longer. */
function cut(text, width, mark, emptyAtZero = false) {
	if (cellWidth(text) <= width) return text;
	if (emptyAtZero && width <= 0) return "";
	let out = "";
	let used = 0;
	for (const g of graphemes(text)) {
		if (used + g.width > width - 1) break;
		out += g.text;
		used += g.width;
	}
	return out + mark;
}
/** Wrap at whitespace or after a zero-width space, which stays in the drawn line (D646). */
function wrapTitle(text, width) {
	if (cellWidth(text) <= width) return [text];
	const lines = [];
	let line = "";
	let used = 0;
	let space = "";
	for (const word of text.match(/\s+|[^\s\u200b]+\u200b?|\u200b/gu) ?? []) {
		if (!word.trim()) {
			if (line) space = " ";
			continue;
		}
		const cells = cellWidth(word);
		if (used > 0 && used + space.length + cells > width) {
			lines.push(line);
			line = "";
			used = 0;
			space = "";
		}
		line += space + word;
		used += space.length + cells;
		space = "";
	}
	if (line) lines.push(line);
	return lines;
}
/**
* A drawing (a canvas, or its text) without its empty margin: the blank rows at the ends and
* the common left margin dropped. `top` and `left` are how many rows and columns that took.
*/
function trimmed(drawn) {
	let lines = String(drawn).split("\n");
	let top = 0;
	while (lines.length > 0 && lines[0] === "") {
		lines.shift();
		top++;
	}
	while (lines.length > 0 && lines[lines.length - 1] === "") lines.pop();
	let margin = 1e400;
	for (const line of lines) if (line) margin = Math.min(margin, line.search(/[^ ]/));
	const left = margin > 0 && Number.isFinite(margin) ? margin : 0;
	if (left > 0) lines = lines.map((l) => l.slice(left));
	return {
		text: lines.join("\n"),
		top,
		left
	};
}
const TITLE_FONT = {
	family: "monospace",
	size: 1,
	weight: 400
};
/**
* The front-matter title's lines as the drawing shows them: read by the label rule (#1368,
* #1406) with the render's config, so a markdown string's markers (every title's, under
* `markdownAlwaysOn`) and the tags are gone and a written `\n` breaks the line.
*/
function measureTextTitle(title, ctx) {
	const text = title?.trim();
	if (!text) return void 0;
	const source = ctx ? readLabel(text, void 0, ctx) : labelSource(text);
	return layoutLabel(source.text, TITLE_FONT, 1e400, cellMeasurer, source);
}
/** Measure a heading once and group its formatting loss with this diagram's own warnings (D82).
* A front-matter title has no AST id. Embedded diagrams report their own warnings separately. */
function prepareTextTitle(title, ctx, warnings = []) {
	for (const warning of warnings) ctx?.warn(warning);
	const measured = measureTextTitle(title, ctx);
	if (losesLabelStyle(measured, Boolean(ctx?.styleCells)) && !warnings.some((w) => w.code === "ASCII_DROPPED" && w.feature === "emphasis")) ctx?.warn(asciiDropped("emphasis", [], "support for some inline label styles"));
	return measured;
}
function titleRow(line) {
	let text = "";
	let cells = 0;
	let end = 0;
	for (const cluster of graphemes(line)) {
		if (!cells && !cluster.width && cluster.text !== "​") continue;
		text += cluster.text;
		cells += cluster.width;
		if (cluster.text !== " ") end = text.length;
	}
	return {
		text: text.slice(0, end),
		cells
	};
}
/**
* Title lines wrapped to `Math.max(width, maxWidth)` when `maxWidth` is given, each centred
* over `width` cells on its own line.
*/
function centredTitleLines(rawLines, width, maxWidth, mark, budget) {
	const wrapped = rawLines.flatMap((line) => maxWidth === void 0 ? [line] : wrapTitle(line, Math.max(width, maxWidth)));
	const rows = [];
	wrapped.forEach((line, i) => {
		const row = titleRow(line);
		const start = row.text && row.cells ? Math.max(0, Math.floor((width - row.cells) / 2)) : 0;
		budget?.reserve(Math.max(1, start + row.cells));
		mark?.(line, start, i);
		if (!row.text && !row.cells) return;
		while (rows.length < i) rows.push("");
		rows.push(" ".repeat(start) + row.text);
	});
	return rows.length ? rows : [""];
}
function textHeading(title, body, maxWidth, mark, budget) {
	if (!title) return [];
	const width = body.reduce((max, line) => Math.max(max, cellWidth(line)), 0);
	return centredTitleLines(title.lines.map((line) => line.map((run) => run.text).join("")).filter(Boolean), width, maxWidth, mark, budget);
}
/**
* The drawing as text: blank rows at the ends and the common left margin dropped, the title
* centred over it on the first lines. `ctx`, the render context, gives the label rule its config
* and the title's `MARKDOWN_NOT_READ` warning its way out; without it the title is read in the
* default mode.
*/
function finish(canvas, title, maxWidth, ctx, titleStyle) {
	const { text: body, top, left } = trimmed(canvas);
	const lines = body === "" ? [] : body.split("\n");
	const measured = typeof title === "string" ? prepareTextTitle(title, ctx) : title;
	const mark = titleMarker(ctx?.styleCells, measured, 0, titleStyle);
	const heading = textHeading(measured, lines, maxWidth, mark);
	lines.unshift(...heading);
	canvas.ownership?.finish(left, top, heading, Boolean(mark));
	return lines.join("\n");
}
/** Accessibility metadata is available to SVG consumers and has no visible text cells. */
function warnTextAccessibility(model, ctx) {
	if (!model.accTitle && !model.accDescr) return;
	const dropped = droppedFeatures({ accessibility: "accTitle and accDescr" }, { accessibility: ["AccTitle", "AccDescr"] });
	dropped.add("accessibility");
	for (const warning of dropped.warnings(ctx.ast)) ctx.warn(warning);
}
/** Whether a checked style sets anything. */
const styled = (s) => Object.keys(s.shape).length > 0 || Object.keys(s.text).length > 0;
/** The ids of every node of an AST, by node type, in document order. */
function statements(ast, out) {
	if (!ast) return;
	const list = out.get(ast.type);
	if (list) list.push(ast.id);
	else out.set(ast.type, [ast.id]);
	for (const child of ast.children ?? []) statements(child, out);
}
/** One `ASCII_DROPPED` warning (D82): text output has no `what`. `keys` names what, in brackets. */
function asciiDropped(feature, astIds, what, keys = "") {
	return {
		code: "ASCII_DROPPED",
		feature,
		astIds,
		message: `Text output has no ${what}${keys}; dropped.`
	};
}
/** The glyph set of the configured `ascii.charset`. */
const glyphSetOf = (config) => asciiOptions(config).charset === "ascii" ? ascii : unicode;
/**
* The `ASCII_ROUTE` warning (D78) for the stretches the repair router found no free lane for,
* or undefined when there are none. `noun` names the edges; `astIds` gives an edge's AST ids
* (the edge id itself by default).
*/
function asciiRoute(unresolved, noun, astIds = (edge) => edge) {
	if (unresolved.length === 0) return void 0;
	const edges = [...new Set(unresolved.map((c) => c.edge))];
	return {
		code: "ASCII_ROUTE",
		astIds: edges.flatMap(astIds),
		message: `No free lane for ${noun} ${edges.join(", ")}; their lines touch other lines or text.`
	};
}
/**
* A collector of the features one drawing uses that text output drops. `what` says what each
* kind is, as its warning names it; `statementKinds` the AST node types behind each kind.
*/
function droppedFeatures(what, statementKinds) {
	const found = /* @__PURE__ */ new Map();
	const add = (feature, id) => {
		let ids = found.get(feature);
		if (!ids) found.set(feature, ids = /* @__PURE__ */ new Set());
		if (id) ids.add(id);
	};
	return {
		add,
		warnings(ast, keys) {
			const stmts = /* @__PURE__ */ new Map();
			statements(ast, stmts);
			const out = [];
			for (const feature of Object.keys(what)) {
				for (const kind of statementKinds[feature] ?? []) for (const id of stmts.get(kind) ?? []) add(feature, id);
				const ids = found.get(feature);
				if (ids) out.push(asciiDropped(feature, [...ids], what[feature], keys?.[feature]));
			}
			return out;
		}
	};
}
export { ownerFor as A, boxOwnership as C, losesEmphasis as D, labelOwnership as E, DY as F, INTO as I, opposite as L, titleMarker as M, runCellWidths as N, losesLabelStyle as O, DX as P, writeLabel as S, flatRuns as T, styled as _, centredTitleLines as a, trimmed as b, drawLineCells as c, finish as d, glyphSetOf as f, statements as g, prepareTextTitle as h, cellsOf as i, partiallyStyled as j, markRuns as k, drawRule as l, measureTextTitle as m, asciiRoute as n, cut as o, joinsPorts as p, cellRect as r, dirOf as s, asciiDropped as t, droppedFeatures as u, tee as v, droppedStyleKeys as w, warnTextAccessibility as x, textOf as y };
