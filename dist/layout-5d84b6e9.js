import { r as layered } from "./layered-31339e28.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { n as rectPolygon, t as endsOnSymbols } from "./symbol-end-92748fe5.js";
import { t as clipSegment } from "./segment-clip-ca8fef49.js";
import { r as withConfigPins } from "./pin-f6f7004f.js";
import { t as withPlacementKeys } from "./placement-key-dc66b864.js";
import { r as labelledEdge } from "./graph-f78233c7.js";
import { i as curveRouting, r as curveResolver } from "./route-d0ce65aa.js";
import { u as styleCache } from "./document-186fb429.js";
import { t as fontSizePx } from "./font-size-3bf3eb84.js";
import { n as labelSource, r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { l as Style } from "./table-5029bc73.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { c as numericValue } from "./readers-92d20c5a.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/layout/actor-ends.js
/** The model with every edge end on a grown actor moved to the actor's measured box. */
function endsOnActors(model, prepared, ends) {
	const measured = new Map(prepared.graph.nodes.map((n) => [n.id, n]));
	return endsOnSymbols(model, ends, (id, box) => {
		const size = measured.get(id);
		if (prepared.nodes.get(id)?.kind !== "actor" || !size) return void 0;
		const frame = grownBox(size, box);
		return frame.dx === 0 && frame.dy === 0 ? void 0 : rectPolygon(size.width, size.height);
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/layout/clip.js
/** The oval a placed node's box holds. */
function ovalOf(n) {
	return {
		cx: n.x,
		cy: n.y,
		rx: n.width / 2,
		ry: n.height / 2
	};
}
/** `(x − cx)² / rx² + (y − cy)² / ry²`: 1 on the oval, below 1 inside it. */
function ovalLevel(o, p) {
	const u = (p.x - o.cx) / o.rx;
	const v = (p.y - o.cy) / o.ry;
	return u * u + v * v;
}
const axisOf = (from, to) => Math.abs(to.x - from.x) >= Math.abs(to.y - from.y) ? "h" : "v";
const same = (a, b) => a.x === b.x && a.y === b.y;
/** How near 0 a step along a segment counts as no step (a point already on the oval). */
const NO_STEP = 1e-9;
/**
* From the last point outside the oval, along the line through the point after it, to where
* that line enters the oval. Trailing copies of the end count as one point. Undefined when
* nothing changes: a flat oval (no width or no height), or a route wholly inside the oval
* (its nodes overlap; it is left as the engine drew it).
*/
function cut(seq, o) {
	if (!(o.rx > 0 && o.ry > 0 && Number.isFinite(o.rx) && Number.isFinite(o.ry))) return void 0;
	let end = seq.length - 1;
	while (end > 0 && same(seq[end - 1], seq[end])) end--;
	let k = end - 1;
	while (k >= 0 && ovalLevel(o, seq[k]) < 1) k--;
	if (k < 0) return void 0;
	const a = seq[k];
	const b = seq[k + 1];
	const u = (a.x - o.cx) / o.rx;
	const v = (a.y - o.cy) / o.ry;
	const du = (b.x - a.x) / o.rx;
	const dv = (b.y - a.y) / o.ry;
	const qa = du * du + dv * dv;
	const qb = 2 * (u * du + v * dv);
	const qc = u * u + v * v - 1;
	const disc = qb * qb - 4 * qa * qc;
	if (disc >= 0) {
		const s = (-qb - Math.sqrt(disc)) / (2 * qa);
		if (s >= -1e-9) {
			if (s <= NO_STEP) return {
				keep: k + 1,
				stepped: false
			};
			return {
				keep: k + 1,
				hit: {
					x: a.x + s * (b.x - a.x),
					y: a.y + s * (b.y - a.y)
				},
				stepped: false
			};
		}
	}
	const r = Math.sqrt(ovalLevel(o, b));
	if (r === 0) return void 0;
	return {
		keep: k + 2,
		hit: {
			x: o.cx + (b.x - o.cx) / r,
			y: o.cy + (b.y - o.cy) / r
		},
		stepped: true
	};
}
/**
* The route with its last point on the oval. `RoutePoint.axis` is how the route runs into a
* point: a hit on the last leg runs in as the point it replaces did; a step toward the centre
* runs in along itself.
*/
function clipLast(points, o) {
	const c = cut(points, o);
	if (!c) return points;
	const kept = points.slice(0, c.keep);
	if (!c.hit) return kept;
	const from = kept[kept.length - 1];
	const axis = c.stepped ? axisOf(from, c.hit) : points[c.keep].axis;
	return [...kept, {
		...c.hit,
		axis
	}];
}
/**
* The route with its first point on the oval. The first point's axis is the one the route
* leaves by: the old first point's while the first leg is the same one, else the leg's own
* (the axis the route ran into its far point with). A step toward the centre leaves along
* itself, and the old first point then runs in from it.
*/
function clipFirst(points, o) {
	const c = cut([...points].reverse(), o);
	if (!c) return points;
	const n = points.length;
	const kept = points.slice(n - c.keep);
	if (c.stepped) {
		const [b, ...rest] = kept;
		const axis = axisOf(c.hit, b);
		return [
			{
				...c.hit,
				axis
			},
			{
				...b,
				axis
			},
			...rest
		];
	}
	const first = n - c.keep;
	if (!c.hit) {
		const [a, ...rest] = kept;
		return [{
			...a,
			axis: rest[0]?.axis ?? a.axis
		}, ...rest];
	}
	const axis = first === 1 ? points[0].axis : kept[0].axis;
	return [{
		...c.hit,
		axis
	}, ...kept];
}
/** An edge with its ends on `source` and `target`, where each is an oval. */
function clipEdge(edge, source, target) {
	let points = edge.points;
	if (target) points = clipLast(points, target);
	if (source) points = clipFirst(points, source);
	return points === edge.points ? edge : {
		...edge,
		points: [...points]
	};
}
/** The model with every edge end on an oval node moved onto the oval. */
function clipToOvals(model, ends, isOval) {
	const edges = /* @__PURE__ */ new Map();
	for (const [id, placed] of model.edges) {
		const e = ends.get(id);
		const s = e && isOval(e.source) ? model.nodes.get(e.source) : void 0;
		const t = e && isOval(e.target) ? model.nodes.get(e.target) : void 0;
		edges.set(id, clipEdge(placed, s && ovalOf(s), t && ovalOf(t)));
	}
	return {
		...model,
		edges
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/layout/notes.js
/** Core `validateLayout`'s slack, in px: how far a point may lie off an outline and count as on it. */
const SLACK = .5;
const rectOf = (b) => ({
	x0: b.x - b.width / 2,
	y0: b.y - b.height / 2,
	x1: b.x + b.width / 2,
	y1: b.y + b.height / 2
});
/** Whether the segment from `a` to `b` runs through the inside of `r` (Liang–Barsky clipping). */
function crosses(a, b, r) {
	return clipSegment(a, {
		x: b.x - a.x,
		y: b.y - a.y
	}, {
		x0: r.x0 + SLACK,
		y0: r.y0 + SLACK,
		x1: r.x1 - SLACK,
		y1: r.y1 - SLACK
	}) !== void 0;
}
/**
* What keeps a note from being beside its target, as v12 lays notes out (one rank apart):
* - along the flow, another node lies wholly in the gap between them (it sits in a rank between);
* - the line joining the two centres crosses another node (a boundary frame it may: a note is
*   never a member).
*/
function noteProblems(layout, e) {
	const out = [];
	const id = e.note.astId;
	const other = e.source === id ? e.target : e.source;
	const note = layout.nodes.get(id);
	const target = layout.nodes.get(other);
	if (!note || !target) return out;
	const across = layout.direction === "LR" || layout.direction === "RL";
	const span = (r) => across ? [r.x0, r.x1] : [r.y0, r.y1];
	const [n0, n1] = span(rectOf(note));
	const [t0, t1] = span(rectOf(target));
	const gap = [Math.min(n1, t1), Math.max(n0, t0)];
	for (const [nodeId, n] of layout.nodes) {
		if (nodeId === id || nodeId === other) continue;
		const r = rectOf(n);
		const [lo, hi] = span(r);
		if (gap[0] < gap[1] && lo >= gap[0] - .5 && hi <= gap[1] + .5) out.push(`note '${id}' is a rank or more from its target: '${nodeId}' lies between`);
		if (crosses(note, target, r)) out.push(`note '${id}' has '${nodeId}' between it and its target`);
	}
	return out;
}
/** The ids of the note edges whose note is not beside its target. */
function away(prepared, layout) {
	const out = /* @__PURE__ */ new Set();
	for (const e of prepared.edges) if (e.kind === "note" && noteProblems(layout, e).length > 0) out.add(e.id);
	return out;
}
/** `prepared` with the edges `ids` names running the other way, in the views and the graph. */
function turned(prepared, ids) {
	const turn = (e) => ids.has(e.id) ? {
		...e,
		source: e.target,
		target: e.source
	} : e;
	return {
		...prepared,
		edges: prepared.edges.map((e) => turn(e)),
		graph: {
			...prepared.graph,
			edges: prepared.graph.edges.map(turn)
		}
	};
}
/**
* Lays `prepared` out with `engine`; when a note lands away from its target, once more with
* those notes after their target, keeping the second layout if fewer notes are away in it.
*/
function placeNotes(prepared, engine) {
	const laid = engine(prepared.graph);
	const first = away(prepared, laid);
	if (first.size === 0) return {
		prepared,
		laid
	};
	const again = turned(prepared, first);
	const relaid = engine(again.graph);
	return away(again, relaid).size < first.size ? {
		prepared: again,
		laid: relaid
	} : {
		prepared,
		laid
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/codes.js
/**
* Usecase's own diagnostic codes, one definition each. The model's codes stand for the errors
* v12's model builder threw (`usecaseModelBuilder.ts`), each now a diagnostic with v12's message
* minus its location (D473). Syntax codes shared with other types (`UNEXPECTED`,
* `UNEXPECTED_CHARACTER`, `UNCLOSED_STRING`) are core's or other diagrams' as well.
*/
/** Two declarations of one id disagree: kind, label, shape, boundary, stereotype or metadata. */
const USECASE_CONFLICT = "USECASE_CONFLICT";
/** An id declared twice where only one is allowed: a JSON table, an edge id, a generated id. */
const USECASE_DUPLICATE_ID = "USECASE_DUPLICATE_ID";
/** A metadata, note, `class` or `style` target that no element declares. */
const USECASE_UNRESOLVED = "USECASE_UNRESOLVED";
/** A metadata key or value the target does not take. */
const USECASE_INVALID_METADATA = "USECASE_INVALID_METADATA";
/** A relation whose ends cannot take it (a boundary end, an include between actors, …). */
const USECASE_INVALID_RELATION = "USECASE_INVALID_RELATION";
/** `A --> B:::c` where `B` is only named, not declared. */
const USECASE_UNDECLARED_CLASS = "USECASE_UNDECLARED_CLASS";
/** An element whose metadata cannot be drawn together (an icon with a type, …). */
const USECASE_INVALID_ELEMENT = "USECASE_INVALID_ELEMENT";
/** A note attached to something other than an actor or use case. */
const USECASE_INVALID_NOTE = "USECASE_INVALID_NOTE";
/** The object of a `json` statement is not valid JSON. */
const USECASE_INVALID_JSON = "USECASE_INVALID_JSON";
/** `<<` without `>>` on its line. */
const USECASE_UNCLOSED_STEREOTYPE = "USECASE_UNCLOSED_STEREOTYPE";
/** A Markdown text (a quote and a backtick) without its closing backtick and quote. */
const USECASE_UNCLOSED_MARKDOWN = "USECASE_UNCLOSED_MARKDOWN";
/** A `json` object without its closing `}`. */
const USECASE_UNCLOSED_JSON = "USECASE_UNCLOSED_JSON";
/** A `systemBoundary` without its `end`. */
const USECASE_UNCLOSED_BOUNDARY = "USECASE_UNCLOSED_BOUNDARY";
/** An `accDescr {` without its `}`. */
const USECASE_UNCLOSED_ACC_DESCR = "USECASE_UNCLOSED_ACC_DESCR";
/** A `usecase` config value the layout cannot use: it draws with the default (pitfall 22). */
const USECASE_CONFIG_IGNORED = "USECASE_CONFIG_IGNORED";
/**
* A styled `font-size` the layout cannot measure (`vw`, `vh`, 0, 10000px and up): the label is
* measured, and so drawn, at the element's own size (pitfall 22).
*/
const USECASE_STYLE_IGNORED = "USECASE_STYLE_IGNORED";
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/generated/config-defaults.js
/** Defaults of the `usecase` config section. */
const usecaseConfigDefaults = {
	"useMaxWidth": true,
	"theme": "default",
	"wrappingWidth": 120,
	"minNodeWidth": 120,
	"actorFontSize": 14,
	"actorFontWeight": "normal",
	"usecaseFontSize": 12,
	"usecaseFontWeight": "normal",
	"nodeSpacing": 50,
	"rankSpacing": 50,
	"diagramPadding": 20,
	"colorScheme": "role"
};
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/config.js
/**
* The `usecase` options the layout and the renderer read, from the resolved config's `usecase`
* section, resolved once per render (`UsecasePrepared.config`). The fallbacks are the plugin's
* `configDefaults` (`generated/config-defaults.ts`, v12's schema defaults at fa796a943, #567),
* which fill the section in a render; a key the layout cannot use falls back to them too.
*
* The config resolver checks no value types, so a directive can set any of these to anything. A
* length is a number, or a numeric string as its number, from the schema's minimum up to 10000;
* a family is one the style check allows; a weight is one of the schema's. Anything else that is
* set draws with the default and raises one `USECASE_CONFIG_IGNORED` per key (pitfall 22).
*
* The two font families inherit the theme's `fontFamily` (D132: fonts are uniform across
* diagrams) unless the author sets one: v12's default `"Open Sans", sans-serif` is not applied.
* The resolved config cannot tell a default from an author's value, so the schema gives both
* family keys no default (as sequence's `actorFontFamily`) and the section defaults leave them out.
*/
/** The CSS weights a font key takes, as numbers. */
const FONT_WEIGHT = Object.freeze({
	normal: 400,
	bold: 700
});
/** The section defaults of the keys the layout reads (`configDefaults`, every one given). */
const DEFAULTS = usecaseConfigDefaults;
/** The schema's `minimum` per length; the font sizes start at 1. */
const MINIMUM = {
	wrappingWidth: 0,
	minNodeWidth: 0,
	nodeSpacing: 0,
	rankSpacing: 0,
	diagramPadding: 0,
	actorFontSize: 1,
	usecaseFontSize: 1
};
/** The schema's weight pattern (`cssFontWeightPattern`). */
const WEIGHT = /^(normal|bold|bolder|lighter|inherit|initial|revert|unset|[1-9][0-9]{0,3})$/;
/**
* A CSS `font-weight` (the config's or a style's) as the number a label is measured with:
* `bold`/`bolder` 700, `normal`/`lighter` 400 (the measurer only tells bold from not), a whole
* number as itself; undefined for anything else (`inherit`, …), which keeps the font's own.
*/
function fontWeight(value) {
	if (value === "bold" || value === "bolder") return FONT_WEIGHT.bold;
	if (value === "normal" || value === "lighter") return FONT_WEIGHT.normal;
	const n = typeof value === "number" || typeof value === "string" ? Number(value) : NaN;
	return Number.isInteger(n) && n > 0 ? n : void 0;
}
/** The layout's options from the resolved `usecase` section, warning once per key not taken. */
function usecaseLayoutConfig(section, warn) {
	const given = section ?? {};
	const set = /* @__PURE__ */ new Set();
	const ignored = (key, using) => warn?.({
		code: USECASE_CONFIG_IGNORED,
		message: `Ignored usecase.${key}: it is not a value the usecase layout can use; using ${using}`,
		path: `usecase.${key}`
	});
	/** The value `read` takes from the key, else the default (with a warning if one was given). */
	const take = (key, fallback, using, read) => {
		const value = given[key];
		if (value === void 0) return fallback;
		const taken = read(value);
		if (taken === void 0) {
			ignored(key, using);
			return fallback;
		}
		if (taken !== fallback) set.add(key);
		return taken;
	};
	const length = (key) => take(key, DEFAULTS[key], String(DEFAULTS[key]), (value) => {
		const n = numericValue(value);
		return typeof n === "number" && Number.isFinite(n) && n >= MINIMUM[key] && n < 1e4 ? n : void 0;
	});
	const font = (prefix) => {
		const family = take(`${prefix}FontFamily`, void 0, "the theme's fontFamily", (f) => {
			if (typeof f !== "string" || f.trim() === "") return void 0;
			const safe = checkStyle([`font-family:${f}`]).text["font-family"];
			return typeof safe === "string" ? safe : void 0;
		});
		const weightKey = `${prefix}FontWeight`;
		const normal = fontWeight(DEFAULTS[weightKey]) ?? FONT_WEIGHT.normal;
		const weight = take(weightKey, normal, DEFAULTS[weightKey], (w) => {
			const text = typeof w === "number" ? String(w) : w;
			return typeof text === "string" && WEIGHT.test(text) ? fontWeight(text) ?? normal : void 0;
		});
		return {
			...family !== void 0 ? { family } : {},
			size: length(`${prefix}FontSize`),
			weight
		};
	};
	return {
		wrappingWidth: length("wrappingWidth"),
		minNodeWidth: length("minNodeWidth"),
		nodeSpacing: length("nodeSpacing"),
		rankSpacing: length("rankSpacing"),
		diagramPadding: length("diagramPadding"),
		actorFont: font("actor"),
		usecaseFont: font("usecase"),
		colorScheme: take("colorScheme", DEFAULTS.colorScheme, DEFAULTS.colorScheme, (v) => v === "role" || v === "rotate" ? v : void 0),
		useMaxWidth: take("useMaxWidth", DEFAULTS.useMaxWidth, "", (v) => v !== false),
		set
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/layout/curve.js
/** The curve a relationship or note line is drawn with when neither curve key is set. */
const USECASE_CURVE = "curved";
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/layout/metrics.js
/**
* The usecase layout's px metrics table (pitfall 13): v12's constants, and the only file in
* `layout/` that holds a length literal (`packages/conformance/src/usecase-layout-literals.spec.ts`).
* The values are v12's at fa796a943: the actor shape (`shapes/usecaseActor.ts:21-26`), the use
* case ovals (`usecaseEllipse.ts:27-28`, `usecaseBusiness.ts:66-74`), the JSON table
* (`usecaseJsonTable.ts:34-36`), the system boundary (`clusters.js:659-686`) and the paddings
* v12's `getData` gives each node (`usecaseDb.ts:338-444`). The lengths every graph type shares
* (label patch, head room, edge wrap, edge spacing, a `[rect]` use case's padding) come from
* core's px profile instead. Config values (`wrappingWidth`, spacing, fonts) are in `../config.ts`.
*/
const PX = Object.freeze({
	actor: Object.freeze({
		/** The glyph's box (`ACTOR_FIGURE_WIDTH`, `ACTOR_FIGURE_HEIGHT`). */
		glyphWidth: 56,
		glyphHeight: 72,
		/** Between the glyph and the first label under it (`ACTOR_LABEL_GAP`). */
		labelGap: 8,
		/** Between the stereotype and the name under it (`STEREOTYPE_LABEL_GAP`). */
		stereotypeGap: 2,
		/** Round the glyph and its labels, each side (`getData`'s actor `padding`). */
		pad: 10
	}),
	ellipse: Object.freeze({
		/**
		* Between the label block and the oval, each side, across and down: twice the shape's
		* `halfPadding`, half of `getData`'s use case `padding` 20 (`rx = w / 2 + 2 · pad`).
		*/
		inset: 20,
		/** Between a business oval's stereotype and its label (`labelGap`). */
		stereotypeGap: 2
	}),
	note: Object.freeze({ 
	/** Round the label, each side (`getData`'s note `padding`). */
pad: 10 }),
	json: Object.freeze({
		/** Inside each cell, across and down (`CELL_PADDING_X`, `CELL_PADDING_Y`). */
		cellPadX: 8,
		cellPadY: 4,
		/** The outer border (`DEFAULT_BORDER_WIDTH`). */
		border: 1,
		/** Key and value cells wrap here: v12's `insertLabel` took `flowchart.wrappingWidth`'s 200. */
		cellWrap: 200
	}),
	boundary: Object.freeze({
		/** Between the frame and its content, each side (`getData`'s boundary `padding`). */
		pad: 20,
		/** A package tab is the title plus this high (`labelBBox.height + 10`). */
		tabPad: 10,
		/** A package tab is the title plus this wide (`labelBBox.width + 20`), and at least `tabMin`. */
		tabWidthPad: 20,
		tabMin: 80,
		/** Titles wrap here: v12's `createText` default width. */
		titleWrap: 200
	}),
	/** Edge labels, `«include»` and `«extend»` among them, are drawn 10px (`styles.ts` `.edgeLabel`). */
	edgeFontSize: 10
});
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/layout/sizing.js
/**
* The lengths and shape forms the view builders and the graph read (pitfall 13), one object per
* unit profile. `pxSizing` is v12's: the metrics table and the config. The text output's (D478,
* in character cells) is the `./ascii` entry's (`ascii/sizing.ts`), so an SVG render loads none
* of it (R-ASCII-9): `layoutAscii` hands it in as `ctx.sizing`, and the entry installs it when it
* loads (`setTextSizing`) for the pipeline's own layout of a text render, which reaches the
* plugin's `layout` with the cell profile and no sizing (DESIGN §6.3, D86).
*/
const ANGLE_QUOTES = ["«", "»"];
const ASCII_QUOTES = ["<<", ">>"];
/** v12's lengths: the metrics table, the config and core's px profile (`units`). */
function pxSizing(config, units = pxProfile) {
	const b = units.builder;
	const oval = {
		x: PX.ellipse.inset,
		y: PX.ellipse.inset
	};
	const note = {
		x: PX.note.pad,
		y: PX.note.pad
	};
	return {
		units,
		quotes: ANGLE_QUOTES,
		wrap: config.wrappingWidth,
		minWidth: config.minNodeWidth,
		titleWrap: PX.boundary.titleWrap,
		cellWrap: PX.json.cellWrap,
		edgeWrap: b.edgeWrap,
		actor: PX.actor,
		ovalPad: oval,
		rectPad: b.nodePad,
		businessGap: PX.ellipse.stereotypeGap,
		minBlockHeight: 0,
		notePad: note,
		json: {
			...PX.json,
			rule: 0
		},
		tabs: true,
		ovalSpan: true,
		frame: {
			pad: PX.boundary.pad,
			titledTop: PX.boundary.pad
		}
	};
}
let textSizing;
/** Installs the text output's sizing: the `./ascii` entry does, when it loads. */
function setTextSizing(sizing) {
	textSizing = sizing;
}
/** The sizing for `ctx`: its own, else px, or on the grid the text output's. */
function sizingOf(config, ctx) {
	if (ctx.sizing) return ctx.sizing(config, ctx);
	const units = ctx.units ?? pxProfile;
	if (units.grid === void 0) return pxSizing(config, units);
	if (!textSizing) throw new Error("A usecase layout in cells needs @mermaid-js/diagram-usecase/ascii loaded.");
	return textSizing(config, ctx);
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/layout/prepare.js
/** An oval use case (plain or business): its edge ends are clipped to the oval (`clip.ts`). */
function isOval(view) {
	return view?.kind === "usecase" && view.shape === "ellipse";
}
const NO_MARKERS = {
	start: "none",
	end: "none"
};
const ASSOCIATION = {
	point: {
		start: "none",
		end: "point"
	},
	reversedPoint: {
		start: "point",
		end: "none"
	},
	line: NO_MARKERS,
	circle: {
		start: "none",
		end: "circle"
	},
	cross: {
		start: "none",
		end: "cross"
	},
	reversedCircle: {
		start: "circle",
		end: "none"
	},
	reversedCross: {
		start: "cross",
		end: "none"
	}
};
/** The markers of a relationship (v12 `associationMarkers`, `relationshipVisuals`). */
function markersOf(r) {
	if (r.type === "generalization") return {
		start: "none",
		end: "extension"
	};
	if (r.type !== "association") return {
		start: "none",
		end: "point"
	};
	return ASSOCIATION[r.arrowType];
}
/** A note's line, by the note's id: v12's internal edge id, `<id>-edge`. */
const noteEdgeId = (id) => `${id}-edge`;
/** The AST id of what an edge draws: the relationship's, or the note's for its line. */
const edgeAstId = (e) => e.kind === "relation" ? e.relationship.astId : e.note.astId;
/** A stereotype as drawn: `«s»` (`<<s>>` with ASCII `quotes`). */
const stereotypeText = (s, [open, close] = ANGLE_QUOTES) => `${open}${s}${close}`;
/**
* A relationship's label as v12 drew it: `«include»`, `«extend»` (`<<include>>` with ASCII
* `quotes`), an association's label.
*/
function relationText(r, quotes = ANGLE_QUOTES) {
	if (r.type === "include" || r.type === "extend") return stereotypeText(r.type, quotes);
	if (r.type === "association" && r.label) return r.label;
}
const sideways = (d) => d === "LR" || d === "RL";
/** A config font in the theme's family when it names none. */
function fontOf(font, family) {
	return {
		family: font.family ?? family,
		size: font.size,
		weight: font.weight
	};
}
/** Text style bits a style sets (italics; weight and size go in the font). */
const styleBits = (style) => style.text["font-style"] === "italic" ? Style.Italic : 0;
/** The handler's options for a label of `type`: the parser's mark for a markdown string. */
const optionsOf = (type) => ({ markdown: type === "markdown" });
/**
* How an actor, use case, note, boundary or association label is read (#1368, #1398): core's
* label handler, with the parser's mark for a markdown string. Markdown is read only there, or in
* every label with `markdownAlwaysOn`; in every label the tags core draws draw, any other tag
* shows as written (#1440), entities decode and a written `\n` breaks the line. No warning:
* the layout's read ({@link measureFor}) gives that; this one is for the accessible names.
*/
const usecaseLabelSource = (text, type, config) => labelSource(text, optionsOf(type), config);
/**
* A text drawn as written: a stereotype, an include or extend label, a JSON table's id or cell,
* the title. v12 escaped `&`, `<` and `>` in each (`usecaseRenderer.ts` `escapePlainLabel`), and
* they stay so: core's label layout decodes the entities back to those characters, as text, so
* the `<<` of the `ascii` charset's `<<s>>` is never a tag.
*/
const asWritten = (text) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
/** Builds the measure: styled fonts (one warning per size it cannot use), labels, styles. */
function measureFor(model, ctx) {
	const warned = /* @__PURE__ */ new Set();
	return {
		font(font, style) {
			const t = style.text;
			const weight = fontWeight(t["font-weight"]) ?? font.weight;
			const given = t["font-size"];
			if (given === void 0) return {
				...font,
				weight
			};
			const size = fontSizePx(given, font.size);
			if (size !== void 0 && size > 0 && size < 1e4) return {
				...font,
				size,
				weight
			};
			const text = String(given);
			if (!warned.has(text)) {
				warned.add(text);
				ctx.warn({
					code: USECASE_STYLE_IGNORED,
					message: `Ignored font-size ${JSON.stringify(text)}: the usecase layout cannot measure it; using ${font.size}px`
				});
			}
			return {
				...font,
				weight
			};
		},
		label(text, font, max, style, type, { role, minWidth } = {}) {
			const source = type ? readLabel(text, optionsOf(type), ctx) : { text: asWritten(text) };
			return layoutLabel(source.text, font, max, ctx.measurer, {
				...source,
				style: styleBits(style),
				inline: ctx.inline,
				keepWords: ctx.units?.id !== "cell",
				...role ? { role } : {},
				...minWidth ? { minWidth } : {}
			});
		},
		styleOf: styleCache(new Map(model.classDefs.map((c) => [c.id, c.styles])), (w) => ctx.warn(w), ["default"])
	};
}
/**
* Measures the model and builds the graph the layout engine gets.
*/
function prepareUsecase(model, ctx) {
	const config = usecaseLayoutConfig(ctx.config.usecase, (w) => ctx.warn(w));
	const curve = curveResolver(ctx.config.curve, USECASE_CURVE, (w) => ctx.warn(w))(ctx.config.usecase?.curve);
	const family = ctx.theme.value("fontFamily");
	const base = {
		family,
		size: ctx.theme.number("fontSize"),
		weight: FONT_WEIGHT.normal
	};
	const parts = {
		fonts: {
			actor: fontOf(config.actorFont, family),
			usecase: fontOf(config.usecaseFont, family),
			base,
			edge: {
				...base,
				size: PX.edgeFontSize
			}
		},
		measure: measureFor(model, ctx),
		sizing: sizingOf(config, ctx)
	};
	const boundaryOf = /* @__PURE__ */ new Map();
	for (const b of model.boundaries) boundaryOf.set(b.id, b.astId);
	const parentOf = (id) => id === void 0 ? void 0 : boundaryOf.get(id);
	const nodes = /* @__PURE__ */ new Map();
	const layoutIds = /* @__PURE__ */ new Map();
	for (const a of model.actors) {
		const v = actorView(a, parentOf(a.parentId), parts);
		nodes.set(v.id, v);
		layoutIds.set(a.id, v.id);
	}
	for (const u of model.useCases) {
		const v = useCaseView(u, parentOf(u.parentId), parts);
		nodes.set(v.id, v);
		layoutIds.set(u.id, v.id);
	}
	const notes = [];
	for (const n of model.notes) {
		const target = layoutIds.get(n.target);
		if (target === void 0) continue;
		const v = noteView(n, target, parts);
		nodes.set(v.id, v);
		notes.push(v);
	}
	for (const t of model.jsonTables) {
		const v = jsonView(t, parts);
		nodes.set(v.id, v);
		layoutIds.set(t.id, v.id);
	}
	const boundaries = model.boundaries.map((b) => boundaryView(b, parts));
	const edges = [];
	for (const r of model.relationships) {
		const source = layoutIds.get(r.source);
		const target = layoutIds.get(r.target);
		if (source === void 0 || target === void 0) continue;
		edges.push(relationView(r, source, target, parts));
	}
	for (const n of notes) edges.push({
		id: noteEdgeId(n.id),
		kind: "note",
		note: n.note,
		source: n.id,
		target: n.target,
		dotted: true,
		markers: NO_MARKERS,
		style: parts.measure.styleOf([])
	});
	const authored = new Map([...layoutIds].map(([id, layoutId]) => [layoutId, id]));
	for (const b of model.boundaries) authored.set(b.astId, b.id);
	const graph = withPlacementKeys(withConfigPins(layoutGraph({
		direction: model.direction,
		nodes,
		boundaries,
		edges
	}, config, parts.sizing, curve), ctx.config, (w) => ctx.warn(w), (id) => [layoutIds.get(id) ?? id]), ctx.config, (id) => authored.get(id));
	const text = model.title?.trim();
	const plain = parts.measure.styleOf([]);
	const title = text ? parts.measure.label(text, base, 1e400, plain) : void 0;
	return {
		graph,
		nodes,
		layoutIds,
		boundaries,
		edges,
		config,
		curve,
		...title ? { title } : {}
	};
}
function withParent(view, parent) {
	return parent === void 0 ? view : {
		...view,
		parent
	};
}
/** v12 `renderUsecaseActor`: the glyph, the stereotype and the name, padded; no least width. */
function actorView(actor, parent, parts) {
	const { measure, sizing } = parts;
	const actorPx = sizing.actor;
	const style = measure.styleOf(actor.classes, actor.styles);
	const font = measure.font(parts.fonts.actor, style);
	const label = measure.label(actor.label, font, sizing.wrap, style, actor.labelType, { role: "node" });
	const stereotype = stereotypeOf(actor.stereotype, font, style, parts);
	const glyphTop = actorPx.pad;
	const stereotypeTop = glyphTop + actorPx.glyphHeight + actorPx.labelGap;
	const labelTop = stereotypeTop + (stereotype ? stereotype.height + actorPx.stereotypeGap : 0);
	return withParent({
		kind: "actor",
		id: actor.astId,
		actor,
		font,
		label,
		...stereotype ? { stereotype } : {},
		style,
		width: Math.max(actorPx.glyphWidth, label.width, stereotype?.width ?? 0) + 2 * actorPx.pad,
		height: labelTop + label.height + actorPx.pad,
		glyphTop,
		stereotypeTop,
		labelTop
	}, parent);
}
/** `«stereotype»`, measured as a label of its own. */
function stereotypeOf(text, font, style, { measure, sizing }) {
	if (text === void 0) return void 0;
	return measure.label(stereotypeText(text, sizing.quotes), font, sizing.wrap, style, void 0, { role: "node" });
}
/**
* v12 `usecaseEllipse` / `usecaseBusiness`: the oval is the label block plus `inset` each side;
* a `[rect]` use case (v12 `squareRect`) pads it with the profile's node padding. A stereotype
* on a plain oval or a box is folded over the label as a line of its own (v12 drew
* `«s»<br/>label`); a business oval keeps it 2px above. In cells (D478) a box, rounded for an
* oval, whose label rows are written `( label )` (`[ label ]`): its sides take a cell each, and
* the profile's node padding is inside them. The top and bottom rows give an LR end a side cell
* off the corners (D140).
*/
function useCaseView(useCase, parent, parts) {
	const { measure, sizing } = parts;
	const style = measure.styleOf(useCase.classes, useCase.styles);
	const font = measure.font(parts.fonts.usecase, style);
	const { labelType } = useCase;
	const label = measure.label(useCase.label, font, sizing.wrap, style, labelType, {
		role: "node",
		minWidth: least(sizing)
	});
	const stereotype = stereotypeOf(useCase.stereotype, font, style, parts);
	const business = useCase.shape === "ellipse" && useCase.business;
	const stereotypeGap = stereotype && business ? sizing.businessGap : 0;
	const lines = label.height + (stereotype ? stereotype.height + stereotypeGap : 0);
	const block = {
		width: Math.max(label.width, stereotype?.width ?? 0, sizing.minWidth),
		height: Math.max(lines, sizing.minBlockHeight)
	};
	const pad = useCase.shape === "ellipse" ? sizing.ovalPad : sizing.rectPad;
	return withParent({
		kind: "usecase",
		id: useCase.astId,
		useCase,
		shape: useCase.shape,
		font,
		label,
		...stereotype ? { stereotype } : {},
		stereotypeGap,
		block,
		style,
		width: block.width + 2 * pad.x,
		height: block.height + 2 * pad.y
	}, parent);
}
/**
* The width a use case's or a note's label box is widened to, `undefined` for none. A whole-label
* provider is told it, so an HTML image at `width: 100%` fills it, as in v12 (D930).
*/
const least = (sizing) => sizing.minWidth > 0 ? sizing.minWidth : void 0;
/** v12's generic `note` shape: the label, at least `minNodeWidth` wide, padded. */
function noteView(note, target, parts) {
	const { measure, sizing } = parts;
	const style = measure.styleOf([]);
	const font = measure.font(parts.fonts.base, style);
	const label = measure.label(note.label, font, sizing.wrap, style, note.labelType, {
		role: "node",
		minWidth: least(sizing)
	});
	const pad = sizing.notePad;
	return {
		kind: "note",
		id: note.astId,
		note,
		label,
		target,
		style,
		font,
		width: Math.max(label.width, sizing.minWidth) + 2 * pad.x,
		height: label.height + 2 * pad.y
	};
}
/**
* v12 `usecaseJsonTable`: a title row (the id, at least `minNodeWidth` wide), then one row per
* key and value, each cell padded; the value column takes what the title leaves over. In cells
* (D478) a key/value box as ER's tables: a border, a rule under the title and a divider between
* the columns take a cell each, and the cells take the profile's node padding.
*/
function jsonView(table, parts) {
	const { measure, sizing } = parts;
	const jsonPx = sizing.json;
	const style = measure.styleOf(table.classes, table.styles);
	const font = measure.font(parts.fonts.base, style);
	const title = measure.label(table.id, font, 1e400, style, void 0, { role: "node" });
	const cells = table.rows.map((row) => ({
		row,
		key: measure.label(row.key, font, sizing.cellWrap, style, void 0, { role: "node" }),
		value: measure.label(row.value, font, sizing.cellWrap, style, void 0, { role: "node" })
	}));
	const rule = cells.length > 0 ? jsonPx.rule : 0;
	let keys = 0;
	let values = 0;
	for (const c of cells) {
		keys = Math.max(keys, c.key.width);
		values = Math.max(values, c.value.width);
	}
	const keyWidth = keys + 2 * jsonPx.cellPadX;
	const titleWidth = Math.max(title.width, sizing.minWidth) + 2 * jsonPx.cellPadX;
	const inner = Math.max(titleWidth, keyWidth + jsonPx.rule + values + 2 * jsonPx.cellPadX);
	const titleHeight = title.height + 2 * jsonPx.cellPadY;
	let top = jsonPx.border + titleHeight + rule;
	const rows = cells.map((c) => {
		const height = Math.max(c.key.height, c.value.height) + 2 * jsonPx.cellPadY;
		const view = {
			...c,
			top,
			height
		};
		top += height;
		return view;
	});
	return {
		kind: "json",
		id: table.astId,
		table,
		title,
		style,
		font,
		border: jsonPx.border,
		titleHeight,
		keyWidth,
		valueWidth: inner - keyWidth - jsonPx.rule,
		rows,
		width: inner + 2 * jsonPx.border,
		height: top + jsonPx.border
	};
}
/**
* v12 `usecaseSystemBoundary`: the title over the content; a package's in its tab. In cells
* (D478) every boundary is a frame with its title on the top border.
*/
function boundaryView(boundary, parts) {
	const boundaryPx = PX.boundary;
	const { measure, sizing } = parts;
	const style = measure.styleOf(boundary.classes, boundary.styles);
	const font = measure.font(parts.fonts.base, style);
	const label = measure.label(boundary.label, font, sizing.titleWrap, style, boundary.labelType, { role: "group" });
	const view = {
		id: boundary.astId,
		boundary,
		label,
		style,
		font
	};
	if (boundary.type !== "package" || !sizing.tabs) return view;
	return {
		...view,
		tab: {
			width: Math.max(boundaryPx.tabMin, label.width + boundaryPx.tabWidthPad),
			height: label.height + boundaryPx.tabPad
		}
	};
}
/** Whether a measured label shows nothing: no inline box and only whitespace (as `edgeLabel`). */
function blank(label) {
	return label.lines.every((line) => line.every((r) => r.kind !== "box" && !r.text.trim()));
}
/**
* A relationship's edge. Include and extend labels are drawn as written whatever the model says
* (v12 forced `labelType: 'text'` on them, `usecaseDb.ts:267-268`).
*/
function relationView(r, source, target, parts) {
	const { measure, sizing } = parts;
	const text = relationText(r, sizing.quotes);
	const style = measure.styleOf(r.classes, r.styles);
	const font = measure.font(parts.fonts.edge, style);
	const type = r.type === "association" ? r.labelType ?? "text" : void 0;
	const label = text === void 0 ? void 0 : measure.label(text, font, sizing.edgeWrap, style, type, { role: "edge" });
	return {
		id: r.astId,
		kind: "relation",
		relationship: r,
		source,
		target,
		dotted: r.type === "include" || r.type === "extend",
		markers: markersOf(r),
		...label && !blank(label) ? { label } : {},
		style,
		font
	};
}
/**
* The graph the layout engine gets: the config's spacing and margin, which the sizing may finish
* (in cells, text output: on the grid, the spacing an author set converted), and the routing the
* curve asks for. On the grid every edge is routed at right angles whatever it asks (D78).
*/
function layoutGraph(views, config, sizing, curve) {
	const builder = sizing.units.builder;
	const across = sideways(views.direction);
	const graph = {
		direction: views.direction,
		nodes: [...views.nodes.values()].map((v) => {
			const node = {
				id: v.id,
				width: v.width,
				height: v.height,
				shape: v.kind
			};
			if (v.parent !== void 0) node.parent = v.parent;
			if (isOval(v) && sizing.ovalSpan) node.span = (across ? v.height : v.width) / 2;
			return node;
		}),
		groups: views.boundaries.map((g) => {
			const titled = g.tab !== void 0 || g.label.height > 0;
			const { pad, titledTop } = sizing.frame;
			const group = {
				id: g.id,
				padding: {
					top: titled ? titledTop : pad,
					right: pad,
					bottom: pad,
					left: pad
				}
			};
			if (g.tab) group.title = { ...g.tab };
			else if (titled) group.title = {
				width: g.label.width,
				height: g.label.height
			};
			return group;
		}),
		edges: views.edges.map((e) => e.kind === "relation" ? labelledEdge(builder, e.id, e.source, e.target, e.label, e.relationship.minlen) : labelledEdge(builder, e.id, e.source, e.target, void 0)),
		spacing: {
			node: config.nodeSpacing,
			rank: config.rankSpacing,
			edge: builder.spacing.edge
		},
		diagramPadding: config.diagramPadding,
		headRoom: builder.headRoom,
		metrics: sizing.units.engine,
		routing: sizing.units.grid === void 0 ? curveRouting(curve) : "stepped"
	};
	return sizing.finish ? sizing.finish(graph) : graph;
}
// node_modules/.pnpm/@mermaid-js+diagram-usecase@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-usecase/dist/layout/layout.js
/**
* The usecase layout (spec #517 T3): `layoutUsecase` measures every node before layout, lays the
* graph out with `ctx.layout` (default core's `layered`: v12's ELK default is not kept,
* R-LAYOUT-7), then moves each edge end on an oval use case onto the oval. The engine is named
* by `layout` config and picked by `mermaid` (`dagre` is `layered`, `elk` without the plugin
* warns `ELK_NOT_INSTALLED` and draws `layered`, D173; `compass` takes its sides from
* `direction`, D327). The renderer (T4) reads `UsecaseLayout.usecase`.
*/
/**
* Measures the model, lays it out with `ctx.layout` (default `layered`), puts each note beside
* its target (`notes.ts`: a second layout when one lands away), clips ends to ovals. With the cell
* profile (`ctx.units`, text output) the graph is on the grid and nothing is clipped.
*/
function layoutUsecase(model, ctx) {
	const engine = (g) => ctx.layout ? ctx.layout(g) : layered(g);
	const { prepared, laid } = placeNotes(prepareUsecase(model, ctx), engine);
	if (prepared.graph.grid !== void 0) return {
		...laid,
		usecase: prepared
	};
	const ends = new Map(prepared.edges.map((e) => [e.id, e]));
	const oval = (id) => isOval(prepared.nodes.get(id));
	return {
		...endsOnActors(clipToOvals(laid, ends, oval), prepared, ends),
		usecase: prepared
	};
}
export { USECASE_UNCLOSED_JSON as C, USECASE_UNRESOLVED as D, USECASE_UNDECLARED_CLASS as E, USECASE_UNCLOSED_BOUNDARY as S, USECASE_UNCLOSED_STEREOTYPE as T, USECASE_INVALID_JSON as _, relationText as a, USECASE_INVALID_RELATION as b, ANGLE_QUOTES as c, PX as d, FONT_WEIGHT as f, USECASE_INVALID_ELEMENT as g, USECASE_DUPLICATE_ID as h, prepareUsecase as i, ASCII_QUOTES as l, USECASE_CONFLICT as m, edgeAstId as n, stereotypeText as o, usecaseConfigDefaults as p, noteEdgeId as r, usecaseLabelSource as s, layoutUsecase as t, setTextSizing as u, USECASE_INVALID_METADATA as v, USECASE_UNCLOSED_MARKDOWN as w, USECASE_UNCLOSED_ACC_DESCR as x, USECASE_INVALID_NOTE as y };
