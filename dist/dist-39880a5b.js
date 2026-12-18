import { F as isAllowedAttr, I as isAllowedTag, _ as parseColor, c as adjustChannels, d as formatColor, f as hslToRgb, g as mixColors, h as luminance, l as composite, m as khromaRgb, p as invertColor, s as resolveSecurityLevel, u as contrastRatio, v as rgbToHsl, y as shiftHsl } from "./url-policy-bb5e2aa0.js";
import { i as errorFromDiagnostics, n as NotLoadedError, r as UnsupportedFormatError, t as MermaidError } from "./errors-80307c91.js";
import { n as clampDiagnosticEof } from "./diagnostics-03673152.js";
import { a as isPlain, c as snapshot, d as drawDiagram, h as dataKey, i as directiveConfig, l as textConfig, m as stageStart, n as SiteConfigs, o as mergeInto, p as stageEnd, r as defaultIdPrefix, s as optionsKey, t as Overlays, u as resolveText } from "./config-snapshot-34e6ab26.js";
import { l as checkSource } from "./limits-ae4e8715.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { a as sectionOf, c as loadedTheme, i as parseStep, l as resolveThemeName, n as dataAstOf, r as fullParse, s as loadTheme, t as AnalysisCache } from "./analysis-cache-fe986055.js";
import { _ as readManifest, a as cloneWarning, c as unsupportedDiagram, i as layoutName, l as why, m as INTEGRATOR_ONLY_KEYS, o as toMermaidError, r as isElkName, s as toWarning, t as Registry, v as THEME_VARIABLE_TABLE } from "./registry-e0b697ac.js";
import { t as streamWriter } from "./writer-da0da626.js";
import { C as styleScope, T as styleText, c as checkColor, d as checkFontFamily, l as checkCssColor, u as checkFilter, v as noteRootText, y as px } from "./style-6f851805.js";
import { i as num } from "./escape-02d2fbae.js";
import { c as BASE_SERIES, s as BASE_SECONDARY } from "./base-scales-6462cded.js";
import { r as paletteSource, t as NO_PALETTES } from "./palette-source-a42a4226.js";
import { n as PALETTE_VARIABLES, t as PALETTE_SLOT } from "./vocabulary-55fbed6d.js";
import { i as resolveFontFamily } from "./fonts-8d24b6d5.js";
import { r as layered } from "./layered-31339e28.js";
import { r as inlineSpans } from "./inline-b1f4a62a.js";
import { a as tableMeasurer, c as SMALLER, d as markMonotone, l as Style } from "./table-5029bc73.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/validate.js
const SLACK = .5;
function rect(b) {
	return {
		x0: b.x - b.width / 2,
		y0: b.y - b.height / 2,
		x1: b.x + b.width / 2,
		y1: b.y + b.height / 2
	};
}
const bad = (v) => !Number.isFinite(v);
const badPoint = (p) => !!p && (bad(p.x) || bad(p.y));
function cross(a, b, c, d) {
	const d1 = (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
	const d2 = (b.x - a.x) * (d.y - a.y) - (b.y - a.y) * (d.x - a.x);
	const d3 = (d.x - c.x) * (a.y - c.y) - (d.y - c.y) * (a.x - c.x);
	const d4 = (d.x - c.x) * (b.y - c.y) - (d.y - c.y) * (b.x - c.x);
	return d1 * d2 < 0 && d3 * d4 < 0;
}
function enters(r, a, b) {
	const inside = (p) => p.x > r.x0 && p.x < r.x1 && p.y > r.y0 && p.y < r.y1;
	const c = [
		{
			x: r.x0,
			y: r.y0
		},
		{
			x: r.x1,
			y: r.y0
		},
		{
			x: r.x1,
			y: r.y1
		},
		{
			x: r.x0,
			y: r.y1
		}
	];
	return inside(a) || inside(b) || c.some((p, i) => cross(a, b, p, c[(i + 1) % 4]));
}
const TITLE_CELL = 128;
const MAX_TITLE_CELLS = 64;
const cell = (v) => Math.floor(v / TITLE_CELL);
const cellKey = (x, y) => y * 1e7 + x;
const finiteRect = (r) => ![
	r.x0,
	r.y0,
	r.x1,
	r.y1
].some(bad) && r.x0 < r.x1 && r.y0 < r.y1;
const safeBounds = (bounds, maxCells) => bounds.every(Number.isSafeInteger) && (bounds[1] - bounds[0] + 1) * (bounds[3] - bounds[2] + 1) <= maxCells;
function eachCell([x0, x1, y0, y1], visit) {
	for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) visit(cellKey(x, y));
}
function hitSegment(idx, a, b, edgeNum, onHit) {
	if (badPoint(a) || badPoint(b)) return;
	const test = (bi) => {
		if (idx.mark[bi] === edgeNum) return;
		const [gi, r] = idx.boxes[bi];
		if (enters(r, a, b)) {
			idx.mark[bi] = edgeNum;
			onHit(gi);
		}
	};
	const bounds = [
		cell(Math.min(a.x, b.x)),
		cell(Math.max(a.x, b.x)),
		cell(Math.min(a.y, b.y)),
		cell(Math.max(a.y, b.y))
	];
	if (!safeBounds(bounds, idx.boxes.length - 1)) {
		for (let bi = 0; bi < idx.boxes.length; bi++) test(bi);
		return;
	}
	for (const bi of idx.large) test(bi);
	eachCell(bounds, (k) => {
		const list = idx.grid.get(k);
		if (list) for (const bi of list) test(bi);
	});
}
function indexTitles(graph, model) {
	const boxes = [];
	const grid = /* @__PURE__ */ new Map();
	const large = [];
	graph.groups.forEach((g, i) => {
		const placed = model.groups.get(g.id);
		if (!g.title || !placed) return;
		const t = rect({
			...placed.title,
			...g.title
		});
		const r = {
			x0: t.x0 + SLACK,
			y0: t.y0 + SLACK,
			x1: t.x1 - SLACK,
			y1: t.y1 - SLACK
		};
		if (!finiteRect(r)) return;
		const bi = boxes.push([i, r]) - 1;
		const bounds = [
			cell(r.x0),
			cell(r.x1),
			cell(r.y0),
			cell(r.y1)
		];
		if (!safeBounds(bounds, MAX_TITLE_CELLS)) {
			large.push(bi);
			return;
		}
		eachCell(bounds, (k) => {
			const list = grid.get(k);
			if (list) list.push(bi);
			else grid.set(k, [bi]);
		});
	});
	return {
		boxes,
		grid,
		large,
		mark: new Int32Array(boxes.length)
	};
}
function walkTitleCrossings(graph, model, onHit) {
	if (model.edges.size === 0) return;
	const idx = indexTitles(graph, model);
	if (idx.boxes.length === 0) return;
	let edgeNum = 0;
	for (const [id, e] of model.edges) {
		edgeNum++;
		for (let i = 1; i < e.points.length; i++) hitSegment(idx, e.points[i - 1], e.points[i], edgeNum, (gi) => onHit(gi, id));
	}
}
/**
* Per-group title crossing counts in `graph.groups` order, in one pass over the routes. Used by
* `layoutTitles` so checking crossings is linear-ish in groups + route points.
*/
function countTitleCrossings(graph, model) {
	const counts = new Array(graph.groups.length).fill(0);
	walkTitleCrossings(graph, model, (gi) => {
		counts[gi]++;
	});
	return counts;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/title-room.js
/**
* The graph as the engines take it: a group whose title is at the bottom has its top and bottom
* padding swapped, so that its title's room, which a diagram sets in `padding.top`, is below the
* content. A group's `titleRoom` is dropped: a title at the top (or with no position) gets that
* much taller, one at the bottom keeps its height. This is the one place that does both. It
* returns a copy and never changes the input, so a graph can be laid out again; a group with
* neither is shared with the input.
*/
function withTitleRoom(graph) {
	const groups = graph.groups.map((group) => {
		const { titleRoom, ...g } = group;
		const { padding: p, title: t } = g;
		if (g.titlePosition?.startsWith("b")) g.padding = {
			...p,
			top: p.bottom,
			bottom: p.top
		};
		else if (titleRoom === void 0) return group;
		else if (t) g.title = {
			...t,
			height: t.height + titleRoom
		};
		return g;
	});
	return {
		...graph,
		groups
	};
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/title-ladder.js
/** The places an `auto` title is tried at, in order. A group's ladder ends at its `titleLadder`. */
const LADDER = [
	"top-left",
	"top-center",
	"top-right",
	"bottom-center"
];
/**
* Lays `graph` out with `engine`. Without a group on the ladder that is one call, as if the
* engine were called directly (after `withTitleRoom`).
*
* With one, every ladder title starts at `top-left`. After each layout, each ladder group with a
* route through its title moves one step (straight to the end of its ladder when its title fills
* its frame, so that every top place is the same), the others stay, and the graph is laid out again, at
* most four times. It stops when no ladder title is crossed, when a crossed group is at the end
* of its ladder, or when the titles are where the layout before had them (an engine that ignores
* the position). The first layout with no crossed ladder title wins; without one, the layout with
* the fewest routes through any title, the earliest on a tie.
*
* `graph` is not changed. The engine gets `titlePosition` and never `titleLadder`, and only the
* winning layout's warnings reach `ctx.warn`.
*/
function layoutTitles(engine, graph, ctx) {
	if (!graph.groups.some((g) => g.titleLadder)) return engine(withTitleRoom(graph), ctx);
	const steps = /* @__PURE__ */ new Map();
	const step = (g) => steps.get(g.id) ?? 0;
	let best;
	let before = "";
	for (const _ of LADDER) {
		const tried = withTitleRoom({
			...graph,
			groups: graph.groups.map((group) => {
				const { titleLadder, ...g } = group;
				return titleLadder ? {
					...g,
					titlePosition: LADDER[step(g)]
				} : group;
			})
		});
		const warnings = [];
		const model = engine(tried, {
			...ctx,
			warn: (w) => warnings.push(w)
		});
		const crossed = countTitleCrossings(tried, model);
		const crossings = crossed.reduce((a, b) => a + b, 0);
		const crossedOnLadder = graph.groups.filter((g, i) => g.titleLadder && crossed[i] > 0);
		if (!best || crossings < best.crossings || crossedOnLadder.length === 0) best = {
			model,
			warnings,
			crossings
		};
		const places = [...model.groups.values()].map(({ title: t }) => [t.x.toFixed(3), t.y.toFixed(3)]).join();
		if (crossedOnLadder.length === 0 || places === before || crossedOnLadder.some((g) => LADDER[step(g)] === g.titleLadder)) break;
		before = places;
		for (const g of crossedOnLadder) {
			const filled = g.title.width + g.padding.left + g.padding.right + 1 >= model.groups.get(g.id).width;
			steps.set(g.id, filled ? LADDER.indexOf(g.titleLadder) : step(g) + 1);
		}
	}
	for (const w of best.warnings) ctx?.warn?.(w);
	return best.model;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/spec.js
/** Shared derivation for light themes, approximating v12's khroma rules (D71). */
const LIGHT_RULES = {
	primaryBorderColor: "mix(primaryColor, black, 15%)",
	secondaryBorderColor: "mix(secondaryColor, black, 15%)",
	tertiaryBorderColor: "mix(tertiaryColor, black, 15%)",
	secondaryTextColor: "contrast(secondaryColor, primaryTextColor, background)",
	tertiaryTextColor: "contrast(tertiaryColor, primaryTextColor, background)",
	textColor: "primaryTextColor",
	mainBkg: "primaryColor",
	nodeBorder: "primaryBorderColor",
	nodeTextColor: "contrast(mainBkg, textColor, background)",
	clusterBkg: "tertiaryColor",
	clusterBorder: "tertiaryBorderColor",
	titleColor: "contrast(clusterBkg, textColor, background)",
	edgeLabelBackground: "background",
	arrowheadColor: "lineColor",
	defaultLinkColor: "lineColor",
	border1: "primaryBorderColor",
	border2: "tertiaryBorderColor",
	noteBkgColor: "#fff5ad",
	noteTextColor: "contrast(noteBkgColor, textColor, background)",
	noteBorderColor: "mix(noteBkgColor, black, 30%)",
	errorBkgColor: "#552222",
	errorTextColor: "contrast(background, #552222, #ffdddd)",
	gradientStart: "primaryBorderColor",
	gradientStop: "secondaryBorderColor",
	headingTextColor: "textColor",
	seriesTextColor: "textColor",
	scaleLabelColor: "primaryTextColor",
	mutedBkg: "secondaryColor",
	mutedBorder: "mix(secondaryColor, black, 12.5%)",
	linkInkColor: "textColor",
	lineTextColor: "invert(lineColor)",
	softBorder: "nodeBorder",
	frameBorder: "softBorder",
	actorBkg: "mainBkg",
	actorBorder: "inline(softBorder)",
	badgeBkg: BASE_SECONDARY,
	badgeTextColor: `ifSet(secondaryTextColor, invert(${BASE_SECONDARY}))`,
	calloutBkg: "primaryColor",
	calloutTextColor: "primaryTextColor",
	calloutBorder: "primaryBorderColor",
	rowBkg: "lightenHsl(mainBkg, 75%)",
	rowAltBkg: "lightenHsl(mainBkg, 5%)",
	linkLabelBkg: "edgeLabelBackground",
	nestedBkg: "tertiaryColor",
	embedBkg: "background",
	canvasBkg: "background",
	canvasLineColor: "lineColor",
	canvasTextColor: "primaryTextColor",
	canvasItemBkg: "primaryColor",
	canvasItemBkg3: "tertiaryColor",
	canvasNodeBkg: "mainBkg",
	guideLineColor: "lineColor"
};
/** Shared derivation for dark themes. */
const DARK_RULES = {
	...LIGHT_RULES,
	primaryBorderColor: "mix(primaryColor, white, 20%)",
	secondaryBorderColor: "mix(secondaryColor, white, 20%)",
	tertiaryBorderColor: "mix(tertiaryColor, white, 20%)",
	noteBkgColor: "secondaryColor",
	noteBorderColor: "mix(noteBkgColor, white, 30%)",
	errorBkgColor: "#a44141",
	errorTextColor: "contrast(background, #dddddd, #552222)",
	rowBkg: "lightenHsl(mainBkg, 5%)",
	rowAltBkg: "darkenHsl(mainBkg, 10%)"
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/kept.js
/** How many sets of overrides one leaf keeps besides the plain parts. */
const VALUED = 8;
/** The leaf of `path` under `root`, made on the way down. */
function keptLeaf(root, path) {
	let level = root;
	const last = path.length - 1;
	for (let i = 0; i < last; i++) {
		let next = level.get(path[i]);
		if (!next) level.set(path[i], next = /* @__PURE__ */ new WeakMap());
		level = next;
	}
	let leaf = level.get(path[last]);
	if (!leaf) level.set(path[last], leaf = /* @__PURE__ */ new Map());
	return leaf;
}
/** The value kept for `key`, made the newest; or `make()`, kept. */
function kept(leaf, key, make) {
	let value = leaf.get(key);
	const hit = value !== void 0;
	if (hit) leaf.delete(key);
	else {
		value = make();
		if (leaf.size > VALUED) leaf.delete([...leaf.keys()].find(Boolean));
	}
	leaf.set(key, value);
	return [value, hit];
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/contrast-css.js
const dec = (n) => String(+n.toFixed(6));
function combine(as, bs) {
	const out = [];
	const push = (lo, hi, p) => {
		if (hi - lo <= 1e-12) return;
		const prev = out.at(-1);
		if (prev?.[1].every((v, k) => v === p[1][k])) prev[0] = hi;
		else out.push([
			hi,
			p[1],
			p[2]
		]);
	};
	for (let i = 0, j = 0, lo = 0; i < as.length && j < bs.length;) {
		const x = as[i];
		const y = bs[j];
		const hi = Math.min(x[0], y[0]);
		const la = x[2];
		const lb = y[2];
		if (la === lb) push(lo, hi, x);
		else {
			const ka = la + .05;
			const mid = Math.sqrt(ka * (lb + .05)) - .05;
			const b1 = Math.max(lo, Math.min(hi, Math.max(ka / 4.5 - .05, la > lb ? mid : -1)));
			const b2 = Math.max(lo, Math.min(hi, Math.min(4.5 * ka - .05, la < lb ? mid : 2)));
			push(lo, b1, x);
			push(b1, b2, y);
			push(b2, hi, x);
		}
		lo = hi;
		if (x[0] <= hi) i++;
		if (y[0] <= hi) j++;
	}
	return out;
}
function emit(bg, out) {
	const n = Math.min(out.length - 1, 3);
	if (!n) return formatColor(out[0][1]);
	const steps = [
		0,
		1,
		2
	].map((i) => i < n ? `clamp(0,((0.2126*r + 0.7152*g + 0.0722*b) - ${dec(out[i][0])})*1e9,1)` : "0").join(" ");
	const ch = (k) => {
		const div = k < 3 ? 255 : 1;
		let s = dec(out[0][1][k] / div);
		for (let i = 0; i < n; i++) {
			const d = (out[i + 1][1][k] - out[i][1][k]) / div;
			if (d) s += ` + ${dec(d)}*${"rgb"[i]}`;
		}
		return s.includes(" ") ? `calc(${s})` : s;
	};
	const alpha = out.every((p) => p[1][3] >= 1) ? "" : ` / ${ch(3)}`;
	return `color(from color(from ${bg} srgb-linear ${steps} / 1) srgb ${ch(0)} ${ch(1)} ${ch(2)}${alpha})`;
}
/**
* `contrast(bg, a, b)` as live CSS (R-THEME-4, #1360): composes any inner `contrast()` on the
* same `bg` into one luminance partition so nested rules stay live under `cssVariables`.
*/
function contrastCss(bg, a, b, pa, pb) {
	const pieces = combine(pa?.bg === bg ? pa.pieces : [a], pb?.bg === bg ? pb.pieces : [b]);
	return {
		css: emit(bg, pieces),
		plan: {
			bg,
			pieces
		}
	};
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/dsl.js
/**
* The derivation DSL (DESIGN §8.1 item 2). A rule is a small expression over theme
* variables and colour literals:
*
*   mix(a, b, 15%)      a with 15% of b, `color-mix(in srgb, a 85%, b)`
*   lighten(a, 15%)     mix(a, white, 15%)
*   darken(a, 15%)      mix(a, black, 15%)
*   lightenHsl(a, 5%)   a with 5 added to its HSL lightness, clamped (khroma's `lighten`, which
*                       v12 themes used), `hsl(from a h s clamp(0, l + 5, 100) / alpha)` (D117)
*   darkenHsl(a, 5%)    the same, subtracting 5 (khroma's `darken`)
*   alpha(a, 80%)       a at 80% opacity, `color-mix(in srgb, a 80%, transparent)`
*   contrast(bg, a, b)  a, unless it misses AA on bg and b reads better (WCAG ratio); in CSS
*                       the choice follows bg live, between a's and b's theme values
*   invert(a)           the sRGB inverse, `color(from a srgb calc(1 - r) …)`
*   adjust(a, 5, -5, 0) 5, -5 and 0 added to a's red, green and blue (0–255), each clamped
*                       (khroma's `adjust`, which v12's quadrant fills used, D232),
*                       `rgb(from a clamp(0, r + 5, 255) clamp(0, g - 5, 255) … / alpha)`
*   adjustHue(a, 30)    a with its HSL hue turned by 30 degrees (khroma's `adjust(a, { h })`,
*                       v12's `cScale` hue steps, D258), `hsl(from a calc(h + 30) s l / alpha)`
*   ifSet(v, b)         the variable v when the author sets it, else b (v12's `v || b`, D258),
*                       `var(--mermaid-v, b)`
*   literal(a)          a's computed colour as a literal, so a hue turn or a palette read writes
*                       the value a theme would pin (D332)
*   inline(v)           the variable v as the theme wrote it (its value or rule), CSS included,
*                       with no alias of its own: a diagram reads a shared input in each theme's
*                       own shape (D332). The author's override of v is not read; references in
*                       v's rule stay `var(--_x)`, so they follow their own overrides
*   inline(v, b)        the same when the theme wrote v (the theme spec's base, tokens, values or
*                       rules, or a diagram table's family entry), else b; a shared or diagram
*                       light/dark rule for v, or the author's override of v, does not count
*   slot(p, 5, b)       palette p's slot 5 as a literal colour when p is non-empty (the theme's
*                       list, or the author's), else b: a role colour that follows per-item
*                       colour where a theme turns it on and its fallback elsewhere (D474);
*                       p may be a diagram table's palette variable, read as palette() reads
*                       it (D545, D749)
*
* `cScale3`, `bkgColorArray2` and any other palette name with a slot number read that entry of
* the palette (D258, D332), as a literal colour, except `seriesColorArray<n>`, which reads as
* the theme wrote the entry, so its CSS follows the base colours. A series entry the theme leaves
* out is v12 theme-base's derivation from the base colours (`BASE_SERIES`, slots 0–19); past
* that, and past the end of any other palette, the read is `currentColor`.
*
* An identifier is a theme variable when the table knows it, otherwise a CSS colour name.
* Each rule compiles to a CSS expression over the private aliases (DESIGN §8.1 item 2) and to the same value in
* JS (`color.ts`), so `output.cssVariables: false` writes the colour a browser would compute.
*/
const ARITY = {
	mix: 3,
	lighten: 2,
	darken: 2,
	lightenHsl: 2,
	darkenHsl: 2,
	alpha: 2,
	contrast: 3,
	invert: 1,
	adjust: 4,
	adjustHue: 2,
	ifSet: 2,
	literal: 1,
	inline: 1,
	slot: 3
};
const RE_TOKEN = /\s*(?:([A-Za-z][\w-]{0,63})|(#[0-9A-Fa-f]{3,8})|(\d{1,3}(?:\.\d{1,4})?)%|([(),])|([+-]?\d{1,3}(?:\.\d{1,4})?))/y;
/** Parses a rule. Throws a SyntaxError naming the rule on anything else. */
function parseRule(source) {
	let at = 0;
	const fail = (why) => {
		throw new SyntaxError(`Theme rule ${JSON.stringify(source)}: ${why} at ${at}`);
	};
	const next = () => {
		RE_TOKEN.lastIndex = at;
		const m = RE_TOKEN.exec(source);
		if (!m) return void 0;
		at = RE_TOKEN.lastIndex;
		return m;
	};
	const peekSymbol = () => {
		RE_TOKEN.lastIndex = at;
		return RE_TOKEN.exec(source)?.[4];
	};
	const expr = (depth) => {
		if (depth > 8) fail("nested too deep");
		const m = next() ?? fail("expected a value");
		if (m[3] !== void 0) return {
			k: "pct",
			value: Number(m[3])
		};
		if (m[5] !== void 0) return {
			k: "num",
			value: Number(m[5])
		};
		if (m[2] !== void 0) return {
			k: "lit",
			text: m[2]
		};
		const word = m[1] ?? fail("expected a value");
		if (peekSymbol() !== "(") return {
			k: "ref",
			name: word
		};
		if (!Object.hasOwn(ARITY, word)) fail(`unknown function ${word}`);
		const fn = word;
		next();
		const args = [];
		for (;;) {
			args.push(expr(depth + 1));
			const p = next()?.[4];
			if (p === ")") break;
			if (p !== ",") fail("expected , or )");
		}
		if (!(args.length === ARITY[fn] || fn === "inline" && args.length === 2)) fail(`${fn} takes ${ARITY[fn]} arguments`);
		return {
			k: "call",
			fn,
			args
		};
	};
	const e = expr(0);
	if (source.slice(at).trim() !== "") fail("unexpected text");
	return e;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/theme.js
/**
* Building a render's theme from a `ThemeSpec` and the author's `themeVariables`
* (DESIGN §8.1, ADR-4).
*
* Every variable a renderer asks for is referenced through a short private alias (`var(--_p)`, from
* the reference implementation's alias layer). The root declares only the aliases used, each as
* `var(--mermaid-<v12 name>, <fallback>)`: the fallback is the theme value, the author's explicit
* `themeVariables` value, or the derivation rule compiled to `color-mix(in srgb …)` over other
* aliases. A host page re-themes by setting `--mermaid-*` and derived colours follow (R-THEME-3,
* -4). With `cssVariables: false` the same values are written as literals for renderers that do not
* resolve CSS variables.
*/
/** v12's khroma rounds through HSL before a subsequent RGB operation (D258). */
function rgbChannels(a) {
	return a.hsl && a.rgba ? khromaRgb(a.rgba) : a.rgba;
}
/** Apply one colour operation while keeping the source's author and CSS dependencies. */
function derived(source, css, rgba, hsl) {
	return {
		css,
		lit: rgba ? formatColor(rgba) : source.lit,
		rgba,
		hsl,
		authored: source.authored,
		deps: source.deps
	};
}
/** Freeze a derived colour to its literal value, discarding CSS dependencies and contrast plans. */
function asLiteral(value) {
	return {
		...value,
		css: value.lit,
		deps: [],
		contrast: void 0
	};
}
function authoredBy(a, b) {
	return typeof b.authored === "string" ? b.authored : a.authored || b.authored;
}
function contrastSource(on, a, b, pick) {
	const candidates = authoredBy(a, b);
	return typeof candidates === "string" ? candidates : authoredBy(pick, on);
}
const RE_SIZE = /^(\d{1,6}(?:\.\d{1,6})?)(?:px)?$/;
const RE_PERCENT = /^(\d{1,3}(?:\.\d{1,6})?)%$/;
/** A multiple of the diagram's padding: `padding` or `<n> * padding`. */
const RE_PADDING = /^(?:(\d{1,6}(?:\.\d{1,6})?)\s*\*\s*)?padding$/;
const WEIGHTS = /* @__PURE__ */ new Set([
	"normal",
	"bold",
	"100",
	"200",
	"300",
	"400",
	"500",
	"600",
	"700",
	"800",
	"900"
]);
const BLACK = [
	0,
	0,
	0,
	1
];
const WHITE = [
	255,
	255,
	255,
	1
];
const AA = 4.5;
const own = (o, k) => Object.hasOwn(o, k);
/**
* An opacity: a plain number from 0 to 1 (D221), `RE_SIZE` without its `px`, or a percentage from
* 0% to 100%, kept as N/100 to 6 decimals so that `number()` still reads 0 to 1 (D707).
*/
function checkOpacity(v) {
	const pct = RE_PERCENT.exec(v);
	if (pct) return +pct[1] <= 100 ? String(Math.round(+pct[1] * 1e4) / 1e6) : void 0;
	return RE_SIZE.test(v) && +v <= 1 ? v : void 0;
}
/** A value of every kind but `palette`, a list that `paletteSource` checks. */
function checkValue(kind, raw) {
	if (typeof raw === "boolean") return kind === "flag" ? String(raw) : void 0;
	if (typeof raw === "number") return kind === "length" || kind === "padding" || kind === "weight" || kind === "opacity" ? checkValue(kind, String(raw)) : void 0;
	if (typeof raw !== "string") return void 0;
	const v = raw.trim();
	switch (kind) {
		case "color": return checkCssColor(v);
		case "length": return RE_SIZE.test(v) ? v : void 0;
		case "padding": return RE_SIZE.test(v) || RE_PADDING.test(v) ? v : void 0;
		case "weight": return WEIGHTS.has(v.toLowerCase()) ? v.toLowerCase() : void 0;
		case "font": return checkFontFamily(v);
		case "filter": return checkFilter(v);
		case "flag": {
			const f = v.toLowerCase();
			return f === "true" || f === "false" ? f : void 0;
		}
		case "opacity": return checkOpacity(v);
	}
}
const parsed = /* @__PURE__ */ new Map();
function rule(source) {
	let e = parsed.get(source);
	if (!e) {
		e = parseRule(source);
		parsed.set(source, e);
	}
	return e;
}
/** Resolves every variable of one spec under one set of overrides. */
var Resolver = class {
	spec;
	rules;
	writes;
	overrides;
	defs;
	palettes;
	memo = /* @__PURE__ */ new Map();
	active = /* @__PURE__ */ new Set();
	constructor(spec, rules, writes, overrides, defs, palettes = NO_PALETTES) {
		this.spec = spec;
		this.rules = rules;
		this.writes = writes;
		this.overrides = overrides;
		this.defs = defs;
		this.palettes = palettes;
	}
	slots = /* @__PURE__ */ new Map();
	/**
	* Entry `i` of a palette: the author's numbered override, else the author's list, else the
	* theme's colour or rule, else for the series v12 theme-base's derivation (`BASE_SERIES`).
	* Undefined past the end of every list.
	*/
	slot(p, i) {
		const key = `${p}${i}`;
		if (this.slots.has(key)) return this.slots.get(key);
		const user = this.palettes.slots.get(key) ?? this.palettes.user[p]?.[i];
		let r;
		if (user !== void 0) r = this.literal("", user, true);
		else {
			const entry = this.palettes.spec[p]?.[i] ?? (p === "seriesColorArray" ? BASE_SERIES[i] : void 0);
			if (entry !== void 0) r = this.evaluate(rule(entry));
		}
		this.slots.set(key, r);
		return r;
	}
	/**
	* The palette a name reads: a shared one itself; a table's `palette` variable its own list, or,
	* where the author leaves it unset, the shared palette its rule names (D545). Else undefined.
	*/
	paletteOf(p) {
		if (PALETTE_VARIABLES.includes(p)) return p;
		if (this.defs[p]?.kind !== "palette") return void 0;
		const reads = !this.palettes.user[p] && this.rules[p];
		return reads && PALETTE_VARIABLES.includes(reads) ? reads : p;
	}
	palette(p, rgba) {
		const source = this.paletteOf(p) ?? p;
		const n = (this.palettes.user[source] ?? this.palettes.spec[source] ?? []).length;
		return Array.from({ length: n }, (_, i) => {
			const r = this.slot(source, i);
			return rgba ? r?.rgba : checkColor(r?.lit ?? "") ?? "currentColor";
		});
	}
	/**
	* Whether the theme wrote `name`: the spec's base, tokens, values or rules, or a family entry.
	* A shared or diagram light/dark rule does not count, nor does the author's override.
	*/
	isSet(name) {
		return this.source(name) !== void 0 || this.writes.rules.has(name);
	}
	/** The spec's own value or rule, ignoring overrides. */
	source(name) {
		const s = this.spec;
		if (own(s.base, name)) return s.base[name];
		if (own(s.tokens, name)) return String(s.tokens[name]);
		if (s.values && own(s.values, name)) return s.values[name];
		const { lits } = this.writes;
		return own(lits, name) ? String(lits[name]) : void 0;
	}
	get(name) {
		return this.once(name, name, () => this.compute(name));
	}
	/**
	* `name` as the theme wrote it, for `inline()`: its value or rule, never the author's override
	* of it. The rule's own references still follow their overrides.
	*/
	written(name) {
		return this.once(" " + name, name, () => this.fromSpec(name) ?? this.unset(name));
	}
	once(key, name, f) {
		const hit = this.memo.get(key);
		if (hit) return hit;
		if (this.active.has(key)) throw new Error(`Theme rule cycle through ${name}`);
		this.active.add(key);
		const r = f();
		this.active.delete(key);
		this.memo.set(key, r);
		return r;
	}
	unset(name) {
		const fallback = this.defs[name]?.kind === "filter" ? "none" : "currentColor";
		return {
			css: fallback,
			lit: fallback,
			rgba: void 0,
			deps: []
		};
	}
	literal(name, text, authored = false) {
		const kind = this.defs[name]?.kind ?? "color";
		const padding = kind === "padding" && RE_PADDING.exec(text);
		let lit = text;
		let css = text;
		if (padding) lit = css = `${num(Number(padding[1] ?? 1))}*padding`;
		else if (kind === "length" || kind === "padding") {
			lit = num(Number(RE_SIZE.exec(text)?.[1] ?? 0));
			css = lit + "px";
		}
		const rgba = kind === "color" ? parseColor(text) : void 0;
		return {
			css,
			lit,
			rgba,
			authored: authored && (kind === "color" && !rgba ? text : true),
			deps: []
		};
	}
	compute(name) {
		if (this.defs[name]?.kind === "palette") {
			const source = this.paletteOf(name) ?? name;
			const lit = this.palette(name).join(",");
			return {
				css: lit,
				lit,
				rgba: void 0,
				authored: !!this.palettes.user[source],
				deps: []
			};
		}
		const user = this.overrides.get(name);
		if (user !== void 0) {
			const r = this.literal(name, user, true);
			if (r.rgba !== void 0 || this.defs[name]?.kind !== "color") return r;
			return {
				...r,
				rgba: this.fromSpec(name)?.rgba
			};
		}
		return this.fromSpec(name) ?? this.unset(name);
	}
	fromSpec(name) {
		const text = this.source(name);
		if (text !== void 0) return own(this.spec.base, name) && this.defs[name]?.kind === "color" && !checkColor(text) ? this.evaluate(rule(text)) : this.literal(name, text);
		if (own(this.rules, name)) return this.evaluate(rule(this.rules[name]));
		const slot = !own(this.defs, name) && PALETTE_SLOT.exec(name);
		return slot ? this.entry(slot[1], +slot[2]) : void 0;
	}
	/** A rule's read of palette entry `i`, `bkgColorArray2` or `slot()`'s (D258, D332, D474). */
	entry(p, i) {
		const r = this.slot(p, i);
		if (!r) return this.literal("", "currentColor");
		return p === "seriesColorArray" ? r : asLiteral(r);
	}
	evaluate(e) {
		switch (e.k) {
			case "pct": throw new SyntaxError("A percentage is only an argument of mix, lighten, darken, lightenHsl, darkenHsl or alpha");
			case "num": throw new SyntaxError("A plain number is only an argument of adjust or adjustHue");
			case "lit": return this.literal("", e.text);
			case "ref": {
				if (own(this.defs, e.name)) return {
					...this.get(e.name),
					css: `var(--_${this.defs[e.name].alias})`,
					deps: [e.name]
				};
				const s = this.fromSpec(e.name);
				if (s) return s;
				if (parseColor(e.name) === void 0) throw new SyntaxError(`Unknown colour ${e.name}`);
				return this.literal("", e.name);
			}
			case "call": {
				const [x] = e.args;
				if (e.fn === "inline") {
					if (x.k !== "ref" || !own(this.defs, x.name)) throw new SyntaxError("inline needs a variable");
					const b = e.args[1];
					if (b !== void 0 && !this.isSet(x.name)) return this.evaluate(b);
					return this.written(x.name);
				}
				if (e.fn === "slot") {
					const [, n, b] = e.args;
					const p = x.k === "ref" ? this.paletteOf(x.name) : void 0;
					if (p === void 0) throw new SyntaxError("slot needs a palette");
					if (n.k !== "num" || !Number.isInteger(n.value) || n.value < 0) throw new SyntaxError("slot needs a slot number");
					return (this.palettes.user[p] ?? this.palettes.spec[p])?.length ? this.entry(p, n.value) : this.evaluate(b);
				}
				if (e.fn !== "literal") return this.call(e);
				return asLiteral(this.evaluate(x));
			}
		}
	}
	call(e) {
		const pct = (x) => {
			if (x?.k !== "pct" || x.value > 100) throw new SyntaxError(`${e.fn} needs a percentage`);
			return x.value;
		};
		const [x, y, z] = e.args;
		switch (e.fn) {
			case "mix": return this.mix(this.evaluate(x), this.evaluate(y), pct(z));
			case "lighten": return this.mix(this.evaluate(x), this.literal("", "white"), pct(y));
			case "darken": return this.mix(this.evaluate(x), this.literal("", "black"), pct(y));
			case "lightenHsl":
			case "darkenHsl": {
				const a = this.evaluate(x);
				const d = e.fn === "lightenHsl" ? pct(y) : -pct(y);
				const l = `l ${d < 0 ? "-" : "+"} ${num(Math.abs(d))}`;
				return this.hslStep(a, 0, d, `hsl(from ${a.css} h s clamp(0, ${l}, 100) / alpha)`);
			}
			case "adjustHue": return this.adjustHue(this.evaluate(x), y);
			case "ifSet": return this.ifSet(x, y);
			case "alpha": {
				const a = this.evaluate(x);
				const p = pct(y);
				const rgba = a.rgba && mixColors(a.rgba, [
					0,
					0,
					0,
					0
				], p / 100);
				return derived(a, `color-mix(in srgb,${a.css} ${num(p)}%,transparent)`, rgba);
			}
			case "invert": return this.invert(this.evaluate(x));
			case "adjust": {
				const a = this.evaluate(x);
				const [r, g, b] = e.args.slice(1).map((arg) => {
					if (arg.k !== "num" || Math.abs(arg.value) > 255) throw new SyntaxError("adjust needs a number from -255 to 255");
					return arg.value;
				});
				const from = rgbChannels(a);
				const rgba = from && adjustChannels(from, r, g, b);
				const ch = (c, d) => `clamp(0, ${c} ${d < 0 ? "-" : "+"} ${num(Math.abs(d))}, 255)`;
				return derived(a, `rgb(from ${a.css} ${ch("r", r)} ${ch("g", g)} ${ch("b", b)} / alpha)`, rgba);
			}
			case "contrast": {
				const on = this.evaluate(x);
				const bg = this.opaque(on.rgba);
				const a = this.evaluate(y);
				const b = this.evaluate(z);
				if (!bg || !a.rgba || !b.rgba) return {
					...a,
					authored: contrastSource(on, a, b, a)
				};
				const oa = this.opaque(a.rgba, bg);
				const ob = this.opaque(b.rgba, bg);
				const ra = contrastRatio(oa, bg);
				const rb = contrastRatio(ob, bg);
				const pick = ra >= AA || ra >= rb ? a : b;
				const { css, plan } = contrastCss(on.css, [
					1,
					a.rgba,
					luminance(oa)
				], [
					1,
					b.rgba,
					luminance(ob)
				], a.contrast, b.contrast);
				return {
					css,
					lit: pick.lit,
					rgba: pick.rgba,
					authored: contrastSource(on, a, b, pick),
					deps: on.deps,
					contrast: plan
				};
			}
		}
	}
	/**
	* An HSL step (khroma's `adjust`, `lighten`, `darken`; D117, D258). It starts from the HSL
	* channels of an earlier HSL step, as khroma reads v12's hsl() strings.
	*/
	hslStep(a, dh, dl, css) {
		if (!a.rgba) return derived(a, css, void 0);
		const hsl = shiftHsl(a.hsl ?? rgbToHsl(a.rgba), dh, dl);
		return derived(a, css, hslToRgb(hsl, a.rgba[3]), hsl);
	}
	/** khroma's `adjust(c, { h })`, v12's cScale hue steps (D258). */
	adjustHue(a, deg) {
		const h = deg?.k === "num" ? deg.value : NaN;
		if (!(Math.abs(h) <= 360)) throw new SyntaxError("adjustHue needs degrees, ±360");
		if (h === 0) return a;
		const turn = `calc(h ${h < 0 ? "-" : "+"} ${num(Math.abs(h))})`;
		return this.hslStep(a, h, 0, `hsl(from ${a.css} ${turn} s l / alpha)`);
	}
	/** v12's `this.v || derived`: the author's value, else the theme's derivation (D258). */
	ifSet(v, fallback) {
		const slot = v.k === "ref" && !own(this.defs, v.name) ? PALETTE_SLOT.exec(v.name) : null;
		if (v.k !== "ref" || !slot && !own(this.defs, v.name)) throw new SyntaxError("ifSet needs a variable");
		if (slot ? this.palettes.slots.has(v.name) || this.palettes.user[slot[1]]?.[+slot[2]] !== void 0 : this.overrides.has(v.name)) return this.evaluate(v);
		const b = this.evaluate(fallback);
		return slot ? b : {
			...b,
			css: `var(--mermaid-${v.name},${b.css})`
		};
	}
	invert(a) {
		const from = rgbChannels(a);
		const rgba = from && invertColor(from);
		return derived(a, `color(from ${a.css} srgb calc(1 - r) calc(1 - g) calc(1 - b) / alpha)`, rgba);
	}
	mix(a, b, p) {
		const rgba = a.rgba && b.rgba && mixColors(a.rgba, b.rgba, 1 - p / 100);
		return {
			...derived(a, `color-mix(in srgb,${a.css} ${num(100 - p)}%,${b.css})`, rgba),
			authored: authoredBy(a, b),
			deps: [...a.deps, ...b.deps]
		};
	}
	/** A colour composited over `under` (default: the background), so contrast is honest. */
	opaque(c, under) {
		if (!c || c[3] >= 1) return c;
		const bg = under ?? this.opaque(this.get("background").rgba, WHITE) ?? WHITE;
		return composite(c, bg);
	}
};
function checkOverrides(vars, defs, warn) {
	const out = /* @__PURE__ */ new Map();
	if (!vars) return out;
	for (const name of Object.keys(vars)) {
		const def = own(defs, name) ? defs[name] : void 0;
		const raw = vars[name];
		if (!def || def.kind === "palette" || raw === void 0 || raw === null || raw === "") continue;
		const v = checkValue(def.kind, raw);
		if (v === void 0) {
			warn?.({
				code: "THEME_VARIABLE_DROPPED",
				message: `themeVariables.${name} value ${JSON.stringify(String(raw).slice(0, 60))} is not allowed and was dropped.`
			});
			continue;
		}
		out.set(name, v);
	}
	return out;
}
/**
* The family entries of `table` that apply under `spec` (D331): the fallback chain from the
* deepest fallback up to the spec's own family, each level's dark entries over its own when the
* spec is a dark theme (its trait, not the author's `darkMode`, as for a spec's own values).
*/
function familyEntries(table, spec) {
	const chain = [];
	for (let f = spec.family; f;) {
		const e = table?.families?.[f];
		if (!e || chain.includes(e)) break;
		chain.unshift(e);
		f = e.fallback;
	}
	const rules = {};
	const lits = {};
	for (const e of chain) for (const x of [e, spec.dark ? e.dark : void 0]) {
		Object.assign(rules, x?.rules);
		Object.assign(lits, x?.values, x?.tokens);
	}
	return {
		rules,
		lits
	};
}
/** An author's value that sets nothing: absent, empty, or an empty list (D545). */
const unset = (v) => v === void 0 || v === null || v === "" || Array.isArray(v) && v.length === 0;
/**
* `themeVariables` with the table's nested section (`themeVariables.packet.startByteColor`)
* mapped onto its flat names key by key (D335, D540). A flat name the author set wins; one
* {@link unset} leaves the nested key to apply.
*/
function flatten(tv, table) {
	const sec = table?.section !== void 0 ? tv?.[table.section] : void 0;
	if (!tv || typeof sec !== "object" || sec === null) return tv;
	const out = { ...tv };
	for (const [name, { nested: key }] of Object.entries(table.vars)) if (key !== void 0 && own(sec, key) && unset(out[name])) out[name] = sec[key];
	return out;
}
const PARTS = /* @__PURE__ */ new WeakMap();
const NONE = {};
function themeParts(spec, options) {
	const tv = flatten(options.themeVariables, options.diagram);
	const key = tv === void 0 || !Object.keys(tv).length ? "" : dataKey(options.themeVariables);
	if (key === void 0) return deriveParts(spec, options, tv);
	const path = [
		spec,
		options.dark ?? NONE,
		options.diagram ?? NONE,
		options.rules ?? NONE
	];
	const [parts, hit] = kept(keptLeaf(PARTS, path), key, () => deriveParts(spec, options, tv));
	if (hit) for (const w of parts.warnings) options.warn?.(w);
	return parts;
}
function deriveParts(spec, options, tv) {
	const table = options.diagram;
	const warnings = [];
	const warn = (w) => {
		warnings.push(w);
		options.warn?.(w);
	};
	const defs = { ...THEME_VARIABLE_TABLE };
	const fragment = {};
	for (const [name, r] of Object.entries(options.rules ?? {})) {
		if (table && own(table.vars, name) && !own(THEME_VARIABLE_TABLE, name)) continue;
		fragment[name] = r;
		if (!own(defs, name)) defs[name] = {
			alias: name,
			kind: "color"
		};
	}
	for (const [name, v] of Object.entries(table?.vars ?? {})) if (!own(THEME_VARIABLE_TABLE, name)) defs[name] = v;
	const overrides = checkOverrides(tv, defs, warn);
	const tablePalettes = Object.keys(defs).filter((name) => defs[name].kind === "palette");
	const authorDark = tv?.darkMode === true || tv?.darkMode === "true";
	const darkMode = spec.dark || authorDark;
	const resolver = (s, dark, palettes) => {
		const fam = familyEntries(table, s);
		const rules = {
			...dark ? DARK_RULES : LIGHT_RULES,
			...table?.rules.light,
			...dark ? table?.rules.dark : void 0,
			...s.rules,
			...fam.rules,
			...fragment
		};
		const written = /* @__PURE__ */ new Set([...Object.keys(s.rules ?? {}), ...Object.keys(fam.rules)]);
		return new Resolver(s, rules, {
			lits: fam.lits,
			rules: written
		}, overrides, defs, palettes);
	};
	return {
		darkMode,
		main: resolver(spec, darkMode, paletteSource(spec, tv, warn, authorDark, tablePalettes)),
		night: options.dark ? resolver(options.dark, true, paletteSource(options.dark, tv, void 0, authorDark, tablePalettes)) : void 0,
		palettes: /* @__PURE__ */ new Map(),
		byName: new Map(Object.entries(defs)),
		rootTexts: { next: /* @__PURE__ */ new Map() },
		paddings: /* @__PURE__ */ new Map(),
		warnings
	};
}
function createTheme(spec, options = {}) {
	const { byName, darkMode, main, night, palettes, rootTexts, paddings } = themeParts(spec, options);
	const vars = options.cssVariables !== false;
	const used = /* @__PURE__ */ new Set();
	let grad;
	const gradient = () => {
		if (grad === void 0) {
			if (main.get("useGradient").lit !== "true") grad = null;
			else {
				const stop = (name) => {
					const lit = main.get(name).lit;
					return vars ? `var(--mermaid-${name},${lit})` : lit;
				};
				grad = {
					id: `${styleScope(options.idPrefix?.() ?? "mermaid")}-gradient`,
					start: stop("gradientStart"),
					stop: stop("gradientStop")
				};
			}
		}
		return grad ?? void 0;
	};
	const def = (name) => {
		const d = byName.get(name);
		if (!d) throw new TypeError(`Unknown theme variable ${JSON.stringify(name)}`);
		return d;
	};
	const ref = (name) => {
		used.add(name);
		return `var(--_${def(name).alias})`;
	};
	const decls = (r, names, colours) => {
		const out = {};
		const seen = /* @__PURE__ */ new Set();
		const visit = (name) => {
			if (seen.has(name)) return;
			seen.add(name);
			const res = r.get(name);
			const d = def(name);
			if (colours === void 0 || d.kind === "color" === colours) out[`--_${d.alias}`] = `var(--mermaid-${name},${res.css})`;
			for (const dep of res.deps) visit(dep);
		};
		for (const name of names) visit(name);
		return out;
	};
	const theme = {
		name: spec.name,
		dark: darkMode,
		cssVariables: vars,
		color(name) {
			if (def(name).kind !== "color") throw new TypeError(`${name} is not a colour`);
			return vars ? ref(name) : main.get(name).lit;
		},
		outline(name) {
			const g = gradient();
			return g ? `url(#${g.id})` : theme.color(name);
		},
		gradient,
		length(name) {
			if (def(name).kind !== "length") throw new TypeError(`${name} is not a length`);
			return vars ? ref(name) : Number(main.get(name).lit);
		},
		number(name) {
			const kind = def(name).kind;
			if (kind !== "length" && kind !== "padding" && kind !== "opacity") throw new TypeError(`${name} is not a length`);
			return Number(main.get(name).lit);
		},
		padding(name, padding) {
			let p = paddings.get(name);
			if (!p) {
				if (def(name).kind !== "padding") throw new TypeError(`${name} is not a padding`);
				const lit = main.get(name).lit;
				const m = RE_PADDING.exec(lit);
				p = m ? {
					scale: true,
					n: Number(m[1] ?? 1)
				} : {
					scale: false,
					n: Number(lit)
				};
				paddings.set(name, p);
			}
			return p.scale ? p.n * padding : p.n;
		},
		font(name = "fontFamily") {
			return vars ? ref(name) : main.get(name).lit;
		},
		filter(name) {
			if (def(name).kind !== "filter") throw new TypeError(`${name} is not a filter`);
			return vars ? ref(name) : main.get(name).lit;
		},
		value: (name) => main.get(name).lit,
		authorColor(name) {
			const resolved = main.get(name);
			if (typeof resolved.authored === "string") return resolved.authored;
			return resolved.authored ? resolved.lit : void 0;
		},
		rgba: (name) => main.get(name).rgba,
		ink(fill) {
			const c = parseColor(fill);
			if (!c || c[3] < .5) return void 0;
			const bg = main.opaque(c);
			const text = main.get("nodeTextColor").rgba;
			if (text && contrastRatio(main.opaque(text, bg), bg) >= AA) return void 0;
			return contrastRatio(BLACK, bg) >= contrastRatio(WHITE, bg) ? "#000000" : "#ffffff";
		},
		rootStyle: () => vars ? decls(main, used, night ? false : void 0) : {},
		rootStyleText() {
			if (!vars) return "";
			let at = rootTexts;
			for (const name of used) {
				let next = at.next.get(name);
				if (!next) at.next.set(name, next = { next: /* @__PURE__ */ new Map() });
				at = next;
			}
			at.text ??= { text: styleText(decls(main, used, night ? false : void 0)) };
			return noteRootText(at.text);
		},
		autoDeclarations: () => vars && night ? {
			light: decls(main, used, true),
			dark: decls(night, used, true)
		} : void 0,
		paletteRgba: (name) => main.palette(name, true),
		palette(name) {
			let list = palettes.get(name);
			if (!list) palettes.set(name, list = main.palette(name));
			return list;
		}
	};
	return theme;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/pipeline/error-svg.js
const MAX_LINES = 16;
const LINE = 18;
const PAD = 16;
const CHAR = 7.8;
function renderErrorSvg(error, ctx = {}) {
	const theme = ctx.theme ?? createTheme(loadedTheme("default"));
	const fill = theme.color("errorBkgColor");
	const ink = theme.color("errorTextColor");
	const all = [`Syntax error in text (${error.code})`, ...error.message.split("\n")];
	const lines = all.length > MAX_LINES ? [...all.slice(0, 15), "…"] : all;
	const width = Math.ceil(Math.max(320, Math.min(1200, 32 + Math.max(...lines.map((l) => l.length)) * CHAR)));
	const height = 32 + lines.length * LINE;
	const w = streamWriter();
	w.open("svg", {
		xmlns: "http://www.w3.org/2000/svg",
		id: ctx.id,
		class: "mermaid mermaid-error",
		viewBox: [
			0,
			0,
			width,
			height
		],
		width: "100%",
		role: "img",
		"aria-roledescription": "error",
		"data-mermaid-version": ctx.version ?? "13",
		style: styleText({ "max-width": px(width) }, theme.rootStyleText())
	});
	w.leaf("rect", {
		class: "error-frame",
		x: 0,
		y: 0,
		width,
		height,
		fill
	});
	w.open("text", {
		class: "error-text",
		fill: ink,
		"font-family": "monospace",
		"font-size": 13,
		"xml:space": "preserve"
	});
	lines.forEach((line, i) => {
		w.open("tspan", {
			x: PAD,
			y: PAD + (i + 1) * LINE - 5
		});
		w.text(line);
		w.close();
	});
	w.close();
	w.close();
	return w.finish();
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/pipeline/extensions.js
function failed(plugin, hook, e) {
	if (e instanceof MermaidError) return e;
	const why = e instanceof Error ? e.message : String(e);
	return new MermaidError("INTERNAL", `Extension "${plugin.id}" failed in ${hook}: ${why}`, { cause: e });
}
/** An inline box's sizes (finite; none negative but its baseline) and its whole fragment. */
function checkBox(box) {
	for (const name of [
		"width",
		"height",
		"baseline"
	]) {
		const n = box[name];
		if (typeof n !== "number" || !Number.isFinite(n) || name !== "baseline" && n < 0) throw new TypeError(`an inline box needs a finite ${name}, got ${String(n)}`);
	}
	checkFragment(box.node);
	return box;
}
const MAX_DEPTH = 64;
/**
* The whole fragment: allowed tags and attribute names, children fragments or strings. The
* error is the extension's (`failed`), which names the hook.
*/
function checkFragment(node, depth = 0) {
	if (depth > MAX_DEPTH) throw new TypeError(`a node is nested over ${MAX_DEPTH} deep`);
	const f = node;
	if (typeof f !== "object" || f === null || typeof f.tag !== "string" || !isAllowedTag(f.tag)) throw new TypeError(`a node holds ${describe(f)}, not an allowed SVG element`);
	checkAttrs(f.tag, f.attrs);
	checkChildren(f.tag, f.children, depth);
}
/** The attributes of a `<tag>` fragment: none, or an object of allowed names. */
function checkAttrs(tag, attrs) {
	if (attrs === void 0) return;
	if (typeof attrs !== "object" || attrs === null) throw new TypeError(`<${tag}> has attrs that are not an object`);
	for (const name of Object.keys(attrs)) if (!isAllowedAttr(name)) throw new TypeError(`${name} on <${tag}> is not an allowed attribute`);
}
/** The children of a `<tag>` fragment at `depth`: none, or an array of strings and fragments. */
function checkChildren(tag, children, depth) {
	if (children === void 0) return;
	if (!Array.isArray(children)) throw new TypeError(`<${tag}> has children that are not an array`);
	for (const child of children) if (typeof child !== "string") checkFragment(child, depth + 1);
}
function describe(f) {
	if (f === null || typeof f !== "object") return String(f);
	return typeof f.tag === "string" ? `<${f.tag}>` : "an element without a tag";
}
/** `provider` with its boxes checked, and its failures reported as `plugin`'s. */
function guarded(plugin, provider) {
	const { open, close, pattern, box } = provider;
	if (typeof box !== "function" || !(pattern instanceof RegExp || open && close && typeof open === "string" && typeof close === "string")) throw new TypeError(`Extension "${plugin.id}": an inline provider needs open and close strings or a pattern, and box()`);
	return {
		...provider,
		box: (source, request) => {
			try {
				const b = provider.box(source, request);
				return b && checkBox(b);
			} catch (e) {
				throw failed(plugin, "inline", e);
			}
		}
	};
}
function checkOutline(plugin, o) {
	if (o === void 0) return void 0;
	const d = o;
	if (typeof d !== "object" || d === null || typeof d.active !== "function" || typeof d.draw !== "function") throw new TypeError(`Extension "${plugin.id}": outline needs active() and draw()`);
	return d;
}
/**
* `drawer.draw` behind a sink that admits `<g>` and `<path>` (the writer checks attribute names),
* balanced within each call, and with its failures reported as `plugin`'s; `wrote` once it writes.
* Each call gets `ctx`, the render's hook context (D655).
*/
function guardedOutline(plugin, drawer, ctx) {
	const active = {
		id: plugin.id,
		wrote: false,
		draw: (role, tag, attrs, w) => {
			let depth = 0;
			let live = true;
			const alive = () => {
				if (!live) throw new TypeError("an outline sink was used after its draw() returned");
				active.wrote = true;
			};
			const sink = {
				open(t, a) {
					alive();
					if (t !== "g") throw new TypeError(`an outline sink opens <g> only, not <${String(t)}>`);
					w.open(t, a);
					depth++;
				},
				leaf(t, a) {
					alive();
					if (t !== "path") throw new TypeError(`an outline sink writes <path> leaves only, not <${String(t)}>`);
					w.leaf(t, a);
				},
				close() {
					alive();
					if (depth === 0) throw new TypeError("an outline sink close() without its open()");
					depth--;
					w.close();
				},
				path: () => w.path()
			};
			try {
				const drawn = drawer.draw(role, tag, attrs, sink, ctx);
				if (typeof drawn !== "boolean") throw new TypeError(`draw() must return a boolean, got ${typeof drawn}`);
				if (depth !== 0) throw new TypeError(`draw() returned with ${depth} <g> still open`);
				return drawn;
			} catch (e) {
				throw failed(plugin, "outline", e);
			} finally {
				live = false;
			}
		}
	};
	return active;
}
const providesResource = (provided, needed) => provided.kind === needed.kind && (provided.name === needed.name || provided.name === "*");
function checkResources(plugin, r) {
	if (r === void 0) return void 0;
	const res = r;
	if (typeof res !== "object" || res === null || !Array.isArray(res.provides) || typeof res.missing !== "function" || typeof res.load !== "function") throw new TypeError(`Extension "${plugin.id}": resources needs provides, missing() and load()`);
	return res;
}
/** `plugin[hook]`, when the extension has one, needs a `method()` function. */
function checkProvider(plugin, hook, method) {
	const provider = plugin[hook];
	if (provider && typeof provider[method] !== "function") throw new TypeError(`Extension "${plugin.id}": ${hook} needs a ${method}() function`);
}
/**
* Gives the render's `spans` the whole-label providers of `list` as one function (D695), for
* label layout to ask: the first box, checked, with a failure reported as its extension's.
* `context` gives an extension's hook context. Without a provider, `spans` is left as it is.
*/
function setLabelBoxer(list, spans, context) {
	const labellers = list.filter((p) => p.label);
	if (!labellers[0] || !spans) return;
	spans.boxer = labelBoxer(labellers, context);
}
/** The first box of `labellers`, checked, with a failure reported as its extension's. */
function labelBoxer(labellers, context) {
	return (raw, request) => {
		for (const p of labellers) try {
			const box = p.label.box(raw, request, context(p));
			if (box) return checkBox(box);
		} catch (e) {
			throw failed(p, "label", e);
		}
	};
}
/** `resource` and its loader, with a failed load reported as `plugin`'s. */
function need(plugin, resources, resource) {
	return {
		resource,
		load: () => Promise.resolve().then(() => resources.load(resource)).catch((e) => {
			throw failed(plugin, "resources", e);
		})
	};
}
/**
* The registered extensions, in registration order. One per `mermaid` API object; call
* {@link HookRunner.start} once per render.
*/
var HookRunner = class {
	list = [];
	providers = /* @__PURE__ */ new Map();
	/** Each extension's `resources`, checked once at registration. */
	loaders = /* @__PURE__ */ new Map();
	/** Each extension's outline drawer, checked once at registration. */
	drawers = /* @__PURE__ */ new Map();
	/** Adds an extension, or replaces the one with the same id in place (keeping its order). */
	register(plugin) {
		if (typeof plugin.id !== "string" || plugin.id === "") throw new TypeError("An extension plugin needs a non-empty string id");
		const inline = plugin.inline ?? [];
		if (!Array.isArray(inline)) throw new TypeError(`Extension "${plugin.id}": inline must be an array of providers`);
		const providers = inline.map((p) => guarded(plugin, p));
		const resources = checkResources(plugin, plugin.resources);
		checkProvider(plugin, "glyphs", "glyph");
		checkProvider(plugin, "label", "box");
		const drawer = checkOutline(plugin, plugin.outline);
		const at = this.list.findIndex((p) => p.id === plugin.id);
		if (at >= 0) {
			this.providers.delete(this.list[at]);
			this.loaders.delete(this.list[at]);
			this.drawers.delete(this.list[at]);
			this.list[at] = plugin;
		} else this.list.push(plugin);
		this.providers.set(plugin, providers);
		if (resources) this.loaders.set(plugin, resources);
		if (drawer) this.drawers.set(plugin, drawer);
	}
	/**
	* What the registered extensions report missing for `parse` (R-API-2, D178), in registration
	* order, each with its loader. A resource an extension does not provide is an error, except an
	* `iconPack`, which `request.iconPacks` loads (D294): loading an unregistered or `ready` pack
	* does nothing, and a `failed` one runs its loader again.
	*/
	resources(parse, request) {
		return this.list.flatMap((p) => {
			const resources = this.loaders.get(p);
			if (!resources) return [];
			try {
				return resources.missing(parse, request).map((r) => {
					if (r.kind === "iconPack") return {
						resource: r,
						load: () => request.iconPacks.load(r.name)
					};
					if (!resources.provides.some((q) => providesResource(q, r))) throw new TypeError(`missing() reported ${r.kind} "${r.name}", which it does not provide`);
					return need(p, resources, r);
				});
			} catch (e) {
				throw failed(p, "resources", e);
			}
		});
	}
	/** Every resource of `kind` the registered extensions provide, for `preload`. */
	provided(kind) {
		return this.list.flatMap((p) => {
			const resources = this.loaders.get(p);
			if (!resources) return [];
			return resources.provides.filter((r) => r.kind === kind && r.name !== "*").map((r) => need(p, resources, r));
		});
	}
	/** Every extension's inline-box providers, in registration order (D177). */
	inline() {
		return this.list.flatMap((p) => this.providers.get(p) ?? []);
	}
	/**
	* One render's `RenderContext.icon` (D293), or `undefined` when no extension has `glyphs`. It
	* asks each extension in registration order and returns the first glyph, checked (its size is
	* the provider's to honour); else `null` when one reported the name unresolved; else, for a
	* caller that asks (`pending: true`), `'pending'` when one has it as a placeholder. `spans`
	* gives the render's once-per-render warnings and scratch (`InlineSpans`).
	*/
	icon(spans, iconPacks) {
		const list = this.list.filter((p) => p.glyphs);
		if (!list[0]) return void 0;
		const { warn, scratch } = spans;
		const lookup = (name, size, options) => {
			const { pending: asked, ...rest } = options ?? {};
			const request = {
				...rest,
				size,
				warn,
				iconPacks,
				scratch
			};
			let unresolved = false;
			let pending;
			for (const p of list) try {
				const glyph = p.glyphs.glyph(name, request);
				if (glyph === "pending") pending = asked;
				else if (glyph) return checkFragment(glyph), glyph;
				else if (glyph === null) unresolved = true;
			} catch (e) {
				throw failed(p, "glyphs", e);
			}
			if (unresolved) return null;
			return pending ? "pending" : void 0;
		};
		return lookup;
	}
	get size() {
		return this.list.length;
	}
	/**
	* Whether an extension reads the AST (DESIGN §4.2): a `postParse` hook needs the full parse,
	* and the drawn elements' `data-ast` to find the AST nodes' elements again.
	*/
	get readsAst() {
		return this.list.some((p) => typeof p.postParse === "function");
	}
	/** Every claim of every extension, for `DiagramParseContext.claims`. */
	claims() {
		return [...new Set(this.list.flatMap((p) => p.claims ?? []))];
	}
	/** The hooks of one render with `ctx`; `diagram` is the diagram plugin id. */
	start(ctx, diagram) {
		const list = [...this.list];
		const contexts = /* @__PURE__ */ new Map();
		const states = /* @__PURE__ */ new Map();
		const stateOf = (p) => {
			let s = states.get(p);
			if (!s) states.set(p, s = {});
			return s;
		};
		const context = (p) => {
			let c = contexts.get(p);
			if (!c) contexts.set(p, c = Object.freeze({
				...ctx,
				diagram,
				state: stateOf(p)
			}));
			return c;
		};
		const each = (hook, value, call) => {
			for (const p of list) {
				if (typeof p[hook] !== "function") continue;
				try {
					value = call(p, value);
				} catch (e) {
					throw failed(p, hook, e);
				}
			}
			return value;
		};
		setLabelBoxer(list, ctx.inline, context);
		const owner = list.find((p) => this.drawers.has(p));
		let outline = owner === void 0 ? void 0 : null;
		const activeOutline = () => {
			if (outline !== null) return outline;
			const p = owner;
			const drawer = this.drawers.get(p);
			const c = context(p);
			let on;
			try {
				on = drawer.active(c);
				if (typeof on !== "boolean") throw new TypeError(`active() must return a boolean, got ${typeof on}`);
			} catch (e) {
				throw failed(p, "outline", e);
			}
			outline = on ? guardedOutline(p, drawer, c) : void 0;
			return outline;
		};
		return {
			editsTree: list.some((p) => typeof p.postRender === "function"),
			mounts: list.some((p) => typeof p.afterMount === "function"),
			postParse: (ast) => each("postParse", ast, (p, a) => {
				const out = p.postParse(a, context(p));
				if (typeof out !== "object" || out === null || typeof out.type !== "string") throw new TypeError("postParse must return an AST node");
				return out;
			}),
			postLayout: (laidOut) => each("postLayout", laidOut, (p, l) => {
				const out = p.postLayout(l, context(p));
				if (typeof out !== "object" || out === null || out.kind !== l.kind) throw new TypeError(`postLayout must return the kind it was given ("${l.kind}"), got "${out?.kind}"`);
				if (out.diagram !== l.diagram) throw new TypeError("postLayout must not change the diagram id");
				if (out.units !== l.units) throw new TypeError("postLayout must not change the units");
				return out;
			}),
			postRender: (tree) => void each("postRender", tree, (p, t) => {
				p.postRender(t, context(p));
				return t;
			}),
			afterMount: (el, result, mount) => void each("afterMount", el, (p, e) => {
				p.afterMount(e, result, stateOf(p), mount);
				return e;
			}),
			outline: activeOutline
		};
	}
};
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/embeds.js
/**
* Embedded diagrams (ADR-15): what every parse needs, blocks or not. The block pass itself
* (`block-pass.ts`) is a chunk of its own, loaded by the first prepare, render or parse of a
* text with a block, so a document without one never fetches it.
*/
/** The blocks a parse lists, none when the type hosts none. */
function embedsOf(parse) {
	return parse.embeds ?? [];
}
/**
* `pre` without the directives (and their diagnostics) inside the bodies of `parse`'s blocks:
* a `%%{init}%%` in a block configures the block, not its host. `pre` itself when none is.
*/
function outsideBlocks(pre, parse) {
	const bodies = embedsOf(parse);
	if (bodies.length === 0) return pre;
	const inside = ({ range }) => bodies.some((b) => range.start >= b.offset && range.start < b.offset + b.text.length);
	if (!pre.directives.some(inside)) return pre;
	return {
		...pre,
		directives: pre.directives.filter((d) => !inside(d)),
		diagnostics: pre.diagnostics.filter((d) => !inside(d))
	};
}
/**
* The binder maker of a draw with no block: the interactions run's afterMount on the mount
* element, when it mounts. A draw with blocks takes the block pass's.
*/
function plainMounter(run) {
	return (result) => run?.mounts ? (el, mount) => run.afterMount(el, result, mount) : void 0;
}
function blockLoader(k, rt) {
	let loading;
	let pass;
	const has = (a) => embedsOf(a.prepared.parse).length > 0;
	function of(a) {
		if (!has(a)) return void 0;
		if (!pass) throw new NotLoadedError([{
			kind: "diagram",
			name: "mermaid blocks"
		}]);
		return pass;
	}
	return {
		async load(a) {
			if (!has(a)) return void 0;
			loading ??= import("./block-pass-58eb5b36.js").then((m) => m.blockPass(k, rt));
			return pass ??= await loading;
		},
		of,
		foldedType: (a, s) => of(a)?.foldedType(a, s),
		lookup: (blocks, prefix, warn) => (blocks && pass?.lazy(blocks, prefix, warn)) ?? {
			embed: void 0,
			mounter: plainMounter
		}
	};
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/analyser.js
/**
* The analyser of one API object (DESIGN §3 steps 1–4): detect, site config, parse, and the
* cache of what they made. Every registration drops the cache through `invalidate()`, the one
* place it is cleared from.
*/
/** Whether `diagnostics` hold an error: only then does `errorFromDiagnostics` make one. */
function hasError(diagnostics) {
	for (const d of diagnostics) if (d.severity === "error") return true;
	return false;
}
/** Hands the warnings among `diagnostics` to `warn`, with EOF ranges clamped against `text`. */
function warnOf(text, diagnostics, warn) {
	for (const d of diagnostics) if (d.severity === "warning") warn(clampDiagnosticEof(text, d));
}
var Analyser = class {
	registry;
	siteConfigs;
	claims;
	readsAst;
	/** The analyses of recent texts, each valid only for the snapshot it was made with. */
	cache = new AnalysisCache();
	/** The configs of recent diagram-text configs, by value, over each site config. */
	texts = /* @__PURE__ */ new WeakMap();
	/**
	* `claims`: what the registered extensions claim of a parse, read at each parse because the
	* hooks are rebuilt after a registration. `readsAst`: whether a `postParse` hook of a render
	* of `plugin` with `config` reads the AST, so its parse is full (DESIGN §4.2).
	*/
	constructor(registry, siteConfigs, claims, readsAst) {
		this.registry = registry;
		this.siteConfigs = siteConfigs;
		this.claims = claims;
		this.readsAst = readsAst;
	}
	/** Drops every parsed text: a registration changes how texts detect, resolve and parse. */
	invalidate() {
		this.cache.clear();
		this.texts = /* @__PURE__ */ new WeakMap();
	}
	/** The author's config layers and the config they resolve to, over the site's and a host's. */
	layers(pre, snap, plugin, detected, warn, host) {
		const section = sectionOf(detected, plugin);
		let front = pre.frontMatter?.config;
		let directives = directiveConfig(pre, section);
		const hit = this.siteConfigs.get(snap, plugin, detected, section, this.registry.fragments());
		for (const w of hit.warnings) warn(w);
		if (host) ({front, directives} = host.layers(front, directives, hit.site, warn));
		let config = host ? resolveText(hit.site, front, directives, {
			warn,
			under: host.config
		}) : textConfig(this.texts, hit, front, directives, warn);
		if (host) config = host.resolve(config, [section ?? []].flat());
		return {
			config,
			secure: hit.site.secure,
			sources: [
				hit.site.site,
				front,
				...directives
			]
		};
	}
	/**
	* Detect, resolve config and parse with a loaded plugin (DESIGN §3 steps 1–4). The parse is
	* lean (DESIGN §4.2) unless the call asks for it `full` or a `postParse` hook of the render
	* reads the AST; a lean parse with an error is parsed again in full for its diagnostics.
	*/
	analyse(text, snap, plugin, { detected, pre }, host, full = false) {
		const warnings = [];
		const warn = (w) => void warnings.push(toWarning(w, this.registry.fragments()));
		warnOf(text, pre.diagnostics, warn);
		const { config, sources, secure } = this.layers(pre, snap, plugin, detected, warn, host);
		const t = stageStart();
		const claims = this.claims();
		const ctx = claims.length > 0 ? {
			config,
			preprocessed: pre,
			limits: snap.limits,
			claims
		} : {
			config,
			preprocessed: pre,
			limits: snap.limits
		};
		const readsAst = this.readsAst(plugin, config);
		const dataAst = dataAstOf(snap.options, plugin, readsAst);
		const parsed = parseStep(plugin, text, ctx, !full && !readsAst, dataAst);
		const parse = parsed.lean;
		stageEnd("parse", t);
		const outside = outsideBlocks(pre, parse);
		if (outside !== pre) return this.analyse(text, snap, plugin, {
			detected,
			pre: outside
		}, host, full);
		if (hasError(pre.diagnostics) || hasError(parse.diagnostics)) throw errorFromDiagnostics(text, [...pre.diagnostics, ...parse.diagnostics]);
		warnOf(text, parse.diagnostics, warn);
		return {
			analysis: {
				detected,
				plugin,
				prepared: {
					diagramType: detected.type,
					config,
					parse,
					warnings
				},
				source: text,
				title: pre.frontMatter?.title,
				sources,
				secure,
				dataAst,
				full: () => fullParse(plugin, text, ctx)
			},
			full: parsed.full
		};
	}
	detect(text, s) {
		checkSource(text, s.limits);
		const pre = preprocess(text);
		if (hasError(pre.diagnostics)) throw errorFromDiagnostics(text, pre.diagnostics);
		return {
			detected: this.registry.detect(text, pre, s.config),
			pre
		};
	}
	/**
	* Whether `a`'s type has text output (R-ASCII-5, D80). Asked by type: a type can draw fewer
	* formats than its plugin (`typeOptions` `formats`).
	*/
	textOf(a) {
		return a.detected.id !== void 0 && this.registry.formats(a.detected.type).includes("ascii");
	}
	/** Throws `UnsupportedFormatError` unless `detected` declares ascii (R-ASCII-5, D80). */
	checkText(detected) {
		if (!this.textOf({ detected })) throw new UnsupportedFormatError(detected.type, "ascii");
	}
	/** `detect`, for a type with a plugin package that can draw `ascii` when that is asked for. */
	detectSupported(text, s, ascii) {
		const found = this.detect(text, s);
		const { detected } = found;
		if (detected.id === void 0) throw unsupportedDiagram(detected.type);
		if (ascii) this.checkText(detected);
		return found;
	}
	/**
	* Parses with the loaded `plugin` and caches the analysis (DESIGN §3 steps 2–4): only its
	* lean parse; a full parse goes to the call that asked for it.
	*/
	analysisOf(text, s, found, plugin, full = false) {
		if (!plugin) throw unsupportedDiagram(found.detected.type);
		const parsed = this.analyse(text, s, plugin, found, void 0, full);
		this.cache.set(text, s, parsed.analysis);
		return parsed;
	}
};
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/dom.js
/**
* The browser DOM adapter (DESIGN §3, §11, §12.2; R-API-6, R-API-7, R-ERR-3, D33, D49):
* `run()` replaces `.mermaid` elements as v12 did, `mount()` keeps one element rendered.
* Everything DOM lives here; core and the pure API never touch the document (R-ARCH-1).
*
* - A failing diagram is replaced by core's error image unless `suppressErrorRendering`.
* - After the svg is inserted, `result.bindFunctions(el)` runs once: it is the extension
*   `afterMount` entry point (#22).
* - The browser measurer is `canvasMeasurer` (selected in `selectMeasurer`); a host's
*   `--mermaid-fontFamily` on the element is what the svg draws with, so it is measured too.
*/
/** v12's `utils.entityDecode`: decodes entities in the element's markup, keeps tags as text. */
function entityDecode(html) {
	const decoder = document.createElement("div");
	decoder.innerHTML = escape(html).replace(/%26/g, "&").replace(/%23/g, "#").replace(/%3B/g, ";");
	return unescape(decoder.textContent);
}
/** ts-dedent as v12 used it: drops the indentation common to every line after the first. */
function dedent(text) {
	let out = text.replace(/\r?\n[\t ]*$/, "");
	const indents = out.match(/\n(?:[\t ]+|(?!\s).)/g);
	if (indents) {
		const min = Math.min(...indents.map((m) => m.length - 1 - m.slice(1).replace(/[\t ]/g, "").length));
		out = out.replace(new RegExp(`\\n[\\t ]{${min}}`, "g"), "\n");
	}
	return out.replace(/^\r?\n/, "");
}
/** The diagram text of a `.mermaid` element, cleaned as v12's `run()` did. */
function elementText(el) {
	return dedent(entityDecode(el.innerHTML)).trim().replace(/<br\s*\/?>/gi, "<br/>");
}
/** The host's `--mermaid-fontFamily` on `el`, as per-call config so it is measured. */
function fontConfig(el, base) {
	let css = "";
	try {
		css = getComputedStyle(el).getPropertyValue("--mermaid-fontFamily").trim();
	} catch {
		return base;
	}
	if (!css) return base;
	const fontFamily = resolveFontFamily(void 0, css);
	const vars = base?.themeVariables ?? {};
	return {
		...base,
		themeVariables: {
			...vars,
			fontFamily
		}
	};
}
/** v12's `init(config?, nodes?, callback?)`, over an API object's `initialize` and `run` (D643). */
function v12Init(initialize, run) {
	/**
	* @deprecated Use `initialize(config)` and `run({ querySelector, nodes, postRenderCallback })`.
	* `nodes` is a selector, an element or a list of elements (default `.mermaid`), and
	* `callback` is called with each rendered diagram's id.
	*/
	return async function init(config, nodes, callback) {
		if (config) initialize(config);
		const options = { querySelector: ".mermaid" };
		if (callback) options.postRenderCallback = callback;
		if (typeof nodes === "string") options.querySelector = nodes;
		else if (nodes) options.nodes = "nodeType" in nodes ? [nodes] : nodes;
		await run(options);
	};
}
/**
* What `run()` gives `afterMount` (D833): the element's text, and a `rerender` that draws other
* text into the element and binds it again with the new text.
*/
function runMount(draw, el, id, text) {
	return {
		source: text,
		async rerender(next) {
			const result = await draw(next, {
				id,
				config: fontConfig(el, void 0)
			});
			el.innerHTML = result.svg;
			result.bindFunctions?.(el, runMount(draw, el, id, next));
		}
	};
}
/** Surfaces v12-upgrade feature warnings to the console in `run()`, which returns no result (#1719). */
function logUpgradeWarnings(warnings) {
	for (const w of warnings) if (w.code.endsWith("_NOT_RENDERED")) console.warn(`mermaid: ${w.message}`);
}
function showError(el, error, suppress, version = "") {
	if (!suppress) el.innerHTML = renderErrorSvg(error, { version });
}
/** Per-instance `startOnLoad` state and `window` `load` listener wiring (D913, D643). */
function createStartOnLoad(host, run) {
	let defaultOn = false;
	let disabled = false;
	let propOn;
	let registered = false;
	let listening = false;
	let scheduled = false;
	const enabled = () => !disabled && (propOn ?? host.siteConfig().startOnLoad ?? defaultOn);
	function contentLoaded() {
		if (enabled()) run({ suppressErrors: true });
	}
	function sync() {
		const g = globalThis;
		const w = g.window;
		if (typeof w?.addEventListener !== "function") return;
		if (enabled()) {
			if (registered) return;
			registered = true;
			if (g.document?.readyState === "complete") {
				if (!scheduled) {
					scheduled = true;
					queueMicrotask(() => (scheduled = false, contentLoaded()));
				}
			} else {
				listening = true;
				w.addEventListener("load", contentLoaded, false);
			}
			return;
		}
		registered = false;
		if (listening) {
			listening = false;
			w.removeEventListener?.("load", contentLoaded, false);
		}
	}
	return {
		contentLoaded,
		startOnLoad: {
			enabled,
			setProp(v) {
				propOn = Boolean(v);
				sync();
			},
			onInitialize(config) {
				if (isPlain(config) && "startOnLoad" in config) propOn = void 0;
				sync();
			},
			setCdn(on) {
				if (on) defaultOn = true;
				else disabled = true;
				sync();
			}
		}
	};
}
function createDomAdapter(host) {
	let counter = 0;
	async function draw(text, options, skipFonts) {
		await host.prepare(text, options, skipFonts);
		return host.renderSync(text, options);
	}
	async function runThrows(options) {
		const conf = host.siteConfig();
		const nodes = Array.prototype.slice.call(options.nodes ?? document.querySelectorAll(options.querySelector ?? ".mermaid"));
		if (conf.deterministicIds) counter = conf.deterministicIDSeed?.length ?? 0;
		const errors = [];
		for (const el of nodes) {
			if (el.getAttribute("data-processed") || el.closest("svg")) continue;
			el.setAttribute("data-processed", "true");
			const id = `mermaid-${counter++}`;
			const text = elementText(el);
			let result;
			try {
				result = await draw(text, {
					id,
					config: fontConfig(el, void 0)
				});
			} catch (e) {
				const error = toMermaidError(e);
				showError(el, error, conf.suppressErrorRendering, host.version);
				errors.push(error);
				host.onParseError(error);
				continue;
			}
			logUpgradeWarnings(result.warnings);
			try {
				el.innerHTML = result.svg;
				if (options.postRenderCallback) await options.postRenderCallback(id);
				result.bindFunctions?.(el, runMount(draw, el, id, text));
			} catch (e) {
				errors.push(toMermaidError(e));
			}
		}
		if (errors[0] !== void 0) throw errors[0];
	}
	/** v12's `run()`: renders every unprocessed `.mermaid` element, carrying on after failures. */
	async function run(options = { querySelector: ".mermaid" }) {
		try {
			await runThrows(options);
		} catch (e) {
			if (!options.suppressErrors) throw e;
		}
	}
	/** Renders `text` into `el` and keeps it rendered (R-API-7). */
	function mount(el, text, options = {}) {
		const id = options.id ?? `mermaid-${counter++}`;
		const tracksWidth = options.availableWidth === true;
		let source = text;
		let shown;
		let result;
		let error;
		let destroyed = false;
		let lastWidth = -1;
		let queued;
		let running = Promise.resolve();
		const width = () => {
			if (typeof options.availableWidth === "number") return options.availableWidth;
			if (!tracksWidth) return void 0;
			const cs = getComputedStyle(el);
			return el.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
		};
		async function once() {
			const availableWidth = width();
			if (availableWidth !== void 0) lastWidth = Math.round(availableWidth);
			const renderOptions = {
				id,
				config: fontConfig(el, options.config),
				...options.placeholders ? { placeholders: true } : {},
				...availableWidth !== void 0 ? { availableWidth } : {}
			};
			try {
				const drawing = source;
				const next = await draw(drawing, renderOptions, true);
				if (destroyed) return next;
				result = next;
				error = void 0;
				if (next.svg !== shown) {
					el.innerHTML = next.svg;
					shown = next.svg;
				}
				next.bindFunctions?.(el, {
					source: drawing,
					rerender: refreshWith
				});
				return next;
			} catch (e) {
				error = toMermaidError(e);
				if (!destroyed) {
					const suppress = options.config?.suppressErrorRendering ?? host.siteConfig().suppressErrorRendering;
					showError(el, error, suppress, host.version);
					if (!suppress) shown = void 0;
				}
				throw error;
			}
		}
		function refresh() {
			if (queued) return queued;
			const p = running.then(() => {
				queued = void 0;
				return once();
			});
			queued = p;
			running = p.catch(() => void 0);
			return p;
		}
		const refreshWith = (next) => (source = next, refresh());
		const background = () => {
			if (!destroyed) refresh().catch(() => void 0);
		};
		let observer;
		if (tracksWidth && typeof ResizeObserver !== "undefined") {
			observer = new ResizeObserver(() => {
				const w = width();
				if (w !== void 0 && Math.round(w) !== lastWidth) background();
			});
			observer.observe(el);
		}
		const fonts = typeof document === "undefined" ? void 0 : document.fonts;
		const afterLoad = () => {
			fonts?.ready?.then(background, background);
		};
		fonts?.addEventListener?.("loading", afterLoad);
		if (fonts?.status === "loading") afterLoad();
		const ready = refresh();
		ready.catch(() => void 0);
		return {
			element: el,
			get result() {
				return result;
			},
			get error() {
				return error;
			},
			ready,
			update: refreshWith,
			destroy() {
				destroyed = true;
				observer?.disconnect();
				fonts?.removeEventListener?.("loading", afterLoad);
			}
		};
	}
	return {
		run,
		mount,
		...createStartOnLoad(host, run)
	};
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/icon-packs.js
/**
* One API object's packs (D294): what extensions read (and resource requests load) through, with
* no `register`, and what `registerIconPacks` calls. Packs are not checked: the extension checks
* what it reads.
*/
function iconPackRegistry() {
	let entries = /* @__PURE__ */ new Map();
	const state = (name) => {
		const e = entries.get(name);
		if (!e) return void 0;
		if (e.pack) return "ready";
		return e.error === void 0 || e.pending ? "pending" : "failed";
	};
	const load = (name) => {
		const e = entries.get(name);
		if (!e?.loader || e.pack) return Promise.resolve();
		e.pending ??= Promise.resolve().then(e.loader).then((value) => void (e.pack = {
			...value,
			prefix: name
		}), (err) => {
			e.error = String(err?.message ?? err);
			e.pending = void 0;
		});
		return e.pending.then(() => entries.get(name) === e ? void 0 : load(name));
	};
	return [{
		names: () => [...entries.keys()],
		state,
		get: (name) => entries.get(name)?.pack,
		error: (name) => entries.get(name)?.error,
		load
	}, (loaders) => {
		const next = new Map(entries);
		for (const l of Array.isArray(loaders) ? loaders : [0]) {
			const { name, icons, loader } = l ?? {};
			if (typeof name !== "string" || !name || (icons === void 0 ? typeof loader !== "function" : "loader" in l)) throw new TypeError("registerIconPacks() takes [{ name, icons } or { name, loader }]");
			next.set(name, icons === void 0 ? { loader } : { pack: {
				...icons,
				prefix: name
			} });
		}
		entries = next;
	}];
}
/**
* D299: `ICON_PACKS_UNSUPPORTED` while packs are registered and no extension claims icons.
* `mermaid` names the package here; core never does.
*/
const packsUnsupported = (packs, claims) => packs.names()[0] && !claims.includes("icons") ? [{
	code: "ICON_PACKS_UNSUPPORTED",
	message: "registerIconPacks() needs @mermaid-js/plugin-icons registered."
}] : [];
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/measurer.js
/** Entries kept per CSS font; at this size the font's cache is cleared whole (D201). */
const MAX_CACHED = 2e4;
const MONO_FAMILY = "monospace";
function context() {
	try {
		if (typeof OffscreenCanvas !== "undefined") return new OffscreenCanvas(1, 1).getContext("2d");
		if (typeof document !== "undefined" && typeof document.createElement === "function") return document.createElement("canvas").getContext("2d");
	} catch {
		return null;
	}
	return null;
}
function cssFont(font, style) {
	const size = style & (Style.Sub | Style.Sup) ? font.size / SMALLER : font.size;
	return (style & Style.Italic ? "italic " : "") + (style & Style.Bold ? "bold" : String(font.weight)) + ` ${size}px ` + (style & Style.Mono ? MONO_FAMILY : font.family);
}
/**
* A measurer that measures whole strings with canvas `measureText`, or null where there is
* no canvas. Widths are cached per CSS font (20k entries, then cleared whole), except while
* `document.fonts.check` says the font is not loaded yet; all caches are dropped when
* `document.fonts.size` changes, so a late-loading web font is re-measured.
*/
function canvasMeasurer() {
	const ctx = context();
	if (!ctx) return null;
	const fonts = typeof document === "undefined" ? void 0 : document.fonts;
	const entries = /* @__PURE__ */ new Map();
	let faces = fonts?.size;
	let current = "";
	let lastFont;
	let lastStyle = -1;
	let lastCss = "";
	let lastEntry;
	const getEntry = () => {
		if (!lastEntry) entries.set(lastCss, lastEntry = { w: /* @__PURE__ */ new Map() });
		return lastEntry;
	};
	const isLoaded = (text) => {
		if (!faces) return true;
		try {
			return fonts.check(lastCss, text);
		} catch {
			return true;
		}
	};
	const measure = (text) => {
		if (lastCss !== current) ctx.font = current = lastCss;
		return ctx.measureText(text);
	};
	const select = (font, style) => {
		if (fonts?.size !== faces) {
			faces = fonts?.size;
			entries.clear();
			lastStyle = -1;
		}
		if (style === lastStyle && font.size === lastFont?.size && font.weight === lastFont.weight && font.family === lastFont.family) return;
		lastFont = font;
		lastStyle = style;
		lastCss = cssFont(font, style);
		lastEntry = entries.get(lastCss);
	};
	return markMonotone({
		id: "canvas",
		width(text, font, style) {
			select(font, style);
			const hit = lastEntry?.w.get(text);
			if (hit !== void 0) return hit;
			const w = measure(text).width;
			if (isLoaded(text)) {
				const map = getEntry().w;
				if (map.size >= MAX_CACHED) map.clear();
				map.set(text, w);
			} else current = "";
			return w;
		},
		metrics(font) {
			select(font, 0);
			if (lastEntry?.m) return lastEntry.m;
			const m = measure("Mg");
			if (m.fontBoundingBoxAscent === void 0 || m.fontBoundingBoxDescent === void 0) return tableMeasurer.metrics(font);
			const out = {
				ascent: m.fontBoundingBoxAscent,
				descent: m.fontBoundingBoxDescent,
				lineHeight: m.fontBoundingBoxAscent + m.fontBoundingBoxDescent
			};
			if (isLoaded("Mg")) getEntry().m = out;
			else current = "";
			return out;
		}
	});
}
let shared;
/**
* The measurer for a render: the table measurer when `deterministic`, else the integrator's,
* else the shared canvas measurer in a browser, else the table measurer.
*/
function selectMeasurer(options = {}) {
	const table = options.table ?? tableMeasurer;
	if (options.deterministic) return table;
	if (options.measurer) return options.measurer;
	shared ??= canvasMeasurer() ?? void 0;
	return shared ?? table;
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/session.js
/**
* The state of one API object: its registry, hooks, analyser, site config and the rest, held in
* one `Session` that the draw, prepare and parse steps (`draw.ts`, `prepare.ts`) read. The
* public methods in `api.ts` write it after a registration or `initialize`; `prepare.ts` sets
* `textBackend`, and `rebuildHooks` and `hooksFor` here write `hooks`, `extensionList` and
* `layoutRunners`.
*/
/** Rebuilds the hooks after a registration, so they run in D166 order whenever plugins arrived. */
function rebuildHooks(k, list) {
	const next = new HookRunner();
	k.extensionList = list;
	for (const e of list) next.register(e);
	k.hooks = next;
	k.layoutRunners.clear();
}
/**
* The hooks of a render: the registered extensions, plus the extension of the layout loader
* that lays it out, if it brought one. Other renders never run a layout's hooks, so with no
* other extension they keep the stream writer.
*/
function hooksFor(k, { plugin, prepared: { config } }, text = false) {
	if (text || plugin.layoutKind !== "graph") return k.hooks;
	const own = k.registry.layoutEntry(layoutName(config, plugin))?.extension;
	if (!own) return k.hooks;
	let runner = k.layoutRunners.get(own);
	if (!runner) {
		runner = new HookRunner();
		for (const e of k.extensionList) if (!("load" in e)) runner.register(e);
		runner.register(own);
		k.layoutRunners.set(own, runner);
	}
	return runner;
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/draw-context.js
/**
* The context of one draw (DESIGN §3 steps 5–6): what is missing and how a placeholder stands
* in for it, which layout engine draws and what it warns of, then the context literal.
*/
/** The themes of `config` that are not loaded yet. */
function missingThemes(config, missing) {
	const { name, dark } = resolveThemeName(config.theme);
	if (!loadedTheme(name)) missing.push({
		kind: "theme",
		name
	});
	if (dark && !loadedTheme(dark)) missing.push({
		kind: "theme",
		name: dark
	});
}
/** The layout engine and part `a` needs that are not loaded yet. */
function missingLayout(registry, a, missing) {
	if (a.plugin.layoutKind !== "graph") return;
	const name = layoutName(a.prepared.config, a.plugin);
	const { need } = registry.layout(name, a.plugin.layoutEngine);
	if (need !== void 0) missing.push({
		kind: "layout",
		name: need
	});
	const [part, loaded] = registry.layoutPart(a.plugin, name);
	if (part && !loaded) missing.push({
		kind: "layout",
		name: part
	});
}
/** The layout, themes and plugin resources `a` needs that are not loaded yet. */
function missingFor(registry, a, text = false) {
	const { config } = a.prepared;
	const missing = [];
	if (!text) missingLayout(registry, a, missing);
	const vars = config.themeVariables;
	if (!text || vars && typeof vars === "object" && Object.keys(vars).length) missingThemes(config, missing);
	for (const r of a.plugin.resources?.(a.prepared.parse, config) ?? []) missing.push(r);
	return missing;
}
async function loadResources(registry, missing) {
	await Promise.all(missing.map(async (r) => {
		if (r.kind === "layout") await registry.loadLayout(r.name);
		else if (r.kind === "theme") await loadTheme(r.name);
		else if (r.kind === "diagram") await registry.load(r.name);
	}));
}
/** What the registered extensions still need for `a` (R-API-2, D178): `math`, say. */
function extensionNeeds({ hooks, iconPacks }, a, ascii, s) {
	if (hooks.size === 0) return [];
	const { parse, config } = a.prepared;
	const { plugin } = a;
	return hooks.resources(parse, {
		iconPacks,
		config,
		format: ascii ? "ascii" : "svg",
		deterministic: s.options.deterministic,
		labels: plugin.labels && (() => plugin.labels(parse.model)),
		icons: plugin.icons && (() => plugin.icons(parse.model))
	});
}
/** The table measurer of `s`'s font tables, once `loadFontTables` has made it (D645). */
function fontTablesOf(k, s) {
	const tables = s.options.fontTables;
	return tables && k.fontTables.get(tables);
}
/**
* Loads the font-table chunk and checks `s`'s font tables (D645), only when `fontTables` is set;
* a malformed entry rejects with `MermaidError { code: 'SEMANTIC' }`.
*/
async function loadFontTables(k, s) {
	const tables = s.options.fontTables;
	if (tables === void 0 || fontTablesOf(k, s)) return;
	const { createTableMeasurer } = await import("./font-tables-fb4f4df3.js");
	k.fontTables.set(tables, createTableMeasurer({ faces: tables }));
}
/** Loads what `a` draws with: layout, themes, plugin and extension resources. */
function loadFor(k, a, ascii, s) {
	const base = loadResources(k.registry, missingFor(k.registry, a, ascii));
	return k.lazy ? k.lazy.prepare(k, a, ascii, s, base) : Promise.all([base, ...extensionNeeds(k, a, ascii, s).map((n) => n.load())]);
}
/** The theme a draw paints with: the config's choice, or the default when it is not loaded. */
function themeFor(config, s, warn, tables, idPrefix) {
	const choice = resolveThemeName(config.theme, warn);
	return createTheme(loadedTheme(choice.name) ?? loadedTheme("default"), {
		themeVariables: config.themeVariables,
		dark: choice.dark ? loadedTheme(choice.dark) : void 0,
		...tables,
		cssVariables: s.options.output?.cssVariables,
		warn,
		idPrefix
	});
}
/** A usage error, as a bad `limits` option is: `+now` of a bad Date or a string is NaN. */
function instantOf(options) {
	const now = +(options?.now ?? Date.now());
	if (!Number.isFinite(now)) throw new TypeError(`RenderOptions.now is no instant: ${String(options?.now)}`);
	return now;
}
/**
* The missing-resource policy: a text draw or one without `placeholders` throws; otherwise
* one `PLACEHOLDER` warning names what the draw stands in for, which it returns, for the inline
* providers (`InlineRequest.standIns`, D655).
*/
function applyMissingPolicy(k, s, analysis, options, textOutput, warn) {
	const lazy = k.lazy?.hooks(k, analysis, textOutput, s);
	const missing = [...missingFor(k.registry, analysis, textOutput), ...(lazy?.needs ?? extensionNeeds(k, analysis, textOutput, s)).flatMap(({ resource: r }) => r.kind !== "iconPack" || k.iconPacks.state(r.name) === "pending" ? r : [])];
	const tables = s.options.fontTables;
	if (!textOutput && tables !== void 0 && !fontTablesOf(k, s)) missing.push({
		kind: "fontTables",
		name: [tables].flat().map((t) => t?.family).join(", ")
	});
	if (missing.length > 0) {
		if (textOutput || !options?.placeholders) throw new NotLoadedError(missing);
		warn({
			code: "PLACEHOLDER",
			message: `Drawn with stand-ins for what is not loaded: ${missing.map((r) => `${r.kind} "${r.name}"`).join(", ")}.`
		});
	}
	for (const w of packsUnsupported(k.iconPacks, k.hooks.claims())) warn(w);
	return [missing, lazy];
}
/** Warns when the SVG layout name found no engine (D173). */
function warnLayout(name, found, warn) {
	const using = `using the built-in ${found.standIn ?? "layered"} engine`;
	if (found.state === "unknown") warn({
		code: "LAYOUT_UNKNOWN",
		message: `Unknown layout "${name}"; ${using}.`
	});
	else if (found.state !== "ready" && found.state !== "missing") warn({
		code: `${found.state.toUpperCase().replace("-", "_")}_NOT_INSTALLED`,
		message: `Layout "${name}" needs @mermaid-js/layout-${found.state}, which is not registered; ${using}.`
	});
}
/** Picks the engine of a graph layout and warns of what it replaced (D173, D174, D179). */
function chooseLayout(registry, plugin, config, textOutput, warn) {
	if (plugin.layoutKind !== "graph") return {};
	const asked = layoutName(config, plugin);
	const name = textOutput ? "layered" : asked;
	const found = textOutput ? {
		engine: layered,
		state: "ready"
	} : registry.layout(name, plugin.layoutEngine);
	warnLayout(name, found, warn);
	const ready = found.state === "ready";
	const [lanes, part] = ready ? registry.layoutPart(plugin, name) : [];
	const entry = registry.layoutEntry(name);
	if (name === "swimlane" && ready && !entry && !lanes) warn({
		code: "SWIMLANE_LANES_NOT_DRAWN",
		message: `Layout "swimlane" draws lanes only for flowchart; this ${plugin.id} diagram's groups are placed side by side as plain groups.`
	});
	const offers = entry?.supports;
	return {
		ignoresPins: textOutput || !(Array.isArray(offers) && offers.includes("pin")),
		found: ready || found.state === "missing",
		engine: found.engine,
		elkName: isElkName(name) && (ready || found.state === "missing") ? name : void 0,
		part
	};
}
/** `ctx.layout` of a draw: the chosen engine, fitted to the width, with D174's one warning. */
function layoutCall({ engine, elkName, ignoresPins }, plugin, config, width, warn) {
	let elk = elkName;
	let ports = engine !== layered;
	let pins = ignoresPins;
	return (graph) => {
		if (!engine) throw new TypeError(`${plugin.id} has no graph layout`);
		if (ports && graph.edges.some((e) => e.ports)) {
			warn({
				code: "LAYOUT_PORT_IGNORED",
				message: "This layout ignores edge ports."
			});
			ports = false;
		}
		if (pins && graph.nodes.some((n) => n.pin)) {
			warn({
				code: "LAYOUT_PIN_IGNORED",
				message: "The layout that draws ignores pins."
			});
			pins = false;
		}
		if (elk !== void 0) {
			const asked = [...new Set(graph.groups.flatMap((g) => g.algorithm ?? []))];
			if (asked.length > 0) {
				warn({
					code: "ELK_ALGORITHM_IGNORED",
					message: `Per-group layout algorithms (@{ algorithm }) are not applied yet: ${asked.join(", ")}. Those groups are laid out with "${elk}".`
				});
				elk = void 0;
			}
		}
		return layoutTitles(engine, width !== void 0 && graph.availableWidth === void 0 ? {
			...graph,
			availableWidth: width
		} : graph, {
			config,
			warn
		});
	};
}
/**
* The render context of one draw, the warnings sink it writes to, and the binders of the
* blocks it drew (#669).
*/
function contextFor(k, text, s, options, analysis, { units, measurer, width, text: textOnly, blocks: drawBlocks, rootId }) {
	const { registry, blocks, packs } = k;
	const { prepared, plugin } = analysis;
	const { config } = prepared;
	const now = instantOf(options);
	const textOutput = units.id === "cell";
	const warnings = [...k.skipped, ...prepared.warnings.map(cloneWarning)];
	const warn = (w) => {
		const { code } = w;
		const claims = k.hooks.claims();
		if (code === "HTML_NOT_RENDERED" && claims.includes("html-labels")) return;
		const has = code.endsWith("_NOT_RENDERED") && (code.startsWith("M") && providers.some((p) => p.open === "$$") || code.startsWith("I") && (Boolean(ctx.icon) || claims.includes("icons")));
		warnings.push(toWarning(w, registry.fragments(), has));
	};
	const [standIns, lazy] = applyMissingPolicy(k, s, analysis, options, textOutput, warn);
	const hooks = lazy?.hooks ?? hooksFor(k, analysis, textOutput);
	const providers = hooks.inline();
	const choice = chooseLayout(registry, plugin, config, textOutput, warn);
	const theme = themeFor(config, s, warn, {
		rules: registry.themeRules(),
		diagram: plugin.theme
	}, () => ctx.idPrefix);
	let idPrefix;
	const securityLevel = resolveSecurityLevel(config.securityLevel, warn);
	const inline = inlineSpans(providers, warn, textOutput ? "ascii" : "svg", packs, standIns, {
		image: config.imageLabels ? securityLevel : void 0,
		securityLevel,
		linkSchemes: s.options.linkSchemes
	});
	const icon = textOutput ? void 0 : hooks.icon(inline, packs);
	const { embed, mounter } = blocks.lookup(drawBlocks, () => ctx.idPrefix, warn);
	const id = options?.id ?? void 0;
	const ctx = {
		config,
		measurer: measurer ?? selectMeasurer({
			measurer: s.options.measurer,
			deterministic: s.options.deterministic,
			table: fontTablesOf(k, s)
		}),
		units,
		theme,
		securityLevel,
		idPrefix: id,
		rootId,
		version: k.version,
		linkSchemes: s.options.linkSchemes,
		deterministic: s.options.deterministic,
		limits: s.limits,
		dataAst: lazy?.dataAst ?? analysis.dataAst,
		now,
		availableWidth: width,
		iconPacks: packs,
		layoutPart: choice.part,
		layoutFound: choice.found,
		layout: layoutCall(choice, plugin, config, width, warn),
		inline,
		icon,
		embed,
		foldedType: blocks.foldedType(analysis, s),
		warn,
		...textOnly
	};
	if (id === void 0) Object.defineProperty(ctx, "idPrefix", {
		get: () => idPrefix ??= defaultIdPrefix(text, config, optionsKey(s.options, fontTablesOf(k, s)), units),
		enumerable: true,
		configurable: true
	});
	return {
		ctx,
		warnings,
		mounter,
		hooks
	};
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/prepare.js
/**
* The async side of one API object (DESIGN §3): `prepare` and `parse` load what a
* text needs, so the synchronous draw in `draw.ts` finds it ready.
*/
/** Loads the lazy-extension helper chunk once if any registered extension is lazy (D911). */
async function loadLazy(k) {
	const list = k.registry.extensions();
	if (!k.lazy && list.some((e) => "load" in e)) k.lazy = await import("./lazy-c94be006.js");
	if (k.lazy) k.lazy.rebuild(k);
	else rebuildHooks(k, list);
}
/** Loads the ascii entry and the text backend (D76, D80): only for `format: 'ascii'`. */
async function loadText(k, a) {
	k.analyser.checkText(a.detected);
	const [hook, backend] = await Promise.all([k.registry.loadAscii(a.plugin.id), k.textBackend ?? import("./ascii-c2ba43c1.js")]);
	k.textBackend = backend;
	if (!hook) throw new UnsupportedFormatError(a.detected.type, "ascii");
}
/** `svg` or `ascii`; anything else is an `UnsupportedFormatError` in both phases (D80). */
function checkFormat(k, text, s, f = "svg") {
	if (f === "svg" || f === "ascii") return f;
	let type = "unknown";
	try {
		type = k.analyser.detect(text, s).detected.type;
	} catch {}
	throw new UnsupportedFormatError(type, f);
}
/** The analysis of `text` with what it draws with loaded; `full` adds the full parse. */
async function prepareWith(k, text, s, format, full = false, skipFonts) {
	const { analyser, registry } = k;
	if (k.discovery.pending) await k.discovery.settle();
	const ascii = checkFormat(k, text, s, format) === "ascii";
	const hit = analyser.cache.get(text, s);
	let parsed;
	if (hit) parsed = {
		analysis: hit,
		full: full ? hit.full() : void 0
	};
	else {
		const f = analyser.detectSupported(text, s, ascii);
		const plugin = await registry.load(f.detected.id);
		parsed = analyser.analysisOf(text, s, f, plugin, full || ascii);
	}
	const { analysis } = parsed;
	const fontBudget = !ascii && !skipFonts && !s.options.deterministic && globalThis.document?.fonts?.size ? {} : void 0;
	if (ascii) await loadText(k, analysis);
	await (await k.blocks.load(analysis))?.prepare({
		root: text,
		at: 0,
		a: analysis,
		s
	}, ascii ? "ascii" : "svg", fontBudget);
	await Promise.all([loadFor(k, analysis, ascii, s), ascii || loadFontTables(k, s)]);
	if (fontBudget) await import("./web-fonts-46ef2620.js").then((m) => m.default(analysis, fontBudget), () => void 0);
	return parsed;
}
async function parseText(k, text, parseOptions) {
	const { analyser } = k;
	if (k.discovery.pending) await k.discovery.settle();
	const s = k.site;
	try {
		const f = analyser.detectSupported(text, s, false);
		const { detected, pre } = f;
		const plugin = await k.registry.load(detected.id);
		const a = analyser.cache.get(text, s) ?? analyser.analysisOf(text, s, f, plugin).analysis;
		await (await k.blocks.load(a))?.prepare({
			root: text,
			at: 0,
			a,
			s
		}, void 0);
		const config = {};
		const front = pre.frontMatter?.config;
		for (const c of [...front ? [front] : [], ...directiveConfig(outsideBlocks(pre, a.prepared.parse), sectionOf(detected, plugin))]) mergeInto(config, c);
		for (const key of INTEGRATOR_ONLY_KEYS) delete config[key];
		return {
			diagramType: a.prepared.diagramType,
			config,
			warnings: a.prepared.warnings.map(cloneWarning)
		};
	} catch (e) {
		if (parseOptions?.suppressErrors) return false;
		const error = toMermaidError(e);
		k.parseErrorHandler?.(error);
		throw error;
	}
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/draw.js
/**
* The synchronous side of one API object (DESIGN §3 steps 5–6): `renderSync`'s draw, as SVG
* (`drawSvg`) or as text (`drawAscii`), over what `prepare.ts` loaded.
*/
/** The cached or fresh analysis of `text`, or a placeholder svg for an unloaded plugin. */
function analysisFor(k, text, s, options, ascii) {
	const { analyser } = k;
	const hit = analyser.cache.get(text, s);
	if (hit) return { analysis: hit };
	const f = analyser.detectSupported(text, s, ascii);
	const plugin = k.registry.plugin(f.detected.id);
	if (plugin) return analyser.analysisOf(text, s, f, plugin, ascii);
	const missing = new NotLoadedError([{
		kind: "diagram",
		name: f.detected.id
	}]);
	if (ascii || !options?.placeholders) throw missing;
	return {
		svg: renderErrorSvg(missing, {
			version: k.version,
			id: options.id ?? void 0
		}),
		diagramType: f.detected.type,
		width: 0,
		height: 0,
		warnings: [...k.skipped, {
			code: "PLACEHOLDER",
			message: missing.message
		}]
	};
}
/**
* Text output (DESIGN §6.3): cell layout, the ascii hook, columns and rows (D80, D84).
* `blocksFor` draws the blocks (ADR-15) with the options it is given: this draw's charset and
* padding, never its width (only the outermost drawing is fitted to `maxWidth`).
*/
function drawAscii(k, text, s, options, parsed, blocksFor) {
	const { detected, plugin } = parsed.analysis;
	k.analyser.checkText(detected);
	const hook = k.registry.ascii(plugin.id);
	const backend = k.textBackend;
	if (!hook || !backend) throw new NotLoadedError([{
		kind: "diagram",
		name: `${plugin.id}/ascii`
	}]);
	return backend.drawAscii(k, text, s, options, parsed, [contextFor, blocksFor]);
}
/** One SVG draw of `a`, with its blocks (ADR-15) drawn at the first lookup. */
function drawSvg(k, text, s, options, { analysis: a, full }, root) {
	const { ctx, warnings, mounter, hooks: renderHooks } = contextFor(k, text, s, options, a, {
		units: pxProfile,
		width: options?.availableWidth,
		...root
	});
	const run = renderHooks.size === 0 ? void 0 : renderHooks.start(ctx, a.plugin.id);
	const parse = renderHooks.readsAst ? full ?? a.full() : a.prepared.parse;
	const edges = k.registry.hops(a);
	const drawHooks = run && {
		run,
		ast: parse.lean ? void 0 : parse.ast
	};
	return {
		drawn: drawDiagram(a.plugin, parse.model, ctx, drawHooks, edges),
		ctx,
		warnings,
		mount: mounter(run)
	};
}
function drawWith(k, text, s, options, prepared) {
	const format = checkFormat(k, text, s, options?.format);
	const parsed = prepared ?? analysisFor(k, text, s, options, format === "ascii");
	if (!("analysis" in parsed)) return parsed;
	const { analysis } = parsed;
	if (format === "ascii") return drawAscii(k, text, s, options, parsed, (o) => k.blocks.of(analysis)?.drawText({
		root: text,
		at: 0,
		a: analysis,
		s
	}, o));
	const { drawn, warnings, mount } = drawSvg(k, text, s, options, parsed, {
		blocks: k.blocks.of(analysis)?.draw({
			root: text,
			at: 0,
			a: analysis,
			s
		}, options),
		rootId: options?.id ?? void 0
	});
	const result = {
		...drawn,
		diagramType: analysis.prepared.diagramType,
		warnings
	};
	const bind = mount(result, true);
	if (bind) result.bindFunctions = bind;
	return result;
}
/** `drawWith`; the queued discovery warnings leave the queue only once a draw has them. */
function draw(k, text, s, options, prepared) {
	const queued = k.skipped.length;
	const result = drawWith(k, text, s, options, prepared);
	if (queued > 0) k.skipped.splice(0, queued);
	return result;
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/preload.js
/** Explicit resource preloading (R-API-2). Start requested loads before yielding to the caller. */
/** The resources for one type in a `preload` request: plugin, its layout and part, and ascii. */
function loadType(k, tasks, t, ascii) {
	const { registry } = k;
	tasks.push(registry.load(t).then((p) => {
		if (!p) throw new MermaidError("UNSUPPORTED_DIAGRAM", `Diagram type "${t}" is not supported.`);
		const layout = registry.layoutOf(t) ?? p.layoutEngine?.default;
		return Promise.all([layout, registry.layoutPart(p, layout)[0]].map((n) => n && registry.loadLayout(n)));
	}));
	if (ascii) tasks.push(registry.loadAscii(t).then((hook) => {
		if (!hook) throw new UnsupportedFormatError(t, "ascii");
	}));
}
/** The theme loads of a `preload` request: `auto` needs its dark spec too. */
function loadThemes(tasks, names) {
	for (const name of names) {
		const choice = resolveThemeName(name);
		tasks.push(loadTheme(choice.name));
		if (choice.dark) tasks.push(loadTheme(choice.dark));
	}
}
async function preload$1(k, req) {
	const { registry } = k;
	if (k.discovery.pending) await k.discovery.settle();
	const tasks = [];
	const ascii = req.formats?.includes("ascii");
	if (ascii) tasks.push(import("./ascii-c2ba43c1.js").then((b) => void (k.textBackend = b)));
	for (const t of req.types ?? []) loadType(k, tasks, t, ascii);
	for (const l of req.layouts ?? []) tasks.push(registry.loadLayout(l));
	loadThemes(tasks, req.themes ?? []);
	const extLoads = (req.extensions ?? []).map((id) => k.lazy?.load(k, id));
	if (req.math) tasks.push(Promise.all(extLoads).then(() => Promise.all([...k.hooks.provided("math").map((n) => n.load()), ...(k.lazy?.provided(k, "math") ?? []).map((n) => n.load())])));
	else tasks.push(...extLoads);
	for (const name of req.iconPacks ?? []) tasks.push(k.iconPacks.load(name));
	tasks.push(loadFontTables(k, k.site));
	try {
		await Promise.all(tasks);
	} catch (e) {
		throw toMermaidError(e);
	}
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/seam.js
/** How long a draw waits for a discovered registration still in flight. */
const ADD_TIME_LIMIT_MS = 5e3;
/** Whether `p` settles before `deadline` (a time from `Date.now()`). */
function settlesBy(p, deadline) {
	const left = deadline - Date.now();
	if (left <= 0) return Promise.resolve(false);
	let timer;
	return Promise.race([p.then(() => true, () => true), new Promise((done) => timer = setTimeout(() => done(false), left))]).finally(() => clearTimeout(timer));
}
/** One `PLUGIN_SKIPPED` warning per entry of `list`, each naming its package. */
function skippedAll(list, reason) {
	return list.map((item) => {
		const { package: name } = item;
		const pkg = typeof name === "string" && name !== "" ? name : "(unnamed)";
		return {
			code: "PLUGIN_SKIPPED",
			message: `Plugin package "${pkg}" was skipped: ${reason}`,
			package: pkg
		};
	});
}
var DiscoveryQueue = class {
	register;
	clear;
	/** The seam's warnings; they leave only once a draw that succeeds has them. */
	skipped = [];
	adding = /* @__PURE__ */ new Map();
	/**
	* `register`: the registry's `registerDiscovered`, with the hooks rebuilt after it.
	* `clear`: drops parsed texts.
	*/
	constructor(register, clear) {
		this.register = register;
		this.clear = clear;
	}
	/** Whether a draw must `settle()` first. */
	get pending() {
		return this.adding.size > 0;
	}
	/** Waits for each addition until its deadline. */
	async settle() {
		while (this.adding.size > 0) {
			const [pending, { list, deadline, limit }] = this.adding.entries().next().value;
			if (!await settlesBy(pending, deadline) && this.adding.delete(pending)) this.skipped.push(...skippedAll(list, `it did not finish within ${limit} ms; rendering without it.`));
		}
	}
	/**
	* Registers `list`; draws wait for it at most `timeLimitMs`. Never rejects, and leaves
	* `adding` before its awaiter resumes, so a draw right after it does not wait.
	*/
	add(list, { timeLimitMs = ADD_TIME_LIMIT_MS } = {}) {
		this.clear();
		const pending = this.register(list).then((warnings) => {
			this.skipped.push(...warnings);
			return warnings;
		}, (e) => {
			const failed = skippedAll(list, `its registration failed: ${why(e)}`);
			this.skipped.push(...failed);
			return failed;
		}).finally(() => {
			this.clear();
			this.adding.delete(pending);
		});
		this.adding.set(pending, {
			list,
			deadline: Date.now() + timeLimitMs,
			limit: timeLimitMs
		});
		return pending;
	}
};
const sessions = /* @__PURE__ */ new WeakMap();
/** Registers the session of `api`; `createMermaid` calls it once. */
function registerSeam(api, session) {
	sessions.set(api, session);
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/api.js
/**
* The public API (DESIGN §3): `render` = `prepare` + `renderSync`, plus `parse`, `initialize`,
* `detectType`, `preload`, `supportsFormat` and the register functions. Each API object owns
* one Registry and one frozen defaults snapshot; `initialize` swaps the snapshot, so a render
* in flight keeps the one it started with (R-ARCH-4, D72).
*
* This file is the wiring: the session state (`session.ts`), the analyser (`analyser.ts`), the
* draw context (`draw-context.ts`), the draw (`draw.ts`) and the loads (`prepare.ts`).
*/
/** `render`'s third argument: v12's container element, or an options object (D80). */
function renderOptions(arg) {
	if (!isPlain(arg) || typeof arg.nodeType === "number") return void 0;
	return arg;
}
async function register(k, plugins, { lazyLoad = true, replace = false }, diagramsOnly) {
	k.analyser.invalidate();
	try {
		await k.registry.registerExternal(plugins, lazyLoad, replace, diagramsOnly);
	} finally {
		await loadLazy(k);
		k.analyser.invalidate();
	}
}
/** The state of one API object, with discovery and the blocks wired to it. */
function createSession(firstParty, firstPartyNames, iconPacks, layoutParts, version = "") {
	const registry = new Registry(firstParty, firstPartyNames, layoutParts);
	const siteConfigs = new SiteConfigs();
	const analyser = new Analyser(registry, siteConfigs, () => k.hooks.claims(), (plugin, config) => hooksFor(k, {
		plugin,
		prepared: { config }
	}).readsAst);
	const discovery = new DiscoveryQueue(async (list) => {
		const w = await registry.registerDiscovered(list);
		await loadLazy(k);
		return w;
	}, () => analyser.invalidate());
	const k = {
		registry,
		analyser,
		discovery,
		skipped: discovery.skipped,
		siteConfigs,
		iconPacks,
		packs: (({ load: _, ...rest }) => rest)(iconPacks),
		overlays: new Overlays(),
		layoutRunners: /* @__PURE__ */ new Map(),
		hooks: new HookRunner(),
		extensionList: [],
		site: snapshot(),
		parseErrorHandler: void 0,
		textBackend: void 0,
		blocks: void 0,
		fontTables: /* @__PURE__ */ new WeakMap(),
		version
	};
	k.blocks = blockLoader(k, {
		loadFor,
		loadText,
		drawSvg,
		drawAscii
	});
	return k;
}
/** Registers layout loaders on `k`, clearing cached runners and invalidating analyses if needed. */
function registerLayouts(k, loaders) {
	const before = k.registry.fragments();
	const hooked = k.registry.registerLayouts(loaders);
	k.layoutRunners.clear();
	if (k.registry.fragments() !== before || hooked) k.analyser.invalidate();
}
function renderMethods(k) {
	function snapshotFor(options) {
		const extra = options?.config;
		return isPlain(extra) ? k.overlays.get(k.site, extra) : k.site;
	}
	async function prepare(text, options, skipFonts) {
		try {
			const { analysis, full } = await prepareWith(k, text, snapshotFor(options), options?.format, true, skipFonts);
			return {
				...analysis.prepared,
				parse: full ?? analysis.full()
			};
		} catch (e) {
			throw toMermaidError(e);
		}
	}
	function renderSync(text, options) {
		try {
			return draw(k, text, snapshotFor(options), options);
		} catch (e) {
			throw toMermaidError(e);
		}
	}
	async function render(id, text, containerOrOptions) {
		const options = renderOptions(containerOrOptions);
		const s = snapshotFor(options);
		try {
			const parsed = await prepareWith(k, text, s, options?.format);
			return draw(k, text, s, {
				...options,
				id
			}, parsed);
		} catch (e) {
			const error = toMermaidError(e);
			k.parseErrorHandler?.(error);
			throw error;
		}
	}
	return {
		prepare,
		render,
		renderSync
	};
}
/**
* One `mermaid` API object with its own registry and defaults, detecting the types of
* `firstParty` in its order. `mermaid` passes the generated table with loaders, `mermaid/slim`
* the detectors with only the integrator's diagrams loadable.
*/
function createMermaid$1(firstParty, firstPartyNames, layoutParts, version) {
	const [iconPacks, registerPacks] = iconPackRegistry();
	const k = createSession(firstParty, firstPartyNames, iconPacks, layoutParts, version);
	const { registry, analyser } = k;
	const { prepare, render, renderSync } = renderMethods(k);
	async function parse(text, parseOptions) {
		return parseText(k, text, parseOptions);
	}
	function initialize(config) {
		k.site = snapshot(config);
		startOnLoad.onInitialize(config);
	}
	/**
	* The v12 type of `text`. Synchronous: it does not wait for a plugin the CDN queue is still
	* registering, so its type is known only after an awaited `preload()`, `prepare()`, `parse()`
	* or `render()`.
	*/
	function detectType(text, config) {
		try {
			return analyser.detect(text, k.site).detected.type;
		} catch (e) {
			throw toMermaidError(e);
		}
	}
	/**
	* Whether `type` can draw `format`. Synchronous: it does not wait for a plugin the CDN queue
	* is still registering (`await preload()` first).
	*/
	function supportsFormat(type, format) {
		return registry.formats(type).includes(format);
	}
	const registerLayoutLoaders = (loaders) => registerLayouts(k, loaders);
	/**
	* v12's icon packs (D290, D294), `{ name, icons }` or `{ name, loader }`: `name` overrides the
	* pack's `prefix`. A loader runs in `prepare()` only for a diagram that names its pack, or in
	* `preload({ iconPacks })`. Without an extension that claims `icons`, renders carry an
	* `ICON_PACKS_UNSUPPORTED` warning (D299). A name registered again replaces its pack.
	*/
	const registerIconPacks = registerPacks;
	/**
	* @deprecated Catch the `MermaidError` that `parse()` or `render()` rejects with instead.
	* The same hook as `mermaid.parseError = handler`, as in v12.
	*/
	function setParseErrorHandler(handler) {
		k.parseErrorHandler = handler;
	}
	const { run, mount, contentLoaded, startOnLoad } = createDomAdapter({
		prepare,
		renderSync,
		siteConfig: () => k.site.config,
		onParseError: (error) => k.parseErrorHandler?.(error),
		version: k.version
	});
	/**
	* @deprecated Use `detectType(text)` and `supportsFormat(type, format)`. v12's list of
	* detectors: `[{ id }]` with each v12 type in detection order, after v12's `error` and `---`.
	* Synchronous, so a CDN-queue plugin's type is listed only after an awaited `preload()` or
	* render.
	*/
	function getRegisteredDiagramsMetadata() {
		return [
			"error",
			"---",
			...registry.types()
		].map((id) => ({ id }));
	}
	const api = {
		/**
		* @deprecated Use `initialize({ startOnLoad })`. Off by default on npm, on in CDN builds
		* (D913); `false` stops the page-load `run()` as the config key does (D643).
		*/
		get startOnLoad() {
			return startOnLoad.enabled();
		},
		set startOnLoad(value) {
			startOnLoad.setProp(value);
		},
		render,
		prepare,
		renderSync,
		preload: (req) => preload$1(k, req),
		parse,
		initialize,
		run,
		mount,
		contentLoaded,
		detectType,
		supportsFormat,
		/**
		* Plugins of every kind (D920): diagrams, extensions and layouts, each given, lazily or by
		* manifest. A layout package's `LayoutLoader[]` may be given as one item. A plugin's `kind`
		* tag (`defineDiagram`, `defineExtension`, or `kind: 'layout'`) says what it is; an untagged
		* one with any diagram member is checked as a diagram. Diagrams are detected after
		* first-party types and the CDN queue's plugins, in call order (D588). A first-party id or
		* v12 type (`flowchart`, `pie`, `classDiagram`) throws `TypeError` unless `replace: true`,
		* which makes the diagram take over that id or type (detected in its first-party slot).
		* `lazyLoad` and `replace` apply to diagrams only.
		*/
		registerPlugins: (plugins, options = {}) => register(k, plugins, options, false),
		/**
		* v12's registration, for diagrams only (D920): an extension or a layout, given or by
		* manifest, throws `TypeError` naming `registerPlugins`, and nothing in the call is
		* registered. Otherwise as `registerPlugins`.
		*/
		registerExternalDiagrams: (diagrams, options = {}) => register(k, diagrams, options, true),
		registerLayoutLoaders,
		registerIconPacks,
		setParseErrorHandler,
		/** @deprecated Use `initialize(config)`, then `run({ querySelector, nodes })` (D643). */
		init: v12Init(initialize, run),
		/** @deprecated Use `detectType(text)` and `supportsFormat(type, format)` (D643). */
		getRegisteredDiagramsMetadata,
		/**
		* @deprecated v12's hook, the one `setParseErrorHandler` sets: called with the
		* `MermaidError` of a failed `parse()`, `render()` or `run()` element (R-API-4, #757).
		*/
		get parseError() {
			return k.parseErrorHandler;
		},
		set parseError(handler) {
			k.parseErrorHandler = handler;
		}
	};
	k.startOnLoad = startOnLoad;
	registerSeam(api, k);
	return api;
}
// node_modules/.pnpm/mermaid@13.0.0/node_modules/mermaid/dist/generated/registry.gen.js
const textLoader = (id) => () => import("./loaders-987afe41.js").then((m) => m.ASCII_LOADERS[id]());
/** First-party diagram types in v12 detection order (DESIGN §12.4, ADR-6). */
const ROWS = [
	{
		type: "flowchart-elk",
		pattern: /^\s*flowchart-elk/,
		id: "flowchart",
		layout: "elk",
		load: () => import("./dist-a7a5f8cb.js").then((m) => m.flowchart),
		loadAscii: textLoader("flowchart")
	},
	{
		type: "mindmap",
		pattern: /^\s*mindmap/,
		load: () => import("./dist-192a83fe.js").then((m) => m.mindmap),
		loadAscii: textLoader("mindmap")
	},
	{
		type: "architecture",
		pattern: /^\s*architecture/,
		load: () => import("./dist-29791935.js").then((m) => m.architecture),
		loadAscii: textLoader("architecture")
	},
	{
		type: "agentflow",
		pattern: /^\s*agentflow(?:-beta)?(?=\s|;|$)/,
		load: () => import("./dist-800b1454.js").then((m) => m.agentflow),
		loadAscii: textLoader("agentflow")
	},
	{
		type: "c4beta",
		pattern: /^\s*c4-beta(?![\w-])/,
		id: "c4",
		section: "c4beta",
		load: () => import("./dist-b4d9c1a5.js").then((m) => m.c4),
		loadAscii: textLoader("c4")
	},
	{
		type: "c4",
		pattern: /^\s*C4(Context|Container|Component|Dynamic|Deployment)\b/,
		load: () => import("./dist-b4d9c1a5.js").then((m) => m.c4),
		loadAscii: textLoader("c4")
	},
	{
		type: "kanban",
		pattern: /^\s*kanban/,
		load: () => import("./dist-3e455e8c.js").then((m) => m.kanban),
		loadAscii: textLoader("kanban")
	},
	{
		type: "classDiagram",
		pattern: /^\s*classDiagram/,
		id: "class",
		load: () => import("./dist-26e9d791.js").then((m) => m.classDiagram),
		loadAscii: textLoader("class")
	},
	{
		type: "er",
		pattern: /^\s*erDiagram/,
		load: () => import("./dist-d2fb2305.js").then((m) => m.er),
		loadAscii: textLoader("er")
	},
	{
		type: "gantt",
		pattern: /^\s*gantt/,
		load: () => import("./dist-de40118d.js").then((m) => m.gantt),
		loadAscii: textLoader("gantt")
	},
	{
		type: "info",
		pattern: /^\s*info/,
		load: () => import("./dist-1636f1e2.js").then((m) => m.info),
		loadAscii: textLoader("info")
	},
	{
		type: "pie",
		pattern: /^\s*pie/,
		load: () => import("./dist-4b5ebc49.js").then((m) => m.pie),
		loadAscii: textLoader("pie")
	},
	{
		type: "requirement",
		pattern: /^\s*requirement(Diagram)?/,
		load: () => import("./dist-17956c2d.js").then((m) => m.requirement),
		loadAscii: textLoader("requirement")
	},
	{
		type: "sequence",
		pattern: /^\s*sequenceDiagram/,
		load: () => import("./dist-1d94f052.js").then((m) => m.sequence),
		loadAscii: textLoader("sequence")
	},
	{
		type: "swimlane",
		pattern: /^\s*swimlane(?:-beta\b|(?![\w-]))/,
		id: "flowchart",
		section: "swimlane",
		layout: "swimlane",
		load: () => import("./dist-a7a5f8cb.js").then((m) => m.flowchart),
		loadAscii: textLoader("flowchart")
	},
	{
		type: "flowchart-v2",
		pattern: /^\s*(graph|flowchart)/,
		id: "flowchart",
		load: () => import("./dist-a7a5f8cb.js").then((m) => m.flowchart),
		loadAscii: textLoader("flowchart")
	},
	{
		type: "timeline",
		pattern: /^\s*timeline/,
		load: () => import("./dist-2e39595e.js").then((m) => m.timeline),
		loadAscii: textLoader("timeline")
	},
	{
		type: "gitGraph",
		pattern: /^\s*gitGraph/,
		load: () => import("./dist-cb62f636.js").then((m) => m.gitGraph),
		loadAscii: textLoader("gitGraph")
	},
	{
		type: "stateDiagram",
		pattern: /^\s*stateDiagram/,
		id: "state",
		load: () => import("./dist-5bb9bd22.js").then((m) => m.state),
		loadAscii: textLoader("state")
	},
	{
		type: "journey",
		pattern: /^\s*journey/,
		load: () => import("./dist-1c6c423e.js").then((m) => m.journey),
		loadAscii: textLoader("journey")
	},
	{
		type: "quadrantChart",
		pattern: /^\s*quadrantChart/,
		load: () => import("./dist-95dabaec.js").then((m) => m.quadrant),
		loadAscii: textLoader("quadrantChart")
	},
	{
		type: "sankey",
		pattern: /^\s*sankey(-beta)?/,
		load: () => import("./dist-71586f78.js").then((m) => m.sankey),
		loadAscii: textLoader("sankey")
	},
	{
		type: "packet",
		pattern: /^\s*packet(-beta)?/,
		load: () => import("./dist-ff6757c8.js").then((m) => m.packet),
		loadAscii: textLoader("packet")
	},
	{
		type: "xychart",
		pattern: /^\s*xychart(-beta)?/,
		load: () => import("./dist-d3066921.js").then((m) => m.xychart),
		loadAscii: textLoader("xychart")
	},
	{
		type: "block",
		pattern: /^\s*block(-beta)?/,
		load: () => import("./dist-3accda7f.js").then((m) => m.block),
		loadAscii: textLoader("block")
	},
	{
		type: "eventmodeling",
		pattern: /^\s*eventmodeling/,
		load: () => import("./dist-ab04255d.js").then((m) => m.eventmodeling),
		loadAscii: textLoader("eventmodeling")
	},
	{
		type: "treeView",
		pattern: /^\s*treeView(?:-beta|(?![\w-]))/,
		load: () => import("./dist-508cd63b.js").then((m) => m.treeView),
		loadAscii: textLoader("treeView")
	},
	{
		type: "radar",
		pattern: /^\s*radar(?:-beta|(?![\w-]))/,
		load: () => import("./dist-34c7a6b7.js").then((m) => m.radar),
		loadAscii: textLoader("radar")
	},
	{
		type: "ishikawa",
		pattern: /^\s*ishikawa(-beta)?\b/i,
		load: () => import("./dist-b83555d1.js").then((m) => m.ishikawa),
		loadAscii: textLoader("ishikawa")
	},
	{
		type: "treemap",
		pattern: /^\s*treemap/,
		load: () => import("./dist-b04c9eb6.js").then((m) => m.treemap),
		loadAscii: textLoader("treemap")
	},
	{
		type: "railroad",
		pattern: /^\s*railroad(?:-beta|(?![\w-]|%%\{))/i,
		load: () => import("./dist-d0b594ce.js").then((m) => m.railroad),
		loadAscii: textLoader("railroad")
	},
	{
		type: "railroadEbnf",
		pattern: /^\s*railroad-ebnf(?:-beta|(?![\w-]))/i,
		id: "railroad",
		load: () => import("./dist-d0b594ce.js").then((m) => m.railroad),
		loadAscii: textLoader("railroad")
	},
	{
		type: "railroadAbnf",
		pattern: /^\s*railroad-abnf(?:-beta|(?![\w-]))/i,
		id: "railroad",
		load: () => import("./dist-d0b594ce.js").then((m) => m.railroad),
		loadAscii: textLoader("railroad")
	},
	{
		type: "railroadPeg",
		pattern: /^\s*railroad-peg(?:-beta|(?![\w-]))/i,
		id: "railroad",
		load: () => import("./dist-d0b594ce.js").then((m) => m.railroad),
		loadAscii: textLoader("railroad")
	},
	{
		type: "venn",
		pattern: /^\s*venn(?:-beta|(?![\w-]))/,
		load: () => import("./dist-2cc93ca9.js").then((m) => m.venn),
		loadAscii: textLoader("venn")
	},
	{
		type: "wardley",
		pattern: /^\s*wardley(?:-beta|(?![\w-]))/i,
		load: () => import("./dist-8625f105.js").then((m) => m.wardley),
		loadAscii: textLoader("wardley")
	},
	{
		type: "cynefin",
		pattern: /^\s*cynefin(?:-beta)?(?:[\s:]|$)/,
		load: () => import("./dist-cfa00f9f.js").then((m) => m.cynefin),
		loadAscii: textLoader("cynefin")
	},
	{
		type: "usecase",
		pattern: /^\s*usecase(?:-beta)?(?:\s|$)/,
		load: () => import("./dist-82b8e747.js").then((m) => m.usecase),
		loadAscii: textLoader("usecase")
	},
	{
		type: "json",
		pattern: /^\s*json(?:-beta)?(?![\w-])/,
		load: () => import("./dist-07f6457e.js").then((m) => m.json),
		loadAscii: textLoader("json")
	},
	{
		type: "yaml",
		pattern: /^\s*yaml(?:-beta)?(?![\w-])/,
		id: "json",
		load: () => import("./dist-07f6457e.js").then((m) => m.json),
		loadAscii: textLoader("json")
	},
	{
		type: "zenuml",
		pattern: /^\s*zenuml(?![\w-])/,
		load: () => import("./dist-570b1fa4.js").then((m) => m.zenuml),
		loadAscii: textLoader("zenuml")
	}
];
const SVG = ["svg"];
const SVG_ASCII = ["svg", "ascii"];
/** A row with a loader: its id defaults to its type, its formats to what its loaders give. */
const FIRST_PARTY = ROWS.map((r) => r.load ? {
	id: r.type,
	formats: r.loadAscii ? SVG_ASCII : SVG,
	...r
} : r);
// node_modules/.pnpm/mermaid@13.0.0/node_modules/mermaid/dist/layout-parts.js
/** First-party drawing parts loaded with a layout (spec #528, #651). */
const LAYOUT_PARTS = { flowchartLanes: () => import("./lanes-3e0d8c0d.js") };
// node_modules/.pnpm/mermaid@13.0.0/node_modules/mermaid/dist/version.js
/** The package version, written as `data-mermaid-version`. Keep in step with package.json. */
const VERSION = "13.0.0";
// node_modules/.pnpm/mermaid@13.0.0/node_modules/mermaid/dist/index.js
/**
* A new `mermaid` API object, with its own registry and defaults and every first-party diagram.
*/
function createMermaid() {
	return createMermaid$1(FIRST_PARTY, void 0, LAYOUT_PARTS, VERSION);
}
const mermaid = createMermaid();
const { render, prepare, renderSync, preload, parse, initialize, run, mount, contentLoaded, detectType, supportsFormat, registerPlugins, registerExternalDiagrams, registerLayoutLoaders, registerIconPacks, setParseErrorHandler, init, getRegisteredDiagramsMetadata } = mermaid;
export { MermaidError, NotLoadedError, UnsupportedFormatError, contentLoaded, createMermaid, mermaid as default, detectType, getRegisteredDiagramsMetadata, init, initialize, mount, parse, preload, prepare, readManifest, registerExternalDiagrams, registerIconPacks, registerLayoutLoaders, registerPlugins, render, renderErrorSvg, renderSync, run, setParseErrorHandler, supportsFormat };
