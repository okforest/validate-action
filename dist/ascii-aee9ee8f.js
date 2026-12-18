import { a as ascii$1, c as sideOf, i as armOf, l as unicode, o as glyphFor, r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as asciiOptions } from "./options-6d24d0e6.js";
import { t as cellMeasurer } from "./measurer-004ea04d.js";
import { t as repairRoutes } from "./repair-fd1a3822.js";
import { n as fromPx, t as cellProfile } from "./units-eeef7aa2.js";
import { r as layered } from "./layered-31339e28.js";
import { c as ANGLE_QUOTES, i as prepareUsecase, l as ASCII_QUOTES, n as edgeAstId, t as layoutUsecase, u as setTextSizing } from "./layout-5d84b6e9.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { A as ownerFor, C as boxOwnership, D as losesEmphasis, E as labelOwnership, F as DY, I as INTO, P as DX, S as writeLabel$1, _ as styled, c as drawLineCells, d as finish, h as prepareTextTitle, i as cellsOf, l as drawRule, n as asciiRoute, r as cellRect, u as droppedFeatures, v as tee } from "./diagram-37dcaef0.js";
import { a as groupTitleRect } from "./graph-42b343c8.js";
import { t as graphSpacing } from "./graph-f78233c7.js";
import { t as styleSources } from "./style-sources-f767b1e0.js";
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/ascii/draw.js
function writeLabel(canvas, label, x, y, width, bullet) {
	writeLabel$1(canvas, label, x, y, width, bullet);
	if (canvas instanceof Shifted && canvas.ownership) labelOwnership(canvas, label, x + canvas.dx, y + canvas.dy, width, { style: canvas.checked });
}
/** The actor's figure (D478), the same in both charsets. */
const FIGURE = [
	" O ",
	"/|\\",
	"/ \\"
];
const USECASE_GLYPHS = {
	unicode: { triangle: {
		up: "△",
		down: "▽",
		left: "◁",
		right: "▷"
	} },
	ascii: { bullet: "-" }
};
function drawLine(canvas, glyphs, e, route, ports, ends) {
	const cells = cellsOf(route);
	if (cells.length === 0) return;
	const dotted = e.dotted ? glyphs.dotted : void 0;
	const last = cells.length - 1;
	const into = {
		source: INTO[ports.source],
		target: INTO[ports.target]
	};
	drawLineCells(canvas, glyphs, cells, into.source, into.target, { dotted });
	const end = (i, step, d, node, marker) => {
		const b = cells[i + 2 * step] ? cells[i + step] : void 0;
		return {
			node,
			cell: cells[i],
			into: d,
			marker,
			...canvas.ownership && { owner: canvas.ownership.owner },
			dotted: e.dotted,
			...b ? { before: b } : {}
		};
	};
	ends.push(end(0, 1, into.source, e.source, e.markers.start));
	ends.push(end(last, -1, into.target, e.target, e.markers.end));
}
/** The glyph an end's marker puts in its cell, if any. */
function markerGlyph(glyphs, end) {
	switch (end.marker) {
		case "point": return sideOf(glyphs.head, end.into);
		case "circle": return glyphs.circle;
		case "cross": return glyphs.cross;
		case "extension": return sideOf(USECASE_GLYPHS[glyphs.name].triangle ?? glyphs.head, end.into);
		case "none": return;
	}
}
/**
* An end's marker. In the `ascii` charset a generalization is `|>` (`<|`; `-` over `v`, `^`
* over `-` across a vertical line): the bar goes in the cell before the head, where the line
* runs straight into it.
*/
function drawMarker(canvas, glyphs, end) {
	const head = markerGlyph(glyphs, end);
	if (!head) return;
	canvas.set(end.cell.x, end.cell.y, head);
	const b = end.before;
	if (end.marker !== "extension" || USECASE_GLYPHS[glyphs.name].triangle || !b) return;
	if (b.x + DX[end.into] !== end.cell.x || b.y + DY[end.into] !== end.cell.y) return;
	canvas.set(b.x, b.y, end.into === 3 || end.into === 1 ? glyphs.solid.v : glyphs.solid.h);
}
/**
* The border glyph where a line leaves a box: a tee with its stem towards the line. A use case's
* `(` or `)` (`[`, `]`) stays: the line ends next to it.
*/
function leave(canvas, glyphs, end) {
	const was = canvas.get(end.cell.x + DX[end.into], end.cell.y + DY[end.into]);
	if (!"()[]".includes(was)) tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
}
/**
* An end beside an actor, across: an actor has no border, and its box is as wide as its widest
* label, so the line runs on through the blank cells of its row up to the figure or the label it
* meets, and the end (its marker) moves there. A row with nothing drawn in the box keeps the end.
*/
function runOnToActor(canvas, glyphs, end, r) {
	if (end.into !== 3 && end.into !== 1) return end;
	const { y } = end.cell;
	let blank = true;
	for (let x = r.x; x < r.x + r.width && blank; x++) blank = canvas.get(x, y) === " ";
	if (blank) return end;
	const dx = DX[end.into];
	const glyph = end.dotted ? glyphs.dotted.h : glyphs.solid.h;
	let cell = end.cell;
	let before = end.before;
	while (canvas.get(cell.x + dx, y) === " ") {
		before = cell;
		cell = {
			x: cell.x + dx,
			y
		};
		canvas.set(cell.x, y, glyph);
	}
	return {
		...end,
		cell,
		...before ? { before } : {}
	};
}
/** Where a node's measured block starts in its laid-out box (D140: a grown box keeps it centred). */
const offsetIn = (r, v) => ({
	x: r.x + Math.floor((r.width - v.width) / 2),
	y: r.y + Math.floor((r.height - v.height) / 2)
});
/** The figure, then the stereotype and the name under it, each centred on the box. */
function drawActor(canvas, glyphs, v, r) {
	const at = offsetIn(r, v);
	const figure = r.x + Math.round((r.width - FIGURE[0].length) / 2);
	const owners = canvas.ownership;
	const stroke = owners?.owner;
	const interior = owners && ownerFor("fill", v.style);
	FIGURE.forEach((row, i) => {
		for (let col = 0; col < row.length; col++) {
			const glyph = row[col];
			if (owners && stroke && interior) owners.owner = glyph === " " ? interior : stroke;
			canvas.set(figure + col, at.y + v.glyphTop + i, glyph);
		}
	});
	if (v.stereotype) writeLabel(canvas, v.stereotype, r.x, at.y + v.stereotypeTop, r.width, USECASE_GLYPHS[glyphs.name].bullet);
	writeLabel(canvas, v.label, r.x, at.y + v.labelTop, r.width, USECASE_GLYPHS[glyphs.name].bullet);
}
/**
* A use case: a box, rounded for an oval, whose label rows read `( label )` (`[ label ]` for a
* rect); the stereotype over the label, the block centred inside.
*/
function drawUseCase(canvas, glyphs, v, r) {
	const rect = v.shape === "rect";
	drawBox(canvas, glyphs, r, rect ? {} : { form: "rounded" });
	const top = r.y + Math.floor((r.height - v.block.height) / 2);
	const right = r.x + r.width - 1;
	for (let y = top; y < top + Math.max(v.block.height, 1); y++) {
		canvas.set(r.x, y, rect ? "[" : "(");
		canvas.set(right, y, rect ? "]" : ")");
	}
	let y = top;
	if (v.stereotype) {
		writeLabel(canvas, v.stereotype, r.x + 1, y, r.width - 2, USECASE_GLYPHS[glyphs.name].bullet);
		y += v.stereotype.height + v.stereotypeGap;
	}
	writeLabel(canvas, v.label, r.x + 1, y, r.width - 2, USECASE_GLYPHS[glyphs.name].bullet);
}
/**
* A key/value box (as ER's tables): the id centred in the title band, a rule under it, a
* divider between the key and the value column and one row per key, cell text `pad` cells in.
*/
function drawJson(canvas, glyphs, v, r, pad) {
	drawBox(canvas, glyphs, r);
	const bottom = r.y + r.height - 1;
	const top = r.y + Math.floor((r.height - v.height) / 2);
	const titleTop = top + v.border + Math.floor((v.titleHeight - v.title.height) / 2);
	writeLabel(canvas, v.title, r.x + 1, titleTop, r.width - 2, USECASE_GLYPHS[glyphs.name].bullet);
	if (v.rows.length === 0) return;
	const rule = top + v.border + v.titleHeight;
	drawRule(canvas, glyphs, r, rule);
	const divider = r.x + v.border + v.keyWidth;
	for (let y = rule; y <= bottom; y++) {
		const arms = (y > rule ? armOf(0, 1) : 0) | (y < bottom ? armOf(2, 1) : 0);
		canvas.draw(divider, y, glyphFor(arms, glyphs));
	}
	for (const row of v.rows) {
		const y = top + row.top + Math.floor((row.height - Math.max(row.key.height, 1)) / 2);
		row.key.lines.forEach((runs, i) => drawText(canvas, r.x + v.border + pad, y + i, runs.map((t) => t.text).join("")));
		row.value.lines.forEach((runs, i) => drawText(canvas, divider + 1 + pad, y + i, runs.map((t) => t.text).join("")));
	}
}
function drawNode(canvas, glyphs, v, r, pad) {
	switch (v.kind) {
		case "actor": return drawActor(canvas, glyphs, v, r);
		case "usecase": return drawUseCase(canvas, glyphs, v, r);
		case "json": return drawJson(canvas, glyphs, v, r, pad);
		case "note": {
			drawBox(canvas, glyphs, r);
			const top = r.y + Math.floor((r.height - v.label.height) / 2);
			return writeLabel(canvas, v.label, r.x + 1, top, r.width - 2, USECASE_GLYPHS[glyphs.name].bullet);
		}
	}
}
/**
* A canvas shifted by (dx, dy): the layout may put a self-loop or its label left of or above
* cell 0, which `Canvas` drops. `draw` goes through `get` and `set`, so it shifts once.
*/
var Shifted = class extends Canvas {
	dx;
	dy;
	constructor(dx, dy, ctx) {
		super(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
		this.dx = dx;
		this.dy = dy;
	}
	checked;
	box(style, rect) {
		if (!this.ownership) return;
		this.checked = style;
		boxOwnership(this, style, {
			...rect,
			x: rect.x + this.dx,
			y: rect.y + this.dy
		});
		this.ownership.label = ownerFor("label", style);
	}
	get(x, y) {
		return super.get(x + this.dx, y + this.dy);
	}
	set(x, y, grapheme, width = 1, owner) {
		super.set(x + this.dx, y + this.dy, grapheme, width, owner);
	}
};
/** How far the drawing reaches left of and above cell 0: frames, nodes, lines and labels. */
function overhang(prepared, layout, routes) {
	let x = 0;
	let y = 0;
	const see = (r) => {
		x = Math.min(x, r.x);
		y = Math.min(y, r.y);
	};
	for (const b of [...layout.nodes.values(), ...layout.groups.values()]) see(cellRect(b));
	for (const route of routes.values()) for (const p of route) see({
		...p,
		width: 1,
		height: 1
	});
	for (const e of prepared.edges) {
		const at = layout.edges.get(e.id)?.label;
		if (!at || e.kind !== "relation" || !e.label) continue;
		const r = cellRect({
			...at,
			width: e.label.width,
			height: Math.max(e.label.height, 1)
		});
		see({
			...r,
			x: r.x - 1
		});
	}
	return {
		x: -x,
		y: -y
	};
}
function drawRelationLabels(canvas, prepared, layout, glyphs) {
	for (const e of prepared.edges) {
		const at = layout.edges.get(e.id)?.label;
		const label = e.kind === "relation" ? e.label : void 0;
		if (!at || !label || label.width === 0) continue;
		const r = cellRect({
			...at,
			width: label.width,
			height: Math.max(label.height, 1)
		});
		if (canvas.ownership && e.kind === "relation") {
			canvas.checked = e.style;
			canvas.ownership.label = ownerFor("label", e.style);
		}
		for (let y = r.y; y < r.y + r.height; y++) for (let x = r.x - 1; x <= r.x + r.width; x++) canvas.clear(x, y);
		writeLabel(canvas, label, r.x, r.y, r.width, USECASE_GLYPHS[glyphs.name].bullet);
	}
}
/**
* Draws a cell layout. `routes` are the repaired routes in cell indices (corners only).
* Returns the text: `\n` line ends, no trailing spaces, the empty margin trimmed.
*/
function drawUsecase(prepared, layout, routes, glyphs, options) {
	const shift = overhang(prepared, layout, routes);
	const canvas = new Shifted(shift.x, shift.y, options.ctx);
	const gaps = [];
	for (const g of prepared.boundaries) {
		const box = layout.groups.get(g.id);
		if (!box) continue;
		canvas.box(g.style, cellRect(box));
		drawBox(canvas, glyphs, cellRect(box));
		if (g.label.width === 0) continue;
		const at = groupTitleRect(box.title, g.label);
		writeLabel(canvas, g.label, at.x, at.y, at.width, USECASE_GLYPHS[glyphs.name].bullet);
		gaps.push({
			x: at.x - 1,
			y: at.y
		}, {
			x: at.x + at.width,
			y: at.y
		});
	}
	const ends = [];
	for (const e of prepared.edges) {
		const placed = layout.edges.get(e.id);
		const route = routes.get(e.id);
		if (!placed || !route) continue;
		if (canvas.ownership) canvas.ownership.owner = ownerFor("connector", e.kind === "relation" ? e.style : void 0);
		drawLine(canvas, glyphs, e, route, placed.ports, ends);
	}
	for (const { x, y } of gaps) if (canvas.get(x, y) === glyphs.solid.h) canvas.clear(x, y);
	drawRelationLabels(canvas, prepared, layout, glyphs);
	for (const v of prepared.nodes.values()) {
		const box = layout.nodes.get(v.id);
		if (!box) continue;
		const rect = cellRect(box);
		canvas.box(v.style, rect);
		drawNode(canvas, glyphs, v, rect, options.pad);
	}
	for (const placed of ends) {
		if (canvas.ownership && placed.owner) canvas.ownership.owner = placed.owner;
		const box = layout.nodes.get(placed.node);
		const actor = prepared.nodes.get(placed.node)?.kind === "actor";
		const end = actor && box ? runOnToActor(canvas, glyphs, placed, cellRect(box)) : placed;
		if (end.marker !== "none") drawMarker(canvas, glyphs, end);
		else if (!actor) leave(canvas, glyphs, end);
	}
	return finish(canvas, options.title, options.maxWidth, options.ctx);
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/ascii/sizing.js
/**
* The text output's sizing (D478, spec #517 T7): the shapes' lengths in character cells, for the
* layout (`layout/sizing.ts`), in the `./ascii` entry so an SVG render loads none of it
* (R-ASCII-9). Paddings, spacing, wrap widths and the group frame come from core's cell profile.
* px config values convert through it (`fromPx`) only when an author set them (as ER's, D124):
* v12's defaults (120 px wraps and widths) would not read as text, so the profile's own wrap and
* no least width apply.
*/
/** The shapes' own lengths in cells. */
const CELL = Object.freeze({
	/** The actor's three-line figure (` O `, `/|\`, `/ \`), the labels right under it. */
	actor: Object.freeze({
		glyphWidth: 3,
		glyphHeight: 3,
		labelGap: 0,
		stereotypeGap: 0,
		pad: 0
	}),
	/** A box side: a use case's, its label rows `( … )` (`[ … ]`), a note's and a table's. */
	side: 1,
	/** An empty use case label still takes its row, which reads `(  )`. */
	minBlockHeight: 1,
	/** An author's `wrappingWidth` converts to at least this many cells: a label keeps a column. */
	leastWrap: 1
});
/** The graph in cells: on the grid, the spacing an author set converted, the profile's margin. */
function onGrid(units, graph, config) {
	const px = (key) => config.set.has(key) ? config[key] : void 0;
	return {
		...graph,
		...graphSpacing(units, graph.direction, px),
		diagramPadding: units.builder.diagramPadding,
		grid: units.grid
	};
}
/**
* The sizing of the cell profile `units`, `<<`/`>>` quotes in the `ascii` charset. Use cases,
* notes and tables are boxes: their sides take a cell each, the profile's node padding inside
* them; frames take the profile's group padding, the title on the top border. A wrap or least
* width converts from px only when the author set it.
*/
function cellSizing(units, charset, config) {
	const b = units.builder;
	const box = {
		x: CELL.side + b.nodePad.x,
		y: CELL.side + b.nodePad.y
	};
	const { set } = config;
	return {
		units,
		quotes: charset === "ascii" ? ASCII_QUOTES : ANGLE_QUOTES,
		wrap: set.has("wrappingWidth") ? fromPx(units, config.wrappingWidth, "x", CELL.leastWrap) : b.wrapWidth,
		minWidth: set.has("minNodeWidth") ? fromPx(units, config.minNodeWidth, "x") : 0,
		titleWrap: 1e400,
		cellWrap: b.wrapWidth,
		edgeWrap: b.edgeWrap,
		actor: CELL.actor,
		ovalPad: box,
		rectPad: box,
		businessGap: 0,
		minBlockHeight: CELL.minBlockHeight,
		notePad: box,
		json: {
			cellPadX: b.nodePad.x,
			cellPadY: b.nodePad.y,
			border: CELL.side,
			rule: CELL.side
		},
		tabs: false,
		ovalSpan: false,
		frame: {
			pad: b.groupPad,
			titledTop: b.titlePad
		},
		finish: (graph) => onGrid(units, graph, config)
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/ascii/warnings.js
/** What each feature kind is, as the warning names it. */
const FEATURE_TEXT = {
	style: "colours and styles (style, classDef, class)",
	emphasis: "bold and italic text",
	glyph: "business marks, icons and the hollow and awesome actor figures",
	animation: "edge animation",
	curve: "edge curves",
	config: "usecase fonts, colorScheme, useMaxWidth or diagramPadding",
	accessibility: "accTitle and accDescr"
};
const STATEMENTS = {
	style: [
		"Style",
		"ClassDef",
		"Class"
	],
	accessibility: ["AccTitle", "AccDescr"]
};
/** `usecase` keys with no text form: drawn the same whatever they are set to. */
const UNDRAWN = [
	"actorFontSize",
	"actorFontWeight",
	"actorFontFamily",
	"usecaseFontSize",
	"usecaseFontWeight",
	"usecaseFontFamily",
	"colorScheme",
	"useMaxWidth",
	"diagramPadding"
];
/**
* The `usecase` keys the author set (`UsecaseLayoutConfig.set`: taken, and off their default)
* that text output draws the same either way.
*/
function undrawnConfig(config) {
	return UNDRAWN.filter((key) => config.set.has(key));
}
function collectStyles(model, ast, styledOutput, add) {
	if (!styledOutput) return (item) => {
		if (styled(item.style)) add("style", item.id);
	};
	const sources = styleSources(ast, "replace");
	const elements = new Map([
		...model.actors,
		...model.useCases,
		...model.boundaries,
		...model.jsonTables,
		...model.relationships
	].map((e) => [e.astId, e]));
	return (item, edge) => {
		const element = elements.get(item.id);
		const classes = ["default", ...element?.classes ?? []];
		for (const id of sources(item.id, element?.id ?? item.id, classes, item.style, edge)) add("style", id);
	};
}
/** The labels a node draws. */
const labelsOf = (v) => v.kind === "json" ? [v.title, ...v.rows.flatMap((r) => [r.key, r.value])] : [v.label, "stereotype" in v ? v.stereotype : void 0];
/** D478: a business mark, an icon or a hollow or awesome figure is drawn as neither. */
function glyphDropped(v) {
	if (v.kind === "actor") return v.actor.business || v.actor.type !== "normal";
	return v.kind === "usecase" && v.useCase.business;
}
/** The features the nodes use that text output drops. */
function nodeFeatures(prepared, add, addStyle, styledOutput) {
	for (const v of prepared.nodes.values()) {
		addStyle(v);
		if (labelsOf(v).some((label) => losesEmphasis(label, styledOutput))) add("emphasis", v.id);
		if (glyphDropped(v)) add("glyph", v.id);
	}
}
function boundaryFeatures(prepared, add, addStyle, styledOutput) {
	for (const b of prepared.boundaries) {
		addStyle(b);
		if (losesEmphasis(b.label, styledOutput)) add("emphasis", b.id);
	}
}
function relationshipFeatures(prepared, add, addStyle, styledOutput) {
	for (const e of prepared.edges) {
		if (e.kind !== "relation") continue;
		addStyle(e, true);
		if (losesEmphasis(e.label, styledOutput)) add("emphasis", e.id);
		if (e.relationship.animate || e.relationship.animation) add("animation", e.id);
	}
}
/**
* The warnings for one drawing: the features without a text form, one per kind (D82). `ast`
* adds the statements' ids (`style:1`, `classDef:1`, `accTitle:1`, …); the config is the one
* the layout resolved (`prepared.config`), whose rejected values already warned. `curve` is
* the `usecase.curve` or `curve` the config sets: text lines are always square (D760).
*/
function asciiWarnings(model, prepared, ast, config, styledOutput = false) {
	const dropped = droppedFeatures(styledOutput ? {
		...FEATURE_TEXT,
		emphasis: "subscript, superscript, strike or underline"
	} : FEATURE_TEXT, styledOutput ? { accessibility: STATEMENTS.accessibility ?? [] } : STATEMENTS);
	const { add } = dropped;
	const addStyle = collectStyles(model, ast, styledOutput, add);
	nodeFeatures(prepared, add, addStyle, styledOutput);
	boundaryFeatures(prepared, add, addStyle, styledOutput);
	relationshipFeatures(prepared, add, addStyle, styledOutput);
	if ((config?.usecase?.curve ?? config?.curve) !== void 0) add("curve");
	const undrawn = undrawnConfig(prepared.config);
	if (undrawn.length > 0) add("config");
	if (model.accTitle || model.accDescr) add("accessibility");
	return dropped.warnings(ast, { config: ` (${undrawn.join(", ")})` });
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/ascii.js
/** The layout's sizing in the cells of `units`, in `charset` (D478). */
const sizingIn = (units, charset) => (config) => cellSizing(units, charset, config);
setTextSizing((config, ctx) => cellSizing(ctx.units, asciiOptions(ctx.config).charset, config));
/** Lays a usecase diagram out in `units` cells with the cell measurer and `layered`. */
function layoutIn(model, ctx, units, charset) {
	return layoutUsecase(model, {
		...ctx,
		measurer: cellMeasurer,
		units,
		sizing: sizingIn(units, charset),
		layout: layered
	});
}
/**
* The usecase text hook draws the public cell placement, remeasuring views if a postLayout
* extension returned only graph fields. Direct callers passing a pixel layout get a cell layout.
*/
function ascii(model, layout, ctx) {
	const options = asciiOptions(ctx.config);
	const fresh = layout.usecase?.graph.grid !== void 0;
	const units = ctx.units.id === "cell" ? ctx.units : cellProfile(options.padding);
	const laid = fresh || !layout.usecase && ctx.units.id === "cell" ? layout : layoutIn(model, ctx, units, options.charset);
	const prepared = laid.usecase ?? prepareUsecase(model, {
		...ctx,
		warn: () => void 0,
		sizing: sizingIn(ctx.units, options.charset)
	});
	const glyphs = options.charset === "ascii" ? ascii$1 : unicode;
	const { routes, unresolved } = repairRoutes(prepared.graph, laid);
	const warnings = asciiWarnings(model, prepared, ctx.ast, ctx.config, Boolean(ctx.styleCells));
	const title = prepareTextTitle(ctx.title ?? model.title, ctx, warnings);
	const views = new Map(prepared.edges.map((e) => [e.id, e]));
	const routeWarning = asciiRoute(unresolved, "relationships", (id) => {
		const view = views.get(id);
		return view ? edgeAstId(view) : id;
	});
	if (routeWarning) ctx.warn(routeWarning);
	return drawUsecase(prepared, laid, routes, glyphs, {
		title,
		ctx,
		pad: units.builder.nodePad.x,
		...options.maxWidth !== void 0 ? { maxWidth: options.maxWidth } : {}
	});
}
export { ascii };
