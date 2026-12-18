import { t as cellProfile } from "./units-eeef7aa2.js";
import { t as asciiOptions } from "./options-6d24d0e6.js";
import { t as cellMeasurer } from "./measurer-004ea04d.js";
import { A as ownerFor, C as boxOwnership, I as INTO, c as drawLineCells, d as finish, f as glyphSetOf, g as statements, i as cellsOf, l as drawRule, p as joinsPorts, r as cellRect, u as droppedFeatures, v as tee, y as textOf } from "./diagram-37dcaef0.js";
import { f as cellMetrics, i as prepareJson, n as edgeId, r as layoutJson } from "./layout-8d831821.js";
import { t as styleSources } from "./style-sources-f767b1e0.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as snapRoute } from "./snap-19464e07.js";
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/ascii/route.js
/**
* Row ports in text output (#1532, D794). On the grid `layered` ignores edge ports (#1520): it
* places the boxes, but its routes leave from the middle of a box. In LR and RL each route is
* drawn here instead, from its row: out of the frame's side at the row's line, along to a column
* of the gap between the two ranks, up or down that column to the child's header line, and into
* the child. The routes of one row (an array that fans out) share their column, so they draw as
* one line that forks, as they share one port in SVG.
*
* Each row with children has a column of its own in its gap. The columns are ordered so that no
* two rows' routes cross where the placement allows it: a route whose column runs past another
* row's port lies further out than that row's, and one whose column runs past another's header
* line further in. A gap too narrow for its columns pushes the later ranks out.
*
* TB and BT keep `layered`'s own routes, which leave from the frame's middle: there the rows
* sit across the flow, and the grid layout plans no room for routes from them. The hook warns
* about it (`ascii/warnings.ts`).
*/
/** The line of a row its key and its port are on, from the row's top: the middle one. */
const middle = (row) => Math.floor((row.height - 1) / 2);
/** Whether routes in this direction leave from their rows. */
const fromRows = (direction) => direction === "LR" || direction === "RL";
/** A box drawn at the top of its node, as tall as its rows: the grid may have grown the node. */
function rectOf(view, layout) {
	const node = layout.nodes.get(view.id);
	if (!node) return void 0;
	const r = cellRect(node);
	return {
		...r,
		height: Math.min(r.height, view.height)
	};
}
const within = (y, p) => y >= p.lo && y <= p.hi;
/**
* Whether `a`'s column must lie further out than `b`'s: `a`'s column runs past `b`'s port (the
* line from `b`'s port to its column stops short of it), or `b`'s column runs past one of `a`'s
* header lines (the line from `a`'s column to that header starts past `b`'s).
*/
const outside = (a, b) => within(b.y, a) || a.children.some((c) => within(c.y, b));
/**
* The ports of one gap from inner to outer: a topological order of {@link outside}, ties (and a
* cycle, where every order crosses) broken by the port's line.
*/
function ordered(ports) {
	const rest = [...ports].sort((a, b) => a.y - b.y);
	const out = [];
	while (rest.length > 0) {
		let i = rest.findIndex((p) => !rest.some((q) => q !== p && outside(p, q)));
		if (i < 0) i = 0;
		out.push(rest.splice(i, 1)[0]);
	}
	return out;
}
/** Mirrors x for RL, so that the routing below reads LR. */
const mirror = (r) => ({
	...r,
	x: -(r.x + r.width - 1)
});
function viewFor(rects, rl) {
	return rl ? {
		at: (id) => mirror(rects.get(id)),
		flip: (p) => ({
			x: -p.x,
			y: p.y
		}),
		sides: {
			source: "left",
			target: "right"
		}
	} : {
		at: (id) => rects.get(id),
		flip: (p) => p,
		sides: {
			source: "right",
			target: "left"
		}
	};
}
/**
* The routes of one gap: each port's column, from `far + 2` out, and its routes to children
* that will sit `shift` further out than they do now.
*/
function gapRoutes(ports, far, shift, v, out, repair) {
	let columnsAssigned = false;
	for (const p of ports) {
		const r = v.at(p.box.id);
		const src = {
			x: r.x + r.width,
			y: p.y
		};
		for (const c of p.children) {
			const tgt = {
				x: v.at(c.id).x + shift - 1,
				y: c.y
			};
			if (repair) {
				const route = out.get(c.edge);
				if (!route || joinsPorts(route.points, v.flip(src), v.flip(tgt))) continue;
			}
			if (!columnsAssigned) {
				ordered(ports).forEach((port, i) => void (port.column = far + 2 + i));
				columnsAssigned = true;
			}
			const points = snapRoute([
				{
					...src,
					axis: "h"
				},
				{
					x: p.column,
					y: src.y,
					axis: "h"
				},
				{
					x: p.column,
					y: tgt.y,
					axis: "v"
				},
				{
					...tgt,
					axis: "h"
				}
			]);
			out.set(c.edge, {
				points: points.map(v.flip),
				...v.sides
			});
		}
	}
}
/** The boxes by rank: a box's depth is its rank, as every edge joins a box to one a level deeper. */
function ranksOf(json, rects) {
	const ranks = [];
	for (const view of json.boxes) if (rects.has(view.id)) (ranks[view.box.depth] ??= []).push(view);
	return ranks;
}
/**
* The routes from the rows, gap by gap, moving each rank out by what the gaps before it lacked:
* a gap holds a cell out of the frame, the columns, and two cells before the child (the route's
* corner and the cell into the frame). RL is routed as LR, mirrored. After postLayout, keep the
* extension's box positions and repair only the routes that have lost contact with a port.
*/
function rowRoutes(json, rects, rl, existing) {
	const v = viewFor(rects, rl);
	const ranks = ranksOf(json, rects);
	const out = existing ?? /* @__PURE__ */ new Map();
	let shift = 0;
	ranks.forEach((rank, k) => {
		if (shift) for (const box of rank) moveBy(rects, box.id, rl ? -shift : shift);
		const ports = portsOf(rank, v.at, rects);
		if (ports.length === 0) return;
		const far = Math.max(...rank.map((b) => v.at(b.id).x + v.at(b.id).width - 1));
		if (!existing) {
			const next = ranks[k + 1] ?? [];
			const near = Math.min(...next.map((b) => v.at(b.id).x)) + shift;
			shift += Math.max(0, ports.length + 3 - (near - far));
		}
		gapRoutes(ports, far, shift, v, out, existing !== void 0);
	});
	return out;
}
/** The drawing moved right when RL pushed a rank past the canvas's left side. */
function onCanvas(rects, routes) {
	const left = Math.min(0, ...[...rects.values()].map((r) => r.x));
	if (left === 0) return {
		rects,
		routes
	};
	for (const id of [...rects.keys()]) moveBy(rects, id, -left);
	for (const [id, route] of routes) routes.set(id, {
		...route,
		points: route.points.map((p) => ({
			x: p.x - left,
			y: p.y
		}))
	});
	return {
		rects,
		routes
	};
}
function moveBy(rects, id, dx) {
	const r = rects.get(id);
	rects.set(id, {
		...r,
		x: r.x + dx
	});
}
/**
* The rows with children in a rank, with the lines their columns span. A child is never the
* root, so it has a header: its line is the one under the frame's top.
*/
function portsOf(rank, at, rects) {
	const ports = [];
	for (const box of rank) {
		const top = at(box.id).y;
		for (const r of box.rows) {
			const ids = r.row.children?.filter((id) => rects.has(id)) ?? [];
			if (ids.length === 0) continue;
			const children = ids.map((id) => ({
				edge: edgeId(id),
				id,
				y: at(id).y + 1
			}));
			const y = top + r.y + middle(r);
			const ys = [y, ...children.map((c) => c.y)];
			ports.push({
				box,
				y,
				children,
				lo: Math.min(...ys),
				hi: Math.max(...ys),
				column: 0
			});
		}
	}
	return ports;
}
/**
* Where each box is drawn and every edge's route in cells. LR and RL routes leave from their
* rows; TB and BT routes are `layered`'s, snapped to cells.
*/
function cellDrawing(json, layout, direction) {
	const rects = /* @__PURE__ */ new Map();
	for (const view of json.boxes) {
		const r = rectOf(view, layout);
		if (r) rects.set(view.id, r);
	}
	if (fromRows(direction)) return onCanvas(rects, rowRoutes(json, rects, direction === "RL"));
	const routes = /* @__PURE__ */ new Map();
	for (const [id, placed] of layout.edges) routes.set(id, {
		points: snapRoute(placed.points),
		...placed.ports
	});
	return {
		rects,
		routes
	};
}
/** Post-layout extensions see the actual box frames and routes used in text output. */
function placeRowPorts(model, layout) {
	const { rects, routes } = cellDrawing(layout.json, layout, model.direction);
	const nodes = new Map(layout.nodes), edges = new Map(layout.edges);
	let width = layout.width;
	let height = layout.height;
	for (const [id, r] of rects) {
		nodes.set(id, {
			x: r.x + (r.width - 1) / 2,
			y: r.y + (r.height - 1) / 2,
			width: r.width,
			height: r.height
		});
		width = Math.max(width, r.x + r.width);
		height = Math.max(height, r.y + r.height);
	}
	for (const [id, route] of routes) {
		const points = route.points.map((p, i) => ({
			...p,
			axis: i && route.points[i - 1].x === p.x ? "v" : "h"
		}));
		edges.set(id, {
			...edges.get(id),
			points,
			ports: {
				source: route.source,
				target: route.target
			}
		});
	}
	return {
		...layout,
		nodes,
		edges,
		width,
		height,
		rowPortsPlaced: true
	};
}
/** The extension's final cell geometry. Each edge already has its row or column port. */
function placedDrawing(layout, json, direction) {
	const rects = /* @__PURE__ */ new Map(), routes = /* @__PURE__ */ new Map();
	for (const [id, node] of layout.nodes) rects.set(id, cellRect(node));
	for (const [id, edge] of layout.edges) routes.set(id, {
		points: snapRoute(edge.points),
		...edge.ports
	});
	if (routes.size && fromRows(direction)) rowRoutes(json, rects, direction === "RL", routes);
	return {
		rects,
		routes
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/ascii/draw.js
/**
* Draws a JSON layout in cells onto the text grid (#1532, DESIGN §6.3, D76): each box a frame
* with its header and a rule under it, then one line per row, keys and values in two aligned
* columns; and each edge from its row's port on the frame's side to its child's header (see
* `route.ts`), with a tee where it leaves the frame and where it enters. There are no colours,
* so `classDef`, `class` and `style` have no effect (D842).
*/
/**
* A row: its value's lines in the value column, and its key in the key column on the row's
* middle line, where its port is (`route.ts`), as SVG centres both. A folded row (#1527) draws
* its marker, `+`, before the summary, in the room the cell table leaves for it.
*/
function drawRow(canvas, view, row, r) {
	const y = r.y + row.y;
	rowOwnership(canvas, view, row, r, y);
	if (row.key) drawText(canvas, r.x + view.keyX, y + middle(row), textOf(row.key));
	if (row.row.folded) drawText(canvas, r.x + view.valueX, y + middle(row), "+ ".trimEnd());
	row.value.lines.forEach((_, i) => drawText(canvas, r.x + view.valueX + row.offset, y + i, textOf(row.value, i)));
}
/** A scalar row shares its frame's left and right sides. */
function rowOwnership(canvas, view, row, rect, y) {
	const owners = canvas.ownership;
	if (!owners) return;
	const style = row.style;
	const labelStyle = style ? {
		text: style.text,
		shape: {
			...view.style?.shape,
			...style.shape
		}
	} : view.style;
	owners.label = ownerFor("label", labelStyle);
	if (!style) return;
	const border = ownerFor("border", style);
	const fill = ownerFor("fill", style);
	for (let i = 0; i < row.height; i++) {
		if (style.shape.stroke) {
			owners.mark(rect.x, y + i, 1, border);
			owners.mark(rect.x + rect.width - 1, y + i, 1, border);
		}
		if (style.shape.fill) owners.mark(rect.x + 1, y + i, rect.width - 2, fill);
	}
}
function drawJsonBox(canvas, glyphs, view, r) {
	boxOwnership(canvas, view.style, r);
	if (canvas.ownership) canvas.ownership.label = ownerFor("label", view.style);
	drawBox(canvas, glyphs, r);
	if (view.header) {
		const stub = view.box.stub === true;
		if (stub) drawText(canvas, r.x + view.keyX, r.y + 1, "+ ".trimEnd());
		drawText(canvas, r.x + view.keyX + (stub ? 2 : 0), r.y + 1, textOf(view.header));
		if (!stub) drawRule(canvas, glyphs, r, r.y + view.headerHeight - 1);
	}
	for (const row of view.rows) drawRow(canvas, view, row, r);
}
/** Draws the boxes and the routes; returns the text without its empty margin. */
function drawJson(json, { rects, routes }, glyphs, ctx) {
	const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
	const ends = [];
	if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
	for (const route of routes.values()) {
		const cells = cellsOf(route.points);
		if (cells.length === 0) continue;
		const into = {
			source: INTO[route.source],
			target: INTO[route.target]
		};
		drawLineCells(canvas, glyphs, cells, into.source, into.target);
		ends.push({
			cell: cells[0],
			into: into.source
		});
		ends.push({
			cell: cells[cells.length - 1],
			into: into.target
		});
	}
	for (const view of json.boxes) {
		const r = rects.get(view.id);
		if (r) drawJsonBox(canvas, glyphs, view, r);
	}
	if (canvas.ownership) canvas.ownership.owner = { role: "connector" };
	for (const end of ends) tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
	return finish(canvas, void 0);
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/ascii/warnings.js
const WHAT = {
	style: "colours and styles (style, classDef, class)",
	accessibility: "accTitle and accDescr",
	ports: "row ports in TB and BT (edges leave from the middle of the box)",
	aliases: "alias edges (YAML *alias)"
};
const STATEMENTS = {
	style: [
		"ClassDef",
		"Class",
		"Style"
	],
	accessibility: ["AccTitle", "AccDescr"]
};
/**
* The warnings for one drawing (D82). `edges` is whether the drawing has any edge: only then
* does TB or BT lose its row ports, and the warning names the `direction` statement that took
* effect (the last).
*/
function asciiWarnings(model, edges, ast, droppedAliases = [], partial) {
	const dropped = droppedFeatures(WHAT, partial ? { accessibility: ["AccTitle", "AccDescr"] } : STATEMENTS);
	for (const id of partial ?? []) dropped.add("style", id);
	if (model.accTitle || model.accDescr) dropped.add("accessibility");
	if (edges && !fromRows(model.direction)) {
		const byType = /* @__PURE__ */ new Map();
		statements(ast, byType);
		dropped.add("ports", byType.get("Direction")?.at(-1));
	}
	for (const id of droppedAliases) dropped.add("aliases", id);
	return dropped.warnings(ast);
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/ascii.js
/** Restore only the measured views if a postLayout extension returned the public graph fields. */
function complete(model, incoming, ctx) {
	if (incoming?.rowPortsPlaced && incoming.json) return {
		laid: incoming,
		json: incoming.json
	};
	const units = ctx.units.id === "cell" ? ctx.units : cellProfile(asciiOptions(ctx.config).padding);
	const metrics = cellMetrics(units);
	const cellContext = {
		...ctx,
		units,
		measurer: cellMeasurer
	};
	if (incoming && !incoming.json) return {
		laid: incoming,
		json: prepareJson(model, {
			...cellContext,
			warn: () => void 0
		}, metrics)
	};
	const layout = incoming?.json?.graph.grid === void 0 ? layoutJson(model, cellContext, metrics) : incoming;
	return {
		laid: placeRowPorts(model, layout),
		json: layout.json
	};
}
/** Draw the final cell layout after row ports and rank gaps have been fixed (D86, D931). */
function ascii(model, incoming, ctx) {
	const { laid, json } = complete(model, incoming, ctx);
	const drawing = placedDrawing(laid, json, model.direction);
	const droppedAliases = [];
	for (const box of json.boxes) for (const r of box.rows) if (r.row.aliases && r.row.aliases.length > 0) droppedAliases.push(r.row.ast);
	const partial = ctx.styleCells ? partialStyles(model, json.boxes, ctx.ast) : void 0;
	for (const w of asciiWarnings(model, drawing.routes.size > 0, ctx.ast, droppedAliases, partial)) ctx.warn(w);
	return drawJson(json, drawing, glyphSetOf(ctx.config), ctx);
}
function partialStyles(model, boxes, ast) {
	const sources = styleSources(ast, "append");
	const classes = new Map(model.styled.map((s) => [s.ast, s.classes]));
	const ids = [];
	for (const box of boxes) {
		if (box.style) ids.push(...sources(box.id, box.id, ["default", ...classes.get(box.id) ?? []], box.style));
		for (const { row, style } of box.rows) if (style) ids.push(...sources(row.ast, row.ast, classes.get(row.ast) ?? [], style));
	}
	return ids;
}
/** The cell layout returned by the diagram's ordinary layout method before postLayout. */
function layoutCells(model, ctx) {
	return placeRowPorts(model, layoutJson(model, ctx));
}
export { ascii, layoutCells };
