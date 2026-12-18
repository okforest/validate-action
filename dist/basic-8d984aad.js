import { C as padded, F as roundSpan, H as waveDip, I as roundedPolygon, N as ring, O as poly, P as roundInset, S as outlineInset, V as wave, _ as flat, a as capInset, b as grown, d as cylinderSize, f as drawCircle, i as bulge, l as cylinderPath, m as drawRect, n as WAVE, o as capRy, p as drawPoly, r as box, s as centred, u as cylinderRim, v as flatAcross, x as lines, y as frameLines } from "./kit-c3af29a6.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/shapes/basic.js
/** v12 `rect` (`[ ]`). */
const rect = {
	size: box,
	span: flat,
	draw: (w, W, H, a) => centred(w, W, H, a)
};
/** v12 `roundedRect` (`( )`): the diagram's `padding` per side in every theme. */
const rounded = {
	size: (tw, th, p) => ({
		w: Math.max(tw, 12) + 2 * p.pad,
		h: th + 2 * p.pad,
		dy: 0
	}),
	span: flat,
	draw: (w, W, H, a, _l, p) => centred(w, W, H, a, Math.min(p.r, H / 2))
};
/** v12 `stadium` (`([ ])`). */
const stadium = {
	inset: (W, H, side, t) => side & 1 ? bulge(t, H / 2, H / 2) : bulge(Math.max(0, Math.abs(t) - (W - H) / 2), H / 2, H / 2),
	span: (W, H, s) => s ? H * .6 : W - H,
	size: (tw, th, p) => {
		const { x, y } = p.stadium;
		const h = th + y;
		const cap = Math.sqrt(Math.max(0, h * h - th * th));
		return {
			w: Math.max(tw + h / 4 + x, 1.5 * h, tw + x + h - cap),
			h,
			dy: 0
		};
	},
	draw: (w, W, H, a) => centred(w, W, H, a, H / 2)
};
/** v12 `subroutine` (`[[ ]]`): the padding inside the two 8px frames. */
const framedRect = {
	span: flat,
	size: /* @__PURE__ */ padded((p) => p.subroutine, 16),
	draw: (w, W, H, a, line) => {
		centred(w, W, H, a);
		frameLines(w, W, H, line);
	}
};
/** An upright cylinder `W` × `H` about the origin, with the rim of its top cap (and `extra`'s). */
function drawCylinder(w, { W, H, extra }, a, line) {
	const rx = W / 2;
	const ry = capRy(W);
	const barrel = {
		left: -rx,
		right: rx,
		top: -H / 2 + ry,
		bottom: H / 2 - ry,
		rx,
		ry
	};
	w.outline("node", "path", {
		d: cylinderPath(w, barrel),
		...a
	});
	w.outline("divider", "path", {
		d: cylinderRim(w, barrel, extra),
		...line,
		fill: "none"
	});
}
/** v12 `cylinder` (`[( )]`). */
const cylinder = {
	inset: capInset,
	span: (W, H, s) => s ? H - 24 - 12 : W * .6,
	size: (tw, th, p) => cylinderSize(tw, th, p.cylinder),
	draw: (w, W, H, a, line) => drawCylinder(w, {
		W,
		H,
		extra: 0
	}, a, line)
};
/** v12 `circle` (`(( ))`). */
const circle = {
	inset: roundInset,
	span: roundSpan,
	size: (tw, th, p) => {
		const d = Math.max(Math.hypot(tw, th) + p.circlePad, p.circleMin);
		return {
			w: d,
			h: d,
			dy: 0
		};
	},
	draw: (w, W, _H, a) => drawCircle(w, W / 2, a)
};
/** v12 `doublecircle` (`((( )))`). */
const doubleCircle = {
	inset: roundInset,
	span: roundSpan,
	size: (tw, th, p) => {
		const d = Math.hypot(tw, th) + 2 * (p.ringPad + p.ringGap);
		return {
			w: d,
			h: d,
			dy: 0
		};
	},
	draw: (w, W, _H, a, line, p) => {
		drawCircle(w, W / 2, a);
		ring(w, Math.max(0, W / 2 - p.ringGap), line);
	}
};
/** A diamond with its points at the middle of each side. */
const rhombusPoints = (W, H) => [
	0,
	-H / 2,
	W / 2,
	0,
	0,
	H / 2,
	-W / 2,
	0
];
const rhombusInset = (W, H, side, t) => side & 1 ? Math.abs(t) * W / H : Math.abs(t) * H / W;
/** Whether the theme rounds a diamond's tips: a `diamondRadius` above 0, as `drawPoly` tests. */
const rounds = (p) => p.diamondR !== void 0 && p.diamondR > 0;
/** The diamond as drawn: its tips rounded by the theme's `diamondRadius` (D909), sharp at 0. */
const diamondOutline = (W, H, p) => [rounds(p) ? roundedPolygon(rhombusPoints(W, H), p.diamondR) : rhombusPoints(W, H)];
/**
* {@link rhombusInset} for rounded tips: what `outlineInset` finds on {@link diamondOutline},
* without building the polygon for each end. Along a straight side it is the rhombus's own
* inset. Across the near tip it is the chord of the tip's curve the end falls on
* (`roundedPolygon` draws the curve in `TIP_STEPS` chords). An end over one of the two far
* tips, which the layouts' span never reaches, is left to `outlineInset`.
*/
const roundedRhombusInset = (W, H, side, t, p) => {
	const [along, deep] = side & 1 ? [H / 2, W / 2] : [W / 2, H / 2];
	const k = Math.min(p.diamondR / Math.hypot(along, deep), .5);
	const at = Math.abs(t);
	if (at > along * (1 - k)) return outlineInset(diamondOutline(W, H, p), W, H, side, t);
	if (at >= along * k) return at * deep / along;
	const u = (t / (along * k) + 1) / 2;
	const i = Math.min(3, Math.floor(u * 4));
	const depth = (v) => deep * k * (1 - 2 * v + 2 * v * v);
	const [d0, d1] = [depth(i / 4), depth((i + 1) / 4)];
	return d0 + (d1 - d0) * (u * 4 - i);
};
/** v12 `question` (`{ }`): a square rhombus, side = label width + label height + 2 × padding. */
const diamond = {
	inset: (W, H, side, t, p) => rounds(p) ? roundedRhombusInset(W, H, side, t, p) : rhombusInset(W, H, side, t, p),
	span: roundSpan,
	size: (tw, th, p) => {
		const s = tw + th + 2 * p.pad;
		return {
			w: s,
			h: s,
			dy: 0
		};
	},
	points: rhombusPoints,
	outline: diamondOutline,
	draw: (w, W, H, a, _l, p) => drawPoly(w, "node", rhombusPoints(W, H), p.diamondR, a)
};
/** v12 `hexagon` (`{{ }}`) with the axes corrected (D151): X padding to the width, Y to the height. */
const hexagon = {
	inset: (_W, _H, side, t, p) => side & 1 ? 2 * Math.abs(t) / p.hexagonSlant : 0,
	span: (W, H, s) => s ? H * .5 : W - H / 2 - 12,
	size: (tw, th, p) => {
		const h = th + p.hexagon.y;
		return {
			w: tw + 2 * (h / p.hexagonSlant) + p.hexagon.x,
			h,
			dy: 0
		};
	},
	points: (W, H, p) => {
		const m = H / p.hexagonSlant;
		const x = W / 2;
		const y = H / 2;
		return [
			-x + m,
			-y,
			x - m,
			-y,
			x,
			0,
			x - m,
			y,
			-x + m,
			y,
			-x,
			0
		];
	},
	draw: (w, W, H, a, _l, p) => poly(w, hexagon.points(W, H, p), a)
};
/** v12 `rect_left_inv_arrow` (`> ]`). */
const odd = {
	inset: (_W, H, side, t) => side === 3 ? H / 4 * (1 - Math.min(1, 2 * Math.abs(t) / H)) : 0,
	span: /* @__PURE__ */ flatAcross(() => 0),
	size: /* @__PURE__ */ padded((p) => p.odd, 0, .25),
	points: (W, H) => {
		const x = W / 2;
		const y = H / 2;
		return [
			-x,
			-y,
			x,
			-y,
			x,
			y,
			-x,
			y,
			-x + H / 4,
			0
		];
	},
	draw: (w, W, H, a, _l, p) => poly(w, odd.points(W, H, p), a)
};
const lean = /* @__PURE__ */ padded((p) => p.lean, 0, .5);
/**
* How far a slanted side is inside the box at `t`: H / 4 at a cut corner, nothing at the other,
* in a straight line between them.
*/
function leanInset([tl, tr, br, bl]) {
	return (_W, H, side, t) => {
		if (!(side & 1)) return 0;
		const down = Math.min(1, Math.max(0, t / H + .5));
		const [top, bottom] = side === 1 ? [tr, br] : [tl, bl];
		return H / 4 * ((top ? 1 - down : 0) + (bottom ? down : 0));
	};
}
/** A box with some corners cut in by a quarter of its height: the lean and trapezoid shapes. */
function slanted(cuts, size = lean) {
	const [tl, tr, br, bl] = cuts;
	const points = (W, H) => {
		const s = H / 4;
		const l = -W / 2;
		const r = W / 2;
		return [
			tl ? l + s : l,
			-H / 2,
			tr ? r - s : r,
			-H / 2,
			br ? r - s : r,
			H / 2,
			bl ? l + s : l,
			H / 2
		];
	};
	return {
		inset: leanInset(cuts),
		span: flatAcross((H) => H / 4),
		size,
		points,
		draw: (w, W, H, a) => poly(w, points(W, H), a)
	};
}
/** v12 `lean_right` (`[/ /]`). */
const leanRight = /* @__PURE__ */ slanted([
	true,
	false,
	true,
	false
]);
/** v12 `lean_left` (`[\ \]`). */
const leanLeft = /* @__PURE__ */ slanted([
	false,
	true,
	false,
	true
]);
/** v12 `trapezoid` (`[/ \]`). */
const trapezoidBottom = /* @__PURE__ */ slanted([
	true,
	true,
	false,
	false
]);
/** v12 `inv_trapezoid` (`[\ /]`), which pads each side. */
const trapezoidTop = /* @__PURE__ */ slanted([
	false,
	false,
	true,
	true
], /* @__PURE__ */ padded((p) => p.lean, 0, .5, true));
/** A document's wave: its outline is about 10 inside the box along the bottom. */
const waveInset = (W, _H, side, t) => side === 2 ? WAVE.depth - waveDip(t, W / 2) : 0;
const cornerInset = (len, t, r) => {
	const k = Math.abs(t) - (len / 2 - r);
	return r > 0 && k > 0 ? r - Math.sqrt(Math.max(0, r * r - Math.min(k, r) ** 2)) : 0;
};
const CARD_PAD = 8;
const CARD_GAP = 8;
const CARD_ROW = 20;
const CARD_MIN_W = 80;
const cardRadius = (W, H, p) => Math.min(p.r, W / 2, H / 2);
/** v12 `lin-doc`: a document with a rule down its left side. */
const linedDocument = {
	plain: true,
	inset: waveInset,
	span: flat,
	size: /* @__PURE__ */ grown(8, WAVE.depth, -WAVE.depth / 2),
	draw: (w, W, H, a, line) => {
		wave(w, W, H, a);
		lines(w, [
			-W / 2 + 8,
			-H / 2,
			-W / 2 + 8,
			H / 2 - 6
		], line);
	}
};
/**
* v12's collapsedGroup: a rounded card, the label above a dashed separator and an indicator
* row of three dots. Padding is v12's fixed 8, not the theme's; `line` carries clusterBorder.
*/
const collapsedGroup = {
	span: flat,
	inset: (W, H, side, t, p) => cornerInset(side & 1 ? H : W, t, cardRadius(W, H, p)),
	size: (tw, th) => ({
		w: Math.max(tw + 16, CARD_MIN_W),
		h: th + CARD_GAP + CARD_ROW + 16,
		dy: -14
	}),
	draw: (w, W, H, a, line, p) => {
		const x = -W / 2;
		const y = -H / 2;
		drawRect(w, {
			x,
			y,
			width: W,
			height: H,
			rx: cardRadius(W, H, p)
		}, a);
		const th = H - CARD_GAP - CARD_ROW - 16;
		const sy = y + CARD_PAD + th + CARD_GAP;
		w.outline("divider", "line", {
			class: "collapsed-separator",
			x1: x + CARD_PAD,
			y1: sy,
			x2: x + W - CARD_PAD,
			y2: sy,
			stroke: line.stroke,
			"stroke-width": .75,
			"stroke-dasharray": "3,3"
		});
		for (let i = -1; i <= 1; i++) w.outline("mark", "circle", {
			class: "collapsed-indicator",
			cx: i * 10,
			cy: sy + CARD_ROW / 2,
			r: 2.5,
			fill: line.stroke,
			opacity: .6
		});
	}
};
export { stadium as _, doubleCircle as a, waveInset as b, hexagon as c, linedDocument as d, odd as f, rounded as g, rhombusPoints as h, diamond as i, leanLeft as l, rhombusInset as m, collapsedGroup as n, drawCylinder as o, rect as p, cylinder as r, framedRect as s, circle as t, leanRight as u, trapezoidBottom as v, trapezoidTop as y };
