import { t as asciiOptions } from "./options-6d24d0e6.js";
import { t as cellMeasurer } from "./measurer-004ea04d.js";
import { t as repairRoutes } from "./repair-fd1a3822.js";
import { t as cellProfile } from "./units-eeef7aa2.js";
import { a as configCurve, t as layoutFlowchart } from "./render-58f3ee79.js";
import { A as ownerFor, C as boxOwnership, I as INTO, c as drawLineCells, d as finish, f as glyphSetOf, g as statements, h as prepareTextTitle, i as cellsOf, n as asciiRoute, r as cellRect, t as asciiDropped, v as tee } from "./diagram-37dcaef0.js";
import { n as drawFolded, t as drawBlock } from "./embed-12a5cad1.js";
import { i as styledWriter, n as styleStatementIds, t as graphStyleDrops } from "./styled-graph-6380b84f.js";
import { c as writeBoxLabel, i as drawMarkers, n as drawEdgeLabels, o as listWriter, r as drawFrames } from "./graph-42b343c8.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { c as sideOf, t as drawBox } from "./draw-8016fe06.js";
import { t as boxForm } from "./forms-21e9198d.js";
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/ascii/styles.js
function labelWriter(glyphs) {
	return styledWriter(listWriter(glyphs));
}
/** Restrict statement IDs in a partial drop to affected vertices, classes and links. */
function droppedStatements(flow, dropped, ast) {
	const vertices = [...flow.nodes, ...flow.groups].filter((v) => dropped.has(v.ast));
	return styleStatementIds(vertices, flow.edges.some((e) => dropped.has(e.edge.ast)), ast);
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/ascii/shapes.js
/** The box options a shape is drawn with, or undefined when it has no text form of its own. */
function textForm(shape, glyphs) {
	return shape === "img" || shape === "icon" ? {} : boxForm(shape, glyphs);
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/ascii/draw.js
function drawEdge(canvas, glyphs, e, route, ports, ends) {
	const cells = cellsOf(route);
	if (cells.length === 0) return;
	const weight = e.edge.stroke === "thick" ? 2 : 1;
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
	drawLineCells(canvas, glyphs, cells, source.into, target.into, {
		dotted,
		weight
	});
	for (const end of [source, target]) ends.push({
		...end,
		owner: canvas.ownership?.owner,
		stroke: weight === 2 ? "thick" : "light"
	});
}
/** The glyph an end's marker puts in its cell, if any. */
function markerGlyph(glyphs, end) {
	switch (end.marker) {
		case "arrow_point": return sideOf(glyphs.head, end.into);
		case "arrow_circle": return glyphs.circle;
		case "arrow_cross": return glyphs.cross;
		default: return;
	}
}
/**
* The two border cells beside a group title's first line as written (on the border), not the
* whole block: a wider line below it would otherwise leave a gap beside a corner, cut off from
* the border (#603). A left-aligned block starts where `writeLabel` puts it, the line at its
* own indent.
*/
function titleGaps(label, at) {
	const first = label.widths[0] ?? at.width;
	const block = at.x + Math.floor((at.width - (label.left ? label.width : first)) / 2);
	return [{
		x: (label.left ? block + (label.indents[0] ?? 0) : block) - 1,
		y: at.y
	}, {
		x: block + first,
		y: at.y
	}];
}
/** A node's box and label: a block (ADR-15), a folded one (#670), or a text-form shape. */
function drawNode(canvas, glyphs, n, r, write) {
	if (n.block === "folded") return drawFolded(canvas, glyphs, n, r, write);
	if (n.embedText) return drawBlock(canvas, glyphs, n, r, write);
	drawBox(canvas, glyphs, r, textForm(n.shape, glyphs) ?? {});
	writeBoxLabel(canvas, n.label, r, write, n.style);
}
function drawRoutes(canvas, glyphs, flow, routes, layout) {
	const owners = canvas.ownership;
	const ends = [];
	for (const e of flow.edges) {
		const placed = layout.edges.get(e.id);
		const route = routes.get(e.id);
		if (!placed || !route || e.edge.stroke === "invisible") continue;
		if (owners) owners.owner = ownerFor("connector", e.style);
		drawEdge(canvas, glyphs, e, route, placed.ports, ends);
	}
	return ends;
}
/**
* Draws a cell layout. `routes` are the repaired edge routes in cell indices (corners only).
* Returns the text: `\n` line ends, no trailing spaces, the empty margin around the drawing
* trimmed.
*/
function drawFlowchart(flow, layout, routes, glyphs, options = {}) {
	const canvas = new Canvas(0, 0, options.ctx?.styleCells);
	const owners = canvas.ownership;
	const write = owners ? labelWriter(glyphs) : listWriter(glyphs);
	const gaps = flow.groups.flatMap((group) => {
		const box = layout.groups.get(group.id);
		if (box) boxOwnership(canvas, group.style, cellRect(box));
		return drawFrames(canvas, glyphs, [group], layout, write, titleGaps);
	});
	const ends = drawRoutes(canvas, glyphs, flow, routes, layout);
	const framed = drawMarkers(canvas, glyphs, ends, layout, gaps, markerGlyph);
	drawEdgeLabels(canvas, flow.edges, layout, write);
	for (const n of flow.nodes) {
		const box = layout.nodes.get(n.id);
		if (!box) continue;
		const r = cellRect(box);
		boxOwnership(canvas, n.style, r);
		drawNode(canvas, glyphs, n, r, write);
	}
	for (const end of ends) {
		if (owners && end.owner) owners.owner = end.owner;
		if (!markerGlyph(glyphs, end) && !framed(end)) tee(canvas, glyphs.tee, glyphs.name === "unicode", end, end.stroke === "thick" ? 2 : 1);
	}
	return finish(canvas, options.title, options.maxWidth, options.ctx);
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/ascii/warnings.js
const WHAT = {
	style: "colours and styles (style, classDef, linkStyle)",
	curve: "edge curves",
	image: "images and icons (labels kept)",
	emphasis: "support for some inline label styles",
	link: "links, tooltips and callbacks",
	animation: "edge animation",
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
	image: [],
	emphasis: [],
	link: ["Click"],
	animation: [],
	accessibility: ["AccTitle", "AccDescr"]
};
function nodeFeatures(views, styledOutput, add) {
	for (const v of views) {
		graphStyleDrops(v, v.ast, false, styledOutput, add);
		if (v.vertex?.img || v.vertex?.icon) add("image", v.ast);
	}
}
function edgeFeatures(model, edges, styledOutput, add) {
	for (const e of edges) {
		graphStyleDrops(e, e.edge.ast, true, styledOutput, add);
		if ((e.edge.interpolate ?? model.defaultInterpolate) !== void 0) add("curve", e.edge.ast);
		if (e.edge.step !== void 0 || e.edge.animate || e.edge.animation !== void 0) add("animation", e.edge.ast);
	}
}
function features(model, flow, curve, styledOutput) {
	const found = {
		style: void 0,
		curve: void 0,
		image: void 0,
		emphasis: void 0,
		link: void 0,
		animation: void 0,
		accessibility: void 0
	};
	const add = (feature, id) => {
		const ids = found[feature] ??= /* @__PURE__ */ new Set();
		if (id) ids.add(id);
	};
	const views = [...flow.groups, ...flow.nodes];
	const astOf = new Map(views.map((v) => [v.id, v.ast]));
	nodeFeatures(views, styledOutput, add);
	edgeFeatures(model, flow.edges, styledOutput, add);
	if (curve !== void 0 && curve !== "rounded") add("curve");
	for (const v of model.vertices) if (v.link) add("link", astOf.get(v.id) ?? v.ast);
	for (const [id] of model.tooltips) add("link", astOf.get(id));
	for (const c of model.callbacks) add("link", astOf.get(c.id));
	if (model.accTitle || model.accDescr) add("accessibility");
	return found;
}
/** One `ASCII_SHAPE` warning for the nodes whose shape has no text form, if any. */
function shapeWarning(flow, glyphs) {
	const shapes = [];
	const astIds = [];
	for (const v of flow.nodes) {
		if (textForm(v.shape, glyphs)) continue;
		if (!shapes.includes(v.shape)) shapes.push(v.shape);
		astIds.push(v.ast);
	}
	if (shapes.length === 0) return void 0;
	return {
		code: "ASCII_SHAPE",
		shapes,
		astIds,
		message: `Text output draws these shapes as plain boxes: ${shapes.join(", ")}.`
	};
}
/**
* The warnings for one drawing: features without a text form (one per kind) and shapes
* without one (D82). `ast` adds the statements' ids (`style:1`, `accTitle:1`, …).
*/
function asciiWarnings(model, flow, glyphs, ast, curve, styledOutput = false) {
	const found = features(model, flow, curve, styledOutput);
	const stmts = /* @__PURE__ */ new Map();
	statements(ast, stmts);
	const out = Object.keys(WHAT).flatMap((feature) => {
		const ids = found[feature];
		if (!ids) return [];
		const statementIds = styledOutput && feature === "style" ? droppedStatements(flow, ids, ast) : STATEMENTS[feature].flatMap((kind) => stmts.get(kind) ?? []);
		for (const id of statementIds) ids.add(id);
		return [asciiDropped(feature, [...ids], WHAT[feature])];
	});
	const shapes = shapeWarning(flow, glyphs);
	if (shapes) out.push(shapes);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/ascii.js
const glyphsFor = (ctx) => glyphSetOf(ctx.config);
/**
* Lays a flowchart out in cells: the cell measurer, the cell profile (`ascii.padding`) and
* `stepped` routes on the grid, whatever `ctx` carries (D77, D78).
*/
function layoutAscii(model, ctx) {
	const { padding } = asciiOptions(ctx.config);
	return layoutFlowchart(model, {
		...ctx,
		measurer: cellMeasurer,
		units: cellProfile(padding)
	});
}
/**
* The flowchart's `ascii` hook (DESIGN §12.1): the drawing as text, `\n` line ends, no
* trailing spaces. Warns once per feature kind it drops and once for shapes drawn as plain
* boxes (D82). A layout not in cells (no grid) is redone with `layoutAscii`.
*/
function ascii(model, layout, ctx) {
	const laid = layout.flow?.graph.grid === void 0 ? layoutAscii(model, ctx) : layout;
	const flow = laid.flow;
	const glyphs = glyphsFor(ctx);
	const { routes, unresolved } = repairRoutes(flow.graph, laid);
	const curve = configCurve(model, ctx.config) ?? ctx.config.curve;
	const warnings = asciiWarnings(model, flow, glyphs, ctx.ast, curve, Boolean(ctx.styleCells));
	const title = prepareTextTitle(ctx.title, ctx, warnings);
	const ast = new Map(flow.edges.map((e) => [e.id, e.edge.ast]));
	const routeWarning = asciiRoute(unresolved, "edges", (id) => ast.get(id) ?? []);
	if (routeWarning) ctx.warn(routeWarning);
	const maxWidth = ctx.config.ascii?.maxWidth;
	return drawFlowchart(flow, laid, routes, glyphs, {
		title,
		ctx,
		...maxWidth !== void 0 ? { maxWidth } : {}
	});
}
export { ascii };
