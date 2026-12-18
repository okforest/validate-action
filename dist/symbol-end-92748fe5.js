import { B as towardCentre } from "./kit-c3af29a6.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/layout/symbol-end.js
/**
* `p`, an end on the side of a box a layout grew, taken straight toward the node's centre to the
* outline of the node as it is drawn (a symbol or a glyph of a fixed size): where TALA put the
* end on the grown side, the drawing is not there (D785). `at` is the box's centre.
*/
function endOnOutline(p, at, polygons) {
	const local = {
		x: p.x - at.x,
		y: p.y - at.y
	};
	const s = towardCentre(local, polygons);
	return {
		...p,
		x: p.x - s * local.x,
		y: p.y - s * local.y
	};
}
/** A `width` × `height` rectangle about the centre, as a polygon for {@link towardCentre}. */
const rectPolygon = (width, height) => [[
	-width / 2,
	-height / 2,
	width / 2,
	-height / 2,
	width / 2,
	height / 2,
	-width / 2,
	height / 2
]];
/**
* The model with each edge end on a node that `symbolOf` gives an outline for (the node drawn at
* a fixed size in a box the layout grew) taken to that outline. `ends` names each edge's nodes;
* `symbolOf` answers undefined for a node whose box was not grown, which keeps its ends.
*/
function endsOnSymbols(model, ends, symbolOf) {
	let changed = false;
	const edges = /* @__PURE__ */ new Map();
	const outline = (id) => {
		const at = model.nodes.get(id);
		const polygons = at && symbolOf(id, at);
		return at && polygons ? {
			at,
			polygons
		} : void 0;
	};
	for (const [id, placed] of model.edges) {
		const e = ends.get(id);
		const [from, to] = [e && outline(e.source), e && outline(e.target)];
		if (!from && !to) {
			edges.set(id, placed);
			continue;
		}
		changed = true;
		const points = [...placed.points];
		if (from) points[0] = endOnOutline(points[0], from.at, from.polygons);
		if (to) points[points.length - 1] = endOnOutline(points.at(-1), to.at, to.polygons);
		edges.set(id, {
			...placed,
			points
		});
	}
	return changed ? {
		...model,
		edges
	} : model;
}
export { rectPolygon as n, endsOnSymbols as t };
