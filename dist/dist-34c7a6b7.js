import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { a as configRanges, d as useMaxWidth, t as NON_NEGATIVE } from "./readers-92d20c5a.js";
import { n as relativeRadius, t as closedRoundCurve } from "./curve-631bdca9.js";
import { t as RectUnion } from "./bounds-e361c249.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { i as formatExpected } from "./diagnostics-03673152.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { r as STOP } from "./support-37177b07.js";
import { a as textValue, c as withoutIndent, d as idEnd, i as textStatements, l as RuleLexer, n as accessibilityAsName, r as textProbeMode, t as TITLE_STATEMENT, u as commonTrivia } from "./rule-text-7fcea05e.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { a as stringValue, r as isMarkdownString } from "./common-values-dd46cd35.js";
import { a as isWord, i as isSpace, n as isDigit } from "./word-space-9a1d88ed.js";
import { n as centreX, r as centreY, s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/model.js
/**
* The value at `radius` when `max` is unset: the largest entry of any curve, drawn or not (v12
* `Math.max` over all curves); 0 when there is none. The parser's `RADAR_EMPTY_RANGE` and the
* layout both read it.
*/
function largestEntry(curves) {
	let max = -1e400;
	for (const curve of curves) for (const entry of curve.entries) if (entry.value > max) max = entry.value;
	return max === -1e400 ? 0 : max;
}
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/generated/config-defaults.js
/** Defaults of the `radar` config section. */
const radarConfigDefaults = {
	"useMaxWidth": true,
	"width": 600,
	"height": 600,
	"marginTop": 50,
	"marginRight": 50,
	"marginBottom": 50,
	"marginLeft": 50,
	"axisScaleFactor": 1,
	"axisLabelFactor": 1.05,
	"curveTension": .17
};
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/config.js
const RADAR_CONFIG_INVALID = "RADAR_CONFIG_INVALID";
const AT_LEAST_1 = {
	min: 1,
	wants: "a number of 1 or more"
};
/** Each key's schema range. */
const RANGES = {
	width: AT_LEAST_1,
	height: AT_LEAST_1,
	marginTop: NON_NEGATIVE,
	marginRight: NON_NEGATIVE,
	marginBottom: NON_NEGATIVE,
	marginLeft: NON_NEGATIVE,
	axisScaleFactor: NON_NEGATIVE,
	axisLabelFactor: NON_NEGATIVE,
	curveTension: {
		min: 0,
		max: 1,
		wants: "a number from 0 to 1"
	}
};
const DEFAULTS = radarConfigDefaults;
/** The layout's options from the resolved `radar` section, each checked. */
function radarLayoutConfig(section, warn) {
	const out = { ...DEFAULTS };
	const number = configRanges("radar", RADAR_CONFIG_INVALID, section, warn);
	for (const key of Object.keys(RANGES)) out[key] = number(key, DEFAULTS[key], RANGES[key]);
	return out;
}
/** `radar.useMaxWidth`, for the renderer: anything but `false` scales to the container. */
function radarUseMaxWidth(section) {
	return useMaxWidth(section?.useMaxWidth);
}
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/layout/metrics.js
/**
* The radar layout's px constants (spec #422 §Layout, pitfall 13): v12 `renderer.ts`'s fixed
* lengths and thresholds. No other file in `layout/` writes a length literal
* (`packages/conformance/src/radar-layout-literals.spec.ts`); every other length comes from the
* `radar` config or a theme variable.
*/
const RADAR_METRICS = {
	labelPad: 4,
	anchorThreshold: .01,
	legendRow: 20,
	legendTextGap: 4,
	legendFactor: .75,
	legendLabelGap: 4,
	titleLabelGap: 4
};
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/layout/layout.js
const TAU = 2 * Math.PI;
/** For a layout run without a `warn` sink (unit tests, the invariants). */
const ignoreWarning = () => void 0;
function frameOf(config, n) {
	const center = {
		x: config.marginLeft + config.width / 2,
		y: config.marginTop + config.height / 2
	};
	return {
		center,
		radius: Math.min(config.width, config.height) / 2,
		n,
		angle: (i) => TAU * i / n - Math.PI / 2,
		toward: (angle, r) => ({
			x: center.x + r * Math.cos(angle),
			y: center.y + r * Math.sin(angle)
		})
	};
}
/** Lays out a radar chart in px. */
function layoutRadar(model, ctx) {
	const config = radarLayoutConfig(ctx.config.radar, ctx.warn ?? ignoreWarning);
	const { theme } = ctx;
	const family = theme.value("fontFamily");
	const font = (size) => ({
		family,
		size,
		weight: 400
	});
	const fonts = {
		axis: font(theme.number("radarAxisLabelFontSize")),
		legend: font(theme.number("radarLegendFontSize")),
		title: font(theme.number("fontSize"))
	};
	const strokes = {
		axis: theme.number("radarAxisStrokeWidth"),
		curve: theme.number("radarCurveStrokeWidth"),
		graticule: theme.number("radarGraticuleStrokeWidth")
	};
	const inline = ctx.inline ? { inline: ctx.inline } : {};
	const reading = {
		config: ctx.config,
		warn: ctx.warn ?? ignoreWarning,
		...inline
	};
	const measure = (text, labelFont, markdown = false) => {
		const written = markdown ? text.slice(1, -1) : text;
		const source = readLabel(written, { markdown }, reading);
		return layoutLabel(source.text, labelFont, 1e400, ctx.measurer, {
			...inline,
			...source
		});
	};
	const axisText = model.axes.map((axis) => measure(axis.label, fonts.axis, axis.markdown));
	const legendText = model.options.showLegend ? model.curves.map((curve) => measure(curve.label, fonts.legend, curve.markdown)) : [];
	const titleText = model.title === void 0 ? void 0 : measure(model.title, fonts.title);
	const frame = frameOf(config, model.axes.length);
	const { center, radius } = frame;
	const { graticule } = model.options;
	const ticks = ticksOf(model.options.ticks);
	const rings = ringsOf(graticule, ticks, frame);
	const axisLength = radius * config.axisScaleFactor;
	const labelRadius = radius * config.axisLabelFactor + RADAR_METRICS.labelPad;
	const spokes = model.axes.map((axis, i) => {
		const angle = frame.angle(i);
		const textAnchor = side(Math.cos(angle), "start", "end", "middle");
		const baseline = side(Math.sin(angle), "hanging", "auto", "central");
		const anchor = frame.toward(angle, labelRadius);
		return {
			index: i,
			ast: axis.astId,
			angle,
			end: frame.toward(angle, axisLength),
			anchor,
			textAnchor,
			baseline,
			label: placeAt(axisText[i], anchor, textAnchor, baseline)
		};
	});
	const { min } = model.options;
	const max = model.options.max ?? largestEntry(model.curves);
	const curves = [];
	model.curves.forEach((curve, index) => {
		if (frame.n === 0 || curve.entries.length !== frame.n) return;
		const points = curve.entries.map((entry, i) => frame.toward(frame.angle(i), relativeRadius(entry.value, min, max, radius)));
		curves.push({
			index,
			ast: curve.astId,
			slot: index % 12,
			points,
			segments: graticule === "circle" ? closedRoundCurve(points, config.curveTension) : []
		});
	});
	const legend = legendOf({
		model,
		labels: legendText,
		config,
		center,
		swatchSize: theme.number("radarLegendBoxSize"),
		axisLabels: spokes.map((spoke) => spoke.label)
	});
	const title = titleText && titleOf(titleText, center, spokes.map((spoke) => spoke.label));
	const box = new Box();
	box.add({
		x: 0,
		y: 0,
		width: config.width + config.marginLeft + config.marginRight,
		height: config.height + config.marginTop + config.marginBottom
	});
	const ringStroke = strokes.graticule / 2;
	for (const ring of rings) if (ring.points.length === 0) box.addDisc(center, ring.radius + ringStroke);
	else for (const corner of ring.points) box.addDisc(corner, ringStroke);
	for (const spoke of spokes) {
		box.addDisc(center, strokes.axis / 2);
		box.addDisc(spoke.end, strokes.axis / 2);
		box.add(spoke.label);
	}
	for (const curve of curves) {
		for (const point of curve.points) box.addDisc(point, strokes.curve / 2);
		for (const segment of curve.segments) {
			box.addDisc(segment.c1, strokes.curve / 2);
			box.addDisc(segment.c2, strokes.curve / 2);
		}
	}
	for (const row of legend) {
		box.add(row.swatch);
		box.add(row.label);
	}
	if (title) box.add(title);
	return {
		center,
		radius,
		axisLength,
		labelRadius,
		graticule,
		ticks,
		min,
		max,
		rings,
		spokes,
		curves,
		legend,
		...title ? { title } : {},
		strokes,
		fonts,
		bounds: box.rect()
	};
}
/**
* The ticks to draw rings for: the model's, which the parser holds at 32 at most
* (`RADAR_TICKS_CLAMPED`); none for a negative or non-finite count (a hand-built model).
*/
function ticksOf(ticks) {
	return Number.isFinite(ticks) && ticks > 0 ? ticks : 0;
}
/** v12 `drawGraticule` (`:64-93`): ring `k` (1…⌈ticks⌉) at `radius · k / ticks`. */
function ringsOf(graticule, ticks, frame) {
	if (graticule === "polygon" && frame.n === 0) return [];
	const rings = [];
	for (let k = 1; k <= Math.ceil(ticks); k++) {
		const r = frame.radius * k / ticks;
		const points = graticule === "circle" ? [] : Array.from({ length: frame.n }, (_, i) => frame.toward(frame.angle(i), r));
		rings.push({
			radius: r,
			points
		});
	}
	return rings;
}
/**
* v12 `drawLegend` (`:209-244`): row `i` at `(¾(w/2 + mR), −¾(h/2 + mT) + 20·i)` from the
* centre, its swatch there and its text `legendTextGap` right of the swatch (16 px from the
* row's origin with v12's 12 px swatch), `hanging`. A label of several lines (D355) pushes
* the rows after it down by its extra lines.
*
* When a row meets an axis label (#846: a long start-anchored label at the top right grows
* into it), the whole legend moves right to `legendLabelGap` past that label, again until no
* row meets one (D614). The rows keep their `y`; with no overlap the legend is where v12 put it.
*/
function legendOf(parts) {
	const { config, center, axisLabels } = parts;
	let x = center.x + RADAR_METRICS.legendFactor * (config.width / 2 + config.marginRight);
	for (;;) {
		const rows = legendRowsAt(parts, x);
		let right = -1e400;
		for (const row of rows) for (const label of axisLabels) if (meets(row.swatch, label) || meets(row.label, label)) right = Math.max(right, label.x + label.width);
		if (right === -1e400) return rows;
		x = right + RADAR_METRICS.legendLabelGap;
	}
}
/** The legend's rows with their swatches' left edge at `x`. */
function legendRowsAt(parts, x) {
	const { model, labels, config, center, swatchSize: size } = parts;
	const { legendFactor, legendTextGap, legendRow } = RADAR_METRICS;
	let y = center.y - legendFactor * (config.height / 2 + config.marginTop);
	return labels.map((label, index) => {
		const row = {
			index,
			ast: model.curves[index].astId,
			slot: index % 12,
			swatch: {
				x,
				y,
				width: size,
				height: size
			},
			label: {
				x: x + size + legendTextGap,
				y,
				width: label.width,
				height: label.height,
				text: label
			}
		};
		y += legendRow + extraLines(label);
		return row;
	});
}
/**
* The title (`:41-45`): middle-anchored on the centre at the canvas top, `hanging`. When its
* box, all its lines, meets an axis label (#1257: a top label of several lines grows up from
* its `auto` baseline into it), it moves up to `titleLabelGap` above that label's top, again
* until it meets none (D739); the bounds grow with it (D354). With no overlap it is where v12
* put it.
*/
function titleOf(text, center, axisLabels) {
	let title = placeAt(text, {
		x: center.x,
		y: 0
	}, "middle", "hanging");
	for (;;) {
		const hit = axisLabels.find((label) => meets(title, label));
		if (!hit) return title;
		title = {
			...title,
			y: hit.y - RADAR_METRICS.titleLabelGap - title.height
		};
	}
}
/** Two boxes share area; boxes that only touch do not. */
function meets(a, b) {
	return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height;
}
/** v12's three-way choice by `cos θ` or `sin θ` (`:116-117`), with its ±0.01 dead band. */
function side(v, positive, negative, near) {
	if (v > RADAR_METRICS.anchorThreshold) return positive;
	if (v < -RADAR_METRICS.anchorThreshold) return negative;
	return near;
}
/** How far left of the anchor a label's box starts, in label widths. */
const ANCHOR_SHIFT = {
	start: 0,
	middle: .5,
	end: 1
};
/**
* A label's box for v12's `text-anchor` and `dominant-baseline` at `at`. One line sits as v12's
* did; more lines (D355) grow away from the chart: down from a `hanging` top, up from an `auto`
* baseline, both ways about a `central` one.
*/
function placeAt(text, at, anchor, baseline) {
	const x = at.x - ANCHOR_SHIFT[anchor] * text.width;
	let y = at.y - text.height / 2;
	if (baseline === "hanging") y = at.y;
	else if (baseline === "auto") y = at.y - text.baseline - extraLines(text);
	return {
		x,
		y,
		width: text.width,
		height: text.height,
		text
	};
}
/** How much taller than one line a label is: 0 for one line (or none). */
function extraLines(text) {
	return Math.max(0, text.height - text.lineHeight);
}
/** The union of what is drawn. */
var Box = class extends RectUnion {
	/** The square around the disc of radius `r` about `center`. */
	addDisc(center, r) {
		this.add({
			x: center.x - r,
			y: center.y - r,
			width: 2 * r,
			height: 2 * r
		});
	}
};
const T = {
	/** The `radar-beta:` header keyword (no boundary). */
	RadarBetaColon: 16,
	/** The `radar-beta` header keyword, followed by a blank, `%%` or the end. */
	RadarBeta: 17,
	/** The `showLegend` keyword. Like every word keyword, a longer name wins over it. */
	ShowLegend: 18,
	/** The `graticule` keyword. */
	Graticule: 19,
	/** The `curve` keyword. */
	Curve: 20,
	/** The `ticks` keyword. */
	Ticks: 21,
	/** The `axis` keyword. */
	Axis: 22,
	/** The `max` keyword. */
	Max: 23,
	/** The `min` keyword. */
	Min: 24,
	Colon: 25,
	Comma: 26,
	LBracket: 27,
	RBracket: 28,
	LBrace: 29,
	RBrace: 30,
	/** `circle` or `polygon`, even at the start of a longer name (`circles`, D357). */
	GraticuleValue: 31,
	/** `true` or `false`, even at the start of a longer name. */
	Boolean: 32,
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
	AccDescr: 33,
	/** `accTitle: …` to `%%` or the line end, with the blanks before it. */
	AccTitle: 34,
	/** `title …` to `%%` or the line end (or `title` alone), with the blanks before it. */
	Title: 35,
	/** `[0-9]+\.[0-9]+` not followed by `.`, or `0`, or `[1-9][0-9]*` not followed by `.`. */
	Number: 36,
	/** A `"…"` or `'…'` string; `\` escapes any character but a line end. */
	String: 37,
	/** A name: `[\w]([-\w]*\w)?`, ASCII only. */
	Id: 38,
	/** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
	Yaml: 39,
	/** The bare `radar` header keyword at the diagram start (D946); an `Id` after it. */
	Radar: 40
};
/**
* The words v12's lexer reads as a token even at the start of a longer name (no `ID`
* longer-alternative), by kind: `circles` is `circle` then the name `s` (D357). The lexer
* matches the first two kinds from here (TITLE is its own rule); the parser names them all in
* its messages.
*/
const PREFIX_KEYWORDS = [
	{
		kind: T.GraticuleValue,
		words: ["circle", "polygon"]
	},
	{
		kind: T.Boolean,
		words: ["true", "false"]
	},
	{
		kind: T.Title,
		words: ["title"]
	}
];
/**
* `title …`, `accTitle: …` and `accDescr …` by token kind: the one table the parser (nodes,
* ids, probe modes) and hover (only the keyword is hovered) read.
*/
const TEXT_STATEMENTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
/**
* Trivia for the radar parser: the shared trivia kinds and {@link T.Yaml}. In-text `%%`
* comments are `Kind.Comment` and `%%{…}%%` directives `Kind.Directive`, like the spans v12
* removed before lexing.
*/
const RADAR_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml);
T.RadarBetaColon, T.RadarBeta, T.Radar, T.ShowLegend, T.Graticule, T.Curve, T.Ticks, T.Axis, T.Max, T.Min, T.Colon, T.Comma, T.LBracket, T.RBracket, T.LBrace, T.RBrace, T.GraticuleValue, T.Boolean, T.AccDescr, T.AccTitle, T.Title, T.Number, T.String, T.Id, Kind.Newline, T.Yaml, Kind.Directive, Kind.Comment, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/parser/lexer.js
/**
* Radar lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`, built
* from `radar.langium` and `common.langium`), in its order (parser-method §1, D213):
*
*   radar-beta:, radar-beta, showLegend, graticule, curve, ticks, axis, max, min,
*   `:`, `,`, `[`, `]`, `{`, `}`, GRATICULE, BOOLEAN, ACC_DESCR, ACC_TITLE, TITLE, NUMBER,
*   STRING, ID, NEWLINE, WHITESPACE (skipped), YAML, DIRECTIVE, SINGLE_LINE_COMMENT (hidden).
*
* Chevrotain facts it reproduces: the first rule in order wins, except that the word keywords (all
* but `radar-beta:`) have ID as their longer alternative, so `maxi` and `axisB` are names; the
* terminals GRATICULE, BOOLEAN and TITLE have none, so `circles` is `circle` then the name `s` and
* `titleX` is a title then `X` (D357: v12's split, not the reference implementation's).
* `radar-beta` needs a blank, `%%` or the end after it (`tokenBuilder.ts`). A regex backtracks
* inside a rule (`12.` is `1`, then the name `2`, then an error); `\w`, `\s` and `\S` are JS's
* (ASCII `\w`, so `über` is an error); `[^\n\r]` stops at LF and CR only. Where no rule matches it
* writes one `Error` token over the characters up to the next offset where one does, as Chevrotain
* skips them.
*
* Like pie's lexer it lexes the text v12 lexed (pitfall 1): the source view ({@link sourceView})
* cuts the comment lines, directives and dropped `;` v12 removed, and marks the tag quotes it
* turned into `'`; every token maps back to its range in the source, which is never rewritten,
* and each removed span is a trivia token in source order. v12 turned CRLF and CR into LF;
* here a CRLF is one line break and a lone CR is one, as LF would be. Entities need nothing:
* v12's placeholders lex as the `#…;` they replace.
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5): v12's NUMBER is quadratic on a long
* zero run (FLOAT rescans the run from every zero) and ACC_DESCR on lines of unclosed
* `accDescr {` (each rescans to the end for a `}`); here a digit run is scanned once, and a
* string, `}`, YAML or directive scan that failed is not repeated for a start it covered.
*/
const HEADER_BETA = "radar-beta";
const HEADER = "radar";
/** The word keywords after the header, in Chevrotain's order; each yields to a longer ID. */
const WORDS = [
	["showLegend", T.ShowLegend],
	["graticule", T.Graticule],
	["curve", T.Curve],
	["ticks", T.Ticks],
	["axis", T.Axis],
	["max", T.Max],
	["min", T.Min]
];
/** The one-character keywords, by character. */
const PUNCTUATION = /* @__PURE__ */ new Map([
	[58, T.Colon],
	[44, T.Comma],
	[91, T.LBracket],
	[93, T.RBracket],
	[123, T.LBrace],
	[125, T.RBrace]
]);
/** The terminals GRATICULE and BOOLEAN: literal alternatives with no boundary. */
const TERMINALS = PREFIX_KEYWORDS.filter((k) => k.kind !== T.Title).flatMap((k) => k.words.map((w) => [w, k.kind]));
/** The shared terminals' kinds, and about how many characters one token takes. */
const OPTIONS$1 = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	string: T.String,
	yaml: T.Yaml,
	trivia: RADAR_TRIVIA,
	charsPerToken: 4
};
/**
* Lex the radar body `src[from…]`. `view` comes from {@link sourceView} (default options:
* v12's radar ran every shared rewrite).
*/
function lex(src, from, view) {
	return new RadarLexer(src, from, view, OPTIONS$1).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var RadarLexer = class extends RuleLexer {
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const c = this.text.charCodeAt(p);
		let e = this.keywords(p);
		if (e < 0) {
			const punctuation = PUNCTUATION.get(c);
			if (punctuation !== void 0) e = this.match(punctuation, p + 1);
		}
		if (e < 0) e = this.terminal(p);
		if (e < 0) e = this.accessibility(p);
		if (e < 0 && isDigit(c)) e = this.number(p);
		if (e < 0 && (c === 34 || c === 39)) e = this.string(p, c);
		if (e < 0 && isWord(c)) e = this.match(T.Id, idEnd(this.text, this.n, p));
		if (e < 0) e = this.tail(p, c);
		return e;
	}
	/**
	* `radar-beta:`; `radar-beta(?:(?=%%)|(?!\S))`; bare `radar` at the start only (D946); then
	* the word keywords, each of which gives way to an ID that matches longer (Chevrotain's
	* `LONGER_ALT`).
	*/
	keywords(p) {
		const { text } = this;
		if (text.startsWith(HEADER_BETA, p)) {
			const q = p + 10;
			const c = text.charCodeAt(q);
			if (c === 58) return this.match(T.RadarBetaColon, q + 1);
			return q >= this.n || isSpace(c) || c === 37 && text.charCodeAt(q + 1) === 37 ? this.match(T.RadarBeta, q) : -1;
		}
		if (!this.seenToken && text.startsWith(HEADER, p)) {
			const q = p + 5;
			const c = text.charCodeAt(q);
			if (q >= this.n || c === 58 || isSpace(c) || c === 37 && text.charCodeAt(q + 1) === 37) return this.match(T.Radar, q);
		}
		return this.keywordOrId(p, WORDS, T.Id);
	}
	tail = commonTrivia(this.text, this.match.bind(this), this.directiveOrComment.bind(this), this.yaml.bind(this));
	/** GRATICULE (`circle|polygon`) and BOOLEAN (`true|false`): no boundary, no longer name. */
	terminal(p) {
		for (const [word, kind] of TERMINALS) if (this.text.startsWith(word, p)) return this.match(kind, p + word.length);
		return -1;
	}
	/**
	* NUMBER: `[0-9]+\.[0-9]+(?!\.)` (FLOAT) or `0|[1-9][0-9]*(?!\.)` (INT), with the regex's
	* backtracking: a digit run before a `.` gives up its last digit (`1.23.` is `1.2`, `12.`
	* is `1`); the `(?!\.)` is not on the `0` (`0.` is `0`, then an error; `01` is `0`, `1`).
	*/
	number(p) {
		const { text } = this;
		const d = this.digits(p);
		if (text.charCodeAt(d) === 46 && isDigit(text.charCodeAt(d + 1))) {
			const f = this.digits(d + 1);
			if (text.charCodeAt(f) !== 46) return this.match(T.Number, f);
			if (f - (d + 1) >= 2) return this.match(T.Number, f - 1);
		}
		if (text.charCodeAt(p) === 48) return this.match(T.Number, p + 1);
		if (text.charCodeAt(d) !== 46) return this.match(T.Number, d);
		return d - p >= 2 ? this.match(T.Number, d - 1) : -1;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/parser/normalise.js
/** A detailed entry names no axis: it is ignored (D356). */
const RADAR_UNKNOWN_AXIS = "RADAR_UNKNOWN_AXIS";
/** `ticks` above {@link MAX_TICKS}: clamped (D356; v12 only logged it). */
const RADAR_TICKS_CLAMPED = "RADAR_TICKS_CLAMPED";
/** v12 `db.ts`'s `Missing entry for axis …`: a detailed curve leaves an axis out. */
const RADAR_MISSING_ENTRY = "RADAR_MISSING_ENTRY";
/** v12 `db.ts`'s `Axes must be populated …`: detailed entries and no axis at all. */
const RADAR_NO_AXES = "RADAR_NO_AXES";
/** A curve whose entry count is not the axis count: not drawn (D356; v12 skipped it silently). */
const RADAR_CURVE_SKIPPED = "RADAR_CURVE_SKIPPED";
/** `max = min`: every curve is drawn at the centre (D356; v12 wrote NaN). */
const RADAR_EMPTY_RANGE = "RADAR_EMPTY_RANGE";
/** v12's option defaults (`db.ts`). */
const DEFAULT_OPTIONS = {
	showLegend: true,
	ticks: 5,
	max: null,
	min: 0,
	graticule: "circle"
};
/**
* The frozen model. Errors and warnings go to `diagnostics`; `warnings` is left empty here
* and filled by the caller once the list is final.
*/
function normalise(parts, diagnostics) {
	const axes = parts.axes.map((a) => Object.freeze({
		name: a.name,
		label: a.label ?? a.name,
		...a.markdown ? { markdown: a.markdown } : {},
		astId: a.id
	}));
	const unknown = [];
	const curves = parts.curves.map((c) => resolveCurve(c, axes, unknown, diagnostics));
	if (axes.length > 0) unknownAxes(unknown, diagnostics);
	const options = resolveOptions(parts, diagnostics);
	drawingWarnings(parts, curves, options, diagnostics);
	const title = parts.title || parts.frontMatterTitle;
	const titleAstId = parts.title ? parts.titleAstId : void 0;
	return {
		axes: Object.freeze(axes),
		curves: Object.freeze(curves),
		options,
		...title ? { title } : {},
		...titleAstId ? { titleAstId } : {},
		accTitle: parts.accTitle,
		accDescr: parts.accDescr
	};
}
/**
* v12 `computeCurveEntries`: positional entries as written; detailed ones, for each axis in
* order, the first entry naming it. v12 threw when an axis had none, and when there were no
* axes at all: errors here (v12's messages), and the curve keeps the entries it has.
*/
function resolveCurve(c, axes, unknown, diagnostics) {
	const entry = (e) => Object.freeze({
		value: e.value,
		astId: e.id
	});
	const curve = (entries) => Object.freeze({
		name: c.name,
		label: c.label ?? c.name,
		...c.markdown ? { markdown: c.markdown } : {},
		entries: Object.freeze(entries),
		astId: c.id
	});
	const nodes = c.children;
	if (nodes[0]?.axis === void 0) return curve(nodes.map(entry));
	if (axes.length === 0) {
		diagnostics.error(RADAR_NO_AXES, "Axes must be populated before curves for reference entries", c.range);
		return curve([]);
	}
	const names = new Set(axes.map((a) => a.name));
	for (const e of nodes) if (!names.has(e.axis ?? "")) unknown.push({
		entry: e,
		curve: c
	});
	const first = /* @__PURE__ */ new Map();
	for (const e of nodes) if (e.axis !== void 0 && !first.has(e.axis)) first.set(e.axis, e);
	const entries = [];
	let missing;
	for (const a of axes) {
		const e = first.get(a.name);
		if (e) entries.push(entry(e));
		else missing ??= a;
	}
	if (missing) diagnostics.error(RADAR_MISSING_ENTRY, `Missing entry for axis ${missing.label}`, c.range);
	return curve(entries);
}
/**
* D356: one warning for the entries that name no axis, at the first; `related` points at its
* curve and at each other such entry.
*/
function unknownAxes(unknown, diagnostics) {
	const say = (u) => `\`${u.entry.axis ?? ""}\` in curve \`${u.curve.name}\` names no axis`;
	const at = (u) => u.entry.axisRange ?? u.entry.range;
	const [first, ...rest] = unknown;
	if (!first) return;
	const n = rest.length;
	const more = n === 0 ? "" : ` (and ${n} more ${n === 1 ? "entry" : "entries"})`;
	const related = [{
		message: `The curve \`${first.curve.name}\`.`,
		range: first.curve.range
	}, ...rest.map((u) => ({
		message: `${say(u)}.`,
		range: at(u)
	}))];
	diagnostics.warning(RADAR_UNKNOWN_AXIS, `${say(first)}${more}: the value is ignored. Declare the axis with \`axis\`, or use the name of one.`, at(first), { related });
}
/** A curve as `related` names it. */
const theCurve = (c, rest = "") => ({
	message: `The curve \`${c.name}\`${rest}.`,
	range: c.range
});
const values = (n) => `${n} ${n === 1 ? "value" : "values"}`;
/**
* D356's two findings about what is drawn, as the layout will draw it: a positional curve
* whose entry count is not the axis count is left out (`RADAR_CURVE_SKIPPED`), and with
* `max = min` (`max` unset: the largest entry of any curve) the drawn curves sit at the centre
* (`RADAR_EMPTY_RANGE`). A detailed curve's entries are the axes' once resolved, or it is
* already an error.
*/
function drawingWarnings(parts, curves, options, diagnostics) {
	const n = parts.axes.length;
	const drawn = [];
	const skipped = [];
	parts.curves.forEach((c, i) => {
		if (n > 0 && curves[i].entries.length === n) drawn.push(c);
		else if (c.children[0]?.axis === void 0) skipped.push(c);
	});
	const [first, ...rest] = skipped;
	if (first) {
		const k = rest.length;
		const more = k === 0 ? "" : ` (and ${k} more ${k === 1 ? "curve" : "curves"})`;
		const has = values(first.children.length);
		const firstAxis = parts.axes[0];
		diagnostics.warning(RADAR_CURVE_SKIPPED, firstAxis ? `The curve \`${first.name}\` has ${has} for ${n} ${n === 1 ? "axis" : "axes"}${more}: it is not drawn. Give it one value per axis.` : `The curve \`${first.name}\` has ${has} and there is no axis${more}: it is not drawn. Declare the axes with \`axis\`.`, first.range, { related: [...rest.map((c) => theCurve(c, `, with ${values(c.children.length)}`)), ...firstAxis ? [{
			message: `The first of the ${n} axes.`,
			range: firstAxis.range
		}] : []] });
	}
	const max = options.max ?? largestEntry(curves);
	if (drawn.length === 0 || max !== options.min) return;
	emptyRange(parts, drawn, diagnostics);
}
/**
* `RADAR_EMPTY_RANGE`, at the `max` option, else the `min` one, else the first drawn curve;
* its message names only the options written.
*/
function emptyRange(parts, drawn, diagnostics) {
	const maxOption = parts.options.get("max");
	const minOption = parts.options.get("min");
	const written = (o) => `\`${o.name} ${parts.src.slice(o.valueRange.start, o.valueRange.end)}\``;
	const tail = "every curve is drawn at the centre.";
	let message = `Every value is 0, so the chart has no range: ${tail}`;
	if (maxOption && minOption) message = `${written(maxOption)} and ${written(minOption)} are the same value: ${tail}`;
	else if (maxOption) message = `${written(maxOption)} gives the chart no range, as values start at 0: ${tail}`;
	else if (minOption) message = `${written(minOption)} is the largest value too, so the chart has no range: ${tail}`;
	const at = maxOption ?? minOption;
	const related = [...maxOption && minOption ? [{
		message: "The `min` option.",
		range: minOption.range
	}] : [], ...(at ? drawn : drawn.slice(1)).map((c) => theCurve(c, ", drawn at the centre"))];
	diagnostics.warning(RADAR_EMPTY_RANGE, message, (at ?? drawn[0]).range, { related });
}
/** v12 `setOptions`: the last of each name, else the default; `ticks` at most 32. */
function resolveOptions(parts, diagnostics) {
	const get = (name, fallback) => parts.options.get(name)?.value ?? fallback;
	let ticks = get("ticks", DEFAULT_OPTIONS.ticks);
	const t = parts.options.get("ticks");
	if (t && ticks > 32) {
		const written = parts.src.slice(t.valueRange.start, t.valueRange.end);
		diagnostics.warning(RADAR_TICKS_CLAMPED, `\`ticks ${written}\` is more than 32: the chart draws 32 rings.`, t.valueRange, { related: [{
			message: "The `ticks` option that sets it.",
			range: t.range
		}] });
		ticks = 32;
	}
	return Object.freeze({
		showLegend: get("showLegend", DEFAULT_OPTIONS.showLegend),
		ticks,
		max: get("max", DEFAULT_OPTIONS.max),
		min: get("min", DEFAULT_OPTIONS.min),
		graticule: get("graticule", DEFAULT_OPTIONS.graticule)
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/parser/parser.js
/**
* Radar parser: recursive descent over the significant {@link lex} tokens (gated against v12's
* Langium lexer, #445), producing a {@link RadarModel}, the typed AST, symbols, statement spans
* and diagnostics (DESIGN §4.2).
*
* The grammar is v12's `radar.langium` (with `common.langium`), ported rule for rule;
* `grammar/radar.ebnf` is the normative form:
*
*     Radar: NEWLINE* ("radar-beta" | "radar-beta:" | "radar-beta" ":") NEWLINE*
*            (TitleAndAccessibilities | "axis" Axis ("," Axis)* | "curve" Curve ("," Curve)*
*            | Option ("," Option)* | NEWLINE)*
*     Axis: ID ("[" STRING "]")?        Curve: ID ("[" STRING "]")? "\{" Entries "\}"
*     Entries: NEWLINE* NumberEntry ("," NEWLINE* NumberEntry)* NEWLINE*
*            | NEWLINE* DetailedEntry ("," NEWLINE* DetailedEntry)* NEWLINE*
*     DetailedEntry: ID ":"? NUMBER     NumberEntry: NUMBER
*     Option: "showLegend" BOOLEAN | "ticks" NUMBER | "max" NUMBER | "min" NUMBER
*            | "graticule" GRATICULE
*     TitleAndAccessibilities: ((ACC_DESCR | ACC_TITLE | TITLE) EOL)+     EOL: NEWLINE+ | EOF
*
* so it accepts and rejects what v12's parser does. The model is then resolved as v12's DB did
* ({@link normalise}); v12's two DB throws are semantic errors with its messages at the curve
* (R-PARSE-4). Unlike v12 the parser
* does not stop at the first error: it reports it, skips to the next line break (past the `}`
* of a curve it was in) and carries on.
*/
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
const OPTIONS = [
	T.ShowLegend,
	T.Ticks,
	T.Max,
	T.Min,
	T.Graticule
];
/** What starts a statement after the header. */
const STARTS = [
	...TEXT,
	T.Axis,
	T.Curve,
	...OPTIONS
];
const DOC = [
	...STARTS,
	Kind.Newline,
	Kind.EOF
];
const HEAD = [
	T.Radar,
	T.RadarBeta,
	T.RadarBetaColon,
	Kind.Newline
];
const LINE_END = [Kind.Newline, Kind.EOF];
const STARTS_SET = kindSet(...STARTS);
/** What line breaks may be followed by, inside a curve's `{ }` and elsewhere (probe lists). */
const BEFORE_ENTRIES = [
	Kind.Newline,
	T.Number,
	T.Id
];
const BEFORE_DETAILED = [Kind.Newline, T.Id];
const BEFORE_NUMBER = [Kind.Newline, T.Number];
const BEFORE_RBRACE = [Kind.Newline, T.RBrace];
/** Tokens that cannot start or continue a name although they look like one (D357). */
const KEYWORD_PREFIX = kindSet(...PREFIX_KEYWORDS.map((k) => k.kind));
/** `a`, `b` or `c`, each in backticks. */
const words = (list) => formatExpected(list.map((w) => `\`${w}\``));
const wordsOf = (kind) => words(PREFIX_KEYWORDS.find((k) => k.kind === kind)?.words ?? []);
/** `circle`, `polygon`, `true`, `false` or `title`. */
const KEYWORD_NAMES = words(PREFIX_KEYWORDS.flatMap((k) => k.words));
/**
* Kinds a probe's cursor follows rather than extends: punctuation, and a label, which its
* closing quote ends (right after `["A"` the parser expects `]`).
*/
const PROBE_FOLLOWS = kindSet(T.Colon, T.Comma, T.LBracket, T.RBracket, T.LBrace, T.RBrace, T.String);
/** Each option keyword's name and the kind of its value. */
const OPTION_OF = {
	[T.ShowLegend]: {
		name: "showLegend",
		value: T.Boolean
	},
	[T.Ticks]: {
		name: "ticks",
		value: T.Number
	},
	[T.Max]: {
		name: "max",
		value: T.Number
	},
	[T.Min]: {
		name: "min",
		value: T.Number
	},
	[T.Graticule]: {
		name: "graticule",
		value: T.GraticuleValue
	}
};
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`radar` (or `radar-beta`)", [
		T.Radar,
		T.RadarBeta,
		T.RadarBetaColon
	]],
	["a statement such as `axis A, B` or `curve c{1, 2}`", [T.Axis, T.Curve]],
	["an option such as `ticks 5` or `showLegend false`", OPTIONS],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["a name such as `A`", [T.Id]],
	["a label such as `[\"Label\"]`", [T.LBracket]],
	["a label in quotes, such as `\"Label\"`", [T.String]],
	["`]`", [T.RBracket]],
	["`{` and the values", [T.LBrace]],
	["a value such as `42` or `3.5`", [T.Number]],
	["`:`", [T.Colon]],
	["`,`", [T.Comma]],
	["`}`", [T.RBrace]],
	[wordsOf(T.Boolean), [T.Boolean]],
	[wordsOf(T.GraticuleValue), [T.GraticuleValue]],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
/** Parse a radar chart. Never throws: problems are error diagnostics. */
function parseRadar(src, options = {}) {
	return new RadarParser(src, options).parse();
}
const GRAMMAR = {
	lex,
	trivia: RADAR_TRIVIA,
	probeFollows: PROBE_FOLLOWS,
	probeMode: /* @__PURE__ */ textProbeMode({
		texts: TEXT_STATEMENTS,
		accDescr: T.AccDescr,
		string: T.String
	}),
	expected: EXPECTED
};
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var RadarParser = class extends RuleParser {
	opts;
	/** Inside the `{ … }` of the curve being read (recovery skips to its `}`). */
	inBraces = false;
	children = [];
	axes = [];
	curves = [];
	/** The last option of each name (v12 `setOptions`). */
	options = /* @__PURE__ */ new Map();
	/** The last in-text value of each (v12's Langium assignments: the last one wins). */
	texts = {
		title: "",
		accTitle: "",
		accDescr: ""
	};
	/** The AST id of the last `title` statement. */
	titleAstId;
	constructor(src, opts) {
		const given = opts.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, opts.probe);
		this.opts = opts;
	}
	parse() {
		this.statement(() => this.header());
		this.document();
		this.unresolved();
		return this.finishModel(this.model(), this.children, this.opts);
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint) {
		if (this.kind() === T.Id) this.accessibilityName(this.range());
		return this.unexpected(want, hint);
	}
	/** Text no token rule matched: an unclosed string, or stray characters. */
	unmatched(where) {
		this.unclosedString(where);
		const text = this.raw();
		let why = "";
		if (text === ";") why = "; `;` does not end a statement in a radar chart: start a new line";
		else if (text === "-" && /[0-9]/.test(this.src.charAt(where.end))) why = "; a radar chart has no negative values";
		else if (/^[0-9.]/.test(text)) why = "; a value is a number such as `42` or `3.5`, with digits on both sides of a `.`";
		else if (text.charCodeAt(0) > 127) why = "; a name is ASCII letters, digits, `_` and `-`";
		this.unexpectedChar(where, text, why);
	}
	/**
	* `accDescr` or `accTitle` read as a name: no `:` after it, or a `{` with no `}` (v12's
	* lexer then has no accessibility token).
	*/
	accessibilityName(where) {
		const word = this.raw();
		if (word !== "accDescr" && word !== "accTitle") return;
		let j = this.i + 1;
		while (this.kind(j) === Kind.Newline) j++;
		accessibilityAsName(this.st.diagnostics, word, this.kind(j) === T.LBrace, where);
		throw STOP;
	}
	failHint(want = []) {
		const k = this.kind();
		const prev = this.kind(this.i - 1);
		if (want.includes(T.Id) && KEYWORD_PREFIX[k] === 1) return this.keywordName(this.i);
		if (k === T.Id && KEYWORD_PREFIX[prev] === 1 && this.glued(this.i - 1)) return this.keywordName(this.i - 1);
		if (k === Kind.Newline && prev === T.Comma && !this.inBraces) return "a list goes on after its `,` on the same line";
		if (k === Kind.Newline && (want.includes(T.LBrace) || want.includes(T.RBracket))) return "a curve's label and `{` go on the line of its name";
		if (k === T.Id && want.includes(T.Number) && /^[0-9]/.test(this.raw())) return "a value is a number such as `42` or `3.5`, with digits on both sides of a `.`";
		if (this.inBraces) return this.explainEntries(want);
		if (this.isHeaderToken(k)) return "a chart has one `radar` (or `radar-beta`), at its start";
	}
	/** Whether the current token is a repeated `radar` or `radar-beta` header keyword. */
	isHeaderToken(k) {
		return k === T.Radar || k === T.RadarBeta || k === T.RadarBetaColon || k === T.Id && this.raw() === "radar";
	}
	/** {@link explain} inside a curve's `{ … }`. */
	explainEntries(want) {
		const k = this.kind();
		const prev = this.kind(this.i - 1);
		if (STARTS_SET[k] === 1 && prev === Kind.Newline) return "the curve's `{` has no `}`";
		if (k === T.Comma && prev === Kind.Newline) return "a line break inside `{ }` may follow a `,`, not come before it";
		if (k === T.Number && want.includes(T.Id) || k === T.Id && want.includes(T.Number)) return "a curve has all positional values (`{1, 2}`) or all `axis: value` pairs (`{A: 1, B: 2}`)";
		if (k === T.Number || k === T.Id) return "separate the values with `,`";
		if (k === T.RBrace) return "a curve has at least one value";
	}
	/** Whether the token at `j` ends where the next one starts. */
	glued(j) {
		return (this.t.end[j] ?? 0) === (this.t.start[j + 1] ?? -1);
	}
	/** D357: v12 reads `circle`, `polygon`, `true`, `false` and `title` before a name. */
	keywordName(j) {
		const word = this.raw(j).trim();
		const whole = this.glued(j) && this.kind(j + 1) === T.Id ? word + this.raw(j + 1) : word;
		return `${whole === word ? `\`${word}\` is a keyword` : `\`${whole}\` starts with the keyword \`${word}\``}, and a name cannot be or start with ${KEYWORD_NAMES}: rename it`;
	}
	/**
	* Skip to the next line break after an error (R-PARSE-4). Inside or at a curve's `{ … }`,
	* skip to its `}` first, unless a line that starts a statement comes before it (the `{` is
	* unclosed); after an error at a line end, skip the next line too unless it starts one.
	*/
	recover() {
		this.probe?.freeze();
		let depth = this.inBraces ? 1 : 0;
		let continued = !this.inBraces && this.kind() === Kind.Newline;
		this.inBraces = false;
		for (;;) {
			const k = this.kind();
			if (k === Kind.EOF) return;
			if (depth > 0 && STARTS_SET[k] === 1 && this.kind(this.i - 1) === Kind.Newline) return;
			if (k === T.LBrace) depth++;
			else if (k === T.RBrace) depth = Math.max(0, depth - 1);
			else if (k === Kind.Newline) {
				let j = this.i;
				while (this.kind(j) === Kind.Newline) j++;
				const starts = STARTS_SET[this.kind(j)] === 1;
				if (depth === 0 && !continued) return;
				if (starts) return;
				continued = false;
				this.i = j;
				continue;
			}
			this.i++;
		}
	}
	/** `NEWLINE* ("radar" | "radar" ":" | "radar-beta" | "radar-beta:" | "radar-beta" ":")` */
	header() {
		this.skipNewlines(HEAD);
		const k = this.kind();
		if (k !== T.Radar && k !== T.RadarBeta && k !== T.RadarBetaColon) this.fail([T.Radar], "a radar chart starts with `radar` or `radar-beta`");
		const range = this.range(this.i++);
		if (k === T.Radar || k === T.RadarBeta) {
			this.tested([T.Colon]);
			if (this.kind() === T.Colon) range.end = this.range(this.i++).end;
		}
		this.st.statement("header", range);
		this.children.push({
			id: "radar",
			type: "Header",
			range
		});
	}
	/** `(TitleAndAccessibilities | "axis" … | "curve" … | Option … | NEWLINE)* EOF` */
	document() {
		this.eachLine(DOC, (k) => {
			if (TEXT.includes(k)) this.text(k);
			else if (k === T.Axis) this.list("axis", () => this.axis(), true);
			else if (k === T.Curve) this.list("curve", () => this.curve(), true);
			else if (OPTIONS.includes(k)) this.list("option", () => this.option(), false);
			else this.fail(DOC);
		});
	}
	/** `keyword item ("," item)*`, or `item ("," item)*` for options (no `keyword`). */
	list(kind, item, keyword) {
		const start = this.range().start;
		if (keyword) this.i++;
		let end = item().end;
		for (;;) {
			this.tested([T.Comma]);
			if (this.kind() !== T.Comma) break;
			this.i++;
			end = item().end;
		}
		this.st.statement(kind, {
			start,
			end
		});
	}
	/** `EOL: NEWLINE+ | EOF` (the loop takes the line breaks after the first). */
	eol() {
		this.tested(LINE_END);
		const k = this.kind();
		if (k === Kind.EOF) return;
		if (k !== Kind.Newline) this.fail(LINE_END, "`title`, `accTitle` and `accDescr` end their line");
		this.i++;
	}
	/** `("[" STRING "]")?`: the label and its markdown-string mark, or nothing. */
	label() {
		this.tested([T.LBracket]);
		if (this.kind() !== T.LBracket) return {};
		this.i++;
		const raw = this.raw(this.expect(T.String));
		this.expect(T.RBracket);
		return isMarkdownString(raw) ? {
			label: stringValue(raw),
			markdown: true
		} : { label: stringValue(raw) };
	}
	/** One more axis or curve, against the node cap. */
	counted(range) {
		const count = this.axes.length + this.curves.length;
		checkLimit(this.st.diagnostics, "maxNodes", count, this.opts.maxNodes, "axes and curves", range);
	}
	/** `Axis: ID ("[" STRING "]")?` */
	axis() {
		const n = this.expect(T.Id);
		const nameRange = this.range(n);
		const name = this.raw(n);
		const label = this.label();
		const range = {
			start: nameRange.start,
			end: this.range(this.i - 1).end
		};
		const base = `axis:${name}`;
		const id = this.id(base);
		const node = {
			id,
			type: "Axis",
			range,
			name,
			nameRange,
			...label
		};
		this.children.push(node);
		this.axes.push(node);
		this.counted(range);
		this.st.symbol(name, "axis", nameRange, id === base ? "def" : "ref");
		return range;
	}
	/** `Curve: ID ("[" STRING "]")? "{" Entries "}"` */
	curve() {
		const n = this.expect(T.Id);
		const nameRange = this.range(n);
		const name = this.raw(n);
		const label = this.label();
		this.expect(T.LBrace);
		this.inBraces = true;
		const id = this.id(`curve:${name}`);
		const children = this.entries(id);
		this.expect(T.RBrace);
		this.inBraces = false;
		const range = {
			start: nameRange.start,
			end: this.range(this.i - 1).end
		};
		const node = {
			id,
			type: "Curve",
			range,
			name,
			nameRange,
			...label,
			children
		};
		this.children.push(node);
		this.curves.push(node);
		this.counted(range);
		this.st.symbol(name, "curve", nameRange, "def");
		return range;
	}
	/**
	* `Entries`: `NEWLINE* E ("," NEWLINE* E)* NEWLINE*`, all `NumberEntry` or all
	* `DetailedEntry`, chosen by the first.
	*/
	entries(curve) {
		this.skipNewlines(BEFORE_ENTRIES);
		this.tested([T.Number, T.Id]);
		const first = this.kind();
		if (first !== T.Number && first !== T.Id) this.fail([T.Number, T.Id]);
		const detailed = first === T.Id;
		const out = [];
		const mentions = /* @__PURE__ */ new Map();
		for (;;) {
			out.push(detailed ? this.detailedEntry(curve, mentions) : this.numberEntry(curve, out.length));
			this.tested([
				T.Comma,
				Kind.Newline,
				T.RBrace
			]);
			if (this.kind() !== T.Comma) break;
			this.i++;
			this.skipNewlines(detailed ? BEFORE_DETAILED : BEFORE_NUMBER);
		}
		this.skipNewlines(BEFORE_RBRACE);
		return out;
	}
	/** `NumberEntry: NUMBER` */
	numberEntry(curve, k) {
		const v = this.expect(T.Number);
		const valueRange = this.range(v);
		return {
			id: `${curve}#${k}`,
			type: "Entry",
			range: { ...valueRange },
			value: Number(this.raw(v)),
			valueRange
		};
	}
	/** `DetailedEntry: ID ":"? NUMBER` */
	detailedEntry(curve, mentions) {
		const a = this.expect(T.Id);
		const axisRange = this.range(a);
		const axis = this.raw(a);
		this.tested([T.Colon, T.Number]);
		if (this.kind() === T.Colon) this.i++;
		const v = this.expect(T.Number);
		const valueRange = this.range(v);
		const n = (mentions.get(axis) ?? 0) + 1;
		mentions.set(axis, n);
		this.st.symbol(axis, "axis", axisRange, "ref");
		return {
			id: `${curve}>${axis}${n === 1 ? "" : `@${n}`}`,
			type: "Entry",
			range: {
				start: axisRange.start,
				end: valueRange.end
			},
			axis,
			axisRange,
			value: Number(this.raw(v)),
			valueRange
		};
	}
	/** `Option: "showLegend" BOOLEAN | "ticks" NUMBER | … | "graticule" GRATICULE` */
	option() {
		this.tested(OPTIONS);
		const of = OPTION_OF[this.kind()];
		if (!of) this.fail(OPTIONS);
		const { name, value: valueKind } = of;
		const start = this.range(this.i++).start;
		const v = this.expect(valueKind);
		const valueRange = this.range(v);
		const image = this.raw(v);
		let value = image;
		if (valueKind === T.Number) value = Number(image);
		else if (valueKind === T.Boolean) value = image === "true";
		const range = {
			start,
			end: valueRange.end
		};
		const node = {
			id: this.id(`opt:${name}`),
			type: "Option",
			range,
			name,
			value,
			valueRange
		};
		this.children.push(node);
		this.options.set(name, node);
		return range;
	}
	/** `(ACC_DESCR | ACC_TITLE | TITLE) EOL` */
	text(k) {
		const j = this.i++;
		const { type, word: kind } = TEXT_STATEMENTS[k] ?? TITLE_STATEMENT;
		const range = withoutIndent(this.src, this.range(j));
		const text = this.texts[kind] = textValue(type, this.raw(j));
		const id = this.id(kind);
		if (type === "Title") this.titleAstId = id;
		this.children.push({
			id,
			type,
			range,
			text
		});
		this.st.statement(kind, range);
		this.eol();
	}
	/**
	* D358: an entry naming no axis is an unresolved reference. The service has no role for one,
	* so it gets no symbol (no definition, references or rename; `RADAR_UNKNOWN_AXIS` says why).
	* Run after the parse: axes declared after a curve still resolve its entries.
	*/
	unresolved() {
		const names = new Set(this.axes.map((a) => a.name));
		const { symbols } = this.st;
		let k = 0;
		for (const s of symbols) if (s.kind !== "axis" || names.has(s.name)) symbols[k++] = s;
		symbols.length = k;
	}
	model() {
		const { diagnostics } = this.st;
		const resolved = normalise({
			src: this.src,
			axes: this.axes,
			curves: this.curves,
			options: this.options,
			title: this.texts.title,
			titleAstId: this.titleAstId,
			accTitle: this.texts.accTitle,
			accDescr: this.texts.accDescr,
			frontMatterTitle: this.pre.frontMatter?.title
		}, diagnostics);
		diagnostics.list.sort((x, y) => x.range.start - y.range.start);
		const warnings = diagnostics.list.filter((d) => d.severity === "warning");
		return Object.freeze({
			...resolved,
			warnings: Object.freeze(warnings)
		});
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/parser/detect.js
/**
* Radar detection (`/^\s*radar(?:-beta|(?![\w-]))/` after the front matter, with directives and
* `%%` comments removed, case-sensitive, D946). Both `radar` and `radar-beta` (with or without
* `:`) are detected; bare `radar` requires a word/hyphen boundary so `radarx` is not detected,
* while `radar-beta` keeps v12's unguarded prefix match (`radar-betax` is detected and rejected
* by the parser).
*/
const WORD_OR_DASH = /[\w-]/;
function detectRadar(src, pre = preprocess(src)) {
	const start = diagramStart(src, pre);
	if (src.startsWith("radar-beta", start)) return true;
	return src.startsWith("radar", start) && !WORD_OR_DASH.test(src.charAt(start + 5));
}
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178, D355): the title,
* each axis label, and each curve's legend label under `showLegend`, as written.
*/
function radarLabels(model) {
	return [
		...model.title === void 0 ? [] : [model.title],
		...model.axes.map((a) => a.label),
		...model.options.showLegend ? model.curves.map((c) => c.label) : []
	];
}
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/render/paint.js
/**
* `currentColor`, as core's DSL: past the end of a palette (an author's shorter list), and for
* a paint nothing drawn uses, so that its alias is not declared.
*/
const CURRENT_COLOR = "currentColor";
/**
* Every paint the chart uses, read before the root is written so that it declares their
* aliases: only the ones something drawn uses.
*/
function paints(theme, layout) {
	const scale = theme.palette("cScale");
	const anyText = layout.title !== void 0 || layout.spokes.length > 0 || layout.legend.length > 0;
	return {
		slot: (s) => scale[s] ?? CURRENT_COLOR,
		axis: layout.spokes.length > 0 ? theme.color("radarAxisColor") : CURRENT_COLOR,
		graticule: layout.rings.length > 0 ? theme.color("radarGraticuleColor") : CURRENT_COLOR,
		curveOpacity: theme.number("radarCurveOpacity"),
		graticuleOpacity: theme.number("radarGraticuleOpacity"),
		text: anyText ? theme.color("textColor") : CURRENT_COLOR
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out radar chart. */
function renderRadar(model, layout, ctx, w) {
	const paint = paints(ctx.theme, layout);
	openRoot(model, layout, ctx, w);
	drawRings(layout, paint, w);
	drawSpokes(layout, paint, w);
	drawCurves(layout, paint, w);
	drawLegend(layout, paint, w);
	if (layout.title) {
		const ast = model.titleAstId;
		w.label(layout.title.text, centreX(layout.title), centreY(layout.title), {
			class: "radarTitle",
			"data-id": ast,
			"data-ast": ast,
			fill: paint.text,
			"font-size": layout.fonts.title.size
		});
	}
	w.close();
}
const flat = (points) => points.flatMap((p) => [p.x, p.y]);
/** v12 `drawGraticule`: a circle or a polygon per ring, filled at `radarGraticuleOpacity`. */
function drawRings(layout, paint, w) {
	const { center } = layout;
	const attrs = {
		class: "radarGraticule",
		fill: paint.graticule,
		"fill-opacity": paint.graticuleOpacity,
		stroke: paint.graticule,
		"stroke-width": layout.strokes.graticule
	};
	for (const ring of layout.rings) if (ring.points.length === 0) w.leaf("circle", {
		...attrs,
		cx: center.x,
		cy: center.y,
		r: ring.radius
	});
	else w.leaf("polygon", {
		...attrs,
		points: flat(ring.points)
	});
}
/** v12 `drawAxes`: per axis a `<g>` with its line from the centre and its label. */
function drawSpokes(layout, paint, w) {
	const { center } = layout;
	for (const spoke of layout.spokes) {
		w.open("g", {
			"data-id": spoke.ast,
			"data-ast": spoke.ast
		});
		w.leaf("line", {
			class: "radarAxisLine",
			x1: center.x,
			y1: center.y,
			x2: spoke.end.x,
			y2: spoke.end.y,
			stroke: paint.axis,
			"stroke-width": layout.strokes.axis
		});
		w.label(spoke.label.text, centreX(spoke.label), centreY(spoke.label), {
			class: "radarAxisLabel",
			fill: paint.text,
			"font-size": layout.fonts.axis.size
		});
		w.close();
	}
}
/**
* The path data of a closed curve under a `circle` graticule (v12 `closedRoundCurve`): `M` to
* the first point, one `C` per segment, `Z`.
*/
function curvePath(points, segments, path) {
	const first = points[0];
	path.moveTo(first.x, first.y);
	for (const { c1, c2, to } of segments) path.curveTo(c1.x, c1.y, c2.x, c2.y, to.x, to.y);
	return path.close().done();
}
/** v12 `drawCurves`: each drawn curve as a closed round path (`circle`) or a polygon. */
function drawCurves(layout, paint, w) {
	for (const curve of layout.curves) {
		const fill = paint.slot(curve.slot);
		const attrs = {
			class: `radarCurve-${curve.slot}`,
			"data-id": curve.ast,
			"data-ast": curve.ast,
			fill,
			"fill-opacity": paint.curveOpacity,
			stroke: fill,
			"stroke-width": layout.strokes.curve
		};
		if (layout.graticule === "circle") w.leaf("path", {
			...attrs,
			d: curvePath(curve.points, curve.segments, w.path())
		});
		else w.leaf("polygon", {
			...attrs,
			points: flat(curve.points)
		});
	}
}
/** v12 `drawLegend`: one row per curve, a swatch and its left-aligned label. */
function drawLegend(layout, paint, w) {
	for (const row of layout.legend) {
		const fill = paint.slot(row.slot);
		w.open("g", { "data-id": row.ast });
		w.leaf("rect", {
			class: `radarLegendBox-${row.slot}`,
			"data-id": row.ast,
			...row.swatch,
			fill,
			"fill-opacity": paint.curveOpacity,
			stroke: fill
		});
		w.label({
			...row.label.text,
			left: true
		}, centreX(row.label), centreY(row.label), {
			class: "radarLegendText",
			fill: paint.text,
			"font-size": layout.fonts.legend.size
		});
		w.close();
	}
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot(model, layout, ctx, w) {
	const { theme, config } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "radar",
		viewBox: layout.bounds,
		maxWidth: radarUseMaxWidth(config.radar),
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/theme/generated/variables.js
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
/** The diagram's theme variables, for `DiagramThemeTable.vars`: `THEME_VARIABLES` without `usedBy`. */
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("radarAxisColor rda color axisColor radarAxisStrokeWidth raw length axisStrokeWidth radarAxisLabelFontSize ral length axisLabelFontSize radarCurveOpacity rco opacity curveOpacity radarCurveStrokeWidth rcw length curveStrokeWidth radarGraticuleColor rgc color graticuleColor radarGraticuleOpacity rgo opacity graticuleOpacity radarGraticuleStrokeWidth rgw length graticuleStrokeWidth radarLegendBoxSize rlb length legendBoxSize radarLegendFontSize rlf length legendFontSize");
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/theme/table.js
/** v12's `radar` theme block (`theme-default.js:342-354`), the same in every theme that has one. */
const V12_RADAR = {
	values: { radarGraticuleColor: "#DEDEDE" },
	tokens: {
		radarAxisStrokeWidth: 2,
		radarAxisLabelFontSize: 12,
		radarCurveOpacity: .5,
		radarCurveStrokeWidth: 2,
		radarGraticuleOpacity: .3,
		radarGraticuleStrokeWidth: 1,
		radarLegendBoxSize: 12,
		radarLegendFontSize: 12
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/plugin.js
/**
* The radar chart plugin (DESIGN §12.1, spec #422): `layoutKind: 'custom'` with its own
* `RadarLayout`. `parse` takes the whole source; `layout` measures and places everything on
* v12's canvas; `render` writes the whole `<svg>` document. Text output loads separately (D931).
*
* `theme` is radar's own table (`theme/table.ts`, D322, D331) over the ten `radar*` variables of
* `theme/vocabulary.ts`. The registry loads it from the package's `mermaid` manifest (#449);
* `configDefaults` are the `radar` section's generated defaults.
*/
const radar = {
	id: "radar",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: radarConfigDefaults,
	detector: (text) => detectRadar(text),
	parse: (text, ctx) => parseRadar(text, {
		preprocessed: ctx.preprocessed,
		maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
	}),
	labels: radarLabels,
	layout: (model, ctx) => layoutRadar(model, ctx),
	render: (model, layout, ctx, w) => renderRadar(model, layout, ctx, w),
	theme: {
		section: "radar",
		vars: THEME_VARIABLE_TABLE,
		rules: { light: { radarAxisColor: "lineColor" } },
		families: {
			classic: V12_RADAR,
			redux: V12_RADAR,
			neo: V12_RADAR,
			indigo: { fallback: "redux" }
		}
	}
};
export { radar };
