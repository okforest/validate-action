import { checkStyle } from "./declarations-5fc7eec9.js";
import { fontSizePx } from "./font-size-3bf3eb84.js";
import { layoutLabel, readLabel } from "./markdown-warning-040546e1.js";
import { fromPx } from "./units-eeef7aa2.js";
import { configNumber, fontWeightOf } from "./readers-92d20c5a.js";
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/layout/bounds.js
const lower = (a, b) => a === void 0 ? b : Math.min(a, b);
const upper = (a, b) => a === void 0 ? b : Math.max(a, b);
var Bounds = class {
	margin;
	data = {};
	frames = [];
	y = 0;
	constructor(margin) {
		this.margin = margin;
	}
	/** Grows the drawing and every open frame to hold the box. */
	insert(x1, y1, x2, y2) {
		const sx = Math.min(x1, x2);
		const ex = Math.max(x1, x2);
		const sy = Math.min(y1, y2);
		const ey = Math.max(y1, y2);
		const d = this.data;
		this.grow(d, sx, sy, ex, ey);
		const count = this.frames.length;
		this.frames.forEach((frame, i) => {
			const nx = (count - i) * this.margin.x;
			const ny = (count - i) * this.margin.y;
			this.grow(frame, sx - nx, sy - ny, ex + nx, ey + ny);
			this.grow(d, sx - nx, sy - ny, ex + nx, ey + ny);
		});
	}
	/** Moves the vertical position down. */
	bump(dy) {
		this.y += dy;
		this.data.stopy = upper(this.data.stopy, this.y);
	}
	open() {
		const frame = { starty: this.y };
		this.frames.push(frame);
		return frame;
	}
	close() {
		return this.frames.pop();
	}
	grow(e, sx, sy, ex, ey) {
		e.startx = lower(e.startx, sx);
		e.starty = lower(e.starty, sy);
		e.stopx = upper(e.stopx, ex);
		e.stopy = upper(e.stopy, ey);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/model.js
/**
* v12's participant types (`PARTICIPANT_TYPE`), in its order: the one list the parser, the
* language facet and the layout read.
*/
const PARTICIPANT_KINDS = [
	"participant",
	"actor",
	"boundary",
	"control",
	"entity",
	"database",
	"collections",
	"queue"
];
/**
* The heads each arrow draws (v12 `marker-start` and `marker-end`): the one table the svg and
* text renderers draw from and the layout's head gaps are read from. A start head is turned
* back along the line (`auto-start-reverse`), so a top reverse arrow starts with a bottom head.
*/
const ARROW_HEADS = {
	solid: { end: "arrow" },
	dotted: { end: "arrow" },
	solid_cross: { end: "cross" },
	dotted_cross: { end: "cross" },
	solid_open: {},
	dotted_open: {},
	solid_point: { end: "open" },
	dotted_point: { end: "open" },
	bidirectional_solid: {
		start: "arrow",
		end: "arrow"
	},
	bidirectional_dotted: {
		start: "arrow",
		end: "arrow"
	},
	solid_top: { end: "solidTop" },
	solid_bottom: { end: "solidBottom" },
	stick_top: { end: "stickTop" },
	stick_bottom: { end: "stickBottom" },
	solid_arrow_top_reverse: { start: "solidBottom" },
	solid_arrow_bottom_reverse: { start: "solidTop" },
	stick_arrow_top_reverse: { start: "stickBottom" },
	stick_arrow_bottom_reverse: { start: "stickTop" },
	solid_top_dotted: { end: "solidTop" },
	solid_bottom_dotted: { end: "solidBottom" },
	stick_top_dotted: { end: "stickTop" },
	stick_bottom_dotted: { end: "stickBottom" },
	solid_arrow_top_reverse_dotted: { start: "solidBottom" },
	solid_arrow_bottom_reverse_dotted: { start: "solidTop" },
	stick_arrow_top_reverse_dotted: { start: "stickBottom" },
	stick_arrow_bottom_reverse_dotted: { start: "stickTop" }
};
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/layout/metrics.js
const xy = (x, y) => ({
	x,
	y
});
const PX = {
	defaults: {
		actorMargin: 50,
		width: 150,
		height: 65,
		boxMargin: xy(10, 10),
		boxTextMargin: xy(5, 5),
		noteMargin: xy(10, 10),
		activationWidth: 10,
		wrapPadding: 10,
		labelBoxWidth: 50,
		labelBoxHeight: 20,
		diagramMarginX: 50,
		diagramMarginY: 10,
		bottomMarginAdj: 1
	},
	min: {
		actorMargin: 0,
		width: 0,
		height: 0,
		boxMargin: xy(0, 0),
		boxTextMargin: xy(0, 0),
		noteMargin: xy(0, 0),
		activationWidth: 1,
		wrapPadding: 0,
		labelBoxWidth: 0,
		labelBoxHeight: 0,
		diagramMarginX: 0,
		diagramMarginY: 0,
		bottomMarginAdj: 0
	},
	fixed: {
		messageLead: 10,
		messageLeadLines: 1,
		messageRise: 10,
		selfLoopReach: 60,
		selfLoopDrop: 20,
		selfLoopSquareDrop: 25,
		selfLoopAdvance: 30,
		selfLoopReserve: 30,
		selfLoopRise: 10,
		lifelineHalf: 1,
		arrowGap: 3,
		centralOffset: 4,
		centralBidiOffset: 6,
		activationLead: 0,
		activationMin: 18,
		activationShortLead: 6,
		activationShortTail: 12,
		activationRise: 10,
		createGap: 3,
		symbolWidth: 36,
		glyphLifeline: {
			actor: 80,
			boundary: 80,
			control: 75,
			entity: 75
		},
		databaseTextMargins: 2,
		symbolLabelTop: {
			database: 35,
			actor: 35,
			control: 34,
			entity: 36,
			boundary: 36
		},
		figureLabelHeight: 65,
		numberRadius: 12,
		numberBaseline: 4,
		numberFontSizes: [
			12,
			9,
			7
		],
		numberLabelGap: 2,
		numberShift: 6,
		numberSelfShift: 10,
		numberCentralShift: 5,
		numberCentralFromShift: 7.5,
		numberCentralReverseShift: 15,
		centralRadius: 5,
		centralNumberOffset: 16.5,
		actorPadY: 0,
		titleBand: 40,
		boxLabelMargins: 8,
		frameLabelSlack: 0,
		frameMarginX: 0,
		wrapMinWidth: 0,
		stackOffset: 6,
		figureRadius: 22,
		glyphLabelGap: 6,
		labelLifelineGap: 6
	}
};
const CELL = {
	defaults: {
		actorMargin: 6,
		width: 5,
		height: 3,
		boxMargin: xy(1, 1),
		boxTextMargin: xy(1, 0),
		noteMargin: xy(2, 1),
		activationWidth: 2,
		wrapPadding: 2,
		labelBoxWidth: 6,
		labelBoxHeight: 1,
		diagramMarginX: 0,
		diagramMarginY: 0,
		bottomMarginAdj: 0
	},
	min: {
		actorMargin: 2,
		width: 5,
		height: 3,
		boxMargin: xy(1, 1),
		boxTextMargin: xy(1, 0),
		noteMargin: xy(2, 1),
		activationWidth: 2,
		wrapPadding: 2,
		labelBoxWidth: 4,
		labelBoxHeight: 1,
		diagramMarginX: 0,
		diagramMarginY: 0,
		bottomMarginAdj: 0
	},
	fixed: {
		messageLead: 1,
		messageLeadLines: 0,
		messageRise: 1,
		selfLoopReach: 3,
		selfLoopDrop: 1,
		selfLoopSquareDrop: 1,
		selfLoopAdvance: 2,
		selfLoopReserve: 0,
		selfLoopRise: 1,
		lifelineHalf: 1,
		arrowGap: 0,
		centralOffset: 1,
		centralBidiOffset: 1,
		activationLead: 0,
		activationMin: 1,
		activationShortLead: 0,
		activationShortTail: 1,
		activationRise: 1,
		createGap: 0,
		symbolWidth: 0,
		glyphLifeline: {},
		databaseTextMargins: 0,
		symbolLabelTop: {},
		figureLabelHeight: 0,
		numberRadius: 0,
		numberBaseline: 0,
		numberFontSizes: [
			1,
			1,
			1
		],
		numberLabelGap: 0,
		numberShift: 0,
		numberSelfShift: 0,
		numberCentralShift: 0,
		numberCentralFromShift: 0,
		numberCentralReverseShift: 0,
		centralRadius: 0,
		centralNumberOffset: 0,
		actorPadY: 1,
		titleBand: 2,
		boxLabelMargins: 2,
		frameLabelSlack: 4,
		frameMarginX: 2,
		wrapMinWidth: 19,
		stackOffset: 0,
		figureRadius: 0,
		glyphLabelGap: 0,
		labelLifelineGap: 0
	}
};
/** The theme variable behind each themed length. */
const THEME_VARIABLES = {
	glyphBand: "actorGlyphBand",
	messageEndGap: "messageEndGap",
	labelBoxExtra: "labelBoxExtraHeight",
	footerPadding: "actorFooterPadding"
};
const CLASSIC = {
	glyphBand: 0,
	messageEndGap: 0,
	labelBoxExtra: 0,
	footerPadding: 0
};
/** The themed lengths for a profile: px from the theme's geometry variables (D152). */
function themeLengths(units, theme) {
	if (units.id === "cell" || !theme) return CLASSIC;
	const out = { ...CLASSIC };
	for (const [key, name] of Object.entries(THEME_VARIABLES)) {
		const v = theme.number(name);
		out[key] = Number.isFinite(v) && v > 0 ? Math.min(v, MAX_CONFIG) : 0;
	}
	return out;
}
/** The table for a unit profile. */
function metricsTable(units) {
	return units.id === "cell" ? CELL : PX;
}
const MAX_CONFIG = 1e4;
const SINGLE = {
	actorMargin: "x",
	width: "x",
	height: "y",
	activationWidth: "x",
	wrapPadding: "x",
	labelBoxWidth: "x",
	labelBoxHeight: "y",
	diagramMarginX: "x",
	diagramMarginY: "y",
	bottomMarginAdj: "y"
};
const BOTH = [
	"boxMargin",
	"boxTextMargin",
	"noteMargin"
];
/**
* Resolves the metrics for a profile, the `sequence` config section and the theme's geometry
* variables (v12 classic without a theme).
*/
function sequenceMetrics(units, config, theme) {
	const table = metricsTable(units);
	const cfg = config ?? {};
	const out = {
		...table.fixed,
		...themeLengths(units, theme)
	};
	const length = (key, axis, fallback, min) => {
		const px = configNumber(cfg[key], 0, MAX_CONFIG, true);
		return px === void 0 ? fallback : fromPx(units, px, axis, min);
	};
	for (const [key, axis] of Object.entries(SINGLE)) {
		const k = key;
		out[key] = length(key, axis, table.defaults[k], table.min[k]);
	}
	for (const key of BOTH) out[key] = xy(length(key, "x", table.defaults[key].x, table.min[key].x), length(key, "y", table.defaults[key].y, table.min[key].y));
	const cells = units.id === "cell";
	out.cells = cells;
	out.wrapWidth = Math.max(out.width, table.fixed.wrapMinWidth);
	out.half = cells ? (v) => Math.floor(v / 2) : (v) => v / 2;
	return out;
}
/** CSS font weights a config weight keyword stands for. */
const FONT_WEIGHT = {
	normal: 400,
	bold: 700
};
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/layout/env.js
/**
* Deprecated alias of core's `MATH_NOT_RENDERED` (D176), raised for one alpha next to it (or next
* to `ASCII_DROPPED` for math, in text output) when a label's `$$…$$` is shown as written. Not for
* TeX a provider refused (`MATH_ERROR`) or a placeholder render (`PLACEHOLDER`). Sequence's own
* math warning before core drew math (D105).
*/
const SEQUENCE_MATH = {
	code: "SEQUENCE_MATH",
	message: "SEQUENCE_MATH is deprecated and goes in the next alpha: read MATH_NOT_RENDERED (or ASCII_DROPPED in text output). Math ($$…$$) is shown as written."
};
/** Whether a label shows a `$$…$$` pair as written: in any run but its inline boxes. */
function showsMath(label) {
	const text = label.lines.map((line) => line.map((r) => r.kind === "box" ? "" : r.text).join("")).join("\n");
	const at = text.indexOf("$$");
	return at >= 0 && text.includes("$$", at + 2);
}
const kindsWhere = (test) => new Set(Object.keys(ARROW_HEADS).filter((k) => test(ARROW_HEADS[k])));
const isStick = (h) => h === "stickTop" || h === "stickBottom";
const NO_HEAD_GAP = kindsWhere((h) => h.end === void 0 || isStick(h.end));
const START_GAP = kindsWhere((h) => h.start !== void 0 && !isStick(h.start));
const BIDIRECTIONAL = kindsWhere((h) => h.start !== void 0 && h.end !== void 0);
/** Arrows whose head is drawn at the start (`…_reverse…`). */
const REVERSE_ARROWS = kindsWhere((h) => h.start !== void 0 && h.end === void 0);
/**
* The fonts labels are measured in, and so drawn in (the renderer reads them too). A per-key
* family the style check refuses falls back to the Mermaid font, with a warning when `warn`
* is given (the layout passes it, so it is raised once per render).
*/
function fontsOf(ctx, warn) {
	const seq = ctx.config.sequence ?? {};
	const family = ctx.theme.value("fontFamily");
	const size = ctx.theme.number("fontSize");
	const root = fontSizePx(ctx.config.fontSize, size);
	const text = root !== void 0 && root > 0 ? root : size;
	const font = (prefix) => {
		const key = `${prefix}FontFamily`;
		const f = seq[key];
		let safe;
		if (typeof f === "string" && f.trim() !== "") {
			safe = checkStyle(["font-family:" + f]).text["font-family"];
			if (safe === void 0) warn?.({
				code: "STYLE_VALUE_DROPPED",
				message: `Dropped sequence.${key} ${JSON.stringify(f)}: it is not a font family Mermaid allows`,
				path: `sequence.${key}`
			});
		}
		const s = fontSizePx(seq[`${prefix}FontSize`], size);
		return {
			family: safe ?? family,
			size: s !== void 0 && s > 0 ? s : text,
			weight: fontWeightOf(seq[`${prefix}FontWeight`], FONT_WEIGHT.bold, FONT_WEIGHT.normal)
		};
	};
	return {
		actor: font("actor"),
		message: font("message"),
		note: font("note"),
		title: {
			family,
			size,
			weight: FONT_WEIGHT.normal
		}
	};
}
const orKeep = (v, current) => v === void 0 || v === 0 || Number.isNaN(v) ? current : v;
/**
* v12's message numbers: from 1 by 1, restarted by `autonumber [start [step]]`, shown while
* `autonumber` (or `showSequenceNumbers`) is on. A message naming an undeclared participant
* still takes its number (rows.ts leaves it out).
*/
function sequenceNumbers(statements, seq) {
	const out = /* @__PURE__ */ new Map();
	let index = 1;
	let step = 1;
	let shown = seq.showSequenceNumbers === true;
	for (const s of walk(statements)) if (s.kind === "autonumber") {
		index = orKeep(s.start, index);
		step = orKeep(s.step ?? (s.start === void 0 ? void 0 : 1), step);
		shown = s.visible || seq.showSequenceNumbers === true;
	} else if (s.kind === "message") {
		if (shown) out.set(s, index);
		index = Math.round((index + step) * 100) / 100;
	}
	return out;
}
/**
* Whether every label wraps without its own `wrap`: the top-level `wrap` or `sequence.wrap`, as
* in v12. The layout invariants read the config the same way.
*/
const autoWrapOf = (config) => config.wrap === true || config.sequence?.wrap === true;
/** The shared state of one layout, before the columns are measured. */
function envOf(ctx, model) {
	const seq = ctx.config.sequence ?? {};
	const { participants } = model;
	const m = sequenceMetrics(ctx.units, seq, ctx.theme);
	const numbers = sequenceNumbers(model.statements, seq);
	let mathShown = false;
	return {
		m,
		fonts: fontsOf(ctx, (w) => ctx.warn(w)),
		seq,
		autoWrap: autoWrapOf(ctx.config),
		mirror: seq.mirrorActors !== false,
		rightAngles: !m.cells && seq.rightAngles === true,
		numbers,
		messageFrame: (s) => {
			const n = m.cells ? numbers.get(s) : void 0;
			if (n === void 0) return void 0;
			return (text) => text === "" ? `${n}.` : `${n}. ${text}`;
		},
		order: participants.map((p) => p.id),
		index: new Map(participants.map((p, i) => [p.id, i])),
		warn: (w) => ctx.warn(w),
		measure: (text, font, max, keepWords = false, frame) => {
			const source = readLabel(text, void 0, ctx);
			const read = frame ? frame(source.text) : source.text;
			const label = layoutLabel(read, font, max > 0 ? max : 1, ctx.measurer, {
				...source,
				inline: ctx.inline,
				keepWords
			});
			if (!mathShown && showsMath(label) && ctx.inline?.notRendered("math") === true) {
				mathShown = true;
				ctx.warn({ ...SEQUENCE_MATH });
			}
			return label;
		}
	};
}
const neighbour = (env, id, step) => {
	const i = env.index.get(id);
	return i === void 0 ? void 0 : env.order[i + step];
};
const prevOf = (env, id) => neighbour(env, id, -1);
const nextOf = (env, id) => neighbour(env, id, 1);
/** The x of a column's lifeline. */
const centerOf = (env, c) => c.x + env.m.half(c.width);
/** Each statement, depth first, in source order. */
function* walk(statements) {
	for (const s of statements) {
		yield s;
		if (s.kind === "fragment") for (const section of s.sections) yield* walk(section.statements);
		else if (s.kind === "rect") yield* walk(s.statements);
	}
}
/** The x of a label of width `w` aligned in the span `lo`…`hi`, `pad` in from its sides. */
function alignX(env, align, span, w, pad) {
	const [lo, hi] = span;
	if (align === "left") return lo + pad;
	if (align === "right") return hi - pad - w;
	return lo + env.m.half(hi - lo - w);
}
const placed = (text, x, y) => ({
	x,
	y,
	width: text.width,
	height: text.height,
	text
});
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/layout/columns.js
/** v12 `actorStackHeight`: glyph band, gap, label, gap. */
const bandStack = (m, text) => m.glyphBand + m.glyphLabelGap + text + m.labelLifelineGap;
/** Measures every participant; every box gets the height of the tallest. */
function measureColumns(model, env) {
	const { m, fonts } = env;
	const columns = /* @__PURE__ */ new Map();
	let rowHeight = m.height;
	for (const p of model.participants) {
		const wrap = p.wrap ?? env.autoWrap;
		const label = env.measure(p.label, fonts.actor, wrap ? m.wrapWidth - 2 * m.wrapPadding : 1e400);
		const width = Math.max(m.width, label.width + 2 * m.wrapPadding);
		const stack = m.glyphBand > 0 ? bandStack(m, label.height) : 0;
		const height = Math.max(m.height, label.height + 2 * m.actorPadY, stack);
		rowHeight = Math.max(rowHeight, height);
		columns.set(p.id, {
			p,
			label,
			width,
			height,
			margin: m.actorMargin,
			x: 0,
			top: 0,
			visible: true
		});
	}
	for (const c of columns.values()) c.height = rowHeight;
	if (env.seq.hideUnusedParticipants === true) {
		const used = usedParticipants(model.statements);
		for (const c of columns.values()) c.visible = used.has(c.p.id);
	}
	return columns;
}
function usedParticipants(statements) {
	const used = /* @__PURE__ */ new Set();
	for (const s of walk(statements)) if (s.kind === "message") used.add(s.from).add(s.to);
	else if (s.kind === "note") for (const id of s.participants) used.add(id);
	else if (s.kind === "activation") used.add(s.participant);
	return used;
}
/**
* The room a self message's label needs right of its column: half of it in px, where the
* label is centred on the lifeline; all of it in cells, where it starts right of the lifeline
* (rows.ts) so as not to cut it.
*/
const selfRoom = (m, w) => m.cells ? w : m.half(w);
/**
* In cells a note over two neighbours fits its text between their lifelines and an
* actorMargin past each (geometry.ts grows one over more columns about its middle).
*/
function cellNoteGaps(env, a, b, w) {
	const [left, right] = (env.index.get(a) ?? 0) <= (env.index.get(b) ?? 0) ? [a, b] : [b, a];
	return nextOf(env, left) === right ? [[left, w - 2 * env.m.actorMargin]] : [];
}
/** The gaps a note widens, `w` being its text and padding. */
function noteGaps(env, note, w) {
	const { m } = env;
	const from = note.participants[0];
	const to = note.participants[1] ?? from;
	const prev = prevOf(env, to);
	const next = nextOf(env, to);
	if (note.placement === "right") return next === void 0 ? [] : [[from, w]];
	if (note.placement === "left") return prev === void 0 ? [] : [[prev, w]];
	if (m.cells && from !== to) return cellNoteGaps(env, from, to, w);
	return next === void 0 ? [[prev, m.half(w)]] : [[prev, m.half(w)], [from, m.half(w)]];
}
/** The ids whose gap a message or note widens, and by how much. */
function gapsWidened(env, s) {
	if (s.kind !== "message" && s.kind !== "note") return [];
	const from = s.kind === "message" ? s.from : s.participants[0];
	const to = s.kind === "message" ? s.to : s.participants[1] ?? from;
	if (!env.columns.has(from) || !env.columns.has(to)) return [];
	const { m } = env;
	const wrap = s.wrap ?? env.autoWrap;
	const font = s.kind === "note" ? env.fonts.note : env.fonts.message;
	const max = wrap ? m.wrapWidth - 2 * m.wrapPadding : 1e400;
	const frame = s.kind === "message" ? env.messageFrame(s) : void 0;
	const w = env.measure(s.text, font, max, false, frame).width + 2 * m.wrapPadding;
	if (s.kind === "note") return noteGaps(env, s, w);
	if (from === nextOf(env, to)) return [[to, w]];
	if (from === prevOf(env, to)) return [[from, w]];
	return from === to ? [[from, selfRoom(m, w)]] : [];
}
/** Grows the gap after each column to hold the widest message or note next to it. */
function actorMargins(model, env) {
	const widths = /* @__PURE__ */ new Map();
	for (const s of walk(model.statements)) for (const [id, w] of gapsWidened(env, s)) if (id !== void 0) widths.set(id, Math.max(widths.get(id) ?? 0, w));
	const { m } = env;
	for (const [id, w] of widths) {
		const c = env.columns.get(id);
		if (!c) continue;
		const next = env.columns.get(nextOf(env, id) ?? "");
		const need = w + m.actorMargin - m.half(c.width) - (next ? m.half(next.width) : 0);
		c.margin = Math.max(need, m.actorMargin);
	}
}
/** Boxes with a visible member: the others are not drawn and take no room. */
function shownBoxes(model, env) {
	return model.boxes.filter((box) => box.participants.some((id) => env.columns.get(id)?.visible === true));
}
/** Room on each side of a box so that its label fits. */
function boxSizes(model, env) {
	const { m } = env;
	const labels = /* @__PURE__ */ new Map();
	const margins = /* @__PURE__ */ new Map();
	let labelHeight = 0;
	for (const box of shownBoxes(model, env)) {
		let total = 0;
		for (const id of box.participants) {
			const c = env.columns.get(id);
			if (c) total += c.width + c.margin;
		}
		total += m.boxLabelMargins * m.boxMargin.x - 2 * m.boxTextMargin.x;
		const max = box.wrap ?? env.autoWrap ? total - 2 * m.wrapPadding : 1e400;
		const text = env.measure(box.label, env.fonts.message, max);
		labels.set(box, text);
		labelHeight = Math.max(labelHeight, text.height);
		const min = Math.max(total, text.width + 2 * m.wrapPadding + m.frameLabelSlack);
		margins.set(box, m.boxTextMargin.x + Math.max(0, m.half(min - total)));
	}
	return {
		labels,
		margins,
		labelHeight
	};
}
/**
* Places the visible columns left to right, boxes around their members, at the current row.
* `grow` widens boxes on one side (cells only; layout.ts).
*/
function placeColumns(model, env, sizes, b, grow = /* @__PURE__ */ new Map()) {
	const { m } = env;
	const out = [];
	const geom = /* @__PURE__ */ new Map();
	const margin = (g) => sizes.margins.get(g.box) ?? 0;
	const leftOf = (g) => margin(g) + (grow.get(g.box)?.left ?? 0);
	const rightOf = (g) => margin(g) + (grow.get(g.box)?.right ?? 0);
	let prevWidth = 0;
	let prevMargin = 0;
	let prevBox;
	for (const c of env.columns.values()) {
		if (!c.visible) continue;
		const index = c.p.box;
		const box = index === void 0 ? void 0 : model.boxes[index];
		let g = index === void 0 ? void 0 : geom.get(index);
		if (prevBox && prevBox !== g) prevMargin += m.boxMargin.x + rightOf(prevBox);
		if (box && index !== void 0 && !g) {
			g = {
				box,
				x: prevWidth + prevMargin,
				width: 0
			};
			geom.set(index, g);
			out.push(g);
			prevMargin += leftOf(g);
		} else if (g && g !== prevBox) prevMargin += leftOf(g);
		if (c.p.createdBy !== void 0) prevMargin += m.half(c.width);
		c.x = prevWidth + prevMargin;
		c.top = b.y;
		b.insert(c.x, 0, c.x + c.width, c.height);
		prevWidth += c.width + prevMargin;
		if (g) g.width = prevWidth + rightOf(g) - g.x;
		prevMargin = c.margin;
		prevBox = g;
	}
	return out;
}
/** The x span of the visible columns. */
function columnSpan(env) {
	let lo = 1e400;
	let hi = -1e400;
	for (const c of env.columns.values()) {
		if (!c.visible) continue;
		lo = Math.min(lo, c.x);
		hi = Math.max(hi, c.x + c.width);
	}
	return lo === 1e400 ? [0, env.m.labelBoxWidth] : [lo, hi];
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/layout/geometry.js
/** The x of a new activation bar on `c` with `depth` bars already open on it. */
const barX = (env, c, depth) => centerOf(env, c) + env.m.half((depth - 1) * env.m.activationWidth);
/**
* The widest border-free label width inside `[lo, hi]` clear of every box border in `between`
* (cells only, #1427): each border and end lifeline keeps a cell clear on both sides.
*/
function clearRoom(lo, hi, startx, stopx, between) {
	const left = Math.max(lo + 2, Math.min(startx, stopx));
	const right = Math.min(hi - 1, Math.max(startx, stopx));
	let cur = left;
	let room = 0;
	for (const b of between) {
		room = Math.max(room, Math.min(right, b - 1) - cur);
		cur = Math.max(left, b + 2);
	}
	return Math.max(room, right - cur);
}
var XPass = class {
	env;
	borders;
	messages = /* @__PURE__ */ new Map();
	notes = /* @__PURE__ */ new Map();
	reach = /* @__PURE__ */ new Map();
	open = [];
	stack = [];
	constructor(env, borders) {
		this.env = env;
		this.borders = borders;
	}
	visit(list) {
		for (const s of list) if (s.kind === "fragment") {
			const r = {
				from: 1e400,
				to: -1e400,
				width: 0
			};
			this.reach.set(s, r);
			this.stack.push(r);
			for (const section of s.sections) this.visit(section.statements);
			this.stack.pop();
		} else if (s.kind === "rect") this.visit(s.statements);
		else if (s.kind === "activation") {
			if (s.active) this.activate(s.participant);
			else this.deactivate(s.participant);
		} else if (s.kind === "note") this.note(s);
		else if (s.kind === "message") this.message(s);
	}
	activate(actor) {
		const c = this.env.columns.get(actor);
		if (!c) return;
		const depth = this.open.filter((a) => a.actor === actor).length;
		const x = barX(this.env, c, depth);
		this.open.push({
			actor,
			startx: x,
			stopx: x + this.env.m.activationWidth
		});
	}
	deactivate(actor) {
		const i = this.open.map((a) => a.actor).lastIndexOf(actor);
		if (i >= 0) this.open.splice(i, 1);
	}
	/** The x span of a lifeline and the bars open on it. */
	barBounds(c) {
		const center = centerOf(this.env, c);
		let left = center - this.env.m.lifelineHalf;
		let right = center + this.env.m.lifelineHalf;
		for (const a of this.open) {
			if (a.actor !== c.p.id) continue;
			left = Math.min(left, a.startx);
			right = Math.max(right, a.stopx);
		}
		return [left, right];
	}
	message(s) {
		const { env } = this;
		const from = env.columns.get(s.from);
		const to = env.columns.get(s.to);
		if (!from || !to) return;
		const g = this.messageX(s, from, to);
		this.messages.set(s, g);
		const { m } = env;
		for (const r of this.stack) if (g.startx === g.stopx) {
			r.from = Math.min(from.x - m.half(g.width), from.x - m.half(from.width), r.from);
			r.to = Math.max(to.x + m.half(g.width), to.x + m.half(from.width), r.to);
			r.width = Math.max(r.width, Math.abs(r.to - r.from)) - m.labelBoxWidth;
		} else {
			r.from = Math.min(g.startx, r.from);
			r.to = Math.max(g.stopx, r.to);
			r.width = Math.max(r.width, g.width) - m.labelBoxWidth;
		}
		if (s.activation === "activate") this.activate(s.to);
		else if (s.activation === "deactivate") this.deactivate(s.from);
	}
	/** Whether no shown column stands between `a` and `b`. */
	neighbours(a, b) {
		const { env } = this;
		const i = env.index.get(a.p.id) ?? 0;
		const j = env.index.get(b.p.id) ?? 0;
		for (let k = Math.min(i, j) + 1; k < Math.max(i, j); k++) if (env.columns.get(env.order[k] ?? "")?.visible === true) return false;
		return true;
	}
	messageX(s, from, to) {
		const { m } = this.env;
		const [fromLeft, fromRight] = this.barBounds(from);
		const [toLeft, toRight] = this.barBounds(to);
		const right = fromLeft <= toLeft;
		let startx = right ? fromRight : fromLeft;
		let stopx = right ? toLeft : toRight;
		const toward = (v) => right ? -v : v;
		if (s.arrow !== "solid_open") stopx += toward(m.messageEndGap);
		if (BIDIRECTIONAL.has(s.arrow)) startx -= toward(m.messageEndGap);
		if (s.central === "from" || s.central === "both") {
			startx += m.centralOffset;
			if (BIDIRECTIONAL.has(s.arrow) && !right) startx -= m.centralBidiOffset;
		}
		if (s.from === s.to) stopx = startx;
		else {
			const toBar = Math.abs(toLeft - toRight) > 2 * m.lifelineHalf;
			if ((s.activation === "activate" || s.central === "to" || s.central === "both") && !toBar) stopx += toward(m.half(m.activationWidth) - m.lifelineHalf);
			if (!NO_HEAD_GAP.has(s.arrow)) stopx += toward(m.arrowGap);
			if (START_GAP.has(s.arrow)) startx -= toward(m.arrowGap);
		}
		const span = Math.abs(startx - stopx);
		const wrap = (s.wrap ?? this.env.autoWrap) && s.text !== "";
		const inside = s.from !== s.to && (m.cells || this.neighbours(from, to));
		const { max, keep } = this.messageWrap(from, to, [startx, stopx], wrap, inside);
		const font = this.env.fonts.message;
		const label = this.env.measure(s.text, font, max, keep, this.env.messageFrame(s));
		const all = [
			fromLeft,
			fromRight,
			toLeft,
			toRight
		];
		const own = wrap ? 0 : label.width + 2 * m.wrapPadding;
		return {
			startx,
			stopx,
			width: Math.max(own, span + 2 * m.wrapPadding, m.width),
			fromBounds: Math.min(...all),
			toBounds: Math.max(...all),
			label,
			inside: keep && !m.cells
		};
	}
	/** Wrap width and whole-word mode for a message label, respecting box borders in cells (#1427). */
	messageWrap(from, to, [startx, stopx], wrap, inside) {
		const { m } = this.env;
		if (!wrap) return {
			max: 1e400,
			keep: false
		};
		if (m.cells && inside && this.borders.length > 0) {
			const a = centerOf(this.env, from);
			const b = centerOf(this.env, to);
			const [lo, hi] = a <= b ? [a, b] : [b, a];
			const between = this.borders.filter((c) => c > lo && c < hi).sort((u, v) => u - v);
			if (between.length > 0) return {
				max: Math.max(clearRoom(lo, hi, startx, stopx, between), 1),
				keep: true
			};
		}
		const span = Math.abs(startx - stopx);
		return {
			max: inside ? Math.max(span - 2 * m.wrapPadding, 1) : Math.max(span + 2 * m.wrapPadding, m.wrapWidth),
			keep: inside && !m.cells
		};
	}
	note(s) {
		const from = this.env.columns.get(s.participants[0]);
		const to = this.env.columns.get(s.participants[1] ?? s.participants[0]);
		if (!from || !to) return;
		const g = this.noteX(s, from, to);
		this.notes.set(s, g);
		for (const r of this.stack) {
			r.from = Math.min(r.from, g.startx);
			r.to = Math.max(r.to, g.startx + g.width);
			r.width = Math.max(r.width, Math.abs(r.from - r.to)) - this.env.m.labelBoxWidth;
		}
	}
	noteX(s, from, to) {
		const { env } = this;
		const { m } = env;
		const wrap = (s.wrap ?? env.autoWrap) && s.text !== "";
		const font = env.fonts.note;
		let text = env.measure(s.text, font, wrap ? m.wrapWidth : 1e400);
		const pad = 2 * m.noteMargin.x;
		const halves = m.half(from.width) + m.half(to.width);
		let width;
		let startx;
		if (s.placement === "right") {
			width = wrap ? Math.max(m.wrapWidth, text.width) : Math.max(halves, text.width + pad);
			startx = from.x + m.half(from.width + m.actorMargin);
		} else if (s.placement === "left") {
			width = wrap ? Math.max(m.wrapWidth, text.width + pad) : Math.max(halves, text.width + pad);
			startx = from.x - width + m.half(from.width - m.actorMargin);
		} else if (from === to) {
			const wide = Math.max(wrap ? m.wrapWidth : m.width, from.width);
			text = env.measure(s.text, font, wrap ? wide : 1e400);
			width = wrap ? wide : Math.max(wide, text.width + pad);
			startx = from.x + m.half(from.width - width);
		} else {
			const a = centerOf(env, from);
			const z = centerOf(env, to);
			width = Math.abs(a - z) + m.actorMargin;
			startx = Math.min(a, z) - m.half(m.actorMargin);
			if (m.cells && text.width + pad > width) {
				startx -= m.half(text.width + pad - width);
				width = text.width + pad;
			}
		}
		if (wrap) text = env.measure(s.text, font, width - 2 * m.wrapPadding);
		return {
			startx,
			width,
			label: text
		};
	}
};
/** Runs the first pass over the model's statements. */
function geometryOf(statements, env, borders = []) {
	const pass = new XPass(env, borders);
	pass.visit(statements);
	return pass;
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/layout/rows.js
const SYMBOL_KINDS = /* @__PURE__ */ new Set([
	"actor",
	"control",
	"entity",
	"database"
]);
const TAB = {
	loop: "loop",
	alt: "alt",
	opt: "opt",
	par: "par",
	par_over: "par",
	critical: "critical",
	break: "break"
};
/** Where the lifeline starts below the top of a column's symbol. */
function lifelineOffset(env, c) {
	const { m } = env;
	if (m.glyphBand > 0) return c.height;
	if (c.p.kind === "database") return c.height + m.databaseTextMargins * m.boxTextMargin.y;
	return Math.max(c.height, m.glyphLifeline[c.p.kind] ?? 0);
}
/**
* `x`, or the nearest place to it where a `w` wide label keeps a cell clear of every border
* column and of the `keep` columns (the message's own lifelines): inside the message's `span`
* when one is free there, else past it, else inside the span over a border but clear of the
* lifelines. Without borders (px, or cells with no boxes) it is `x`.
*/
function clearOf(borders, x, w, span, keep = []) {
	const off = (at) => keep.every((c) => c < at - 1 || c > at + w);
	const clear = (at) => off(at) && borders.every((c) => c < at - 1 || c > at + w);
	if (borders.length === 0 || clear(x)) return x;
	const blocked = [...borders, ...keep];
	const lo = Math.min(...blocked);
	const hi = Math.max(...blocked);
	const reach = Math.max(span[1] - x, x - span[0], x - (lo - w - 1), hi + 2 - x);
	const within = (at) => at >= span[0] && at + w <= span[1];
	for (const [inside, ok] of [
		[true, clear],
		[false, clear],
		[true, off]
	]) for (let d = 1; d <= reach; d++) for (const at of [x - d, x + d]) if ((!inside || within(at)) && ok(at)) return at;
	return x;
}
var Rows = class {
	env;
	geometry;
	b;
	borders;
	messages = [];
	notes = [];
	activations = [];
	/** The start order of each entry of `activations`. */
	barStarts = [];
	started = 0;
	fragments = [];
	rects = [];
	open = [];
	createdBy = /* @__PURE__ */ new Map();
	destroyedBy = /* @__PURE__ */ new Map();
	constructor(env, geometry, b, 
	/** Box border columns (cells only): message labels are placed clear of them. */
	borders = []) {
		this.env = env;
		this.geometry = geometry;
		this.b = b;
		this.borders = borders;
		for (const c of env.columns.values()) {
			if (c.p.createdBy !== void 0) this.createdBy.set(c.p.createdBy, c);
			if (c.p.destroyedBy !== void 0) this.destroyedBy.set(c.p.destroyedBy, c);
		}
	}
	statements(list) {
		for (const s of list) switch (s.kind) {
			case "message":
				this.message(s);
				break;
			case "note":
				this.note(s);
				break;
			case "activation":
				if (s.active) this.activate(s.participant, s.ast);
				else this.deactivate(s.participant);
				break;
			case "fragment":
				this.fragment(s);
				break;
			case "rect": this.rect(s);
		}
	}
	activate(actor, ast, message) {
		const c = this.env.columns.get(actor);
		if (!c) return;
		const depth = this.open.filter((a) => a.actor === actor).length;
		const x = barX(this.env, c, depth);
		this.open.push({
			actor,
			startx: x,
			stopx: x + this.env.m.activationWidth,
			y: this.b.y + this.env.m.activationLead,
			depth,
			...ast !== void 0 ? { ast } : {},
			...message !== void 0 ? { message } : {},
			seq: this.started++
		});
	}
	deactivate(actor) {
		const { m } = this.env;
		const i = this.open.map((a) => a.actor).lastIndexOf(actor);
		if (i < 0) return;
		const [a] = this.open.splice(i, 1);
		let end = this.b.y;
		if (a.y + m.activationMin > end) {
			a.y = end - m.activationShortLead;
			end += m.activationShortTail;
		}
		let at = this.barStarts.length;
		while (at > 0 && this.barStarts[at - 1] > a.seq) at--;
		this.barStarts.splice(at, 0, a.seq);
		this.activations.splice(at, 0, {
			participant: a.actor,
			...a.ast !== void 0 ? { ast: a.ast } : {},
			...a.message !== void 0 ? { message: a.message } : {},
			x: a.startx,
			y: a.y,
			width: a.stopx - a.startx,
			height: end - a.y,
			depth: a.depth
		});
		this.b.insert(a.startx, end - m.activationRise, a.stopx, end);
	}
	/**
	* v12 `boundMessage`: the rows of a message. `reserve` is the room the message needs above
	* its line (half of a box centred on it, or a label lifted over a sequence number); the row
	* moves down when the label gives less.
	* Returns the top of the row and the y of the line.
	*/
	boundMessage(g, self, reserve) {
		const { b } = this;
		const { m } = this.env;
		const textH = g.label.height;
		const first = g.label.lines.length > 0 ? g.label.lineHeight : 0;
		const above = m.messageLeadLines * first + textH + this.lineGap(self);
		if (above < reserve) b.bump(reserve - above);
		const starty = b.y;
		b.bump(m.messageLead);
		b.bump(m.messageLeadLines * (g.label.lines.length > 0 ? g.label.lineHeight : 0));
		let total = textH - m.messageLead;
		let lineY;
		if (self) {
			if (!this.env.rightAngles) total += m.boxMargin.y;
			lineY = b.y + total;
			total += m.selfLoopAdvance;
			const dx = Math.max(m.half(g.label.width), m.half(m.width));
			const top = b.y - m.selfLoopRise + total;
			const right = Math.max(g.stopx + dx, this.selfLoop(g, lineY).right);
			b.insert(g.startx - dx, top, right, b.y + m.selfLoopReserve + total);
		} else {
			total += m.boxMargin.y;
			lineY = b.y + total;
			b.insert(g.startx, lineY - m.messageRise, g.stopx, lineY);
		}
		b.bump(total);
		b.insert(g.fromBounds, starty, g.toBounds, b.y);
		return [starty, lineY];
	}
	/** v12's room between a message's text rows and its line: none for a square self message. */
	lineGap(self) {
		return !self || !this.env.rightAngles ? this.env.m.boxMargin.y : 0;
	}
	/**
	* The top of a message label (#1237, D723). v12 drew the text's middle 1 em plus half the wrap
	* padding below `starty + messageLead`, over a line placed from rows it measured in Arial: its
	* last baseline sits 1 em of the message font plus `lineGap`, less the lead and half the wrap
	* padding, above the line (11 px at the defaults; v12 10.81 in Chromium), whatever the font and
	* the number of lines. The label never reaches below its line, which would strike it through:
	* a large `wrapPadding`, a small message font or a square self message lift it until its box
	* ends on the line (#1337 review). In cells the label keeps the rows right above its line.
	*/
	messageLabelY(label, self, starty, lineY) {
		const { m, fonts } = this.env;
		if (m.cells) return starty + m.messageLead;
		const n = label.lines.length;
		const last = label.baselines?.[n - 1] ?? (n - 1) * label.lineHeight + label.baseline;
		const rise = fonts.message.size + this.lineGap(self) - m.messageLead - m.half(m.wrapPadding);
		return Math.min(lineY - rise - last, lineY - label.height);
	}
	/** A message's label, placed across its span and above its line. */
	messageLabel(s, g, starty, lineY, numberX) {
		const { m } = this.env;
		const { label } = g;
		const self = s.from === s.to;
		const span = [Math.min(g.startx, g.stopx), Math.max(g.startx, g.stopx)];
		const x = self && m.cells ? g.startx + m.lifelineHalf : clearOf(this.borders, this.labelX(g, span), label.width, span, this.lifelinesOf(s));
		const y = this.messageLabelY(label, self, starty, lineY);
		return placed(label, x, numberX === void 0 ? y : this.clearOfNumber(label, x, y, numberX, lineY));
	}
	/**
	* A message label's x at `messageAlign`. A label wrapped inside its span (D724) that a whole
	* word makes wider than the room inside the padding keeps on its line where the line holds it,
	* and is centred on the line where it does not.
	*/
	labelX(g, span) {
		const { m, seq } = this.env;
		const w = g.label.width;
		const x = alignX(this.env, seq.messageAlign, span, w, m.wrapPadding);
		if (!g.inside) return x;
		const [lo, hi] = span;
		return w > hi - lo ? lo + m.half(hi - lo - w) : Math.min(Math.max(x, lo), hi - w);
	}
	/**
	* The label's y, moved up to `numberLabelGap` above the message's sequence number, a circle
	* on its line (#1337, D723). Only a label over the circle moves: a self message's, centred
	* on its lifeline, and one that a narrow span brings to the line's numbered end.
	*/
	clearOfNumber(label, x, y, cx, lineY) {
		const { m } = this.env;
		const r = m.numberRadius + m.numberLabelGap;
		const dx = Math.max(x - cx, cx - (x + label.width), 0);
		if (dx >= r) return y;
		return Math.min(y, lineY - Math.sqrt(r * r - dx * dx) - label.height);
	}
	/**
	* The lifeline columns a message's label keeps off (cells only): its two ends, and every
	* lifeline outside its span so a label moved clear of a box border never lands on one (#1427).
	*/
	lifelinesOf(s) {
		if (!this.env.m.cells) return [];
		const a = this.env.columns.get(s.from);
		const b = this.env.columns.get(s.to);
		if (!a || !b) return [];
		const ax = centerOf(this.env, a);
		const bx = centerOf(this.env, b);
		const [lo, hi] = ax <= bx ? [ax, bx] : [bx, ax];
		const out = [];
		for (const c of this.env.columns.values()) {
			if (!c.visible) continue;
			const x = centerOf(this.env, c);
			if (x <= lo || x >= hi) out.push(x);
		}
		return out;
	}
	/** The column a message creates, or destroys with a bottom box drawn at its row. */
	boxAt(s) {
		const created = this.createdBy.get(s.ast);
		if (created && created.p.id === s.to) return created;
		const destroyed = this.destroyedBy.get(s.ast);
		if (this.env.mirror && destroyed && (destroyed.p.id === s.from || destroyed.p.id === s.to)) return destroyed;
	}
	/** v12 `adjustCreatedDestroyedData`: a creating or destroying message ends at the symbol. */
	lifecycle(s, g, starty, lineY) {
		const { env, b } = this;
		const { m } = env;
		const from = env.columns.get(s.from);
		const to = env.columns.get(s.to);
		const stopy = b.y;
		const reach = (c) => stopy + m.half(c.height) + m.noteMargin.y;
		const halfSymbol = (c) => m.symbolWidth > 0 && SYMBOL_KINDS.has(c.p.kind) ? m.half(m.symbolWidth) : m.half(c.width);
		const receiver = (c, adjust) => {
			if (c.x < from.x) b.insert(g.stopx - adjust, starty, g.startx, reach(c));
			else b.insert(g.startx, starty, g.stopx + adjust, reach(c));
			g.stopx += c.x < from.x ? adjust : -adjust;
		};
		const sender = (c, adjust) => {
			if (c.x < to.x) b.insert(g.startx - adjust, starty, g.stopx, reach(c));
			else b.insert(g.stopx, starty, g.startx + adjust, reach(c));
			g.startx += c.x < to.x ? adjust : -adjust;
		};
		const created = this.createdBy.get(s.ast);
		const destroyed = this.destroyedBy.get(s.ast);
		if (created && created.p.id === s.to) {
			receiver(created, halfSymbol(created) + m.createGap);
			created.top = lineY - m.half(created.height);
			b.bump(lifelineOffset(env, created) - m.half(created.height));
		} else if (destroyed && (destroyed.p.id === s.from || destroyed.p.id === s.to)) {
			if (env.mirror) {
				if (destroyed.p.id === s.from) sender(destroyed, halfSymbol(destroyed));
				else receiver(destroyed, halfSymbol(destroyed) + m.createGap);
			}
			destroyed.stopy = lineY - m.half(destroyed.height);
			b.bump(m.half(destroyed.height));
		}
	}
	message(s) {
		const g = this.geometry.messages.get(s);
		if (!g) {
			this.unknown(s.ast, [s.from, s.to]);
			return;
		}
		const { m } = this.env;
		const number = this.env.numbers.get(s);
		const self = s.from === s.to;
		const box = this.boxAt(s);
		const label = g.label;
		const badge = number !== void 0 ? {
			value: number,
			x: this.numberX(s, g)
		} : void 0;
		const lifted = badge && label.lines.length > 0 ? m.numberRadius + m.numberLabelGap + label.height : 0;
		const [starty, lineY] = this.boundMessage(g, self, Math.max(box ? m.half(box.height) : 0, lifted));
		this.lifecycle(s, g, starty, lineY);
		const layout = {
			ast: s.ast,
			from: s.from,
			to: s.to,
			arrow: s.arrow,
			y: lineY,
			startX: g.startx,
			stopX: g.stopx,
			...label.lines.length > 0 ? { label: this.messageLabel(s, g, starty, lineY, badge?.x) } : {},
			...self ? { self: this.selfLoop(g, lineY) } : {},
			...badge ? { number: badge } : {},
			...s.central ? { central: s.central } : {}
		};
		this.messages.push(layout);
		if (layout.label) {
			const l = layout.label;
			this.b.insert(l.x, l.y, l.x + l.width, l.y + l.height);
		}
		if (s.activation === "activate") this.activate(s.to, void 0, s.ast);
		else if (s.activation === "deactivate") this.deactivate(s.from);
		if (s.central === "to" || s.central === "both") this.activate(s.to, void 0, s.ast);
		if (s.central === "from" || s.central === "both") this.activate(s.from, void 0, s.ast);
	}
	selfLoop(g, lineY) {
		const { m } = this.env;
		if (this.env.rightAngles) return {
			right: g.startx + Math.max(m.half(m.width), m.half(g.label.width)),
			bottom: lineY + m.selfLoopSquareDrop
		};
		return {
			right: g.startx + m.selfLoopReach,
			bottom: lineY + m.selfLoopDrop
		};
	}
	/** The sequence number sits on the sender's lifeline, or the receiver's for a reverse arrow (D924). */
	numberX(s, g) {
		const id = s.from !== s.to && REVERSE_ARROWS.has(s.arrow) ? s.to : s.from;
		const c = this.env.columns.get(id);
		return c ? centerOf(this.env, c) : g.fromBounds + this.env.m.lifelineHalf;
	}
	/** A statement naming a participant the model does not declare is left out, with a warning. */
	unknown(ast, ids) {
		const missing = ids.filter((id) => !this.env.columns.has(id));
		this.env.warn({
			code: "SEQUENCE_UNKNOWN_PARTICIPANT",
			message: `Left out a statement that names an undeclared participant: ${missing.join(", ")}`,
			astIds: [ast]
		});
	}
	note(s) {
		const g = this.geometry.notes.get(s);
		if (!g) {
			this.unknown(s.ast, s.participants);
			return;
		}
		const { b, env } = this;
		const { m } = env;
		b.bump(m.boxMargin.y);
		const y = b.y;
		const height = g.label.height + 2 * m.noteMargin.y;
		const span = [g.startx, g.startx + g.width];
		const at = alignX(env, env.seq.noteAlign, span, g.label.width, m.noteMargin.x);
		const { x, width } = this.noteClearOfBorders(g.startx, g.width, at, g.label.width);
		b.bump(height);
		b.insert(g.startx, y, g.startx + width, y + height);
		this.notes.push({
			ast: s.ast,
			placement: s.placement,
			participants: s.participants,
			x: g.startx,
			y,
			width,
			height,
			label: placed(g.label, x, y + m.half(height - g.label.height))
		});
	}
	/**
	* In cells a box side inside a note is drawn through it, so the note's text keeps a cell
	* clear of it: the label moves within the note to the nearest place clear of every such
	* side, and when there is none the note grows right to hold it past the last one.
	*/
	noteClearOfBorders(left, width, x, w) {
		const right = left + width - 1;
		const inside = this.borders.filter((c) => c > left && c < right);
		if (inside.length === 0) return {
			x,
			width
		};
		const pad = this.env.m.noteMargin.x;
		const clear = (at) => inside.every((c) => c < at - 1 || c > at + w);
		for (let d = 0; d <= width; d++) for (const at of [x - d, x + d]) if (at >= left + pad && at + w <= right - pad + 1 && clear(at)) return {
			x: at,
			width
		};
		const at = Math.max(...inside) + 2;
		return {
			x: at,
			width: Math.max(width, at + w + pad - left)
		};
	}
	/** Closes a frame: it reaches past its last row and holds its tab. */
	closeFrame(frame, minWidth, minBottom) {
		const { b } = this;
		b.close();
		const empty = frame.startx === void 0 || frame.stopx === void 0;
		const [sx, stopx] = empty ? columnSpan(this.env) : [frame.startx, frame.stopx];
		const ex = Math.max(stopx, sx + minWidth);
		const sy = frame.starty;
		const ey = Math.max(frame.stopy ?? b.y, b.y, minBottom);
		if (empty || ex !== frame.stopx || ey !== frame.stopy) b.insert(sx, sy, ex, ey);
		b.bump(ey - b.y);
		return {
			x: sx,
			y: sy,
			width: ex - sx,
			height: ey - sy
		};
	}
	/** v12 wraps a fragment's titles, in brackets, to the fragment's reach. */
	titleOf(label, s) {
		const reach = this.geometry.reach.get(s);
		if (label === "" || !reach) return void 0;
		const { m } = this.env;
		const max = m.cells ? 1e400 : Math.max(reach.width - 2 * m.wrapPadding, m.labelBoxWidth);
		if (this.env.measure(label, this.env.fonts.message, 1e400).lines.every((line) => line.every((run) => run.text.trim() === ""))) return void 0;
		return this.env.measure(label, this.env.fonts.message, max, false, (text) => `[${text}]`);
	}
	fragment(s) {
		const { b, env } = this;
		const { m } = env;
		const depth = b.frames.length;
		const titleRoom = (t) => t ? Math.max(t.height, m.labelBoxHeight) : 0;
		b.bump(m.boxMargin.y);
		const frame = b.open();
		const title = this.titleOf(s.sections[0]?.label ?? "", s);
		b.bump(m.boxMargin.y + m.boxTextMargin.y + titleRoom(title));
		const index = this.fragments.length;
		this.fragments.length++;
		const sections = [];
		s.sections.forEach((section, i) => {
			if (i > 0) {
				b.bump(m.boxMargin.y + m.boxTextMargin.y);
				const text = this.titleOf(section.label, s);
				sections.push({
					...section.ast !== void 0 ? { ast: section.ast } : {},
					y: b.y,
					text
				});
				b.bump(m.boxMargin.y + titleRoom(text));
			}
			this.statements(section.statements);
		});
		const kind = env.measure(TAB[s.fragment], env.fonts.message, 1e400);
		const tab = {
			width: Math.max(m.labelBoxWidth, kind.width + 2 * m.boxTextMargin.x),
			height: Math.max(m.labelBoxHeight, kind.height) + m.labelBoxExtra
		};
		const slack = m.frameLabelSlack;
		const beside = m.cells ? m.labelBoxWidth : tab.width;
		const labels = sections.map((sec) => sec.text ? sec.text.width + slack : 0);
		const minWidth = Math.max(tab.width, title ? title.width + beside + slack : 0, ...labels);
		const textY = (y) => y + m.boxMargin.y + m.boxTextMargin.y;
		const bottom = Math.max(frame.starty + tab.height, title ? textY(frame.starty) + title.height : 0, ...sections.map((sec) => sec.text ? textY(sec.y) + sec.text.height : 0));
		const r = this.closeFrame(frame, minWidth, bottom);
		const placedLabels = this.placeFrameLabels(r, beside, title, sections, textY);
		this.fragments[index] = {
			ast: s.ast,
			kind: s.fragment,
			depth,
			...placedLabels.frame,
			tab: {
				x: placedLabels.frame.x,
				y: placedLabels.frame.y,
				...tab,
				text: kind
			},
			...placedLabels.title ? { title: placedLabels.title } : {},
			sections: placedLabels.sections
		};
	}
	/**
	* Places a frame's title and section labels, moving them clear of box borders in cells and
	* growing the frame (and any frame around it) to hold a label that had to leave it (#1427).
	*/
	placeFrameLabels(r, beside, title, sections, textY) {
		const { m } = this.env;
		const placedTitle = title ? this.placeFrameText(r, title, r.x + m.half(beside) + m.half(r.width) - m.half(title.width), r.y, textY) : void 0;
		const placedSections = sections.map((sec) => this.placeSectionLabel(r, sec, textY));
		return {
			frame: this.growFrameForLabels(r, [placedTitle, ...placedSections.map((sec) => sec.label)]),
			...placedTitle ? { title: placedTitle } : {},
			sections: placedSections
		};
	}
	placeFrameText(r, label, idealX, y, textY) {
		return placed(label, this.inFrame(r, idealX, label.width), this.frameLabelY(label, y, textY));
	}
	placeSectionLabel(r, sec, textY) {
		const { m } = this.env;
		const label = sec.text ? this.placeFrameText(r, sec.text, r.x + m.half(r.width - sec.text.width), sec.y, textY) : void 0;
		return {
			...sec.ast !== void 0 ? { ast: sec.ast } : {},
			y: sec.y,
			...label ? { label } : {}
		};
	}
	/** Grows `r` (and enclosing frames) horizontally to contain any label moved outside in cells (#1427). */
	growFrameForLabels(r, labels) {
		if (!this.env.m.cells || this.borders.length === 0) return r;
		let sx = r.x;
		let ex = r.x + r.width;
		for (const l of labels) {
			if (!l) continue;
			if (l.x < r.x + 1) sx = Math.min(sx, l.x - 2);
			if (l.x + l.width > r.x + r.width) ex = Math.max(ex, l.x + l.width + 1);
		}
		if (sx === r.x && ex === r.x + r.width) return r;
		this.b.insert(sx, r.y, ex, r.y + r.height);
		return {
			...r,
			x: sx,
			width: ex - sx
		};
	}
	/**
	* The top of a frame title or section label hung from the line at `y` (#1238, D723). v12 drew
	* the first baseline `boxMargin + boxTextMargin` and half a `boxTextMargin` below that line
	* (17.5 px at the defaults; the glyph box centred 12.5 px below it in Chromium), whatever the
	* font. The label never rises above its line, and never sinks below `textY`, which the frame
	* is sized to hold. Cells keep the label at `textY`.
	*/
	frameLabelY(label, y, textY) {
		const { m } = this.env;
		const top = textY(y);
		if (m.cells) return top;
		const first = label.baselines?.[0] ?? label.baseline;
		return Math.min(top, Math.max(y, top + m.half(m.boxTextMargin.y) - first));
	}
	/** A frame label's x, moved clear of the box borders inside the frame (cells only). */
	inFrame(r, x, w) {
		return clearOf(this.borders, x, w, [r.x + 1, r.x + r.width]);
	}
	rect(s) {
		const { b } = this;
		const { m } = this.env;
		const depth = b.frames.length;
		b.bump(m.boxMargin.y);
		const frame = b.open();
		b.bump(m.boxMargin.y);
		const index = this.rects.length;
		this.rects.length++;
		this.statements(s.statements);
		const r = this.closeFrame(frame, 0, frame.starty);
		this.rects[index] = {
			ast: s.ast,
			color: s.color,
			depth,
			...r
		};
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/layout/layout.js
/** Lays out a sequence diagram in the context's units. */
function layoutSequence(model, ctx) {
	let first = layoutOnce(model, ctx);
	if (first.units !== "cell") return first;
	const gaps = /* @__PURE__ */ new Map();
	for (let round = 0; round < LABEL_ROUNDS; round++) {
		const more = labelRoom(first);
		if (more.size === 0) break;
		for (const [id, d] of more) gaps.set(id, (gaps.get(id) ?? 0) + d);
		first = layoutOnce(model, ctx, void 0, gaps);
	}
	if (first.boxes.length === 0) return first;
	const grow = boxGrowth(model, first);
	return grow.size === 0 ? first : layoutOnce(model, ctx, grow, gaps);
}
/** How many times the label room is checked and the columns placed again (cells only). */
const LABEL_ROUNDS = 2;
/** Maps each boxed participant to its box and collects every vertical box border column. */
function boxBorders(boxes) {
	const byParticipant = /* @__PURE__ */ new Map();
	const columns = [];
	for (const box of boxes) {
		columns.push(box.x, box.x + box.width - 1);
		for (const id of box.participants) byParticipant.set(id, box);
	}
	return {
		byParticipant,
		columns
	};
}
/**
* The number of border-free cells strictly between `lo` and `hi` in the gap widened by
* `before`'s margin, accounting for box borders inside `(lo, hi)` (#1427).
*/
function clearGapCells(lo, hi, before, right, at, boxes) {
	const between = boxes.columns.filter((c) => c > lo && c < hi);
	if (between.length === 0) return hi - lo - 1;
	const xBefore = at.get(before) ?? lo;
	const boxBefore = boxes.byParticipant.get(before);
	const boxRight = boxes.byParticipant.get(right);
	const gapLo = boxBefore && boxBefore !== boxRight ? boxBefore.x + boxBefore.width - 1 : Math.max(lo, ...between.filter((c) => c < xBefore));
	return (boxRight && boxRight !== boxBefore ? boxRight.x : hi) - gapLo - 1;
}
/**
* The cells to add after a column so that each message label between two participants fits
* between their lifelines (and clear of any box borders between them, #1427) with a space on
* each side: the gap just left of the message's right-hand end takes the shortfall (cells only).
*/
function labelRoom(layout) {
	const out = /* @__PURE__ */ new Map();
	const order = layout.participants.map((p) => p.id);
	const at = new Map(layout.participants.map((p) => [p.id, p.lifeline.x]));
	const boxes = boxBorders(layout.boxes);
	for (const msg of layout.messages) {
		if (!msg.label || msg.from === msg.to) continue;
		const a = at.get(msg.from);
		const b = at.get(msg.to);
		if (a === void 0 || b === void 0) continue;
		const [lo, hi, right] = a < b ? [
			a,
			b,
			msg.to
		] : [
			b,
			a,
			msg.from
		];
		if (msg.label.x > lo && msg.label.x + msg.label.width - 1 < hi) continue;
		const before = order[order.indexOf(right) - 1];
		if (before === void 0) continue;
		const short = msg.label.width + 4 - clearGapCells(lo, hi, before, right, at, boxes);
		if (short > 0) out.set(before, Math.max(out.get(before) ?? 0, short));
	}
	return out;
}
/** How far each box's members' self messages and notes reach past its sides, and a space. */
function boxGrowth(model, layout) {
	const out = /* @__PURE__ */ new Map();
	for (const box of layout.boxes) {
		const members = new Set(box.participants);
		const right = box.x + box.width - 1;
		let lo = box.x;
		let hi = right;
		for (const msg of layout.messages) {
			if (!msg.self || !members.has(msg.from)) continue;
			const label = msg.label ? msg.label.x + msg.label.width - 1 : 0;
			hi = Math.max(hi, msg.self.right + 2, label + 2);
		}
		for (const n of layout.notes) {
			if (!n.participants.every((id) => members.has(id))) continue;
			lo = Math.min(lo, n.x - 2);
			hi = Math.max(hi, n.x + n.width + 1);
		}
		const owner = model.boxes.find((b) => b.ast === box.ast);
		if (owner && (lo < box.x || hi > right)) out.set(owner, {
			left: box.x - lo,
			right: hi - right
		});
	}
	return out;
}
function layoutOnce(model, ctx, grow, gaps) {
	const base = envOf(ctx, model);
	const env = {
		...base,
		columns: measureColumns(model, base)
	};
	const { m } = env;
	actorMargins(model, env);
	for (const [id, d] of gaps ?? []) {
		const c = env.columns.get(id);
		if (c) c.margin += d;
	}
	const sizes = boxSizes(model, env);
	const b = new Bounds({
		x: m.boxMargin.x + m.frameMarginX,
		y: m.boxMargin.y
	});
	const shown = shownBoxes(model, env);
	if (shown.length > 0) {
		b.bump(m.boxMargin.y);
		if (shown.some((box) => box.label !== "")) b.bump(sizes.labelHeight);
	}
	const boxes = placeColumns(model, env, sizes, b, grow);
	const rowHeight = [...env.columns.values()][0]?.height ?? m.height;
	const inRow = [...env.columns.values()].filter((c) => c.visible && c.p.createdBy === void 0);
	b.bump(Math.max(rowHeight, ...inRow.map((c) => labels(env, c).labelY + m.half(c.label.height))));
	const pad = 2 * m.boxMargin.x;
	const borders = m.cells ? boxes.flatMap((g) => [g.x - pad, g.x + g.width + pad - 1]) : [];
	const rows = new Rows(env, geometryOf(model.statements, env, borders), b, borders);
	rows.statements(model.statements);
	const footer = Math.max(b.y + 2 * m.boxMargin.y, ...rows.activations.map((a) => a.y + a.height));
	if (env.mirror) {
		b.bump(footer - b.y);
		b.bump(rowHeight + m.boxMargin.y);
	}
	const participants = participantLayouts(env, footer);
	const boxLayouts = boxLayoutsOf(env, boxes, sizes, b);
	if (shown.length > 0) b.bump(m.boxMargin.y);
	const layout = {
		units: ctx.units.id,
		participants,
		boxes: boxLayouts,
		messages: rows.messages,
		activations: rows.activations,
		notes: rows.notes,
		fragments: rows.fragments,
		rects: rows.rects
	};
	const title = titleOf(env, model.title, b);
	const withTitle = title ? {
		...layout,
		title: title.label
	} : layout;
	return {
		...withTitle,
		bounds: enclose(viewBox(env, b, title?.band ?? 0), withTitle)
	};
}
function participantLayouts(env, footer) {
	const { m } = env;
	const out = [];
	for (const c of env.columns.values()) {
		if (!c.visible) continue;
		const destroyed = c.stopy !== void 0;
		const stopy = c.stopy ?? footer;
		let y2 = footer;
		if (env.mirror) y2 = stopy;
		else if (destroyed) y2 = stopy + m.half(c.height);
		out.push({
			id: c.p.id,
			ast: c.p.ast,
			kind: c.p.kind,
			label: c.label,
			x: c.x,
			width: c.width,
			height: c.height,
			...labels(env, c),
			top: c.top,
			...env.mirror ? { bottom: stopy } : {},
			lifeline: {
				x: centerOf(env, c),
				y1: c.top + lifelineOffset(env, c),
				y2
			},
			created: c.p.createdBy !== void 0,
			destroyed
		});
	}
	return out;
}
/**
* Kinds v12's band model stands on the glyph band; the rest fill the row as boxes. The one
* list: the renderer draws on the band of whichever participant has one.
*/
const GLYPHS = /* @__PURE__ */ new Set([
	"actor",
	"boundary",
	"control",
	"entity",
	"database"
]);
/**
* From the top of a participant's box to the centre of its label (v12 `svgDraw.js` rows), and
* the glyph band under the band model (v12 `actorBands.ts` `headerBands`, `footerBands`).
*/
function labels(env, c) {
	const { m } = env;
	const neo = m.glyphBand > 0;
	if (c.p.kind === "collections") {
		const inset = neo ? m.stackOffset : 0;
		return {
			labelY: m.stackOffset + m.half(c.height - inset),
			...neo ? { stackInset: inset } : {}
		};
	}
	if (!neo) {
		const row = c.p.kind === "actor" && m.figureLabelHeight > 0 ? m.figureLabelHeight : c.height;
		return { labelY: (m.symbolLabelTop[c.p.kind] ?? 0) + m.half(row) };
	}
	if (!GLYPHS.has(c.p.kind)) return { labelY: m.half(c.height) };
	const text = c.label.height;
	const band = {
		height: m.glyphBand,
		top: c.height - m.labelLifelineGap - text - m.glyphLabelGap,
		bottom: m.labelLifelineGap + m.glyphBand
	};
	return {
		labelY: c.height - m.labelLifelineGap - m.half(text),
		bottomLabelY: band.bottom + m.glyphLabelGap + m.half(text),
		band
	};
}
/** v12 draws a box from its first member's margin to its last, down to the last row. */
function boxLayoutsOf(env, boxes, sizes, b) {
	const { m } = env;
	return boxes.map(({ box, x, width }) => {
		const height = b.y;
		b.insert(x, 0, x + width, height);
		const pad = 2 * m.boxMargin.x;
		const y = -m.half(m.boxMargin.y);
		const text = sizes.labels.get(box);
		const labelY = m.boxTextMargin.y + m.half(sizes.labelHeight);
		return {
			ast: box.ast,
			...box.color !== void 0 ? { color: box.color } : {},
			participants: box.participants,
			x: x - pad,
			y,
			width: width + 2 * pad,
			height: height + m.boxMargin.y - y,
			...text && text.lines.length > 0 ? { label: placed(text, x + m.half(width - text.width), labelY - m.half(text.height)) } : {}
		};
	});
}
/** The diagram title, centred in a band above the drawing. */
function titleOf(env, title, b) {
	if (title === void 0 || title === "") return void 0;
	const { m } = env;
	const text = env.measure(title, env.fonts.title, 1e400);
	const sx = b.data.startx ?? 0;
	const ex = b.data.stopx ?? 0;
	const top = (b.data.starty ?? 0) - m.diagramMarginY - m.titleBand;
	return {
		label: placed(text, sx + m.half(ex - sx - text.width), top + m.half(m.titleBand - text.height)),
		band: m.titleBand
	};
}
/** v12's viewBox. */
function viewBox(env, b, band) {
	const { m } = env;
	const sx = b.data.startx ?? 0;
	const ex = b.data.stopx ?? 0;
	const sy = b.data.starty ?? 0;
	let height = (b.data.stopy ?? 0) - sy + 2 * m.diagramMarginY + band;
	if (env.mirror) height += m.bottomMarginAdj - m.boxMargin.y;
	if (env.order.length > 0) height += m.footerPadding;
	return {
		x: sx - m.diagramMarginX,
		y: sy - m.diagramMarginY - band,
		width: ex - sx + 2 * m.diagramMarginX,
		height
	};
}
/** `box` grown to hold every rectangle of the layout. */
function enclose(box, l) {
	let x1 = box.x;
	let y1 = box.y;
	let x2 = box.x + box.width;
	let y2 = box.y + box.height;
	const add = (r) => {
		if (!r) return;
		x1 = Math.min(x1, r.x);
		y1 = Math.min(y1, r.y);
		x2 = Math.max(x2, r.x + r.width);
		y2 = Math.max(y2, r.y + r.height);
	};
	for (const p of l.participants) {
		add({
			x: p.x,
			y: p.top,
			width: p.width,
			height: p.lifeline.y1 - p.top
		});
		const label = (top, at = p.labelY) => ({
			x: p.x,
			y: top + at - p.label.height / 2,
			width: p.width,
			height: p.label.height
		});
		add(label(p.top));
		if (p.bottom !== void 0) {
			add({
				x: p.x,
				y: p.bottom,
				width: p.width,
				height: p.height
			});
			add(label(p.bottom, p.bottomLabelY));
		}
		add({
			x: p.lifeline.x,
			y: p.lifeline.y1,
			width: 0,
			height: p.lifeline.y2 - p.lifeline.y1
		});
	}
	for (const msg of l.messages) {
		add(msg.label);
		const lo = Math.min(msg.startX, msg.stopX);
		const hi = Math.max(msg.startX, msg.stopX, msg.self?.right ?? msg.stopX);
		add({
			x: lo,
			y: msg.y,
			width: hi - lo,
			height: (msg.self?.bottom ?? msg.y) - msg.y
		});
	}
	for (const r of [
		...l.boxes,
		...l.notes,
		...l.fragments,
		...l.rects,
		...l.activations
	]) add(r);
	for (const f of l.fragments) add(f.title);
	add(l.title);
	return {
		x: x1,
		y: y1,
		width: x2 - x1,
		height: y2 - y1
	};
}
export { ARROW_HEADS, PARTICIPANT_KINDS, REVERSE_ARROWS, fontsOf, layoutSequence, sequenceMetrics, walk };
