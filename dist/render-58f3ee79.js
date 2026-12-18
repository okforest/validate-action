import { r as layered } from "./layered-31339e28.js";
import { n as fromPx, r as pxProfile } from "./units-eeef7aa2.js";
import { a as drawFolded, c as foldedTypeText, i as titleStrip, n as embedTextSize, o as foldedCells, r as framedSize, s as foldedSize, t as drawFramed } from "./framed-db4ef567.js";
import { d as checkUrl, l as checkImageUrl, r as layoutLabel, t as readLabel, u as checkLinkTarget } from "./markdown-warning-040546e1.js";
import { C as styleScope } from "./style-6f851805.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { a as cls, c as paletteSlots, d as textElement, i as clickCursor, l as placeTitle, p as titledViewBox, s as openSvgRoot, t as animateEdge, u as styleCache } from "./document-186fb429.js";
import { n as edgeLabel, r as textStyle } from "./graph-22b6df3f.js";
import { n as plainLine, r as SHAPE_GROUPS, t as nodePaint } from "./node-paint-f9645e67.js";
import { r as writeFragment } from "./writer-da0da626.js";
import { a as pointTrim, i as markerTrim, n as marker, t as arrowheads } from "./arrowheads-e91af84d.js";
import { A as queuePath, B as towardCentre, D as personSize, F as roundSpan, H as waveDip, L as roundedRectPolygon, M as queueRx, O as poly, P as roundInset, S as outlineInset$1, V as wave, _ as flat, a as capInset, b as grown, c as circleOutline, d as cylinderSize, f as drawCircle, g as fixed, h as ellipsePolygon, i as bulge, j as queueRim, k as polygonInset, m as drawRect, n as WAVE, r as box, s as centred, t as NONE, w as personFigure, x as lines, z as themePads } from "./kit-c3af29a6.js";
import { a as drawEdgeRoute, i as curveRouting, r as curveResolver } from "./route-d0ce65aa.js";
import { i as copyPlacement, r as withConfigPins, t as layoutNode } from "./pin-f6f7004f.js";
import { i as sideways, n as groupPadding, r as labelledEdge, t as graphSpacing } from "./graph-f78233c7.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { _ as stadium, a as doubleCircle, b as waveInset, c as hexagon, d as linedDocument, f as odd, g as rounded, h as rhombusPoints, i as diamond, l as leanLeft, m as rhombusInset, n as collapsedGroup, o as drawCylinder, p as rect, r as cylinder, s as framedRect, t as circle, u as leanRight, v as trapezoidBottom, y as trapezoidTop } from "./basic-8d984aad.js";
import { i as outlinePoints, r as outlineBox, t as cloudOutline } from "./outline-fd76a2d0.js";
import { t as groupTitlePositions } from "./group-title-position-93e64bdd.js";
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/curve.js
/** The curve a flowchart edge is drawn with when no edge, section or global key sets one. */
const FLOWCHART_CURVE = "rounded";
/**
* The curve the diagram's own config key sets, `undefined` when none does (D761). A
* `swimlane-beta` diagram's `swimlane.curve` wins whenever it is set, from any config source;
* only when it is unset does `flowchart.curve` apply. A flowchart drawn with `layout: swimlane`
* reads only `flowchart.curve`: "swimlane.curve is a diagram-specific configuration, not a
* layout-specific one." Config does not chain `curve` between the two sections (D761).
*/
function configCurve(model, config) {
	return (model.swimlane ? config.swimlane?.curve : void 0) ?? config.flowchart?.curve;
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/assets.js
const IMG = 80;
const ICON = 48;
const GAP = 6;
const FRAME_GAP = 8;
/** A rounded frame's corner radius (v12's `iconRounded`). */
const ROUNDED = 5;
const asset = (v, fallback) => v !== void 0 && v > 0 && v <= 4e3 ? v : fallback;
/**
* The square an icon's frame fills (#1150, D685): the glyph's square plus half of `pad`
* (`flowchart.padding`, so a quarter of it on each side) for `square` and `rounded`; for
* `circle`, the diameter, the glyph's diagonal plus half of `pad`. v12 added all of `pad`
* (`iconSquare`, `iconRounded`) and the diagonal plus 40. An icon without a frame, and an image,
* keep their asset's height.
*/
function frameSize(v, pad) {
	const size = asset(v.assetHeight, v.img ? IMG : ICON);
	if (!framed$1(v)) return size;
	return (v.form === "circle" ? size * Math.SQRT2 : size) + pad / 2;
}
const framed$1 = (v) => !v.img && (v.form === "circle" || v.form === "square" || v.form === "rounded");
/**
* The box of an image or icon node: the asset, or an icon's frame, with its label above or below
* it, 6 px apart, or 8 from a frame (v12's label padding). `pad` is `flowchart.padding`.
*/
function assetSize(v, tw, th, pad) {
	const aw = asset(v.assetWidth, v.img ? IMG : ICON);
	const ah = frameSize(v, pad);
	const gap = framed$1(v) ? FRAME_GAP : GAP;
	const top = v.pos === "t";
	return {
		w: Math.max(aw, framed$1(v) ? ah : 0, tw + 8),
		h: ah + (th > 0 ? th + gap : 0),
		dy: th > 0 ? (top ? -1 : 1) * (ah + gap) / 2 : 0
	};
}
function assetTop(view, size) {
	if (view.label.height === 0) return -size / 2;
	return view.vertex?.pos === "t" ? view.h / 2 - size : -view.h / 2;
}
function drawImage(w, view, url, securityLevel, warn) {
	const v = view.vertex;
	const href = checkImageUrl(url, {
		securityLevel,
		warn
	});
	const aw = asset(v.assetWidth, IMG);
	const ah = asset(v.assetHeight, IMG);
	if (!href) return;
	w.leaf("image", {
		href,
		x: -aw / 2,
		y: assetTop(view, ah),
		width: aw,
		height: ah,
		preserveAspectRatio: v.constraint === "on" ? "xMidYMid meet" : "none"
	});
}
/**
* The frame, when the icon has a form, then the glyph an extension has for it (D293, the context's
* `icon`), centred in the frame. With the glyph (D298) the frame is borderless (its stroke is its
* fill) and the glyph takes `paint`, which the extension applies (`GlyphOptions.paint`): its
* `color`, or under `useGradient` the gradient on its `currentColor` paints. Without one the frame
* keeps its outline, as before the icons plugin. The glyph is a square of `assetHeight`, and the
* frame leaves half of `pad` (`flowchart.padding`) around it ({@link frameSize}), while `assetSize`
* widens the box to `assetWidth`. Not drawn (no extension has glyphs, one gave `null`, or none
* has this one), it warns as {@link iconMissed}; a placeholder (`'pending'`, D299) draws the
* frame alone, quietly.
*/
function drawIcon(w, view, a, paint, ctx, pad) {
	const v = view.vertex;
	const size = asset(v.assetHeight, ICON);
	const box = frameSize(v, pad);
	const top = assetTop(view, box);
	const found = ctx.icon?.(v.icon, size, {
		paint,
		pending: true
	});
	if (found === null || found === void 0) iconMissed(ctx, found);
	const glyph = found === "pending" ? void 0 : found;
	const f = glyph ? {
		...a,
		stroke: a.fill
	} : a;
	if (v.form === "circle") w.outline("node", "circle", {
		cy: top + box / 2,
		r: box / 2,
		...f
	});
	else if (framed$1(v)) w.outline("node", "rect", {
		x: -box / 2,
		y: top,
		width: box,
		height: box,
		rx: v.form === "rounded" ? ROUNDED : void 0,
		...f
	});
	if (!glyph) return;
	w.open("g", { transform: translate(-size / 2, top + (box - size) / 2) });
	writeFragment(w, glyph);
	w.close();
}
/** The label's band, from the frame (`top` to `bottom`) to the far side of the box; none without a label. */
function labelBand(view, top, bottom) {
	if (view.label.height === 0) return void 0;
	return view.vertex?.pos === "t" ? [-view.h / 2, top] : [bottom, view.h / 2];
}
/**
* How far an edge end on a side of a framed icon's box (0 top, 1 right, 2 bottom, 3 left), `t`
* along the side from its middle, moves in to meet the frame: the outline is the frame and the
* label's band, the box's full width, as v12's icon outline polygon. An end beside the frame on
* the label's side reaches the label band; an icon without a frame keeps its box (0).
*/
function iconInset(view, side, t, pad) {
	const v = view.vertex;
	if (!framed$1(v)) return 0;
	const box = frameSize(v, pad);
	const r = box / 2;
	const cy = assetTop(view, box) + r;
	const half = view.h / 2;
	const band = labelBand(view, cy - r, cy + r);
	const chord = (d) => {
		if (Math.abs(d) > r) return void 0;
		return v.form === "circle" ? Math.sqrt(r * r - d * d) : r;
	};
	if (side & 1) {
		const c = chord(t - cy);
		const inBand = band !== void 0 && t >= band[0] && t <= band[1];
		return c === void 0 || inBand ? 0 : view.w / 2 - c;
	}
	const c = chord(t);
	const ys = [...c === void 0 ? [] : [cy - c, cy + c], ...band ?? []];
	if (ys.length === 0) return 0;
	return side === 0 ? Math.min(...ys) + half : half - Math.max(...ys);
}
/**
* When an icon shape's glyph is not drawn: no extension has glyphs, or none has this one
* (`undefined`), and flowchart says `ICON_NOT_RENDERED` itself; or one reported it unresolved
* (`null`) and says `ICON_NOT_RENDERED` (D291), naming it. Beside it, for one alpha, the
* deprecated alias `ICON_UNAVAILABLE` (D299), a fixed message as sequence's `SEQUENCE_MATH`. Both
* go through the render's deduplicating `warn`, so each comes once per render. A placeholder
* gives neither.
*/
function iconMissed(ctx, found) {
	const warn = ctx.inline?.warn ?? ((x) => ctx.warn(x));
	if (!ctx.icon) warn({
		code: "ICON_NOT_RENDERED",
		message: "Icons are not rendered without an icons extension: icon shapes draw their frame alone, or nothing without a form."
	});
	else if (found === void 0) warn({
		code: "ICON_NOT_RENDERED",
		message: "Icons not rendered: no icons extension has a glyph for an icon shape, which draws its frame alone, or nothing without a form."
	});
	warn({
		code: "ICON_UNAVAILABLE",
		message: "ICON_UNAVAILABLE is deprecated and goes in the next alpha: read ICON_NOT_RENDERED."
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/step.js
const STEP_DURATION_DEFAULT = 1;
const STEP_HIGHLIGHT_WIDTH = 4;
const STEP_HIGHLIGHT_OPACITY = .6;
const STEP_DOT_RADIUS = 4;
const STEP_BADGE_RADIUS = 9;
const STEP_BADGE_TEXT_PAD = 2.5;
const STEP_BADGE_PILL_PAD = 4;
const STEP_BADGE_GAP = 2;
const STEP_BADGE_OFFSETS = [
	14,
	24,
	34,
	44
];
const STEP_ARROWHEAD_LENGTH = 12;
const STEP_ARROWHEAD_HALF_WIDTH = 6;
const STEP_TANGENT_STEP = .01;
const STEP_BADGE_FRACTIONS = [
	.25,
	.35,
	.15,
	.65,
	.75,
	.5,
	.85,
	.1,
	.9
];
const RE_SEG = /[MLCQAZ][^MLCQAZ]*/g;
const RE_NUM = /-?\d+(?:\.\d+)?(?:e[-+]?\d+)?/g;
/** Highest positive safe-integer `step` across all raw model edges (preserving gaps), or 0. */
function stepCountOf(model) {
	let max = 0;
	for (const e of model.edges) if (typeof e.step === "number" && Number.isSafeInteger(e.step) && e.step > max) max = e.step;
	return max;
}
/** Configured seconds per step, falling back to 1 s when unset or non-positive. */
function stepDurationOf(value) {
	return typeof value === "number" && Number.isFinite(value) && value > 0 ? value : STEP_DURATION_DEFAULT;
}
function stepTiming(step, count, stepDuration) {
	const n = Math.max(count, step);
	const rawDur = n * stepDuration;
	const dur = Number.isFinite(rawDur) && rawDur > 0 ? rawDur : n;
	if (n === 1) return { dur };
	const t0 = (step - 1) / n;
	const t1 = step / n;
	if (step === 1) return {
		dur,
		motion: {
			keyPoints: [
				0,
				1,
				1
			],
			keyTimes: [
				0,
				t1,
				1
			]
		},
		opacity: {
			values: [1, 0],
			keyTimes: [0, t1]
		}
	};
	if (step === n) return {
		dur,
		motion: {
			keyPoints: [
				0,
				0,
				1
			],
			keyTimes: [
				0,
				t0,
				1
			]
		},
		opacity: {
			values: [0, 1],
			keyTimes: [0, t0]
		}
	};
	return {
		dur,
		motion: {
			keyPoints: [
				0,
				0,
				1,
				1
			],
			keyTimes: [
				0,
				t0,
				t1,
				1
			]
		},
		opacity: {
			values: [
				0,
				1,
				0
			],
			keyTimes: [
				0,
				t0,
				t1
			]
		}
	};
}
/** Translates `d` so it starts at `(0, 0)`, letting `<circle cx={x0} cy={y0}>` sit inside viewBox. */
function relativePath(w, d) {
	const raw = d.match(RE_SEG) ?? [];
	let x0 = 0;
	let y0 = 0;
	const p = w.path();
	for (let i = 0; i < raw.length; i++) {
		const seg = raw[i];
		const cmd = seg[0];
		const n = (seg.slice(1).match(RE_NUM) ?? []).map(Number);
		if (i === 0 && n.length >= 2) {
			x0 = n[0];
			y0 = n[1];
		}
		if (cmd === "M") p.moveTo(n[0] - x0, n[1] - y0);
		else if (cmd === "L") p.lineTo(n[0] - x0, n[1] - y0);
		else if (cmd === "C") p.curveTo(n[0] - x0, n[1] - y0, n[2] - x0, n[3] - y0, n[4] - x0, n[5] - y0);
		else if (cmd === "Q") p.quadTo(n[0] - x0, n[1] - y0, n[2] - x0, n[3] - y0);
		else if (cmd === "A") p.arcTo(n[0], n[1], n[2], n[3] !== 0, n[4] !== 0, n[5] - x0, n[6] - y0);
		else if (cmd === "Z") p.close();
	}
	return {
		x0,
		y0,
		path: p.done()
	};
}
function parseOpacity(value) {
	if (typeof value === "number") return Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : void 0;
	if (typeof value !== "string") return void 0;
	const s = value.trim();
	const n = s.endsWith("%") ? Number(s.slice(0, -1)) / 100 : Number(s);
	return Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : void 0;
}
/** Writes the highlight stroke and travelling dot for a step edge inside its `<g>`. */
function drawStepMarks(w, { step, count, stepDuration, d, color, scope, opacity, strokeOpacity }) {
	const rel = relativePath(w, d);
	const timing = stepTiming(step, count, stepDuration);
	const op = parseOpacity(opacity);
	const sop = parseOpacity(strokeOpacity);
	const groupOpacity = op === void 0 && sop === void 0 ? void 0 : (op ?? 1) * (sop ?? 1);
	if (groupOpacity !== void 0) w.open("g", { opacity: groupOpacity });
	const opAnim = timing.opacity ? {
		attributeName: "opacity",
		values: timing.opacity.values,
		keyTimes: timing.opacity.keyTimes,
		calcMode: "discrete",
		dur: timing.dur,
		repeatCount: "indefinite"
	} : void 0;
	const highlightAttrs = {
		class: "edge-step-highlight",
		"aria-hidden": "true",
		d,
		fill: "none",
		stroke: color,
		"stroke-width": STEP_HIGHLIGHT_WIDTH,
		"stroke-linecap": "round",
		"stroke-opacity": STEP_HIGHLIGHT_OPACITY,
		opacity: opAnim ? 0 : void 0,
		"pointer-events": "none",
		"data-step": step,
		"data-p": scope
	};
	if (opAnim) {
		w.open("path", highlightAttrs);
		w.leaf("animate", opAnim);
		w.close();
	} else w.leaf("path", highlightAttrs);
	w.open("circle", {
		class: "edge-step-dot",
		"aria-hidden": "true",
		cx: rel.x0,
		cy: rel.y0,
		r: STEP_DOT_RADIUS,
		fill: color,
		stroke: "none",
		opacity: opAnim ? 0 : void 0,
		"data-step": step,
		"data-p": scope
	});
	w.leaf("animateMotion", {
		path: rel.path,
		...timing.motion ? {
			...timing.motion,
			calcMode: "linear"
		} : {},
		dur: timing.dur,
		repeatCount: "indefinite"
	});
	if (opAnim) w.leaf("animate", opAnim);
	w.close();
	if (groupOpacity !== void 0) w.close();
}
function pointAlong(pts, fraction) {
	if (pts.length === 0) return void 0;
	if (pts.length === 1) return pts[0];
	const lens = [];
	let total = 0;
	for (let i = 1; i < pts.length; i++) {
		const len = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
		lens.push(len);
		total += len;
	}
	let rem = total * fraction;
	for (let i = 0; i < lens.length; i++) {
		const len = lens[i];
		if (rem <= len && len > 0) {
			const ratio = rem / len;
			const a = pts[i];
			const b = pts[i + 1];
			return {
				x: a.x + (b.x - a.x) * ratio,
				y: a.y + (b.y - a.y) * ratio
			};
		}
		rem -= len;
	}
	return pts[pts.length - 1];
}
function roomAround(point, halfWidth, obstacles) {
	let best = Number.POSITIVE_INFINITY;
	for (const o of obstacles) {
		const dx = Math.abs(point.x - o.x) - o.halfWidth - halfWidth;
		const dy = Math.abs(point.y - o.y) - o.halfHeight - STEP_BADGE_RADIUS;
		const dist = dx > 0 && dy > 0 ? Math.hypot(dx, dy) : Math.max(dx, dy);
		if (dist < best) best = dist;
	}
	return best;
}
function besidePath(pts, fraction, offset) {
	const pt = pointAlong(pts, fraction);
	const before = pointAlong(pts, Math.max(fraction - STEP_TANGENT_STEP, 0));
	const after = pointAlong(pts, Math.min(fraction + STEP_TANGENT_STEP, 1));
	if (!pt || !before || !after) return [];
	const len = Math.hypot(after.x - before.x, after.y - before.y);
	if (len === 0) return [];
	const nx = -(after.y - before.y) / len;
	const ny = (after.x - before.x) / len;
	return [{
		x: pt.x + nx * offset,
		y: pt.y + ny * offset
	}, {
		x: pt.x - nx * offset,
		y: pt.y - ny * offset
	}];
}
function chooseBadgePosition(pts, halfWidth, obstacles) {
	const candidates = [...STEP_BADGE_FRACTIONS.map((f) => pointAlong(pts, f)), ...STEP_BADGE_OFFSETS.flatMap((off) => STEP_BADGE_FRACTIONS.flatMap((f) => besidePath(pts, f, off)))];
	let best;
	let bestRoom = Number.NEGATIVE_INFINITY;
	for (const pt of candidates) {
		if (!pt || !Number.isFinite(pt.x) || !Number.isFinite(pt.y)) continue;
		const room = roomAround(pt, halfWidth, obstacles);
		if (room >= STEP_BADGE_GAP) return pt;
		if (room > bestRoom) {
			best = pt;
			bestRoom = room;
		}
	}
	return bestRoom >= 0 ? best : void 0;
}
function headObstacle(tipX, tipY, dirX, dirY) {
	const half = STEP_ARROWHEAD_LENGTH / 2;
	return {
		x: tipX - dirX * half,
		y: tipY - dirY * half,
		halfWidth: Math.abs(dirX) * half + Math.abs(dirY) * STEP_ARROWHEAD_HALF_WIDTH,
		halfHeight: Math.abs(dirY) * half + Math.abs(dirX) * STEP_ARROWHEAD_HALF_WIDTH
	};
}
function collectObstacles(layout, flow, routes, labelPatch) {
	const out = [];
	for (const view of flow.nodes) {
		const box = layout.nodes.get(view.id);
		if (box) out.push({
			x: box.x,
			y: box.y,
			halfWidth: box.width / 2,
			halfHeight: box.height / 2
		});
	}
	for (const e of flow.edges) {
		const at = layout.edges.get(e.id)?.label;
		if (at && e.label.width > 0) out.push({
			x: at.x,
			y: at.y,
			halfWidth: (e.label.width + labelPatch.x) / 2,
			halfHeight: (e.label.height + labelPatch.y) / 2
		});
		const p = routes.get(e.id)?.path;
		if (!p) continue;
		if (e.start !== "none") out.push(headObstacle(p.sx, p.sy, p.sdx, p.sdy));
		if (e.end !== "none") out.push(headObstacle(p.ex, p.ey, p.edx, p.edy));
	}
	return out;
}
/** Pre-layout measurement of a step badge's half-width so rendering never measures text (R-ARCH-3). */
function measureStepBadgeHalfWidth(step, font, measurer) {
	if (!font || typeof step !== "number" || !Number.isSafeInteger(step) || step <= 0) return void 0;
	const textWidth = measurer.width(String(step), font, 0);
	return textWidth + 2 * STEP_BADGE_TEXT_PAD <= 18 ? STEP_BADGE_RADIUS : Math.ceil(textWidth / 2 + STEP_BADGE_PILL_PAD);
}
/** Computes badge positions and colours for every drawn step edge when `stepNumbers` is enabled. */
function placeStepBadges(layout, flow, routes, defaultLine, theme, labelPatch) {
	const obstacles = collectObstacles(layout, flow, routes, labelPatch);
	const badges = [];
	for (const e of flow.edges) {
		const step = e.edge.step;
		if (step === void 0 || step <= 0) continue;
		const geom = routes.get(e.id);
		if (!geom) continue;
		const halfWidth = e.stepBadgeHalfWidth ?? STEP_BADGE_RADIUS;
		const pos = chooseBadgePosition(geom.points, halfWidth, obstacles);
		if (!pos) continue;
		const ownStroke = e.style.shape.stroke;
		const fill = ownStroke ?? defaultLine;
		const textColor = ownStroke === void 0 ? theme.color("background") : theme.ink(String(ownStroke)) ?? theme.color("nodeTextColor");
		badges.push({
			step,
			x: pos.x,
			y: pos.y,
			halfWidth,
			fill,
			textColor
		});
		obstacles.push({
			x: pos.x,
			y: pos.y,
			halfWidth,
			halfHeight: STEP_BADGE_RADIUS
		});
	}
	return badges;
}
/** Expands `viewBox` if any badge extends past its bounds. */
function expandViewBoxForBadges(viewBox, badges) {
	if (badges.length === 0) return viewBox;
	const up = (n) => Math.max(1, Math.ceil(n));
	const [vx, vy, vw, vh] = "width" in viewBox ? [
		viewBox.x ?? 0,
		viewBox.y ?? 0,
		up(viewBox.width),
		up(viewBox.height)
	] : viewBox;
	let x0 = vx;
	let y0 = vy;
	let x1 = x0 + vw;
	let y1 = y0 + vh;
	for (const b of badges) {
		if (b.x - b.halfWidth < x0) x0 = Math.floor(b.x - b.halfWidth);
		if (b.y - STEP_BADGE_RADIUS < y0) y0 = Math.floor(b.y - STEP_BADGE_RADIUS);
		if (b.x + b.halfWidth > x1) x1 = Math.ceil(b.x + b.halfWidth);
		if (b.y + STEP_BADGE_RADIUS > y1) y1 = Math.ceil(b.y + STEP_BADGE_RADIUS);
	}
	return [
		x0,
		y0,
		Math.max(1, x1 - x0),
		Math.max(1, y1 - y0)
	];
}
/** Writes the top-level `<g class="edge-step-badges">` layer above nodes. */
function drawStepBadges(w, badges) {
	if (badges.length === 0) return;
	w.open("g", { class: "edge-step-badges" });
	for (const b of badges) {
		w.open("g", {
			class: "edge-step-badge",
			transform: translate(b.x, b.y),
			"pointer-events": "none",
			"data-step": b.step
		});
		if (b.halfWidth <= STEP_BADGE_RADIUS) w.leaf("circle", {
			r: STEP_BADGE_RADIUS,
			fill: b.fill
		});
		else w.leaf("rect", {
			x: -b.halfWidth,
			y: -9,
			width: b.halfWidth * 2,
			height: 18,
			rx: STEP_BADGE_RADIUS,
			fill: b.fill
		});
		w.open("text", {
			"text-anchor": "middle",
			"dominant-baseline": "central",
			"font-size": 11,
			fill: b.textColor
		});
		w.text(String(b.step));
		w.close();
		w.close();
	}
	w.close();
}
/** Helper to check whether an edge view should draw step marks. */
function hasEdgeStep(e) {
	const s = e.edge.step;
	return typeof s === "number" && Number.isSafeInteger(s) && s > 0;
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/config-length.js
/**
* `flowchart` config lengths, read as the M4 ports read them (mindmap, timeline, gitGraph): a number,
* or a whole numeric string as its number (`"20"`, `" 2.5 "`, as v12 took them), from 0 up to
* 10000. Anything else that is set (`"20px"`, `-5`, `true`) reads as the schema default, as if
* unset in a render (whose resolved config carries the defaults), with one `FLOWCHART_CONFIG_IGNORED` warning per
* key, however often the key is read. The config resolver checks no value types, so a directive
* can set any of these.
*
* A deliberate copy of `configLengths` in `@mermaid-js/shared/config/readers` (#821): importing
* that chunk adds about 420 B gz to a flowchart page's loaded size (R-PERF-1), more than the
* copy weighs here. Keep the two in step.
*/
/** A config length the layout can't honour (pitfall 22): it draws with the default instead. */
const FLOWCHART_CONFIG_IGNORED = "FLOWCHART_CONFIG_IGNORED";
/** A whole decimal number, spaces around it allowed: `"20"`, `" 20 "`, `"2.5"`; not `"20px"`. */
const NUMERIC = /^\s*[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?\s*$/i;
/** Lengths at or above this are not taken: the cap the builder always had. */
const MAX = 1e4;
/**
* Reads lengths from the `flowchart` section, warning once for each key that is no length. `defaults`
* is the section's generated defaults.
*/
function configLengths(section, defaults, warn) {
	const read = /* @__PURE__ */ new Map();
	return (key) => {
		if (read.has(key)) return read.get(key);
		const value = section[key];
		const n = typeof value === "string" && NUMERIC.test(value) ? Number(value) : value;
		const taken = typeof n === "number" && n >= 0 && n < MAX ? n : void 0;
		const fallback = defaults[key];
		const px = taken ?? (value !== void 0 && typeof fallback === "number" ? fallback : void 0);
		read.set(key, px);
		if (taken === void 0 && value !== void 0) {
			const path = `flowchart.${key}`;
			warn?.({
				code: FLOWCHART_CONFIG_IGNORED,
				message: `Ignored ${path}: it is not a number from 0 up to 10000; using ${px ?? "the default"}`,
				path
			});
		}
		return px;
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/nesting.js
const DIRS = {
	TB: "TB",
	TD: "TB",
	BT: "BT",
	LR: "LR",
	RL: "RL"
};
const dirOf = (d) => d ? DIRS[d.toUpperCase()] : void 0;
function nesting(model, rootDir) {
	const subgraphs = /* @__PURE__ */ new Map();
	for (const sg of model.subgraphs) subgraphs.set(sg.id, sg);
	const sgParent = buildSgParent(model, subgraphs);
	const isCollapsed = (id) => subgraphs.get(id)?.metadata?.view === "collapsed";
	const ctx = {
		subgraphs,
		sgParent,
		isCollapsed
	};
	const collapsedInto = collapsed(model, ctx);
	const parentOf = buildParentOf(model, collapsedInto, ctx);
	const own = (p) => dirOf(subgraphs.get(p)?.dir);
	return {
		subgraphs,
		sgParent,
		collapsedInto,
		parentOf,
		isCollapsed,
		depthOf: upward(parentOf, 0, (_p, above) => above + 1),
		flowDir: upward(parentOf, rootDir, (p, above) => own(p) ?? above),
		order: paletteOrder(model, sgParent)
	};
}
/** Subgraph-to-parent map, walked last-closed to first and skipping memberships that close a loop (D872). */
function buildSgParent(model, subgraphs) {
	const sgParent = /* @__PURE__ */ new Map();
	for (let i = model.subgraphs.length - 1; i >= 0; i--) {
		const sg = model.subgraphs[i];
		for (const id of sg.nodes) if (subgraphs.has(id) && !wouldCreateCycle(id, sg.id, sgParent)) sgParent.set(id, sg.id);
	}
	return sgParent;
}
/**
* Drawn parent for every cluster and vertex: subgraphs keep their `sgParent` (guaranteed acyclic
* and consistent with `collapsedInto`), and non-subgraph vertices take the first visible expanded
* subgraph that lists them.
*/
function buildParentOf(model, collapsedInto, ctx) {
	const parentOf = new Map(ctx.sgParent);
	for (let i = model.subgraphs.length - 1; i >= 0; i--) {
		const sg = model.subgraphs[i];
		if (collapsedInto.has(sg.id) || ctx.isCollapsed(sg.id)) continue;
		for (const id of sg.nodes) if (!ctx.subgraphs.has(id)) parentOf.set(id, sg.id);
	}
	return parentOf;
}
/** True when `parent` is `child` itself or sits inside it, so `child -> parent` would close a loop. */
function wouldCreateCycle(child, parent, parents) {
	for (let cur = parent; cur !== void 0; cur = parents.get(cur)) if (cur === child) return true;
	return false;
}
/** Outermost collapsed subgraph at or above `id` in `sgParent`, or `undefined` if none. */
function outerCollapsed(id, ctx) {
	let outer = ctx.isCollapsed(id) ? id : void 0;
	for (let p = ctx.sgParent.get(id); p !== void 0; p = ctx.sgParent.get(p)) if (ctx.isCollapsed(p)) outer = p;
	return outer;
}
/** Maps every member owned by `sg` (other than `outer`) to its collapsed stand-in `outer`. */
function hideMembers(sg, outer, ctx, into) {
	for (const id of sg.nodes) {
		if (id === outer) continue;
		if (ctx.subgraphs.has(id) && ctx.sgParent.get(id) !== sg.id) continue;
		into.set(id, outer);
	}
}
/** Collapsed subgraphs (`id@{ view: collapsed }`) stand in for everything inside them. */
function collapsed(model, ctx) {
	const into = /* @__PURE__ */ new Map();
	for (const sg of model.subgraphs) {
		const outer = outerCollapsed(sg.id, ctx);
		if (outer === void 0) continue;
		if (sg.id !== outer) into.set(sg.id, outer);
		hideMembers(sg, outer, ctx, into);
	}
	return into;
}
/**
* Palette order follows the source. `model.subgraphs` is in closing order (a nested subgraph
* lands before its parent), so walk the nesting forest pre-order like v12.
*/
function paletteOrder(model, sgParent) {
	const order = /* @__PURE__ */ new Map();
	const childrenOf = /* @__PURE__ */ new Map();
	for (const sg of model.subgraphs) {
		const p = sgParent.get(sg.id);
		if (p === void 0) continue;
		const list = childrenOf.get(p);
		if (list) list.push(sg.id);
		else childrenOf.set(p, [sg.id]);
	}
	const walk = (id) => {
		if (order.has(id)) return;
		order.set(id, order.size);
		for (const c of childrenOf.get(id) ?? []) walk(c);
	};
	for (const sg of model.subgraphs) if (!sgParent.has(sg.id)) walk(sg.id);
	return order;
}
/**
* `f(id)` = `base` at a root, else `step(parent, f(parent))`, memoised and without recursion.
* Only for `parents` with no cycle. `T` excludes `undefined`, so no memoised value is one and
* `memo.get` giving `undefined` is a miss. (Were one `undefined`, it would only be worked out
* again, to the same value: the walk ends at a root, as `parents` has no cycle.)
*/
function upward(parents, base, step) {
	if (parents.size === 0) return () => base;
	const memo = /* @__PURE__ */ new Map();
	return (id) => {
		const chain = [];
		let x = id;
		let value = memo.get(x);
		while (value === void 0) {
			const p = parents.get(x);
			if (p === void 0) {
				value = base;
				memo.set(x, value);
				break;
			}
			chain.push(x);
			x = p;
			value = memo.get(x);
		}
		let v = value;
		for (let i = chain.length - 1; i >= 0; i--) {
			const c = chain[i];
			v = step(parents.get(c), v);
			memo.set(c, v);
		}
		return v;
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/generated/config-defaults.js
/** Defaults of the `flowchart` config section. */
const flowchartConfigDefaults = {
	"useMaxWidth": true,
	"theme": "default",
	"titleTopMargin": 25,
	"subGraphTitleMargin": {
		"top": 0,
		"bottom": 0
	},
	"diagramPadding": 8,
	"nodeSpacing": 50,
	"rankSpacing": 50,
	"padding": 15,
	"wrappingWidth": 120,
	"minNodeWidth": 120,
	"stepDuration": 1,
	"stepNumbers": false,
	"inheritDir": false
};
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/embed.js
/** The rendered block for `id`, or `null` when there is none. */
function embedSlot(ctx, id) {
	return ctx.embed?.(id) ?? null;
}
/** The box of a block: the inner diagram (none: a stand-in), the padding and the title strip. */
function embedSize(slot, tw, th) {
	const { width: w, height: h } = framedSize(slot ?? null, {
		width: tw,
		height: th
	});
	return {
		w,
		h,
		dy: th > 0 ? -h / 2 + titleStrip(th) / 2 : 0
	};
}
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/shapes/extended.js
function brace(w, x, H, dir, line) {
	const y = H / 2;
	const k = 6 * dir;
	const d = w.path().moveTo(x, -y).quadTo(x + k, -y, x + k, -y + 6).lineTo(x + k, -6).quadTo(x + k, 0, x + 2 * k, 0).quadTo(x + k, 0, x + k, 6).lineTo(x + k, y - 6).quadTo(x + k, y, x, y).done();
	w.outline("node", "path", {
		d,
		...line,
		fill: "none"
	});
}
/**
* v12's triangle (#395): as wide as it is tall, `h = label width + padding + label height`, the
* label at the base (at the top when flipped) with half the padding below it (D603 leaves it as
* v12 had it).
*/
function triSize(tw, th, flip, pad) {
	const h = tw + pad + th;
	const dy = h / 2 - th / 2 - pad / 2;
	return {
		w: h,
		h,
		dy: flip ? -dy : dy
	};
}
/**
* How far a triangle's outline is inside its box: on the slanted sides (1 right, 3 left) by how
* far along them `t` is, from the apex end, and on the apex's own side by how far `t` is across
* (the apex is at the top, or the bottom when `flip`). The base side is on the box.
*/
function triInset(flip) {
	return (W, H, side, t) => {
		if (side & 1) {
			const fromApex = Math.min(H, Math.max(0, flip ? H / 2 + t : H / 2 - t));
			return W / 2 * (fromApex / H);
		}
		return side === (flip ? 2 : 0) ? Math.min(H, 2 * H * Math.abs(t) / W) : 0;
	};
}
/** Each layer of a stacked rectangle is offset this far from the one behind it (D603, v12's). */
const STACK_RECT = 5;
/** Each layer of a stacked document (v12's `multiWaveEdgedRectangle`, D603). */
const STACK_DOC = 10;
/** A sizer whose label also sits `s` left: on the front layer of a stack, as in v12. */
const leftOf = (size, s) => (tw, th, p) => ({
	...size(tw, th, p),
	dx: -s
});
/**
* Three layers, back to front, each `s` further left and down: layer `i` covers x from
* `-W/2 + (2-i)s` to `W/2 - i s` and y from `-H/2 + i s` to `H/2 - (2-i)s - drop` (`drop`: how
* far a document's wave line is above its layer's box bottom). How far the union is inside the
* box on `side` at `t`: the layer under `t`, or the nearest, from the back for the top and right
* and from the front for the bottom and left.
*/
function stackInset(s, drop) {
	return (W, H, side, t) => {
		const sideways = (side & 1) === 1;
		const half = (sideways ? H : W) / 2;
		const at = Math.min(half, Math.max(-half, t));
		const lo = (i) => sideways ? -H / 2 + i * s : -W / 2 + (2 - i) * s;
		const hi = (i) => sideways ? H / 2 - (2 - i) * s - drop : W / 2 - i * s;
		const back = side === 0 || side === 1;
		let best = back ? 0 : 2;
		let gap = 1e400;
		for (let k = 0; k < 3; k++) {
			const i = back ? k : 2 - k;
			const g = Math.max(lo(i) - at, at - hi(i), 0);
			if (g < gap) {
				gap = g;
				best = i;
			}
		}
		return back ? best * s : (2 - best) * s;
	};
}
/**
* How far the bottom of a stack of documents is inside the box at `t`: the lowest of the layers'
* waves there. A wave is two quadratic curves, which dip `WAVE.control / 2` below the line on the
* left half and rise as far on the right, so the bottom is no flat 10 inside the box but
* `24 u (1 - u)` off it, `u` the distance from the layer's middle in half widths.
*/
function stackedDocumentBottom(s) {
	return (W, H, _side, t) => {
		const half = (W - 2 * s) / 2;
		const at = Math.min(W / 2, Math.max(-W / 2, t));
		let lowest = -1e400;
		for (let i = 0; i < 3; i++) {
			const x = at - (1 - i) * s;
			if (Math.abs(x) > half) continue;
			lowest = Math.max(lowest, H / 2 - WAVE.depth - (2 - i) * s + waveDip(x, half));
		}
		return H / 2 - lowest;
	};
}
/** v12 `lin-cyl`: a cylinder with a second rim. */
const linedCylinder = {
	inset: capInset,
	span: (W, H, s) => s ? H - 24 - 20 : W * .6,
	size: (tw, th, p) => cylinderSize(tw, th, p.cylinder, 8),
	draw: (w, W, H, a, line) => drawCylinder(w, {
		W,
		H,
		extra: 8
	}, a, line)
};
const ellipse = {
	inset: roundInset,
	span: roundSpan,
	size: (tw, th, p) => ({
		w: tw * 1.3 + 2 * p.node.x,
		h: th * 1.2 + 2 * p.node.y,
		dy: 0
	}),
	draw: (w, W, H, a) => w.outline("node", "ellipse", {
		rx: W / 2,
		ry: H / 2,
		...a
	})
};
const text = {
	bare: true,
	span: flat,
	size: (tw, th) => ({
		w: tw + 8,
		h: th + 8,
		dy: 0
	}),
	draw: (w, W, H) => centred(w, W, H, NONE)
};
const smallCircle = {
	noLabel: true,
	symbol: true,
	outline: circleOutline,
	inset: roundInset,
	span: roundSpan,
	size: /* @__PURE__ */ fixed(14, 14),
	draw: (w, W, _H, a) => drawCircle(w, W / 2, a)
};
const filledCircle = {
	noLabel: true,
	symbol: true,
	outline: circleOutline,
	plain: true,
	solid: true,
	inset: roundInset,
	span: roundSpan,
	size: /* @__PURE__ */ fixed(14, 14),
	draw: (w, W, _H, a, line) => drawCircle(w, W / 2, {
		stroke: a.stroke,
		"stroke-width": line["stroke-width"],
		fill: line.stroke,
		filter: a.filter
	})
};
const framedCircle = {
	noLabel: true,
	symbol: true,
	outline: circleOutline,
	plain: true,
	solid: true,
	inset: roundInset,
	span: roundSpan,
	size: /* @__PURE__ */ fixed(18, 18),
	draw: (w, W, _H, a, line) => {
		drawCircle(w, W / 2, a);
		drawCircle(w, W / 2 - 4, {
			...line,
			fill: line.stroke
		}, "part");
	}
};
/** A small shape's span: 4 kept clear at each end, so edges on a short side still separate. */
const narrow = (W, H, s) => (s ? H : W) - 8;
const fork = {
	noLabel: true,
	symbol: true,
	outline: (W, H) => [[
		-W / 2,
		-H / 2,
		W / 2,
		-H / 2,
		W / 2,
		H / 2,
		-W / 2,
		H / 2
	]],
	plain: true,
	solid: true,
	span: narrow,
	size: /* @__PURE__ */ fixed(70, 10),
	draw: (w, W, H, a, line) => centred(w, W, H, {
		...line,
		stroke: a.stroke,
		fill: line.stroke,
		filter: a.filter
	}, 2)
};
const hourglassPoints = (W, H) => [
	-W / 2,
	-H / 2,
	W / 2,
	-H / 2,
	-W / 2,
	H / 2,
	W / 2,
	H / 2
];
const hourglass = {
	noLabel: true,
	symbol: true,
	points: hourglassPoints,
	inset: /* @__PURE__ */ polygonInset(hourglassPoints),
	span: narrow,
	size: /* @__PURE__ */ fixed(32, 40),
	draw: (w, W, H, a) => poly(w, hourglassPoints(W, H), a)
};
const boltPoints = (W, H) => [
	W * .15,
	-H / 2,
	-W / 2,
	H * .08,
	-W * .05,
	H * .08,
	-W * .15,
	H / 2,
	W / 2,
	-H * .08,
	W * .05,
	-H * .08
];
const bolt = {
	noLabel: true,
	symbol: true,
	points: boltPoints,
	size: /* @__PURE__ */ fixed(36, 56),
	inset: /* @__PURE__ */ polygonInset(boltPoints),
	span: roundSpan,
	draw: (w, W, H, a) => poly(w, boltPoints(W, H), a)
};
const crossedCircle = {
	noLabel: true,
	symbol: true,
	outline: circleOutline,
	inset: roundInset,
	span: roundSpan,
	size: /* @__PURE__ */ fixed(44, 44),
	draw: (w, W, _H, a, line) => {
		const k = W / 2 * Math.SQRT1_2;
		drawCircle(w, W / 2, a);
		lines(w, [
			-k,
			-k,
			k,
			k,
			k,
			-k,
			-k,
			k
		], line);
	}
};
/** v12's `choice` (state diagrams): a small diamond without a label. */
const choice = {
	noLabel: true,
	symbol: true,
	inset: rhombusInset,
	span: roundSpan,
	size: /* @__PURE__ */ fixed(28, 28),
	points: rhombusPoints,
	draw: (w, W, H, a) => poly(w, rhombusPoints(W, H), a)
};
/** v12's `anchor`: a point edges can meet, drawn as nothing. */
const anchor = {
	noLabel: true,
	symbol: true,
	bare: true,
	size: /* @__PURE__ */ fixed(2, 2),
	draw: () => void 0
};
const notchedRect = {
	size: box,
	span: flat,
	draw: (w, W, H, a) => {
		const x = W / 2;
		const y = H / 2;
		poly(w, [
			-x + 10,
			-y,
			x,
			-y,
			x,
			y,
			-x,
			y,
			-x,
			-y + 10
		], a);
	}
};
const notchedPentagon = {
	span: flat,
	size: box,
	draw: (w, W, H, a) => {
		const x = W / 2;
		const y = H / 2;
		poly(w, [
			-x + 10,
			-y,
			x - 10,
			-y,
			x,
			-y + 10,
			x,
			y,
			-x,
			y,
			-x,
			-y + 10
		], a);
	}
};
const linedRect = {
	plain: true,
	span: flat,
	size: /* @__PURE__ */ grown(8, 0),
	draw: (w, W, H, a, line) => {
		centred(w, W, H, a);
		lines(w, [
			-W / 2 + 8,
			-H / 2,
			-W / 2 + 8,
			H / 2
		], line);
	}
};
const dividedRect = {
	plain: true,
	span: flat,
	size: /* @__PURE__ */ grown(0, 8, 4),
	draw: (w, W, H, a, line) => {
		centred(w, W, H, a);
		lines(w, [
			-W / 2,
			-H / 2 + 8,
			W / 2,
			-H / 2 + 8
		], line);
	}
};
const windowPane = {
	span: flat,
	size: /* @__PURE__ */ grown(8, 8, 4),
	draw: (w, W, H, a, line) => {
		centred(w, W, H, a);
		lines(w, [
			-W / 2 + 8,
			-H / 2,
			-W / 2 + 8,
			H / 2,
			-W / 2,
			-H / 2 + 8,
			W / 2,
			-H / 2 + 8
		], line);
	}
};
const taggedRect = {
	size: box,
	span: flat,
	draw: (w, W, H, a, line) => {
		centred(w, W, H, a);
		lines(w, [
			W / 2 - 12,
			H / 2,
			W / 2,
			H / 2 - 12
		], line);
	}
};
const stackedRect = {
	inset: /* @__PURE__ */ stackInset(STACK_RECT, 0),
	span: (W, H, s) => (s ? H : W) - 24 - 10,
	size: /* @__PURE__ */ leftOf(grown(10, 10, STACK_RECT), STACK_RECT),
	draw: (w, W, H, a) => {
		const s = STACK_RECT;
		for (let i = 0; i < 3; i++) drawRect(w, {
			x: -W / 2 + (2 - i) * s,
			y: -H / 2 + i * s,
			width: W - 10,
			height: H - 10,
			rx: void 0
		}, a);
	}
};
const triangle = {
	inset: /* @__PURE__ */ triInset(false),
	span: flat,
	size: (tw, th, p) => triSize(tw, th, false, p.pad),
	draw: (w, W, H, a) => poly(w, [
		0,
		-H / 2,
		W / 2,
		H / 2,
		-W / 2,
		H / 2
	], a)
};
const flippedTriangle = {
	inset: /* @__PURE__ */ triInset(true),
	span: flat,
	size: (tw, th, p) => triSize(tw, th, true, p.pad),
	draw: (w, W, H, a) => poly(w, [
		-W / 2,
		-H / 2,
		W / 2,
		-H / 2,
		0,
		H / 2
	], a)
};
const slopedRect = {
	inset: (W, _H, side, t) => side ? 0 : 5 - 10 * Math.max(-W / 2, Math.min(W / 2, t)) / W,
	span: flat,
	size: /* @__PURE__ */ grown(0, 10, 5),
	draw: (w, W, H, a) => poly(w, [
		-W / 2,
		-H / 2 + 10,
		W / 2,
		-H / 2,
		W / 2,
		H / 2,
		-W / 2,
		H / 2
	], a)
};
const delay = {
	inset: (W, H, side, t) => {
		const r = H / 2;
		if (side === 3) return 0;
		return side === 1 ? bulge(t, r, r) : bulge(Math.max(0, t - W / 2 + r), r, r);
	},
	span: flat,
	size: /* @__PURE__ */ grown(0, 0, 0, .25),
	draw: (w, W, H, a) => {
		const r = H / 2;
		const d = w.path().moveTo(-W / 2, -r).lineTo(W / 2 - r, -r).arcTo(r, r, 0, false, true, W / 2 - r, r).lineTo(-W / 2, r).close().done();
		w.outline("node", "path", {
			d,
			...a
		});
	}
};
/** v12 `h-cyl`: a cylinder on its side. */
const horizontalCylinder = {
	inset: (W, H, side, t) => {
		const rx = queueRx(H);
		return side & 1 ? bulge(t, H / 2, rx) : bulge(Math.max(0, Math.abs(t) - W / 2 + rx), rx, H / 2);
	},
	span: (W, H, s) => s ? H * .6 : W - 24,
	size: (tw, th, p) => {
		const h = th + 2 * p.node.y;
		return {
			w: tw + 2 * p.node.x + 2 * queueRx(h),
			h,
			dy: 0
		};
	},
	draw: (w, W, H, a, line) => {
		const ry = H / 2;
		const rx = queueRx(H);
		const barrel = {
			left: -W / 2 + rx,
			right: W / 2 - rx,
			top: -ry,
			bottom: ry,
			rx,
			ry
		};
		w.outline("node", "path", {
			d: queuePath(w, barrel),
			...a
		});
		w.outline("divider", "path", {
			d: queueRim(w, barrel),
			...line,
			fill: "none"
		});
	}
};
const curvedTrapezoid = {
	inset: (W, H, side, t) => {
		const k = H * .3;
		const x = W / 2;
		const y = H / 2;
		if (side & 1) return side === 1 ? bulge(t, y, k) : k * Math.min(1, Math.abs(t) / y);
		return t < k - x ? Math.min(y, y * (k - x - t) / k) : bulge(Math.max(0, t - x + k), k, y);
	},
	span: flat,
	size: /* @__PURE__ */ grown(0, 0, 0, .6),
	draw: (w, W, H, a) => {
		const x = W / 2;
		const y = H / 2;
		const k = H * .3;
		const d = w.path().moveTo(-x + k, -y).lineTo(x - k, -y).arcTo(k, y, 0, false, true, x - k, y).lineTo(-x + k, y).lineTo(-x, 0).close().done();
		w.outline("node", "path", {
			d,
			...a
		});
	}
};
const bowRect = {
	size: /* @__PURE__ */ grown(0, 0, 0, .4),
	inset: (W, H, side, t) => {
		const k = H * .2;
		if (side & 1) return side === 1 ? k - bulge(t, H / 2, k) : bulge(t, H / 2, k);
		return bulge(Math.min(0, t + W / 2 - k), k, H / 2);
	},
	span: flat,
	draw: (w, W, H, a) => {
		const x = W / 2;
		const y = H / 2;
		const k = H * .2;
		const d = w.path().moveTo(-x + k, -y).lineTo(x, -y).arcTo(k, y, 0, false, false, x, y).lineTo(-x + k, y).arcTo(k, y, 0, false, true, -x + k, -y).close().done();
		w.outline("node", "path", {
			d,
			...a
		});
	}
};
/** v12 `doc`: a box whose bottom is a wave. */
const doc = {
	inset: waveInset,
	span: flat,
	size: /* @__PURE__ */ grown(0, 10, -5),
	draw: (w, W, H, a) => wave(w, W, H, a)
};
const taggedDocument = {
	inset: waveInset,
	span: flat,
	size: /* @__PURE__ */ grown(0, 10, -5),
	draw: (w, W, H, a, line) => {
		wave(w, W, H, a);
		lines(w, [
			W / 2 - 12,
			H / 2 - 14,
			W / 2,
			H / 2 - 26
		], line);
	}
};
const sidesOfDocuments = /* @__PURE__ */ stackInset(STACK_DOC, WAVE.depth);
const bottomOfDocuments = /* @__PURE__ */ stackedDocumentBottom(STACK_DOC);
const stackedDocument = {
	span: (W, H, s) => (s ? H : W) - 24 - 20,
	inset: (W, H, side, t, p) => side === 2 ? bottomOfDocuments(W, H, side, t, p) : sidesOfDocuments(W, H, side, t, p),
	size: /* @__PURE__ */ leftOf(grown(20, 20 + WAVE.depth, STACK_DOC - WAVE.depth / 2), STACK_DOC),
	draw: (w, W, H, a) => {
		const s = STACK_DOC;
		for (let i = 0; i < 3; i++) {
			w.open("g", { transform: translate((1 - i) * s, (i - 1) * s) });
			wave(w, W - 20, H - 20, a);
			w.close();
		}
	}
};
const flag = {
	inset: (W, _H, side, t) => {
		const u = Math.min(1, 2 * Math.abs(t) / W);
		return side & 1 ? 0 : 8 + 20 * u * (1 - u) * (side === 0 === t < 0 ? -1 : 1);
	},
	span: flat,
	size: /* @__PURE__ */ grown(0, 16),
	draw: (w, W, H, a) => {
		const x = W / 2;
		const y = H / 2 - 8;
		const q = W / 4;
		const d = w.path().moveTo(-x, -y).quadTo(-x + q, -y - 10, 0, -y).quadTo(x - q, -y + 10, x, -y).lineTo(x, y).quadTo(x - q, y + 10, 0, y).quadTo(-x + q, y - 10, -x, y).close().done();
		w.outline("node", "path", {
			d,
			...a
		});
	}
};
const braceLeft = {
	bare: true,
	span: flat,
	size: /* @__PURE__ */ grown(12, 0),
	draw: (w, W, H, _a, line) => {
		centred(w, W, H, NONE);
		brace(w, -W / 2 + 12, H, -1, line);
	}
};
const braceRight = {
	bare: true,
	span: flat,
	size: /* @__PURE__ */ grown(12, 0),
	draw: (w, W, H, _a, line) => {
		centred(w, W, H, NONE);
		brace(w, W / 2 - 12, H, 1, line);
	}
};
const braces = {
	bare: true,
	span: flat,
	size: /* @__PURE__ */ grown(24, 0),
	draw: (w, W, H, _a, line) => {
		centred(w, W, H, NONE);
		brace(w, -W / 2 + 12, H, -1, line);
		brace(w, W / 2 - 12, H, 1, line);
	}
};
const datastore = {
	size: box,
	span: flat,
	draw: (w, W, H, a, line) => {
		centred(w, W, H, {
			...a,
			stroke: "none"
		});
		lines(w, [
			-W / 2,
			-H / 2,
			W / 2,
			-H / 2,
			-W / 2,
			H / 2,
			W / 2,
			H / 2
		], line);
	}
};
const folderPoints = (W, H) => {
	const x = W / 2;
	const y = H / 2;
	const tab = Math.min(W * .4, 48);
	return [
		-x,
		-y,
		-x + tab,
		-y,
		-x + tab + 8,
		-y + 8,
		x,
		-y + 8,
		x,
		y,
		-x,
		y
	];
};
const folder = {
	inset: /* @__PURE__ */ polygonInset(folderPoints),
	span: flat,
	size: (tw, th, p) => ({
		w: Math.max(tw + 2 * p.node.x, 64),
		h: th + 2 * p.node.y + 8,
		dy: 4
	}),
	draw: (w, W, H, a) => poly(w, folderPoints(W, H), a)
};
const bucket = {
	size: /* @__PURE__ */ grown(20, 10, 3),
	inset: (W, H, side, t) => {
		if (side & 1) return Math.min(1, Math.max(0, (t + H / 2 - 5) / (H - 10))) * H / 6;
		return bulge(t, side ? W / 2 - H / 6 : W / 2, 5);
	},
	span: (W, H, s) => (s ? H : W - H / 3) - 24,
	draw: (w, W, H, a, line) => {
		const x = W / 2;
		const y = H / 2;
		const t = H / 6;
		const d = w.path().moveTo(-x, -y + 5).arcTo(x, 5, 0, false, true, x, -y + 5).lineTo(x - t, y - 5).arcTo(x - t, 5, 0, false, true, -x + t, y - 5).close().done();
		w.outline("node", "path", {
			d,
			...a
		});
		const e = w.path().moveTo(-x, -y + 5).arcTo(x, 5, 0, false, false, x, -y + 5).done();
		w.outline("divider", "path", {
			d: e,
			...line,
			fill: "none"
		});
	}
};
/** v12's console and browser windows: rounded 12, at least 90 wide, `band` over the label. */
const windowSize = (band) => (tw, th, p) => ({
	w: Math.max(tw + 2 * p.pad, 90),
	h: th + 2 * p.pad + band,
	dy: band / 2
});
function bangPoints(W, H) {
	const pts = [];
	for (let i = 0; i < 28; i++) {
		const angle = Math.PI * i / 14 - Math.PI / 2;
		const k = i % 2 === 0 ? 1 : .82;
		pts.push(Math.cos(angle) * (W / 2) * k, Math.sin(angle) * (H / 2) * k);
	}
	return pts;
}
/** v12's cloud round a frame and how far it moves to centre the box it covers at 0. */
function placedCloud({ w, h }) {
	const o = cloudOutline(w, h);
	const b = outlineBox(o);
	return {
		o,
		b,
		dx: -(b.x0 + b.x1) / 2,
		dy: -(b.y0 + b.y1) / 2
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/shapes.js
const BY_NAME = /* @__PURE__ */ new Map(Object.entries({
	rect,
	rounded,
	stadium,
	"fr-rect": framedRect,
	cyl: cylinder,
	"lin-cyl": linedCylinder,
	circle,
	"dbl-circ": doubleCircle,
	ellipse,
	diam: diamond,
	hex: hexagon,
	odd,
	text,
	"sm-circ": smallCircle,
	"f-circ": filledCircle,
	"fr-circ": framedCircle,
	fork,
	hourglass,
	bolt,
	"cross-circ": crossedCircle,
	choice,
	anchor,
	"lean-r": leanRight,
	"lean-l": leanLeft,
	"trap-b": trapezoidBottom,
	"trap-t": trapezoidTop,
	"notch-rect": notchedRect,
	"notch-pent": notchedPentagon,
	"lin-rect": linedRect,
	"div-rect": dividedRect,
	"win-pane": windowPane,
	"tag-rect": taggedRect,
	"st-rect": stackedRect,
	tri: triangle,
	"flip-tri": flippedTriangle,
	"sl-rect": slopedRect,
	delay,
	"h-cyl": horizontalCylinder,
	"curv-trap": curvedTrapezoid,
	"bow-rect": bowRect,
	doc,
	"tag-doc": taggedDocument,
	"lin-doc": linedDocument,
	docs: stackedDocument,
	flag,
	brace: braceLeft,
	"brace-r": braceRight,
	braces,
	datastore,
	folder,
	bucket,
	console: {
		plain: true,
		span: flat,
		size: /* @__PURE__ */ windowSize(20),
		draw: (w, W, H, a, line) => {
			centred(w, W, H, a, 12);
			w.open("text", {
				x: -W / 2 + 12,
				y: -H / 2 + 16,
				...checkStyle(["font-family:monospace"]).text,
				"font-weight": "bold",
				"font-size": 14,
				fill: line.stroke
			});
			w.text(">_");
			w.close();
		}
	},
	browser: {
		plain: true,
		span: flat,
		size: /* @__PURE__ */ windowSize(18),
		draw: (w, W, H, a, line) => {
			const x = -W / 2;
			const y = -H / 2;
			centred(w, W, H, a, 12);
			lines(w, [
				x,
				y + 18,
				-x,
				y + 18
			], line);
			for (let i = 0; i < 3; i++) drawCircle(w, 2.5, {
				fill: line.stroke,
				stroke: "none"
			}, "mark", x + 12 + i * 9, y + 9);
			w.outline("divider", "rect", {
				x: x + 44,
				y: y + 4,
				width: Math.max(W - 56, 10),
				height: 10,
				rx: 3,
				...line,
				fill: "none",
				opacity: .6
			});
		}
	},
	person: {
		inset: (W, H, side, t) => {
			const { r, bodyTop } = personFigure(W, H);
			const k = Math.min(12, bodyTop + 12 - t);
			if (side & 1) return k > 0 ? 12 - Math.sqrt(144 - k * k) : 0;
			if (side) return 0;
			return Math.abs(t) < r ? bulge(t, r, r) : bodyTop + H / 2;
		},
		span: (W, H, s) => {
			const { r, bodyTop } = personFigure(W, H);
			return s ? -2 * bodyTop - 12 : 1.2 * r;
		},
		size: (tw, th, p) => {
			const w = Math.max(tw + 2 * p.node.x, 56);
			return {
				w,
				...personSize(w, th + 2 * p.node.y)
			};
		},
		outline: (W, H) => {
			const { r, bodyTop } = personFigure(W, H);
			return [ellipsePolygon(0, -H / 2 + r, r, r), roundedRectPolygon(-W / 2, bodyTop, W, H / 2 - bodyTop, 12)];
		},
		draw: (w, W, H, a) => {
			const { r, bodyTop } = personFigure(W, H);
			drawRect(w, {
				x: -W / 2,
				y: bodyTop,
				width: W,
				height: H / 2 - bodyTop,
				rx: 12
			}, a);
			drawCircle(w, r, a, "node", void 0, -H / 2 + r);
		}
	},
	bang: {
		size: /* @__PURE__ */ grown(28, 24),
		inset: /* @__PURE__ */ polygonInset((W, H) => bangPoints(W, H).filter((_, i) => i % 4 < 2)),
		span: roundSpan,
		outline: (W, H) => [bangPoints(W, H)],
		draw: (w, W, H, a) => poly(w, bangPoints(W, H), a)
	},
	cloud: {
		size: (tw, th, p) => {
			const frame = {
				w: tw + p.pad,
				h: th + p.pad
			};
			const { b, dx, dy } = placedCloud(frame);
			return {
				w: b.x1 - b.x0,
				h: b.y1 - b.y0,
				dx,
				dy,
				frame
			};
		},
		inset: /* @__PURE__ */ polygonInset((W, H, p) => {
			const { o, dx, dy } = placedCloud(p.frame ?? {
				w: W,
				h: H
			});
			return outlinePoints(o, 16, dx, dy);
		}),
		outline: (W, H, p) => {
			const { o, dx, dy } = placedCloud(p.frame ?? {
				w: W,
				h: H
			});
			return [outlinePoints(o, 64, dx, dy)];
		},
		span: roundSpan,
		draw: (w, W, H, a, _line, p) => {
			const { o, dx, dy } = placedCloud(p.frame ?? {
				w: W,
				h: H
			});
			const d = w.path().moveTo(o.start.x + dx, o.start.y + dy);
			for (const c of o.arcs) d.arcTo(c.rx, c.ry, c.rotation, c.large, c.sweep, c.x + dx, c.y + dy);
			w.outline("node", "path", {
				d: d.close().done(),
				...a
			});
		}
	},
	collapsedGroup
}));
const FALLBACK = rect;
const def = (shape) => BY_NAME.get(shape) ?? FALLBACK;
const shapeSize = (shape, tw, th, p) => def(shape).size(tw, th, p);
/** The pads with the frame a shape's size gave, where it gave one (the cloud's). */
const framed = (pads, frame) => frame ? {
	...pads,
	frame
} : pads;
const drawShape = (d) => def(d.kind).draw(d.w, d.width, d.height, d.attrs, d.lines, framed(d.pads, d.frame));
/** The drawn outline as closed polygons, where the shape gives it (`outline`, or `points`). */
function shapeOutline(shape, W, H, p) {
	const d = def(shape);
	if (d.outline) return d.outline(W, H, p);
	return d.points ? [d.points(W, H, p)] : void 0;
}
/**
* From the box to the outline on `side` at `t`. Within the span the layout spreads ends along
* (`layered` keeps them there), the shape's own inset, which may stop an end short of a notch
* on purpose (bang). Beyond it, where a layout like TALA puts ends, the exact distance to the
* outline the shape gives (D785); a shape without one keeps its own inset.
*/
const shapeInset = (shape, W, H, side, t, p) => {
	const d = def(shape);
	const own = d.inset?.(W, H, side, t, p) ?? 0;
	const half = Math.max(0, d.span?.(W, H, (side & 1) === 1) ?? 0) / 2;
	if (Math.abs(t) <= half) return own;
	const polygons = shapeOutline(shape, W, H, p);
	return polygons ? outlineInset$1(polygons, W, H, side, t) : own;
};
/** Whether the shape is a symbol of a fixed size, never drawn larger than measured (D785). */
const isSymbol = (shape) => BY_NAME.get(shape)?.symbol === true;
const shapeSpan = (shape, W, H, sideways) => Math.max(0, def(shape).span?.(W, H, sideways) ?? 0);
/**
* Whether the shape's `line` paint is a colour, not the gradient (D182, D185): the shape's
* `plain`. conformance's every-shape neo tests check it.
*/
const usesPlain = (shape) => BY_NAME.get(shape)?.plain === true;
/** Whether the shape is a solid symbol (filled circle, stop circle, fork bar). */
const isSolid = (shape) => BY_NAME.get(shape)?.solid === true;
const shapeHasLabel = (shape) => def(shape).noLabel !== true;
const shapeFilled = (shape) => def(shape).bare !== true;
const CANONICAL = /* @__PURE__ */ new Map([
	...SHAPE_GROUPS.flatMap((names) => names.map((n) => [n, names[0]])),
	["square", "rect"],
	["round", "rounded"]
]);
/** The shape drawn for a v12 vertex type or `@{ shape }` name. Unknown names draw a rectangle. */
function canonicalShape(name) {
	if (name === void 0) return "rect";
	return CANONICAL.get(name) ?? (BY_NAME.has(name) ? name : "rect");
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/prepare.js
/**
* Where a subgraph's title sits (mermaid-js/mermaid#2977, D624, D899): its own
* `id@{ titlePosition: … }`, then `flowchart.groupTitlePosition`, then the top-level key.
*/
const SUBGRAPH_TITLES = {
	type: "flowchart",
	bottom: true,
	own: {
		key: "titlePosition",
		noun: "subgraph"
	}
};
/**
* `flowchart.subGraphTitleMargin.top` in px (D936, mermaid-js/mermaid#9222): a title at the top of
* its frame is drawn this much lower, and the frame grows by as much above its contents. `bottom`
* changed nothing in v12.4.1, so it is not read. Text output keeps the title on the top border
* (D82), and the `swimlane` layout places its titles its own way.
*/
function titleMarginTop(ctx, cells) {
	const margin = ctx.config.flowchart?.subGraphTitleMargin;
	const swimlane = typeof ctx.layoutPart === "function";
	if (cells || swimlane || margin === void 0) return 0;
	if (typeof margin !== "object" || margin === null || Array.isArray(margin)) {
		const path = "flowchart.subGraphTitleMargin";
		ctx.warn({
			code: "FLOWCHART_CONFIG_IGNORED",
			message: `Ignored ${path}: it is not an object such as { top: 20 }; using 0`,
			path
		});
		return 0;
	}
	const key = "subGraphTitleMargin.top";
	const top = margin.top;
	return configLengths({ [key]: top }, { [key]: 0 }, (w) => ctx.warn(w))(key) ?? 0;
}
function vertexShape(v) {
	if (v.img) return "img";
	return v.icon ? "icon" : canonicalShape(v.type);
}
function arrows(type, stroke) {
	if (stroke === "invisible" || type === "arrow_open") return ["none", "none"];
	if (type.startsWith("double_")) {
		const single = type.slice(7);
		return [single, single];
	}
	return ["none", type === "arrow_circle" || type === "arrow_cross" ? type : "arrow_point"];
}
/**
* Measures the model and builds the graph the layout engine gets. Every length comes from the
* unit profile (D77, R-ARCH-3): px config values are divided by `pxPerUnit`, and the builder's
* own lengths are `units.builder`. With the px profile the graph is today's, byte for byte.
*/
function prepare(model, ctx) {
	const { theme, measurer, inline } = ctx;
	const units = ctx.units ?? pxProfile;
	const flow = ctx.config.flowchart ?? {};
	const font = {
		family: theme.value("fontFamily"),
		size: theme.number("fontSize"),
		weight: 400
	};
	const length = configLengths(flow, flowchartConfigDefaults, (w) => ctx.warn(w));
	const pad = length("padding") ?? flowchartConfigDefaults.padding;
	const cells = units.id === "cell";
	const m = {
		ctx,
		font,
		pads: themePads(ctx.theme, pad),
		wrap: fromPx(units, length("wrappingWidth") ?? 0, "x") || units.builder.wrapWidth,
		minWidth: length("minNodeWidth") ?? 0,
		titleMargin: titleMarginTop(ctx, cells),
		cells,
		label: (text, markdown, f, max, bits = 0, { role = "node", minWidth } = {}) => {
			const source = readLabel(text, { markdown }, ctx);
			const unwrapped = source.markup === "markdown" && ctx.config.markdownAutoWrap === false;
			return layoutLabel(source.text, f, unwrapped ? 1e400 : max, measurer, {
				...source,
				style: bits,
				inline,
				role,
				minWidth,
				keepWords: !cells
			});
		},
		curveOf: curveResolver(ctx.config.curve, FLOWCHART_CURVE, (w) => ctx.warn(w)),
		styleOf: styleCache(new Map(model.classes.map((c) => [c.id, c.styles])), ctx.warn)
	};
	const rootDir = dirOf(model.direction) ?? "TB";
	const nest = nesting(model, rootDir);
	const { views, groups, nodes } = nodeViews(model, nest, m);
	const edges = edgeViews(model, nest.collapsedInto, views, m);
	return {
		graph: withConfigPins(layoutGraph(model, rootDir, nest, {
			groups,
			nodes,
			edges
		}, m, length), ctx.config, (w) => ctx.warn(w)),
		groups,
		nodes,
		edges,
		views,
		pads: m.pads,
		titleTop: m.titleMargin / 2
	};
}
/** The classes every vertex's style starts from. */
const NODE_CLASSES = ["default", "node"];
/** One view per drawn subgraph and vertex, measured; clusters sorted outermost first. */
function nodeViews(model, nest, m) {
	const { collapsedInto, subgraphs } = nest;
	const views = /* @__PURE__ */ new Map();
	const groups = [];
	const nodes = [];
	const empty = m.label("", false, m.font, 0);
	const unstyled = m.styleOf([]);
	const blank = (id, ast, group, shape) => ({
		id,
		ast,
		group,
		shape,
		label: empty,
		w: 0,
		h: 0,
		dy: 0,
		dx: 0,
		style: unstyled,
		classes: [],
		parent: nest.parentOf.get(id),
		depth: nest.depthOf(id)
	});
	for (const sg of model.subgraphs) {
		if (collapsedInto.has(sg.id)) continue;
		const collapsed = nest.isCollapsed(sg.id);
		const view = blank(sg.id, sg.ast, !collapsed, collapsed ? "collapsedGroup" : "rect");
		view.classes = sg.classes;
		view.style = m.styleOf(sg.classes);
		view.order = nest.order.get(sg.id);
		views.set(sg.id, view);
		if (collapsed) nodes.push(view);
		else groups.push(view);
	}
	for (const v of model.vertices) {
		if (collapsedInto.has(v.id)) continue;
		const existing = views.get(v.id);
		if (existing) {
			existing.classes = v.classes;
			existing.style = m.styleOf(v.classes, v.styles);
			continue;
		}
		const view = blank(v.id, v.ast, false, vertexShape(v));
		view.vertex = v;
		if (v.folded) {
			view.block = "folded";
			view.fold = { type: m.ctx.foldedType?.(v.id) ?? "" };
		} else if (v.type === "embed") {
			view.block = "embed";
			view.embed = embedSlot(m.ctx, v.id);
			const text = m.cells ? m.ctx.embedText?.(v.id) : void 0;
			if (text) view.embedText = text;
		}
		view.classes = v.classes;
		view.style = m.styleOf(v.classes.length === 0 ? NODE_CLASSES : [...NODE_CLASSES, ...v.classes], v.styles);
		views.set(v.id, view);
		nodes.push(view);
	}
	for (const view of nodes) {
		const sg = subgraphs.get(view.id);
		const v = view.vertex;
		if (sg) measureNode(view, sg.title, sg.labelType === "markdown", m);
		else if (v) {
			measureNode(view, v.text, v.labelType === "markdown", m, v);
			turnBar(view, nest, m.cells);
		}
	}
	for (const view of groups) {
		const sg = subgraphs.get(view.id);
		const [f, bits] = textStyle(view.style, m.font);
		view.label = m.label(sg.title, sg.labelType === "markdown", f, 1e400, bits, { role: "group" });
	}
	groups.sort((g, h) => g.depth - h.depth);
	return {
		views,
		groups,
		nodes
	};
}
/** A size's label shift sideways, none when it has no `dx`. */
const labelDx = (s) => s.dx ?? 0;
/** v12 widens vertex labels to minNodeWidth; round shapes and collapsed subgraphs keep theirs. */
const keepsWidth = (shape) => shape === "circle" || shape === "dbl-circ" || shape === "collapsedGroup";
/**
* The width `measureNode` widens the node's shape to around its label, or `undefined` when it does
* not. A whole-label provider is told it, so content sized against the label (an HTML image at
* `width: 100%`) fills it, as in v12 (D930).
*/
function widenedTo(view, m, v) {
	if (m.cells || view.block || v?.img || v?.icon || m.minWidth <= 0) return void 0;
	return shapeHasLabel(view.shape) && !keepsWidth(view.shape) ? m.minWidth : void 0;
}
/** A text-form box: the label, its padding and a border cell on each side. */
function measureCells(view, m, f) {
	const { fold } = view;
	const lw = view.label.width;
	const pad = (m.ctx.units ?? pxProfile).builder.nodePad;
	view.dy = 0;
	if (fold) {
		fold.label = m.label(fold.type, false, f, 1e400);
		const rows = view.label.lines.length;
		({width: view.w, height: view.h} = foldedCells({
			width: lw,
			rows
		}, fold.label, pad));
		return;
	}
	if (view.embedText) {
		const rows = lw > 0 ? view.label.lines.length : 0;
		({w: view.w, h: view.h} = embedTextSize(view.embedText, {
			width: lw,
			rows
		}, pad));
		return;
	}
	view.w = lw + 2 * (pad.x + 1);
	view.h = view.label.lines.length + 2 * (pad.y + 1);
}
function measureNode(view, text, markdown, m, v) {
	const [f, bits] = textStyle(view.style, m.font);
	const has = shapeHasLabel(view.shape);
	const { block, fold } = view;
	const title = fold && !text ? view.id : text;
	const wrap = block ? 1e400 : m.wrap;
	view.label = m.label(has || v?.img || v?.icon ? title : "", markdown, f, wrap, bits, { minWidth: widenedTo(view, m, v) });
	if (m.cells) {
		measureCells(view, m, f);
		return;
	}
	const lw = view.label.width;
	const lh = view.label.height;
	let s;
	if (fold) {
		fold.label = m.label(foldedTypeText(fold.type), false, {
			...f,
			size: 10
		}, 1e400);
		const { width, height } = foldedSize(view.label, fold.label, fold.type.length);
		s = {
			w: width,
			h: height,
			dy: 0
		};
	} else if (block) s = embedSize(view.embed, lw, lh);
	else if (v?.img || v?.icon) s = assetSize(v, lw, lh, m.pads.pad);
	else s = shapeSize(view.shape, lw > 0 && has && !keepsWidth(view.shape) ? Math.max(lw, m.minWidth) : lw, lh, m.pads);
	view.w = s.w;
	view.h = s.h;
	view.dy = s.dy;
	view.dx = labelDx(s);
	view.frame = s.frame;
}
/** A fork or join bar lies across the flow: 10 × 70 where it runs sideways (v12, D604). */
function turnBar(view, nest, cells) {
	if (view.shape === "fork" && !cells && sideways(nest.flowDir(view.id))) [view.w, view.h] = [view.h, view.w];
}
function stepBadgeFont(m) {
	return m.ctx.config.flowchart?.stepNumbers ? {
		family: m.font.family,
		size: 11,
		weight: 400
	} : void 0;
}
/** One view per drawn edge; edges into a collapsed subgraph end at it, and a loop it hides goes. */
function edgeViews(model, collapsedInto, views, m) {
	const edgeWrap = (m.ctx.units ?? pxProfile).builder.edgeWrap;
	const badgeFont = stepBadgeFont(m);
	const edges = [];
	const ids = /* @__PURE__ */ new Set();
	for (const e of model.edges) {
		const source = collapsedInto.get(e.start) ?? e.start;
		const target = collapsedInto.get(e.end) ?? e.end;
		if (!views.has(source) || !views.has(target)) continue;
		if (source === target && (collapsedInto.has(e.start) || collapsedInto.has(e.end))) continue;
		let id = e.id;
		for (let n = 2; ids.has(id); n++) id = `${e.id}#${n}`;
		ids.add(id);
		const [start, end] = arrows(e.type, e.stroke);
		const style = m.styleOf(e.classes, model.defaultStyle || e.style ? [...model.defaultStyle ?? [], ...e.style ?? []] : void 0);
		const [f, bits] = textStyle(style, m.font);
		edges.push({
			edge: e,
			id,
			source,
			target,
			label: m.label(e.text, e.labelType === "markdown", f, edgeWrap, bits, { role: "edge" }),
			style,
			start,
			end,
			curve: m.curveOf(e.interpolate, model.defaultInterpolate, configCurve(model, m.ctx.config)),
			stepBadgeHalfWidth: measureStepBadgeHalfWidth(e.step, badgeFont, m.ctx.measurer)
		});
	}
	return edges;
}
/** The graph the layout engine gets, every length from the unit profile. */
function layoutGraph(model, rootDir, nest, { groups, nodes, edges }, m, length) {
	const units = m.ctx.units ?? pxProfile;
	const b = units.builder;
	const fromConfig = (key, fallback, axis, min) => {
		const px = length(key);
		return px === void 0 ? fallback : fromPx(units, px, axis, min);
	};
	const { theme } = m.ctx;
	const head = pointTrim(theme.number("arrowheadGap"), theme.number("arrowheadLength")) + 6;
	const spacing = graphSpacing(units, rootDir, length, fromPx(units, head, sideways(rootDir) ? "x" : "y"));
	const curve = m.curveOf(model.defaultInterpolate, configCurve(model, m.ctx.config));
	const titleAt = m.cells ? () => void 0 : groupTitlePositions(m.ctx.config, SUBGRAPH_TITLES, (w) => m.ctx.warn(w));
	const graph = {
		direction: rootDir,
		nodes: nodes.map((n) => layoutNode(n, !m.cells && n.shape !== "img" && n.shape !== "icon" ? shapeSpan(n.shape, n.w, n.h, sideways(nest.flowDir(n.id))) : void 0, m.cells ? void 0 : n.vertex?.pin, n.vertex?.metadata)),
		groups: groups.map((g) => {
			const titled = g.label.height > 0;
			const at = titled && !m.cells ? titleAt({
				value: nest.subgraphs.get(g.id)?.metadata?.titlePosition,
				id: g.id,
				ast: g.ast
			}) : void 0;
			const padding = groupPadding(b, titled);
			const group = {
				id: g.id,
				padding
			};
			Object.assign(group, at);
			if (titled) group.title = {
				width: g.label.width,
				height: g.label.height
			};
			if (titled && m.titleMargin > 0) group.titleRoom = fromPx(units, m.titleMargin, "y");
			if (g.parent !== void 0) group.parent = g.parent;
			copyPlacement(group, nest.subgraphs.get(g.id)?.metadata);
			const d = dirOf(nest.subgraphs.get(g.id)?.dir);
			if (d) group.direction = d;
			const algorithm = nest.subgraphs.get(g.id)?.metadata?.algorithm;
			if (typeof algorithm === "string") group.algorithm = algorithm;
			return group;
		}),
		edges: edges.map((e) => {
			const edge = labelledEdge(b, e.id, e.source, e.target, e.label, e.edge.length ?? 1);
			const source = e.start !== "none";
			const target = e.end !== "none";
			if (source || !target) edge.heads = {
				source,
				target
			};
			return edge;
		}),
		...spacing,
		diagramPadding: units.grid === void 0 ? fromConfig("diagramPadding", b.diagramPadding, "x", 0) : b.diagramPadding,
		routing: units.grid === void 0 ? curveRouting(curve) : "stepped",
		headRoom: b.headRoom,
		metrics: units.engine
	};
	if (units.grid !== void 0) graph.grid = units.grid;
	return graph;
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/render/render.js
/** The layout's lane drawer: only on a render the `swimlane` layout laid out. */
function lanesFor({ layoutPart }, model, flow, layout, warn) {
	return typeof layoutPart === "function" ? layoutPart(cls, model, flow, layout, warn) : void 0;
}
/** Measures the model and lays it out with `ctx.layout` (default `layered`). */
function layoutFlowchart(model, ctx) {
	const prepared = prepare(model, ctx);
	const laid = (ctx.layout ?? layered)(prepared.graph);
	const lanes = lanesFor(ctx, model, prepared, laid, (w) => ctx.warn(w));
	return {
		...laid,
		flow: prepared,
		lanes
	};
}
const THICK = 3.5;
const DOTTED = "2";
const outlineInset = (view, side, t, pads) => view.vertex?.icon ? iconInset(view, side, t, pads.pad) : shapeInset(view.shape, view.w, view.h, side, t, framed(pads, view.frame));
/**
* The node as it is drawn in its layout box: at the box's size where the layout grew the box
* past the measured size (TALA grows a node whose sides are too short for its ports, and ends
* the routes on the box it grew, D785), else as measured. An image, an icon and a block keep
* their measured picture, and so does a fixed-size symbol; a cloud's frame grows to fill its box.
*/
/**
* The frame of a framed shape (the cloud) whose drawing covers `w` × `h`: the cloud bulges out of
* its frame by amounts that follow the frame's width, so a frame scaled with the box would leave
* the drawing short of the box. A few steps of the shape's own size bring it there.
*/
function grownFrame(view, w, h, pads) {
	const frame = view.frame;
	if (!frame) return void 0;
	let tw = frame.w - pads.pad;
	let th = frame.h - pads.pad;
	let size = shapeSize(view.shape, tw, th, pads);
	for (let i = 0; i < 8 && (Math.abs(size.w - w) > .01 || Math.abs(size.h - h) > .01); i++) {
		tw *= w / size.w;
		th = Math.max(0, th + (h - size.h));
		size = shapeSize(view.shape, tw, th, pads);
	}
	return size.frame ?? frame;
}
function drawnView(view, box, pads) {
	if (!box || view.group || view.block || view.vertex?.img || view.vertex?.icon) return view;
	if (box.width <= view.w && box.height <= view.h || isSymbol(view.shape)) return view;
	const w = Math.max(view.w, box.width);
	const h = Math.max(view.h, box.height);
	return {
		...view,
		w,
		h,
		frame: grownFrame(view, w, h, pads)
	};
}
/**
* An end at a fixed-size symbol in a box the layout grew (D785): the side of the box can be far
* from the symbol, so the end goes straight from there to the symbol's outline.
*/
function symbolEnd(p, view, box, pads) {
	const polygons = shapeOutline(view.shape, view.w, view.h, framed(pads, view.frame)) ?? [];
	const local = {
		x: p.x - box.x,
		y: p.y - box.y
	};
	const s = towardCentre(local, polygons);
	return {
		...p,
		x: p.x - s * local.x,
		y: p.y - s * local.y
	};
}
function inset(p, measured, box, pads) {
	if (!measured || !box || measured.group) return p;
	if ((box.width > measured.w + 1 || box.height > measured.h + 1) && isSymbol(measured.shape)) return symbolEnd(p, measured, box, pads);
	const view = drawnView(measured, box, pads);
	const dx = p.x - box.x;
	const dy = p.y - box.y;
	if (Math.abs(Math.abs(dy) - box.height / 2) < .5) {
		const side = dy < 0 ? 0 : 2;
		const a = outlineInset(view, side, dx, pads) + (box.height - view.h) / 2;
		return {
			...p,
			y: p.y + (side === 0 ? a : -a)
		};
	}
	if (Math.abs(Math.abs(dx) - box.width / 2) < .5) {
		const side = dx < 0 ? 3 : 1;
		const a = outlineInset(view, side, dy, pads) + (box.width - view.w) / 2;
		return {
			...p,
			x: p.x + (side === 3 ? a : -a)
		};
	}
	return p;
}
/** Whether a checked style sets nothing (prepare shares one object per distinct class list). */
function isEmpty(style) {
	for (const _name in style) return false;
	return true;
}
/** What an unset colour variable resolves to. */
const UNSET = "currentColor";
/**
* Every theme variable the body uses, looked up before the root is written, so the root
* `style` can declare exactly the aliases used (theme.rootStyle()). The order is the order
* they are declared in.
*/
function paints(theme, flow, lanes) {
	const heads = arrowheads(theme);
	const node = nodePaint(theme, () => flow.nodes.some((v) => usesPlain(v.shape)));
	const cluster = flow.groups.length > 0 || lanes ? {
		fill: theme.color("clusterBkg"),
		stroke: theme.outline("clusterBorder"),
		strokeWidth: theme.length("clusterStrokeWidth"),
		text: theme.color("titleColor")
	} : void 0;
	const collapsedLine = flow.nodes.some((v) => v.shape === "collapsedGroup") ? { stroke: theme.color("clusterBorder") } : void 0;
	const laneStroke = lanes ? theme.color("clusterBorder") : void 0;
	const folded = flow.nodes.some((v) => v.block === "folded") ? {
		ink: theme.color("nodeBorder"),
		muted: theme.color("mutedBorder")
	} : void 0;
	const embeds = flow.nodes.some((v) => v.block === "embed");
	const embedBkg = embeds ? theme.color("embedBkg") : void 0;
	const embedFrame = embeds && theme.value("flowchartEmbedFrameBkg") !== UNSET ? theme.color("flowchartEmbedFrameBkg") : void 0;
	const slot = paletteSlots(theme);
	const slotOf = (view) => view.order === void 0 ? void 0 : slot(view.order);
	const labelPaint = flow.edges.some((e) => e.label.width > 0) ? {
		fill: theme.color("flowchartEdgeLabelBackground"),
		text: { fill: theme.color("flowchartEdgeLabelColor") }
	} : void 0;
	return {
		heads,
		node,
		shape: {
			fill: node.fill,
			stroke: node.stroke,
			"stroke-width": node.strokeWidth,
			filter: node.shadow
		},
		line: {
			stroke: node.stroke,
			"stroke-width": node.strokeWidth
		},
		symbol: flow.nodes.some((v) => isSolid(v.shape)) && theme.value("flowchartSymbolColor") !== UNSET ? theme.color("flowchartSymbolColor") : void 0,
		head: {
			fill: node.arrow,
			opacity: void 0,
			"fill-opacity": void 0
		},
		cluster,
		laneStroke,
		collapsedLine,
		folded,
		embedBkg,
		embedFrame,
		slotOf,
		edgeLabel: labelPaint
	};
}
/** `theme.ink(fill)`, worked out once per fill in a render (`ink` reads only the theme). */
function inkOf({ ctx, inks }, fill) {
	let ink = inks.get(fill);
	if (ink === void 0 && !inks.has(fill)) inks.set(fill, ink = ctx.theme.ink(fill));
	return ink;
}
/** The tooltips of a flowchart without any: never written to. */
const NO_TIPS = /* @__PURE__ */ new Map();
function prepareSteps(w, layout, flow, paint, ctx, model) {
	const conf = ctx.config.flowchart;
	const stepCount = stepCountOf(model);
	const stepDuration = stepDurationOf(conf?.stepDuration);
	const stepScope = stepCount > 0 ? styleScope(ctx.idPrefix ?? "mermaid") : "";
	const edgePaths = stepCount > 0 && conf?.stepNumbers ? precomputeEdgePaths(w, layout, flow, paint.heads) : void 0;
	return {
		stepCount,
		stepDuration,
		stepScope,
		edgePaths,
		badges: edgePaths ? placeStepBadges(layout, flow, edgePaths, paint.node.line, ctx.theme, (ctx.units ?? pxProfile).builder.labelPatch) : []
	};
}
/** Writes the whole `<svg>` document for a laid-out flowchart. */
function renderFlowchart(model, layout, ctx, w) {
	const flow = layout.flow ?? prepare(model, ctx);
	const lanes = layout.lanes ?? lanesFor(ctx, model, flow, layout);
	const conf = ctx.config.flowchart;
	const paint = paints(ctx.theme, flow, !!lanes);
	const { stepCount, stepDuration, stepScope, edgePaths, badges } = prepareSteps(w, layout, flow, paint, ctx, model);
	const scene = {
		w,
		layout,
		flow,
		ctx,
		paint,
		warn: (warning) => ctx.warn(warning),
		lanes,
		inks: /* @__PURE__ */ new Map(),
		stepCount,
		stepDuration,
		stepScope,
		edgePaths
	};
	const title = placeTitle(model.title, layout.width, conf?.titleTopMargin ?? 25, ctx, 18);
	const ink = title && ctx.theme.color("textColor");
	openRoot(scene, model, expandViewBoxForBadges(titledViewBox(layout, title, conf?.diagramPadding ?? 8), badges));
	if (scene.paint.cluster) drawClusters(scene);
	w.open("g", {
		class: "edgePaths",
		fill: "none",
		stroke: scene.paint.node.line,
		"stroke-width": scene.paint.node.strokeWidth,
		"stroke-linecap": "round"
	});
	for (const e of flow.edges) drawEdge(scene, e);
	w.close();
	w.open("g", { class: "edgeLabels" });
	if (scene.paint.edgeLabel) for (const e of flow.edges) drawEdgeLabel(scene, e);
	w.close();
	const tips = model.tooltips.length > 0 ? new Map(model.tooltips) : NO_TIPS;
	w.open("g", {
		class: "nodes",
		fill: scene.paint.node.text
	});
	for (const view of flow.nodes) drawNode(scene, view, tips.get(view.id));
	w.close();
	drawStepBadges(w, badges);
	if (title && ink) w.label(title.label, title.x, title.y, {
		class: "flowchartTitleText",
		fill: ink,
		"font-size": 18
	});
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1). */
function openRoot({ w, ctx, paint, stepCount }, model, viewBox) {
	openSvgRoot(w, ctx, {
		name: "flowchart",
		viewBox,
		maxWidth: ctx.config.flowchart?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		reducedMotion: stepCount > 0,
		attrs: {
			"font-family": paint.node.font,
			"font-size": paint.node.fontSize
		}
	});
}
function drawClusters(scene) {
	const { w, layout, flow, ctx, paint } = scene;
	const cluster = paint.cluster;
	w.open("g", { class: "clusters" });
	const plain = (g, box) => {
		const fill = g.style.shape.fill;
		const slot = paint.slotOf(g);
		w.open("g", {
			class: "cluster" + cls(g.classes),
			"data-id": g.id,
			"data-ast": g.ast,
			"data-color-id": slot?.id
		});
		w.outline("group", "rect", {
			x: box.x - box.width / 2,
			y: box.y - box.height / 2,
			width: box.width,
			height: box.height,
			fill: slot?.fill ?? cluster.fill,
			stroke: slot?.stroke ?? cluster.stroke,
			"stroke-width": cluster.strokeWidth,
			filter: paint.node.shadow,
			...g.style.shape
		});
		const below = box.title.y < box.y ? flow.titleTop : 0;
		w.label(g.label, box.title.x, box.title.y + below, {
			class: "cluster-label",
			fill: fill && ctx.theme.ink(fill) || cluster.text,
			...g.style.text
		});
		w.close();
	};
	if (scene.lanes) scene.lanes(scene, plain);
	else for (const g of flow.groups) {
		const box = layout.groups.get(g.id);
		if (box) plain(g, box);
	}
	w.close();
}
function edgeClass(edge) {
	const look = edge.stroke === "invisible" ? " edge-thickness-invisible" : ` edge-thickness-${edge.stroke === "thick" ? "thick" : "normal"} edge-pattern-${edge.stroke === "dotted" ? "dotted" : "solid"}`;
	const animation = edge.animate || edge.animation ? ` edge-animation-${edge.animation ?? "fast"}` : "";
	return "edge flowchart-link" + look + animation + cls(edge.classes);
}
/** The edge's line: its weight and pattern, then the author's style, then an animation's dashes. */
function edgeLine(edge, d, style, animated) {
	const dotted = edge.stroke === "dotted";
	const width = edge.stroke === "thick" ? THICK : void 0;
	const dash = dotted ? DOTTED : void 0;
	const cap = dotted && !animated ? "butt" : void 0;
	if (!animated && isEmpty(style)) return {
		d,
		"stroke-width": width,
		"stroke-dasharray": dash,
		"stroke-linecap": cap,
		fill: "none"
	};
	return {
		d,
		"stroke-width": width,
		"stroke-dasharray": dash,
		"stroke-linecap": cap,
		...style,
		...animated && {
			"stroke-dasharray": "9,5",
			"stroke-dashoffset": void 0
		},
		fill: "none"
	};
}
function insetRoutePoints(layout, flow, e) {
	const route = layout.edges.get(e.id);
	if (!route || route.points.length <= 1 || e.edge.stroke === "invisible") return void 0;
	const points = route.points.slice();
	const last = points.length - 1;
	const { views, pads } = flow;
	points[0] = inset(points[0], views.get(e.source), layout.nodes.get(e.source), pads);
	points[last] = inset(points[last], views.get(e.target), layout.nodes.get(e.target), pads);
	return {
		route,
		points
	};
}
function computeEdgePath(w, layout, flow, heads, e) {
	const r = insetRoutePoints(layout, flow, e);
	return r ? drawEdgeRoute(w, r.route, e, markerTrim(e.start, heads), markerTrim(e.end, heads), r.points) : void 0;
}
function precomputeEdgePaths(w, layout, flow, heads) {
	const out = /* @__PURE__ */ new Map();
	for (const e of flow.edges) {
		const r = insetRoutePoints(layout, flow, e);
		if (!r) continue;
		const path = drawEdgeRoute(w, r.route, e, markerTrim(e.start, heads), markerTrim(e.end, heads), [...r.points]);
		out.set(e.id, {
			path,
			points: r.points
		});
	}
	return out;
}
function drawEdge({ w, layout, flow, paint, stepCount, stepDuration, stepScope, edgePaths }, e) {
	const edge = e.edge;
	const path = edgePaths ? edgePaths.get(e.id)?.path : computeEdgePath(w, layout, flow, paint.heads, e);
	w.open("g", {
		class: edgeClass(edge),
		"data-id": edge.id,
		"data-ast": edge.ast
	});
	if (path) {
		const style = e.style.shape;
		w.outline("edge", "path", edgeLine(edge, path.d, style, animateEdge(w, edge)));
		const headPaint = style.stroke === void 0 && style.opacity === void 0 && style["stroke-opacity"] === void 0 ? paint.head : {
			fill: style.stroke ?? paint.node.arrow,
			opacity: style.opacity,
			"fill-opacity": style["stroke-opacity"]
		};
		marker(w, e.start, {
			x: path.sx,
			y: path.sy,
			dx: path.sdx,
			dy: path.sdy
		}, headPaint, paint.heads);
		marker(w, e.end, {
			x: path.ex,
			y: path.ey,
			dx: path.edx,
			dy: path.edy
		}, headPaint, paint.heads);
		if (stepCount > 0 && hasEdgeStep(e)) drawStepMarks(w, {
			step: e.edge.step,
			count: stepCount,
			stepDuration,
			d: path.d,
			color: style.stroke ?? paint.node.line,
			scope: stepScope,
			opacity: style.opacity,
			strokeOpacity: style["stroke-opacity"]
		});
	}
	w.close();
}
/** An edge's label as a tag, bordered in the edge's own stroke (D626, D627). */
function drawEdgeLabel({ w, layout, ctx, paint }, e) {
	const at = layout.edges.get(e.id)?.label;
	if (!at || e.label.width === 0) return;
	const { fill, text } = paint.edgeLabel;
	const own = isEmpty(e.style.text) ? text : {
		fill: text.fill,
		...e.style.text
	};
	edgeLabel(w, e.label, at, e.edge.id, {
		fill,
		stroke: e.style.shape.stroke ?? paint.node.line,
		text: own,
		patch: (ctx.units ?? pxProfile).builder.labelPatch
	});
}
/** A node's own classes: a collapsed subgraph's card, a block (ADR-15), or a plain node. */
function nodeClass(view) {
	if (view.shape === "collapsedGroup") return "node cluster collapsed";
	if (!view.block) return "node default";
	return view.block === "folded" ? "node embed folded" : "node embed";
}
/**
* What the theme gives this node in place of the node paint (D909): the line colour as the
* outline of a solid symbol, the panel's colour as the fill of an embedded diagram's frame.
*/
function themeOwn(paint, view) {
	if (paint.symbol && isSolid(view.shape)) return { stroke: paint.symbol };
	if (paint.embedFrame && view.block === "embed") return { fill: paint.embedFrame };
}
/**
* The outline attributes of a node, from its palette slot and its style, over `own`
* ({@link themeOwn}): a slot or the author's style still wins.
*/
function shapeAttrsOf(paint, view, slot, own) {
	if (slot === void 0 && isEmpty(view.style.shape)) return own ? {
		...paint.shape,
		...own
	} : paint.shape;
	return {
		fill: slot?.fill ?? own?.fill ?? paint.node.fill,
		stroke: slot?.stroke ?? own?.stroke ?? paint.node.stroke,
		"stroke-width": paint.node.strokeWidth,
		filter: paint.node.shadow,
		...view.style.shape
	};
}
/**
* Inner lines follow the outline, except a collapsed card's separator and dots, which take
* the palette slot's border or else clusterBorder.
*/
function lineAttrsOf(paint, view, slot, shapeAttrs) {
	let lineAttrs = slot === void 0 && isEmpty(view.style.shape) ? paint.line : {
		stroke: shapeAttrs.stroke,
		"stroke-width": shapeAttrs["stroke-width"]
	};
	if (paint.collapsedLine && view.shape === "collapsedGroup") lineAttrs = slot ? { stroke: slot.stroke } : paint.collapsedLine;
	return plainLine(paint.node, lineAttrs, usesPlain(view.shape));
}
/** The fill, stroke and inner-line attributes of a node. */
function nodeAttrs(paint, view, slot) {
	const own = themeOwn(paint, view);
	const shapeAttrs = shapeAttrsOf(paint, view, slot, own);
	if (own?.stroke && slot === void 0 && isEmpty(view.style.shape)) return {
		shapeAttrs,
		lineAttrs: {
			stroke: own.stroke,
			"stroke-width": paint.line["stroke-width"]
		}
	};
	return {
		shapeAttrs,
		lineAttrs: lineAttrsOf(paint, view, slot, shapeAttrs)
	};
}
/** A folded block's border and transparent background (#670). */
function foldedFrame(paint, view) {
	return {
		fill: "none",
		stroke: paint.node.stroke,
		"stroke-width": paint.node.strokeWidth,
		...view.style.shape
	};
}
/** The picture of a node that is not a folded block: block frame, image, icon or shape. */
function drawNodeBody({ w, flow, ctx, paint, warn }, view, attrs) {
	const v = view.vertex;
	if (view.block) drawFramed(w, {
		width: view.w,
		height: view.h
	}, view.label.height, view.embed ?? null, {
		rx: flow.pads.r > 0 ? flow.pads.r : void 0,
		...attrs.shapeAttrs
	}, paint.embedBkg);
	else if (v?.img) drawImage(w, view, v.img, ctx.securityLevel ?? "strict", warn);
	else if (v?.icon) drawIcon(w, view, attrs.shapeAttrs, view.style.shape.stroke ?? paint.node.stroke, ctx, flow.pads.pad);
	else drawShape({
		kind: view.shape,
		w,
		width: view.w,
		height: view.h,
		attrs: attrs.shapeAttrs,
		lines: attrs.lineAttrs,
		pads: flow.pads,
		frame: view.frame
	});
}
/** The checked link of a node, or undefined when it has none or the level refuses it. */
function nodeHref({ ctx, warn }, v) {
	if (v?.link === void 0) return void 0;
	return checkUrl(v.link, {
		securityLevel: ctx.securityLevel ?? "strict",
		linkSchemes: ctx.linkSchemes,
		warn
	});
}
/** A folded block: its frame, mark and title. */
function drawFoldedNode({ w, paint }, view) {
	const frame = foldedFrame(paint, view);
	const { type, label } = view.fold;
	drawFolded(w, {
		width: view.w,
		height: view.h
	}, view.label, label, type.length, {
		frame,
		mark: frame.stroke ?? paint.node.stroke,
		...paint.folded,
		title: view.style.text
	});
}
function nodeLabelAttrs(scene, view) {
	const v = view.vertex;
	const fill = view.style.shape.fill;
	const ink = fill && shapeFilled(view.shape) && !v?.img && !v?.icon ? inkOf(scene, fill) : void 0;
	return ink === void 0 && isEmpty(view.style.text) ? void 0 : {
		fill: ink,
		...view.style.text
	};
}
function drawNode(scene, view, tip) {
	const { w, layout, paint, warn } = scene;
	const box = layout.nodes.get(view.id);
	if (!box) return;
	const v = view.vertex;
	const slot = paint.slotOf(view);
	const { block } = view;
	w.open("g", {
		class: nodeClass(view) + cls(view.classes),
		"data-id": view.id,
		"data-ast": view.ast,
		"data-color-id": slot?.id,
		transform: translate(box.x, box.y),
		role: block ? "img" : void 0,
		"aria-label": block ? v?.text || view.id : void 0,
		cursor: clickCursor(view.classes)
	});
	if (tip) textElement(w, "title", tip);
	const href = nodeHref(scene, v);
	if (href) w.open("a", {
		href,
		target: checkLinkTarget(v?.linkTarget, warn)
	});
	if (block === "folded") drawFoldedNode(scene, view);
	else {
		drawNodeBody(scene, drawnView(view, box, scene.flow.pads), nodeAttrs(paint, view, slot));
		w.label(view.label, view.dx, view.dy, nodeLabelAttrs(scene, view));
	}
	if (href) w.close();
	w.close();
}
export { configCurve as a, FLOWCHART_CURVE as i, renderFlowchart as n, flowchartConfigDefaults as r, layoutFlowchart as t };
