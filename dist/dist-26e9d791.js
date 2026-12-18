import { d as resolveLimits, n as LIMIT_CODES, s as checkLimit, t as DEFAULT_LIMITS } from "./limits-ae4e8715.js";
import { r as layered } from "./layered-31339e28.js";
import { a as marker, c as ClassBuilder, i as classTitle, l as splitClassName, n as prepare, o as markerTrim, r as configDefaults, s as markers, t as styleCache, u as memberLabel } from "./styles-4a1c6aab.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { n as TokenWriter, t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet, i as inKindSet, n as TRIVIA } from "./cursor-394d3dd4.js";
import { a as isLineEnd, n as codePointEnd, o as isUnicodeLetter } from "./chars-7c544850.js";
import { a as isWord, i as isSpace, n as isDigit } from "./word-space-9a1d88ed.js";
import { a as eofNote, d as nodeId, r as STOP } from "./support-37177b07.js";
import { c as ParseState, l as Probe } from "./source-view-4c83cce3.js";
import { n as skipTo, t as significantTokens } from "./view-72e02ac1.js";
import { n as TokenParser, s as quoteFound } from "./document-2487827c.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { n as tokenValue, r as v12Text } from "./v12-text-fd93d336.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
import { d as checkUrl, u as checkLinkTarget } from "./markdown-warning-040546e1.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { a as cls, c as paletteSlots, d as textElement, i as clickCursor, l as placeTitle, p as titledViewBox, s as openSvgRoot } from "./document-186fb429.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { n as edgeLabel } from "./graph-22b6df3f.js";
import { o as routePath } from "./route-d0ce65aa.js";
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/layout/index.js
/**
* Class layout (spec #126 T3): `layoutClass` measures every class box, note and interface
* before layout and lays the graph out with `ctx.layout` (default core's `layered`, D106).
* The renderer (#156) reads `ClassLayout.class`: boxes with their rows and dividers, notes,
* interfaces, namespace groups and edges with their kinds and markers.
*/
/** Measures the model and lays it out with `ctx.layout` (default `layered`). */
function layoutClass(model, ctx) {
	const prepared = prepare(model, ctx);
	return {
		...(ctx.layout ?? layered)(prepared.graph),
		class: prepared
	};
}
const T = {
	DirectionTB: 16,
	DirectionBT: 17,
	DirectionRL: 18,
	DirectionLR: 19,
	AccTitle: 20,
	AccTitleValue: 21,
	AccDescr: 22,
	AccDescrValue: 23,
	AccDescrMultilineValue: 24,
	/** `classDiagram` or `classDiagram-v2` (D101). */
	ClassDiagram: 25,
	/** `[*]`. */
	EdgeState: 26,
	CallbackName: 27,
	CallbackArgs: 28,
	/** The text of a `"…"` string, quotes left out. */
	Str: 29,
	Style: 30,
	ClassDef: 31,
	Namespace: 32,
	/** `{` opening a class or namespace body. */
	StructStart: 33,
	/** `}` closing a class or namespace body. */
	StructStop: 34,
	/** The end of the text inside an unclosed body (empty). */
	EofInStruct: 35,
	Class: 36,
	/** `{` inside a class body. */
	OpenInStruct: 37,
	/** One line of a class body. */
	Member: 38,
	CssClass: 39,
	Callback: 40,
	Link: 41,
	Click: 42,
	NoteFor: 43,
	Note: 44,
	AnnotationStart: 45,
	AnnotationEnd: 46,
	Href: 47,
	/** The text of a `~…~` generic, tildes left out. */
	GenericType: 48,
	/** The text of a backtick-quoted name, backticks left out. */
	BquoteStr: 49,
	LinkTarget: 50,
	/** `<|` or `|>`. */
	Extension: 51,
	/** `<` or `>`. */
	Dependency: 52,
	Composition: 53,
	Aggregation: 54,
	Lollipop: 55,
	/** `--`. */
	Line: 56,
	/** `..`. */
	DottedLine: 57,
	/** `: …` up to a `:`, `;` or line break. */
	Label: 58,
	/** `:::`. */
	StyleSeparator: 59,
	Minus: 60,
	Dot: 61,
	Plus: 62,
	Colon: 63,
	Comma: 64,
	/** `#`. */
	Brkt: 65,
	Pct: 66,
	Equals: 67,
	/** A run of `\w`. */
	Alpha: 68,
	SQS: 69,
	SQE: 70,
	Punctuation: 71,
	Num: 72,
	UnicodeText: 73,
	/** One significant blank. */
	Space: 74,
	/** jison's `EOF` token: the end of the text in a state with an end rule. */
	Eof: 75
};
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/parser/rules.js
/**
* The lexer rules of v12's `classDiagram.jison`, one entry per jison rule and in jison's order
* (index = jison rule number), with the rule lists of each start condition. jison tries a
* state's rules in order and the first that matches wins (no longest match); literals that end
* in a word character carry a trailing `\b`. Each matcher returns the end of its match at `p`,
* or -1, in time linear in what it reads (R-PARSE-7).
*/
/** Start conditions of classDiagram.jison (`struct` and `href` are never entered). */
const S = {
	INITIAL: 0,
	string: 1,
	bqstring: 2,
	generic: 3,
	callback_name: 4,
	callback_args: 5,
	acc_title: 6,
	acc_descr: 7,
	acc_descr_multiline: 8,
	class: 9,
	classBody: 10,
	namespace: 11,
	namespaceBody: 12
};
/** What a rule does to the state stack. */
const A = {
	none: 0,
	begin: 1,
	pop: 2,
	/** Pop twice (`<class>}`). */
	pop2: 3,
	/** Pop and give the match back (`this.less(0)`). */
	popLess: 4,
	/** Pop, then begin {@link Rule.state}. */
	popBegin: 5
};
const LINE_SEPARATOR = 8232;
const PARAGRAPH_SEPARATOR = 8233;
const isLineSep = (c) => c === 10 || c === LINE_SEPARATOR || c === PARAGRAPH_SEPARATOR;
/** The ASCII characters a matcher can start a match with; a matcher absent here may start with any. */
const FIRST = /* @__PURE__ */ new WeakMap();
const startsWith = (m, chars, blank = false) => {
	FIRST.set(m, {
		chars,
		blank
	});
	return m;
};
/** End of the literal `word` at `p` (with jison's trailing `\b` when it ends in `\w`), or -1. */
const lit = (word) => startsWith((x, p) => {
	if (!x.text.startsWith(word, p)) return -1;
	const end = p + word.length;
	return isWord(word.charCodeAt(word.length - 1)) && isWord(x.text.charCodeAt(end)) ? -1 : end;
}, word.charAt(0));
/** One character code. */
const ch = (code) => startsWith((x, p) => x.text.charCodeAt(p) === code ? p + 1 : -1, String.fromCharCode(code));
/** `[^stop]*` (`+` with `min` 1): up to the next `stop`. */
const until = (stop, min = 0) => (x, p) => {
	const i = x.text.indexOf(stop, p);
	const end = i < 0 ? x.text.length : i;
	return end - p >= min ? end : -1;
};
/** `\s*` then `rest` (greedy `\s*` gives nothing back: `rest` never starts with a blank). */
const blanksThen = (rest) => startsWith((x, p) => {
	let i = p;
	while (isSpace(x.text.charCodeAt(i))) i++;
	return rest(x, i);
}, FIRST.get(rest)?.chars, true);
/** `\s*(\r?\n)+`: blanks through the last line feed among them. */
const newlines = (x, p) => {
	let end = -1;
	for (let i = p; isSpace(x.text.charCodeAt(i)); i++) if (x.text.charCodeAt(i) === 10) end = i + 1;
	return end;
};
/** `\s+`. */
const blanks = (x, p) => {
	let i = p;
	while (isSpace(x.text.charCodeAt(i))) i++;
	return i > p ? i : -1;
};
/** `literal\s*`. */
const litBlanks = (word, close) => startsWith((x, p) => {
	if (!x.text.startsWith(word, p)) return -1;
	let i = p + word.length;
	while (isSpace(x.text.charCodeAt(i))) i++;
	if (x.text.charCodeAt(i) !== close) return -1;
	i++;
	while (isSpace(x.text.charCodeAt(i))) i++;
	return i;
}, word.charAt(0));
const end = (x, p) => p >= x.text.length ? p : -1;
/** Next line end as regex `.` sees it, at or after `p` (memoised: `p` never decreases). */
function lineEndFrom(x, p) {
	if (x.lineEndAt >= p) return x.lineEndAt;
	let i = p;
	const t = x.text;
	while (i < t.length && !isLineSep(t.charCodeAt(i))) i++;
	x.lineEndAt = i;
	return i;
}
const DIRECTIONS$1 = [
	"TB",
	"BT",
	"RL",
	"LR"
];
const DIRECTION = "direction";
/**
* `.*direction\s+XX[^\n]*`: the last `direction` on the line from `p` that is followed by
* blanks and `XX` (greedy `.*`), through the next line feed. Once a rule fails on a line it
* fails from every later offset on it, which keeps the scan linear.
*/
const direction = (d) => (x, p) => {
	const t = x.text;
	const le = lineEndFrom(x, p);
	if (x.dirFailed[d] === le) return -1;
	if (x.dirNext !== -1 && x.dirNext < p) x.dirNext = t.indexOf(DIRECTION, p);
	const dd = DIRECTIONS$1[d] ?? "";
	if (x.dirNext !== -1 && x.dirNext < le) for (let k = t.lastIndexOf(DIRECTION, le - 1); k >= p; k = k > 0 ? t.lastIndexOf(DIRECTION, k - 1) : -1) {
		if (k + 9 > le) continue;
		let i = k + 9;
		if (!isSpace(t.charCodeAt(i))) continue;
		while (isSpace(t.charCodeAt(i))) i++;
		if (!t.startsWith(dd, i)) continue;
		const nl = t.indexOf("\n", i + 2);
		return nl < 0 ? t.length : nl;
	}
	x.dirFailed[d] = le;
	return -1;
};
/** `:{1}[^:\n;]+`. */
const label = (x, p) => {
	const t = x.text;
	if (t.charCodeAt(p) !== 58) return -1;
	let i = p + 1;
	for (let c = t.charCodeAt(i); i < t.length && c !== 58 && c !== 10 && c !== 59;) c = t.charCodeAt(++i);
	return i > p + 1 ? i : -1;
};
/** `[^{}\n]*`. */
const member = (x, p) => {
	const t = x.text;
	let i = p;
	for (let c = t.charCodeAt(i); i < t.length && c !== 123 && c !== 125 && c !== 10;) c = t.charCodeAt(++i);
	return i;
};
const word = (x, p) => {
	let i = p;
	while (isWord(x.text.charCodeAt(i))) i++;
	return i > p ? i : -1;
};
const digits = (x, p) => {
	let i = p;
	while (isDigit(x.text.charCodeAt(i))) i++;
	return i > p ? i : -1;
};
/** jison's PUNCTUATION class (its `,-.` is a range: comma, dash and dot). */
const PUNCTUATION_CHARS = "!\"#$%&'*+,-.`?\\/";
const punctuation = (x, p) => PUNCTUATION_CHARS.includes(x.text[p] ?? "\0") ? p + 1 : -1;
const unicode = (x, p) => isUnicodeLetter(x.text.charCodeAt(p)) ? p + 1 : -1;
const space = (x, p) => isSpace(x.text.charCodeAt(p)) ? p + 1 : -1;
/** `\s*o\b`. */
const aggregation = blanksThen((x, p) => x.text.charCodeAt(p) === 111 && !isWord(x.text.charCodeAt(p + 1)) ? p + 1 : -1);
const two = (a, b) => startsWith((x, p) => x.text.charCodeAt(p) === a && x.text.charCodeAt(p + 1) === b ? p + 2 : -1, String.fromCharCode(a));
/** `\([\s]*\)`. */
const emptyArgs = (x, p) => {
	if (x.text.charCodeAt(p) !== 40) return -1;
	let i = p + 1;
	while (isSpace(x.text.charCodeAt(i))) i++;
	return x.text.charCodeAt(i) === 41 ? i + 1 : -1;
};
/** `call[\s]+`. */
const call = (x, p) => {
	if (!x.text.startsWith("call", p)) return -1;
	return blanks(x, p + 4);
};
/** `%%(?!\{)*[^\n]*(\r?\n?)+` (the quantified lookahead matches empty): to the end of the line and every line feed after it. */
const comment = (x, p) => {
	if (x.text.charCodeAt(p) !== 37 || x.text.charCodeAt(p + 1) !== 37) return -1;
	let i = x.text.indexOf("\n", p);
	if (i < 0) return x.text.length;
	while (x.text.charCodeAt(i) === 10) i++;
	return i;
};
const r = (match, kind = -1, action = A.none, state = 0) => ({
	match,
	kind,
	action,
	state
});
/** jison rules 0–98, in order. */
const RULES = [
	r(direction(0), T.DirectionTB),
	r(direction(1), T.DirectionBT),
	r(direction(2), T.DirectionRL),
	r(direction(3), T.DirectionLR),
	r(comment, Kind.Comment),
	r(comment, Kind.Comment),
	r(litBlanks("accTitle", 58), T.AccTitle, A.begin, S.acc_title),
	r(until("\n"), T.AccTitleValue, A.pop),
	r(litBlanks("accDescr", 58), T.AccDescr, A.begin, S.acc_descr),
	r(until("\n"), T.AccDescrValue, A.pop),
	r(litBlanks("accDescr", 123), -1, A.begin, S.acc_descr_multiline),
	r(ch(125), -1, A.pop),
	r(until("}"), T.AccDescrMultilineValue),
	r(newlines, Kind.Newline),
	r(blanks),
	r(lit("classDiagram-v2"), T.ClassDiagram),
	r(lit("classDiagram"), T.ClassDiagram),
	r(lit("[*]"), T.EdgeState),
	r(call, -1, A.begin, S.callback_name),
	r(emptyArgs, -1, A.pop),
	r(ch(40), -1, A.popBegin, S.callback_args),
	r(until("("), T.CallbackName),
	r(ch(41), -1, A.pop),
	r(until(")"), T.CallbackArgs),
	r(ch(34), -1, A.pop),
	r(until("\""), T.Str),
	r(ch(34), -1, A.begin, S.string),
	r(lit("style"), T.Style),
	r(lit("classDef"), T.ClassDef),
	r(lit("namespace"), T.Namespace, A.begin, S.namespace),
	r(newlines, Kind.Newline, A.pop),
	r(blanks),
	r(ch(123), T.StructStart, A.begin, S.namespaceBody),
	r(ch(125), -1, A.popLess),
	r(ch(125), T.StructStop, A.pop),
	r(end, T.EofInStruct),
	r(newlines, Kind.Newline),
	r(blanks),
	r(lit("[*]"), T.EdgeState),
	r(lit("class"), T.Class, A.begin, S.class),
	r(newlines, Kind.Newline, A.pop),
	r(blanks),
	r(ch(125), T.StructStop, A.pop2),
	r(ch(123), T.StructStart, A.begin, S.classBody),
	r(ch(125), T.StructStop, A.pop),
	r(end, T.EofInStruct),
	r(lit("[*]"), T.EdgeState),
	r(ch(123), T.OpenInStruct),
	r(ch(10)),
	r(member, T.Member),
	r(lit("cssClass"), T.CssClass),
	r(lit("callback"), T.Callback),
	r(lit("link"), T.Link),
	r(lit("click"), T.Click),
	r(lit("note for"), T.NoteFor),
	r(lit("note"), T.Note),
	r(two(60, 60), T.AnnotationStart),
	r(two(62, 62), T.AnnotationEnd),
	r(lit("href"), T.Href),
	r(ch(126), -1, A.pop),
	r(until("~"), T.GenericType),
	r(ch(126), -1, A.begin, S.generic),
	r(ch(96), -1, A.pop),
	r(until("`", 1), T.BquoteStr),
	r(ch(96), -1, A.begin, S.bqstring),
	r(lit("_self"), T.LinkTarget),
	r(lit("_blank"), T.LinkTarget),
	r(lit("_parent"), T.LinkTarget),
	r(lit("_top"), T.LinkTarget),
	r(blanksThen(two(60, 124)), T.Extension),
	r(blanksThen(two(124, 62)), T.Extension),
	r(blanksThen(ch(62)), T.Dependency),
	r(blanksThen(ch(60)), T.Dependency),
	r(blanksThen(ch(42)), T.Composition),
	r(aggregation, T.Aggregation),
	r(blanksThen(two(40, 41)), T.Lollipop),
	r(two(45, 45), T.Line),
	r(two(46, 46), T.DottedLine),
	r(label, T.Label),
	r(lit(":::"), T.StyleSeparator),
	r(ch(45), T.Minus),
	r(ch(46), T.Dot),
	r(ch(43), T.Plus),
	r(ch(58), T.Colon),
	r(ch(44), T.Comma),
	r(ch(35), T.Brkt),
	r(ch(35), T.Brkt),
	r(ch(37), T.Pct),
	r(ch(61), T.Equals),
	r(ch(61), T.Equals),
	r(word, T.Alpha),
	r(ch(91), T.SQS),
	r(ch(93), T.SQE),
	r(punctuation, T.Punctuation),
	r(digits, T.Num),
	r(unicode, T.UnicodeText),
	r(space, T.Space),
	r(space, T.Space),
	r(end, T.Eof)
];
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
/** The `<*>` rules. */
const ALL = [
	26,
	...range(50, 58),
	61,
	...range(64, 82),
	...range(87, 96),
	98
];
const withAll = (own) => [.../* @__PURE__ */ new Set([...own, ...ALL])].sort((a, b) => a - b);
/** Each start condition's rules, in the order jison tries them. */
const CONDITIONS = [
	withAll([
		...range(0, 6),
		8,
		10,
		13,
		14,
		15,
		16,
		17,
		18,
		27,
		28,
		29,
		39,
		...range(83, 86),
		97
	]),
	withAll([24, 25]),
	withAll([62, 63]),
	withAll([59, 60]),
	withAll([
		19,
		20,
		21
	]),
	withAll([22, 23]),
	withAll([7]),
	withAll([9]),
	withAll([11, 12]),
	withAll([
		40,
		41,
		42,
		43
	]),
	withAll([
		44,
		45,
		46,
		47,
		48,
		49
	]),
	withAll([
		29,
		30,
		31,
		32,
		33
	]),
	withAll([
		29,
		34,
		35,
		36,
		37,
		38,
		39
	])
];
/** `rules` memo: per state, by the character at the offset (128: any other). */
const AT = CONDITIONS.map(() => []);
/**
* The rules of `state` that can match where the text has `c` (its code, NaN past the end), in
* jison's order. A rule that starts with some other character cannot match there, so the first
* match is the one {@link CONDITIONS} gives, found without trying those.
*/
function rulesAt(state, c) {
	const all = CONDITIONS[state] ?? [];
	if (Number.isNaN(c)) return all;
	const k = c < 128 ? c : 128;
	return (AT[state] ??= [])[k] ??= all.filter((i) => canStart(RULES[i], k));
}
/** Whether `rule` may start a match at character `c` (below 128; 128 for a non-ASCII one). */
function canStart(rule, c) {
	const first = FIRST.get(rule.match);
	if (first?.chars === void 0) return true;
	if (c === 128) return first.blank;
	return first.chars.includes(String.fromCharCode(c)) || first.blank && isSpace(c);
}
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/parser/lexer.js
/**
* Class-diagram lexer: v12's `classDiagram.jison` lexer rules ({@link RULES}), run on exactly
* the text v12's lexer saw (`v12Text`), with every token mapped back to its source range
* (DESIGN §4.3). The source is never rewritten. Comments and directives v12 removed before
* lexing are trivia tokens with their own ranges, in source order.
*
* jison semantics kept: per state, the first rule that matches wins; a rule without a token
* skips its match; at the end of the text the rules are tried once more (the `<<EOF>>` rules
* and empty values), then lexing stops. Where jison would throw, v13 writes one `Error` token
* for the character, resets to the initial state and carries on (for recovery).
*
* Every scan is linear in the text it consumes (R-PARSE-7).
*/
/** Start condition names by number, for the probe's lexer mode (jison's names). */
const JISON_STATE = {
	classBody: "class-body",
	namespaceBody: "namespace-body"
};
const S_NAMES = /* @__PURE__ */ Object.keys(S).map((k) => JISON_STATE[k] ?? k);
/**
* Lex a class source as v12 saw it (`v12`), writing v12's removed spans as trivia. `from` (a
* source offset) starts the lex there in the initial state, as the parser does after an error
* inside a string or other lexer mode, with `states` pushed over the initial state (the
* namespace bodies open there). With a `probe`, the start condition at the probe's
* offset is recorded as its mode.
*/
function lex(src, v12, onRule, probe, from = 0, states = []) {
	return new ClassLexer(src, v12, v12.holes, onRule).run(from, probe, states);
}
var ClassLexer = class {
	src;
	v12;
	holes;
	onRule;
	scan;
	w;
	starts = [];
	ends = [];
	stack = [S.INITIAL];
	hole = 0;
	constructor(src, v12, holes, onRule) {
		this.src = src;
		this.v12 = v12;
		this.holes = holes;
		this.onRule = onRule;
		this.scan = {
			text: v12.text,
			dirFailed: (/* @__PURE__ */ new Int32Array(4)).fill(-1),
			dirNext: -2,
			lineEndAt: -1
		};
		this.w = new TokenWriter((v12.text.length >> 2) + 8);
	}
	run(from, probe, states) {
		const n = this.v12.text.length;
		this.stack.push(...states);
		let p = from > 0 ? this.textIndex(from) : 0;
		while ((this.holes[this.hole]?.start ?? 1e400) < from) this.hole++;
		for (let done = false; !done;) {
			if (p >= n) done = true;
			const before = p;
			const mode = probe ? S_NAMES[this.stack[this.stack.length - 1] ?? 0] ?? "" : "";
			const at = this.step(p);
			if (at >= 0) p = at;
			else if (p < n) {
				const end = codePointEnd(this.v12.text, p);
				this.emit(Kind.Error, p, end);
				this.stack.length = 1;
				this.stack[0] = S.INITIAL;
				p = end;
			}
			probe?.lexed(this.sourceStart(before), this.sourceStart(p), mode);
		}
		probe?.lexed(this.src.length, this.src.length, S_NAMES[this.stack[this.stack.length - 1] ?? 0] ?? "");
		this.trivia(this.src.length + 1);
		const tokens = this.w.finish(this.src);
		this.starts.push(this.v12.length);
		this.ends.push(this.v12.length);
		return {
			tokens,
			textStart: Int32Array.from(this.starts),
			textEnd: Int32Array.from(this.ends),
			v12: this.v12
		};
	}
	/** Apply the first matching rule of the current state at `p`: the new offset, or -1. */
	step(p) {
		const state = this.stack[this.stack.length - 1] ?? S.INITIAL;
		for (const k of rulesAt(state, this.scan.text.charCodeAt(p))) {
			const rule = RULES[k];
			const e = rule.match(this.scan, p);
			if (e < 0) continue;
			this.onRule?.(k);
			this.act(rule);
			if (rule.action === A.popLess) return p;
			if (rule.kind >= 0) this.emit(rule.kind, p, e);
			return e;
		}
		return -1;
	}
	act(rule) {
		const st = this.stack;
		const pop = () => {
			if (st.length > 1) st.pop();
		};
		switch (rule.action) {
			case A.begin:
				st.push(rule.state);
				break;
			case A.pop:
			case A.popLess:
				pop();
				break;
			case A.pop2:
				pop();
				pop();
				break;
			case A.popBegin:
				pop();
				st.push(rule.state);
		}
	}
	/** Index of the first character of v12's text at or after source offset `at`. */
	textIndex(at) {
		const v = this.v12;
		if (!v.starts) return Math.max(0, Math.min(at - v.from, v.length));
		let lo = 0;
		let hi = v.length;
		while (lo < hi) {
			const mid = lo + hi >> 1;
			if ((v.starts[mid] ?? 0) < at) lo = mid + 1;
			else hi = mid;
		}
		return lo;
	}
	/** Source offset where `text[i]` starts (the end of the source past v12's own text). */
	sourceStart(i) {
		const v = this.v12;
		if (i >= v.length) return this.src.length;
		return v.starts ? v.starts[i] ?? 0 : v.from + i;
	}
	/** Source offset where `text[i]` ends. */
	sourceEnd(i) {
		const v = this.v12;
		if (i >= v.length) return this.src.length;
		return v.ends ? v.ends[i] ?? 0 : v.from + i + 1;
	}
	/** Write the removed spans that start before `at` (a source offset) as trivia. */
	trivia(at) {
		const hs = this.holes;
		for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) {
			this.w.push(h.kind === "comment" ? Kind.Comment : Kind.Directive, h.start, h.end);
			this.starts.push(-1);
			this.ends.push(-1);
		}
	}
	emit(kind, s, e) {
		const start = this.sourceStart(s);
		const end = e > s ? this.sourceEnd(e - 1) : start;
		this.trivia(start);
		this.w.push(kind, start, end);
		this.starts.push(s);
		this.ends.push(e);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/parser/detect.js
/**
* Class-diagram detection, as v12's `classDetector-V2` saw the text (`/^\s*classDiagram/`):
* after the front matter, with directives and `%%` comments removed. It matches
* `classDiagram-v2` too (D101), and any word that starts with `classDiagram`, as v12 did.
*/
/** v12 diagram type of a class-diagram source, or undefined when it is not one. */
function detectClass(src, pre = preprocess(src)) {
	return src.startsWith("classDiagram", diagramStart(src, pre)) ? "classDiagram" : void 0;
}
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/parser/tables.js
/** jison `alphaNumToken`. */
const ALPHANUM = kindSet(T.UnicodeText, T.Num, T.Alpha, T.Minus);
/** What a `className` / `namespaceName` starts with. */
const NAME_START = [
	T.Alpha,
	T.Num,
	T.Minus,
	T.UnicodeText,
	T.BquoteStr
];
const NAME_PART = kindSet(...NAME_START);
const NAME_NEXT = [
	T.Dot,
	T.GenericType,
	...NAME_START
];
const NS_NEXT = [T.Dot, ...NAME_START];
const GENERIC = [T.GenericType];
const ALPHANUM_KINDS = [
	T.Alpha,
	T.Num,
	T.Minus,
	T.UnicodeText
];
const RELATION_TYPES = {
	[T.Aggregation]: "aggregation",
	[T.Extension]: "extension",
	[T.Composition]: "composition",
	[T.Dependency]: "dependency",
	[T.Lollipop]: "lollipop"
};
const RELATION_TYPE_KINDS = [
	T.Aggregation,
	T.Extension,
	T.Composition,
	T.Dependency,
	T.Lollipop
];
const LINE_KINDS = [T.Line, T.DottedLine];
const RELATION_START = [...RELATION_TYPE_KINDS, ...LINE_KINDS];
const RELATION_START_SET = kindSet(...RELATION_START);
const AFTER_NAME = [
	T.Str,
	...RELATION_START,
	T.Label
];
const STR = [T.Str];
const SQE = [T.SQE];
const LABEL = [T.Label];
const AFTER_CLASS = [
	T.SQS,
	T.StyleSeparator,
	T.StructStart,
	T.AnnotationStart
];
const AFTER_LABEL = [
	T.StyleSeparator,
	T.StructStart,
	T.AnnotationStart
];
const STRUCT_START = [T.StructStart];
const BODY = [T.Member, T.StructStop];
const ANNOTATION_END = [T.AnnotationEnd];
const AFTER_NS_NAME = [T.SQS, T.StructStart];
const STYLE_PART_KINDS = [
	T.Alpha,
	T.Num,
	T.Colon,
	T.Space,
	T.Brkt,
	T.Style,
	T.Pct,
	T.Label
];
const STYLE_PART = kindSet(...STYLE_PART_KINDS);
const COMMA = [T.Comma];
const ALPHA = [T.Alpha];
const CLICK_ACTION = [T.CallbackName, T.Href];
const CALLBACK_ARGS = [T.CallbackArgs];
const LINK_TARGET = [T.LinkTarget];
const AFTER_URL = [T.Str, T.LinkTarget];
const CLASS_DIAGRAM = [T.ClassDiagram];
const NEWLINE = [Kind.Newline];
const SEPARATOR = [Kind.Newline, T.Eof];
const NS_SEPARATOR = [Kind.Newline, T.StructStop];
const ACC_TITLE_VALUE = [T.AccTitleValue];
const ACC_DESCR_VALUE = [T.AccDescrValue];
const STATEMENT_KEYWORDS = [
	T.Class,
	T.Namespace,
	T.AnnotationStart,
	T.NoteFor,
	T.Note,
	T.Style,
	T.CssClass,
	T.ClassDef,
	T.Callback,
	T.Link,
	T.Click,
	T.DirectionTB,
	T.DirectionBT,
	T.DirectionRL,
	T.DirectionLR,
	T.AccTitle,
	T.AccDescr,
	T.AccDescrMultilineValue
];
/** What a statement starts with (jison `statement`). */
const STATEMENT_KINDS = [
	...NAME_START,
	...STATEMENT_KEYWORDS,
	T.Member
];
const DOC_KINDS = [...STATEMENT_KINDS, T.Eof];
/** jison `classStatements`: what a namespace body holds. */
const NS_ITEM_KINDS = [
	T.Class,
	T.NoteFor,
	T.Note,
	T.Namespace
];
const NS_BODY_KINDS = [...NS_ITEM_KINDS, T.StructStop];
const NS_FIRST_KINDS = [...NS_BODY_KINDS, Kind.Newline];
const DIRECTIONS = {
	[T.DirectionTB]: "TB",
	[T.DirectionBT]: "BT",
	[T.DirectionRL]: "RL",
	[T.DirectionLR]: "LR"
};
/** Tokens a lexer mode makes from text that may run to the end: reported at their opener. */
const MODE_KINDS = kindSet(T.Str, T.GenericType, T.CallbackName, T.CallbackArgs, T.AccDescrMultilineValue);
const UNCLOSED = {
	[T.Str]: [
		"string",
		"quote `\"`",
		"UNCLOSED_STRING"
	],
	[T.GenericType]: [
		"generic type",
		"`~`",
		"UNCLOSED_GENERIC"
	],
	[T.CallbackName]: [
		"callback",
		"`(`",
		"UNCLOSED_CALLBACK"
	],
	[T.CallbackArgs]: [
		"callback arguments",
		"`)`",
		"UNCLOSED_CALLBACK_ARGS"
	],
	[T.AccDescrMultilineValue]: [
		"accessible description",
		"`}`",
		"UNCLOSED_ACC_DESCR"
	]
};
/**
* Kinds a probe's cursor follows rather than extends when the token ends at the offset:
* relationship arrows, separators and brackets. Name kinds are absent, so `Fo` is a word.
*/
const PROBE_FOLLOWS = kindSet(...RELATION_START, T.StyleSeparator, T.StructStart, T.StructStop, T.SQS, T.SQE, T.AnnotationStart, T.AnnotationEnd, T.Comma, T.Dot, T.Colon);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`classDiagram`", [T.ClassDiagram]],
	["a class name", NAME_START],
	["a relationship such as `<|--` or `-->`", RELATION_START],
	["a quoted string", [T.Str]],
	["a member such as `: +name`", [T.Label]],
	["`.`", [T.Dot]],
	["a generic type such as `~T~`", [T.GenericType]],
	["a label such as `[\"text\"]`", [T.SQS]],
	["`]`", [T.SQE]],
	["`:::`", [T.StyleSeparator]],
	["`{`", [T.StructStart]],
	["`}`", [T.StructStop]],
	["a member line", [T.Member]],
	["an annotation such as `<<interface>>`", [T.AnnotationStart]],
	["`>>`", [T.AnnotationEnd]],
	["a callback such as `call fn()`", [T.CallbackName]],
	["callback arguments", [T.CallbackArgs]],
	["`href`", [T.Href]],
	["a link target such as `_blank`", [T.LinkTarget]],
	["`,`", [T.Comma]],
	["text", [T.AccTitleValue, T.AccDescrValue]],
	["a statement such as `class`, `namespace`, `note` or a relationship", STATEMENT_KEYWORDS],
	["a line break", [Kind.Newline]],
	["the end of the text", [
		Kind.EOF,
		T.Eof,
		T.EofInStruct
	]]
]);
/** The same for styles, whose parts are words, colons and labels. */
/** The same inside a namespace body, which holds classes, notes and namespaces only. */
const NS_EXPECTED = new ExpectedTable([
	["a class such as `class A`", [T.Class]],
	["a note", [T.Note, T.NoteFor]],
	["a namespace", [T.Namespace]],
	["`}`", [T.StructStop]],
	["a line break", [Kind.Newline]]
]);
const STYLE_EXPECTED = new ExpectedTable([
	["a style such as `fill:#f9f`", STYLE_PART_KINDS],
	["`,`", [T.Comma]],
	["a line break", [Kind.Newline]]
]);
/** How each statement is written, for errors inside it. */
const STATEMENT_HINTS = {
	[T.Class]: "write it as `class Name`, with an optional `[\"label\"]`, `:::style`, `<<annotation>>` or `{ members }`",
	[T.Namespace]: "write it as `namespace Name {` with classes and notes inside, then `}`",
	[T.NoteFor]: "write it as `note for Class \"text\"`",
	[T.Note]: "write it as `note \"text\"`",
	[T.AnnotationStart]: "write it as `<<annotation>> Class`, e.g. `<<interface>> Shape`",
	[T.Style]: "write it as `style Class styles`, e.g. `style Shape fill:#f9f`",
	[T.CssClass]: "write it as `cssClass \"Class1,Class2\" name`",
	[T.ClassDef]: "write it as `classDef name styles`, e.g. `classDef hot fill:#f96`",
	[T.Callback]: "write it as `callback Class \"function\"`",
	[T.Link]: "write it as `link Class \"url\"`",
	[T.Click]: "write it as `click Class call fn()` or `click Class href \"url\"`, e.g. `click Shape href \"https://example.com\"`"
};
/** `: text` → `text` (v12 `cleanupLabel`). */
const cleanupLabel = (label) => (label.startsWith(":") ? label.substring(1) : label).trim();
/** Where recovery resumes at the top level and inside a namespace (R-PARSE-4). */
const BOUNDARY = kindSet(Kind.EOF, T.Eof, Kind.Newline);
const NS_BOUNDARY = kindSet(Kind.EOF, T.Eof, Kind.Newline, T.StructStop, T.EofInStruct);
/** Index into the lex of each significant token (the tokens {@link significantTokens} keeps). */
function significantIndex(l) {
	const { kind, length } = l.tokens;
	const out = new Int32Array(length);
	let o = 0;
	for (let j = 0; j < length; j++) if (TRIVIA[kind[j] ?? Kind.EOF] !== 1) out[o++] = j;
	return out.subarray(0, o);
}
/** `r` without the blanks at its ends; with `skip`, also without its first `skip` characters. */
function trimmed(src, r, skip = 0) {
	let s = Math.min(r.start + skip, r.end);
	let e = r.end;
	while (s < e && isSpace(src.charCodeAt(s))) s++;
	while (e > s && isSpace(src.charCodeAt(e - 1))) e--;
	return {
		start: s,
		end: e
	};
}
/** Statement keywords a member line can start with (`accTitle` and `accDescr` take a `:`). */
const STATEMENT_WORDS = /* @__PURE__ */ new Set([
	"class",
	"namespace",
	"note",
	"style",
	"classDef",
	"cssClass",
	"click",
	"link",
	"callback",
	"direction",
	"accTitle",
	"accDescr"
]);
/** Whether a member line reads as a statement: a keyword, or a name then `--` or `..`. */
function looksLikeStatement(line) {
	const t = line.trim();
	let w = 0;
	while (w < t.length && /[A-Za-z]/.test(t[w] ?? "")) w++;
	if (w > 0 && STATEMENT_WORDS.has(t.slice(0, w)) && (w === t.length || /[\s:{]/.test(t[w] ?? ""))) return true;
	return /^[\w`]/.test(t) && (t.includes("--") || t.includes(".."));
}
const NS_HINT = "only classes, notes and namespaces go inside a namespace; put relationships and members after its `}`";
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/parser/base.js
/** A name that reads the same without backticks: letters, digits, `_` and `-`. */
const PLAIN_NAME = /^[\p{L}\p{N}_-]+$/u;
var ParserBase = class extends TokenParser {
	options;
	/** Class mentions in source order; their ids are set at the end ({@link mentionIds}). */
	mentions = [];
	interfaces = /* @__PURE__ */ new Map();
	pre;
	v12;
	st = new ParseState();
	ids;
	db;
	probe;
	fullTokens;
	lexed;
	tokens;
	/** Index into {@link lexed} of each significant token. */
	at;
	/** Source offset {@link tokens} was lexed from (after a restart, mid-document). */
	viewFrom;
	hint;
	restartFrom = -1;
	lastRestart = -1;
	restarts = 0;
	children = [];
	frames = [];
	needSeparator = false;
	statementCount = 0;
	ended = false;
	maxEdges;
	maxNodes;
	maxDepth;
	constructor(src, options) {
		super(src);
		this.options = options;
		const pre = this.pre = options.preprocessed ?? preprocess(src);
		if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
		this.ids = this.st.ids;
		const diagnostics = this.st.diagnostics;
		this.db = new ClassBuilder({ error: (code, message, range) => {
			diagnostics.error(code, message, range);
		} });
		this.maxEdges = options.maxEdges ?? DEFAULT_LIMITS.maxEdges;
		this.maxNodes = options.maxNodes ?? DEFAULT_LIMITS.maxNodes;
		this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
		this.v12 = v12Text(src, pre.bodyStart, pre.directives.map((d) => d.range), true);
		const probe = options.probe === void 0 ? void 0 : new Probe(src, options.probe, PROBE_FOLLOWS);
		this.probe = probe;
		this.viewFrom = pre.bodyStart;
		this.fullTokens = this.lexed = lex(src, this.v12, void 0, probe);
		this.tokens = significantTokens(this.lexed.tokens);
		this.at = significantIndex(this.lexed);
		if (probe) {
			if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
			else probe.trivia(this.lexed.tokens);
		}
	}
	start(j) {
		return this.tokens.start[j] ?? this.src.length;
	}
	end(j) {
		return this.tokens.end[j] ?? this.src.length;
	}
	/** A token's text as v12's parser read it. */
	val(j = this.i) {
		const k = this.at[j];
		return k === void 0 ? "" : tokenValue(this.lexed, k);
	}
	/** Probe hook: the parser tests the current token for `kinds` (a constant list). */
	tested(kinds) {
		const p = this.probe;
		if (p?.isAt(this.tokens, this.i, this.viewFrom)) p.tested(kinds, this.start(this.i));
	}
	/** Source start of a token, with the text the lexer consumed without a token before it. */
	tokStart(j) {
		const { src } = this;
		const s = this.start(j);
		switch (this.kind(j)) {
			case T.Str: return src[s - 1] === "\"" ? s - 1 : s;
			case T.GenericType: return src[s - 1] === "~" ? s - 1 : s;
			case T.BquoteStr: return src[s - 1] === "`" ? s - 1 : s;
			case T.CallbackArgs: return src[s - 1] === "(" ? s - 1 : s;
			case T.CallbackName: {
				let b = s;
				while (b > 0 && isSpace(src.charCodeAt(b - 1))) b--;
				return src.startsWith("call", b - 4) ? b - 4 : s;
			}
			case T.AccDescrMultilineValue: {
				let b = s;
				while (b > 0 && isSpace(src.charCodeAt(b - 1))) b--;
				if (src[b - 1] !== "{") return s;
				b--;
				while (b > 0 && isSpace(src.charCodeAt(b - 1))) b--;
				return src.startsWith("accDescr", b - 8) ? b - 8 : s;
			}
			default: return s;
		}
	}
	tokEnd(j) {
		const { src } = this;
		const e = this.end(j);
		switch (this.kind(j)) {
			case T.Str: return src[e] === "\"" ? e + 1 : e;
			case T.GenericType: return src[e] === "~" ? e + 1 : e;
			case T.BquoteStr: return src[e] === "`" ? e + 1 : e;
			case T.CallbackArgs: return src[e] === ")" ? e + 1 : e;
			case T.AccDescrMultilineValue: return src[e] === "}" ? e + 1 : e;
			default: return e;
		}
	}
	range(a, b = a) {
		return {
			start: this.tokStart(a),
			end: this.tokEnd(b)
		};
	}
	/** From token `from` to the last one consumed. */
	span(from) {
		const start = this.tokStart(from);
		return {
			start,
			end: this.i > from ? this.tokEnd(this.i - 1) : start
		};
	}
	/** The text of a token with its range (quotes included). */
	textNode(j) {
		return {
			text: this.val(j),
			range: this.range(j)
		};
	}
	/** How an error message names the token at `j`. */
	found(j = this.i) {
		const k = this.kind(j);
		if (k === Kind.EOF || k === T.Eof || k === T.EofInStruct) return "the end of the text";
		if (k === Kind.Newline) return "a line break";
		if (k === Kind.Error) return `the character \`${this.val(j)}\``;
		const r = this.range(j);
		return quoteFound(this.src.slice(r.start, r.end));
	}
	/** Offset of the line break ending the line that holds `at`. */
	lineBreakAfter(at) {
		const { src } = this;
		let e = at;
		while (e < src.length && !isLineEnd(src.charCodeAt(e))) e++;
		return e;
	}
	/** Whether a lexer-mode token from token `from` on, before the current one, runs to the end. */
	runsToEnd(from) {
		for (let j = from; j < this.i; j++) if (inKindSet(MODE_KINDS, this.kind(j)) && this.end(j) >= this.src.length) return true;
		return false;
	}
	restartAt(at) {
		if (at > this.lastRestart && at <= this.src.length && this.restarts < 64) this.restartFrom = at;
	}
	/**
	* A token of a lexer mode (a string, a generic type, …) at or just before the error that
	* ran to the end of the text: the cause, reported at its opener.
	*/
	unclosedMode() {
		const { i, src } = this;
		for (let j = i; j >= 0 && j >= i - 2; j--) {
			if (!inKindSet(MODE_KINDS, this.kind(j))) continue;
			const s = this.start(j);
			const e = this.end(j);
			if (e < src.length || this.tokEnd(j) !== e) continue;
			if (s === e && this.tokStart(j) === s) continue;
			const [what, closer, code] = UNCLOSED[this.kind(j)] ?? [
				"text",
				"closer",
				"UNCLOSED"
			];
			const opener = {
				start: this.tokStart(j),
				end: s
			};
			const written = src.slice(opener.start, opener.end).trim();
			this.st.diagnostics.error(code, `Unclosed ${what}: the ${written ? `\`${written}\`` : "text"} has no closing ${closer}. Add ${closer} to close it.`, opener.end > opener.start ? opener : {
				start: s,
				end: Math.min(s + 1, src.length)
			}, eofNote(src));
			this.restartAt(this.lineBreakAfter(s));
			return true;
		}
		return false;
	}
	/** Record what was found where one of `want` was expected. */
	report(want, hint, table = EXPECTED) {
		this.tested(want);
		const { st } = this;
		if (this.unclosedMode()) return;
		const k = this.kind();
		const where = this.range(this.i);
		if (k === Kind.Error) {
			const why = hint ?? this.hint;
			st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${this.val()}\`${why ? `; ${why}` : ""}.`, where, { expected: table.names(want) });
			return;
		}
		st.diagnostics.unexpected("UNEXPECTED", where, table.names(want), this.found(), void 0, hint ?? this.hint);
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint, table = EXPECTED) {
		this.report(want, hint, table);
		throw STOP;
	}
	/** Skip to the next statement boundary after an error (R-PARSE-4). */
	recover() {
		const { probe } = this;
		const frame = this.frames[this.frames.length - 1];
		if (frame) {
			frame.needSeparator = true;
			frame.items++;
		} else {
			this.needSeparator = true;
			this.statementCount++;
		}
		if (this.restartFrom < 0) {
			probe?.freeze();
			this.i = skipTo(this.tokens, this.i, frame ? NS_BOUNDARY : BOUNDARY);
			return;
		}
		const from = this.restartFrom;
		this.restartFrom = -1;
		this.lastRestart = from;
		this.restarts++;
		const lexedAgain = probe !== void 0 && from < probe.offset ? probe : void 0;
		if (lexedAgain) lexedAgain.reset();
		else probe?.freeze(true);
		const stack = [];
		for (const _ of this.frames) stack.push(S.namespace, S.namespaceBody);
		this.lexed = lex(this.src, this.v12, void 0, lexedAgain, from, stack);
		this.tokens = significantTokens(this.lexed.tokens);
		this.at = significantIndex(this.lexed);
		this.viewFrom = from;
		this.i = 0;
	}
	expect(k, want = [k]) {
		this.tested(want);
		if (this.kind() !== k) this.fail(want);
		return this.i++;
	}
	/** jison `className`: names joined by `.` or written together, an optional `~T~` last. */
	className() {
		const from = this.i;
		let raw = "";
		for (;;) {
			this.tested(NAME_START);
			const k = this.kind();
			if (inKindSet(ALPHANUM, k)) {
				raw += this.val(this.i++);
				this.tested(NAME_NEXT);
				const n = this.kind();
				if (n === T.Dot) {
					raw += ".";
					this.i++;
					continue;
				}
				if (n === T.GenericType) {
					raw += `~${this.val(this.i++)}~`;
					break;
				}
				if (inKindSet(NAME_PART, n)) continue;
				break;
			}
			if (k === T.BquoteStr) {
				raw += this.backtickName();
				this.tested(GENERIC);
				if (this.kind() === T.GenericType) raw += `~${this.val(this.i++)}~`;
				break;
			}
			this.fail(NAME_START);
		}
		return {
			raw,
			id: splitClassName(raw).id,
			range: this.span(from)
		};
	}
	/** jison `namespaceName`: like {@link className}, without a generic type. */
	namespaceName() {
		const from = this.i;
		let raw = "";
		for (;;) {
			this.tested(NAME_START);
			const k = this.kind();
			if (inKindSet(ALPHANUM, k)) {
				raw += this.val(this.i++);
				this.tested(NS_NEXT);
				const n = this.kind();
				if (n === T.Dot) {
					raw += ".";
					this.i++;
					continue;
				}
				if (inKindSet(NAME_PART, n)) continue;
				break;
			}
			if (k === T.BquoteStr) {
				raw += this.backtickName();
				break;
			}
			this.fail(NAME_START);
		}
		return [raw, this.span(from)];
	}
	/**
	* A backtick-quoted name. Without its closing backtick it runs to the end of the text, which v12
	* accepted, with the line break it appended: kept so, with a warning.
	*/
	backtickName() {
		const j = this.i++;
		const k = this.at[j] ?? 0;
		const { textStart, textEnd, v12 } = this.lexed;
		const e = textEnd[k] ?? 0;
		if (e <= v12.length || this.src[this.end(j)] === "`") return this.val(j);
		const r = this.range(j);
		this.st.diagnostics.warning("UNCLOSED_NAME", "Unclosed name: this backtick has no closing backtick, so the name runs to the end of the text. Add a backtick to close it.", {
			start: r.start,
			end: Math.min(r.start + 1, this.src.length)
		}, eofNote(this.src));
		return this.val(j) + v12.text.slice(Math.max(v12.length, textStart[k] ?? 0), e);
	}
	/** jison `alphaNumToken`: one token. */
	alphaNumToken() {
		this.tested(ALPHANUM_KINDS);
		if (!inKindSet(ALPHANUM, this.kind())) this.fail(ALPHANUM_KINDS);
		return this.val(this.i++);
	}
	/** A `"…"` value (one Str token). */
	str() {
		const j = this.expect(T.Str, STR);
		return this.textNode(j);
	}
	/** jison `classLabel`: `["text"]`. */
	classLabel() {
		const from = this.i++;
		const text = this.str().text;
		this.expect(T.SQE, SQE);
		return {
			text,
			range: this.span(from)
		};
	}
	/**
	* The range of a name's symbol: the id alone, inside its backticks and without the generic
	* type written after it (`A` of `A~T~`, also when `A` is backtick-quoted), so that rename edits the name
	* only (D92). A name whose text does not start with its id keeps the whole range (the
	* service then leaves it out).
	*/
	idRange(id, range) {
		const { src } = this;
		let start = range.start;
		if (src[start] === "`" && src[start + 1 + id.length] === "`" && PLAIN_NAME.test(id)) start++;
		if (id === "" || src.slice(start, start + id.length) !== id) return range;
		return {
			start,
			end: start + id.length
		};
	}
	symbolRange(name) {
		return this.idRange(name.id, name.range);
	}
	/** A mention of a class name: its AST node (id set by {@link mentionIds}) and symbol. */
	ref(name, created) {
		this.st.symbol(name.id, "class", this.symbolRange(name), created ? "def" : "ref");
		return this.mention({
			id: "",
			type: "ClassRef",
			range: name.range,
			name: name.raw,
			classId: name.id
		}, name.id, created);
	}
	/** Record a mention of class `classId`; `made`: the mention made the class. */
	mention(node, classId, made) {
		this.mentions.push({
			node,
			classId,
			made
		});
		return node;
	}
	/**
	* The mention ids, once every mention is known: the one that made class `A` is `n:A`, the
	* others `n:A@2`, `n:A@3`, … in source order (`n:A` first when none made it).
	*/
	mentionIds() {
		const byName = /* @__PURE__ */ new Map();
		for (const m of this.mentions) {
			let list = byName.get(m.classId);
			if (!list) byName.set(m.classId, list = []);
			list.push(m);
		}
		for (const [name, list] of byName) {
			const base = nodeId(name);
			const maker = list.find((m) => m.made) ?? list[0];
			let k = 1;
			for (const m of list) m.node.id = m === maker ? base : `${base}@${++k}`;
		}
	}
	/** `i:<name>`, then `@2`, … : the AST id of a lollipop interface end. */
	interfaceId(name) {
		const n = (this.interfaces.get(name) ?? 0) + 1;
		this.interfaces.set(name, n);
		const id = `i:${nodeId(name).slice(2)}`;
		return n === 1 ? id : `${id}@${n}`;
	}
	/** `addClass` for a mention: whether it made the class. */
	addClass(name) {
		const made = this.db.addClass(name.raw, nodeId(name.id));
		if (made) this.checkNodes(name.range);
		return made;
	}
	/** Checks `maxNodes` for one new class; `count` is the class count once it was added. */
	checkNodes(r, count = this.db.classCount) {
		checkLimit(this.st.diagnostics, "maxNodes", count, this.maxNodes, "classes", r);
	}
	/** The interface end of a lollipop relationship: its AST node and symbol. */
	interfaceRef(name, ast, index) {
		this.st.symbol(name.id, "interface", this.symbolRange(name), "def");
		return {
			id: ast,
			type: "InterfaceRef",
			range: name.range,
			name: name.raw,
			interfaceId: `interface${index}`
		};
	}
	/** Comma-separated names in a string (`cssClass "A,B"`): symbols with their ranges. */
	listRefs(list, r, kindName, out) {
		const exact = this.src.slice(r.start + 1, r.end - 1) === list;
		let at = r.start + 1;
		for (const part of list.split(",")) {
			const pr = exact ? {
				start: at,
				end: at + part.length
			} : r;
			if (part !== "" && part.trim() === part) {
				const { id } = splitClassName(part);
				this.st.symbol(id, kindName, exact ? this.idRange(id, pr) : pr, "ref");
			}
			out.push(part);
			at += part.length + 1;
		}
	}
	/** jison `stylesOpt`: styles separated by `,` (each the text of its parts, joined). */
	stylesOpt() {
		const out = [];
		for (;;) {
			this.tested(STYLE_PART_KINDS);
			if (!inKindSet(STYLE_PART, this.kind())) this.fail(STYLE_PART_KINDS, void 0, STYLE_EXPECTED);
			let s = this.val(this.i++);
			for (;;) {
				this.tested(STYLE_PART_KINDS);
				if (!inKindSet(STYLE_PART, this.kind())) break;
				s += this.val(this.i++);
			}
			out.push(s);
			this.tested(COMMA);
			if (this.kind() !== T.Comma) return out;
			this.i++;
		}
	}
	/** `callback`, `link` and `click` statements, read into their AST node. */
	clickStatement(node) {
		const { db } = this;
		const from = this.i;
		const k = this.kind();
		this.i++;
		const name = this.className();
		this.st.symbol(name.id, "class", this.symbolRange(name), "ref");
		node.refs.push(name.raw);
		if (k === T.Callback) {
			const fn = this.str().text;
			node.callback = {
				targets: [name.id],
				name: fn
			};
			this.tested(STR);
			if (this.kind() === T.Str) node.tooltip = this.val(this.i++);
			db.setClickEvent(name.raw, fn, this.span(from));
		} else if (k === T.Link) {
			node.url = this.str().text;
			this.link(name, node);
			return;
		} else {
			this.tested(CLICK_ACTION);
			const a = this.kind();
			if (a === T.Href) {
				this.i++;
				node.url = this.str().text;
				this.link(name, node);
				return;
			}
			if (a !== T.CallbackName) this.fail(CLICK_ACTION);
			const fn = this.val(this.i++);
			this.tested(CALLBACK_ARGS);
			const args = this.kind() === T.CallbackArgs ? this.val(this.i++) : void 0;
			node.callback = args === void 0 ? {
				targets: [name.id],
				name: fn
			} : {
				targets: [name.id],
				name: fn,
				args
			};
			this.tested(STR);
			if (this.kind() === T.Str) node.tooltip = this.val(this.i++);
			db.setClickEvent(name.raw, fn, this.span(from), args);
		}
		if (node.tooltip !== void 0) db.setTooltip(name.raw, node.tooltip);
	}
	/** After a link's URL: `[ "tooltip" ] [ target ]`. */
	link(name, node) {
		this.tested(AFTER_URL);
		if (this.kind() === T.Str) node.tooltip = this.val(this.i++);
		this.tested(LINK_TARGET);
		if (this.kind() === T.LinkTarget) node.target = this.val(this.i++);
		this.db.setLink(name.raw, node.url ?? "", node.target);
		if (node.tooltip !== void 0) this.db.setTooltip(name.raw, node.tooltip);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/parser/parser.js
/**
* Class-diagram parser: recursive descent over the {@link lex} tokens, producing a
* {@link ClassModel}, the typed AST, symbols, statement spans and diagnostics (DESIGN §4.3).
*
* The rules are v12's `classDiagram.jison` grammar (LALR(1), conflict-free), ported one to
* one: each method names the jison rule it reads, and the builder gets the calls v12's rule
* actions made, in the same order. Unlike jison it does not stop at the first error: it
* reports it, skips to the next statement boundary and carries on (R-PARSE-4). A string or
* other lexer mode that runs to the end of the text is reported at its opener, and lexing
* restarts on the line after it.
*/
/** Parse a class diagram. Never throws: problems are error diagnostics. */
function parseClass(src, options = {}) {
	return new ClassParser(src, options).parse();
}
/** One parse: the statement rules over {@link ParserBase}. */
var ClassParser = class extends ParserBase {
	parse() {
		const { st, db, options } = this;
		this.header();
		this.document();
		this.mentionIds();
		const warnings = st.diagnostics.list.filter((d) => d.severity === "warning");
		const model = db.model(warnings);
		const title = this.pre.frontMatter?.title;
		if (title) model.title = title;
		if (model.callbacks.length > 0 && !options.claims?.includes("callbacks")) {
			const first = model.callbacks[0];
			model.warnings.push(st.diagnostics.warning("CALLBACK_IGNORED", "`callback` and `click … call` are ignored: install the interactions plugin to run callbacks.", first?.range ?? {
				start: 0,
				end: 0
			}));
		}
		const ast = {
			id: "doc",
			type: "Document",
			range: {
				start: this.pre.bodyStart,
				end: this.src.length
			},
			children: this.children
		};
		return {
			...st.result(model, ast, this.fullTokens.tokens, options, this.probe),
			edgeCount: db.relationCount
		};
	}
	/** A statement led by a class name: a relationship, `A : member`, or a bare name. */
	nameStatement(out) {
		const { db, ids, st } = this;
		const from = this.i;
		const first = this.className();
		this.tested(AFTER_NAME);
		const k = this.kind();
		if (k === T.Str || inKindSet(RELATION_START_SET, k)) {
			this.relationStatement(first, from, out);
			return;
		}
		if (k === T.Label) {
			const j = this.i++;
			const text = cleanupLabel(this.val(j));
			const textRange = this.range(j);
			const had = db.has(first.id);
			const member = db.addMember(first.raw, text, textRange, nodeId(first.id));
			if (!had) this.checkNodes(first.range);
			const r = this.span(from);
			const owner = this.ref(first, !had);
			st.statement("member", r);
			out.push({
				id: ids.statement("st"),
				type: "MemberStatement",
				range: r,
				children: member ? [owner, {
					id: member.ast,
					type: "Member",
					range: trimmed(this.src, textRange, 1),
					text
				}] : [owner]
			});
			return;
		}
		st.statement("classRef", first.range);
		out.push(this.ref(first, false));
	}
	/** jison `relationStatement [LABEL]`, after its first class name. */
	relationStatement(first, from, out) {
		const { db, ids, st } = this;
		const startLabel = this.kind() === T.Str ? this.textNode(this.i++) : void 0;
		const arrowFrom = this.i;
		const [startType, line, endType] = this.relation();
		const arrowRange = this.span(arrowFrom);
		this.tested(STR);
		const endLabel = this.kind() === T.Str ? this.textNode(this.i++) : void 0;
		const second = this.className();
		this.tested(LABEL);
		const label = this.kind() === T.Label ? {
			text: cleanupLabel(this.val(this.i)),
			range: this.range(this.i++)
		} : void 0;
		const ast = ids.edge(first.id, second.id);
		const had = [db.has(first.id), db.has(second.id)];
		const startInterface = startType === "lollipop" && endType === "none";
		const endInterface = endType === "lollipop" && startType === "none";
		const fromAst = startInterface ? this.interfaceId(first.id) : nodeId(first.id);
		const toAst = endInterface ? this.interfaceId(second.id) : nodeId(second.id);
		const interfaceCount = db.interfaceCount;
		db.addRelation({
			from: first.raw,
			to: second.raw,
			fromAst,
			toAst,
			ast,
			startType,
			endType,
			line,
			...startLabel ? { startLabel: startLabel.text } : {},
			...endLabel ? { endLabel: endLabel.text } : {},
			...label ? { label: label.text } : {}
		});
		const madeFirst = !had[0] && db.has(first.id);
		const madeSecond = first.id !== second.id && !had[1] && db.has(second.id);
		if (madeFirst) this.checkNodes(first.range, db.classCount - (madeSecond ? 1 : 0));
		if (madeSecond) this.checkNodes(second.range);
		checkLimit(st.diagnostics, "maxEdges", db.relationCount, this.maxEdges, "relationships", this.span(from));
		const r = this.span(from);
		const node = {
			id: ast,
			type: "Relation",
			range: r,
			children: [startInterface ? this.interfaceRef(first, fromAst, interfaceCount) : this.ref(first, !had[0] && db.has(first.id)), endInterface ? this.interfaceRef(second, toAst, interfaceCount) : this.ref(second, !had[1] && db.has(second.id))],
			arrowRange
		};
		if (startLabel) node.startLabel = startLabel;
		if (endLabel) node.endLabel = endLabel;
		if (label) node.label = label;
		st.statement("relation", r);
		out.push(node);
	}
	/** jison `relation`: `[relationType] lineType [relationType]`. */
	relation() {
		this.tested(RELATION_START);
		let k = this.kind();
		let startType = "none";
		const first = RELATION_TYPES[k];
		if (first !== void 0) {
			startType = first;
			this.i++;
			this.tested(LINE_KINDS);
			k = this.kind();
		}
		if (k !== T.Line && k !== T.DottedLine) this.fail(startType === "none" ? RELATION_START : LINE_KINDS);
		this.i++;
		const line = k === T.Line ? "solid" : "dotted";
		this.tested(RELATION_TYPE_KINDS);
		const et = RELATION_TYPES[this.kind()];
		if (et !== void 0) this.i++;
		return [
			startType,
			line,
			et ?? "none"
		];
	}
	/** jison `classStatement`. Returns the class name as written. */
	classStatement(out) {
		const { db, st } = this;
		const from = this.i++;
		const name = this.className();
		const made = this.addClass(name);
		const node = {
			id: "",
			type: "Class",
			range: name.range,
			name: name.raw,
			classId: name.id,
			nameRange: name.range,
			children: []
		};
		this.st.symbol(name.id, "class", this.symbolRange(name), made ? "def" : "ref");
		this.mention(node, name.id, made);
		try {
			this.tested(AFTER_CLASS);
			const label = this.kind() === T.SQS ? this.classLabel() : void 0;
			if (label) {
				db.setClassLabel(name.raw, label.text);
				node.label = label;
			}
			this.tested(label ? AFTER_LABEL : AFTER_CLASS);
			const k = this.kind();
			if (k === T.StyleSeparator) {
				this.i++;
				const r = this.range(this.i);
				const cls = this.alphaNumToken();
				st.symbol(cls, "cssClass", r, "ref");
				node.cssClass = cls;
				db.setCssClass(name.raw, cls);
				this.tested(STRUCT_START);
				if (this.kind() === T.StructStart) this.body(name, node, true);
			} else if (k === T.StructStart) this.body(name, node, false);
			else if (k === T.AnnotationStart) {
				this.i++;
				const annotation = this.alphaNumToken();
				this.expect(T.AnnotationEnd, ANNOTATION_END);
				node.annotation = annotation;
				db.addAnnotation(name.raw, annotation, this.span(from));
				this.tested(STRUCT_START);
				if (this.kind() === T.StructStart) this.body(name, node, false);
			}
		} finally {
			node.range = this.span(from);
			st.statement("class", node.range);
			out.push(node);
		}
		return name.raw;
	}
	/** `{ MEMBER* }` (`members` must be non-empty after `:::name`). */
	body(name, node, needMembers) {
		const open = this.i++;
		const lines = [];
		let errors = 0;
		for (;;) {
			this.tested(BODY);
			const k = this.kind();
			if (k === T.Member) {
				lines.push(this.i++);
				continue;
			}
			if (k === T.StructStop) {
				if (needMembers && lines.length === 0 && errors === 0) {
					this.report([T.Member], "a class with `:::style` and a body needs at least one member, or no braces");
					errors++;
				}
				this.i++;
				break;
			}
			const ends = k === T.EofInStruct || k === Kind.EOF || k === T.Eof;
			if ((ends || k === T.OpenInStruct) && this.bodyRunsOn(name, node, open, lines)) throw STOP;
			if (ends) {
				const r = this.range(open);
				this.st.diagnostics.error("UNCLOSED_BODY", `Unclosed class body: the \`{\` of class \`${name.id}\` has no closing \`}\`. Add \`}\` to close it.`, r, eofNote(this.src));
				this.addMembers(name, node, lines);
				node.bodyRange = {
					start: r.start,
					end: this.src.length
				};
				this.ended = true;
				throw STOP;
			}
			this.report(BODY, "a class body holds one member per line; close it with `}`");
			errors++;
			this.i++;
		}
		this.addMembers(name, node, lines);
		node.bodyRange = this.span(open);
	}
	/**
	* A body that fails (the text ends in it, or a `{` opens inside it) was most likely left
	* unclosed when a member line reads as a statement (`class B`, `A --> B`): report the
	* unclosed `{`, keep the members before that line, and lex again from it, so the following
	* statements are read as statements. v12 rejects the text either way.
	*/
	bodyRunsOn(name, node, open, lines) {
		const q = lines.findIndex((j) => looksLikeStatement(this.val(j)));
		if (q < 0) return false;
		const j = lines[q] ?? 0;
		const r = this.range(open);
		const at = trimmed(this.src, this.range(j));
		this.st.diagnostics.error("UNCLOSED_BODY", `Unclosed class body: the \`{\` of class \`${name.id}\` has no closing \`}\`. Add \`}\` before the next statement.`, r, { related: [{
			message: "The body runs on to here.",
			range: at
		}] });
		this.addMembers(name, node, lines.slice(0, q));
		node.bodyRange = {
			start: r.start,
			end: at.start
		};
		let from = this.start(j);
		while (from > 0 && !isLineEnd(this.src.charCodeAt(from - 1))) from--;
		while (from > 0 && isLineEnd(this.src.charCodeAt(from - 1))) from--;
		this.restartAt(from);
		return true;
	}
	/** v12 `addMembers`: each member line in order. */
	addMembers(name, node, lines) {
		for (const j of lines) {
			const text = this.val(j);
			const r = this.range(j);
			const member = this.db.addMember(name.raw, text, trimmed(this.src, r), nodeId(name.id));
			if (member) node.children.push({
				id: member.ast,
				type: "Member",
				range: trimmed(this.src, r),
				text: text.trim()
			});
		}
	}
	/** `<<annotation>> Class`. */
	annotationStatement(out) {
		const from = this.i++;
		const annotation = this.alphaNumToken();
		this.expect(T.AnnotationEnd, ANNOTATION_END);
		const name = this.className();
		this.db.addAnnotation(name.raw, annotation, name.range);
		const r = this.span(from);
		this.st.statement("annotation", r);
		const node = {
			id: this.ids.statement("st"),
			type: "Annotation",
			range: r,
			annotation,
			children: [this.ref(name, false)]
		};
		out.push(node);
	}
	/** `note for Class "text"` / `note "text"`. Returns the note id. */
	noteStatement(out) {
		const from = this.i;
		const forClass = this.kind() === T.NoteFor;
		this.i++;
		let ref;
		let raw;
		if (forClass) {
			const name = this.className();
			raw = name.raw;
			ref = this.ref(name, false);
		}
		const text = this.str();
		const ast = this.ids.statement("note");
		const noteId = this.db.addNote(text.text, ast, raw);
		const r = this.span(from);
		this.st.statement("note", r);
		const node = {
			id: ast,
			type: "Note",
			range: r,
			text,
			noteId,
			children: ref ? [ref] : []
		};
		out.push(node);
		return noteId;
	}
	simple(kind, from, refs) {
		const r = this.span(from);
		this.st.statement(kind.charAt(0).toLowerCase() + kind.slice(1), r);
		return {
			id: this.ids.statement("st"),
			type: kind,
			range: r,
			refs
		};
	}
	/** `callback`, `link` and `click`: the node, then its span. */
	clickCase(from, refs, out) {
		const { st } = this;
		const node = {
			id: this.ids.statement("st"),
			type: "Click",
			range: this.span(from),
			refs
		};
		out.push(node);
		const errors = st.diagnostics.list.length;
		try {
			this.clickStatement(node);
		} finally {
			let r = this.span(from);
			if (st.diagnostics.list.length > errors || this.runsToEnd(from)) r = {
				start: r.start,
				end: Math.min(r.end, this.lineBreakAfter(r.start))
			};
			node.range = r;
			st.statement("click", r);
		}
	}
	/** One statement at the top level (jison `statement`). */
	statement(out) {
		const { db, st } = this;
		this.tested(STATEMENT_KINDS);
		const t = this.kind();
		this.hint = STATEMENT_HINTS[t];
		const from = this.i;
		const refs = [];
		switch (t) {
			case T.Class:
				this.classStatement(out);
				return;
			case T.Namespace:
				this.namespaceHeader();
				return;
			case T.AnnotationStart:
				this.annotationStatement(out);
				return;
			case T.NoteFor:
			case T.Note:
				this.noteStatement(out);
				return;
			case T.Member:
				this.i++;
				return;
			case T.Callback:
			case T.Link:
			case T.Click:
				this.clickCase(from, refs, out);
				return;
			case T.Style: {
				this.i++;
				const r = this.range(this.i);
				const id = this.val(this.expect(T.Alpha, ALPHA));
				st.symbol(id, "class", r, "ref");
				refs.push(id);
				const declarations = this.stylesOpt();
				const targets = db.setCssStyle(id, declarations);
				out.push({
					...this.simple("Style", from, refs),
					styleSource: {
						targets,
						declarations
					}
				});
				return;
			}
			case T.CssClass: {
				this.i++;
				const j = this.expect(T.Str, STR);
				const list = this.val(j);
				const r = this.range(this.i);
				const cls = this.val(this.expect(T.Alpha, ALPHA));
				this.listRefs(list, this.range(j), "class", refs);
				st.symbol(cls, "cssClass", r, "ref");
				refs.push(cls);
				const targets = db.setCssClass(list, cls);
				out.push({
					...this.simple("CssClass", from, refs),
					styleSource: {
						targets,
						classes: [cls]
					}
				});
				return;
			}
			case T.ClassDef: {
				this.i++;
				const ids = [];
				for (;;) {
					const r = this.range(this.i);
					const id = this.val(this.expect(T.Alpha, ALPHA));
					st.symbol(id, "cssClass", r, "def");
					ids.push(id);
					this.tested(COMMA);
					if (this.kind() !== T.Comma) break;
					this.i++;
				}
				refs.push(...ids);
				const declarations = this.stylesOpt();
				const targets = db.defineClass(ids, declarations);
				out.push({
					...this.simple("ClassDef", from, refs),
					styleSource: {
						classes: ids,
						targets,
						declarations
					}
				});
				return;
			}
			case T.DirectionTB:
			case T.DirectionBT:
			case T.DirectionRL:
			case T.DirectionLR:
				this.i++;
				db.setDirection(DIRECTIONS[t] ?? "TB");
				out.push(this.simple("Direction", from, refs));
				return;
			case T.AccTitle:
				this.i++;
				db.setAccTitle(this.val(this.expect(T.AccTitleValue, ACC_TITLE_VALUE)).trim());
				out.push(this.simple("AccTitle", from, refs));
				return;
			case T.AccDescr:
				this.i++;
				db.setAccDescription(this.val(this.expect(T.AccDescrValue, ACC_DESCR_VALUE)).trim());
				out.push(this.simple("AccDescr", from, refs));
				return;
			case T.AccDescrMultilineValue:
				db.setAccDescription(this.val(this.i++).trim());
				out.push(this.simple("AccDescr", from, refs));
				return;
			default:
				if (inKindSet(NAME_PART, t)) {
					this.nameStatement(out);
					return;
				}
				this.fail(STATEMENT_KINDS);
		}
	}
	/** jison `namespaceIdentifier STRUCT_START`: opens a namespace body. */
	namespaceHeader() {
		const from = this.i;
		const opener = this.range(from);
		this.i++;
		let name;
		let nameRange;
		let label;
		try {
			[name, nameRange] = this.namespaceName();
			this.tested(AFTER_NS_NAME);
			if (this.kind() === T.SQS) label = this.classLabel();
			this.tested(STRUCT_START);
			if (this.kind() !== T.StructStart) this.fail(label ? STRUCT_START : AFTER_NS_NAME);
		} catch (e) {
			if (e !== STOP) throw e;
			let j = this.i;
			for (; j < this.tokens.length; j++) {
				const k = this.kind(j);
				if (k === T.StructStart || k === Kind.Newline || k === T.Eof || k === Kind.EOF) break;
			}
			if (this.kind(j) !== T.StructStart) throw e;
			this.i = j;
			this.restartFrom = -1;
		}
		let outer;
		for (let f = this.frames.length - 1; f >= 0 && !outer; f--) if (this.frames[f]?.real) outer = this.frames[f];
		this.i++;
		if (name === void 0 || nameRange === void 0) {
			const node = {
				id: this.ids.statement("st"),
				type: "Namespace",
				range: this.span(from),
				name: "",
				children: []
			};
			this.openFrame(node, opener, from, false);
		} else {
			const qualified = outer ? `${outer.id}.${name}` : name;
			const ast = this.ids.subgraph(qualified);
			const role = this.db.namespaceExists(qualified) ? "ref" : "def";
			this.st.symbol(qualified, "namespace", nameRange, role);
			this.db.addNamespace(name, ast, label?.text);
			const node = {
				id: ast,
				type: "Namespace",
				range: this.span(from),
				name: qualified,
				children: []
			};
			if (label) node.label = label;
			this.openFrame(node, opener, from, true);
		}
	}
	openFrame(node, opener, from, real) {
		const frame = {
			id: node.name,
			real,
			node,
			opener,
			span: this.st.beginStatement("namespace", this.tokStart(from)),
			classes: [],
			notes: [],
			items: 0,
			needSeparator: false,
			leadingBreak: false
		};
		this.frames.push(frame);
		if (this.frames.length === this.maxDepth + 1) this.st.diagnostics.error(LIMIT_CODES.maxDepth, `Namespaces are nested ${this.frames.length} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`, opener);
	}
	/** `}` of the innermost namespace: v12's `addClassesToNamespace` and `popNamespace`. */
	closeFrame(end) {
		const frame = this.frames.pop();
		if (!frame) return;
		if (frame.real) {
			this.db.addClassesToNamespace(frame.id, frame.classes, frame.notes);
			this.db.popNamespace();
		}
		frame.node.range = {
			start: frame.node.range.start,
			end
		};
		this.st.endStatement(frame.span, end);
		const outer = this.frames[this.frames.length - 1];
		if (outer) {
			outer.node.children.push(frame.node);
			outer.items++;
			outer.needSeparator = true;
		} else {
			this.children.push(frame.node);
			this.statementCount++;
			this.needSeparator = true;
		}
	}
	/** One item of the innermost namespace body (jison `classStatements`). */
	namespaceItem(frame) {
		const k = this.kind();
		if (k === T.EofInStruct || k === T.Eof) {
			this.unclosedNamespaces();
			if (k === T.EofInStruct) this.i++;
			return;
		}
		if (frame.needSeparator) {
			this.tested(NS_SEPARATOR);
			if (k === Kind.Newline) {
				this.i++;
				frame.needSeparator = false;
				return;
			}
			if (k !== T.StructStop) this.fail(NS_SEPARATOR, NS_HINT, NS_EXPECTED);
			frame.needSeparator = false;
		}
		this.tested(frame.items === 0 && !frame.leadingBreak ? NS_FIRST_KINDS : NS_BODY_KINDS);
		if (k === T.StructStop) {
			if (frame.items === 0) this.fail(NS_ITEM_KINDS, "a namespace holds at least one class, note or namespace", NS_EXPECTED);
			this.i++;
			this.closeFrame(this.tokEnd(this.i - 1));
			return;
		}
		if (k === Kind.Newline && frame.items === 0 && !frame.leadingBreak) {
			frame.leadingBreak = true;
			this.i++;
			return;
		}
		this.hint = STATEMENT_HINTS[k] ?? "only classes, notes and namespaces go inside a namespace; put relationships and members after its `}`";
		const out = frame.node.children;
		if (k === T.Class) {
			frame.items++;
			frame.needSeparator = true;
			frame.classes.push(this.classStatement(out));
			return;
		}
		if (k === T.Note || k === T.NoteFor) {
			frame.items++;
			frame.needSeparator = true;
			frame.notes.push(this.noteStatement(out));
			return;
		}
		if (k === T.Namespace) {
			this.namespaceHeader();
			return;
		}
		this.fail(frame.items === 0 && !frame.leadingBreak ? NS_FIRST_KINDS : NS_BODY_KINDS, void 0, NS_EXPECTED);
	}
	/** The text ended inside namespace bodies: one error for the innermost, all closed. */
	unclosedNamespaces() {
		const frame = this.frames[this.frames.length - 1];
		if (frame) this.st.diagnostics.error("UNCLOSED_NAMESPACE", `Unclosed namespace: the \`{\` of namespace \`${frame.id}\` has no closing \`}\`. Add \`}\` to close it.`, frame.opener, eofNote(this.src));
		while (this.frames.length > 0) this.closeFrame(this.src.length);
		this.ended = true;
	}
	/**
	* Whether the current token could start a new statement: a statement keyword or a name,
	* after a blank (`A B` is not, `style A font-size` is not: there `-` goes on the word).
	*/
	startsStatement() {
		const k = this.kind();
		if (!STATEMENT_KINDS.includes(k) || this.i === 0) return false;
		const s = this.tokStart(this.i);
		return s > this.tokEnd(this.i - 1) && isSpace(this.src.charCodeAt(s - 1));
	}
	/** One step at the top level: a statement, or the separator after one. */
	topItem() {
		const k = this.kind();
		if (this.needSeparator) {
			this.tested(SEPARATOR);
			if (k === Kind.Newline) {
				this.i++;
				this.needSeparator = false;
				return;
			}
			if (k !== T.Eof) {
				if (this.startsStatement()) this.hint = "put each statement on its own line";
				this.fail(SEPARATOR);
			}
			this.needSeparator = false;
		}
		this.tested(this.statementCount === 0 ? STATEMENT_KINDS : DOC_KINDS);
		if (k === T.Eof) {
			if (this.statementCount === 0) this.fail(STATEMENT_KINDS, "a class diagram needs at least one statement, e.g. `class A`");
			this.i++;
			this.ended = true;
			return;
		}
		if (k !== T.Namespace) {
			this.statementCount++;
			this.needSeparator = true;
		}
		this.statement(this.children);
	}
	document() {
		for (let k = this.kind(); k !== Kind.EOF; k = this.kind()) {
			const frame = this.frames[this.frames.length - 1];
			try {
				if (frame) this.namespaceItem(frame);
				else if (this.ended) this.i++;
				else this.topItem();
			} catch (e) {
				if (e !== STOP) throw e;
				this.recover();
			}
		}
		if (this.frames.length > 0) this.unclosedNamespaces();
		else if (!this.ended) try {
			this.fail(this.needSeparator ? SEPARATOR : STATEMENT_KINDS);
		} catch (e) {
			if (e !== STOP) throw e;
		}
	}
	/** `classDiagram` (or `classDiagram-v2`) and a line break. */
	header() {
		const from = this.i;
		try {
			this.tested(CLASS_DIAGRAM);
			if (this.kind() !== T.ClassDiagram) this.fail(CLASS_DIAGRAM, "a class diagram starts with `classDiagram` on its own line");
			this.i++;
			this.expect(Kind.Newline, NEWLINE);
			const r = this.range(from);
			this.st.statement("header", r);
			this.children.push({
				id: this.ids.statement("st"),
				type: "Header",
				range: r,
				refs: []
			});
		} catch (e) {
			if (e !== STOP) throw e;
			this.recover();
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/render/render.js
const DASH = {
	dashed: "3",
	dotted: "2"
};
function paints(theme, p) {
	const strokeWidth = theme.length("strokeWidth");
	const line = theme.color("lineColor");
	const box = {
		fill: theme.color("mainBkg"),
		stroke: theme.outline("nodeBorder"),
		text: theme.color("classText")
	};
	const shadow = theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow");
	const note = p.notes.length > 0 ? {
		fill: theme.color("noteBkgColor"),
		stroke: theme.color("noteBorderColor"),
		text: theme.color("noteTextColor")
	} : void 0;
	const cluster = p.groups.length > 0 ? {
		fill: theme.color("clusterBkg"),
		stroke: theme.outline("clusterBorder"),
		strokeWidth: theme.length("clusterStrokeWidth"),
		text: theme.color("titleColor")
	} : void 0;
	const labelled = p.edges.some((e) => e.label);
	const text = labelled || p.interfaces.length > 0 || p.edges.some((e) => e.startLabel ?? e.endLabel) ? box.text : void 0;
	const terminalSize = p.edges.some((e) => e.startLabel ?? e.endLabel) ? theme.length("classTerminalFontSize") : void 0;
	const labelTag = labelled ? {
		fill: theme.color("classEdgeLabelBackground"),
		text: theme.color("classEdgeLabelColor")
	} : void 0;
	return {
		font: theme.font(),
		fontSize: theme.length("fontSize"),
		box,
		lift: theme.gradient() ? .01 : 0,
		strokeWidth,
		shadow,
		line,
		markers: markers(theme, line, box.fill),
		note,
		cluster,
		text,
		edgeLabel: labelTag,
		terminalSize,
		slotOf: paletteSlots(theme)
	};
}
/** Writes the whole `<svg>` document for a laid-out class diagram. */
function renderClass(model, layout, ctx, w) {
	const p = layout.class ?? prepare(model, ctx);
	const scene = {
		w,
		layout,
		p,
		ctx,
		paint: paints(ctx.theme, p)
	};
	const title = placeTitle(model.title, layout.width, ctx.config.class?.titleTopMargin ?? 25, ctx, ctx.theme.number("fontSize"));
	const ink = title && ctx.theme.color("textColor");
	openRoot(scene, model, classViewBox(layout, p, title));
	if (scene.paint.cluster) drawNamespaces(scene);
	const idOf = edgeIds(model);
	drawEdges(scene, idOf);
	w.open("g", { class: "edgeLabels" });
	for (const e of p.edges) drawEdgeLabels(scene, e, idOf(e));
	w.close();
	w.open("g", {
		class: "nodes",
		fill: scene.paint.box.text
	});
	const styles = styleCache(model, ctx);
	p.boxes.forEach((view, order) => drawClass(scene, view, order, styles(view.node)));
	for (const view of p.notes) drawNote(scene, view);
	for (const view of p.interfaces) drawInterface(scene, view);
	w.close();
	if (title && ink) w.label(title.label, title.x, title.y, {
		class: "classDiagramTitleText",
		fill: ink
	});
	w.close();
}
/** The extents of `base`, as `openSvgRoot` resolves it. */
function boxBounds(base) {
	if (!("width" in base)) {
		const [x, y, w, h] = base;
		return {
			left: x,
			top: y,
			right: x + w,
			bottom: y + h
		};
	}
	const left = base.x ?? 0;
	const top = base.y ?? 0;
	return {
		left,
		top,
		right: left + Math.max(1, Math.ceil(base.width)),
		bottom: top + Math.max(1, Math.ceil(base.height))
	};
}
/** `box` expanded to cover every placed multiplicity label. */
function multiplicityBounds(layout, p, box) {
	const b = { ...box };
	const grow = (label, pos) => {
		if (!label || !pos) return;
		b.left = Math.min(b.left, pos.x - label.width / 2);
		b.top = Math.min(b.top, pos.y - label.height / 2);
		b.right = Math.max(b.right, pos.x + label.width / 2);
		b.bottom = Math.max(b.bottom, pos.y + label.height / 2);
	};
	for (const e of p.edges) {
		const at = layout.edges.get(e.layoutId);
		if (!at) continue;
		grow(e.startLabel, at.startLabel);
		grow(e.endLabel, at.endLabel);
	}
	return b;
}
/**
* The viewBox of the drawing and its front-matter title, grown to hold any multiplicity label
* that extends past it (#1317). Diagrams whose multiplicities already sit inside the base box
* keep that box untouched.
*/
function classViewBox(layout, p, title) {
	const base = titledViewBox(layout, title, 8);
	const box = boxBounds(base);
	const full = multiplicityBounds(layout, p, box);
	if (full.left === box.left && full.top === box.top && full.right === box.right && full.bottom === box.bottom) return base;
	const pad = p.graph.diagramPadding ?? 8;
	const left = full.left < box.left ? Math.floor(full.left - pad) : box.left;
	const top = full.top < box.top ? Math.floor(full.top - pad) : box.top;
	const right = full.right > box.right ? Math.ceil(full.right + pad) : box.right;
	const bottom = full.bottom > box.bottom ? Math.ceil(full.bottom + pad) : box.bottom;
	return [
		left,
		top,
		right - left,
		bottom - top
	];
}
/** The `<svg>` root with its title and description (R-A11Y-1). */
function openRoot({ w, ctx, paint }, model, viewBox) {
	openSvgRoot(w, ctx, {
		name: "class",
		roleDescription: "classDiagram",
		viewBox,
		maxWidth: ctx.config.class?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": paint.font,
			"font-size": paint.fontSize
		}
	});
}
/** The box a node was placed in, top-left corner first. */
function placed(box) {
	return {
		x: box.x - box.width / 2,
		y: box.y - box.height / 2
	};
}
function drawNamespaces({ w, layout, p, paint }) {
	const cluster = paint.cluster;
	w.open("g", { class: "clusters" });
	for (const g of p.groups) {
		const box = layout.groups.get(g.layoutId);
		if (!box) continue;
		w.open("g", {
			class: "cluster namespace",
			"data-id": g.id,
			"data-ast": g.ast
		});
		w.outline("group", "rect", {
			x: box.x - box.width / 2,
			y: box.y - box.height / 2,
			width: box.width,
			height: box.height,
			fill: cluster.fill,
			stroke: cluster.stroke,
			"stroke-width": cluster.strokeWidth,
			filter: paint.shadow
		});
		w.label(g.label, box.title.x, box.title.y, {
			class: "cluster-label",
			fill: cluster.text
		});
		w.close();
	}
	w.close();
}
/** v12's edge ids: `id_<from>_<to>_<n>` for the n-th relationship, `edgeNote<k>` for notes. */
function edgeIds(model) {
	const index = new Map(model.relations.map((r, i) => [r, i + 1]));
	return (e) => e.relation ? `id_${e.relation.start.id}_${e.relation.end.id}_${index.get(e.relation) ?? 0}` : `edgeNote${e.note.id.replace(/^note/, "")}`;
}
function drawEdges(scene, idOf) {
	const { w, layout, p, paint } = scene;
	w.open("g", {
		class: "edgePaths",
		fill: "none",
		stroke: paint.line,
		"stroke-width": paint.strokeWidth,
		"stroke-linecap": "round"
	});
	for (const e of p.edges) {
		const route = layout.edges.get(e.layoutId);
		const pattern = e.kind === "note" ? "dotted" : e.line;
		w.open("g", {
			class: `edge relation edge-thickness-normal edge-pattern-${pattern}${e.kind === "lollipop" ? " lollipop" : ""}`,
			"data-id": idOf(e),
			"data-ast": e.kind === "note" ? void 0 : e.ast
		});
		if (route && route.points.length > 1) {
			const path = routePath(w, route.points, route.curve ?? (e.source === e.target ? "rounded" : p.curve), markerTrim(e.startMarker, paint.markers), markerTrim(e.endMarker, paint.markers), route.radius);
			w.outline("edge", "path", {
				d: path.d,
				"stroke-dasharray": DASH[pattern],
				"stroke-linecap": pattern === "solid" ? void 0 : "butt"
			});
			marker(w, e.startMarker, {
				x: path.sx,
				y: path.sy,
				dx: path.sdx,
				dy: path.sdy
			}, paint.markers);
			marker(w, e.endMarker, {
				x: path.ex,
				y: path.ey,
				dx: path.edx,
				dy: path.edy
			}, paint.markers);
		}
		w.close();
	}
	w.close();
}
function drawEdgeLabels({ w, layout, ctx, paint }, e, id) {
	const at = layout.edges.get(e.layoutId);
	if (!at) return;
	if (e.label && at.label && paint.edgeLabel) edgeLabel(w, e.label, at.label, id, {
		fill: paint.edgeLabel.fill,
		stroke: paint.line,
		text: { fill: paint.edgeLabel.text },
		patch: (ctx.units ?? pxProfile).builder.labelPatch
	});
	const ends = [[e.startLabel, at.startLabel], [e.endLabel, at.endLabel]];
	if (!ends.some(([l, p]) => l && p)) return;
	w.open("g", {
		class: "edgeTerminals",
		"data-id": id,
		fill: paint.text,
		"font-size": paint.terminalSize
	});
	for (const [label, p] of ends) if (label && p) w.label(label, p.x, p.y);
	w.close();
}
/** A row's label, drawn from the box's top-left corner (`ClassRow` x/y). */
function drawRow(w, row, attrs) {
	const label = row.label;
	const cy = row.y + label.height / 2;
	if (row.anchor === "middle") {
		w.label(label, row.x, cy, attrs);
		return;
	}
	if (label.lines.length === 0) {
		w.leaf("text", attrs);
		return;
	}
	w.label({
		...label,
		left: true
	}, row.x + label.width / 2, cy, attrs);
}
function drawClass({ w, layout, ctx, paint }, view, order, style) {
	const box = layout.nodes.get(view.layoutId);
	if (!box) return;
	const node = view.node;
	const slot = paint.slotOf(order);
	const frame = grownBox(view, box);
	const at = placed(box);
	w.open("g", {
		class: "node" + cls(node.classes),
		"data-id": view.id,
		"data-ast": view.ast,
		"data-color-id": slot?.id,
		transform: translate(at.x + frame.dx, at.y + frame.dy),
		cursor: clickCursor(node.classes)
	});
	if (node.tooltip) textElement(w, "title", node.tooltip);
	const warn = ctx.warn.bind(ctx);
	const href = node.link === void 0 ? void 0 : checkUrl(node.link, {
		securityLevel: ctx.securityLevel ?? "strict",
		linkSchemes: ctx.linkSchemes,
		warn
	});
	if (href) w.open("a", {
		href,
		target: checkLinkTarget(node.linkTarget, warn)
	});
	const shape = {
		fill: slot?.fill ?? paint.box.fill,
		stroke: slot?.stroke ?? paint.box.stroke,
		"stroke-width": paint.strokeWidth,
		...style.shape
	};
	w.outline("node", "rect", {
		class: "outer-path",
		x: -frame.dx,
		y: -frame.dy,
		width: frame.width,
		height: frame.height,
		filter: paint.shadow,
		...shape
	});
	const lift = shape.stroke === paint.box.stroke ? paint.lift : 0;
	for (const y of view.dividers) w.outline("divider", "path", {
		class: "divider",
		d: w.path().moveTo(-frame.dx, y).lineTo(frame.width - frame.dx, y + lift).done(),
		fill: "none",
		stroke: shape.stroke,
		"stroke-width": shape["stroke-width"],
		"stroke-dasharray": shape["stroke-dasharray"],
		opacity: shape.opacity,
		"stroke-opacity": shape["stroke-opacity"]
	});
	const fill = style.shape.fill;
	const text = {
		fill: fill ? ctx.theme.ink(fill) : void 0,
		...style.text
	};
	if (view.annotation) drawRow(w, view.annotation, {
		class: "annotation",
		...text
	});
	drawRow(w, view.name, {
		class: "title",
		...text
	});
	for (const c of view.compartments) for (const row of c.rows) drawRow(w, row, {
		class: c.kind === "methods" ? "member method" : "member attribute",
		"data-id": row.ast === void 0 ? void 0 : `${view.id}${row.ast.slice(row.ast.lastIndexOf("#"))}`,
		"data-ast": row.ast,
		...text
	});
	if (href) w.close();
	w.close();
}
function drawNote({ w, layout, paint }, view) {
	const box = layout.nodes.get(view.layoutId);
	if (!box) return;
	const note = paint.note;
	const frame = grownBox(view, box);
	const at = placed(box);
	w.open("g", {
		class: "node note",
		"data-id": view.id,
		"data-ast": view.ast,
		transform: translate(at.x + frame.dx, at.y + frame.dy)
	});
	w.outline("node", "rect", {
		class: "outer-path",
		x: -frame.dx,
		y: -frame.dy,
		width: frame.width,
		height: frame.height,
		fill: note.fill,
		stroke: note.stroke,
		"stroke-width": paint.strokeWidth,
		filter: paint.shadow
	});
	w.label(view.label.lines.length > 1 ? {
		...view.label,
		left: true
	} : view.label, view.width / 2, view.height / 2, { fill: note.text });
	w.close();
}
function drawInterface({ w, layout, paint }, view) {
	const box = layout.nodes.get(view.layoutId);
	if (!box) return;
	w.open("g", {
		class: "node interface",
		"data-id": view.id,
		"data-ast": view.ast,
		transform: translate(box.x, box.y)
	});
	w.label(view.label, 0, 0, { fill: paint.text });
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178), as it measures
* them: class titles, annotations, members, notes, interfaces, relation labels and
* multiplicities, and namespace titles. Links and tooltips are not labels.
*/
function classLabels(model) {
	const out = [];
	for (const ns of model.namespaces) out.push(ns.label, ns.id);
	for (const node of model.classes) {
		out.push(classTitle(node), ...node.annotations.map((a) => `«${a}»`));
		for (const m of [...node.attributes, ...node.methods]) out.push(memberLabel(m));
	}
	for (const note of model.notes) out.push(note.text);
	for (const iface of model.interfaces) out.push(iface.label);
	for (const rel of model.relations) {
		if (rel.label !== void 0) out.push(rel.label);
		for (const end of [rel.start, rel.end]) if (end.multiplicity !== void 0) out.push(end.multiplicity);
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/theme/generated/variables.js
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
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/plugin.js
/**
* The class diagram plugin (DESIGN §12.1). Its id is its config section, `class`. `parse` takes
* the whole source (front matter included); `layout` measures and lays out (#155); `render`
* writes the whole `<svg>` document into the writer. Text output loads its own entry (D931).
* Registered by the package's `mermaid` manifest (#157).
*/
const classDiagram = {
	id: "class",
	aliases: ["classDiagram", "classDiagram-v2"],
	formats: ["svg", "ascii"],
	layoutKind: "graph",
	configDefaults,
	detector: (text) => detectClass(text) !== void 0,
	parse: (text, ctx) => {
		const caps = ctx.limits ?? resolveLimits(ctx.config);
		return parseClass(text, {
			preprocessed: ctx.preprocessed,
			maxEdges: caps.maxEdges,
			maxNodes: caps.maxNodes,
			maxDepth: caps.maxDepth,
			claims: ctx.claims
		});
	},
	labels: classLabels,
	layout: (model, ctx) => layoutClass(model, ctx),
	render: (model, layout, ctx, w) => renderClass(model, layout, ctx, w),
	theme: {
		vars: /* @__PURE__ */ table("classText ct color - classEdgeLabelBackground ceb color - classEdgeLabelColor cel color - classMarkerStrokeWidth cmw length - classFilledMarkerStrokeWidth cfw length - extensionMarkerLength eml length - extensionMarkerGap emg length - compositionMarkerGap cmg length - dependencyMarkerGap dmg length - classTerminalFontSize ctf length -"),
		rules: { light: {
			classText: "primaryTextColor",
			classEdgeLabelBackground: "edgeLabelBackground",
			classEdgeLabelColor: "contrast(classEdgeLabelBackground, textColor, contrast(classEdgeLabelBackground, #000000, #ffffff))"
		} },
		families: {
			classic: { tokens: {
				classMarkerStrokeWidth: 1,
				classFilledMarkerStrokeWidth: 1,
				extensionMarkerLength: 17,
				extensionMarkerGap: .25,
				compositionMarkerGap: .25,
				dependencyMarkerGap: 1,
				classTerminalFontSize: 11
			} },
			redux: {
				rules: { classText: "textColor" },
				tokens: {
					classMarkerStrokeWidth: 2,
					classFilledMarkerStrokeWidth: 0,
					extensionMarkerLength: 8,
					extensionMarkerGap: 8.25,
					compositionMarkerGap: 2.75,
					dependencyMarkerGap: 4,
					classTerminalFontSize: 11
				}
			},
			indigo: { fallback: "redux" },
			neo: { fallback: "redux" }
		}
	}
};
export { classDiagram };
