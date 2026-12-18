import { t as asciiOptions } from "./options-6d24d0e6.js";
import { t as cellMeasurer } from "./measurer-004ea04d.js";
import { t as repairRoutes } from "./repair-fd1a3822.js";
import { t as cellProfile } from "./units-eeef7aa2.js";
import { t as layoutEr } from "./layout-c4470b3c.js";
import { a as writeCentred, i as styledWriter, n as styleStatementIds, r as styledFrames } from "./styled-graph-6380b84f.js";
import { C as boxOwnership, E as labelOwnership, I as INTO, L as opposite, _ as styled, c as drawLineCells, d as finish, f as glyphSetOf, h as prepareTextTitle, i as cellsOf, j as partiallyStyled, l as drawRule, n as asciiRoute, r as cellRect, u as droppedFeatures, v as tee, y as textOf } from "./diagram-37dcaef0.js";
import { c as sideOf, i as armOf, o as glyphFor, r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { c as writeBoxLabel, n as drawEdgeLabels, s as onFrame, t as clearGaps } from "./graph-42b343c8.js";
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/ascii/draw.js
function drawLine(canvas, glyphs, e, route, ports, ends) {
	const cells = cellsOf(route);
	if (cells.length === 0) return;
	const dotted = e.relationship.identifying ? void 0 : glyphs.dotted;
	const last = cells.length - 1;
	const into = {
		source: INTO[ports.source],
		target: INTO[ports.target]
	};
	drawLineCells(canvas, glyphs, cells, into.source, into.target, { dotted });
	const before = (i, step) => cells[i + 2 * step] ? cells[i + step] : void 0;
	const end = (i, step, d, at, cardinality) => {
		const b = before(i, step);
		return {
			at,
			cell: cells[i],
			into: d,
			cardinality,
			...b ? { before: b } : {}
		};
	};
	const { from, to } = e.relationship;
	ends.push(end(0, 1, into.source, e.source, from.cardinality));
	ends.push(end(last, -1, into.target, e.target, to.cardinality));
}
/**
* The marks an end draws, nearest the entity first: a bar or crow's foot next to the box,
* then a bar or ring (mermaid-ascii's `||`, `|o`, `}|`, `}o` read from the entity outwards).
*/
function marks(glyphs, end) {
	const c = glyphs.cardinality;
	const across = end.into === 3 || end.into === 1 ? c.bar.h : c.bar.v;
	const many = sideOf(c.many, end.into);
	switch (end.cardinality) {
		case "onlyOne": return [across, across];
		case "zeroOrOne": return [across, c.ring];
		case "oneOrMore": return [many, across];
		case "zeroOrMore": return [many, c.ring];
		case "mdParent": return [c.parent, void 0];
	}
}
/**
* An entity: the outer box, the name band, and with attributes a rule under the name, the
* column dividers and one row per attribute, cell text `pad` cells in from its divider.
*/
function drawEntity(canvas, glyphs, view, r, pad, write) {
	boxOwnership(canvas, view.style, r);
	drawBox(canvas, glyphs, r);
	const bottom = r.y + r.height - 1;
	const inner = r.width - 2;
	if (view.columns.length === 0) {
		writeBoxLabel(canvas, view.label, r, write, view.style);
		return;
	}
	write(canvas, view.label, r.x + 1, r.y + view.header.at, inner, view.style);
	const rule = r.y + view.header.at + view.header.size;
	drawRule(canvas, glyphs, r, rule);
	view.columns.forEach((col, c) => {
		if (c === 0 || col.size === 0) return;
		const x = r.x + col.at - 1;
		for (let y = rule; y <= bottom; y++) {
			const arms = (y > rule ? armOf(0, 1) : 0) | (y < bottom ? armOf(2, 1) : 0);
			canvas.draw(x, y, glyphFor(arms, glyphs));
		}
	});
	for (const row of view.rows) row.cells.forEach((cell, c) => {
		const col = view.columns[c];
		if (col.size === 0) return;
		cell.lines.forEach((_, i) => drawText(canvas, r.x + col.at + pad, r.y + row.band.at + i, textOf(cell, i)));
		labelOwnership(canvas, cell, r.x + col.at + pad, r.y + row.band.at, col.size, {
			style: view.style,
			leftAligned: true
		});
	});
}
function drawEnds(canvas, glyphs, layout, ends) {
	if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
	for (const end of ends) {
		const framed = onFrame(layout, end);
		if (!framed) tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
		const [near, far] = marks(glyphs, framed ? {
			...end,
			into: opposite(end.into)
		} : end);
		canvas.set(end.cell.x, end.cell.y, near);
		if (far && end.before) canvas.set(end.before.x, end.before.y, far);
	}
}
/**
* Draws a cell layout. `routes` are the repaired routes in cell indices (corners only).
* Returns the text: `\n` line ends, no trailing spaces, the empty margin trimmed.
*/
function drawEr(er, layout, routes, glyphs, options) {
	const canvas = new Canvas(0, 0, options.ctx?.styleCells);
	const write = canvas.ownership ? styledWriter(writeCentred, true) : writeCentred;
	const gaps = styledFrames(canvas, glyphs, er.groups, layout, write);
	if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
	const ends = [];
	for (const e of er.edges) {
		const placed = layout.edges.get(e.id);
		const route = routes.get(e.id);
		if (!placed || !route) continue;
		drawLine(canvas, glyphs, e, route, placed.ports, ends);
	}
	clearGaps(canvas, glyphs, gaps);
	drawEdgeLabels(canvas, er.edges, layout, write);
	for (const view of er.entities) {
		const box = layout.nodes.get(view.id);
		if (box) drawEntity(canvas, glyphs, view, cellRect(box), options.pad, write);
	}
	drawEnds(canvas, glyphs, layout, ends);
	return finish(canvas, options.title, options.maxWidth, options.ctx);
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/ascii/warnings.js
const WHAT = {
	style: "colours and styles (style, classDef, class)",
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
/**
* The warnings for one drawing: the features without a text form, one per kind (D82). `ast`
* adds the statements' ids (`style:1`, `classDef:1`, `accTitle:1`, …).
*/
function asciiWarnings(model, er, ast, styledOutput = false) {
	const dropped = droppedFeatures(WHAT, styledOutput ? {
		...STATEMENTS,
		style: []
	} : STATEMENTS);
	const targets = [];
	const drops = styledOutput ? partiallyStyled : styled;
	for (const v of [...er.groups, ...er.entities]) {
		if (!drops(v.style, false)) continue;
		dropped.add("style", v.id);
		const item = "entity" in v ? v.entity : v.subgraph;
		targets.push({
			id: item.name,
			classes: ["default", ...item.classes]
		});
	}
	if (styledOutput) for (const id of styleStatementIds(targets, false, ast)) dropped.add("style", id);
	if (model.accTitle || model.accDescr) dropped.add("accessibility");
	return dropped.warnings(ast);
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/ascii.js
const glyphsFor = (ctx) => glyphSetOf(ctx.config);
/** Lays an ER diagram out in cells: the cell measurer and the cell profile (`ascii.padding`). */
function layoutAscii(model, ctx) {
	const { padding } = asciiOptions(ctx.config);
	return layoutEr(model, {
		...ctx,
		measurer: cellMeasurer,
		units: cellProfile(padding)
	});
}
/**
* The ER diagram's `ascii` hook (DESIGN §12.1): the drawing as text, `\n` line ends, no
* trailing spaces. Warns once per feature kind it drops (D82). A layout not in cells (no grid,
* or a `postLayout` model without the views) is redone with `layoutAscii`.
*/
function ascii(model, layout, ctx) {
	const fresh = layout.er?.graph.grid === void 0;
	const laid = fresh ? layoutAscii(model, ctx) : layout;
	const er = laid.er;
	const units = !fresh && ctx.units?.id === "cell" ? ctx.units : cellProfile(asciiOptions(ctx.config).padding);
	const glyphs = glyphsFor(ctx);
	const { routes, unresolved } = repairRoutes(er.graph, laid);
	const warnings = asciiWarnings(model, er, ctx.ast, Boolean(ctx.styleCells));
	const title = prepareTextTitle(ctx.title, ctx, warnings);
	const routeWarning = asciiRoute(unresolved, "relationships");
	if (routeWarning) ctx.warn(routeWarning);
	const maxWidth = ctx.config.ascii?.maxWidth;
	return drawEr(er, laid, routes, glyphs, {
		title,
		ctx,
		pad: units.builder.nodePad.x,
		...maxWidth !== void 0 ? { maxWidth } : {}
	});
}
export { ascii };
