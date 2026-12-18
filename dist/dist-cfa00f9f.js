import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { l as Style } from "./table-5029bc73.js";
import { t as RectUnion } from "./bounds-e361c249.js";
import { t as growRect } from "./rect-869d5246.js";
import { n as domainTitle, t as DOMAIN_META } from "./domains-98c3c6ec.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as formatList, i as formatExpected } from "./diagnostics-03673152.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { n as skipTo } from "./view-72e02ac1.js";
import { c as idEscaper, n as ID_RESERVED, r as STOP, t as ID_CONTROL } from "./support-37177b07.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { a as textValue, c as withoutIndent, i as textStatements, l as RuleLexer, o as unclosedLabel, r as textProbeMode, s as unreadAccessibility, u as commonTrivia } from "./rule-text-7fcea05e.js";
import { a as stringValue, r as isMarkdownString } from "./common-values-dd46cd35.js";
import { i as isSpace } from "./word-space-9a1d88ed.js";
import { n as pathBuilder, o as translate } from "./path-ffe3e0d9.js";
import { s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/layout/metrics.js
/**
* The cynefin layout's constants (spec #423 "Layout (T3)", pitfall 13): every number of v12's
* `cynefinRenderer.ts`, `cynefinBoundaries.ts` and `styles.ts` that places something, in px
* or as a fraction of the canvas. No other file in `layout/` writes a length literal
* (`packages/conformance/src/cynefin-layout-literals.spec.ts`); `random.ts` holds only the
* bit-mixing constants of v12's PRNG, and `config.ts` the config schema's bounds. Line numbers
* are `mermaid@12.2.0`'s.
*/
/**
* The canvas (renderer :40-50, :158): four quadrants of half the size, each centred on its
* quarter point, and the confusion ellipse. Halves are written `/ 2`, as in v12.
*/
const CANVAS = {
	/** The ellipse's radii, of the width and the height. */
	ellipseRadius: .15,
	/**
	* Not v12's. A canvas extent times this must be finite (D366): the largest numbers the layout
	* computes are sums of coordinates times Bézier coefficients (at most 8, `geometry.ts`) and
	* sums of two of those, so 16 × the canvas bounds them.
	*/
	headroom: 16
};
/** Domain labels and subtitles, from the domain's centre (renderer :168-225). */
const LABELS = {
	/** A quadrant label sits 30 above its centre with descriptions, on it without. */
	quadrantLabelDy: -30,
	/** `Confusion` sits 10 above the centre with descriptions. */
	confusionLabelDy: -10,
	/** The decision model and the practice, under the quadrant label. */
	modelDy: -10,
	practiceDy: 5,
	/** `Disorder`, under `Confusion`. */
	disorderDy: 8
};
/** Item badges (renderer :229-348, styles.ts :46-58). */
const BADGES = {
	/** A badge's height: a minimum that grows with the label's lines (D363). */
	height: 26,
	/** Space each side of the label. */
	paddingX: 10,
	/** Space between two badges: they step by `height + gap`. */
	gap: 4,
	/** Corner radius. */
	radius: 4,
	/** The first badge's top, under a quadrant's centre, with descriptions and without. */
	quadrantTop: 25,
	quadrantTopBare: 15,
	/** The same in the confusion ellipse. */
	confusionTop: 22,
	confusionTopBare: 14,
	/** Confusion draws this many items, then a `+N more` badge. */
	maxConfusion: 3,
	/** The badge outline, `stroke-width: 1`. */
	strokeWidth: 1
};
/** Transitions (renderer :353-419). */
const ARROWS = {
	/** The control point leaves the midpoint along the left normal by this share of the length. */
	bend: .15,
	/** The label's baseline is 6 above the control point. */
	labelDy: -6,
	/** v12's `<marker>`: viewBox `0 0 10 10`, `refX 9`, `refY 5`, `markerWidth 6` stroke widths. */
	markerBox: 10,
	markerRefX: 9,
	markerRefY: 5,
	markerWidth: 6
};
/** The title (renderer :424-433, styles.ts :88). */
const TITLE = {
	/** Its centre is half the padding above the canvas. */
	paddingShare: -.5,
	/** `domainFontSize + 2`. */
	sizeDelta: 2
};
/** Font sizes and weights relative to the theme lengths (styles.ts :37-88). */
const FONTS = {
	/** Subtitles and transition labels are `itemFontSize - 1`. */
	smallerDelta: -1,
	/** CSS weights: domain labels and the title are bold, the rest normal. */
	bold: 700,
	normal: 400
};
/** The confusion ellipse's outline (styles.ts :71). */
const ELLIPSE_STROKE_WIDTH = 1.5;
/** The fold and the horizon (`cynefinBoundaries.ts` :52-126; renderer :146). */
const WAVES = {
	segments: 7,
	/** Each point's jitter and each control point's offset, as multiples of the amplitude. */
	jitterSpan: 2,
	controlShare: 1.5,
	/** Fold: point `i` draws `rand(seed + 17i)`, its control `rand(seed + 31i + 7)`. */
	foldJitterStep: 17,
	foldControlStep: 31,
	foldControlOffset: 7,
	/** Horizon: seeded `seed + 100`, then `23i` and `37i + 11`. */
	horizonSeedOffset: 100,
	horizonJitterStep: 23,
	horizonControlStep: 37,
	horizonControlOffset: 11
};
/** The cliff, an S from the centre down to the bottom edge (`cynefinBoundaries.ts` :135-151). */
const CLIFF = {
	/** Its amplitude, of the width. */
	amplitude: .03,
	/** It starts half way down. */
	top: .5,
	/** The two cubic segments: control and end points as [x factor of the amplitude, y share]. */
	first: [
		[1, .2],
		[-1.5, .55],
		[.5, .75]
	],
	second: [
		[-1, .85],
		[.3, .95],
		[0, 1]
	]
};
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/layout/random.js
/**
* v12's boundary randomness, ported exactly (`cynefinBoundaries.ts` :5-41, `mermaid@12.2.0`).
* The numbers here are the PRNG's bit-mixing constants, not lengths, so the layout-literals
* spec skips this file.
*/
/**
* One mulberry32 step used as a hash: a value in [0, 1) for `seed`. Stateless, as in v12; the
* `| 0` truncates a fractional seed and wraps it to int32.
*/
function seededRandom(seed) {
	let t = seed + 0x6d2b79f5 | 0;
	t = Math.imul(t ^ t >>> 15, t | 1);
	t ^= t + Math.imul(t ^ t >>> 7, t | 61);
	return ((t ^ t >>> 14) >>> 0) / 4294967296;
}
/** Java's `String.hashCode` (`h * 31 + c`, int32). It can return 0, which is then the seed. */
function hashString(str) {
	let hash = 0;
	for (let i = 0; i < str.length; i++) {
		hash = (hash << 5) - hash + str.charCodeAt(i);
		hash |= 0;
	}
	return hash;
}
/**
* The seed the boundaries are drawn with: a finite non-zero `seed` as it is, otherwise
* `hashString(idPrefix)` (D362; v12 hashed the SVG element id).
*/
function resolveSeed(seed, idPrefix) {
	return Number.isFinite(seed) && seed !== 0 ? seed : hashString(idPrefix);
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/layout/boundaries.js
/**
* The fold, the horizon, the cliff and the confusion ellipse, as v12's `cynefinBoundaries.ts`
* computes them (:52-169, `mermaid@12.2.0`), returned as points instead of path strings. Each
* number is computed with v12's operations in v12's order, so after `num()` rounding the paths
* equal v12's (`packages/conformance/src/cynefin/boundaries.spec.ts`).
*/
/** Alternating control directions: up (or right) on even segments. */
const direction = (i) => i % 2 === 0 ? 1 : -1;
/**
* The fold: the vertical boundary at `width / 2`, top to bottom, in 7 cubic segments. Point `i`
* jitters by `rand(seed + 17i)·2a − a`; both control points sit at the segment's middle height,
* offset by `1.5a · ±1 · rand(seed + 31i + 7)`. Amplitude 0 gives straight cubic segments.
*/
function foldCurve(width, height, seed, amplitude) {
	const cx = width / 2;
	const step = height / WAVES.segments;
	const points = [];
	for (let i = 0; i <= WAVES.segments; i++) {
		const jitter = seededRandom(seed + i * WAVES.foldJitterStep) * amplitude * WAVES.jitterSpan - amplitude;
		points.push({
			x: cx + jitter,
			y: i * step
		});
	}
	const segments = [];
	for (let i = 0; i < WAVES.segments; i++) {
		const p0 = points[i];
		const p1 = points[i + 1];
		const midY = (p0.y + p1.y) / 2;
		const offset = amplitude * WAVES.controlShare * direction(i) * seededRandom(seed + i * WAVES.foldControlStep + WAVES.foldControlOffset);
		segments.push({
			c1: {
				x: p0.x + offset,
				y: midY
			},
			c2: {
				x: p1.x - offset,
				y: midY
			},
			to: p1
		});
	}
	return {
		from: points[0],
		segments
	};
}
/**
* The horizon: the horizontal boundary at `height / 2`, left to right. v12's renderer seeds it
* with `seed + 100`, then `23i` and `37i + 11`; the control points share the segment's middle x.
*/
function horizonCurve(width, height, seed, amplitude) {
	const s = seed + WAVES.horizonSeedOffset;
	const cy = height / 2;
	const step = width / WAVES.segments;
	const points = [];
	for (let i = 0; i <= WAVES.segments; i++) {
		const jitter = seededRandom(s + i * WAVES.horizonJitterStep) * amplitude * WAVES.jitterSpan - amplitude;
		points.push({
			x: i * step,
			y: cy + jitter
		});
	}
	const segments = [];
	for (let i = 0; i < WAVES.segments; i++) {
		const p0 = points[i];
		const p1 = points[i + 1];
		const midX = (p0.x + p1.x) / 2;
		const offset = amplitude * WAVES.controlShare * direction(i) * seededRandom(s + i * WAVES.horizonControlStep + WAVES.horizonControlOffset);
		segments.push({
			c1: {
				x: midX,
				y: p0.y + offset
			},
			c2: {
				x: midX,
				y: p1.y - offset
			},
			to: p1
		});
	}
	return {
		from: points[0],
		segments
	};
}
/**
* The cliff: not seeded. An S from the centre to the bottom edge with amplitude `0.03·width`,
* in two cubic segments.
*/
function cliffCurve(width, height) {
	const cx = width / 2;
	const top = height * CLIFF.top;
	const amplitude = width * CLIFF.amplitude;
	const at = ([fx, fy]) => ({
		x: cx + amplitude * fx,
		y: top + (height - top) * fy
	});
	const [a, b, c] = CLIFF.first;
	const [d, e, f] = CLIFF.second;
	return {
		from: {
			x: cx,
			y: top
		},
		segments: [{
			c1: at(a),
			c2: at(b),
			to: at(c)
		}, {
			c1: at(d),
			c2: at(e),
			to: at(f)
		}]
	};
}
/** The confusion ellipse: centred on the canvas, radii `0.15·width` and `0.15·height`. */
function confusionEllipse(width, height) {
	return {
		center: {
			x: width / 2,
			y: height / 2
		},
		rx: width * CANVAS.ellipseRadius,
		ry: height * CANVAS.ellipseRadius,
		strokeWidth: ELLIPSE_STROKE_WIDTH
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/theme/lengths.js
/** The cynefin lengths of `theme`. */
function cynefinThemeLengths(theme) {
	return {
		domainFontSize: theme.number("cynefinDomainFontSize"),
		itemFontSize: theme.number("cynefinItemFontSize"),
		boundaryWidth: theme.number("cynefinBoundaryWidth"),
		cliffWidth: theme.number("cynefinCliffWidth"),
		arrowWidth: theme.number("cynefinArrowWidth")
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/generated/config-defaults.js
/** Defaults of the `cynefin` config section. */
const cynefinConfigDefaults = {
	"useMaxWidth": true,
	"width": 800,
	"height": 600,
	"padding": 40,
	"showDomainDescriptions": true,
	"boundaryAmplitude": 8,
	"seed": 0
};
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/layout/config.js
/** Every key of the generated defaults is set: the schema gives each one a `default`. */
const GIVEN = cynefinConfigDefaults;
/**
* The `cynefin` config defaults (`pnpm gen:config` from `config.schema.yaml`
* `CynefinDiagramConfig`, the plugin's `configDefaults`) and the schema's bounds, which the
* generated defaults do not carry. An invalid value falls back to its default (D366).
*/
const D = {
	width: GIVEN.width,
	height: GIVEN.height,
	padding: GIVEN.padding,
	showDomainDescriptions: GIVEN.showDomainDescriptions,
	boundaryAmplitude: GIVEN.boundaryAmplitude,
	seed: GIVEN.seed,
	/** `width` and `height` are at least 1, `padding` at least 0. */
	minSize: 1,
	minPadding: 0,
	/** `boundaryAmplitude` lies in [0, 50]. */
	minAmplitude: 0,
	maxAmplitude: 50
};
const CODE = "CYNEFIN_CONFIG_INVALID";
function shown(value) {
	if (typeof value === "string") return `"${value}"`;
	if (typeof value === "object" && value !== null) return JSON.stringify(value);
	return String(value);
}
/** The layout's options from the resolved `cynefin` section, each checked. */
function cynefinOptions(section, warn) {
	const given = section ?? {};
	/** One warning: `key`'s value is not `wants`, so `used` is drawn (the default, or clamped). */
	const invalid = (key, wants, used, clamped = false) => warn({
		code: CODE,
		message: `cynefin.${key} is ${shown(given[key])}, not ${wants}; using ${clamped ? "" : "the default "}${used}`,
		path: `cynefin.${key}`
	});
	/**
	* A size: a finite number of at least `min` whose canvas, `size + 2 · padding` on both axes,
	* stays finite even scaled by the layout's largest factor (`CANVAS.headroom`), so no sum or
	* product the layout and its bounds compute overflows to Infinity or NaN (D366).
	*/
	const size = (key, min, fits) => {
		const v = given[key];
		if (v === void 0) return D[key];
		const wants = `a number of ${min} or more`;
		if (typeof v !== "number" || !Number.isFinite(v) || v < min) invalid(key, wants, D[key]);
		else if (!fits(v)) invalid(key, `${wants} that keeps the canvas finite`, D[key]);
		else return v;
		return D[key];
	};
	const fits = (w, h, p) => Number.isFinite((w + 2 * p) * CANVAS.headroom) && Number.isFinite((h + 2 * p) * CANVAS.headroom);
	const width = size("width", D.minSize, (v) => fits(v, D.height, D.padding));
	const height = size("height", D.minSize, (v) => fits(D.width, v, D.padding));
	const padding = size("padding", D.minPadding, (v) => fits(width, height, v));
	const amplitude = () => {
		const v = given.boundaryAmplitude;
		if (v === void 0) return D.boundaryAmplitude;
		const wants = `a number from ${D.minAmplitude} to ${D.maxAmplitude}`;
		if (typeof v !== "number" || Number.isNaN(v)) {
			invalid("boundaryAmplitude", wants, D.boundaryAmplitude);
			return D.boundaryAmplitude;
		}
		const clamped = Math.min(D.maxAmplitude, Math.max(D.minAmplitude, v));
		if (clamped !== v) invalid("boundaryAmplitude", wants, clamped, true);
		return clamped;
	};
	const seed = () => {
		const v = given.seed;
		if (v === void 0) return D.seed;
		if (typeof v === "number" && Number.isFinite(v)) return v;
		invalid("seed", "a finite number", D.seed);
		return D.seed;
	};
	const show = given.showDomainDescriptions;
	return {
		width,
		height,
		padding,
		showDomainDescriptions: show === void 0 ? D.showDomainDescriptions : Boolean(show),
		boundaryAmplitude: amplitude(),
		seed: seed()
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/layout/geometry.js
/** The [min, max] of one coordinate of a cubic Bézier with these four values. */
function cubicRange(p0, p1, p2, p3) {
	let lo = Math.min(p0, p3);
	let hi = Math.max(p0, p3);
	const a0 = -p0 + 3 * p1 - 3 * p2 + p3;
	const b0 = 2 * (p0 - 2 * p1 + p2);
	const c0 = p1 - p0;
	const scale = Math.max(Math.abs(a0), Math.abs(b0), Math.abs(c0));
	const roots = [];
	if (scale > 0) {
		const [a, b, c] = [
			a0 / scale,
			b0 / scale,
			c0 / scale
		];
		if (a === 0) roots.push(-c / b);
		else {
			const disc = b * b - 4 * a * c;
			if (disc >= 0) {
				const s = Math.sqrt(disc);
				roots.push((-b + s) / (2 * a), (-b - s) / (2 * a));
			}
		}
	}
	for (const t of roots) {
		if (!(t > 0 && t < 1)) continue;
		const u = 1 - t;
		const v = u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
		lo = Math.min(lo, v);
		hi = Math.max(hi, v);
	}
	return [lo, hi];
}
/** The [min, max] of one coordinate of a quadratic Bézier. */
function quadRange(p0, p1, p2) {
	let lo = Math.min(p0, p2);
	let hi = Math.max(p0, p2);
	const d = p0 - 2 * p1 + p2;
	if (d !== 0) {
		const t = (p0 - p1) / d;
		if (t > 0 && t < 1) {
			const u = 1 - t;
			const v = u * u * p0 + 2 * u * t * p1 + t * t * p2;
			lo = Math.min(lo, v);
			hi = Math.max(hi, v);
		}
	}
	return [lo, hi];
}
const rectOf = ([x0, x1], [y0, y1]) => ({
	x: x0,
	y: y0,
	width: x1 - x0,
	height: y1 - y0
});
/** The box of a cubic curve. */
function cubicBox(curve) {
	const box = new RectUnion();
	let p = curve.from;
	for (const s of curve.segments) {
		box.add(rectOf(cubicRange(p.x, s.c1.x, s.c2.x, s.to.x), cubicRange(p.y, s.c1.y, s.c2.y, s.to.y)));
		p = s.to;
	}
	if (curve.segments.length === 0) box.add({
		...p,
		width: 0,
		height: 0
	});
	return box.rect();
}
/** The box of a quadratic curve. */
function quadBox(start, control, end) {
	return rectOf(quadRange(start.x, control.x, end.x), quadRange(start.y, control.y, end.y));
}
/** `curve` with every point's y passed through `f`: a curve moved or stretched vertically. */
function mapY(curve, f) {
	const at = (p) => ({
		x: p.x,
		y: f(p.y)
	});
	return {
		from: at(curve.from),
		segments: curve.segments.map((s) => ({
			c1: at(s.c1),
			c2: at(s.c2),
			to: at(s.to)
		}))
	};
}
/** The box of some points. */
function pointsBox(points) {
	const box = new RectUnion();
	for (const p of points) box.add({
		...p,
		width: 0,
		height: 0
	});
	return box.rect();
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/layout/layout.js
/** v12's drawing order of the quadrants (:119), and of every domain's items (:233). */
const QUADRANTS = [
	"complex",
	"complicated",
	"chaotic",
	"clear"
];
const DOMAINS = [...QUADRANTS, "confusion"];
/** Lays out a cynefin diagram in px. */
function layoutCynefin(model, ctx) {
	const o = cynefinOptions(ctx.config.cynefin, (w) => ctx.warn(w));
	const lengths = cynefinThemeLengths(ctx.theme);
	const env = environment(o, lengths, ctx);
	const declared = new Map(model.domains.map((d) => [d.name, d]));
	const lists = itemLabels(env, declared);
	const rows = rowsOf(env, lists);
	const canvas = canvasOf(o, declared, rows);
	const seed = resolveSeed(o.seed, ctx.idPrefix);
	const boundaries = boundariesOf(o, seed, rows);
	const { labels, subtitles } = fixedTexts(env, canvas);
	const { items, overflow } = badges(env, canvas, declared, lists);
	const transitions = model.transitions.flatMap((t) => transition(env, canvas, t, lengths));
	const title = model.title ? titleOf(env, model.title) : void 0;
	const strokes = {
		boundary: lengths.boundaryWidth,
		cliff: lengths.cliffWidth,
		arrow: lengths.arrowWidth,
		item: BADGES.strokeWidth
	};
	const drawn = {
		width: o.width,
		height: rows.top + rows.bottom,
		padding: o.padding,
		offset: {
			x: o.padding,
			y: o.padding
		},
		showDomainDescriptions: o.showDomainDescriptions,
		seed,
		quadrants: canvas.quadrants,
		confusion: canvas.confusion,
		boundaries,
		strokes,
		labels,
		subtitles,
		items,
		...overflow ? { overflow } : {},
		transitions,
		...title ? { title } : {},
		fonts: env.fonts
	};
	const bounds = boundsOf(drawn);
	return {
		...drawn,
		bounds,
		viewBox: {
			...bounds,
			x: bounds.x + o.padding,
			y: bounds.y + o.padding
		}
	};
}
function environment(o, lengths, ctx) {
	const family = ctx.theme.value("fontFamily");
	const font = (size, weight, style = "normal") => ({
		family,
		size,
		weight,
		style
	});
	const key = (f) => ({
		family: f.family,
		size: f.size,
		weight: f.weight
	});
	const bits = (f) => f.style === "italic" ? Style.Italic : 0;
	const smaller = lengths.itemFontSize + FONTS.smallerDelta;
	const inline = ctx.inline ? { inline: ctx.inline } : {};
	return {
		o,
		fonts: {
			label: font(lengths.domainFontSize, FONTS.bold),
			subtitle: font(smaller, FONTS.normal, "italic"),
			item: font(lengths.itemFontSize, FONTS.normal),
			transition: font(smaller, FONTS.normal),
			title: font(lengths.domainFontSize + TITLE.sizeDelta, FONTS.bold)
		},
		plain: (text, f) => layoutLabel(text, key(f), 1e400, ctx.measurer, { style: bits(f) }),
		rich: (text, f, markdown = false) => {
			const written = markdown ? text.slice(1, -1) : text;
			const source = readLabel(written, { markdown }, {
				config: ctx.config,
				warn: ctx.warn,
				...inline
			});
			const options = {
				...inline,
				...source,
				style: bits(f)
			};
			return layoutLabel(source.text, key(f), 1e400, ctx.measurer, options);
		}
	};
}
function itemLabels(env, declared) {
	const lists = /* @__PURE__ */ new Map();
	for (const name of DOMAINS) {
		const items = declared.get(name)?.items ?? [];
		if (items.length > 0) lists.set(name, drawnItems(name, items).map((item) => env.rich(item.label, env.fonts.item, item.markdown)));
	}
	return lists;
}
/**
* Each row is half the canvas, as in v12, or taller when a quadrant's list runs past it (D617):
* then it reaches to where the list's next badge would start. The texts keep their place under
* the row's top edge, so only what lies below a grown row moves.
*/
function rowsOf(env, lists) {
	const hh = env.o.height / 2;
	const row = (names) => {
		let height = hh;
		for (const name of names) {
			const labels = lists.get(name);
			if (!labels) continue;
			let end = hh / 2 + firstBadgeTop(name, env.o.showDomainDescriptions);
			for (const text of labels) end += BADGES.height + extraLines(text) + BADGES.gap;
			if (end > height) height = end;
		}
		return height;
	};
	return {
		top: row(["complex", "complicated"]),
		bottom: row(["chaotic", "clear"])
	};
}
/**
* The fold, the horizon and the cliff (:146) of v12's canvas, moved to the rows: the fold spans
* the canvas, the horizon follows the upper row's bottom edge and the cliff spans the lower row.
*/
function boundariesOf(o, seed, rows) {
	const hh = o.height / 2;
	const fold = foldCurve(o.width, rows.top + rows.bottom, seed, o.boundaryAmplitude);
	const horizon = horizonCurve(o.width, o.height, seed, o.boundaryAmplitude);
	const cliff = cliffCurve(o.width, o.height);
	if (rows.top === hh && rows.bottom === hh) return {
		fold,
		horizon,
		cliff
	};
	return {
		fold,
		horizon: mapY(horizon, (y) => y - hh + rows.top),
		cliff: mapY(cliff, (y) => rows.top + (y - hh) * (rows.bottom / hh))
	};
}
/**
* The canvas (:40-50, :158): four quadrants of half the width in two rows (`rowsOf`), each
* centred on its quarter point of v12's canvas, at the top of a row that grew; the ellipse on
* the horizon.
*/
function canvasOf(o, declared, rows) {
	const hw = o.width / 2;
	const hh = o.height / 2;
	const astOf = (name) => {
		const d = declared.get(name);
		return d ? { ast: d.ast } : {};
	};
	const upper = {
		y: 0,
		height: rows.top
	};
	const lower = {
		y: rows.top,
		height: rows.bottom
	};
	const corner = {
		complex: {
			x: 0,
			...upper
		},
		complicated: {
			x: hw,
			...upper
		},
		chaotic: {
			x: 0,
			...lower
		},
		clear: {
			x: hw,
			...lower
		}
	};
	const quadrants = QUADRANTS.map((name) => {
		const { x, y, height } = corner[name];
		return {
			name,
			x,
			y,
			width: hw,
			height,
			center: {
				x: x + hw / 2,
				y: y + hh / 2
			},
			...astOf(name)
		};
	});
	const ellipse = confusionEllipse(o.width, o.height);
	const confusion = {
		...ellipse,
		center: {
			x: ellipse.center.x,
			y: rows.top
		},
		...astOf("confusion")
	};
	return {
		quadrants,
		confusion,
		center: (name) => name === "confusion" ? confusion.center : quadrants[QUADRANTS.indexOf(name)].center
	};
}
/** Domain names and subtitles (:168-225), centred on their anchors. */
function fixedTexts(env, canvas) {
	const desc = env.o.showDomainDescriptions;
	const fixed = (domain, text, x, y) => ({
		domain,
		...centered(text, x, y)
	});
	const name = (d) => env.plain(domainTitle(d), env.fonts.label);
	const sub = (text) => env.plain(text, env.fonts.subtitle);
	const { x: ex, y: ey } = canvas.confusion.center;
	const labels = canvas.quadrants.map(({ name: d, center: { x, y } }) => fixed(d, name(d), x, y + (desc ? LABELS.quadrantLabelDy : 0)));
	labels.push(fixed("confusion", name("confusion"), ex, ey + (desc ? LABELS.confusionLabelDy : 0)));
	if (!desc) return {
		labels,
		subtitles: []
	};
	const subtitles = canvas.quadrants.flatMap(({ name: d, center: { x, y } }) => [fixed(d, sub(DOMAIN_META[d].model), x, y + LABELS.modelDy), fixed(d, sub(DOMAIN_META[d].practice), x, y + LABELS.practiceDy)]);
	subtitles.push(fixed("confusion", sub(DOMAIN_META.confusion.practice), ex, ey + LABELS.disorderDy));
	return {
		labels,
		subtitles
	};
}
/** Where a domain's first badge starts, under its centre (:255-258). */
function firstBadgeTop(name, desc) {
	if (name === "confusion") return desc ? BADGES.confusionTop : BADGES.confusionTopBare;
	return desc ? BADGES.quadrantTop : BADGES.quadrantTopBare;
}
/**
* The items a domain draws a badge for: all of them, but only confusion's first
* `BADGES.maxConfusion`; a `+N more` badge stands for the rest (:300-348).
*/
function drawnItems(name, items) {
	return name === "confusion" ? items.slice(0, BADGES.maxConfusion) : items;
}
/** Item badges (:229-348): centred on the domain, stepping down; confusion shows three. */
function badges(env, canvas, declared, lists) {
	const items = [];
	let overflow;
	for (const name of DOMAINS) {
		const domain = declared.get(name);
		const labels = lists.get(name);
		if (!domain || !labels) continue;
		const c = canvas.center(name);
		const shown = drawnItems(name, domain.items);
		let top = c.y + firstBadgeTop(name, env.o.showDomainDescriptions);
		const badge = (text) => {
			const width = text.width + BADGES.paddingX * 2;
			const height = BADGES.height + extraLines(text);
			const box = {
				domain: name,
				x: c.x - width / 2,
				y: top,
				width,
				height
			};
			top += height + BADGES.gap;
			return {
				...box,
				label: centered(text, c.x, box.y + height / 2),
				radius: BADGES.radius
			};
		};
		shown.forEach((item, index) => {
			items.push({
				...badge(labels[index]),
				ast: item.ast,
				index,
				id: item.label
			});
		});
		const count = domain.items.length - shown.length;
		if (count > 0) overflow = {
			...badge(env.plain(`+${count} more`, env.fonts.item)),
			count
		};
	}
	return overflow ? {
		items,
		overflow
	} : { items };
}
/**
* A transition (:350-419): a quadratic curve centre to centre, its control point the midpoint
* plus the left normal times 0.15 of the length; none for a self-loop (the parser drops them,
* D365, and v12's renderer skips any that remain).
*/
function transition(env, canvas, t, lengths) {
	if (t.from === t.to) return [];
	const start = canvas.center(t.from);
	const end = canvas.center(t.to);
	const dx = end.x - start.x;
	const dy = end.y - start.y;
	const len = Math.hypot(dx, dy);
	const bend = len * ARROWS.bend;
	const nx = len === 0 ? 0 : -dy / len;
	const ny = len === 0 ? 0 : dx / len;
	const control = {
		x: (start.x + end.x) / 2 + nx * bend,
		y: (start.y + end.y) / 2 + ny * bend
	};
	const head = arrowhead(control, end, lengths.arrowWidth);
	const line = {
		from: t.from,
		to: t.to,
		ast: t.ast,
		start,
		control,
		end,
		head
	};
	if (!t.label) return [line];
	const text = env.rich(t.label, env.fonts.transition, t.markdown);
	const y = control.y + ARROWS.labelDy - text.baseline - extraLines(text);
	const label = {
		x: control.x - text.width / 2,
		y,
		width: text.width,
		height: text.height,
		text
	};
	return [{
		...line,
		label
	}];
}
/** The title (:424-433): centred half the padding above the canvas; more lines grow up. */
function titleOf(env, title) {
	const text = env.rich(title, env.fonts.title);
	const y = env.o.padding * TITLE.paddingShare + text.lineHeight / 2 - text.height;
	return {
		x: env.o.width / 2 - text.width / 2,
		y,
		width: text.width,
		height: text.height,
		text
	};
}
/** v12's viewBox in content space, grown over everything drawn, strokes included (D361). */
function boundsOf(l) {
	const { padding: p, strokes, confusion: e } = l;
	const box = new RectUnion();
	box.add({
		x: -p,
		y: -p,
		width: l.width + 2 * p,
		height: l.height + 2 * p
	});
	for (const q of l.quadrants) box.add(q);
	const ellipse = {
		x: e.center.x - e.rx,
		y: e.center.y - e.ry,
		width: 2 * e.rx,
		height: 2 * e.ry
	};
	box.add(growRect(ellipse, e.strokeWidth / 2));
	box.add(growRect(cubicBox(l.boundaries.fold), strokes.boundary / 2));
	box.add(growRect(cubicBox(l.boundaries.horizon), strokes.boundary / 2));
	box.add(growRect(cubicBox(l.boundaries.cliff), strokes.cliff / 2));
	for (const t of [...l.labels, ...l.subtitles]) box.add(t);
	for (const b of l.overflow ? [...l.items, l.overflow] : l.items) {
		box.add(growRect(b, strokes.item / 2));
		box.add(b.label);
	}
	for (const t of l.transitions) {
		box.add(growRect(quadBox(t.start, t.control, t.end), strokes.arrow / 2));
		box.add(pointsBox(t.head));
		if (t.label) box.add(t.label);
	}
	if (l.title) box.add(l.title);
	return box.rect();
}
/**
* v12's marker (:356-367) as a triangle: the `M 0 0 L 10 5 L 0 10 z` head in a 10 × 10 box,
* `markerWidth 6` stroke widths wide, its `refX 9, refY 5` point on the curve's end, oriented
* along the end tangent (`orient: auto`). The line is not shortened.
*/
function arrowhead(control, end, strokeWidth) {
	const dx = end.x - control.x;
	const dy = end.y - control.y;
	const len = Math.hypot(dx, dy);
	const ux = len === 0 ? 1 : dx / len;
	const uy = len === 0 ? 0 : dy / len;
	const unit = ARROWS.markerWidth * strokeWidth / ARROWS.markerBox;
	const at = (mx, my) => {
		const along = (mx - ARROWS.markerRefX) * unit;
		const across = (my - ARROWS.markerRefY) * unit;
		return {
			x: end.x + along * ux - across * uy,
			y: end.y + along * uy + across * ux
		};
	};
	return [
		at(0, 0),
		at(ARROWS.markerBox, ARROWS.markerRefY),
		at(0, ARROWS.markerBox)
	];
}
/** A label centred on (`cx`, `cy`). */
function centered(text, cx, cy) {
	const { width, height } = text;
	return {
		x: cx - width / 2,
		y: cy - height / 2,
		width,
		height,
		text
	};
}
/** How much taller than one line a label is: 0 for one line, or none. */
function extraLines(text) {
	return Math.max(0, text.height - text.lineHeight);
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/model.js
/**
* The five fixed domains, in the order of v12's `DOMAIN_NAME` terminal
* (`complex|complicated|clear|chaotic|confusion`; none is a prefix of another). The one list the
* lexer, the parser and its messages read.
*/
const CYNEFIN_DOMAIN_NAMES = [
	"complex",
	"complicated",
	"clear",
	"chaotic",
	"confusion"
];
const T = {
	/** The `cynefin-beta:` header, a plain literal: anything may follow it. */
	HeaderColon: 16,
	/** The `cynefin-beta` header, followed by `%%`, a blank or the end. */
	Header: 17,
	/** `-->`. */
	Arrow: 18,
	Colon: 19,
	/** `complex`, `complicated`, `clear`, `chaotic` or `confusion`, with no word boundary. */
	DomainName: 20,
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
	AccDescr: 21,
	/** `accTitle: …` to `%%` or the line end, with the blanks before it. */
	AccTitle: 22,
	/** `title …` to `%%` or the line end, with the blanks before it. */
	Title: 23,
	/** A `"…"` or `'…'` string; `\` escapes any character but a line end. */
	String: 24,
	/** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
	Yaml: 25
};
/**
* Trivia for the cynefin parser: the shared trivia kinds and {@link T.Yaml}. In-text `%%`
* comments are `Kind.Comment` and `%%{…}%%` directives `Kind.Directive`, like the spans v12
* removed before lexing.
*/
const CYNEFIN_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml);
T.HeaderColon, T.Header, T.Arrow, T.Colon, T.DomainName, T.AccDescr, T.AccTitle, T.Title, T.String, Kind.Newline, T.Yaml, Kind.Directive, Kind.Comment, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/parser/lexer.js
/**
* Cynefin lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`, built
* from `cynefin.langium` and `common.langium`), in its order (parser-method §1, D213):
*
*   `cynefin-beta:`, `cynefin-beta`, `-->`, `:`, DOMAIN_NAME, ACC_DESCR, ACC_TITLE, TITLE,
*   STRING, NEWLINE, WHITESPACE (skipped), YAML, DIRECTIVE, SINGLE_LINE_COMMENT (hidden).
*
* Chevrotain facts it reproduces: the first rule in order wins (no longest match, no rule here
* has a longer alternative), so `complexity` is DOMAIN_NAME `complex` and then an error, and
* `cynefin-beta:` wins over `cynefin-beta`; `\s`/`\S` are JS's; `[^\n\r]` stops at LF and CR
* only. Where no rule matches it writes one `Error` token over the characters up to the next
* offset where one does, as Chevrotain skips them.
*
* Like the other v13 lexers it lexes the text v12 lexed (pitfall 1): the source view
* ({@link sourceView}) cuts the comment lines, directives and dropped `;` v12 removed, and
* marks the tag quotes it turned into `'`; every token maps back to its range in the source,
* which is never rewritten, and each removed span is a trivia token in source order. v12 turned
* CRLF and CR into LF; here a CRLF is one line break and a lone CR is one, as LF would be.
* Entities need nothing: v12's placeholders lex as the `#…;` they replace.
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5): v12's directive rule is quadratic on
* many unclosed `%%{` in one text (each one searches the rest of the text for `}%%`); here a
* string, `accDescr {…}`, YAML or directive scan that failed is not repeated for a start it
* covered.
*/
const HEADERS$1 = ["cynefin-beta", "cynefin"];
/** The shared terminals' kinds, and about how many characters one token takes. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	string: T.String,
	yaml: T.Yaml,
	charsPerToken: 8
};
/**
* Lex the cynefin body `src[from…]`. `view` comes from {@link sourceView} (default options:
* v12's cynefin ran every shared rewrite).
*/
function lex(src, from, view, options = {}) {
	return new CynefinLexer(src, from, view, OPTIONS, options.verbatim === true).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var CynefinLexer = class extends RuleLexer {
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const { text } = this;
		const c = text.charCodeAt(p);
		let e = c === 99 ? this.header(p) : -1;
		if (e < 0 && c === 45 && text.startsWith("-->", p)) e = this.match(T.Arrow, p + 3);
		if (e < 0 && c === 58) e = this.match(T.Colon, p + 1);
		if (e < 0 && c === 99) e = this.domainName(p);
		if (e < 0) e = this.accessibility(p);
		if (e < 0 && (c === 34 || c === 39)) e = this.string(p, c);
		return e < 0 ? this.tail(p, c) : e;
	}
	/** `cynefin(?:-beta)?:` (a plain literal), else `cynefin(?:-beta)?(?:(?=%%)|(?!\S))` (D946). */
	header(p) {
		const { text } = this;
		for (const h of HEADERS$1) {
			if (!text.startsWith(h, p)) continue;
			const q = p + h.length;
			const c = text.charCodeAt(q);
			if (c === 58) return this.match(T.HeaderColon, q + 1);
			if (q >= this.n || isSpace(c) || c === 37 && text.charCodeAt(q + 1) === 37) return this.match(T.Header, q);
		}
		return -1;
	}
	/** DOMAIN_NAME: `complex|complicated|clear|chaotic|confusion`, with no boundary after it. */
	domainName(p) {
		for (const name of CYNEFIN_DOMAIN_NAMES) if (this.text.startsWith(name, p)) return this.match(T.DomainName, p + name.length);
		return -1;
	}
	tail = commonTrivia(this.text, this.match.bind(this), this.directiveOrComment.bind(this), this.yaml.bind(this));
};
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/parser/parser.js
/**
* Cynefin parser: recursive descent over the significant {@link lex} tokens (gated against
* v12's Langium lexer, #461), producing a {@link CynefinModel}, the typed AST, symbols,
* statement spans and diagnostics (DESIGN §4.2, spec #423).
*
* The grammar is v12's `cynefin.langium` (with `common.langium`), ported rule for rule;
* `grammar/cynefin.ebnf` is the normative form:
*
*     Cynefin: NEWLINE* ("cynefin-beta" | "cynefin-beta:") NEWLINE*
*              (TitleAndAccessibilities | DomainBlock | Transition | NEWLINE)*
*     DomainBlock: DOMAIN_NAME NEWLINE* (STRING NEWLINE*)*
*     Transition: DOMAIN_NAME "--\>" DOMAIN_NAME (":" STRING)? EOL
*     TitleAndAccessibilities: ((ACC_DESCR | ACC_TITLE | TITLE) EOL)+
*     EOL: NEWLINE+ | EOF
*
* so it accepts and rejects what v12's parser does. A domain name followed by `-->` starts a
* transition, any other a block (Langium's lookahead). Unlike v12 it does not stop at the first
* error: it reports it, skips to the next line break and carries on (R-PARSE-4); items right
* after the failed line still join the block before it, so one error gives one diagnostic.
* Every lexer error is reported, also one in the rest of a line it skips, as v12's lexer
* reported each; a parse error is reported once per line.
*
* With `probe` (R-LANG-7, D95, #470) the rules also record what they would accept at that offset,
* at the same decision points as their `fail` lists, for completion; nothing else changes.
*
* Two warnings, one per parse each (D226): `CYNEFIN_DUPLICATE_DOMAIN` names the blocks a later
* block of the same domain replaced (D364), `CYNEFIN_SELF_LOOP` the `x --> x` transitions the
* model leaves out (D365).
*/
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
const HEADER = [T.Header, T.HeaderColon];
const DOC = [
	T.DomainName,
	...TEXT,
	Kind.Newline,
	Kind.EOF
];
const LINE_END = [Kind.Newline, Kind.EOF];
/** Before the header: line breaks, then `cynefin-beta`. */
const HEAD = [...HEADER, Kind.Newline];
/** Inside a block (after its name or an item, or at a later line start): an item too. */
const IN_BLOCK = [T.String, ...DOC];
/** After a transition's target: its label, or the line end. */
const AFTER_TARGET = [T.Colon, ...LINE_END];
/** Where recovery resumes (R-PARSE-4). */
const BOUNDARY = kindSet(Kind.Newline, Kind.EOF);
/**
* Kinds a probe's cursor follows rather than extends: `:`, `-->`, and an item or label, which
* its closing quote ends (right after `"Probe"` another item may follow).
*/
const PROBE_FOLLOWS = kindSet(T.Colon, T.Arrow, T.String);
/** `title`, `accTitle` and `accDescr` by token kind. */
const TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
/** The domain names quoted and joined with `or`, for messages. */
const DOMAIN_LIST = formatExpected(CYNEFIN_DOMAIN_NAMES.map((n) => `\`${n}\``));
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`cynefin` (or `cynefin-beta`)", HEADER],
	[`a domain (${DOMAIN_LIST})`, [T.DomainName]],
	["an item such as `\"Probe\"`", [T.String]],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["`-->`", [T.Arrow]],
	["`:` and a label", [T.Colon]],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
const ONE_PER_LINE = "put each transition, title and accessibility statement on a line of its own";
const QUOTE_LABEL = "a transition label is quoted, as in `complex --> clear : \"Pattern found\"`";
/** Items after a failed line that no block owns (see `CynefinParser.open`). */
const STRAY = "stray";
/**
* `%`, `>`, `@` and `#` percent-encoded, as in every AST id (DESIGN §4.2), and so are the
* characters XML 1.0 cannot hold (C0 controls but tab, LF and CR; DEL; lone surrogates; U+FFFE,
* U+FFFF), which a label can carry through `\0`, `\b`, `\f`, `\v` or the source. Two hex digits
* up to U+007F, four above, so the encoding stays one-to-one.
*/
const esc = /* @__PURE__ */ idEscaper(`${ID_RESERVED}${ID_CONTROL}`);
/** Parse a cynefin diagram. Never throws: problems are error diagnostics. */
function parseCynefin(src, options = {}) {
	return new CynefinParser(src, options).parse();
}
const GRAMMAR = {
	lex,
	trivia: CYNEFIN_TRIVIA,
	probeFollows: PROBE_FOLLOWS,
	probeMode: /* @__PURE__ */ textProbeMode({
		texts: TEXTS,
		accDescr: T.AccDescr,
		string: T.String
	})
};
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var CynefinParser = class extends RuleParser {
	options;
	children = [];
	/** Every block of each domain, by name, in the order of each name's first block. */
	blocks = /* @__PURE__ */ new Map();
	transitions = [];
	selfLoops = [];
	/** The items and transitions read so far, in every block (the caps count them). */
	itemCount = 0;
	transitionCount = 0;
	/**
	* What items after the last statement belong to: the block it left open, or `STRAY` after a
	* line that failed outside a block. A failed line keeps it, so the items after it still join
	* the block before, or are skipped: one error, one diagnostic (pitfall 8).
	*/
	open;
	/** The last in-text value of each (v12's Langium assignments: the last one wins). */
	texts = {
		title: "",
		accTitle: "",
		accDescr: ""
	};
	constructor(src, options) {
		const given = options.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
		this.options = options;
	}
	parse() {
		const state = this.st;
		this.statement(() => this.header());
		this.document();
		this.warnDuplicates();
		this.warnSelfLoops();
		state.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
		const domains = [];
		for (const [name, nodes] of this.blocks) {
			const last = nodes[nodes.length - 1];
			if (!last) continue;
			const items = last.children.map((n) => Object.freeze({
				label: n.label,
				...n.markdown ? { markdown: n.markdown } : {},
				ast: n.id
			}));
			domains.push(Object.freeze({
				name,
				ast: last.id,
				items: Object.freeze(items)
			}));
		}
		return this.finish({
			domains: Object.freeze(domains),
			transitions: Object.freeze(this.transitions)
		}, this.texts, this.children, this.options);
	}
	/** The domain name token `j` holds; the lexer matches only the five. */
	domain(j) {
		const text = this.raw(j);
		const name = CYNEFIN_DOMAIN_NAMES.find((n) => n === text);
		if (name === void 0) throw new Error(`cynefin parser: \`${text}\` is not a domain name`);
		return name;
	}
	/** `t:<from>><to>`, then `#2`, `#3`, … for a parallel repeat (as edges, DESIGN §4.2). */
	edgeId(from, to) {
		const base = `t:${from}>${to}`;
		const n = (this.mentions.get(base) ?? 0) + 1;
		this.mentions.set(base, n);
		return n === 1 ? base : `${base}#${n}`;
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint) {
		const state = this.st;
		const where = this.range();
		if (this.kind() === Kind.Error) {
			this.badCharacters(this.i, hint);
			throw STOP;
		}
		state.diagnostics.unexpected("UNEXPECTED", where, EXPECTED.names(want), this.found(), void 0, hint ?? this.explain());
		throw STOP;
	}
	/**
	* Report the error token `j`, text no token rule matched: an unclosed string or `accDescr {`,
	* or stray characters.
	*/
	badCharacters(j, hint) {
		const state = this.st;
		const where = this.range(j);
		const text = this.raw(j);
		if (unclosedLabel(state.diagnostics, text, where)) return;
		if (unreadAccessibility(state.diagnostics, text, where)) return;
		const shown = text.length > 24 ? `${text.slice(0, 24)}…` : text;
		const why = hint ?? this.explainCharacters(text, j);
		state.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${why ? `; ${why}` : ""}.`, where);
	}
	/** Why stray characters are not cynefin, where a likely cause shows. */
	explainCharacters(text, j) {
		const lower = text.toLowerCase();
		const prev = j - 1;
		if (text === ";") return `\`;\` does not end a statement in a cynefin diagram: ${ONE_PER_LINE}`;
		if (/^\s/.test(text)) return "only spaces, tabs and line breaks separate words";
		if (this.kind(prev) === T.DomainName && this.t.end[prev] === this.t.start[j] && /^\w/.test(text)) return `a domain is one of ${DOMAIN_LIST}, with a blank or a line break after it`;
		if (CYNEFIN_DOMAIN_NAMES.some((n) => lower.startsWith(n) && !text.startsWith(n))) return `domain names are written in lower case: ${DOMAIN_LIST}`;
		if (CYNEFIN_DOMAIN_NAMES.some((n) => n.startsWith(text))) return `a domain is one of ${DOMAIN_LIST}`;
		if (text.startsWith("-")) return "a transition is written `complex --> clear`, with `-->`";
	}
	explain() {
		const k = this.kind();
		if (HEADER.includes(k)) return "a diagram has one `cynefin` (or `cynefin-beta`), at its start";
		if (k === T.Arrow) return "a transition starts with its domain, as in `complex --> clear`";
		if (k === T.Colon) return "only a transition takes `:` and a label, as in `complex --> clear : \"Pattern found\"`";
		if (k === T.String) return "an item goes after its domain, as in `complex \"Probe\"`";
	}
	/**
	* Skip to the next line break after an error (R-PARSE-4), reporting each lexer error in the
	* skipped text: the token that failed is reported already.
	*/
	recover() {
		this.probe?.freeze();
		const end = skipTo(this.t, this.i, BOUNDARY);
		for (let j = this.i + 1; j < end; j++) if (this.kind(j) === Kind.Error) this.badCharacters(j);
		this.i = end;
	}
	/** `NEWLINE* ("cynefin-beta" | "cynefin-beta:")` */
	header() {
		for (;;) {
			this.tested(HEAD);
			if (this.kind() !== Kind.Newline) break;
			this.i++;
		}
		const k = this.kind();
		if (!HEADER.includes(k)) this.fail(HEADER);
		const range = this.range(this.i++);
		this.st.statement("header", range);
		this.children.push({
			id: "header",
			type: "Header",
			range,
			colon: k === T.HeaderColon
		});
	}
	/** `(TitleAndAccessibilities | DomainBlock | Transition | NEWLINE)* EOF` */
	document() {
		for (;;) {
			this.tested(this.open === void 0 || this.open === STRAY ? DOC : IN_BLOCK);
			const k = this.kind();
			if (k === Kind.EOF) return;
			if (k === Kind.Newline) {
				this.i++;
				continue;
			}
			const open = this.open;
			this.open = void 0;
			if (k === T.DomainName) this.tested([T.Arrow], this.i + 1);
			this.statement(() => {
				if (k === T.DomainName && this.kind(this.i + 1) === T.Arrow) this.transition();
				else if (k === T.DomainName) this.block();
				else if (TEXT.includes(k)) this.text(k);
				else if (k === T.String && open !== void 0) {
					if (open === STRAY) this.i++;
					else this.items(open);
					this.open = open;
				} else {
					this.open = open ?? STRAY;
					this.fail(DOC);
				}
			});
		}
	}
	/** `EOL: NEWLINE+ | EOF` (the document loop takes the line breaks after the first). */
	eol() {
		this.tested(LINE_END);
		const k = this.kind();
		if (k === Kind.EOF) return;
		if (k === Kind.Newline) {
			this.i++;
			return;
		}
		const prev = this.i - 1;
		if (this.kind(prev) === T.Title && this.t.end[prev] === this.t.start[this.i]) this.fail(LINE_END, "write a blank between `title` and its text");
		this.fail(LINE_END, k === Kind.Error ? void 0 : ONE_PER_LINE);
	}
	/** `DomainBlock: DOMAIN_NAME NEWLINE* (STRING NEWLINE*)*` */
	block() {
		const j = this.i++;
		const name = this.domain(j);
		const nameRange = this.range(j);
		const base = `d:${name}`;
		const node = {
			id: this.id(base),
			type: "Domain",
			range: { ...nameRange },
			name,
			nameRange,
			children: []
		};
		const nodes = this.blocks.get(name);
		if (nodes) nodes.push(node);
		else this.blocks.set(name, [node]);
		this.st.symbol(name, "domain", nameRange, nodes ? "ref" : "def");
		this.children.push(node);
		const span = this.st.beginStatement("domain", nameRange.start);
		this.items(node);
		this.st.endStatement(span, node.range.end);
		this.open = node;
	}
	/** `(NEWLINE* STRING)*`: the items of `node`; the line breaks after the last are left. */
	items(node) {
		for (;;) {
			let j = this.i;
			this.tested(IN_BLOCK, j);
			while (this.kind(j) === Kind.Newline) this.tested(IN_BLOCK, ++j);
			if (this.kind(j) !== T.String) return;
			this.i = j + 1;
			const range = this.range(j);
			const raw = this.raw(j);
			const label = stringValue(raw);
			const id = this.id(`i:${node.name}/${esc(label)}`);
			const mark = isMarkdownString(raw) ? { markdown: true } : {};
			node.children.push({
				id,
				type: "Item",
				range,
				label,
				...mark
			});
			checkLimit(this.st.diagnostics, "maxNodes", ++this.itemCount, this.options.maxNodes, "items", range);
			node.range.end = range.end;
			this.st.statement("item", range);
		}
	}
	/** `Transition: DOMAIN_NAME "-->" DOMAIN_NAME (":" STRING)? EOL` */
	transition() {
		const fromToken = this.i;
		this.i += 2;
		const toToken = this.expect(T.DomainName, `a transition goes to a domain: ${DOMAIN_LIST}`);
		const from = this.domain(fromToken);
		const to = this.domain(toToken);
		const fromRange = this.range(fromToken);
		const toRange = this.range(toToken);
		const range = {
			start: fromRange.start,
			end: toRange.end
		};
		let label;
		let labelRange;
		let mark = {};
		this.tested(AFTER_TARGET);
		if (this.kind() === T.Colon) {
			this.i++;
			const labelToken = this.expect(T.String, QUOTE_LABEL);
			labelRange = this.range(labelToken);
			const raw = this.raw(labelToken);
			label = stringValue(raw);
			if (isMarkdownString(raw)) mark = { markdown: true };
			range.end = labelRange.end;
		}
		const node = {
			id: this.edgeId(from, to),
			type: "Transition",
			range,
			from,
			fromRange,
			to,
			toRange,
			...labelRange ? {
				label,
				...mark,
				labelRange
			} : {}
		};
		this.children.push(node);
		this.st.statement("transition", range);
		checkLimit(this.st.diagnostics, "maxEdges", ++this.transitionCount, this.options.maxEdges, "transitions", range);
		this.st.symbol(from, "domain", fromRange, "ref");
		this.st.symbol(to, "domain", toRange, "ref");
		if (from === to) this.selfLoops.push(node);
		else {
			const model = {
				from,
				to,
				ast: node.id,
				...label ? {
					label,
					...mark
				} : {}
			};
			this.transitions.push(Object.freeze(model));
		}
		this.eol();
	}
	/** `(ACC_DESCR | ACC_TITLE | TITLE) EOL` */
	text(k) {
		const j = this.i++;
		const statement = TEXTS[k];
		if (!statement) throw new Error(`cynefin parser: token kind ${k} is not a statement`);
		const { type, word } = statement;
		const range = withoutIndent(this.src, this.range(j));
		const text = this.texts[word] = textValue(type, this.raw(j));
		this.children.push({
			id: this.id(word),
			type,
			range,
			text
		});
		this.st.statement(word, range);
		this.eol();
	}
	/** D364: one warning naming every block a later block of its domain replaced. */
	warnDuplicates() {
		const replaced = [];
		const kept = [];
		for (const nodes of this.blocks.values()) {
			if (nodes.length < 2) continue;
			replaced.push(...nodes.slice(0, -1));
			const last = nodes[nodes.length - 1];
			if (last) kept.push(last);
		}
		replaced.sort((a, b) => a.range.start - b.range.start);
		kept.sort((a, b) => a.range.start - b.range.start);
		const first = replaced[0];
		if (!first) return;
		const domains = [...new Set(replaced.map((n) => n.name))];
		const subject = replaced.length === 1 ? `the \`${first.name}\` block is` : `${replaced.length} blocks (${formatList(domains.map((name) => `\`${name}\``))}) are`;
		const related = [...replaced.slice(1).map((n) => ({
			message: `Replaced \`${n.name}\` block.`,
			range: n.nameRange
		})), ...kept.map((n) => ({
			message: `Kept: this later \`${n.name}\` block is drawn.`,
			range: n.nameRange
		}))];
		this.st.diagnostics.warning("CYNEFIN_DUPLICATE_DOMAIN", `Only the last block of a domain is drawn: ${subject} replaced by a later block, and ${replaced.length === 1 ? "its" : "their"} items are not drawn. Put all the items of a domain in one block.`, first.nameRange, related.length > 0 ? { related } : void 0);
	}
	/** D365: one warning naming every self-loop, which the model leaves out. */
	warnSelfLoops() {
		const first = this.selfLoops[0];
		if (!first) return;
		const named = [...new Set(this.selfLoops.map((n) => `\`${n.from} --> ${n.to}\``))];
		const related = this.selfLoops.slice(1).map((n) => ({
			message: `Also not drawn: \`${n.from} --> ${n.to}\`.`,
			range: n.range
		}));
		this.st.diagnostics.warning("CYNEFIN_SELF_LOOP", `A transition from a domain to itself is not drawn: ${formatList(named)}. A transition goes from one domain to another.`, first.range, related.length > 0 ? { related } : void 0);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/parser/detect.js
/**
* Cynefin detection (`/^\s*cynefin(?:-beta)?(?:[\s:]|$)/`, case-sensitive, D946): after the
* front matter, with directives and `%%` comments removed. A directive inside the header is cut
* out of it, as v12 cut it. v12 removed a comment with the line break after it (`/\s*%%.*\n/gm`)
* and put a line break back, so `cynefin%% c` / `cynefin-beta%% c` on a line of its own is
* detected too.
*/
const HEADERS = ["cynefin-beta", "cynefin"];
/** The longest header and the two characters after it decide. */
const NEEDED = HEADERS[0].length + 2;
function detectCynefin(src, pre = preprocess(src)) {
	let at = diagramStart(src, pre);
	let text = "";
	for (const { range } of pre.directives) {
		if (range.end <= at) continue;
		if (text.length + range.start - at >= NEEDED) break;
		text += src.slice(at, range.start);
		at = range.end;
	}
	text += src.slice(at, at + NEEDED);
	const header = HEADERS.find((h) => text.startsWith(h));
	if (header === void 0) return false;
	const c = text.charAt(header.length);
	if (c === "" || c === ":" || /\s/.test(c)) return true;
	return text.startsWith("%%", header.length) && (text.includes("\n", header.length) || src.includes("\n", at));
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/render/paint.js
/**
* The constant paints of v12's `cynefinRenderer.ts` and `styles.ts` (`mermaid@12.2.0` lines),
* the same in every theme.
*/
const CYNEFIN_PAINT = {
	/** Quadrant backgrounds (:130). */
	quadrantOpacity: .4,
	/** The confusion ellipse (:165). */
	ellipseOpacity: .5,
	/** Item badges (:301, S:46) and the `+N more` badge (:345, S:55). */
	itemOpacity: .95,
	overflowOpacity: .6,
	/** The fold and the horizon (S:63), the ellipse (S:72), the overflow badge (S:58). */
	boundaryDash: "6 3",
	ellipseDash: "4 2",
	overflowDash: "3 2"
};
/** Every paint the diagram uses, read before the root is written so that it declares them. */
function paints(theme) {
	const backgrounds = {
		complex: theme.color("cynefinComplexBg"),
		complicated: theme.color("cynefinComplicatedBg"),
		chaotic: theme.color("cynefinChaoticBg"),
		clear: theme.color("cynefinClearBg"),
		confusion: theme.color("cynefinConfusionBg")
	};
	return {
		background: (d) => backgrounds[d],
		boundary: theme.color("cynefinBoundaryColor"),
		cliff: theme.color("cynefinCliffColor"),
		arrow: theme.color("cynefinArrowColor"),
		text: theme.color("cynefinTextColor"),
		label: theme.color("cynefinLabelColor")
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/render/path.js
/**
* Path data for the layout's curves, through core's path builder (two decimals, `num()`): what
* the renderer writes as `d`. The conformance gates read `curveData` and `ellipseData` too
* (`./testing`), to compare the boundaries with v12's generator.
*/
/** `M from C c1 c2 to …`. */
function curveData(curve) {
	const b = pathBuilder().moveTo(curve.from.x, curve.from.y);
	for (const s of curve.segments) b.curveTo(s.c1.x, s.c1.y, s.c2.x, s.c2.y, s.to.x, s.to.y);
	return b.done();
}
/** v12's ellipse: two `A rx,ry 0 1,1` half arcs from the left end, then `Z`. */
function ellipseData(e) {
	const { x, y } = e.center;
	return pathBuilder().moveTo(x - e.rx, y).arcTo(e.rx, e.ry, 0, true, true, x + e.rx, y).arcTo(e.rx, e.ry, 0, true, true, x - e.rx, y).close().done();
}
/** A transition's line: `M start Q control end`. */
function transitionData(t) {
	return pathBuilder().moveTo(t.start.x, t.start.y).quadTo(t.control.x, t.control.y, t.end.x, t.end.y).done();
}
/** A transition's arrowhead: the closed triangle. */
function arrowheadData(t) {
	const [a, tip, b] = t.head;
	return pathBuilder().moveTo(a.x, a.y).lineTo(tip.x, tip.y).lineTo(b.x, b.y).close().done();
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out cynefin diagram. */
function renderCynefin(model, layout, ctx, w) {
	const paint = paints(ctx.theme);
	openRoot(model, layout, ctx, w);
	w.open("g", { transform: translate(layout.offset.x, layout.offset.y) });
	drawCanvas(layout, paint, w);
	drawTexts(layout, paint, w);
	drawItems(layout, paint, w);
	drawTransitions(layout, paint, w);
	if (layout.title) label(w, layout.title, layout.fonts.title, {
		class: "cynefinTitle",
		"data-id": "title",
		fill: paint.label
	});
	w.close();
	w.close();
}
/** The quadrants, the three boundaries and the ellipse (:116-166). */
function drawCanvas(layout, paint, w) {
	w.open("g", { class: "cynefin-backgrounds" });
	for (const q of layout.quadrants) w.leaf("rect", {
		class: "cynefinDomain",
		"data-id": q.name,
		"data-ast": q.ast,
		x: q.x,
		y: q.y,
		width: q.width,
		height: q.height,
		fill: paint.background(q.name),
		"fill-opacity": CYNEFIN_PAINT.quadrantOpacity,
		stroke: "none"
	});
	w.close();
	const { fold, horizon, cliff } = layout.boundaries;
	const boundary = {
		class: "cynefinBoundary",
		fill: "none",
		stroke: paint.boundary,
		"stroke-width": layout.strokes.boundary,
		"stroke-dasharray": CYNEFIN_PAINT.boundaryDash
	};
	w.open("g", { class: "cynefin-boundaries" });
	w.leaf("path", {
		...boundary,
		d: curveData(fold)
	});
	w.leaf("path", {
		...boundary,
		d: curveData(horizon)
	});
	w.leaf("path", {
		class: "cynefinCliff",
		d: curveData(cliff),
		fill: "none",
		stroke: paint.cliff,
		"stroke-width": layout.strokes.cliff
	});
	w.close();
	const e = layout.confusion;
	w.leaf("path", {
		class: "cynefinConfusion",
		"data-id": "confusion",
		"data-ast": e.ast,
		d: ellipseData(e),
		fill: paint.background("confusion"),
		"fill-opacity": CYNEFIN_PAINT.ellipseOpacity,
		stroke: paint.boundary,
		"stroke-width": e.strokeWidth,
		"stroke-dasharray": CYNEFIN_PAINT.ellipseDash
	});
}
/** Domain labels, then the subtitles when descriptions are on (:168-225). */
function drawTexts(layout, paint, w) {
	w.open("g", { class: "cynefin-labels" });
	for (const t of layout.labels) label(w, t, layout.fonts.label, {
		class: "cynefinDomainLabel",
		"data-id": t.domain,
		fill: paint.label
	});
	w.close();
	if (!layout.showDomainDescriptions) return;
	w.open("g", { class: "cynefin-subtitles" });
	for (const t of layout.subtitles) label(w, t, layout.fonts.subtitle, {
		class: "cynefinSubtitle",
		"data-id": t.domain,
		fill: paint.text
	});
	w.close();
}
/**
* Item badges and confusion's `+N more` (:229-348), each a translated `g` as in v12. The badge
* stands for confusion's items past the third, which have no element of their own, so it
* carries neither `data-id` nor `data-ast`.
*/
function drawItems(layout, paint, w) {
	const stroke = layout.strokes.item;
	const font = layout.fonts.item;
	w.open("g", { class: "cynefin-items" });
	for (const item of layout.items) {
		w.open("g", {
			"data-id": item.id,
			"data-ast": item.ast,
			transform: translate(item.x, item.y)
		});
		badge(w, item, paint, stroke, {
			class: "cynefinItem",
			"fill-opacity": CYNEFIN_PAINT.itemOpacity
		});
		badgeLabel(w, item, font, paint);
		w.close();
	}
	const more = layout.overflow;
	if (more) {
		w.open("g", { transform: translate(more.x, more.y) });
		badge(w, more, paint, stroke, {
			class: "cynefinItemOverflow",
			"fill-opacity": CYNEFIN_PAINT.overflowOpacity,
			"stroke-dasharray": CYNEFIN_PAINT.overflowDash
		});
		badgeLabel(w, more, font, paint);
		w.close();
	}
	w.close();
}
/** A badge's rect at its group's origin, outlined 1 px (styles.ts :48, :57). */
function badge(w, b, paint, stroke, attrs) {
	w.leaf("rect", {
		...attrs,
		x: 0,
		y: 0,
		width: b.width,
		height: b.height,
		rx: b.radius,
		ry: b.radius,
		fill: paint.background(b.domain),
		stroke: paint.boundary,
		"stroke-width": stroke
	});
}
/** A badge's text, centred in it, in its group's coordinates. */
function badgeLabel(w, b, font, paint) {
	const l = b.label;
	w.label(l.text, l.x + l.width / 2 - b.x, l.y + l.height / 2 - b.y, {
		class: "cynefinItemText",
		...fontAttrs(font),
		fill: paint.text
	});
}
/** Transitions (:350-419): line, arrowhead, then the label. */
function drawTransitions(layout, paint, w) {
	if (layout.transitions.length === 0) return;
	w.open("g", { class: "cynefin-arrows" });
	for (const t of layout.transitions) {
		const id = `${t.from}-${t.to}`;
		w.leaf("path", {
			class: "cynefinArrowLine",
			"data-id": id,
			"data-ast": t.ast,
			d: transitionData(t),
			fill: "none",
			stroke: paint.arrow,
			"stroke-width": layout.strokes.arrow
		});
		w.leaf("path", {
			class: "cynefinArrowHead",
			"data-id": id,
			d: arrowheadData(t),
			fill: paint.arrow,
			stroke: "none"
		});
		if (t.label) label(w, t.label, layout.fonts.transition, {
			class: "cynefinArrowLabel",
			"data-id": id,
			fill: paint.text
		});
	}
	w.close();
}
/** A placed label, centred in its box, in its font. */
function label(w, p, font, attrs) {
	w.label(p.text, p.x + p.width / 2, p.y + p.height / 2, {
		...attrs,
		...fontAttrs(font)
	});
}
/** The font a text was measured in, as attributes; the family is the root's. */
function fontAttrs(f) {
	return {
		"font-size": f.size,
		"font-weight": f.weight >= FONTS.bold ? "bold" : void 0,
		"font-style": f.style === "italic" ? "italic" : void 0
	};
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot(model, layout, ctx, w) {
	const { theme, config } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "cynefin",
		viewBox: layout.viewBox,
		maxWidth: config.cynefin?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178): the title, each
* drawn item (confusion's first three; the rest are a `+N more` badge) and each transition
* label, as written. The fixed domain texts and `+N more` are plain constants (D363).
*/
function cynefinLabels(model) {
	return [
		...model.title === void 0 ? [] : [model.title],
		...model.domains.flatMap((d) => drawnItems(d.name, d.items).map((i) => i.label)),
		...model.transitions.flatMap((t) => t.label ? [t.label] : [])
	];
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/theme/generated/variables.js
function table(text) {
	const rows = text.split(" ");
	const out = {};
	for (let i = 0; i < rows.length; i += 4) {
		const alias = rows[i + 1];
		const kind = rows[i + 2];
		const nested = rows[i + 3];
		out[rows[i]] = nested === "-" ? {
			alias,
			kind
		} : {
			alias,
			kind,
			nested
		};
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/plugin.js
/**
* The cynefin plugin (DESIGN §12.1, spec #423): `layoutKind: 'custom'` with its own
* `CynefinLayout`. `parse` takes the whole source; `layout` measures and places everything on
* v12's fixed canvas (D361), a row taller when its list needs it (D617); `render` writes the whole `<svg>` document. Text output loads separately (D931). The
* registry loads it from the package's `mermaid` manifest (#469); `configDefaults` are the
* `cynefin` section's generated defaults, and `theme` is the diagram's own theme table
* (`theme/table.ts`, D331).
*/
const cynefin = {
	id: "cynefin",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: cynefinConfigDefaults,
	detector: (text) => detectCynefin(text),
	parse: (text, ctx) => {
		const { maxNodes, maxEdges } = ctx.limits ?? resolveLimits(ctx.config);
		return parseCynefin(text, {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxEdges
		});
	},
	labels: cynefinLabels,
	layout: (model, ctx) => layoutCynefin(model, ctx),
	render: (model, layout, ctx, w) => renderCynefin(model, layout, ctx, w),
	theme: {
		section: "cynefin",
		vars: /* @__PURE__ */ table("cynefinComplexBg cnx color complexBg cynefinComplicatedBg cnp color complicatedBg cynefinChaoticBg cnh color chaoticBg cynefinClearBg cnc color clearBg cynefinConfusionBg cnf color confusionBg cynefinBoundaryColor cnb color boundaryColor cynefinCliffColor cnl color cliffColor cynefinArrowColor cna color arrowColor cynefinTextColor cnt color textColor cynefinLabelColor cnn color labelColor cynefinDomainFontSize cnds length domainFontSize cynefinItemFontSize cnis length itemFontSize cynefinBoundaryWidth cnbw length boundaryWidth cynefinCliffWidth cnlw length cliffWidth cynefinArrowWidth cnaw length arrowWidth"),
		rules: { light: {
			cynefinComplexBg: "#E8F5E9",
			cynefinComplicatedBg: "#E3F2FD",
			cynefinChaoticBg: "#FBE9E7",
			cynefinClearBg: "#FFF8E1",
			cynefinConfusionBg: "#F3E5F5",
			cynefinBoundaryColor: "canvasLineColor",
			cynefinCliffColor: "#8B0000",
			cynefinArrowColor: "canvasLineColor",
			cynefinTextColor: "textColor",
			cynefinLabelColor: "canvasTextColor"
		} },
		families: {
			classic: {
				tokens: {
					cynefinDomainFontSize: 16,
					cynefinItemFontSize: 12,
					cynefinBoundaryWidth: 2,
					cynefinCliffWidth: 4,
					cynefinArrowWidth: 2
				},
				dark: { values: {
					cynefinComplexBg: "#1B5E20",
					cynefinComplicatedBg: "#0D47A1",
					cynefinChaoticBg: "#BF360C",
					cynefinClearBg: "#F57F17",
					cynefinConfusionBg: "#4A148C",
					cynefinCliffColor: "#FF6B6B"
				} }
			},
			redux: { fallback: "classic" },
			indigo: { fallback: "redux" },
			neo: { fallback: "classic" }
		}
	}
};
export { cynefin };
