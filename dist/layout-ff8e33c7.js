import { decodeEntities } from "./entities-03bb0fcb.js";
import { layoutLabel, readLabel } from "./markdown-warning-040546e1.js";
import { tagsOnly } from "./tags-only-d8b2ef21.js";
import { checkCssColor } from "./style-6f851805.js";
import { checkStyle } from "./declarations-5fc7eec9.js";
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/generated/config-defaults.js
/** Defaults of the `railroad` config section. */
const railroadConfigDefaults = {
	"useMaxWidth": true,
	"compactMode": false,
	"padding": 10,
	"verticalSeparation": 8,
	"horizontalSeparation": 10,
	"arcRadius": 10,
	"strokeWidth": 2,
	"showMarkers": true,
	"markerRadius": 5
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/config.js
/**
* The lengths a value the layout cannot use falls back to: the section's generated defaults
* (`packages/core/schema/config.schema.yaml`, `gen:config`, v12's `DEFAULT_RAILROAD_CONFIG`), the
* one source, which the plugin also hands core as its `configDefaults`.
*/
const LENGTH_KEYS = [
	"padding",
	"verticalSeparation",
	"horizontalSeparation",
	"arcRadius",
	"markerRadius",
	"strokeWidth"
];
const RAILROAD_LAYOUT_DEFAULTS = Object.freeze(Object.fromEntries(LENGTH_KEYS.map((key) => [key, railroadConfigDefaults[key]])));
/** Lengths and sizes at or above this are not drawn: the cap every ported type has. */
const MAX_LENGTH = 1e4;
/**
* A length or font size as v12 read it (a number, or a string through `parseFloat`), finite,
* from 0 up to `MAX_LENGTH`; else undefined.
*/
function configLength(value) {
	let n = NaN;
	if (typeof value === "number") n = value;
	else if (typeof value === "string") n = Number.parseFloat(value);
	return Number.isFinite(n) && n >= 0 && n < MAX_LENGTH ? n : void 0;
}
/** The layout's lengths from the resolved `railroad` section; unusable ones are the defaults. */
function railroadLayoutConfig(section) {
	const given = section ?? {};
	const out = {};
	for (const key of LENGTH_KEYS) out[key] = configLength(given[key]) ?? RAILROAD_LAYOUT_DEFAULTS[key];
	return Object.freeze(out);
}
/** A `font-family` value that passes core's style check, as the writer takes it. */
function checkFontFamily(value) {
	if (typeof value !== "string" || value.trim() === "") return void 0;
	return checkStyle([`font-family:${value.trim()}`]).text["font-family"];
}
/**
* `fontFamily` and `fontSize` from the resolved `railroad` section, where usable: a family that
* passes core's style check (the renderer writes it), a size read as a length (v12's
* `sanitizeNumberValue` for the config's size, capped; only the theme's size had to be above 0).
*/
function railroadFontOverride(section) {
	const given = section ?? {};
	const family = checkFontFamily(given.fontFamily);
	const size = configLength(given.fontSize);
	return {
		...family === void 0 ? {} : { family },
		...size === void 0 ? {} : { size }
	};
}
/**
* The `railroad` colour keys the renderer draws and the theme variable each one beats (D515,
* D516): v12's style keys, as `themeVariables.railroad.*` names them too. v12's three `comment*`
* keys style nothing that is drawn. Written out, not derived from the vocabulary: the shared
* theme scan finds which variables a package reads by their names in its sources
* (`tools/gen-config`). `theme/table.spec.ts` checks this table against the vocabulary's `nested` keys.
*/
const RAILROAD_COLOUR_KEYS = {
	terminalFill: "railroadTerminalFill",
	terminalStroke: "railroadTerminalStroke",
	terminalTextColor: "railroadTerminalTextColor",
	nonTerminalFill: "railroadNonTerminalFill",
	nonTerminalStroke: "railroadNonTerminalStroke",
	nonTerminalTextColor: "railroadNonTerminalTextColor",
	lineColor: "railroadLineColor",
	markerFill: "railroadMarkerFill",
	specialFill: "railroadSpecialFill",
	specialStroke: "railroadSpecialStroke",
	ruleNameColor: "railroadRuleNameColor"
};
/** A `railroad` length, colour or font the renderer cannot use (D515). */
const RAILROAD_CONFIG_INVALID = "RAILROAD_CONFIG_INVALID";
const shown = (v) => typeof v === "string" ? JSON.stringify(v) : String(v);
/** The resolved `railroad` config section of a render. */
function railroadSection(ctx) {
	return ctx.config.railroad ?? {};
}
/** Checks the `railroad` section once: what the layout and the renderer read from it. */
function railroadConfig(section) {
	const given = section ?? {};
	const dropped = [];
	for (const key of LENGTH_KEYS) if (given[key] !== void 0 && configLength(given[key]) === void 0) dropped.push(`railroad.${key} ${shown(given[key])} (the default ${RAILROAD_LAYOUT_DEFAULTS[key]})`);
	const colours = {};
	for (const key of Object.keys(RAILROAD_COLOUR_KEYS)) {
		const value = given[key];
		if (value === void 0) continue;
		const colour = typeof value === "string" ? checkCssColor(value.trim()) : void 0;
		if (colour) colours[key] = colour;
		else dropped.push(`railroad.${key} ${shown(value)} (the theme's)`);
	}
	const font = railroadFontOverride(given);
	if (given.fontFamily !== void 0 && font.family === void 0) dropped.push(`railroad.fontFamily ${shown(given.fontFamily)} (the theme's)`);
	if (given.fontSize !== void 0 && font.size === void 0) dropped.push(`railroad.fontSize ${shown(given.fontSize)} (the theme's)`);
	return {
		lengths: railroadLayoutConfig(given),
		font,
		colours,
		useMaxWidth: given.useMaxWidth !== false,
		dropped
	};
}
/**
* One `RAILROAD_CONFIG_INVALID` naming every length, colour or font key of the section that is
* set but unusable (D515), or none: a length is drawn with its default, a colour or font with the
* theme's, where v12 fell back silently (and drew a length of 10000 or more).
*/
function railroadConfigWarning(config) {
	if (config.dropped.length === 0) return void 0;
	return {
		code: RAILROAD_CONFIG_INVALID,
		message: `Not usable, so drawn with what each names instead: ${config.dropped.join(", ")}`,
		path: config.dropped[0].split(" ")[0]
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/layout/geometry.js
/** Builds a {@link TrackPath} as v12's `PathBuilder` did (`railroadRenderer.ts:17-56`). */
var Track = class Track {
	start;
	segments = [];
	constructor(start) {
		this.start = start;
	}
	static from(x, y) {
		return new Track({
			x,
			y
		});
	}
	lineTo(x, y) {
		this.segments.push({
			kind: "line",
			x,
			y
		});
		return this;
	}
	arcTo(radius, sweep, x, y) {
		this.segments.push({
			kind: "arc",
			radius,
			sweep,
			x,
			y
		});
		return this;
	}
	done() {
		return {
			start: this.start,
			segments: this.segments
		};
	}
};
/** Every point a path passes through: its start and each segment's end. */
function pathPoints(path) {
	return [path.start, ...path.segments];
}
/** The union of rectangles; empty until one is added. */
var Box = class {
	x0 = 1e400;
	y0 = 1e400;
	x1 = -1e400;
	y1 = -1e400;
	add(r) {
		this.x0 = Math.min(this.x0, r.x);
		this.y0 = Math.min(this.y0, r.y);
		this.x1 = Math.max(this.x1, r.x + r.width);
		this.y1 = Math.max(this.y1, r.y + r.height);
		return this;
	}
	get empty() {
		return this.x0 > this.x1;
	}
	rect() {
		return {
			x: this.x0,
			y: this.y0,
			width: this.x1 - this.x0,
			height: this.y1 - this.y0
		};
	}
};
/** `r` moved by (`dx`, `dy`) and grown by `grow` on every side. */
function shifted(r, dx, dy, grow = 0) {
	return {
		x: r.x + dx - grow,
		y: r.y + dy - grow,
		width: r.width + 2 * grow,
		height: r.height + 2 * grow
	};
}
/**
* The box around a path: every corner is a quarter circle between its end points, so it lies in
* the box of the points.
*/
function pathBox(path) {
	const box = new Box();
	for (const p of pathPoints(path)) box.add({
		x: p.x,
		y: p.y,
		width: 0,
		height: 0
	});
	return box.rect();
}
/** Each expression of a rule, with its offset in diagram coordinates, parents first. */
function visitExpressions(rule, fn) {
	const stack = [[
		rule.definition,
		rule.origin.x + rule.definition.x,
		rule.origin.y + rule.definition.y
	]];
	for (let next = stack.pop(); next; next = stack.pop()) {
		const [e, dx, dy] = next;
		fn(e, dx, dy);
		for (let i = e.children.length - 1; i >= 0; i--) {
			const c = e.children[i];
			stack.push([
				c,
				dx + c.x,
				dy + c.y
			]);
		}
	}
}
/** Each drawn part of a rule, in diagram coordinates. */
function visitRule(rule, fn) {
	const { x: ox, y: oy } = rule.origin;
	fn({
		part: "label",
		rect: shifted(rule.label.box, ox, oy),
		stroked: false
	});
	for (const m of [rule.start, rule.end]) fn({
		part: "marker",
		rect: shifted({
			x: m.cx - m.r,
			y: m.cy - m.r,
			width: 2 * m.r,
			height: 2 * m.r
		}, ox, oy),
		stroked: false
	});
	for (const p of [rule.leadIn, rule.leadOut]) fn({
		part: "path",
		rect: shifted(pathBox(p), ox, oy),
		stroked: true
	});
	visitExpressions(rule, (e, dx, dy) => {
		for (const p of e.paths) fn({
			part: "path",
			rect: shifted(pathBox(p), dx, dy),
			stroked: true
		});
		if (e.box) fn({
			part: "box",
			rect: shifted(e.box, dx, dy),
			stroked: true
		});
		if (e.text) fn({
			part: "text",
			rect: shifted(e.text.box, dx, dy),
			stroked: false
		});
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/layout/text.js
/** Tabs and line breaks, which the SVG draws as spaces where it keeps spaces (`xml:space`). */
const XML_BREAKS = /[\t\n\r]/g;
/** One of `XML_BREAKS`, for a test (a global pattern's `test` keeps its place between calls). */
const XML_BREAK = /[\t\n\r]/;
/**
* A terminal's text as the SVG draws it with its spaces kept (`xml:space="preserve"`, #774):
* every space, and a space for each tab and line break. It is what the box is measured for.
*/
const drawnText = (text) => text.replace(XML_BREAKS, " ");
/**
* Whether a terminal's text draws nothing: empty, or only spaces, tabs and line breaks (#774).
* v12 measured such a text as an empty bbox, so its box is the padding alone: a circle
* `2 × padding` across.
*/
const isBlankText = (text) => /^[ \t\n\r]*$/.test(text);
/**
* Whether the SVG must keep `text`'s spaces (`xml:space="preserve"`) to draw it as measured: a
* space at either end, two in a row, or a tab or line break. A blank text draws nothing either
* way, as it is measured, and any other text draws the same either way.
*/
const keepsSpaces = (text) => !isBlankText(text) && (text.startsWith(" ") || text.endsWith(" ") || text.includes("  ") || XML_BREAK.test(text));
/** `text` on one line: each tab and line break a space, as the SVG draws a special's text. */
const oneLine = (text) => text.replace(XML_BREAKS, " ");
/**
* Whether a laid-out label draws formatting (D710): more than one line, or a run with a style
* (bold, italic, underline, strike, sub- or superscript) or attributes of its own.
*/
const isFormatted = (label) => label.lines.length !== 1 || label.lines[0].some((r) => r.style !== 0 || r.attrs !== void 0);
/** A laid-out label's text with its markup gone, its lines joined by a space (the text output). */
const plainText = (label) => label.lines.map((runs) => runs.map((r) => r.text).join("")).join(" ");
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/layout/metrics.js
const RAILROAD_METRICS = {
	terminalCornerRadius: 10,
	specialDash: [5, 3],
	nameGap: 20,
	definitionGap: 20,
	endGap: 10,
	minBaseline: 20,
	minRuleHeight: 40,
	emptyWidth: 200,
	emptyHeight: 100
};
/**
* The text output's fixed lengths in cells (#617, D518), in place of `RAILROAD_METRICS` when the
* text entry lays out in cells (`cells.ts`). A point is a cell's centre, so a box `w` wide covers
* `w + 1` columns, its borders included; a corner of track is one cell. The name, a blank cell
* and the start marker; one cell of track to the definition and from it to the end marker. No
* rule is taller than its definition needs, and an empty diagram is empty.
*/
const RAILROAD_CELL_METRICS = {
	terminalCornerRadius: 1,
	specialDash: [1, 1],
	nameGap: 1,
	definitionGap: 2,
	endGap: 2,
	minBaseline: 0,
	minRuleHeight: 0,
	emptyWidth: 0,
	emptyHeight: 0
};
/**
* The text output's lengths in cells (#617), by `ascii.padding` (D77): a box is its text, a blank
* cell each side (`CELL_TEXT_ROOM` and the padding) and its borders, three rows high (`roomy`:
* two blank cells each side and a blank row above and below); one cell of track between the
* elements of a sequence; branches a row apart and a blank row between rules; corners of one
* cell. The `railroad` section's px lengths are not read (the text entry warns when set).
*/
const RAILROAD_CELL_LENGTHS = {
	compact: {
		padding: 1,
		verticalSeparation: 1,
		horizontalSeparation: 2,
		arcRadius: 1,
		markerRadius: 0,
		strokeWidth: 0
	},
	roomy: {
		padding: 2,
		verticalSeparation: 1,
		horizontalSeparation: 2,
		arcRadius: 1,
		markerRadius: 0,
		strokeWidth: 0
	}
};
/** A text is one row in cells: its height is 0 between the cell centres. */
const CELL_TEXT_METRICS = {
	ascent: 0,
	descent: 0,
	lineHeight: 0
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/layout/layout.js
/**
* Lays out a railroad diagram in px, or in cells with `cells` (the text entry's): the same
* algorithm on the cell tables, the `railroad` lengths unread.
*/
function layoutRailroad(model, ctx, cells) {
	const checked = railroadConfig(railroadSection(ctx));
	const invalid = cells || ctx.units?.id === "cell" ? void 0 : railroadConfigWarning(checked);
	if (invalid) ctx.warn?.(invalid);
	const config = cells ? {
		...checked,
		lengths: cells.lengths
	} : checked;
	const options = config.lengths;
	const m = cells?.metrics ?? RAILROAD_METRICS;
	const measurer = cells?.measurer ?? ctx.measurer;
	const units = cells ? "cell" : "px";
	const font = config.font;
	const text = {
		family: font.family ?? ctx.theme.value("fontFamily"),
		size: font.size ?? ctx.theme.number("fontSize"),
		weight: 400
	};
	const ruleName = {
		...text,
		weight: 700
	};
	const fonts = {
		text,
		ruleName
	};
	if (model.rules.length === 0) {
		const canvas = {
			x: 0,
			y: 0,
			width: m.emptyWidth,
			height: m.emptyHeight
		};
		return {
			...canvas,
			units,
			metrics: m,
			config,
			fonts,
			rules: [],
			bounds: canvas
		};
	}
	const place = new Placer(options, m, measurer, text, ruleName, {
		...cells ?? { guard: pxGuard },
		...ctx.inline ? { inline: ctx.inline } : {},
		labels: {
			config: ctx.config,
			warn: ctx.warn ?? ignore,
			inline: ctx.inline
		}
	});
	const rules = [];
	let y = options.padding;
	let widest = 0;
	for (const rule of model.rules) {
		const r = place.rule(rule, y);
		rules.push(r);
		y += r.height + options.verticalSeparation;
		widest = Math.max(widest, r.width);
	}
	const width = widest + 2 * options.padding;
	const height = y + options.padding;
	const box = new Box().add({
		x: 0,
		y: 0,
		width,
		height
	});
	const half = options.strokeWidth / 2;
	for (const r of rules) visitRule(r, (d) => void box.add(d.stroked ? shifted(d.rect, 0, 0, half) : d.rect));
	return {
		width,
		height,
		units,
		metrics: m,
		config,
		fonts,
		rules,
		bounds: box.rect()
	};
}
/** A warning nobody takes: a layout called without `warn`. */
const ignore = () => void 0;
/** Places `e` at (`x`, `y`) in its parent. */
const at = (e, x, y) => ({
	...e,
	x,
	y
});
const height = (e) => e.up + e.down;
/** How far a branch's track may be from a choice's main line and count as on it: float noise. */
const ON_LINE = 1e-6;
/** -1 above the main line, 1 below, 0 on it (`d` is the track's y less the main line's). */
const onSide = (d) => Math.abs(d) <= ON_LINE ? 0 : Math.sign(d);
/**
* D514 in px: the nearest branch above and below the main line reaches at least `2r` from it (a
* closer one, and every branch beyond it on that side, moves out); a branch on the main line
* sits exactly on it.
*/
const pxGuard = (items, tops, side, centre, r) => {
	let nearAbove = 1e400;
	let nearBelow = 1e400;
	items.forEach((it, i) => {
		const d = Math.abs(tops[i] + it.up - centre);
		if (side[i] < 0) nearAbove = Math.min(nearAbove, d);
		else if (side[i] > 0) nearBelow = Math.min(nearBelow, d);
	});
	const raise = nearAbove < 2 * r ? 2 * r - nearAbove : 0;
	const lower = nearBelow < 2 * r ? 2 * r - nearBelow : 0;
	const main = centre + raise;
	items.forEach((it, i) => {
		if (side[i] === 0) tops[i] = main - it.up;
		else if (side[i] > 0) tops[i] = tops[i] + raise + lower;
	});
	return main;
};
/** v12's `RailroadRenderer` with the drawing taken out: one measured box per expression. */
var Placer = class {
	o;
	m;
	measurer;
	font;
	ruleFont;
	cells;
	widths = /* @__PURE__ */ new Map();
	lineHeight;
	constructor(o, m, measurer, font, ruleFont, 
	/**
	* The main-line rule, and the rows below a rule's definition in cells (px: `2 × padding`);
	* the render's `inline`, for its warnings and whole-label provider; what core's label
	* handler reads (`labels`).
	*/
	cells) {
		this.o = o;
		this.m = m;
		this.measurer = measurer;
		this.font = font;
		this.ruleFont = ruleFont;
		this.cells = cells;
		this.lineHeight = measurer.metrics(font).lineHeight;
	}
	/** A text's width at the box font, measured once per string (v12's `textCache`). */
	width(text) {
		let w = this.widths.get(text);
		if (w === void 0) {
			w = this.measurer.width(text, this.font, 0);
			this.widths.set(text, w);
		}
		return w;
	}
	/** v12's `renderRule` (L535-604): the rule's parts in its own coordinates. */
	rule(rule, y) {
		const { padding, markerRadius: mR } = this.o;
		const name = `${rule.name} =`;
		const nameWidth = this.measurer.width(name, this.ruleFont, 0);
		const markerX = nameWidth + this.m.nameGap;
		const defX = markerX + this.m.definitionGap;
		const def = this.expression(rule.definition);
		const baseline = Math.max(this.m.minBaseline, def.up);
		const defY = baseline - def.up;
		const defEnd = defX + def.width;
		const endX = defEnd + this.m.endGap;
		const { ascent, descent } = this.measurer.metrics(this.ruleFont);
		const label = {
			text: name,
			font: this.ruleFont,
			x: 0,
			y: baseline,
			anchor: "start",
			box: {
				x: 0,
				y: baseline - ascent,
				width: nameWidth,
				height: ascent + descent
			}
		};
		return {
			name: rule.name,
			ast: rule.astId,
			origin: {
				x: 0,
				y
			},
			baseline,
			label,
			start: {
				cx: markerX,
				cy: baseline,
				r: mR
			},
			end: {
				cx: endX,
				cy: baseline,
				r: mR
			},
			definition: at(def, defX, defY),
			leadIn: Track.from(markerX + mR, baseline).lineTo(defX, baseline).done(),
			leadOut: Track.from(defEnd, baseline).lineTo(endX - mR, baseline).done(),
			width: endX + mR,
			height: Math.max(this.m.minRuleHeight, defY + height(def) + (this.cells.ruleRoom ?? 2 * padding))
		};
	}
	/** v12's `renderExpression` (L504-530). */
	expression(node) {
		switch (node.type) {
			case "terminal": return this.leaf(node, node.value, this.m.terminalCornerRadius);
			case "nonterminal": return this.leaf(node, node.name, 0);
			case "special": return this.special(node);
			case "sequence": return this.sequence(node, node.elements.map((e) => this.expression(e)));
			case "choice": return this.choice(node, node.alternatives.map((a) => this.expression(a)));
			case "optional": return this.optional(node, this.expression(node.element));
			case "repetition": return this.repetition(node, this.expression(node.element), node.min === 0);
		}
	}
	/**
	* A terminal, nonterminal or special: its text padded on every side (L98-162, L473-499).
	* A token is drawn as written (D710, amending D563): the parser has already turned each
	* `#name;` code into its character, and a tag, an `&name;` or Markdown the author typed is
	* text. A special's `drawn` text is laid out by the label rule.
	*/
	leaf(node, written, cornerRadius, dash, drawn) {
		const text = drawn?.text ?? written;
		const label = drawn?.label;
		const { padding } = this.o;
		const [tw, th] = label ? [label.width, label.height] : this.textSize(node, text);
		const width = tw + 2 * padding;
		const h = th + 2 * padding;
		return {
			kind: node.type,
			ast: node.astId,
			width,
			up: h / 2,
			down: h / 2,
			children: [],
			paths: [],
			pathsAfter: [],
			box: {
				x: 0,
				y: 0,
				width,
				height: h,
				cornerRadius,
				...dash ? { dash } : {}
			},
			text: {
				text,
				font: this.font,
				x: width / 2,
				y: h / 2,
				anchor: "middle",
				box: {
					x: width / 2 - tw / 2,
					y: h / 2 - th / 2,
					width: tw,
					height: th
				},
				...label ? { label } : {}
			}
		};
	}
	/**
	* A one-line text's width and height. A terminal in px is measured as the SVG draws it (#774):
	* a blank one as nothing, so its box is the padding alone (v12's empty bbox). The text output
	* keeps its cell of room.
	*/
	textSize(node, text) {
		const literal = node.type === "terminal" && this.cells.measurer === void 0;
		if (literal && isBlankText(text)) return [0, 0];
		return [this.width(literal ? drawnText(text) : text), this.lineHeight];
	}
	/**
	* A special, `? text ?` in a dashed box (L473-499). Its text is read by core's label handler
	* (#1368): `<br>`, a written `\n`, the drawn tags and character references, and Markdown only
	* in a quoted markdown string or with `markdownAlwaysOn`; any other tag is drawn as written
	* (#1440). A text that draws formatting is laid
	* out in lines and its box sized from them (in px; the text output draws its plain text). Any
	* other is drawn as one string, the label's text. A plain text with no `<`, which holds no tag,
	* is drawn as before: as written, its entities decoded. The SVG draws a special on one line,
	* so a line break or tab written in it is a space. A special made from tokens (PEG's `&X`,
	* `!X` and `.`, `literal`) is drawn as written, as a token is.
	*/
	special(node) {
		if (node.literal) return this.leaf(node, `? ${oneLine(node.text)} ?`, 0, this.m.specialDash);
		const source = readLabel(node.text, void 0, this.cells.labels);
		const written = `? ${source.text} ?`;
		const inline = tagsOnly(this.cells.inline);
		const label = layoutLabel(oneLine(written), this.font, 1e400, this.measurer, {
			...source,
			...inline ? { inline } : {}
		});
		const dash = this.m.specialDash;
		const formatted = isFormatted(label);
		const text = !formatted && source.markup === "plain" && !source.text.includes("<") ? decodeEntities(written) : plainText(label);
		const drawn = formatted && !this.cells.measurer ? {
			text,
			label
		} : { text };
		return this.leaf(node, written, 0, dash, drawn);
	}
	/** Elements in a row on one track, `horizontalSeparation` apart (L167-217). */
	sequence(node, items) {
		const hs = this.o.horizontalSeparation;
		let up = 0;
		let down = 0;
		let width = Math.max(0, items.length - 1) * hs;
		for (const r of items) {
			width += r.width;
			up = Math.max(up, r.up);
			down = Math.max(down, r.down);
		}
		const children = [];
		const paths = [];
		let x = 0;
		items.forEach((r, i) => {
			children.push(at(r, x, up - r.up));
			if (i < items.length - 1) paths.push(Track.from(x + r.width, up).lineTo(x + r.width + hs, up).done());
			x += r.width + hs;
		});
		const pathsAfter = items.map((_, i) => i < items.length - 1 ? 1 : 0);
		return {
			kind: node.type,
			ast: node.astId,
			width,
			up,
			down,
			children,
			paths,
			pathsAfter
		};
	}
	/**
	* Branches stacked `verticalSeparation` apart and centred across `maxWidth + 4r`, the main
	* line at half the height (L222-313); D514 moves branches closer than `2r` to the main line out
	* to `2r`.
	*/
	choice(node, items) {
		const { verticalSeparation: vs, arcRadius: r } = this.o;
		let maxWidth = 0;
		let total = Math.max(0, items.length - 1) * vs;
		for (const it of items) {
			maxWidth = Math.max(maxWidth, it.width);
			total += height(it);
		}
		const width = maxWidth + 4 * r;
		let centre = total / 2;
		const tops = [];
		let y = 0;
		for (const it of items) {
			tops.push(y);
			y += height(it) + vs;
		}
		const track = (i) => tops[i] + items[i].up;
		const side = items.map((_, i) => onSide(track(i) - centre));
		centre = this.cells.guard(items, tops, side, centre, r);
		let bottom = 0;
		items.forEach((it, i) => void (bottom = Math.max(bottom, tops[i] + height(it))));
		const children = [];
		const paths = [];
		items.forEach((it, i) => {
			const top = tops[i];
			const ty = top + it.up;
			const x = 2 * r + (maxWidth - it.width) / 2;
			children.push(at(it, x, top));
			const exit = x + it.width;
			if (side[i] === 0) {
				paths.push(Track.from(0, centre).lineTo(x, ty).done());
				paths.push(Track.from(exit, ty).lineTo(width, centre).done());
				return;
			}
			const below = side[i] > 0;
			const toward = below ? r : -r;
			paths.push(Track.from(0, centre).arcTo(r, below, r, centre + toward).lineTo(r, ty - toward).arcTo(r, !below, 2 * r, ty).lineTo(x, ty).done());
			paths.push(Track.from(exit, ty).lineTo(width - 2 * r, ty).arcTo(r, !below, width - r, ty - toward).lineTo(width - r, centre + toward).arcTo(r, below, width, centre).done());
		});
		return {
			kind: node.type,
			ast: node.astId,
			width,
			up: centre,
			down: bottom - centre,
			children,
			paths,
			pathsAfter: items.map(() => paths.length / items.length)
		};
	}
	/**
	* The gap between an element and a bypass above it or a loop below it: v12's `2r`, or more
	* when `verticalSeparation` is larger (D514: `max(2r, verticalSeparation)`).
	*/
	gap() {
		return Math.max(2 * this.o.arcRadius, this.o.verticalSeparation);
	}
	/** The bypass above an element, from (0, `track`) to (`width`, `track`) over y 0 (L345-353). */
	bypass(width, track) {
		const r = this.o.arcRadius;
		return Track.from(0, track).arcTo(r, false, r, track - r).lineTo(r, r).arcTo(r, true, 2 * r, 0).lineTo(width - 2 * r, 0).arcTo(r, true, width - r, r).lineTo(width - r, track - r).arcTo(r, false, width, track).done();
	}
	/** The stubs from the box's edges to an element `2r` in from each side (L336-342). */
	stubs(width, inner, track) {
		const ex = 2 * this.o.arcRadius;
		return [Track.from(0, track).lineTo(ex, track).done(), Track.from(ex + inner.width, track).lineTo(width, track).done()];
	}
	/** The element on the track with a bypass above (L318-366). */
	optional(node, inner) {
		const r = this.o.arcRadius;
		const width = inner.width + 4 * r;
		const top = this.gap();
		const track = top + inner.up;
		return {
			kind: node.type,
			ast: node.astId,
			width,
			up: track,
			down: inner.down,
			children: [at(inner, 2 * r, top)],
			paths: [...this.stubs(width, inner, track), this.bypass(width, track)],
			pathsAfter: [0]
		};
	}
	/** The element on the track, a loop back below it, and with `min` 0 a bypass above (L371-468). */
	repetition(node, inner, skippable) {
		const r = this.o.arcRadius;
		const width = inner.width + 4 * r;
		const top = skippable ? this.gap() : 0;
		const track = top + inner.up;
		const ex = 2 * r;
		const exit = ex + inner.width;
		const loop = top + height(inner) + this.gap() - r;
		const back = Track.from(exit, track).arcTo(r, true, exit + r, track + r).lineTo(exit + r, loop).arcTo(r, true, exit, loop + r).lineTo(ex, loop + r).arcTo(r, true, r, loop).lineTo(r, track + r).arcTo(r, true, ex, track).done();
		return {
			kind: node.type,
			ast: node.astId,
			width,
			up: track,
			down: loop + r - track,
			children: [at(inner, ex, top)],
			paths: [
				...this.stubs(width, inner, track),
				back,
				...skippable ? [this.bypass(width, track)] : []
			],
			pathsAfter: [0]
		};
	}
};
export { CELL_TEXT_METRICS, RAILROAD_CELL_LENGTHS, RAILROAD_CELL_METRICS, RAILROAD_COLOUR_KEYS, RAILROAD_LAYOUT_DEFAULTS, configLength, keepsSpaces, layoutRailroad, railroadConfigDefaults, railroadSection };
