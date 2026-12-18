import { a as ascii$1, c as sideOf, l as unicode, r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as asciiOptions } from "./options-6d24d0e6.js";
import { n as cellWidth, t as cellMeasurer } from "./measurer-004ea04d.js";
import { t as repairRoutes } from "./repair-fd1a3822.js";
import { t as cellProfile } from "./units-eeef7aa2.js";
import { a as requirementCurve, t as layoutRequirement } from "./layout-6c2fbe50.js";
import { a as writeCentred, n as styleStatementIds } from "./styled-graph-6380b84f.js";
import { C as boxOwnership, D as losesEmphasis, E as labelOwnership, I as INTO, _ as styled, c as drawLineCells, d as finish, h as prepareTextTitle, i as cellsOf, j as partiallyStyled, k as markRuns, l as drawRule, n as asciiRoute, o as cut, r as cellRect, u as droppedFeatures, v as tee, y as textOf } from "./diagram-37dcaef0.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { n as drawEdgeLabels } from "./graph-42b343c8.js";
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/ascii/draw.js
function drawLine(canvas, glyphs, r, route, ports, ends) {
	const cells = cellsOf(route);
	if (cells.length === 0) return;
	const dotted = r.dashed ? glyphs.dotted : void 0;
	const last = cells.length - 1;
	const into = {
		source: INTO[ports.source],
		target: INTO[ports.target]
	};
	drawLineCells(canvas, glyphs, cells, into.source, into.target, { dotted });
	ends.push({
		relation: r,
		cell: cells[0],
		into: into.source,
		source: true
	});
	ends.push({
		relation: r,
		cell: cells[last],
		into: into.target,
		source: false
	});
}
/**
* The `contains` mark on the end cell: one cell on it; a wider one (`(+)`) centred across a
* vertical line and along a horizontal one, outwards from the box.
*/
function containsMark(canvas, mark, end) {
	const { x, y } = end.cell;
	const width = cellWidth(mark);
	if (width === 1) return void canvas.set(x, y, mark);
	if (end.into === 0 || end.into === 2) {
		drawText(canvas, x - Math.floor(width / 2), y, mark);
		return;
	}
	drawText(canvas, end.into === 1 ? x - width + 1 : x, y, mark);
}
/**
* A box: the outline, the kind and the name centred, and with a body the divider row and the
* body lines, each line cut to its `cuts` cells with `mark`.
*/
function drawBoxView(canvas, glyphs, view, r, mark) {
	boxOwnership(canvas, view.style, r);
	drawBox(canvas, glyphs, r);
	if (view.divider !== void 0) drawRule(canvas, glyphs, r, r.y + view.divider);
	for (const line of view.lines) {
		if (line.align === "center") {
			writeCentred(canvas, line.label, r.x + 1, r.y + line.y, r.width - 2);
			labelOwnership(canvas, line.label, r.x + 1, r.y + line.y, r.width - 2, {
				style: view.style,
				centerLines: true
			});
			continue;
		}
		line.label.lines.forEach((_, i) => {
			const text = textOf(line.label, i);
			const most = line.cuts?.[i];
			const shown = most === void 0 ? text : cut(text, most, mark);
			const x = r.x + line.x;
			const y = r.y + line.y + i;
			drawText(canvas, x, y, shown);
			const owners = canvas.ownership;
			if (owners) markRuns(owners.mark.bind(owners), x, y, line.label.lines[i], cellWidth(shown), { style: view.style });
		});
	}
}
/**
* Draws a cell layout. `routes` are the repaired routes in cell indices (corners only).
* Returns the text: `\n` line ends, no trailing spaces, the empty margin trimmed.
*/
function drawRequirement(prepared, layout, routes, marks, options) {
	const canvas = new Canvas(0, 0, options.ctx?.styleCells);
	const glyphs = marks.set;
	if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
	const ends = [];
	for (const r of prepared.relations) {
		const placed = layout.edges.get(r.id);
		const route = routes.get(r.id);
		if (!placed || !route) continue;
		drawLine(canvas, glyphs, r, route, placed.ports, ends);
	}
	drawEdgeLabels(canvas, prepared.relations, layout, (target, label, x, y, width) => {
		writeCentred(target, label, x, y, width);
		labelOwnership(target, label, x, y, width, { centerLines: true });
	});
	for (const view of prepared.boxes) {
		const box = layout.nodes.get(view.id);
		if (box) drawBoxView(canvas, glyphs, view, cellRect(box), marks.ellipsis);
	}
	if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
	for (const end of ends) if (end.source) {
		tee(canvas, marks.set.tee, marks.joins, end);
		if (end.relation.marker === "contains") containsMark(canvas, marks.contains, end);
	} else if (end.relation.marker === "arrow") canvas.set(end.cell.x, end.cell.y, sideOf(glyphs.head, end.into));
	return finish(canvas, options.title, options.maxWidth, options.ctx);
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/ascii/warnings.js
const WHAT = {
	style: "colours and styles (style, classDef, class)",
	curve: "edge curves",
	emphasis: "bold and italic text",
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
/** The curves SVG draws with square corners, as text does. */
const SQUARE = /* @__PURE__ */ new Set([
	"step",
	"stepBefore",
	"stepAfter"
]);
function collectStyles(prepared, styledOutput, ast, add) {
	const targets = [];
	const drops = styledOutput ? partiallyStyled : styled;
	for (const v of prepared.boxes) {
		if (drops(v.style, false)) {
			add("style", v.id);
			targets.push({
				id: v.box.name,
				classes: v.classes
			});
		}
		if (v.lines.some((l) => losesEmphasis(l.label, styledOutput))) add("emphasis", v.id);
	}
	if (styledOutput) styleStatementIds(targets, false, ast).forEach((id) => add("style", id));
	for (const r of prepared.relations) if (losesEmphasis(r.label, styledOutput)) add("emphasis", r.id);
}
/**
* The warnings for one drawing: the features without a text form, one per kind (D82). `ast`
* adds the statements' ids (`style:1`, `classDef:1`, `accTitle:1`, …). `curve` is the
* `requirement.curve` or `curve` the config sets: text lines are always square (pitfall 22).
*/
function asciiWarnings(model, prepared, ast, curve, styledOutput = false) {
	const dropped = droppedFeatures(styledOutput ? {
		...WHAT,
		emphasis: "label formatting"
	} : WHAT, styledOutput ? {
		...STATEMENTS,
		style: []
	} : STATEMENTS);
	const { add } = dropped;
	collectStyles(prepared, styledOutput, ast, add);
	if (curve !== void 0 && !SQUARE.has(requirementCurve(curve))) add("curve");
	if (model.accTitle || model.accDescr) add("accessibility");
	return dropped.warnings(ast);
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/ascii.js
/** Each charset's glyphs and marks (D438), the one place that tells the two apart. */
const UNICODE_GLYPHS = {
	set: unicode,
	ellipsis: "…",
	contains: "⊕",
	joins: true
};
const ASCII_GLYPHS = {
	set: ascii$1,
	ellipsis: "~",
	contains: "(+)",
	joins: false
};
const glyphsFor = (ctx) => asciiOptions(ctx.config).charset === "ascii" ? ASCII_GLYPHS : UNICODE_GLYPHS;
/** Lays a requirement diagram out in cells: the cell measurer and profile (`ascii.padding`). */
function layoutAscii(model, ctx) {
	const { padding } = asciiOptions(ctx.config);
	return layoutRequirement(model, {
		...ctx,
		measurer: cellMeasurer,
		units: cellProfile(padding)
	});
}
/**
* The requirement diagram's `ascii` hook (DESIGN §12.1): the drawing as text, `\n` line ends,
* no trailing spaces. Warns once per feature kind it drops (D82). A layout not in cells (no
* grid, or a `postLayout` model without the views) is redone with `layoutAscii`. Wider than
* `ascii.maxWidth`, it is drawn whole; the pipeline adds `ASCII_TOO_WIDE` (D84, R-ASCII-8).
*/
function ascii(model, layout, ctx) {
	const laid = layout.requirement?.graph.grid === void 0 ? layoutAscii(model, ctx) : layout;
	const prepared = laid.requirement;
	const { routes, unresolved } = repairRoutes(prepared.graph, laid);
	const curve = ctx.config.requirement?.curve ?? ctx.config.curve;
	const warnings = asciiWarnings(model, prepared, ctx.ast, curve, Boolean(ctx.styleCells));
	const title = prepareTextTitle(ctx.title ?? model.title, ctx, warnings);
	const routeWarning = asciiRoute(unresolved, "relations");
	if (routeWarning) ctx.warn(routeWarning);
	const maxWidth = ctx.config.ascii?.maxWidth;
	return drawRequirement(prepared, laid, routes, glyphsFor(ctx), {
		...title !== void 0 ? { title } : {},
		ctx,
		...maxWidth !== void 0 ? { maxWidth } : {}
	});
}
export { ascii };
