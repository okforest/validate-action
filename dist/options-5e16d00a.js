import { l as Style, u as isMonotoneMeasurer } from "./table-5029bc73.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { t as fontSizePx } from "./font-size-3bf3eb84.js";
import { t as decodeEntities } from "./entities-03bb0fcb.js";
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/format/d3-format.js
/**
* d3-format 3.1.2's `format` in its default locale (`,` thousands in groups of three, `.`
* decimal, `$` currency prefix, `−` minus, `NaN`), re-implemented for treemap's `valueFormat`
* (D409) since the package has no dependency (R-PERF-2). The specifier grammar is d3's:
* `[[fill]align][sign][symbol][0][width][,][.precision][~][type]`. Each step follows d3's
* `locale.js`, `formatSpecifier.js`, `formatTypes.js`, `formatTrim.js`, `formatDecimal.js`,
* `formatRounded.js`, `formatPrefixAuto.js` and `formatGroup.js`, in its order, so the output is
* d3's character for character (`packages/conformance/src/treemap/value-format.spec.ts`).
* d3-format: https://github.com/d3/d3-format, ISC License, Copyright 2010-2026 Mike Bostock.
*/
/** d3's specifier pattern. */
const RE_SPECIFIER = /^(?:(.)?([<>=^]))?([+\-( ])?([$#])?(0)?(\d+)?(,)?(\.\d+)?(~)?([a-z%])?$/i;
const MINUS = "−";
const PERCENT = "%";
const CURRENCY = "$";
const THOUSANDS = ",";
const GROUP = 3;
const DECIMAL = ".";
const NAN = "NaN";
/** SI prefixes from 1e-24 to 1e24 (`s`). */
const PREFIXES = [
	"y",
	"z",
	"a",
	"f",
	"p",
	"n",
	"µ",
	"m",
	"",
	"k",
	"M",
	"G",
	"T",
	"P",
	"E",
	"Z",
	"Y"
];
/** The index of the empty prefix in {@link PREFIXES}, and the largest prefix exponent / 3. */
const UNIT_PREFIX = 8;
/** `formatDecimal` switches to `toLocaleString` at this size, where `toString` writes `e+21`. */
const LOCALE_FROM = 1e21;
/** The precision without one, for the `""` type, and the clamps (`[1, 21]` and `[0, 20]`). */
const DEFAULT_PRECISION = 6;
const SHORTEST_PRECISION = 12;
const MAX_SIGNIFICANT = 21;
const MAX_FIXED = 20;
const CHAR_0 = 48;
const CHAR_9 = 57;
const CHAR_DOT = 46;
const RADIX = {
	b: 2,
	o: 8,
	x: 16
};
const plain = (f) => (x, p) => ({ text: f(x, p) });
/** `formatDecimalParts`: the coefficient digits and exponent of `x` with `p` significant digits. */
function decimalParts(x, p) {
	if (!Number.isFinite(x) || x === 0) return void 0;
	const s = p ? x.toExponential(p - 1) : x.toExponential();
	const i = s.indexOf("e");
	const coefficient = s.slice(0, i);
	return [coefficient.length > 1 ? coefficient[0] + coefficient.slice(2) : coefficient, +s.slice(i + 1)];
}
function formatDecimal(x) {
	const r = Math.round(x);
	return Math.abs(r) >= LOCALE_FROM ? r.toLocaleString("en").replace(/,/g, "") : r.toString(10);
}
function formatRounded(x, p) {
	const d = decimalParts(x, p);
	if (!d) return String(x);
	const [coefficient, exponent] = d;
	if (exponent < 0) return "0." + "0".repeat(-exponent - 1) + coefficient;
	if (coefficient.length > exponent + 1) return coefficient.slice(0, exponent + 1) + "." + coefficient.slice(exponent + 1);
	return coefficient + "0".repeat(exponent - coefficient.length + 1);
}
function formatPrefixAuto(x, p) {
	const d = decimalParts(x, p);
	if (!d) return { text: x.toPrecision(p) };
	const [coefficient, exponent] = d;
	const prefixExponent = Math.max(-8, Math.min(UNIT_PREFIX, Math.floor(exponent / 3))) * 3;
	const i = exponent - prefixExponent + 1;
	const n = coefficient.length;
	let text;
	if (i === n) text = coefficient;
	else if (i > n) text = coefficient + "0".repeat(i - n);
	else if (i > 0) text = coefficient.slice(0, i) + "." + coefficient.slice(i);
	else text = "0." + "0".repeat(-i) + decimalParts(x, Math.max(0, p + i - 1))[0];
	return {
		text,
		prefixExponent
	};
}
const radix = (base, upper = false) => (x) => {
	const s = Math.round(x).toString(base);
	return { text: upper ? s.toUpperCase() : s };
};
/** `formatTypes`. */
const TYPES = {
	"%": plain((x, p) => (x * 100).toFixed(p)),
	b: radix(RADIX.b),
	c: plain((x) => String(x)),
	d: plain(formatDecimal),
	e: plain((x, p) => x.toExponential(p)),
	f: plain((x, p) => x.toFixed(p)),
	g: plain((x, p) => x.toPrecision(p)),
	o: radix(RADIX.o),
	p: plain((x, p) => formatRounded(x * 100, p)),
	r: plain(formatRounded),
	s: formatPrefixAuto,
	X: radix(RADIX.x, true),
	x: radix(RADIX.x)
};
/** `formatTrim`: drops insignificant trailing zeros, `1.2000k` → `1.2k`. */
function formatTrim(s) {
	let i0 = -1;
	let i1 = 0;
	out: for (let i = 1; i < s.length; ++i) switch (s.charAt(i)) {
		case ".":
			i0 = i1 = i;
			break;
		case "0":
			if (i0 === 0) i0 = i;
			i1 = i;
			break;
		default:
			if (!+s.charAt(i)) break out;
			if (i0 > 0) i0 = 0;
	}
	return i0 > 0 ? s.slice(0, i0) + s.slice(i1 + 1) : s;
}
/** `formatGroup` with the locale's grouping `[3]` and `,`. */
function group(value, width) {
	let i = value.length;
	const t = [];
	let g = GROUP;
	let length = 0;
	while (i > 0 && g > 0) {
		if (length + g + 1 > width) g = Math.max(1, width - length);
		t.push(value.substring(i -= g, i + g));
		if ((length += g + 1) > width) break;
		g = GROUP;
	}
	return t.reverse().join(THOUSANDS);
}
function parse(specifier) {
	const m = RE_SPECIFIER.exec(specifier);
	if (!m) return void 0;
	let spec = {
		fill: m[1] ?? " ",
		align: m[2] ?? ">",
		sign: m[3] ?? "-",
		symbol: m[4] ?? "",
		zero: m[5] !== void 0,
		width: m[6] === void 0 ? void 0 : +m[6],
		comma: m[7] !== void 0,
		precision: m[8] === void 0 ? void 0 : +m[8].slice(1),
		trim: m[9] !== void 0,
		type: m[10] ?? ""
	};
	if (spec.type === "n") spec = {
		...spec,
		comma: true,
		type: "g"
	};
	else if (TYPES[spec.type] === void 0) spec = {
		...spec,
		precision: spec.precision ?? SHORTEST_PRECISION,
		trim: true,
		type: "g"
	};
	if (spec.zero || spec.fill === "0" && spec.align === "=") spec = {
		...spec,
		zero: true,
		fill: "0",
		align: "="
	};
	return spec;
}
/** The currency or `0b`/`0o`/`0x` prefix, and the percent suffix. */
function affixes(spec) {
	if (spec.symbol === "$") return [CURRENCY, ""];
	return [spec.symbol === "#" && /[boxX]/.test(spec.type) ? "0" + spec.type.toLowerCase() : "", /[%p]/.test(spec.type) ? PERCENT : ""];
}
/** The precision, d3's default 6 or the given one clamped: `[1, 21]` significant, `[0, 20]` fixed. */
function precisionOf(spec) {
	if (spec.precision === void 0) return DEFAULT_PRECISION;
	if (/[gprs]/.test(spec.type)) return Math.max(1, Math.min(MAX_SIGNIFICANT, spec.precision));
	return Math.max(0, Math.min(MAX_FIXED, spec.precision));
}
/** The sign in front: a minus (or `(`) when negative, else `+` or ` ` when asked for. */
function signOf(sign, negative) {
	if (negative) return sign === "(" ? sign : MINUS;
	return sign === "-" || sign === "(" ? "" : sign;
}
/** A number's parts (`locale.js`'s `format` up to the grouping). */
function numberParts(c, input) {
	const { spec, p, prefix, suffix, formatType, hasDecimal } = c;
	const x = +input;
	let negative = x < 0 || 1 / x < 0;
	let value = NAN;
	let prefixExponent;
	if (!Number.isNaN(x)) ({text: value, prefixExponent} = formatType(Math.abs(x), p));
	if (spec.trim) value = formatTrim(value);
	if (negative && +value === 0 && spec.sign !== "+") negative = false;
	let valueSuffix = (spec.type === "s" && !Number.isNaN(+value) && prefixExponent !== void 0 ? PREFIXES[UNIT_PREFIX + prefixExponent / 3] : "") + suffix + (negative && spec.sign === "(" ? ")" : "");
	if (hasDecimal) for (let i = 0; i < value.length; i++) {
		const ch = value.charCodeAt(i);
		if (ch < CHAR_0 || ch > CHAR_9) {
			valueSuffix = (ch === CHAR_DOT ? DECIMAL + value.slice(i + 1) : value.slice(i)) + valueSuffix;
			value = value.slice(0, i);
			break;
		}
	}
	return [
		signOf(spec.sign, negative) + prefix,
		value,
		valueSuffix
	];
}
/** Groups, pads to `width` and aligns one value's parts (`locale.js`'s `format`, its end). */
function padded(spec, [prefix, digits, suffix]) {
	const { comma, zero, width, fill } = spec;
	let value = comma && !zero ? group(digits, 1e400) : digits;
	const length = prefix.length + value.length + suffix.length;
	let padding = width !== void 0 && length < width ? fill.repeat(width - length) : "";
	if (comma && zero) {
		value = group(padding + value, padding.length ? width - suffix.length : 1e400);
		padding = "";
	}
	switch (spec.align) {
		case "<": return prefix + value + suffix + padding;
		case "=": return prefix + padding + value + suffix;
		case "^": {
			const half = padding.length >> 1;
			return padding.slice(0, half) + prefix + value + suffix + padding.slice(half);
		}
		default: return padding + prefix + value + suffix;
	}
}
/**
* d3's `format(specifier)`: the formatter, or `undefined` for a specifier d3 rejects (d3
* throws `invalid format`).
*/
function d3Format(specifier) {
	const spec = parse(specifier);
	if (!spec) return void 0;
	const p = precisionOf(spec);
	const [prefix, suffix] = affixes(spec);
	if (spec.type === "c") return (input) => padded(spec, [
		prefix,
		"",
		String(input) + suffix
	]);
	const compiled = {
		spec,
		p,
		prefix,
		suffix,
		formatType: TYPES[spec.type],
		hasDecimal: /[defgprs%]/.test(spec.type)
	};
	return (input) => padded(spec, numberParts(compiled, input));
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/format/index.js
/**
* `treemap.valueFormat` (D409, amended by D900): the package's d3-format with two `$` forms on
* top: `$0,0` is `$` and `,`; any other `$x` passes the full specifier `x` to d3 and prefixes `$`
* (unlike v12's `renderer.ts:50-77`, which kept only `/\.\d+/` when a `$` specifier contained a
* comma and dropped the format type). A specifier d3 rejects falls back to `,`.
*/
/** The `,` formatter, v12's default and fallback, with a fast path for common integers. */
const commaRaw = d3Format(",");
const comma = (value) => {
	if (Number.isInteger(value) && value >= 0 && value < 1e6) {
		if (value < 1e3) return String(value);
		const hi = Math.floor(value / 1e3);
		const lo = value - hi * 1e3;
		let pad = "";
		if (lo < 10) pad = "00";
		else if (lo < 100) pad = "0";
		return `${hi},${pad}${lo}`;
	}
	return commaRaw(value);
};
const dollar = (f) => (value) => "$" + f(value);
/**
* The formatter for a `treemap.valueFormat` value. An empty or non-string value is `,`, as v12's
* `config.valueFormat || ','` and its `try` gave. Where v12 threw while drawing (a `$` and a
* rest d3 rejects, such as `$abc`), v13 falls back to `,` as for any other rejected specifier.
*/
function treemapValueFormat(valueFormat) {
	if (typeof valueFormat !== "string" || valueFormat === "" || valueFormat === ",") return comma;
	if (valueFormat === "$0,0") return dollar(comma);
	if (valueFormat.startsWith("$")) {
		const rest = d3Format(valueFormat.slice(1));
		return rest ? dollar(rest) : comma;
	}
	return d3Format(valueFormat) ?? comma;
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/layout/metrics.js
/**
* The treemap layout's px constants (spec #428 "Package and contract", pitfall 13): v12
* `renderer.ts`'s fixed lengths, font sizes and fitting thresholds. No other file in `layout/`
* writes a length literal (`packages/conformance/src/treemap-layout-literals.spec.ts`); every
* other length comes from the `treemap` config.
*/
const TREEMAP_METRICS = {
	canvasScale: 10,
	fallbackWidth: 960,
	fallbackHeight: 500,
	titleBand: 30,
	sectionHeader: 25,
	sectionPadding: 10,
	sectionLabelX: 6,
	sectionLabelSize: 12,
	sectionValueInset: 10,
	sectionValueSize: 10,
	sectionValueEstimate: 30,
	sectionLabelGap: 10,
	sectionLabelRightPad: 6,
	sectionLabelMinWidth: 15,
	leafValueBottomPad: 4,
	valueScale: .6,
	complexLeaves: 20,
	simple: {
		labelSize: 38,
		valueSize: 28,
		minLabelSize: 8,
		minValueSize: 6,
		padding: 4,
		minBox: 10,
		gap: 2
	},
	complex: {
		labelSize: 16,
		valueSize: 14,
		minLabelSize: 4,
		minValueSize: 4,
		padding: 2,
		minBox: 8,
		gap: 1
	},
	sectionStroke: 2,
	leafStroke: 3,
	sectionFillOpacity: .6,
	sectionStrokeOpacity: .4,
	leafFillOpacity: .3,
	headerFillOpacity: .6,
	headerStroke: .6
};
/** d3's squarify ratio, the golden ratio (`treemapSquarify`'s default). */
const GOLDEN_RATIO = (1 + Math.sqrt(5)) / 2;
/**
* The largest total weight tiled as it is: past it d3's arithmetic overflows (`dx * sumValue`
* and `sumValue²` reach Infinity near 1e305 and 1e154), so `tiles.ts` scales the weights down.
*/
const MAX_TILE_WEIGHT = 2 ** 500;
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/layout/text.js
/**
* Treemap text, measured by the injected measurer in the font it is drawn in (pitfall 16), with
* v12's fitting rules (`renderer.ts:240-292`, `:381-523`) in place of `getComputedTextLength()`.
*
* Labels follow the label rule (#1368): read by core's handler (`readLabel`), so tags draw, a
* written `\n` breaks the line and a markdown string is markdown, as every label is under
* `markdownAlwaysOn`. A label that reads as one line
* of text in one style is measured, truncated and drawn as one string, as before (D405); any
* other is laid out by core's label layout and fitted as one block of lines and runs.
*/
/** CSS weights for a `font-weight` value; undefined for what is not one. */
function weightOf(value) {
	if (value === void 0) return void 0;
	const v = value.toLowerCase();
	if (v === "bold" || v === "bolder") return 700;
	if (v === "normal" || v === "lighter") return 400;
	const n = /^\d+$/.test(v) ? Number(v) : NaN;
	return n >= 1 && n <= 1e3 ? n : void 0;
}
function styleValue(style, colon) {
	if (colon < 0) return void 0;
	const next = style.indexOf(":", colon + 1);
	return (next < 0 ? style.slice(colon + 1) : style.slice(colon + 1, next)).trim();
}
/**
* Parses `font-size`, `font-weight` and `font-family` from a class's styles once per render
* (last occurrence wins), returning `undefined` when none of the three is set.
*/
function parseClassFont(styles) {
	let family;
	let size;
	let weight;
	for (const style of styles) {
		const colon = style.indexOf(":");
		const key = (colon < 0 ? style : style.slice(0, colon)).trim();
		if (key === "font-size") size = styleValue(style, colon);
		else if (key === "font-family") family = styleValue(style, colon) || void 0;
		else if (key === "font-weight") weight = weightOf(styleValue(style, colon));
	}
	return family !== void 0 || size !== void 0 || weight !== void 0 ? {
		family,
		size,
		weight
	} : void 0;
}
/** Applies a pre-parsed {@link ClassFontOverride} onto `base`. */
function applyClassFont(override, base) {
	if (!override) return base;
	const size = fontSizePx(override.size, base.size);
	return {
		family: override.family ?? base.family,
		size: size !== void 0 && size > 0 ? size : base.size,
		weight: override.weight ?? base.weight
	};
}
/** Width of `text` in `font` through the measurer. */
function textWidth(measurer, text, font) {
	return text === "" ? 0 : measurer.width(text, font, font.weight >= 700 ? Style.Bold : 0);
}
const ELLIPSIS = "...";
const RE_SURROGATE = /[\ud800-\udfff]/;
const RE_PLAIN_SPECIAL = /[<&\n\r\t\u00ad\u200b]| {2}|[^\S ]/;
/** Narrow `[0, hi]` using a proportional guess around `len * space / fullW`. */
function probeCut(measurer, font, space, len, fullW, cut) {
	const hi = len - 1;
	if (hi <= 1 || fullW <= space) return {
		lo: 0,
		hi,
		bestText: "",
		bestWidth: 0
	};
	const est = Math.min(hi, Math.max(1, Math.floor(len * space / fullW)));
	const candidate = cut(est);
	const w = textWidth(measurer, candidate, font);
	if (w <= space) {
		if (est < hi) {
			const next = cut(est + 1);
			const nw = textWidth(measurer, next, font);
			if (nw > space) return {
				lo: est,
				hi: est,
				bestText: candidate,
				bestWidth: w,
				exact: {
					text: candidate,
					width: w
				}
			};
			return {
				lo: est + 1,
				hi,
				bestText: next,
				bestWidth: nw
			};
		}
		return {
			lo: est,
			hi,
			bestText: candidate,
			bestWidth: w
		};
	}
	const prevN = est - 1;
	if (prevN >= 1) {
		const prev = cut(prevN);
		const pw = textWidth(measurer, prev, font);
		if (pw <= space) return {
			lo: prevN,
			hi: prevN,
			bestText: prev,
			bestWidth: pw,
			exact: {
				text: prev,
				width: pw
			}
		};
		return {
			lo: 0,
			hi: prevN - 1,
			bestText: "",
			bestWidth: 0
		};
	}
	return {
		lo: 0,
		hi: 0,
		bestText: "",
		bestWidth: 0
	};
}
/**
* v12's header truncation (`:262-292`): the whole text if it fits `space`; else the longest
* start of it that fits with `...` after it; else `...` alone; else undefined. Returns both
* the truncated text and its measured width; callers that already measured `text` pass
* `knownWidth` to skip re-measuring it.
*/
function truncateWithWidth(measurer, text, font, space, knownWidth) {
	const fullW = knownWidth ?? textWidth(measurer, text, font);
	if (fullW <= space) return {
		text,
		width: fullW
	};
	const chars = RE_SURROGATE.test(text) ? [...text] : void 0;
	const len = chars ? chars.length : text.length;
	const cut = chars ? (n) => chars.slice(0, n).join("") + ELLIPSIS : (n) => text.slice(0, n) + ELLIPSIS;
	const probed = isMonotoneMeasurer(measurer) ? probeCut(measurer, font, space, len, fullW, cut) : {
		lo: 0,
		hi: len - 1,
		bestText: "",
		bestWidth: 0
	};
	if (probed.exact) return probed.exact;
	let { lo, hi, bestText, bestWidth } = probed;
	while (lo < hi) {
		const mid = lo + hi + 1 >> 1;
		const candidate = cut(mid);
		const w = textWidth(measurer, candidate, font);
		if (w <= space) {
			lo = mid;
			bestText = candidate;
			bestWidth = w;
		} else hi = mid - 1;
	}
	if (lo > 0) return {
		text: bestText,
		width: bestWidth
	};
	const ew = textWidth(measurer, ELLIPSIS, font);
	return ew <= space ? {
		text: ELLIPSIS,
		width: ew
	} : void 0;
}
/** The style bits every run of a label in `font` starts from. */
const baseStyle = (font) => font.weight >= 700 ? Style.Bold : 0;
/**
* Reads a label through core's handler, which warns once per render about markdown in a plain
* label (`MARKDOWN_NOT_READ`): `written` as the model holds it, `markdown` when the parser marked
* it as a markdown string (its backticks are still on it). Under `markdownAlwaysOn` every label
* is markdown, so none takes the one-line path.
*/
function readTreemapLabel(written, markdown, ctx, font, measurer) {
	const source = readLabel(markdown ? written.slice(1, -1) : written, { markdown }, ctx);
	const read = ctx.inline ? {
		source,
		inline: ctx.inline
	} : { source };
	if (source.markup !== "plain") return read;
	if (!ctx.inline && !RE_PLAIN_SPECIAL.test(written) && source.text.trim() === written.trim()) return {
		...read,
		line: written
	};
	const decoded = decodeEntities(written);
	const block = blockOf(read, font, measurer);
	const { lines } = block;
	const only = lines.length === 1 && lines[0].length === 1 ? lines[0][0] : void 0;
	return (lines.length === 0 ? decoded.trim() === "" : only !== void 0 && only.style === baseStyle(font) && only.text === decoded.trim()) && !lines.some((line) => line.some((run) => run.kind === "box")) ? {
		...read,
		line: decoded
	} : {
		...read,
		initial: {
			font,
			measurer,
			block
		}
	};
}
/** A label's lines and runs in `font`, broken only where it is written to break. */
function blockOf(label, font, measurer) {
	const { source, inline, initial } = label;
	if (initial && initial.measurer === measurer && initial.font.size === font.size && initial.font.family === font.family && initial.font.weight === font.weight) return initial.block;
	return layoutLabel(source.text, font, 1e400, measurer, {
		...source,
		style: baseStyle(font),
		...inline ? { inline } : {}
	});
}
const HTML_PLACEHOLDER_CLASS = "mermaid-html-label";
const HTML_CLIP_CLASS = "mermaid-html-label-clip";
const isBoxRun = (run) => run.kind === "box";
const isHtmlPlaceholder = (run) => run.node.tag === "g" && typeof run.node.attrs?.class === "string" && run.node.attrs.class.split(" ").includes(HTML_PLACEHOLDER_CLASS);
/**
* Clamps a whole-label HTML placeholder box to `space`, shrinking its `<rect width>` so the
* mounted `<foreignObject>` stays inside its tile and marking it for single-line ellipsis clipping
* on mount. Returns `undefined` when `space` is below 1 px or the placeholder lacks a `<rect>`.
*/
function clampHtmlBox(run, space) {
	const { node } = run;
	const cls = node.attrs?.class;
	if (typeof cls !== "string" || !node.children) return void 0;
	const rectIndex = node.children.findIndex((child) => typeof child !== "string" && child.tag === "rect");
	if (rectIndex < 0) return void 0;
	const clamped = Math.min(run.width, Math.floor(space));
	if (clamped < 1) return void 0;
	const rect = node.children[rectIndex];
	const nextClass = cls.split(" ").includes(HTML_CLIP_CLASS) ? cls : `${cls} ${HTML_CLIP_CLASS}`;
	const children = node.children.map((child, i) => i === rectIndex ? {
		...rect,
		attrs: {
			...rect.attrs,
			width: clamped
		}
	} : child);
	return {
		...run,
		width: clamped,
		node: {
			...node,
			attrs: {
				...node.attrs,
				class: nextClass
			},
			children
		}
	};
}
function sliceUnitsOf(runs) {
	const units = [];
	for (let r = 0; r < runs.length; r++) {
		const run = runs[r];
		if (isBoxRun(run)) units.push({
			kind: "box",
			r
		});
		else for (const c of run.text) units.push({
			kind: "char",
			c,
			r
		});
	}
	return units;
}
function appendUnit(out, runs, units, index) {
	const unit = units[index];
	if (unit.kind === "box") {
		out.push(runs[unit.r]);
		return;
	}
	const last = out[out.length - 1];
	const prev = units[index - 1];
	if (last && !isBoxRun(last) && prev?.kind === "char" && prev.r === unit.r) out[out.length - 1] = {
		...last,
		text: last.text + unit.c
	};
	else out.push({
		...runs[unit.r],
		text: unit.c
	});
}
function buildCutLine(runs, units, count, font, measurer) {
	const out = [];
	for (let i = 0; i < count; i++) appendUnit(out, runs, units, i);
	const end = out[out.length - 1];
	if (end && !isBoxRun(end)) out[out.length - 1] = {
		...end,
		text: end.text + ELLIPSIS
	};
	else out.push({
		text: ELLIPSIS,
		style: baseStyle(font),
		width: 0
	});
	return out.map((run) => isBoxRun(run) ? run : {
		...run,
		width: measurer.width(run.text, font, run.style)
	});
}
const lineRunsWidth = (line) => line.reduce((sum, run) => sum + run.width, 0);
/**
* `runs` cut as {@link truncate} cuts a string: the longest start (in code points for text runs,
* and atomic boxes for inline boxes) that fits `space` with `...` after it, the dots in the style
* of the text character before them; else `...` alone; else undefined. A lone HTML-label
* placeholder box is clamped to `space` instead of character-sliced. `more` says lines follow that
* are cut off, so the dots are added even when the whole line fits.
*/
function cutRuns(runs, font, measurer, space, more) {
	if (space <= 0) return void 0;
	const only = runs.length === 1 ? runs[0] : void 0;
	if (only && isBoxRun(only) && isHtmlPlaceholder(only)) {
		const clamped = clampHtmlBox(only, space);
		return clamped ? [clamped] : void 0;
	}
	const units = sliceUnitsOf(runs);
	let lo = 0;
	let hi = more ? units.length : units.length - 1;
	while (lo < hi) {
		const mid = lo + hi + 1 >> 1;
		if (lineRunsWidth(buildCutLine(runs, units, mid, font, measurer)) <= space) lo = mid;
		else hi = mid - 1;
	}
	const line = buildCutLine(runs, units, lo, font, measurer);
	return lo > 0 || lineRunsWidth(line) <= space ? line : void 0;
}
function lineMetrics(line, ascent, descent) {
	let above = ascent;
	let below = descent;
	for (const run of line) {
		if (!isBoxRun(run)) continue;
		above = Math.max(above, run.baseline);
		below = Math.max(below, run.height - run.baseline);
	}
	return {
		above,
		below
	};
}
/** Recomputes `height` and optional `baselines` from the surviving `lines`, matching core's label layout. */
function truncatedMetrics(lines, ascent, lineHeight) {
	const descent = lineHeight - ascent;
	const baselines = [];
	let y = 0;
	let grown = false;
	for (const line of lines) {
		const { above, below } = lineMetrics(line, ascent, descent);
		if (above > ascent || below > descent) grown = true;
		baselines.push(y + above);
		y += above + below;
	}
	return grown ? {
		height: y,
		baselines
	} : { height: lines.length * lineHeight };
}
/**
* A laid-out label truncated to `space` (#1368): each line wider than `space` is cut as
* {@link cutRuns} cuts it. Under `oneLine` (a section header, one line high) only the first line
* is kept, with `...` after it when more lines followed. Undefined when a line keeps nothing.
*/
function truncateBlock(label, font, measurer, space, oneLine) {
	const kept = oneLine ? label.lines.slice(0, 1) : label.lines;
	const more = kept.length < label.lines.length;
	if (!more && label.width <= space) return label;
	const lines = [];
	const widths = [];
	for (let i = 0; i < kept.length; i++) {
		const runs = kept[i];
		const last = more && i === kept.length - 1;
		const fits = !last && label.widths[i] <= space;
		const line = fits ? runs : cutRuns(runs, font, measurer, space, last);
		if (line === void 0) return void 0;
		lines.push(line);
		widths.push(fits ? label.widths[i] : lineRunsWidth(line));
	}
	return {
		lines,
		widths,
		indents: lines.map(() => 0),
		width: Math.max(0, ...widths),
		lineHeight: label.lineHeight,
		baseline: label.baseline,
		...truncatedMetrics(lines, label.baseline, label.lineHeight)
	};
}
/** How far left of its point a text's box starts, in text widths. */
const ANCHOR_SHIFT = {
	start: 0,
	middle: .5,
	end: 1
};
/** One line at (`x`, `y`) whose width is already measured. */
function placedWithWidth(text, width, font, at) {
	const shift = ANCHOR_SHIFT[at.anchor] * width;
	const top = at.baseline === "middle" ? at.y - font.size / 2 : at.y;
	return {
		text,
		font,
		...at,
		box: {
			x: at.x - shift,
			y: top,
			width,
			height: font.size
		}
	};
}
/** One line at (`x`, `y`): its box from the anchor, the baseline and the font size. */
function placed(text, font, measurer, at) {
	return placedWithWidth(text, textWidth(measurer, text, font), font, at);
}
/**
* A laid-out label (#1368) placed as {@link placed} places a line, its block's middle on `y`; a
* `start`-anchored one is drawn left-aligned. `text` is its lines' text, one per line.
*/
function placedBlock(label, font, at) {
	const box = {
		x: at.x - ANCHOR_SHIFT[at.anchor] * label.width,
		y: at.y - label.height / 2,
		width: label.width,
		height: label.height
	};
	return {
		text: label.lines.map((line) => line.map((run) => run.text).join("")).join("\n"),
		font,
		...at,
		box,
		block: at.anchor === "start" ? {
			...label,
			left: true
		} : label
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/generated/config-defaults.js
/** Defaults of the `treemap` config section. */
const treemapConfigDefaults = {
	"useMaxWidth": true,
	"padding": 10,
	"diagramPadding": 8,
	"showValues": true,
	"nodeWidth": 100,
	"nodeHeight": 40,
	"borderWidth": 1,
	"valueFontSize": 12,
	"labelFontSize": 14,
	"valueFormat": ","
};
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/options.js
/** The schema's defaults, every key set (`conformance/src/treemap/config.spec.ts` pins them). */
const TREEMAP_DEFAULTS = treemapConfigDefaults;
/** `showValues` and `valueFormat` from a merged `treemap` section. */
function treemapValueOptions(given, invalid) {
	const d = TREEMAP_DEFAULTS;
	const format = given.valueFormat;
	let valueFormat = d.valueFormat;
	if (typeof format === "string") valueFormat = format === "" ? d.valueFormat : format;
	else if (format !== void 0) invalid?.("valueFormat", "a d3-format specifier", d.valueFormat);
	return {
		showValues: given.showValues === void 0 ? d.showValues : given.showValues !== false,
		valueFormat
	};
}
export { TREEMAP_METRICS as _, blockOf as a, placed as c, readTreemapLabel as d, textWidth as f, MAX_TILE_WEIGHT as g, GOLDEN_RATIO as h, applyClassFont as i, placedBlock as l, truncateWithWidth as m, treemapValueOptions as n, isBoxRun as o, truncateBlock as p, treemapConfigDefaults as r, parseClassFont as s, TREEMAP_DEFAULTS as t, placedWithWidth as u, treemapValueFormat as v };
