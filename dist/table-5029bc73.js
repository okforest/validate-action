import { r as familyNames } from "./fonts-8d24b6d5.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/measurer.js
/** Style flags for a text run. Italic, Underline and Strike do not change table widths. */
const Style = {
	Bold: 1,
	Italic: 2,
	Mono: 4,
	Sub: 8,
	Sup: 16,
	Underline: 32,
	Strike: 64
};
/** Sub- and superscript text is measured at the size divided by this (CSS `smaller`). */
const SMALLER = 1.2;
const MONOTONE = /* @__PURE__ */ new WeakSet();
/** Marks a built-in measurer whose advance widths grow monotonically with length and size. */
const markMonotone = (measurer) => (MONOTONE.add(measurer), measurer);
/** Whether `measurer` is marked as monotone (built-in table or canvas measurer). */
const isMonotoneMeasurer = (measurer) => MONOTONE.has(measurer);
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/metrics.js
const FACES = {
	__proto__: null,
	arimo: [
		905,
		212,
		33,
		"7q7q9vfgfgopij5b9999atg87q997q7qfgfgfgfgfgfgfgfgfgfg7q7qg8g8g8fgs7ijijk2k2ijgzlmk27qdwijfgn5k2lmijlmk2ijgzk2ijq8ijijgz7q7q7qd1fg99fgfgdwfgfg7qfgfg6666dw66n5fgfgfgfg99dw7qfgdwk2dwdwdw9a789ag87q99fgfgfgfg78fg99khaafgg800khfcb4f9999999g0ex999999a5fgn6n6n6gzijijijijijijrsk2ijijijij7q7q7q7qk2k2lmlmlmlmlmg8lmk2k2k2k2ijijgzfgfgfgfgfgfgopdwfgfgfgfg7q7q7q7qfgfgfgfgfgfgfgf9gzfgfgfgfgdwfgdw",
		"7q99d6fgfgopk26m9999atg87q997q7qfgfgfgfgfgfgfgfgfgfg9999g8g8g8gzr3k2k2k2k2ijgzlmk27qfgk2gzn5k2lmijlmk2ijgzk2ijq8ijijgz997q99g8fg99fggzfggzfg99gzgz7q7qfg7qopgzgzgzgzatfg99gzfglmfgfgdwat7satg87q99fgfgfgfg7sfg99khaafgg800khfcb4f9999999gofg999999a5fgn6n6n6gzk2k2k2k2k2k2rsk2ijijijij7q7q7q7qk2k2lmlmlmlmlmg8lmk2k2k2k2ijijgzfgfgfgfgfgfgopfgfgfgfgfg7q7q7q7qgzgzgzgzgzgzgzf9gzgzgzgzgzfggzfg"
	],
	"courier new": [
		833,
		300,
		0,
		"gogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogo00gogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogo",
		"gogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogo00gogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogogo"
	]
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/table.js
/** The sans table, read from Arimo (D895): the fallback for a family with no table. */
const SANS_FACE = "arimo";
/**
* Names measured with the Courier New row (D644): Courier, the generic monospace families, and
* the monospace fonts whose advance is within 1% of Courier New's 600/1000 em, as read from
* their font files (Menlo and DejaVu Sans Mono 602, the others 600).
*/
const MONO_FACE = "courier new";
/**
* The names measured with another family's row: the monospace names with Courier New's, and
* Arial, Liberation Sans and Helvetica, which have Arimo's advances, with Arimo's (D895, D897).
*/
const ALIASES = new Map([...[
	"courier",
	"monospace",
	"ui-monospace",
	"andale mono",
	"dejavu sans mono",
	"liberation mono",
	"menlo",
	"monaco",
	"pt mono"
].map((name) => [name, MONO_FACE]), ...[
	"arial",
	"liberation sans",
	"helvetica"
].map((name) => [name, SANS_FACE])]);
const LATIN1_AT = 95;
function unpack(packed) {
	const out = new Uint16Array(packed.length / 2);
	for (let i = 0; i < out.length; i++) out[i] = parseInt(packed.slice(i * 2, i * 2 + 2), 36);
	return out;
}
function meanLower(table) {
	let sum = 0;
	for (let c = 97; c <= 122; c++) sum += table[c - 32] ?? 0;
	return Math.round(sum / 26);
}
function toFace([ascent, descent, lineGap, regular, bold, ranges]) {
	const weight = (packed, w) => {
		const table = unpack(packed);
		return {
			table,
			other: meanLower(table),
			ranges: ranges?.[w]
		};
	};
	return {
		weights: [weight(regular, 0), weight(bold, 1)],
		vertical: [
			ascent,
			descent,
			ascent + descent + lineGap
		]
	};
}
/**
* The built-in row for a family name, through the aliases (D644, D895). `FACES` has a null
* prototype, so a family named `constructor` or `__proto__` has no row.
*/
const builtInRow = (name) => FACES[ALIASES.get(name) ?? name];
const ZWJ = 8205;
const VS16 = 65039;
const KEYCAP = 8419;
const RE_KEY = /[\d#*]/;
/** The advance units of a wide glyph: one em, or two monospace cells. */
const wideUnits = (mono) => mono ? 1200 : 1e3;
/** Whether `cp` is a regional indicator, half a flag. */
const isRegional = (cp = 0) => cp >= 127462 && cp <= 127487;
/** Whether `cp` is a skin-tone modifier. */
const isTone = (cp = 0) => cp >= 127995 && cp <= 127999;
/** Whether `cp` is one of the symbols (♀ ⚕ ❤ ✈ ☝) that emoji sequences use. */
const isSymbol = (cp = 0) => cp >= 8448 && cp <= 11263;
/**
* Whether `cp` is an emoji: a pictograph (astral, neither half a flag nor a skin tone), or one of
* the symbols (♀ ⚕ ❤ ✈ ☝) that emoji sequences use.
*/
const isEmoji = (cp = 0) => cp >= 126976 && cp <= 131071 && !isRegional(cp) && !isTone(cp) || isSymbol(cp);
/**
* Whether `cp` at `end` joins the glyph that starts at `i`, after `prev`; `beforeZwj` is whether
* the glyph ended in an emoji before its last ZWJ.
*/
function joins(text, i, end, cp, prev, beforeZwj) {
	if (isTone(cp)) return isEmoji(prev);
	if (cp === KEYCAP) return end - i === (prev === VS16 ? 2 : 1) && RE_KEY.test(text.charAt(i));
	if (isEmoji(cp)) return prev === ZWJ && beforeZwj;
	return cp > 65535 ? cp >> 12 === 224 : isZeroWidth(cp);
}
/**
* Where the glyph that starts at `i` ends within `to`: a code point, or a pair of regional
* indicators (a flag), and what joins it (D895, D901): zero-width characters and tags, a keycap
* mark after its key, a skin tone right after an emoji, and an emoji after a ZWJ that follows an
* emoji (past one skin tone and one U+FE0F). A glyph measures alone as it does within its text,
* so label wrapping that breaks between glyphs never breaks an emoji sequence.
*/
function glyphEnd(text, i, to = text.length) {
	let cp = text.codePointAt(i);
	let end = i + (cp > 65535 ? 2 : 1);
	if (isRegional(cp) && end < to && isRegional(text.codePointAt(end))) end += 2;
	let prev = cp;
	let emoji = isEmoji(cp);
	let beforeZwj = false;
	for (; end < to; end += cp > 65535 ? 2 : 1, prev = cp) {
		cp = text.codePointAt(end);
		if (!joins(text, i, end, cp, prev, beforeZwj)) break;
		if (cp === ZWJ) beforeZwj = emoji;
		emoji = isEmoji(cp) || (isTone(cp) || cp === VS16 && prev !== VS16) && emoji;
	}
	return end;
}
function isWide(c) {
	return c >= 4352 && c <= 4447 || c >= 11904 && c <= 42191 || c >= 44032 && c <= 55203 || c >= 63744 && c <= 64255 || c >= 65072 && c <= 65103 || c >= 65280 && c <= 65376 || c >= 65504 && c <= 65510;
}
function isZeroWidth(c) {
	return c < 32 || c >= 127 && c < 160 || c === 173 || c >= 768 && c <= 879 || c >= 8203 && c <= 8207 || c >= 56320 && c <= 57343 || c >= 65024 && c <= 65039 || c === 65279;
}
/**
* The width of `text[from, to)` in face `f`: its {@link tableUnits} at its {@link tableSize}, so
* label layout can measure a slice of a label without slicing it.
*/
function tableWidth(f, text, from, to, font, style) {
	return unitsWidth(tableUnits(f, text, from, to, font, style), tableSize(font, style));
}
/** The px size the table measures `style` at: smaller for sub- and superscript. */
function tableSize(font, style) {
	return style & (Style.Sub | Style.Sup) ? font.size / SMALLER : font.size;
}
/**
* The px width of `units` advance units at `size` px: the one place a table measurer scales, so
* a width from units added up elsewhere is bit for bit the width of the text they sum.
*/
function unitsWidth(units, size) {
	return units * size / 1e3;
}
/**
* The advance units face `f` sums for `text[from, to)`, in thousandths of an em, as for the text
* cut out: nothing before `from` counts. They are integers, and integers well below 2^53 add up
* exactly, so the units of a slice are the sum of the units of its parts, cut between glyphs
* (`glyphEnd`), in any order (D645, D901).
*/
function tableUnits(f, text, from, to, font, style) {
	const a = f.weights[(style & Style.Bold) !== 0 || font.weight >= 600 ? 1 : 0];
	const mono = (style & Style.Mono) !== 0;
	const table = a.table;
	let units = 0;
	let last = 0;
	for (let i = from; i < to; i++) {
		const c = text.charCodeAt(i);
		if (c < 32 || c >= 127) return units - last + glyphsUnits(a, mono, text, i > from ? i - 1 : i, to);
		units += last = mono ? 600 : table[c - 32] ?? a.other;
	}
	return units;
}
/**
* The advance units of `text[from, to)`, glyph by glyph (`glyphEnd`, D895, D901): each glyph's
* first character's, or one wide glyph for an emoji, a flag, a key with its keycap mark (which
* joins only a key), or a symbol with U+FE0F or a skin tone after it.
*/
function glyphsUnits(a, mono, text, from, to) {
	let units = 0;
	for (let i = from, end; i < to; i = end) {
		end = glyphEnd(text, i, to);
		const cp = text.codePointAt(i);
		const next = end > i + 1 ? text.codePointAt(i + 1) : 0;
		const mark = next === VS16 ? i + 2 : i + 1;
		if (cp > 65535 ? cp >> 12 === 224 : isZeroWidth(cp)) continue;
		units += cp > 65535 || isSymbol(cp) && (next === VS16 || isTone(next)) || mark < end && text.charCodeAt(mark) === KEYCAP ? wideUnits(mono) : charAdvance(cp, mono, a);
	}
	return units;
}
/** The advance units of `c`, outside printable ASCII, on its own. */
function charAdvance(c, mono, { table, other, ranges }) {
	if (isWide(c)) return wideUnits(mono);
	if (mono) return 600;
	if (c < 127) return table[c - 32] ?? other;
	if (c <= 255) return table[c - 160 + LATIN1_AT] ?? other;
	return ranges?.get(c) ?? other;
}
/** Where a table measurer keeps its {@link Slice}, so label layout can find it (D645). */
const SLICE = Symbol("slice");
/** Where a table measurer keeps its {@link Units}. */
const UNITS = Symbol("units");
/**
* A table measurer (DESIGN §5.1) that measures a family with the row `row` gives for it, else
* with the sans table's (Arimo, D895), with caches of its own. `id` enters the determinism key (R-ARCH-6).
*/
function tableMeasurerWith(row, id) {
	const faces = /* @__PURE__ */ new Map();
	const stacks = /* @__PURE__ */ new Map();
	const face = (name) => {
		let f = faces.get(name);
		if (f) return f;
		const r = row(name);
		if (r) faces.set(name, f = toFace(r));
		return f;
	};
	let lastStack;
	let lastFace;
	const faceFor = (stack) => {
		if (stack === lastStack) return lastFace;
		let f = stacks.get(stack);
		if (!f) {
			for (const name of familyNames(stack)) if (f = face(name)) break;
			f ??= face(SANS_FACE);
			if (stacks.size >= 256) stacks.clear();
			stacks.set(stack, f);
		}
		lastStack = stack;
		return lastFace = f;
	};
	const slice = (text, from, to, font, style) => tableWidth(faceFor(font.family), text, from, to, font, style);
	let lastFont;
	let lastMetrics = {
		ascent: 0,
		descent: 0,
		lineHeight: 0
	};
	const measurer = {
		id,
		width: (text, font, style) => slice(text, 0, text.length, font, style),
		metrics(font) {
			if (font === lastFont) return lastMetrics;
			const [ascent, descent, lineHeight] = faceFor(font.family).vertical;
			lastFont = font;
			return lastMetrics = {
				ascent: ascent * font.size / 1e3,
				descent: descent * font.size / 1e3,
				lineHeight: lineHeight * font.size / 1e3
			};
		}
	};
	const units = {
		units: (text, from, to, font, style) => tableUnits(faceFor(font.family), text, from, to, font, style),
		size: tableSize
	};
	return markMonotone(Object.defineProperties(measurer, {
		[SLICE]: { value: slice },
		[UNITS]: { value: units }
	}));
}
/** The table measurer with the built-in tables only. */
const tableMeasurer = tableMeasurerWith(builtInRow, "table");
export { tableMeasurer as a, SMALLER as c, markMonotone as d, glyphEnd as i, Style as l, UNITS as n, tableMeasurerWith as o, builtInRow as r, unitsWidth as s, SLICE as t, isMonotoneMeasurer as u };
