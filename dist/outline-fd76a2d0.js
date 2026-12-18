// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/arc.js
/**
* SVG 1.1 elliptical arc geometry (F.6.5–F.6.6): endpoint-to-centre conversion and sampling.
*/
const TAU$1 = 2 * Math.PI;
/** The signed angle from `(ux, uy)` to `(vx, vy)`. */
const signedAngle = (ux, uy, vx, vy) => Math.atan2(ux * vy - uy * vx, ux * vx + uy * vy);
/**
* The ellipse an arc from `from` runs on, with radii too small for the chord scaled up (F.6.6);
* `undefined` where the arc degenerates to a line (zero radius or coinciding endpoints).
*/
function ellipseOf(from, a) {
	let rx = Math.abs(a.rx);
	let ry = Math.abs(a.ry);
	if (rx === 0 || ry === 0 || from.x === a.x && from.y === a.y) return void 0;
	const phi = a.rotation * Math.PI / 180;
	const cos = Math.cos(phi);
	const sin = Math.sin(phi);
	const hx = (from.x - a.x) / 2;
	const hy = (from.y - a.y) / 2;
	const x1 = cos * hx + sin * hy;
	const y1 = -sin * hx + cos * hy;
	const lambda = x1 * x1 / (rx * rx) + y1 * y1 / (ry * ry);
	if (lambda > 1) {
		rx *= Math.sqrt(lambda);
		ry *= Math.sqrt(lambda);
	}
	const num = rx * rx * ry * ry - rx * rx * y1 * y1 - ry * ry * x1 * x1;
	const den = rx * rx * y1 * y1 + ry * ry * x1 * x1;
	const k = (a.large === a.sweep ? -1 : 1) * Math.sqrt(den === 0 ? 0 : Math.max(0, num / den));
	const cx1 = k * rx * y1 / ry;
	const cy1 = -k * ry * x1 / rx;
	const cx = cos * cx1 - sin * cy1 + (from.x + a.x) / 2;
	const cy = sin * cx1 + cos * cy1 + (from.y + a.y) / 2;
	const t1 = signedAngle(1, 0, (x1 - cx1) / rx, (y1 - cy1) / ry);
	let dt = signedAngle((x1 - cx1) / rx, (y1 - cy1) / ry, (-x1 - cx1) / rx, (-y1 - cy1) / ry);
	if (!a.sweep && dt > 0) dt -= TAU$1;
	if (a.sweep && dt < 0) dt += TAU$1;
	return {
		cx,
		cy,
		rx,
		ry,
		cos,
		sin,
		t1,
		dt
	};
}
/** The point of the ellipse at angle `t`. */
const pointAt = ({ cx, cy, rx, ry, cos, sin }, t) => ({
	x: cx + rx * cos * Math.cos(t) - ry * sin * Math.sin(t),
	y: cy + rx * sin * Math.cos(t) + ry * cos * Math.sin(t)
});
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/shapes/outline.js
/**
* v12's arc outlines: its cloud (`cloud.ts` under `rendering-util/rendering-elements/shapes/`)
* as absolute elliptical arcs, the helper mindmap builds its bang with, and the box an outline
* covers. v12 drew each path from the top-left corner of its `w` × `h` frame and sized
* the node from the drawn path's `getBBox()` (`updateNodeBounds`), so the arcs bulge out of the
* frame and the node is that bulging box. Mindmap sizes its cloud and bang nodes with
* {@link outlineBox} and draws the same arcs; flowchart's cloud (`extended.ts`) does too, and
* ends edges on the arcs through {@link outlinePoints}.
*
* The numbers here are v12's proportions of the frame and the arc geometry of SVG's elliptical
* arc (SVG 1.1 appendix F.6), not lengths; mindmap's `layout-literals.spec.ts` never read them.
*/
/** v12's relative arcs from the frame's top-left corner, made absolute in a frame centred at 0. */
function fromCorner(w, h, sweep, steps) {
	const start = {
		x: -w / 2,
		y: -h / 2
	};
	let { x, y } = start;
	return {
		start,
		arcs: steps.map(([rx, ry, rotation, dx, dy]) => {
			x += dx;
			y += dy;
			return {
				rx,
				ry,
				rotation,
				large: false,
				sweep,
				x,
				y
			};
		})
	};
}
/** `cloud.ts`: ten arcs round a `w` × `h` frame, radii in proportion to `w`. */
function cloudOutline(w, h) {
	const r1 = .15 * w;
	const r2 = .25 * w;
	const r3 = .35 * w;
	const r4 = .2 * w;
	return fromCorner(w, h, true, [
		[
			r1,
			r1,
			0,
			w * .25,
			-w * .1
		],
		[
			r3,
			r3,
			1,
			w * .4,
			-w * .1
		],
		[
			r2,
			r2,
			1,
			w * .35,
			w * .2
		],
		[
			r1,
			r1,
			1,
			w * .15,
			h * .35
		],
		[
			r4,
			r4,
			1,
			-w * .15,
			h * .65
		],
		[
			r2,
			r1,
			1,
			-w * .25,
			w * .15
		],
		[
			r3,
			r3,
			1,
			-w * .5,
			0
		],
		[
			r1,
			r1,
			1,
			-w * .25,
			-w * .15
		],
		[
			r1,
			r1,
			1,
			-w * .1,
			-h * .35
		],
		[
			r4,
			r4,
			1,
			w * .1,
			-h * .65
		]
	]);
}
const TAU = 2 * Math.PI;
/**
* The box an arc from `from` covers: its end points and the extremes of its ellipse that lie on
* it, with radii too small for the chord scaled up and a zero radius drawn as a line (F.6.6).
*/
function arcBox(from, a) {
	const out = {
		x0: Math.min(from.x, a.x),
		y0: Math.min(from.y, a.y),
		x1: Math.max(from.x, a.x),
		y1: Math.max(from.y, a.y)
	};
	const e = ellipseOf(from, a);
	if (e === void 0) return out;
	const { rx, ry, cos, sin, t1, dt } = e;
	const on = (t) => {
		return ((t - t1) * Math.sign(dt) % TAU + TAU) % TAU <= Math.abs(dt);
	};
	const tx = Math.atan2(-ry * sin, rx * cos);
	const ty = Math.atan2(ry * cos, rx * sin);
	for (const t of [
		tx,
		tx + Math.PI,
		ty,
		ty + Math.PI
	]) {
		if (!on(t)) continue;
		const p = pointAt(e, t);
		out.x0 = Math.min(out.x0, p.x);
		out.x1 = Math.max(out.x1, p.x);
		out.y0 = Math.min(out.y0, p.y);
		out.y1 = Math.max(out.y1, p.y);
	}
	return out;
}
/**
* A closed outline as flat polygon coordinates `[x0, y0, x1, y1, …]`, shifted by `(dx, dy)`:
* each arc in `steps` straight pieces, ending on its end point, so the last point is the start.
*/
function outlinePoints(o, steps, dx = 0, dy = 0) {
	const out = [];
	let at = o.start;
	for (const a of o.arcs) {
		const e = ellipseOf(at, a);
		for (let k = 1; e !== void 0 && k < steps; k++) {
			const p = pointAt(e, e.t1 + e.dt * k / steps);
			out.push(p.x + dx, p.y + dy);
		}
		out.push(a.x + dx, a.y + dy);
		at = a;
	}
	return out;
}
/** The box a closed outline covers. */
function outlineBox(o) {
	let box = {
		x0: o.start.x,
		y0: o.start.y,
		x1: o.start.x,
		y1: o.start.y
	};
	let at = o.start;
	for (const a of o.arcs) {
		const b = arcBox(at, a);
		box = {
			x0: Math.min(box.x0, b.x0),
			y0: Math.min(box.y0, b.y0),
			x1: Math.max(box.x1, b.x1),
			y1: Math.max(box.y1, b.y1)
		};
		at = a;
	}
	return box;
}
export { outlinePoints as i, fromCorner as n, outlineBox as r, cloudOutline as t };
