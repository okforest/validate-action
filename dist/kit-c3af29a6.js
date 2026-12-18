// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/shapes/kit.js
/** The smallest `hexagonSlant` drawn: a slant of 0 would put a hexagon's points at infinity. */
const MIN_SLANT = 1;
/** The theme's shape padding, over the diagram's own `padding` (`flowchart.padding`, `block.padding`). */
function themePads(theme, pad) {
	const padOf = (name) => theme.padding(name, pad);
	const xy = (shape) => ({
		x: padOf(`${shape}PaddingX`),
		y: padOf(`${shape}PaddingY`)
	});
	return {
		node: xy("node"),
		r: theme.number("radius"),
		pad,
		stadium: xy("stadium"),
		hexagon: xy("hexagon"),
		hexagonSlant: Math.max(theme.number("hexagonSlant"), MIN_SLANT),
		subroutine: xy("subroutine"),
		cylinder: xy("cylinder"),
		lean: xy("lean"),
		odd: xy("odd"),
		ringGap: theme.number("doubleCircleGap"),
		ringPad: padOf("doubleCirclePadding"),
		circlePad: padOf("circlePadding"),
		circleMin: theme.number("circleMinDiameter"),
		diamondR: theme.number("diamondRadius")
	};
}
const NONE = {
	fill: "none",
	stroke: "none"
};
const flat = (W, H, s) => (s ? H : W) - 24;
/** A box with its top and bottom corners cut in by `cut`: ends spread along its slanted sides too. */
const flatAcross = (cut) => (W, H, s) => (s ? H : W - 2 * cut(H)) - 24;
/** Min and max coordinate along axis `u` (`0` = x, `1` = y) across `polygons`. */
function axisExtent(polygons, u) {
	let lo = 1e400;
	let hi = -1e400;
	for (const c of polygons) for (let i = u; i < c.length; i += 2) {
		lo = Math.min(lo, c[i]);
		hi = Math.max(hi, c[i]);
	}
	return [lo, hi];
}
/**
* How far a polygon's outline (`points`, as {@link Shape.points}) is inside its box on `side` at
* `t`: where a line in from the side at `t` first meets it, `t` held within the polygon. It
* follows a slant, a notch or a point wherever along the side an end is.
*/
const polygonInset = (points) => (W, H, side, t, p) => {
	const c = points(W, H, p);
	const [lo, hi] = axisExtent([c], side & 1);
	return polygonHit(c, W, H, side, Math.min(hi, Math.max(lo, t)), true);
};
/**
* Where a line in from `side` at `t` first meets one closed polygon `c`, as a distance from the
* box's side; `Infinity` when the line misses it (`t` beyond its extent along the side).
* `flatSide` includes edges running along `t` (`a === b`).
*/
function polygonHit(c, W, H, side, t, flatSide = false) {
	const u = side & 1;
	const far = side === 1 || side === 2 ? 1 : -1;
	let best = 1e400;
	for (let i = 0; i < c.length; i += 2) {
		const j = (i + 2) % c.length;
		const [a, b] = [c[i + u], c[j + u]];
		if ((a - t) * (b - t) > 0 || a === b && !flatSide) continue;
		const [av, bv] = [c[i + (u ^ 1)], c[j + (u ^ 1)]];
		const v = a === b ? far * Math.max(far * av, far * bv) : av + (t - a) / (b - a) * (bv - av);
		best = Math.min(best, (u ? W : H) / 2 - far * v);
	}
	return best;
}
/**
* How far the drawn outline (`polygons`, as {@link Shape.outline}) is inside its box on `side` at
* `t`, for an end anywhere along the side: the nearest polygon the line in from the side meets.
* Where it meets none (beyond the outline's ends along the side), the nearest point of the
* outline's extent is taken, as {@link polygonInset} holds `t` within the polygon.
*/
function outlineInset(polygons, W, H, side, t) {
	const [lo, hi] = axisExtent(polygons, side & 1);
	const at = Math.min(hi - 1e-9, Math.max(lo + 1e-9, t));
	let best = 1e400;
	for (const c of polygons) best = Math.min(best, polygonHit(c, W, H, side, at));
	return best;
}
/** An ellipse about (`cx`, `cy`) as a closed polygon of `n` corners, for {@link Shape.outline}. */
function ellipsePolygon(cx, cy, rx, ry, n = 64) {
	const out = [];
	for (let i = 0; i < n; i++) {
		const a = 2 * Math.PI * i / n;
		out.push(cx + rx * Math.cos(a), cy + ry * Math.sin(a));
	}
	return out;
}
/** A rectangle with corners of radius `r`, as a closed polygon, for {@link Shape.outline}. */
function roundedRectPolygon(x, y, w, h, r) {
	const k = Math.min(r, w / 2, h / 2);
	const corners = [
		[
			x + w - k,
			y + k,
			-Math.PI / 2
		],
		[
			x + w - k,
			y + h - k,
			0
		],
		[
			x + k,
			y + h - k,
			Math.PI / 2
		],
		[
			x + k,
			y + k,
			Math.PI
		]
	];
	const out = [];
	for (const [cx, cy, a0] of corners) for (let i = 0; i <= 8; i++) {
		const a = a0 + i * Math.PI / 16;
		out.push(cx + k * Math.cos(a), cy + k * Math.sin(a));
	}
	return out;
}
/** A circle as wide as the box, about its centre: the outline of the round symbols. */
const circleOutline = (W) => [ellipsePolygon(0, 0, W / 2, W / 2)];
const bulge = (t, half, depth) => {
	const k = Math.min(1, Math.abs(t) / half);
	return depth * (1 - Math.sqrt(1 - k * k));
};
const roundInset = (W, H, side, t) => side & 1 ? bulge(t, H / 2, W / 2) : bulge(t, W / 2, H / 2);
const roundSpan = (W, H, s) => (s ? H : W) * .6;
/** A cylinder's cap radius for its width. */
const capRy = (W) => Math.min(12, Math.max(6, W / 14));
/** A horizontal cylinder's cap radius for its height. */
const queueRx = (H) => Math.min(12, H / 4);
const capInset = (W, _H, side, t) => side & 1 ? 0 : bulge(t, W / 2, capRy(W));
const fixed = (w, h) => () => ({
	w,
	h,
	dy: 0
});
const box = (tw, th, p) => ({
	w: Math.max(tw, 12) + 2 * p.node.x,
	h: th + 2 * p.node.y,
	dy: 0
});
/** A box `ex` wider and `ey` taller than the label box, label shifted by `dy`. */
const grown = (ex, ey, dy = 0, exH = 0) => (tw, th, p) => {
	const h = th + 2 * p.node.y + ey;
	return {
		w: tw + 2 * p.node.x + ex + exH * h,
		h,
		dy
	};
};
/**
* A shape with its own total padding (v12's per-shape `labelPaddingX/Y`): `ex` wider and
* `exH` × its height more for slanted sides. `each` applies the padding on each side instead.
*/
const padded = (pick, ex = 0, exH = 0, each = false) => (tw, th, p) => {
	const { x, y } = pick(p);
	const k = each ? 2 : 1;
	const h = th + k * y;
	return {
		w: tw + k * x + ex + exH * h,
		h,
		dy: 0
	};
};
/**
* v12 cylinder: the padding plus a cap height on top of the label (the body between the caps'
* front edges is label + padding + ry), `extra` more for the lined cylinder's second rim. It is
* at least `least` wide.
*/
function cylinderSize(tw, th, pad, extra = 0, least = 56) {
	const w = Math.max(tw + pad.x, least);
	const ry = capRy(w);
	return {
		w,
		h: th + pad.y + 3 * ry + extra,
		dy: ry / 2 + extra / 2
	};
}
function drawRect(w, at, a) {
	w.outline("node", "rect", {
		x: at.x,
		y: at.y,
		width: at.width,
		height: at.height,
		rx: at.rx,
		...a
	});
}
const centred = (w, W, H, a, rx) => drawRect(w, {
	x: -W / 2,
	y: -H / 2,
	width: W,
	height: H,
	rx
}, a);
const poly = (w, points, a) => w.outline("node", "polygon", {
	points,
	...a
});
/**
* Each corner of the closed polygon `points` as the three points of its rounding: where the
* outline leaves the side before it, the corner itself, and where it joins the side after it.
* The two are `r` from the corner along its sides, and never past a side's middle.
*/
function roundedCorners(points, r) {
	const n = points.length;
	const out = [];
	for (let i = 0; i < n; i += 2) {
		const [x, y] = [points[i], points[i + 1]];
		const corner = [x, y];
		for (const j of [(i + n - 2) % n, (i + 2) % n]) {
			const [dx, dy] = [points[j] - x, points[j + 1] - y];
			const len = Math.hypot(dx, dy);
			const k = len > 0 ? Math.min(Math.max(r, 0) / len, .5) : 0;
			corner.push(x + dx * k, y + dy * k);
		}
		out.push([
			corner[2],
			corner[3],
			x,
			y,
			corner[4],
			corner[5]
		]);
	}
	return out;
}
/**
* The closed polygon `points` with every corner rounded by `r` (a theme's `diamondRadius`,
* D909), as path data: each corner is a quadratic curve between the points `r` from it along
* its two sides, with the corner as its control point.
*/
function roundedPolyPath(w, points, r) {
	const b = w.path();
	roundedCorners(points, r).forEach(([sx, sy, cx, cy, ex, ey], i) => {
		if (i === 0) b.moveTo(sx, sy);
		else b.lineTo(sx, sy);
		b.quadTo(cx, cy, ex, ey);
	});
	return b.close().done();
}
/**
* What {@link roundedPolyPath} draws as a closed polygon, each curve in `steps` straight
* pieces: the outline edges end on ({@link Shape.outline}).
*/
function roundedPolygon(points, r, steps = 4) {
	const out = [];
	for (const [sx, sy, cx, cy, ex, ey] of roundedCorners(points, r)) for (let i = 0; i <= steps; i++) {
		const u = i / steps;
		const [a, b, c] = [
			(1 - u) * (1 - u),
			2 * u * (1 - u),
			u * u
		];
		out.push(a * sx + b * cx + c * ex, a * sy + b * cy + c * ey);
	}
	return out;
}
/**
* A polygon as `role`, its corners rounded by `r`: the `polygon` element itself while `r` is
* not above 0, so a theme without rounding draws what it always drew.
*/
function drawPoly(w, role, points, r, a) {
	if (r && r > 0) w.outline(role, "path", {
		d: roundedPolyPath(w, points, r),
		...a
	});
	else w.outline(role, "polygon", {
		points,
		...a
	});
}
const drawCircle = (w, r, a, role = "node", cx, cy) => w.outline(role, "circle", {
	cx,
	cy,
	r,
	...a
});
/** A double circle's inner ring, of radius `r`. */
const ring = (w, r, line) => drawCircle(w, r, {
	...line,
	fill: "none"
}, "divider");
/** Line segments [x0, y0, x1, y1, …] as one path's data, each pair of points a separate stroke. */
function segments(w, coords) {
	const b = w.path();
	for (let i = 0; i + 3 < coords.length; i += 4) b.moveTo(coords[i], coords[i + 1]).lineTo(coords[i + 2], coords[i + 3]);
	return b.done();
}
/** {@link segments} as one `divider`. */
function lines(w, coords, a) {
	w.outline("divider", "path", {
		d: segments(w, coords),
		...a,
		fill: "none"
	});
}
/** A framed rectangle's two frame lines, {@link FRAME} inside each side of a `W` × `H` box. */
function frameLines(w, W, H, line) {
	const x = W / 2 - 8;
	lines(w, [
		-x,
		-H / 2,
		-x,
		H / 2,
		x,
		-H / 2,
		x,
		H / 2
	], line);
}
/**
* A document's wave: its line is `depth` above the box bottom, and each half's control point
* `control` off that line.
*/
const WAVE = {
	depth: 10,
	control: 12
};
/**
* How far below its line a {@link wave} `2 · half` wide is at `x` from its middle. Each half is a
* quadratic curve, which dips `WAVE.control / 2` below the line on the left half and rises as far
* on the right: `24 u (1 - u)` off it, `u` the distance from the middle in half widths.
*/
const waveDip = (x, half) => {
	const u = Math.min(1, Math.abs(x) / half);
	return 2 * WAVE.control * u * (1 - u) * (x > 0 ? -1 : 1);
};
/** A rectangle whose bottom is a wave. */
function wave(w, W, H, a) {
	const x = W / 2;
	const base = H / 2 - WAVE.depth;
	const q = W / 4;
	const d = w.path().moveTo(-x, -H / 2).lineTo(x, -H / 2).lineTo(x, base).quadTo(x - q, base - WAVE.control, 0, base).quadTo(-q, base + WAVE.control, -x, base).close().done();
	w.outline("node", "path", {
		d,
		...a
	});
}
/** An upright cylinder's outline: the body with both caps. */
const cylinderPath = (w, { left, right, top, bottom, rx, ry }) => w.path().moveTo(left, top).arcTo(rx, ry, 0, false, true, right, top).lineTo(right, bottom).arcTo(rx, ry, 0, false, true, left, bottom).close().done();
/** The front of an upright cylinder's top cap, and with `extra` a second rim that far below it. */
function cylinderRim(w, { left, right, top, rx, ry }, extra = 0) {
	const b = w.path().moveTo(left, top).arcTo(rx, ry, 0, false, false, right, top);
	if (extra) b.moveTo(left, top + extra).arcTo(rx, ry, 0, false, false, right, top + extra);
	return b.done();
}
/** A cylinder on its side: the body with both caps. */
const queuePath = (w, { left, right, top, bottom, rx, ry }) => w.path().moveTo(left, top).lineTo(right, top).arcTo(rx, ry, 0, false, true, right, bottom).lineTo(left, bottom).arcTo(rx, ry, 0, false, true, left, top).close().done();
/** The inner side of a queue's right cap. */
const queueRim = (w, { right, top, bottom, rx, ry }) => w.path().moveTo(right, top).arcTo(rx, ry, 0, false, false, right, bottom).done();
/**
* The person figure, which flowchart's `person` shape and C4's person share: a head over a body
* in c4model.com's proportions (#683, as v12's fix mermaid-js/mermaid#8322). The head's radius is HEAD × the body's width, held between HEAD_MIN
* and HEAD_MAX (a body widened by a long label keeps a person-sized head), and overlaps the body
* by OVERLAP × itself; the body is at least BODY × its width tall. The label is centred on the
* part of the body the head does not cover, one head radius below the shape's centre.
*/
const HEAD = .23;
const HEAD_MIN = 16;
const HEAD_MAX = 80;
const OVERLAP = .27;
const BODY = .6;
/** The head's radius for a body `W` wide. */
const personHead = (W) => Math.min(HEAD_MAX, Math.max(HEAD_MIN, W * HEAD));
/** How far below the figure's top its body starts, for a head of radius `r`. */
const personNeck = (r) => 2 * r - r * OVERLAP;
/** The figure's height around a padded label `W` wide and `h` high, and the label's shift. */
function personSize(W, h) {
	const r = personHead(W);
	const overlap = r * OVERLAP;
	return {
		h: Math.max(overlap + h, W * BODY) + 2 * r - overlap,
		dy: r
	};
}
/** The head's radius and the body's top (from the centre) of a figure `W` × `H`. */
function personFigure(W, H) {
	const r = personHead(W);
	return {
		r,
		bodyTop: -H / 2 + 2 * r - r * OVERLAP
	};
}
/**
* The fraction of the way from `p` (about the node's centre, as a layout box's side) to the
* centre at which the line first meets the outline `polygons` (flat coordinates about the
* centre); 1 when it meets none (a shape that draws nothing: the end meets the centre).
*/
function towardCentre(p, polygons) {
	let best = 1;
	for (const c of polygons) for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
		const [ex, ey] = [c[i] - c[j], c[i + 1] - c[j + 1]];
		const [ax, ay] = [c[j] - p.x, c[j + 1] - p.y];
		const den = ey * -p.x + ex * p.y;
		if (den === 0) continue;
		const s = (ax * ey - ay * ex) / den;
		const u = (ay * p.x - ax * p.y) / den;
		if (s >= 0 && s <= 1 && u >= 0 && u <= 1) best = Math.min(best, s);
	}
	return best;
}
export { queuePath as A, towardCentre as B, padded as C, personSize as D, personNeck as E, roundSpan as F, waveDip as H, roundedPolygon as I, roundedRectPolygon as L, queueRx as M, ring as N, poly as O, roundInset as P, segments as R, outlineInset as S, personHead as T, wave as V, flat as _, capInset as a, grown as b, circleOutline as c, cylinderSize as d, drawCircle as f, fixed as g, ellipsePolygon as h, bulge as i, queueRim as j, polygonInset as k, cylinderPath as l, drawRect as m, WAVE as n, capRy as o, drawPoly as p, box as r, centred as s, NONE as t, cylinderRim as u, flatAcross as v, personFigure as w, lines as x, frameLines as y, themePads as z };
