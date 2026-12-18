import { a as ascii$1, i as armOf, l as unicode, n as drawFrame, o as glyphFor, r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as asciiOptions } from "./options-6d24d0e6.js";
import { n as cellWidth, t as cellMeasurer } from "./measurer-004ea04d.js";
import { t as cellProfile } from "./units-eeef7aa2.js";
import { c as configLength, i as RAILROAD_CELL_METRICS, l as railroadSection, n as CELL_TEXT_METRICS, o as RAILROAD_COLOUR_KEYS, r as RAILROAD_CELL_LENGTHS, s as RAILROAD_LAYOUT_DEFAULTS, t as layoutRailroad } from "./layout-ff8e33c7.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { A as ownerFor, C as boxOwnership, L as opposite, s as dirOf } from "./diagram-37dcaef0.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { _ as parseColor } from "./url-policy-bb5e2aa0.js";
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/layout/cells.js
/**
* The layout in cells, for the text output (#617, D518): the text entry hands `layoutRailroad`
* these options, so v12's algorithm runs on the cell tables of `metrics.ts` and the text follows
* the SVG geometry at cell scale (choices centred, the bypass above, the loop below), while the
* SVG path carries none of this. A point is a cell's centre; `../ascii/draw.ts` draws each
* primitive in the cells it passes through.
*/
/**
* A text as one row of cells: a line break, tab or other control character is a space, as the
* SVG shows it (a `text` element draws no line break).
*/
function cellText(text) {
	return text.replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, " ");
}
/**
* `measurer` (the cell measurer) as the cell layout reads it: a text one row high, and a box's
* text `CELL_TEXT_ROOM` wider so it sits centred between its borders. Rule names (bold) are
* measured as they are.
*/
function cellBoxMeasurer(measurer) {
	return {
		id: `${measurer.id}+railroad`,
		width: (text, font, style) => measurer.width(cellText(text), font, style) + (font.weight >= 700 ? 0 : 1),
		metrics: () => CELL_TEXT_METRICS
	};
}
/**
* The main line in cells (#617 review): on a whole row (on an on-line branch's track, else
* half the height rounded down the page), and a full row clear of every off-line branch's whole
* extent, its box and any bypass above or loop below. The branches above keep their place; the
* main line and what is on or below it move down as far as that needs, then the branches below
* move further down as far as they need.
*/
const cellGuard = (items, tops, side, centre) => {
	let main = side.includes(0) ? Math.round(centre) : Math.ceil(centre);
	let above = -1e400;
	items.forEach((it, i) => {
		if (side[i] < 0) above = Math.max(above, tops[i] + it.up + it.down);
	});
	const raise = Math.max(0, above + 2 - main);
	main += raise;
	let below = 1e400;
	items.forEach((it, i) => {
		if (side[i] === 0) tops[i] = main - it.up;
		else if (side[i] > 0) below = Math.min(below, tops[i] = tops[i] + raise);
	});
	const lower = Math.max(0, main + 2 - below);
	items.forEach((_, i) => {
		if (side[i] > 0) tops[i] = tops[i] + lower;
	});
	return main;
};
/** The cell options of a profile: its padding preset's lengths (D77), `measurer` in cells. */
function cellOptions(units, measurer) {
	return {
		lengths: RAILROAD_CELL_LENGTHS[units === cellProfile("roomy") ? "roomy" : "compact"],
		metrics: RAILROAD_CELL_METRICS,
		measurer: cellBoxMeasurer(measurer),
		guard: cellGuard,
		ruleRoom: 1
	};
}
/** `model` laid out in cells under `ctx.units` (a cell profile) with `ctx.measurer` (cells). */
function layoutInCells(model, ctx) {
	return layoutRailroad(model, ctx, cellOptions(ctx.units, ctx.measurer));
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/ascii/draw.js
/** A light arm (core's arm weights: 1 light). */
const LIGHT = 1;
/** The four lone corners, by their arms: the ones a quarter circle draws rounded. */
const CORNERS = [
	[armOf(1, LIGHT) | armOf(2, LIGHT), "tl"],
	[armOf(3, LIGHT) | armOf(2, LIGHT), "tr"],
	[armOf(0, LIGHT) | armOf(1, LIGHT), "bl"],
	[armOf(0, LIGHT) | armOf(3, LIGHT), "br"]
];
function colourPrefix(kind) {
	if (kind === "terminal") return "terminal";
	if (kind === "nonterminal") return "nonTerminal";
	return "special";
}
/** A terminal's corners in the `ascii` charset. */
const ASCII_TERMINAL = {
	tl: "/",
	tr: "\\",
	bl: "\\",
	br: "/"
};
/** The arms of the track, by cell, and the cells a corner of track turns in. */
var Track = class {
	arms = /* @__PURE__ */ new Map();
	turns = /* @__PURE__ */ new Set();
	add(x, y, d) {
		const key = `${x},${y}`;
		const cell = this.arms.get(key);
		if (cell) cell.arms |= armOf(d, LIGHT);
		else this.arms.set(key, {
			x,
			y,
			arms: armOf(d, LIGHT)
		});
	}
	turn(x, y) {
		this.turns.add(`${x},${y}`);
	}
	/** Draws the arms over what is on `canvas` (box borders become tees). */
	paint(canvas, glyphs, stroke) {
		if (canvas.ownership) canvas.ownership.owner = ownerFor("connector", stroke ? checkStyle(["stroke:" + stroke]) : void 0);
		for (const [key, { x, y, arms }] of this.arms) {
			const corner = this.turns.has(key) ? CORNERS.find(([a]) => a === arms)?.[1] : void 0;
			const glyph = corner ? glyphs.rounded[corner] : glyphFor(arms, glyphs);
			if (glyph) canvas.draw(x, y, glyph);
		}
		if (canvas.ownership) canvas.ownership.owner = canvas.ownership.defaultOwner;
	}
};
/** A straight piece from `a` to `b` (cells, on one row or column). */
function line(track, ax, ay, bx, by) {
	if (ax === bx && ay === by) return;
	const d = dirOf({
		x: ax,
		y: ay
	}, {
		x: bx,
		y: by
	});
	const back = opposite(d);
	const steps = Math.abs(bx - ax) + Math.abs(by - ay);
	const dx = Math.sign(bx - ax);
	const dy = Math.sign(by - ay);
	for (let i = 0; i <= steps; i++) {
		const x = ax + i * dx;
		const y = ay + i * dy;
		if (i < steps) track.add(x, y, d);
		if (i > 0) track.add(x, y, back);
	}
}
/** One cell: a point's column and row, `dy` rows up (the top padding). */
const cell = (p, dy) => [Math.floor(p.x), Math.floor(p.y - dy)];
/**
* A quarter circle from `p` to `q`, clockwise when `sweep`: its centre is the corner of the
* square `p`/`q` span it bends around, and the track turns in the opposite corner.
*/
function arc(track, p, q, sweep, dy) {
	const cross = (c) => (p.x - c.x) * (q.y - c.y) - (p.y - c.y) * (q.x - c.x);
	const first = {
		x: p.x,
		y: q.y
	};
	const corner = cross(first) > 0 === sweep ? {
		x: q.x,
		y: p.y
	} : first;
	const [px, py] = cell(p, dy);
	const [qx, qy] = cell(q, dy);
	const [cx, cy] = cell(corner, dy);
	line(track, px, py, cx, cy);
	line(track, cx, cy, qx, qy);
	track.turn(cx, cy);
}
/** A path at (`ox`, `oy`) in the diagram. */
function path(track, p, ox, oy, dy) {
	let from = {
		x: p.start.x + ox,
		y: p.start.y + oy
	};
	for (const s of p.segments) {
		const to = {
			x: s.x + ox,
			y: s.y + oy
		};
		if (s.kind === "arc") arc(track, from, to, s.sweep, dy);
		else line(track, ...cell(from, dy), ...cell(to, dy));
		from = to;
	}
}
/** A terminal's, nonterminal's or special's box and text at (`ox`, `oy`). */
function leaf(canvas, glyphs, e, origin, dy, colours) {
	const { x: ox, y: oy } = origin;
	const box = e.box;
	const [x0, y0] = cell({
		x: ox + box.x,
		y: oy + box.y
	}, dy);
	const [x1, y1] = cell({
		x: ox + box.x + box.width,
		y: oy + box.y + box.height
	}, dy);
	const rect = {
		x: x0,
		y: y0,
		width: x1 - x0 + 1,
		height: y1 - y0 + 1
	};
	if (canvas.ownership) {
		const prefix = colourPrefix(e.kind);
		const fill = colours[`${prefix}Fill`];
		const stroke = colours[`${prefix}Stroke`];
		const color = colours[prefix === "terminal" ? "terminalTextColor" : "nonTerminalTextColor"];
		const style = checkStyle([
			fill && "fill:" + fill,
			stroke && "stroke:" + stroke,
			color && "color:" + color
		].filter((v) => Boolean(v)));
		boxOwnership(canvas, style, rect);
		canvas.ownership.label = ownerFor("label", style);
	}
	if (e.kind === "special") drawFrame(canvas, glyphs.dotted, rect);
	else if (e.kind === "nonterminal" || glyphs.name === "unicode") drawBox(canvas, glyphs, rect, { form: e.kind === "terminal" ? "rounded" : "square" });
	else drawFrame(canvas, {
		...glyphs.solid,
		...ASCII_TERMINAL
	}, rect);
	if (!e.text) return;
	const text = cellText(e.text.text);
	const [, row] = cell({
		x: 0,
		y: oy + e.text.y
	}, dy);
	const inner = rect.width - 2;
	drawText(canvas, x0 + 1 + Math.max(0, Math.floor((inner - cellWidth(text)) / 2)), row, text);
}
/** One rule: its expressions, lead lines, name and markers. */
function rule(canvas, track, glyphs, r, dy, colours) {
	const { x: rx, y: ry } = r.origin;
	const walk = (e, ox, oy) => {
		if (e.box) leaf(canvas, glyphs, e, {
			x: ox,
			y: oy
		}, dy, colours);
		for (const p of e.paths) path(track, p, ox, oy, dy);
		for (const c of e.children) walk(c, ox + c.x, oy + c.y);
	};
	walk(r.definition, rx + r.definition.x, ry + r.definition.y);
	path(track, r.leadIn, rx, ry, dy);
	path(track, r.leadOut, rx, ry, dy);
}
/** The text of `layout` (in cells), with `glyphs`. */
function drawRailroad(layout, glyphs, styleCells) {
	const canvas = new Canvas(0, 0, styleCells);
	const track = new Track();
	const dy = layout.rules[0]?.origin.y ?? 0;
	for (const r of layout.rules) rule(canvas, track, glyphs, r, dy, layout.config.colours);
	const { lineColor, ruleNameColor, markerFill } = layout.config.colours;
	track.paint(canvas, glyphs, lineColor);
	if (canvas.ownership) {
		canvas.ownership.label = ownerFor("label", ruleNameColor ? checkStyle(["color:" + ruleNameColor]) : void 0);
		canvas.ownership.owner = ownerFor("connector", markerFill ? checkStyle(["stroke:" + markerFill]) : void 0);
	}
	for (const r of layout.rules) {
		const { x: rx, y: ry } = r.origin;
		const [nx, ny] = cell({
			x: rx + r.label.x,
			y: ry + r.label.y
		}, dy);
		drawText(canvas, nx, ny, cellText(r.label.text));
		for (const m of [r.start, r.end]) {
			const [mx, my] = cell({
				x: rx + m.cx,
				y: ry + m.cy
			}, dy);
			canvas.set(mx, my, glyphs.circle);
		}
	}
	canvas.ownership?.finish(0, 0, []);
	return canvas.toString();
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/ascii/warnings.js
const WHAT = {
	style: "colours or fonts",
	lengths: "px lengths (text has its own)",
	accessibility: "accTitle and accDescr"
};
/** The AST ids of the statements of `types`, in source order. */
function statementIds(ast, types, out) {
	if (!ast) return;
	if (types.includes(ast.type)) out.push(ast.id);
	for (const child of ast.children ?? []) statementIds(child, types, out);
}
/** The `railroad` keys `section` sets that text cannot draw, by feature, in key order. */
function configKeys(section) {
	return {
		style: [
			...Object.keys(RAILROAD_COLOUR_KEYS),
			"fontFamily",
			"fontSize"
		].filter((key) => section[key] !== void 0),
		lengths: Object.keys(RAILROAD_LAYOUT_DEFAULTS).filter((key) => section[key] !== void 0 && configLength(section[key]) !== RAILROAD_LAYOUT_DEFAULTS[key])
	};
}
/** The warnings for one drawing of `model` with the resolved `railroad` `section`. */
function asciiWarnings(model, section, ast, styledOutput = false) {
	const keys = configKeys(section);
	if (styledOutput) keys.style = keys.style.filter((key) => !(key in RAILROAD_COLOUR_KEYS) || typeof section[key] !== "string" || !parseColor(section[key]));
	const acc = [];
	statementIds(ast, ["AccTitle", "AccDescr"], acc);
	const out = [];
	for (const feature of ["style", "lengths"]) {
		if (keys[feature].length === 0) continue;
		const named = keys[feature].map((k) => `railroad.${k}`).join(", ");
		out.push({
			code: "ASCII_DROPPED",
			feature,
			astIds: [],
			message: `Text output has no ${WHAT[feature]}; ${named} dropped.`
		});
	}
	if (acc.length > 0 || model.accTitle.trim() !== "" || model.accDescr.trim() !== "") out.push({
		code: "ASCII_DROPPED",
		feature: "accessibility",
		astIds: acc,
		message: `Text output has no ${WHAT.accessibility}; dropped.`
	});
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/ascii.js
/**
* The railroad `ascii` hook (DESIGN §12.1): the drawing as text, `\n` line ends, no trailing
* spaces, never cropped. The pipeline's layout is in px (the plugin lays out in cells only with
* this entry's options), so it is laid out again in cells under `ctx.units` (the cell profile;
* `ascii.padding`'s profile for a caller outside the pipeline). Warns once per feature kind it
* drops (D82).
*/
function ascii(model, layout, ctx) {
	const { charset, padding } = asciiOptions(ctx.config);
	const units = ctx.units.id === "cell" ? ctx.units : cellProfile(padding);
	const laid = layout?.units === "cell" ? layout : layoutInCells(model, {
		...ctx,
		measurer: cellMeasurer,
		units
	});
	for (const w of asciiWarnings(model, railroadSection(ctx), ctx.ast, Boolean(ctx.styleCells))) ctx.warn(w);
	return drawRailroad(laid, charset === "ascii" ? ascii$1 : unicode, ctx.styleCells);
}
export { ascii };
