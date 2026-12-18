import { a as ascii$1, c as sideOf, l as unicode, t as drawBox } from "./draw-8016fe06.js";
import { t as asciiOptions } from "./options-6d24d0e6.js";
import { t as cellMeasurer } from "./measurer-004ea04d.js";
import { t as repairRoutes } from "./repair-fd1a3822.js";
import { t as cellProfile } from "./units-eeef7aa2.js";
import { r as layered } from "./layered-31339e28.js";
import { a as TITLE_MARGIN_DEFAULTS, o as agentflowConfigDefaults, t as layoutAgentflow } from "./layout-af22e032.js";
import { i as styledWriter, n as styleStatementIds, r as styledFrames, t as graphStyleDrops } from "./styled-graph-6380b84f.js";
import { A as ownerFor, C as boxOwnership, I as INTO, c as drawLineCells, d as finish, g as statements, h as prepareTextTitle, i as cellsOf, n as asciiRoute, r as cellRect, t as asciiDropped, v as tee } from "./diagram-37dcaef0.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { t as boxForm } from "./forms-21e9198d.js";
import { c as writeBoxLabel, i as drawMarkers, n as drawEdgeLabels, o as listWriter } from "./graph-42b343c8.js";
import { c as numericValue } from "./readers-92d20c5a.js";
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/ascii/shapes.js
/**
* The text form of each shape (D469): a task (and a connector, drawn as one) a rounded box, a
* tool double sides, an input a slant (`/` at each side's middle), a decision a diamond (`◇`,
* `*` in ascii), a refdoc a folded corner (`╲`, `\`), an action a hexagon (`<`, `>`), a
* collapsed flow a box marked `+`.
*/
function textForm(shape, glyphs) {
	if (shape === "lean-r") return { box: { marks: {
		left: "/",
		right: "/"
	} } };
	if (shape === "lin-doc") return {
		box: {},
		fold: glyphs.name === "unicode" ? "╲" : "\\"
	};
	return { box: boxForm(shape, glyphs) ?? {} };
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/ascii/draw.js
function drawEdge(canvas, glyphs, e, route, ports, ends) {
	const cells = cellsOf(route);
	if (cells.length === 0) return;
	const dotted = e.edge.stroke === "dotted" ? glyphs.dotted : void 0;
	const last = cells.length - 1;
	const source = {
		at: e.source,
		cell: cells[0],
		into: INTO[ports.source],
		marker: e.start
	};
	const target = {
		at: e.target,
		cell: cells[last],
		into: INTO[ports.target],
		marker: e.end
	};
	if (canvas.ownership) canvas.ownership.owner = ownerFor("connector", e.style);
	drawLineCells(canvas, glyphs, cells, source.into, target.into, { dotted });
	ends.push({
		...source,
		owner: canvas.ownership?.owner
	}, {
		...target,
		owner: canvas.ownership?.owner
	});
}
/** The glyph an end's marker puts in its cell, if any: `-->` a head, `--x` a cross. */
function markerGlyph(glyphs, end) {
	switch (end.marker) {
		case "arrow_point": return sideOf(glyphs.head, end.into);
		case "arrow_cross": return glyphs.cross;
		case "none": return;
	}
}
function drawNodes(canvas, glyphs, prepared, layout, write) {
	for (const n of prepared.nodes) {
		const box = layout.nodes.get(n.id);
		if (!box) continue;
		const r = cellRect(box);
		const form = textForm(n.shape, glyphs);
		boxOwnership(canvas, n.style, r);
		drawBox(canvas, glyphs, r, form.box);
		if (form.fold) canvas.set(r.x + r.width - 1, r.y, form.fold);
		writeBoxLabel(canvas, n.label, r, write, n.style);
	}
}
/**
* Draws a cell layout. `routes` are the repaired edge routes in cell indices (corners only).
* Returns the text: `\n` line ends, no trailing spaces, the empty margin around the drawing
* trimmed.
*/
function drawAgentflow(prepared, layout, routes, glyphs, options = {}) {
	const canvas = new Canvas(0, 0, options.ctx?.styleCells);
	const write = canvas.ownership ? styledWriter(listWriter(glyphs)) : listWriter(glyphs);
	const gaps = styledFrames(canvas, glyphs, prepared.groups, layout, write);
	const ends = [];
	for (const e of prepared.edges) {
		const placed = layout.edges.get(e.id);
		const route = routes.get(e.id);
		if (!placed || !route) continue;
		drawEdge(canvas, glyphs, e, route, placed.ports, ends);
	}
	const framed = drawMarkers(canvas, glyphs, ends, layout, gaps, markerGlyph);
	drawEdgeLabels(canvas, prepared.edges, layout, write);
	drawNodes(canvas, glyphs, prepared, layout, write);
	for (const end of ends) {
		if (canvas.ownership && end.owner) canvas.ownership.owner = end.owner;
		if (!markerGlyph(glyphs, end) && !framed(end)) tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
	}
	return finish(canvas, options.title, options.maxWidth, options.ctx);
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/ascii/warnings.js
const WHAT = {
	style: "colours and styles (style, classDef, class, linkStyle)",
	curve: "edge curves",
	emphasis: "support for some inline label styles",
	animation: "edge animation",
	link: "links, tooltips and callbacks",
	config: "options that only shape the SVG",
	accessibility: "accTitle and accDescr"
};
const STATEMENTS = {
	style: [
		"Style",
		"ClassDef",
		"Class",
		"LinkStyle"
	],
	curve: ["LinkStyle"],
	emphasis: [],
	animation: [],
	link: ["Click"],
	config: [],
	accessibility: ["AccTitle", "AccDescr"]
};
/** `agentflow` keys only the SVG reads: text has no least width, margins or SVG width. */
const UNDRAWN = [
	"useMaxWidth",
	"diagramPadding",
	"minNodeWidth",
	"titleTopMargin"
];
/**
* The config keys set off their default that text output cannot honour, as paths: the
* `agentflow` keys in {@link UNDRAWN} (the resolved section carries the defaults, so a value
* equal to its default is not set), and `flowchart.padding` and a `flowchart.subGraphTitleMargin`
* off its default (D466: read for the SVG; agentflow has no section default for them).
*/
function undrawnConfig(config) {
	const out = [];
	const section = config.agentflow ?? {};
	const defaults = agentflowConfigDefaults;
	for (const key of UNDRAWN) {
		const value = section[key];
		if (value !== void 0 && numericValue(value) !== defaults[key]) out.push(`agentflow.${key}`);
	}
	const flowchart = config.flowchart ?? {};
	if (flowchart.padding !== void 0) out.push("flowchart.padding");
	const margin = flowchart.subGraphTitleMargin;
	const sides = ["top", "bottom"];
	const moved = (side) => margin?.[side] !== void 0 && numericValue(margin[side]) !== TITLE_MARGIN_DEFAULTS[side];
	if (sides.some(moved)) out.push("flowchart.subGraphTitleMargin");
	return out;
}
function collectStyles(prepared, add, styledOutput) {
	for (const v of [...prepared.groups, ...prepared.nodes]) graphStyleDrops(v, v.ast, false, styledOutput, add);
}
function collectEdgeStyles(prepared, model, add, styledOutput) {
	for (const e of prepared.edges) {
		graphStyleDrops(e, e.edge.ast, true, styledOutput, add);
		if ((e.edge.interpolate ?? model.defaultInterpolate) !== void 0) add("curve", e.edge.ast);
		if (e.edge.animate === true || e.edge.animation !== void 0) add("animation", e.edge.ast);
	}
}
function features(model, prepared, config, styledOutput) {
	const found = {};
	const add = (feature, id) => {
		const ids = found[feature] ??= /* @__PURE__ */ new Set();
		if (id) ids.add(id);
	};
	collectStyles(prepared, add, styledOutput);
	collectEdgeStyles(prepared, model, add, styledOutput);
	if ((config.agentflow?.curve ?? config.curve) !== void 0) add("curve");
	const astOf = new Map(prepared.nodes.map((v) => [v.id, v.ast]));
	for (const v of model.vertices) if (v.link) add("link", astOf.get(v.id) ?? v.ast);
	for (const [id] of model.tooltips) add("link", astOf.get(id));
	for (const c of model.callbacks) add("link", astOf.get(c.id));
	if (undrawnConfig(config).length > 0) add("config");
	if (model.accTitle || model.accDescr) add("accessibility");
	return found;
}
function addStatements({ prepared, feature, ids, stmts, ast, styledOutput }) {
	if (styledOutput && feature === "style") {
		const targets = [...prepared.groups, ...prepared.nodes].filter((v) => ids.has(v.ast));
		const edge = prepared.edges.some((e) => ids.has(e.edge.ast));
		for (const id of styleStatementIds(targets, edge, ast)) ids.add(id);
	} else for (const kind of STATEMENTS[feature]) for (const id of stmts.get(kind) ?? []) ids.add(id);
}
/**
* The warnings for one drawing: one `ASCII_DROPPED` per feature kind without a text form (D82).
* `ast` adds the statements' ids (`style:1`, `accTitle:1`, …).
*/
function asciiWarnings(model, prepared, config, ast, styledOutput = false) {
	const found = features(model, prepared, config, styledOutput);
	const stmts = /* @__PURE__ */ new Map();
	statements(ast, stmts);
	const out = [];
	for (const feature of Object.keys(WHAT)) {
		const ids = found[feature];
		if (!ids) continue;
		addStatements({
			prepared,
			feature,
			ids,
			stmts,
			ast,
			styledOutput
		});
		const keys = feature === "config" ? ` (${undrawnConfig(config).join(", ")})` : "";
		out.push(asciiDropped(feature, [...ids], WHAT[feature], keys));
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/ascii.js
/**
* Lays an agentflow out in cells: the cell measurer, the cell profile (`ascii.padding`) and
* `layered`, whatever `ctx` carries (D77, D78, D179).
*/
function layoutAscii(model, ctx) {
	const { padding } = asciiOptions(ctx.config);
	return layoutAgentflow(model, {
		...ctx,
		measurer: cellMeasurer,
		units: cellProfile(padding),
		layout: layered
	});
}
/**
* The agentflow `ascii` hook (DESIGN §12.1): the drawing as text, `\n` line ends, no trailing
* spaces. Warns once per feature kind it drops (D82). A layout not in cells (no grid, or a
* `postLayout` model without the views) is redone with {@link layoutAscii}.
*/
function ascii(model, layout, ctx) {
	const laid = "agentflow" in layout && layout.agentflow.graph.grid !== void 0 ? layout : layoutAscii(model, ctx);
	const prepared = laid.agentflow;
	const options = asciiOptions(ctx.config);
	const glyphs = options.charset === "ascii" ? ascii$1 : unicode;
	const { routes, unresolved } = repairRoutes(prepared.graph, laid);
	const warnings = asciiWarnings(model, prepared, ctx.config, ctx.ast, Boolean(ctx.styleCells));
	const title = prepareTextTitle(ctx.title ?? model.title, ctx, warnings);
	const ast = new Map(prepared.edges.map((e) => [e.id, e.edge.ast]));
	const routeWarning = asciiRoute(unresolved, "edges", (id) => ast.get(id) ?? []);
	if (routeWarning) ctx.warn(routeWarning);
	return drawAgentflow(prepared, laid, routes, glyphs, {
		title,
		ctx,
		...options.maxWidth !== void 0 ? { maxWidth: options.maxWidth } : {}
	});
}
export { ascii };
