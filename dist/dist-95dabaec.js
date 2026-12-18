import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { a as configRanges, t as NON_NEGATIVE, u as shownValue } from "./readers-92d20c5a.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { c as idEscaper, r as STOP } from "./support-37177b07.js";
import { a as parseWarnings, r as finishDocument } from "./document-2487827c.js";
import { n as span, r as trimmed } from "./facet-4a4d427d.js";
import { n as decodePlaceholders } from "./support-4e1e1558.js";
import { t as TableParser } from "./preamble-b755c718.js";
import { a as code, b as wordThen, d as lexTable, f as lineEnd, g as run, h as rule, i as char, m as outerRanges, n as anyComment, o as comment, p as literal, r as blanks, s as commentAfter, t as A, u as keyword, v as tableGrammar, y as until } from "./table-ee288110.js";
import { n as tokenValue, r as v12Text, t as tokenText } from "./v12-text-fd93d336.js";
import { a as isWord, i as isSpace, n as isDigit } from "./word-space-9a1d88ed.js";
import { a as transforms, o as translate, r as rotate } from "./path-ffe3e0d9.js";
import { s as openSvgRoot } from "./document-186fb429.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { c as checkColor } from "./style-6f851805.js";
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/generated/config-defaults.js
/** Defaults of the `quadrantChart` config section. */
const quadrantChartConfigDefaults = {
	"useMaxWidth": true,
	"chartWidth": 500,
	"chartHeight": 500,
	"titleFontSize": 20,
	"titlePadding": 10,
	"quadrantPadding": 5,
	"xAxisLabelPadding": 5,
	"yAxisLabelPadding": 5,
	"xAxisLabelFontSize": 16,
	"yAxisLabelFontSize": 16,
	"quadrantLabelFontSize": 16,
	"quadrantTextTopPadding": 5,
	"pointTextPadding": 5,
	"pointLabelFontSize": 12,
	"pointRadius": 5,
	"xAxisPosition": "top",
	"yAxisPosition": "left",
	"quadrantInternalBorderStrokeWidth": 1,
	"quadrantExternalBorderStrokeWidth": 2
};
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/layout/layout.js
const NO_TEXT = {
	text: "",
	markdown: false
};
/** Fraction of its allocated span an axis or quadrant label may fill before wrapping (D809). */
const WRAP_RATIO = .9;
function square(c, xAxisSide, showXAxis, showYAxis, showTitle) {
	const xAxisSpace = showXAxis ? c.xAxisLabelPadding * 2 + c.xAxisLabelFontSize : 0;
	const yAxisSpace = showYAxis ? c.yAxisLabelPadding * 2 + c.yAxisLabelFontSize : 0;
	const xTop = xAxisSide === "top" ? xAxisSpace : 0;
	const xBottom = xAxisSide === "bottom" ? xAxisSpace : 0;
	const yLeft = c.yAxisPosition === "left" ? yAxisSpace : 0;
	const yRight = c.yAxisPosition === "right" ? yAxisSpace : 0;
	const titleSpace = showTitle ? c.titleFontSize + c.titlePadding * 2 : 0;
	return {
		left: c.quadrantPadding + yLeft,
		top: c.quadrantPadding + xTop + titleSpace,
		width: Math.max(0, c.chartWidth - c.quadrantPadding * 2 - yLeft - yRight),
		height: Math.max(0, c.chartHeight - c.quadrantPadding * 2 - xTop - xBottom - titleSpace),
		titleSpace
	};
}
/** v12's `getQuadrants`: q1 top right, q2 top left, q3 bottom left, q4 bottom right. */
function quadrants(model, c, s, hasPoints) {
	const halfW = s.width / 2;
	const halfH = s.height / 2;
	return [
		[s.left + halfW, s.top],
		[s.left, s.top],
		[s.left, s.top + halfH],
		[s.left + halfW, s.top + halfH]
	].map(([x, y], i) => {
		const label = model.quadrants[i];
		return {
			quadrant: i + 1,
			...label ? { ast: label.ast } : {},
			x,
			y,
			width: halfW,
			height: halfH,
			text: {
				label: label ? {
					text: label.text,
					markdown: label.markdown
				} : NO_TEXT,
				x: x + halfW / 2,
				y: hasPoints ? y + c.quadrantTextTopPadding : y + halfH / 2,
				fontSize: c.quadrantLabelFontSize,
				anchor: "middle",
				baseline: hasPoints ? "hanging" : "middle",
				rotation: 0,
				wrapWidth: halfW * WRAP_RATIO
			}
		};
	});
}
/** v12's `getBorders`: the outer lines meet at the corners by overhanging half their stroke. */
function borders(c, s) {
	const half = c.quadrantExternalBorderStrokeWidth / 2;
	const right = s.left + s.width;
	const bottom = s.top + s.height;
	const midX = s.left + s.width / 2;
	const midY = s.top + s.height / 2;
	const external = (x1, y1, x2, y2) => ({
		kind: "external",
		x1,
		y1,
		x2,
		y2,
		strokeWidth: c.quadrantExternalBorderStrokeWidth
	});
	const internal = (x1, y1, x2, y2) => ({
		kind: "internal",
		x1,
		y1,
		x2,
		y2,
		strokeWidth: c.quadrantInternalBorderStrokeWidth
	});
	return [
		external(s.left - half, s.top, right + half, s.top),
		external(right, s.top + half, right, bottom - half),
		external(s.left - half, bottom, right + half, bottom),
		external(s.left, s.top + half, s.left, bottom - half),
		internal(midX, s.top + half, midX, bottom - half),
		internal(s.left + half, midY, right - half, midY)
	];
}
/** The degrees v12 turns y-axis labels by. */
const Y_LABEL_ROTATION = -90;
/** A label v12 shows: one with text. */
const shown = (t) => !!t?.text;
function xAxisLabels(x, c, s, xAxisSide, out) {
	const halfW = s.width / 2;
	const middle = shown(x.end);
	const wrapWidth = (middle ? halfW : s.width) * WRAP_RATIO;
	const y = xAxisSide === "top" ? c.xAxisLabelPadding + s.titleSpace : c.xAxisLabelPadding + s.top + s.height + c.quadrantPadding;
	const at = (label, end, from) => ({
		axis: "x",
		end,
		side: xAxisSide,
		ast: end === "end" ? `${x.ast}/end` : x.ast,
		text: {
			label,
			x: from + (middle ? halfW / 2 : 0),
			y,
			fontSize: c.xAxisLabelFontSize,
			anchor: middle ? "middle" : "start",
			baseline: "hanging",
			rotation: 0,
			wrapWidth
		}
	});
	if (shown(x.start)) out.push(at(x.start, "start", s.left));
	if (shown(x.end)) out.push(at(x.end, "end", s.left + halfW));
}
function yAxisLabels(y, c, s, out) {
	const halfH = s.height / 2;
	const middle = shown(y.end);
	const wrapWidth = (middle ? halfH : s.height) * WRAP_RATIO;
	const xAt = c.yAxisPosition === "left" ? c.yAxisLabelPadding : c.yAxisLabelPadding + s.left + s.width + c.quadrantPadding;
	const at = (label, end, from) => ({
		axis: "y",
		end,
		side: c.yAxisPosition,
		ast: end === "end" ? `${y.ast}/end` : y.ast,
		text: {
			label,
			x: xAt,
			y: from - (middle ? halfH / 2 : 0),
			fontSize: c.yAxisLabelFontSize,
			anchor: middle ? "middle" : "start",
			baseline: "hanging",
			rotation: Y_LABEL_ROTATION,
			wrapWidth
		}
	});
	if (shown(y.start)) out.push(at(y.start, "start", s.top + s.height));
	if (shown(y.end)) out.push(at(y.end, "end", s.top + halfH));
}
/**
* v12's `getAxisLabels`. With an end label, both labels are centred in their halves; a lone start
* label is start-anchored at the square's edge. Each axis label wraps at 90% of its span (D809).
*/
function axisLabels(model, c, s, xAxisSide) {
	const out = [];
	if (model.xAxis) xAxisLabels(model.xAxis, c, s, xAxisSide, out);
	if (model.yAxis) yAxisLabels(model.yAxis, c, s, out);
	return out;
}
/**
* A lexed coordinate as v12's d3 scale read it (`+text`), or NaN. The lexer lets `0x5` (5) and
* `0a5` (NaN) through; neither is in [0, 1].
*/
function coordinate$1(text) {
	const v = text.trim() === "" ? NaN : Number(text);
	return v >= 0 && v <= 1 ? v : NaN;
}
/** d3's `scaleLinear().domain([0, 1]).range([a, b])`, as v12 used it. */
const scale = (a, b, t) => a * (1 - t) + b * t;
/** A colour as written, with the `#` v12 let authors leave out (D235). */
const hex = (colour) => colour.startsWith("#") ? colour : `#${colour}`;
/** v12's `getQuadrantPoints`; a point whose coordinates are not in [0, 1] is left out (D226). */
function points(model, c, s, warn) {
	const out = [];
	for (const p of model.points) {
		const tx = coordinate$1(p.x);
		const ty = coordinate$1(p.y);
		if (Number.isNaN(tx) || Number.isNaN(ty)) {
			warn?.(invalid$1(p));
			continue;
		}
		const style = {
			...p.className === void 0 ? void 0 : model.classes.get(p.className)?.styles,
			...p.styles
		};
		const cx = scale(s.left, s.left + s.width, tx);
		const cy = scale(s.top + s.height, s.top, ty);
		out.push({
			ast: p.ast,
			cx,
			cy,
			radius: style.radius ?? c.pointRadius,
			...style.color === void 0 ? {} : { fill: hex(style.color) },
			...style.strokeColor === void 0 ? {} : { stroke: hex(style.strokeColor) },
			strokeWidth: style.strokeWidth ?? 0,
			text: {
				label: p.label,
				x: cx,
				y: cy + c.pointTextPadding,
				fontSize: c.pointLabelFontSize,
				anchor: "middle",
				baseline: "hanging",
				rotation: 0
			}
		});
	}
	return out;
}
const invalid$1 = (p) => ({
	code: "QUADRANT_POINT_INVALID",
	message: `Left out point "${p.label.text}": its coordinates [${p.x}, ${p.y}] are not numbers from 0 to 1`,
	astIds: [p.ast]
});
/**
* Lay out `model` with the resolved `quadrantChart` options `config`. `warn` gets one
* `QUADRANT_POINT_INVALID` per point left out (D226).
*/
function layoutQuadrant(model, config, warn) {
	const hasPoints = model.points.length > 0;
	const showXAxis = shown(model.xAxis?.start) || shown(model.xAxis?.end);
	const showYAxis = shown(model.yAxis?.start) || shown(model.yAxis?.end);
	const title = model.title ?? "";
	const showTitle = title !== "";
	const xAxisSide = hasPoints ? "bottom" : config.xAxisPosition;
	const s = square(config, xAxisSide, showXAxis, showYAxis, showTitle);
	return {
		width: config.chartWidth,
		height: config.chartHeight,
		quadrants: quadrants(model, config, s, hasPoints),
		borders: borders(config, s),
		axisLabels: axisLabels(model, config, s, xAxisSide),
		points: points(model, config, s, warn),
		...showTitle ? { title: {
			...model.titleAst === void 0 ? {} : { ast: model.titleAst },
			label: {
				text: title,
				markdown: false
			},
			x: config.chartWidth / 2,
			y: config.titlePadding,
			fontSize: config.titleFontSize,
			anchor: "middle",
			baseline: "hanging",
			rotation: 0
		} } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/config.js
const NUMBERS = [
	"chartWidth",
	"chartHeight",
	"titleFontSize",
	"titlePadding",
	"quadrantPadding",
	"xAxisLabelPadding",
	"yAxisLabelPadding",
	"xAxisLabelFontSize",
	"yAxisLabelFontSize",
	"quadrantLabelFontSize",
	"quadrantTextTopPadding",
	"pointTextPadding",
	"pointLabelFontSize",
	"pointRadius",
	"quadrantInternalBorderStrokeWidth",
	"quadrantExternalBorderStrokeWidth"
];
/** The sides each axis can take (the schema's enums). */
const SIDES = {
	xAxisPosition: ["top", "bottom"],
	yAxisPosition: ["left", "right"]
};
const DEFAULTS = quadrantChartConfigDefaults;
const invalid = (key, value, wants, used) => ({
	code: "QUADRANT_CONFIG_INVALID",
	message: `quadrantChart.${key} is ${shownValue(value)}, not ${wants}; using the default ${shownValue(used)}`
});
/** The layout's options from the resolved `quadrantChart` section, each checked. */
function quadrantLayoutConfig(section, warn) {
	const out = { ...DEFAULTS };
	const given = section ?? {};
	const set = (key) => Object.hasOwn(given, key) && given[key] !== void 0;
	const number = configRanges("quadrantChart", "QUADRANT_CONFIG_INVALID", given, warn);
	for (const key of NUMBERS) out[key] = number(key, DEFAULTS[key], NON_NEGATIVE);
	for (const [key, sides] of Object.entries(SIDES)) {
		if (!set(key)) continue;
		const v = given[key];
		if (typeof v === "string" && sides.includes(v)) out[key] = v;
		else warn(invalid(key, v, sides.map((s) => `"${s}"`).join(" or "), out[key]));
	}
	return out;
}
const T = {
	/** `quadrantChart`, with the spaces around it (`" "*"quadrantChart"" "*`). */
	Quadrant: 16,
	/** `title` (a keyword: `title\b`). */
	Title: 17,
	/** The rest of the line after `title`, as written (leading blanks and `%%` included). */
	TitleValue: 18,
	/** `accTitle:` with the blanks around the colon. */
	AccTitle: 19,
	AccTitleValue: 20,
	/** `accDescr:` with the blanks around the colon. */
	AccDescr: 21,
	AccDescrValue: 22,
	/** `accDescr {` (jison returns no token for it). */
	AccDescrMultiline: 23,
	AccDescrMultilineValue: 24,
	/** The `}` closing `accDescr {` (jison returns no token for it). */
	AccDescrMultilineEnd: 25,
	/** `x-axis`, with the spaces around it. */
	XAxis: 26,
	/** `y-axis`, with the spaces around it. */
	YAxis: 27,
	/** `-->` (two or more dashes), with the spaces around it. */
	AxisTextDelimiter: 28,
	Quadrant1: 29,
	Quadrant2: 30,
	Quadrant3: 31,
	Quadrant4: 32,
	/** `classDef` (a keyword: `classDef\b`). */
	ClassDef: 33,
	/** The opening quote and backtick of a markdown string (jison returns no token for it). */
	MdStringStart: 34,
	MdStr: 35,
	/** The closing backtick and quote of a markdown string (jison returns no token for it). */
	MdStringEnd: 36,
	/** The opening `"` of a string (jison returns no token for it). */
	StringStart: 37,
	Str: 38,
	/** The closing `"` of a string (jison returns no token for it). */
	StringEnd: 39,
	/** `:::` (jison returns no token for it). */
	ClassMarker: 40,
	/** The class name after `:::` (`\w+`). */
	ClassName: 41,
	/** `:` and `[`, with the blanks (line breaks too) around them. */
	PointStart: 42,
	/** The x coordinate, `(1)|(0(.\d+)?)` with the `.` unescaped. */
	PointX: 43,
	/** The `,` between the coordinates, with its blanks (jison returns no token for it). */
	PointComma: 44,
	PointY: 45,
	/** The closing `]` and the blanks around it (jison returns no token for it). */
	PointEnd: 46,
	Alpha: 47,
	/** A run of non-ASCII UTF-16 code units (`[^\x00-\x7F]+`). */
	UnicodeText: 48,
	Colon: 49,
	Plus: 50,
	Comma: 51,
	Equals: 52,
	Mult: 53,
	/** `#` (jison's `BRKT`). */
	Brkt: 54,
	Underscore: 55,
	Dot: 56,
	Amp: 57,
	Minus: 58,
	Num: 59,
	/** One `\s` character that no earlier rule took. */
	Space: 60,
	Semi: 61,
	Punctuation: 62,
	/** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
	Eof: 63
};
T.Quadrant, T.Title, T.TitleValue, T.AccTitle, T.AccTitleValue, T.AccDescr, T.AccDescrValue, T.AccDescrMultilineValue, T.XAxis, T.YAxis, T.AxisTextDelimiter, T.Quadrant1, T.Quadrant2, T.Quadrant3, T.Quadrant4, T.ClassDef, T.MdStr, T.Str, T.ClassName, T.PointStart, T.PointX, T.PointY, T.Alpha, T.UnicodeText, T.Colon, T.Plus, T.Comma, T.Equals, T.Mult, T.Brkt, T.Underscore, T.Dot, T.Amp, T.Minus, T.Num, T.Space, T.Semi, T.Punctuation, T.Eof, Kind.Newline, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/parser/lexer.js
/**
* Quadrant lexer: v12's `quadrant.jison` lexer rules ({@link RULES}, one per jison rule, in
* jison's order), run by the shared table lexer on exactly the text v12's lexer saw
* (`v12Text`), with every token mapped back to its source range (DESIGN §4.3). The source is
* never rewritten. Comments and directives v12 removed before lexing, and the `%%` comments
* jison's own rules skip, are trivia tokens with their own ranges, in source order.
*
* jison semantics kept: per start condition (all exclusive, `%x`), the first rule that matches
* wins (no longest match); the lexer is case-insensitive (ASCII letters only); bare word
* literals (`title`, `classDef`) end in `\b`, padded and regex keywords do not; a rule without a
* token still writes a v13 token for its match (`"`, `:::`, …; the gate leaves them out); at the
* end of the text the rules are tried once more (`<<EOF>>`, empty values), then lexing stops.
* Where jison would throw, v13 writes one `Error` token (zero-width before a line break, else
* one code point), resets to the initial state and carries on (for recovery).
*
* Every scan is linear in the text it consumes (R-PARSE-7): a rule that starts with a blank run
* and fails remembers the run's end, so the blanks after it fail at once (pitfall 5).
*/
/** Start conditions of quadrant.jison (all exclusive). */
const S = {
	INITIAL: 0,
	title: 1,
	acc_title: 2,
	acc_descr: 3,
	acc_descr_multiline: 4,
	md_string: 5,
	string: 6,
	class_name: 7,
	point_start: 8,
	point_x: 9,
	point_y: 10
};
/** Start condition names by number, for the probe's lexer mode (jison's names). */
const S_NAMES = Object.keys(S);
/**
* Word kinds: a cursor right after one extends it (`title¦`, `tit¦`), so the probe's mode there
* is that of the step that lexed it, not of the next step (`title`'s value).
*/
const WORD_KINDS = [
	T.Title,
	T.ClassDef,
	T.Alpha,
	T.Num,
	T.UnicodeText,
	T.ClassName
];
const DOLLAR = 36;
const APOSTROPHE = 39;
/** End of the run of U+0020 from `p` (`" "*`). */
function spaces(x, p) {
	let j = p;
	while (j < x.n && x.text.charCodeAt(j) === 32) j++;
	return j;
}
/** `" "*"word"" "*`. */
const padded = (word) => (x, p) => {
	const e = literal(x, word, spaces(x, p));
	return e < 0 ? -1 : spaces(x, e);
};
/** Two characters. */
const pair = (a, b) => (x, p) => code(x, p) === a && code(x, p + 1) === b ? p + 2 : -1;
/** What a regex `.` matches: anything but a line terminator. */
const isDotChar = (c) => c !== 10 && c !== 13 && c !== 8232 && c !== 8233;
/** `(1)|(0(.\d+)?)`: the `.` is any character but a line terminator. */
function coordinate(x, p) {
	const c = code(x, p);
	if (c === 49) return p + 1;
	if (c !== 48) return -1;
	if (p + 1 < x.n && isDotChar(code(x, p + 1)) && isDigit(code(x, p + 2))) {
		let j = p + 3;
		while (j < x.n && isDigit(code(x, j))) j++;
		return j;
	}
	return p + 1;
}
/** `" "*\-\-+\>" "*`. */
function delimiter(x, p) {
	const s = spaces(x, p);
	let j = s;
	while (j < x.n && code(x, j) === 45) j++;
	if (j - s < 2 || code(x, j) !== 62) return -1;
	return spaces(x, j + 1);
}
/**
* The end of `" "*\-*` from `p`: a failed {@link delimiter} fails from every start before it
* (not at it: a new `" "*` run may start there).
*/
function spacesThenDashes(x, p) {
	let j = spaces(x, p);
	while (j < x.n && code(x, j) === 45) j++;
	return j;
}
/** `\s*\:\s*\[\s*`. */
function pointStart(x, p) {
	const a = blanks(x, p);
	if (code(x, a) !== 58) return -1;
	const b = blanks(x, a + 1);
	return code(x, b) === 91 ? blanks(x, b + 1) : -1;
}
/** `\s*c\s*` (with `c` `,`) or `\s*c" "*` (with `c` `]`). */
const around = (c, after) => (x, p) => {
	const a = blanks(x, p);
	return code(x, a) === c ? after(x, a + 1) : -1;
};
const isAsciiLetter = (c) => c >= 65 && c <= 90 || c >= 97 && c <= 122;
const isNewline = (c) => c === 10 || c === 13;
/**
* jison's `PUNCTUATION` class: `!`, `"`, `#`, `$`, `%`, `&`, `'`, `*`, `+`, `,`, `-`, `.`, the
* backtick, `?`, the backslash, `_` and `/`.
*/
function isPunctuation(c) {
	return c === 33 || c === 34 || c === 35 || c === DOLLAR || c === 37 || c === 38 || c === APOSTROPHE || c === 42 || c === 43 || c === 44 || c === 45 || c === 46 || c === 96 || c === 63 || c === 92 || c === 95 || c === 47;
}
/** The rules of quadrant.jison; index = jison rule number (from 0). */
const RULES = [
	rule(comment, Kind.Comment),
	rule(commentAfter, Kind.Comment),
	rule(run(isNewline), Kind.Newline),
	rule(anyComment, Kind.Comment),
	rule(keyword("title"), T.Title, A.begin, S.title),
	rule(lineEnd, T.TitleValue, A.pop),
	rule(wordThen("acctitle", 58), T.AccTitle, A.begin, S.acc_title),
	rule(lineEnd, T.AccTitleValue, A.pop),
	rule(wordThen("accdescr", 58), T.AccDescr, A.begin, S.acc_descr),
	rule(lineEnd, T.AccDescrValue, A.pop),
	rule(wordThen("accdescr", 123), T.AccDescrMultiline, A.begin, S.acc_descr_multiline),
	rule(char(125), T.AccDescrMultilineEnd, A.pop),
	rule((x, p) => until(x, "}", p), T.AccDescrMultilineValue),
	rule(padded("x-axis"), T.XAxis, A.none, S.INITIAL, spaces),
	rule(padded("y-axis"), T.YAxis, A.none, S.INITIAL, spaces),
	rule(delimiter, T.AxisTextDelimiter, A.none, S.INITIAL, spacesThenDashes),
	rule(padded("quadrant-1"), T.Quadrant1, A.none, S.INITIAL, spaces),
	rule(padded("quadrant-2"), T.Quadrant2, A.none, S.INITIAL, spaces),
	rule(padded("quadrant-3"), T.Quadrant3, A.none, S.INITIAL, spaces),
	rule(padded("quadrant-4"), T.Quadrant4, A.none, S.INITIAL, spaces),
	rule(keyword("classdef"), T.ClassDef),
	rule(pair(34, 96), T.MdStringStart, A.begin, S.md_string),
	rule(run((c) => c !== 96 && c !== 34), T.MdStr),
	rule(pair(96, 34), T.MdStringEnd, A.pop),
	rule(char(34), T.StringStart, A.begin, S.string),
	rule(char(34), T.StringEnd, A.pop),
	rule((x, p) => until(x, "\"", p), T.Str),
	rule((x, p) => code(x, p) === 58 && code(x, p + 1) === 58 && code(x, p + 2) === 58 ? p + 3 : -1, T.ClassMarker, A.begin, S.class_name),
	rule(run(isWord), T.ClassName, A.pop),
	rule(pointStart, T.PointStart, A.begin, S.point_start, blanks),
	rule(coordinate, T.PointX, A.begin, S.point_x),
	rule(around(93, spaces), T.PointEnd, A.pop),
	rule(around(44, blanks), T.PointComma, A.popBegin, S.point_y),
	rule(coordinate, T.PointY, A.pop),
	rule(padded("quadrantchart"), T.Quadrant, A.none, S.INITIAL, spaces),
	rule(run(isAsciiLetter), T.Alpha),
	rule(run((c) => c > 127), T.UnicodeText),
	rule(char(58), T.Colon),
	rule(char(43), T.Plus),
	rule(char(44), T.Comma),
	rule(char(61), T.Equals),
	rule(char(61), T.Equals),
	rule(char(42), T.Mult),
	rule(char(35), T.Brkt),
	rule(char(95), T.Underscore),
	rule(char(46), T.Dot),
	rule(char(38), T.Amp),
	rule(char(45), T.Minus),
	rule(run(isDigit), T.Num),
	rule((x, p) => p < x.n && isSpace(code(x, p)) ? p + 1 : -1, T.Space),
	rule(char(59), T.Semi),
	rule((x, p) => isPunctuation(code(x, p)) ? p + 1 : -1, T.Punctuation),
	rule((x, p) => p === x.n ? p : -1, T.Eof)
];
const GRAMMAR = /* @__PURE__ */ tableGrammar(RULES, [
	[
		0,
		1,
		2,
		3,
		4,
		6,
		8,
		10,
		13,
		14,
		15,
		16,
		17,
		18,
		19,
		20,
		21,
		24,
		27,
		29,
		34,
		35,
		36,
		37,
		38,
		39,
		40,
		41,
		42,
		43,
		44,
		45,
		46,
		47,
		48,
		49,
		50,
		51,
		52
	],
	[5],
	[7],
	[9],
	[11, 12],
	[22, 23],
	[25, 26],
	[28],
	[30, 31],
	[32],
	[33]
], S_NAMES, WORD_KINDS);
/**
* Lex a quadrant source as v12 saw it (`v12`), writing v12's removed spans as trivia. `onRule`
* is told the jison rule number of every rule that matches (dev use: the rule-coverage gate).
* With a `probe`, the start condition at the probe's offset is recorded as its mode (R-LANG-7).
*/
function lex(src, v12, onRule, probe) {
	return lexTable(src, v12, GRAMMAR, onRule, probe);
}
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/parser/styles.js
const NUMBER = /^\d+$/;
const HEX = /^#?([\dA-Fa-f]{6}|[\dA-Fa-f]{3})$/;
/**
* Each key's value pattern and an example for the message. A Map, not an object: a key such as
* `constructor` or `__proto__` must not find `Object.prototype`'s (it is an unknown key).
*/
const KEYS = /* @__PURE__ */ new Map([
	["radius", {
		ok: NUMBER,
		example: "a whole number, e.g. `radius: 10`"
	}],
	["color", {
		ok: HEX,
		example: "a hex colour, e.g. `color: #ff0000` or `color: #f00`"
	}],
	["stroke-color", {
		ok: HEX,
		example: "a hex colour, e.g. `stroke-color: #ff0000`"
	}],
	["stroke-width", {
		ok: /^\d+px$/,
		example: "a size in pixels, e.g. `stroke-width: 2px`"
	}]
]);
/** Apply one style (`radius: 10`, trimmed) to `out`; a problem when v12 refused it. */
function applyStyle(style, out) {
	const [key = "", v = ""] = style.trim().split(/\s*:\s*/);
	const known = KEYS.get(key);
	if (known === void 0) return {
		code: "QUADRANT_STYLE_UNKNOWN",
		message: key === "" ? "Empty point style: write styles as `radius: 10, color: #ff0000`, separated by `,`." : `\`${key}\` is not a point style: use \`radius\`, \`color\`, \`stroke-color\` or \`stroke-width\`.`
	};
	const { ok, example } = known;
	if (!ok.test(v)) return {
		code: "QUADRANT_STYLE_VALUE",
		message: `\`${key}\` takes ${example}; ${v === "" ? "it has no value" : `\`${v}\` is not valid`}.`
	};
	if (key === "radius") out.radius = Number.parseInt(v, 10);
	else if (key === "color") out.color = v;
	else if (key === "stroke-color") out.strokeColor = v;
	else out.strokeWidth = Number.parseInt(v, 10);
}
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/parser/parser.js
/**
* Quadrant parser: recursive descent over the {@link lex} tokens, producing a
* {@link QuadrantModel}, the typed AST, symbols, statement spans and diagnostics (DESIGN §4.3).
*
* The grammar is v12's `quadrant.jison` (LALR), ported rule for rule (`grammar/quadrant.ebnf` is
* the normative form; the dead `section`, `NODE_STRING`, `DOWN`, `DEFAULT`, `UNIT`, `STYLE` and
* `PCT` are gone), so it accepts and rejects what jison does. The parser reads the tokens jison
* returned: the quotes, `:::`, `accDescr {`, `}`, the `,` between coordinates and the `]`, for
* which jison returns none, are trivia here, as are comments. Values convert as v12's DB did
* (`quadrantDb.ts`): labels trimmed, styles checked as `parseStyles` (`styles.ts`). Unlike jison
* it does not stop at the first error: it reports it, skips to the end of the statement (a line
* break, `;` or the end of the text) and carries on (R-PARSE-4). With `probe`, a
* {@link ProbeCursor} records what the parser tests at the probed offset (R-LANG-7, D95).
*/
/** jison's `alphaNumToken`: what text starts with. */
const TEXT_START = [
	T.Punctuation,
	T.Amp,
	T.Num,
	T.Alpha,
	T.Comma,
	T.Plus,
	T.Equals,
	T.Mult,
	T.Dot,
	T.Brkt,
	T.Underscore,
	T.UnicodeText
];
const LABEL_START = [
	...TEXT_START,
	T.Str,
	T.MdStr
];
/** jison's `textNoTagsToken`: what text goes on with. */
const TEXT_MORE = [
	...TEXT_START,
	T.Space,
	T.Minus
];
/** jison's `idStringToken`, less its dead terminals: a `classDef` name. */
const CLASS_NAME = [
	T.Alpha,
	T.Num,
	T.Minus,
	T.Comma,
	T.Colon,
	T.Amp,
	T.Brkt,
	T.Mult,
	T.UnicodeText
];
/** jison's `styleComponent`, less its dead terminals. */
const STYLE_PART = [
	T.Alpha,
	T.Num,
	T.Colon,
	T.Space,
	T.Brkt,
	T.Minus
];
/** jison's `eol`. */
const EOL = [
	Kind.Newline,
	T.Semi,
	T.Eof
];
const STYLE_END = [T.Comma, ...EOL];
const QUADRANTS = [
	T.Quadrant1,
	T.Quadrant2,
	T.Quadrant3,
	T.Quadrant4
];
/** What may start a statement: its keywords (`accDescr {` as `AccDescr`) and a point's label. */
const STATEMENT_START = [
	T.Title,
	T.AccTitle,
	T.AccDescr,
	T.XAxis,
	T.YAxis,
	...QUADRANTS,
	T.ClassDef,
	...LABEL_START
];
/** Text jison matched without returning a token: trivia to the parser. */
const GLUE = [
	T.StringStart,
	T.StringEnd,
	T.MdStringStart,
	T.MdStringEnd,
	T.AccDescrMultiline,
	T.AccDescrMultilineEnd,
	T.ClassMarker,
	T.PointComma,
	T.PointEnd
];
const SKIPPED = kindSet(Kind.Comment, Kind.Directive, ...GLUE);
/** Glue whose text counts towards the next token's range (an opening quote). */
const OPENS = kindSet(T.StringStart, T.MdStringStart, T.AccDescrMultiline);
/** Glue whose text counts towards the previous token's range (a closing quote, the `]`). */
const CLOSES = kindSet(T.StringEnd, T.MdStringEnd, T.AccDescrMultilineEnd, T.PointEnd);
const COMMENTS = kindSet(Kind.Comment, Kind.Directive);
/**
* Kinds a probe's cursor follows rather than extends when the token ends at the offset:
* blanks, separators and punctuation (`:::`, `-->`, `: [`, `,`, `]`).
*/
const PROBE_FOLLOWS = kindSet(T.Space, T.Colon, T.Comma, T.Semi, T.AxisTextDelimiter, T.ClassMarker, T.PointStart, T.PointComma, T.PointEnd);
/** The text statements, `title`, `accTitle:` and `accDescr:`, by keyword kind. */
const TEXT_STATEMENTS = {
	[T.Title]: ["Title", "title"],
	[T.AccTitle]: ["AccTitle", "accTitle"],
	[T.AccDescr]: ["AccDescr", "accDescr"]
};
const TABLE_CONFIG = {
	skipped: SKIPPED,
	comments: COMMENTS,
	probeFollows: PROBE_FOLLOWS,
	resume: kindSet(Kind.EOF, ...EOL, T.Str, T.MdStr),
	end: kindSet(Kind.EOF),
	eofKind: T.Eof,
	spaceKind: T.Space,
	strKinds: [T.Str, T.MdStr],
	lex: (src, pre, probe) => lex(src, v12Text(src, pre.bodyStart, pre.directives.map((d) => d.range)), void 0, probe),
	ranges: (lexed) => outerRanges(lexed, OPENS, CLOSES, SKIPPED),
	value: tokenValue
};
const LINE_END = ["a line break or `;`"];
const LABEL = ["a label"];
const POINT_START = ["`: [x, y]`"];
const COORDINATE = ["a coordinate from 0 to 1"];
const STYLE = ["a style such as `radius: 10`"];
const STATEMENT = ["a statement such as `title`, `x-axis`, `quadrant-1` or `classDef`", "a point such as `Name: [0.5, 0.5]`"];
const COORDINATE_HINT = "a coordinate is `0`, `1` or `0.` and digits, e.g. `0.25`; write a point as `Name: [0.25, 0.75]`";
const POINT_HINT = "write a point as `Name: [x, y]`, e.g. `Campaign A: [0.3, 0.6]`";
const AXIS_HINT = "write an axis as `x-axis <start> --> <end>`, e.g. `x-axis Low --> High`";
const QUADRANT_HINT = "write a quadrant label as `quadrant-1 <label>`, e.g. `quadrant-1 Expand`";
const CLASS_DEF_HINT = "write it as `classDef <name> <styles>` with one blank after `classDef`, e.g. `classDef hot radius: 10, color: #ff0000`";
const STYLES_HINT = "styles are `radius: 10`, `color: #ff0000`, `stroke-color: #ff0000` and `stroke-width: 2px`, separated by `,`";
/** Parse a quadrant chart. Never throws: problems are error diagnostics. */
function parseQuadrant(src, options = {}) {
	return new QuadrantParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var QuadrantParser = class extends TableParser {
	options;
	/** The points so far, for the integrator's cap. */
	points = 0;
	constructor(src, options) {
		super(src, options, TABLE_CONFIG);
		this.options = options;
	}
	parse() {
		this.header();
		this.document();
		this.classSymbols();
		const model = buildModel(this.children, this.st, this.pre.frontMatter?.title);
		return finishDocument(this.st, model, {
			start: this.pre.bodyStart,
			end: this.src.length,
			children: this.children
		}, this.lexed.tokens, this.options, this.probe);
	}
	/**
	* Class symbols in source order. Every `:::name` that lexes is a `ref`, in a statement that
	* failed too, so a rename and its clash check cover it (the occurrence has no statement link).
	* Of the `classDef`s of a name, only the last, which the model keeps (`c:<name>`), is the
	* `def`; earlier ones are references.
	*/
	classSymbols() {
		const { kind, start, end, length } = this.lexed.tokens;
		for (let i = 0; i < length; i++) {
			if (kind[i] !== T.ClassName) continue;
			const range = trimmed(this.src, span(start[i] ?? 0, end[i] ?? 0), true);
			this.st.symbol(tokenValue(this.lexed, i), "class", range, "ref");
		}
		const symbols = this.st.symbols.sort((a, b) => a.range.start - b.range.start);
		const last = /* @__PURE__ */ new Map();
		for (const s of symbols) if (s.role === "def") last.set(s.name, s);
		for (const s of symbols) if (s.role === "def" && last.get(s.name) !== s) s.role = "ref";
	}
	explain() {
		const k = this.c.kind;
		if (k === T.Colon) return "`:` can only be in a quoted label, e.g. `\"Q: x\"`";
		if (k === T.Quadrant) return "`quadrantChart` starts the chart and comes only once";
	}
	explainCharacter(ch) {
		if ("()<>[]{}@^~|".includes(ch)) return "quote the label to use it, e.g. `\"a (b)\"`";
	}
	/**
	* `{ eol | SPACE } QUADRANT`. Text before a later `quadrantChart` is one error, and the chart
	* starts there; without a header at all, the rest is still read as statements.
	*/
	header() {
		const { c } = this;
		while (c.kind === T.Space || EOL.includes(c.kind)) {
			c.tested([T.Quadrant]);
			c.next();
		}
		if (!this.in([T.Quadrant])) {
			const at = this.lexed.tokens.kind.indexOf(T.Quadrant, c.pos);
			try {
				this.fail(["`quadrantChart`"]);
			} catch (error) {
				if (error !== STOP) throw error;
			}
			if (at < 0) return this.recover();
			c.recovering();
			while (c.pos < at) c.next();
		}
		const first = c.pos;
		this.take();
		this.add({
			id: "",
			type: "Header",
			range: this.span(first)
		}, "header");
	}
	/** `{ { SPACE } [ statement ] eol }`. */
	document() {
		const { c } = this;
		let fresh = true;
		for (;;) {
			const k = c.kind;
			if (fresh) c.tested(STATEMENT_START);
			if (k === Kind.EOF) break;
			if (k === T.Space || EOL.includes(k)) {
				if (k !== T.Space) fresh = true;
				c.next();
				continue;
			}
			this.statement(() => this.stmt());
			fresh = false;
		}
	}
	/** The end of a statement; `names` are what else the statement could have gone on with. */
	eol(names = []) {
		if (!this.in(EOL)) this.fail([...names, ...LINE_END]);
	}
	stmt() {
		const k = this.c.kind;
		const text = TEXT_STATEMENTS[k];
		if (text) return this.textStatement(text);
		if (k === T.AccDescrMultilineValue) return this.multilineDescription();
		if (k === T.XAxis || k === T.YAxis) return this.axis(k);
		if (QUADRANTS.includes(k)) return this.quadrant(k);
		if (k === T.ClassDef) return this.classDef();
		if (this.in(LABEL_START)) return this.point();
		this.fail(STATEMENT);
	}
	/** `title …`, `accTitle: …`, `accDescr: …`: the rest of the line, trimmed. */
	textStatement([type, kind]) {
		const first = this.c.pos;
		this.take();
		const text = this.take().trim();
		const node = {
			id: "",
			type,
			range: this.span(first),
			text
		};
		this.eol();
		this.add(node, kind);
	}
	/** `accDescr { … }`: the text up to `}`, trimmed. */
	multilineDescription() {
		const first = this.c.pos;
		const text = this.take().trim();
		if (this.kindAfter(first) !== T.AccDescrMultilineEnd) {
			const at = this.outerStart[first] ?? 0;
			this.st.diagnostics.error("UNCLOSED_DESCRIPTION", "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.", {
				start: at,
				end: Math.min(this.src.length, at + 8)
			});
			throw STOP;
		}
		const node = {
			id: "",
			type: "AccDescr",
			range: this.span(first),
			text
		};
		this.eol();
		this.add(node, "accDescr");
	}
	/** `x-axis <text> [--> [<text>]]`. */
	axis(k) {
		const first = this.c.pos;
		this.hint = AXIS_HINT;
		this.take();
		const label = this.text();
		let end;
		let arrow = false;
		if (this.in([T.AxisTextDelimiter])) {
			arrow = true;
			this.take();
			if (this.in(LABEL_START)) {
				const endLabel = this.text();
				end = {
					id: "",
					type: "AxisEnd",
					range: endLabel.range,
					label: endLabel
				};
			}
			this.eol(end ? [] : LABEL);
		} else this.eol(["`-->` and an end label"]);
		const node = {
			id: "",
			type: "Axis",
			range: this.span(first),
			axis: k === T.XAxis ? "x" : "y",
			label,
			arrow
		};
		if (end) node.children = [end];
		this.add(node, "axis");
	}
	/** `quadrant-N <text>`. */
	quadrant(k) {
		const first = this.c.pos;
		this.hint = QUADRANT_HINT;
		this.take();
		const label = this.text();
		this.eol();
		const quadrant = QUADRANTS.indexOf(k) + 1;
		const node = {
			id: "",
			type: "Quadrant",
			range: this.span(first),
			quadrant,
			label
		};
		this.add(node, "quadrant");
	}
	/** `<text>[:::class] : [x, y] [styles]`. */
	point() {
		const first = this.c.pos;
		const label = this.text();
		this.hint = POINT_HINT;
		let className;
		let classRange;
		if (this.in([T.ClassName])) {
			classRange = this.here();
			className = this.take();
		}
		this.expect([T.PointStart], POINT_START);
		this.hint = COORDINATE_HINT;
		const x = this.expect([T.PointX], COORDINATE);
		const y = this.expect([T.PointY], COORDINATE);
		this.hint = STYLES_HINT;
		const styles = this.in(STYLE_PART) ? this.styles() : [];
		this.eol(styles.length > 0 ? ["`,` and a style"] : STYLE);
		const node = {
			id: "",
			type: "Point",
			range: this.span(first),
			name: label.text.trim(),
			label,
			x,
			y,
			styles
		};
		if (className !== void 0 && classRange !== void 0) {
			node.className = className;
			node.classRange = classRange;
		}
		checkLimit(this.st.diagnostics, "maxNodes", ++this.points, this.options.maxNodes, "points", node.range);
		this.add(node, "point");
	}
	/** `classDef SPACE <name> SPACE <styles>`. */
	classDef() {
		const first = this.c.pos;
		this.hint = CLASS_DEF_HINT;
		this.take();
		this.expect([T.Space], ["a blank and a class name"]);
		const nameFirst = this.c.pos;
		let name = this.expect(CLASS_NAME, ["a class name"]);
		while (this.in(CLASS_NAME)) name += this.take();
		const nameRange = this.span(nameFirst);
		if (this.c.kind === T.Underscore) this.hint = "a class name defined with `classDef` cannot hold `_`";
		this.expect([T.Space], ["a blank and styles"]);
		this.hint = STYLES_HINT;
		const styles = this.styles();
		this.eol(["`,` and a style"]);
		this.st.symbol(name, "class", nameRange, "def");
		const node = {
			id: "",
			type: "ClassDef",
			range: this.span(first),
			name,
			nameRange,
			styles
		};
		this.add(node, "classDef");
	}
	/** `style { COMMA style }`, each style checked as v12's `parseStyles`. */
	styles() {
		const out = [this.style()];
		while (this.in([T.Comma])) {
			this.take();
			out.push(this.style());
		}
		return out;
	}
	style() {
		const first = this.c.pos;
		let raw = this.expect(STYLE_PART, STYLE);
		while (this.in(STYLE_PART)) raw += this.take();
		const range = this.span(first);
		const text = raw.trim();
		const problem = this.in(STYLE_END) ? applyStyle(text, {}) : void 0;
		if (problem) this.st.diagnostics.error(problem.code, problem.message, range);
		return {
			text,
			range
		};
	}
	/** jison's `text`: a word, a string or a markdown string, then words, blanks and `-`. */
	text() {
		const first = this.c.pos;
		const k = this.c.kind;
		if (!this.in(LABEL_START)) this.fail(LABEL);
		if (k === T.Str || k === T.MdStr) this.closed(k);
		let text = this.raw();
		while (this.in(TEXT_MORE)) text += this.raw();
		return {
			text: decodePlaceholders(text),
			markdown: k === T.MdStr,
			range: this.span(first)
		};
	}
	/** Consume the current token; its text as v12's lexer read it, placeholders kept. */
	raw() {
		const text = tokenText(this.lexed, this.c.pos);
		this.last = this.c.next();
		return text;
	}
	/** Whether the string at the cursor is unclosed; reported once if so. */
	unclosed(k) {
		const p = this.c.pos;
		const close = k === T.Str ? T.StringEnd : T.MdStringEnd;
		if (this.kindAfter(p) === close) return false;
		if (p === this.reported) return true;
		this.reported = p;
		const quote = this.outerStart[p] ?? this.c.start;
		const mark = k === T.Str ? "\"" : "\"`";
		const at = {
			start: quote,
			end: quote + mark.length
		};
		this.st.diagnostics.error("UNCLOSED_STRING", `Unclosed string: the \`${mark}\` has no closing \`${k === T.Str ? "\"" : "`\""}\`. Add it after the text.`, at);
		return true;
	}
};
/** `pt:<name>`-style id part: `%`, `>`, `@` and `#` percent-encoded. */
const esc = /* @__PURE__ */ idEscaper();
const label = (t, trailingArrow = false) => ({
	text: (trailingArrow ? t.text + " ⟶" : t.text).trim(),
	...trailingArrow && { trailingArrow: true },
	markdown: t.markdown
});
function stylesOf(nodes) {
	const out = {};
	for (const s of nodes) applyStyle(s.text, out);
	return out;
}
function keptOf(nodes) {
	const kept = {
		quadrants: [],
		axes: {},
		ends: {},
		classes: /* @__PURE__ */ new Map()
	};
	for (const n of nodes) if (n.type === "Quadrant") kept.quadrants[n.quadrant] = n;
	else if (n.type === "Axis") {
		kept.axes[n.axis] = n;
		const end = n.children?.[0];
		if (end) kept.ends[n.axis] = end;
	} else if (n.type === "ClassDef") kept.classes.set(n.name, n);
	return kept;
}
/** Give every node its id (see `ast.ts`), in source order. */
function assignIds(nodes, st) {
	const kept = keptOf(nodes);
	const statement = () => st.ids.statement("st");
	const seen = /* @__PURE__ */ new Map();
	for (const n of nodes) if (n.type === "Quadrant") n.id = kept.quadrants[n.quadrant] === n ? `q:${n.quadrant}` : statement();
	else if (n.type === "Axis") {
		n.id = kept.axes[n.axis] === n ? `ax:${n.axis}` : statement();
		const end = n.children?.[0];
		if (end) end.id = kept.ends[n.axis] === end ? `ax:${n.axis}/end` : statement();
	} else if (n.type === "Point") {
		const count = (seen.get(n.name) ?? 0) + 1;
		seen.set(n.name, count);
		n.id = count === 1 ? `pt:${esc(n.name)}` : `pt:${esc(n.name)}@${count}`;
	} else if (n.type === "ClassDef") n.id = kept.classes.get(n.name) === n ? `c:${esc(n.name)}` : statement();
	else n.id = statement();
}
/**
* Give every node its id and build the model as v12's DB did: the last `quadrant-N`, `title`,
* `accTitle`, `accDescr` and `classDef` of a name win, an axis statement sets the labels it
* names, points keep source order and repeats.
*/
function buildModel(nodes, st, frontMatterTitle) {
	assignIds(nodes, st);
	let title;
	let accTitle = "";
	let accDescr = "";
	const quadrants = [
		void 0,
		void 0,
		void 0,
		void 0
	];
	const axes = {};
	const points = [];
	const classes = /* @__PURE__ */ new Map();
	for (const n of nodes) if (n.type === "Title") title = n;
	else if (n.type === "AccTitle") accTitle = n.text;
	else if (n.type === "AccDescr") accDescr = n.text.replace(/\n\s+/g, "\n");
	else if (n.type === "Quadrant") {
		if (n.id.startsWith("q:")) quadrants[n.quadrant - 1] = {
			ast: n.id,
			...label(n.label)
		};
	} else if (n.type === "Axis") {
		const end = n.children?.[0];
		const axis = axes[n.axis] ??= { ast: `ax:${n.axis}` };
		axis.start = label(n.label, n.arrow && !end);
		if (end) axis.end = label(end.label);
	} else if (n.type === "Point") points.push(pointOf(n));
	else if (n.type === "ClassDef") classes.set(n.name, {
		ast: `c:${esc(n.name)}`,
		styles: stylesOf(n.styles)
	});
	const warnings = parseWarnings(st);
	const model = {
		accTitle,
		accDescr,
		quadrants,
		points,
		classes,
		warnings
	};
	if (title) {
		model.title = title.text;
		model.titleAst = title.id;
	} else if (frontMatterTitle !== void 0) model.title = frontMatterTitle;
	if (axes.x) model.xAxis = axes.x;
	if (axes.y) model.yAxis = axes.y;
	return model;
}
function pointOf(n) {
	const point = {
		ast: n.id,
		label: label(n.label),
		x: n.x,
		y: n.y,
		styles: stylesOf(n.styles)
	};
	if (n.className) point.className = n.className;
	return point;
}
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/parser/detect.js
/** v12's quadrant detector, `/^\s*quadrantChart/`: case-sensitive, though the lexer is not. */
function detectQuadrant(text) {
	return /^\s*quadrantChart/.test(text);
}
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/labels.js
/**
* Every text the renderer lays out as a label (`DiagramPlugin.labels`, D178, D225): the title,
* the quadrant labels, the axis labels and the point labels, as written. An extension that
* loads an engine for a delimiter (math's `$$`) scans these.
*/
function quadrantLabels(model) {
	const out = [];
	if (model.title) out.push(model.title);
	for (const q of model.quadrants) if (q?.text) out.push(q.text);
	for (const axis of [model.xAxis, model.yAxis]) for (const t of [axis?.start, axis?.end]) if (t?.text) out.push(t.text);
	for (const p of model.points) if (p.label.text) out.push(p.label.text);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/render/paint.js
/** Each quadrant's theme variables, `quadrant-1` first (v12 theme files, quadrant-graph block). */
const QUADRANT_VARS = [
	{
		fill: "quadrant1Fill",
		text: "quadrant1TextFill"
	},
	{
		fill: "quadrant2Fill",
		text: "quadrant2TextFill"
	},
	{
		fill: "quadrant3Fill",
		text: "quadrant3TextFill"
	},
	{
		fill: "quadrant4Fill",
		text: "quadrant4TextFill"
	}
];
/**
* The paints of one render. Only the variables something is drawn with are read, so the root
* declares no alias it does not use.
*/
function paints(theme, layout) {
	const quadrants = layout.quadrants.map((q) => {
		const vars = QUADRANT_VARS[q.quadrant - 1];
		return {
			fill: theme.color(vars.fill),
			...q.text.label.text ? { text: theme.color(vars.text) } : {}
		};
	});
	const externalBorder = theme.color("quadrantExternalBorderStrokeFill");
	const internalBorder = theme.color("quadrantInternalBorderStrokeFill");
	let point;
	const themed = () => point ??= theme.color("quadrantPointFill");
	const author = (c) => c === void 0 ? void 0 : checkColor(c);
	const points = layout.points.map((p) => {
		const stroke = author(p.stroke);
		return {
			fill: author(p.fill) ?? themed(),
			...stroke ? { stroke } : {}
		};
	});
	const has = (axis) => layout.axisLabels.some((l) => l.axis === axis);
	return {
		quadrants,
		externalBorder,
		internalBorder,
		points,
		...layout.points.some((p) => p.text.label.text) ? { pointText: theme.color("quadrantPointTextFill") } : {},
		...has("x") ? { xAxisText: theme.color("quadrantXAxisTextFill") } : {},
		...has("y") ? { yAxisText: theme.color("quadrantYAxisTextFill") } : {},
		...layout.title ? { title: theme.color("quadrantTitleFill") } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/render/render.js
/** v12 draws text in the root font at its configured size, never bold. */
const FONT_WEIGHT = 400;
/** Writes the whole `<svg>` document for a laid-out quadrant chart. */
function renderQuadrant(model, layout, ctx, w) {
	const family = ctx.theme.value("fontFamily");
	const measured = /* @__PURE__ */ new Map();
	const measure = (at) => {
		let p = measured.get(at);
		if (!p) {
			const font = {
				family,
				size: at.fontSize,
				weight: FONT_WEIGHT
			};
			const source = readLabel(at.label.text, { markdown: at.label.markdown }, ctx);
			const label = layoutLabel(source.text, font, at.wrapWidth ?? 1e400, ctx.measurer, {
				...source,
				...ctx.inline ? { inline: ctx.inline } : {}
			});
			measured.set(at, p = {
				at,
				label
			});
		}
		return p;
	};
	const scene = {
		w,
		model,
		layout,
		ctx,
		paint: paints(ctx.theme, layout),
		measure,
		lift: lifts(layout, measure)
	};
	openRoot(scene, bounds(scene));
	w.open("g", { class: "main" });
	drawQuadrants(scene);
	drawBorders(scene);
	drawPoints(scene);
	drawAxisLabels(scene);
	drawTitle(scene);
	w.close();
	w.close();
}
/**
* How far each label above or left of the square is drawn back from its anchor, so that it
* grows away from the square (D224, D225). v12 placed one line; a label's extra lines go up
* above the square (left of it for a y-axis label, which is up in its turned frame), so its
* last line sits where v12's one line sat. The title is above a top x axis, so it also moves up
* by that axis's extra lines. A label below or right of the square already grows away from it.
* One line: 0, v12's placement.
*/
function lifts(layout, measure) {
	const out = /* @__PURE__ */ new Map();
	const extra = (at) => {
		const { label } = measure(at);
		return label.lines.length > 1 ? label.height - label.lineHeight : 0;
	};
	let top = 0;
	for (const l of layout.axisLabels) {
		if (l.side !== "top" && l.side !== "left") continue;
		const e = extra(l.text);
		out.set(l.text, e);
		if (l.side === "top") top = Math.max(top, e);
	}
	if (layout.title) out.set(layout.title, extra(layout.title) + top);
	return out;
}
/** Every text anchor that draws a label. */
function anchors(layout) {
	return [
		...layout.quadrants.map((q) => q.text),
		...layout.points.map((p) => p.text),
		...layout.axisLabels.map((l) => l.text),
		...layout.title ? [layout.title] : []
	].filter((t) => t.label.text !== "");
}
/**
* The box v12's fixed `0 0 chartWidth chartHeight` placement draws in, grown over anything
* drawn past it (D224): v12 let long point labels run off the chart, where browsers clipped
* them. A label's box follows v12's `text-anchor`, `dominant-baseline` and rotation.
*/
function bounds(scene) {
	const { layout } = scene;
	const box = {
		minX: 0,
		minY: 0,
		maxX: layout.width,
		maxY: layout.height
	};
	const put = (x, y) => {
		box.minX = Math.min(box.minX, x);
		box.minY = Math.min(box.minY, y);
		box.maxX = Math.max(box.maxX, x);
		box.maxY = Math.max(box.maxY, y);
	};
	layout.points.forEach((p, i) => {
		const r = p.radius + (scene.paint.points[i].stroke ? p.strokeWidth / 2 : 0);
		put(p.cx - r, p.cy - r);
		put(p.cx + r, p.cy + r);
	});
	for (const at of anchors(layout)) {
		const { label } = scene.measure(at);
		if (label.lines.length === 0) continue;
		const x0 = at.anchor === "start" ? 0 : -label.width / 2;
		const y0 = (at.baseline === "hanging" ? 0 : -label.height / 2) - (scene.lift.get(at) ?? 0);
		const rad = at.rotation * Math.PI / 180;
		const cos = Math.round(Math.cos(rad) * 1e9) / 1e9;
		const sin = Math.round(Math.sin(rad) * 1e9) / 1e9;
		for (const [x, y] of [
			[x0, y0],
			[x0 + label.width, y0],
			[x0, y0 + label.height],
			[x0 + label.width, y0 + label.height]
		]) put(at.x + x * cos - y * sin, at.y + x * sin + y * cos);
	}
	return {
		minX: Math.floor(box.minX),
		minY: Math.floor(box.minY),
		maxX: Math.ceil(box.maxX),
		maxY: Math.ceil(box.maxY)
	};
}
/** The `<svg>` root with its title and description (R-A11Y-1). */
function openRoot({ w, ctx, model }, box) {
	const { theme, config } = ctx;
	const width = Math.max(1, box.maxX - box.minX);
	const height = Math.max(1, box.maxY - box.minY);
	const font = theme.font();
	const fontSize = theme.length("fontSize");
	openSvgRoot(w, ctx, {
		name: "quadrant",
		roleDescription: "quadrantChart",
		viewBox: [
			box.minX,
			box.minY,
			width,
			height
		],
		maxWidth: config.quadrantChart?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": font,
			"font-size": fontSize
		}
	});
}
/** The text of a label that is one plain run, or undefined. */
function plainText(label) {
	if (label.lines.length !== 1) return void 0;
	const line = label.lines[0];
	if (line.length !== 1) return void 0;
	const run = line[0];
	return run.kind === "box" || run.bold === true || run.italic === true || run.underline === true || run.strike === true || run.attrs !== void 0 ? void 0 : run.text;
}
/**
* A label at its anchor, placed as v12 placed it: `translate(x, y) rotate(r)`. A plain label is
* v12's one `<text>` with its `text-anchor` and `dominant-baseline`. A label with breaks,
* markdown or inline boxes (D225) is laid out by core and drawn so its box sits where v12's
* `text-anchor` and `dominant-baseline` would put one line's, less its lift ({@link lifts}).
*/
function drawText(scene, at, fill) {
	const { w } = scene;
	const { label } = scene.measure(at);
	if (label.lines.length === 0) return;
	const transform = transforms(translate(at.x, at.y), rotate(at.rotation));
	const lift = scene.lift.get(at) ?? 0;
	const text = plainText(label);
	if (text !== void 0) {
		w.open("text", {
			x: 0,
			y: 0 - lift,
			fill,
			"font-size": at.fontSize,
			"dominant-baseline": at.baseline,
			"text-anchor": at.anchor,
			transform
		});
		w.text(text);
		w.close();
		return;
	}
	const attrs = {
		fill,
		"font-size": at.fontSize,
		transform
	};
	const start = at.anchor === "start";
	w.label(start ? {
		...label,
		left: true
	} : label, start ? label.width / 2 : 0, (at.baseline === "hanging" ? label.height / 2 : 0) - lift, attrs);
}
/** v12 `g.quadrants`: each quadrant's rect and label. */
function drawQuadrants(scene) {
	const { w, layout, paint } = scene;
	w.open("g", { class: "quadrants" });
	for (const q of layout.quadrants) {
		const p = paint.quadrants[q.quadrant - 1];
		w.open("g", {
			class: "quadrant",
			"data-id": `quadrant-${q.quadrant}`,
			"data-ast": q.ast
		});
		w.leaf("rect", {
			x: q.x,
			y: q.y,
			width: q.width,
			height: q.height,
			fill: p.fill
		});
		drawText(scene, q.text, p.text);
		w.close();
	}
	w.close();
}
/** v12 `g.border`: the four outer lines, then the two inner ones. */
function drawBorders({ w, layout, paint }) {
	w.open("g", { class: "border" });
	for (const b of layout.borders) w.leaf("line", {
		x1: b.x1,
		y1: b.y1,
		x2: b.x2,
		y2: b.y2,
		stroke: b.kind === "external" ? paint.externalBorder : paint.internalBorder,
		"stroke-width": b.strokeWidth
	});
	w.close();
}
/** v12 `g.data-points`: the last-declared point first, so the first is drawn on top. */
function drawPoints(scene) {
	const { w, layout, model, paint } = scene;
	const names = new Map(model.points.map((p) => [p.ast, p.label.text]));
	w.open("g", { class: "data-points" });
	for (let i = layout.points.length - 1; i >= 0; i--) {
		const p = layout.points[i];
		const pp = paint.points[i];
		w.open("g", {
			class: "data-point",
			"data-id": names.get(p.ast),
			"data-ast": p.ast
		});
		w.leaf("circle", {
			cx: p.cx,
			cy: p.cy,
			r: p.radius,
			fill: pp.fill,
			stroke: pp.stroke,
			"stroke-width": p.strokeWidth
		});
		drawText(scene, p.text, paint.pointText);
		w.close();
	}
	w.close();
}
/** v12 `g.labels`: the axis labels, x start and end, then y. */
function drawAxisLabels(scene) {
	const { w, layout, paint } = scene;
	w.open("g", { class: "labels" });
	for (const l of layout.axisLabels) {
		w.open("g", {
			class: "label",
			"data-id": `${l.axis}-axis-${l.end}`,
			"data-ast": l.ast
		});
		drawText(scene, l.text, l.axis === "x" ? paint.xAxisText : paint.yAxisText);
		w.close();
	}
	w.close();
}
/** v12 `g.title`, empty when the chart has no title. */
function drawTitle(scene) {
	const { w, layout, paint } = scene;
	const t = layout.title;
	w.open("g", {
		class: "title",
		"data-id": t ? "title" : void 0,
		"data-ast": t?.ast
	});
	if (t) drawText(scene, t, paint.title);
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("quadrant1Fill q1f color - quadrant2Fill q2f color - quadrant3Fill q3f color - quadrant4Fill q4f color - quadrant1TextFill q1t color - quadrant2TextFill q2t color - quadrant3TextFill q3t color - quadrant4TextFill q4t color - quadrantPointFill qpf color - quadrantPointTextFill qpt color - quadrantXAxisTextFill qxt color - quadrantYAxisTextFill qyt color - quadrantInternalBorderStrokeFill qib color - quadrantExternalBorderStrokeFill qeb color - quadrantTitleFill qtf color -");
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/theme/table.js
/**
* The four quadrant fills, each `from` with v12's per-channel offset (D232). Fills 2–4 read the
* same input as fill 1, not `quadrant1Fill`, so an author who sets `quadrant1Fill` alone moves
* only quadrant 1, as in v12 (D738).
*/
const fills = (from) => ({
	quadrant1Fill: from,
	quadrant2Fill: `adjust(${from}, 5, 5, 5)`,
	quadrant3Fill: `adjust(${from}, 10, 10, 10)`,
	quadrant4Fill: `adjust(${from}, 15, 15, 15)`
});
// node_modules/.pnpm/@mermaid-js+diagram-quadrant@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-quadrant/dist/plugin.js
/**
* The quadrant chart plugin (DESIGN §12.1, spec #289): `layoutKind: 'custom'` with its own
* `QuadrantLayout`. `parse` takes the whole source; `layout` places every anchor as v12's
* builder did, over the resolved `quadrantChart` config, each value checked (`config.ts`, D226); `render` measures the labels and writes
* the whole `<svg>` document. Text output loads separately
* (D216). #317 registers it through the package's `mermaid` manifest.
*/
const quadrant = {
	id: "quadrantChart",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: quadrantChartConfigDefaults,
	detector: (text) => detectQuadrant(text),
	parse: (text, ctx) => parseQuadrant(text, {
		preprocessed: ctx.preprocessed,
		maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
	}),
	labels: quadrantLabels,
	theme: {
		vars: THEME_VARIABLE_TABLE,
		rules: { light: {
			...fills("canvasItemBkg"),
			quadrant1TextFill: "canvasTextColor",
			quadrant2TextFill: "adjust(canvasTextColor, -5, -5, -5)",
			quadrant3TextFill: "adjust(canvasTextColor, -10, -10, -10)",
			quadrant4TextFill: "adjust(canvasTextColor, -15, -15, -15)",
			quadrantPointFill: "textColor",
			quadrantPointTextFill: "canvasTextColor",
			quadrantXAxisTextFill: "canvasTextColor",
			quadrantYAxisTextFill: "canvasTextColor",
			quadrantInternalBorderStrokeFill: "primaryBorderColor",
			quadrantExternalBorderStrokeFill: "primaryBorderColor",
			quadrantTitleFill: "canvasTextColor"
		} },
		families: {
			redux: {
				rules: fills("#ececfe"),
				dark: { rules: fills("primaryColor") }
			},
			indigo: { fallback: "redux" },
			neo: { fallback: "redux" }
		}
	},
	layout: (model, ctx) => {
		const warn = (w) => ctx.warn(w);
		return layoutQuadrant(model, quadrantLayoutConfig(ctx.config.quadrantChart, warn), warn);
	},
	render: (model, layout, ctx, w) => renderQuadrant(model, layout, ctx, w)
};
export { quadrant };
