import { d as resolveLimits, n as LIMIT_CODES, s as checkLimit, t as DEFAULT_LIMITS } from "./limits-ae4e8715.js";
import { a as erConfigDefaults, i as PX_END, n as prepareEr, r as typeLabel, t as layoutEr } from "./layout-c4470b3c.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { n as TokenWriter, t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet, n as TRIVIA, r as TokenCursor, t as ProbeCursor } from "./cursor-394d3dd4.js";
import { a as eofNote, c as idEscaper, d as nodeId, n as ID_RESERVED, o as eofRelated, r as STOP } from "./support-37177b07.js";
import { c as ParseState } from "./source-view-4c83cce3.js";
import { t as syncTo } from "./recovery-8ca10c59.js";
import { a as parseWarnings, r as finishDocument } from "./document-2487827c.js";
import { r as parsePreamble } from "./preamble-b755c718.js";
import { n as decodePlaceholders } from "./support-4e1e1558.js";
import { a as isLineEnd, n as codePointEnd } from "./chars-7c544850.js";
import { c as scanWhile } from "./diagnostics-03673152.js";
import { a as isWord, i as isSpace, n as isDigit, r as isLetter } from "./word-space-9a1d88ed.js";
import { r as v12Text } from "./v12-text-fd93d336.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { a as cls, c as paletteSlots, l as placeTitle, p as titledViewBox, s as openSvgRoot } from "./document-186fb429.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { n as edgeLabel } from "./graph-22b6df3f.js";
import { o as routePath$1 } from "./route-d0ce65aa.js";
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/parser/view.js
function erSourceView(src, from, directives) {
	const v = v12Text(src, from, directives, true);
	const { starts, ends, text } = v;
	const last = text.length - 1;
	return {
		text,
		trivia: trivia(v.holes, directives),
		start: (i) => {
			if (i >= last) return src.length;
			return starts ? starts[i] ?? 0 : v.from + i;
		},
		end: (i) => {
			if (i > last) return src.length;
			if (!ends) return v.from + Math.max(i, 0);
			return i <= 0 ? starts?.[0] ?? 0 : ends[i - 1] ?? 0;
		}
	};
}
/**
* Comments and directives as trivia. Core counts a directive that starts a comment's line as
* part of the comment; v12 removed the directive first, so it is trivia of its own and the
* comment starts after it.
*/
function trivia(holes, directives) {
	const out = [];
	let d = 0;
	for (const h of holes) {
		if (h.kind === "drop") continue;
		let at = h.start;
		if (h.kind === "comment") {
			while (d < directives.length && (directives[d]?.start ?? 0) < at) d++;
			for (let r = directives[d]; r && r.start === at && r.end <= h.end; r = directives[++d]) {
				out.push({
					start: r.start,
					end: r.end,
					kind: "directive"
				});
				at = r.end;
			}
		}
		if (at < h.end) out.push({
			start: at,
			end: h.end,
			kind: h.kind
		});
	}
	return out;
}
const T = {
	AccTitle: 16,
	AccTitleValue: 17,
	AccDescr: 18,
	AccDescrValue: 19,
	AccDescrMultilineValue: 20,
	DirectionTB: 21,
	DirectionBT: 22,
	DirectionRL: 23,
	DirectionLR: 24,
	/** `"…"` without `%`, `\`, CR, LF, VT or BS, and not empty. */
	EntityName: 25,
	/** Any other `"…"`, line breaks included. */
	Word: 26,
	ErDiagram: 27,
	BlockStart: 28,
	BlockStop: 29,
	Brkt: 30,
	Comma: 31,
	StyleSeparator: 32,
	Colon: 33,
	AttributeKey: 34,
	AttributeWord: 35,
	/** An attribute's `"…"` comment (jison `COMMENT`; not a `%%` comment). */
	AttributeComment: 36,
	Sqs: 37,
	Sqe: 38,
	Style: 39,
	ClassDef: 40,
	Class: 41,
	Subgraph: 42,
	/** `end` with the blanks and line breaks after it, as jison's `end\b\s*`. */
	End: 43,
	ZeroOrOne: 44,
	OneOrMore: 45,
	ZeroOrMore: 46,
	OnlyOne: 47,
	DecimalNum: 48,
	/** A `1` that is an entity name, not a cardinality. */
	EntityOne: 49,
	Num: 50,
	MdParent: 51,
	NonIdentifying: 52,
	Identifying: 53,
	StyleText: 54,
	Semi: 55,
	UnicodeText: 56,
	/** One character jison's `.` rules return as itself (`?`, `*`, `,` in a block, …). */
	Char: 57,
	/** jison's `EOF` token: the end of the text, reached in the initial state. Zero-width. */
	Eof: 58
};
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/parser/lexer.js
/**
* ER lexer: a state machine mirroring the start conditions of v12's `erDiagram.jison`
* (DESIGN §4.3), checked token by token against it (the conformance lexer-parity gate).
*
* It lexes the text v12 lexed ({@link erSourceView}: comments and directives cut out, CR as LF,
* `encodeEntities` applied, a `\n` appended) and maps each token back to its range in the
* source, which is never rewritten. Comments and directives are trivia tokens with their own
* ranges, in source order.
*
* jison's matching is reproduced as it runs, not as the grammar reads:
* - the rules of a state are tried in order and the first match wins (no longest match);
* - every rule is case-insensitive (`%options case-insensitive`), and keyword literals that end
*   in a word character carry a trailing `\b`;
* - a rule's `\b` at the token start always holds before a word character (jison matches the
*   rest of the input, so there is no character before it);
* - when the input runs out, jison tries the current state's rules once more on the empty
*   string: the initial state then yields `EOF`, the `accTitle`/`accDescr` states an empty value.
*
* An unmatched character (only possible after `style`/`classDef`) is an `Error` token, and
* lexing carries on (for recovery). Every scan is linear in the text it consumes (R-PARSE-7):
* the rules that look ahead to the end of a line (`.*direction…`, `…~…~…`) or to a closing
* quote read cached results.
*/
/** Vertical tab and backspace: ENTITY_NAME leaves them out. */
const VT = 11;
const BS = 8;
const S = {
	INITIAL: 0,
	block: 1,
	blockBq: 2,
	accTitle: 3,
	accDescr: 4,
	accDescrMultiline: 5,
	style: 6
};
/** Start condition names by number, for the probe's lexer mode. */
const S_NAMES = /* @__PURE__ */ Object.keys(S);
/** No token: the rule only skips text or changes state. */
const SKIP = -1;
const lower = (c) => c >= 65 && c <= 90 ? c + 32 : c;
/** `word` at `i`, ignoring ASCII case; with `\b` after it when `boundary`. */
function lit(word, kind, boundary = isWord(word.charCodeAt(word.length - 1))) {
	const codes = Array.from(word, (ch) => lower(ch.charCodeAt(0)));
	const head = word[0] ?? "";
	return {
		first: head.toLowerCase() + head.toUpperCase(),
		kind,
		match: (lx, i) => {
			const t = lx.text;
			for (let k = 0; k < codes.length; k++) if (lower(t.charCodeAt(i + k)) !== codes[k]) return -1;
			const end = i + codes.length;
			return boundary && isWord(t.charCodeAt(end)) ? -1 : end;
		}
	};
}
/** `prefix\s*mark\s*`: the `accTitle:` / `accDescr:` / `accDescr {` openers. */
function opener(prefix, mark, kind, begin) {
	const word = lit(prefix, kind, false);
	return {
		first: word.first,
		kind,
		begin,
		match: (lx, i) => {
			let j = word.match(lx, i);
			if (j < 0) return -1;
			j = scanWhile(lx.text, j, isSpace);
			return lx.text.charCodeAt(j) === mark ? scanWhile(lx.text, j + 1, isSpace) : -1;
		}
	};
}
/** UNICODE_TEXT `([^\x00-\x7F]|\w|-|\*|\.)+`. */
const isUnicodeText = (c) => c > 127 || isWord(c) || c === 45 || c === 42 || c === 46;
/** STYLE_TEXT `([^\x00-\x7F]|\w|-|\*)+`. */
const isStyleText = (c) => c > 127 || isWord(c) || c === 45 || c === 42;
/**
* The first character of a block ATTRIBUTE_WORD, `[\*A-Za-z_\u00C0-\uFFFF]`. Case-insensitive
* matching also lets in U+00B5 (its upper case, U+039C, is in the range).
*/
const isAttrStart = (c) => c >= 192 || isLetter(c) || c === 42 || c === 95 || c === 181;
/** The rest of an ATTRIBUTE_WORD, `[A-Za-z0-9\-\_\[\]\(\)\.,\u00C0-\uFFFF\*]`. */
const ATTR_MARKS = "-_[]().,*";
const isAttrPart = (c) => c >= 192 || isLetter(c) || isDigit(c) || c === 181 || c < 128 && ATTR_MARKS.includes(String.fromCharCode(c));
function run(pred, kind, first = null) {
	return {
		first,
		kind,
		match: (lx, i) => {
			const t = lx.text;
			let j = i;
			while (j < t.length && pred(t.charCodeAt(j))) j++;
			return j > i ? j : -1;
		}
	};
}
const DIGITS = "0123456789";
const DIRECTIONS$1 = [
	"tb",
	"bt",
	"rl",
	"lr"
];
const DIRECTION_KINDS = [
	T.DirectionTB,
	T.DirectionBT,
	T.DirectionRL,
	T.DirectionLR
];
/** The initial state's rules, in jison's order (rule numbers of the compiled lexer). */
const INITIAL_RULES = [
	opener("accTitle", 58, T.AccTitle, S.accTitle),
	opener("accDescr", 58, T.AccDescr, S.accDescr),
	opener("accDescr", 123, SKIP, S.accDescrMultiline),
	...DIRECTION_KINDS.map((kind, d) => ({
		first: null,
		kind,
		match: (lx, i) => lx.direction(i, d)
	})),
	run((c) => c === 32 || c === 9 || c === 13, SKIP, " 	\r"),
	run((c) => c === 10, Kind.Newline, "\n"),
	{
		first: "\"",
		kind: T.EntityName,
		match: (lx, i) => lx.entityName(i)
	},
	{
		first: "\"",
		kind: T.Word,
		match: (lx, i) => lx.quoted(i)
	},
	lit("erDiagram", T.ErDiagram),
	{
		...lit("{", T.BlockStart),
		begin: S.block
	},
	lit("#", T.Brkt),
	lit(",", T.Comma),
	lit(":::", T.StyleSeparator),
	lit(":", T.Colon),
	lit("[", T.Sqs),
	lit("]", T.Sqe),
	{
		...lit("style", T.Style),
		begin: S.style
	},
	{
		...lit("classDef", T.ClassDef),
		begin: S.style
	},
	lit("class", T.Class),
	lit("subgraph", T.Subgraph),
	{
		first: "eE",
		kind: T.End,
		match: (lx, i) => END.match(lx, i) < 0 ? -1 : scanWhile(lx.text, i + 3, isSpace)
	},
	lit("one or zero", T.ZeroOrOne),
	lit("one or more", T.OneOrMore),
	lit("one or many", T.OneOrMore),
	lit("1+", T.OneOrMore),
	lit("|o", T.ZeroOrOne),
	lit("zero or one", T.ZeroOrOne),
	lit("zero or more", T.ZeroOrMore),
	lit("zero or many", T.ZeroOrMore),
	lit("0+", T.ZeroOrMore),
	lit("}o", T.ZeroOrMore),
	lit("many(0)", T.ZeroOrMore),
	lit("many(1)", T.OneOrMore),
	lit("many", T.ZeroOrMore),
	lit("}|", T.OneOrMore),
	lit("one", T.OnlyOne),
	lit("only one", T.OnlyOne),
	{
		first: DIGITS,
		kind: T.DecimalNum,
		match: (lx, i) => lx.decimal(i)
	},
	{
		first: "1",
		kind: T.OnlyOne,
		match: (lx, i) => lx.oneBeforeWord(i) ? i + 1 : -1
	},
	{
		first: "1",
		kind: T.OnlyOne,
		match: (lx, i) => lx.oneBeforeLink(i) ? i + 1 : -1
	},
	lit("1", T.EntityOne),
	run(isDigit, T.Num, DIGITS),
	lit("||", T.OnlyOne),
	lit("o|", T.ZeroOrOne),
	lit("o{", T.ZeroOrMore),
	lit("|{", T.OneOrMore),
	{
		first: "uU",
		kind: T.MdParent,
		match: (lx, i) => lx.beforeLink(i + 1) ? i + 1 : -1
	},
	lit("..", T.NonIdentifying),
	lit("--", T.Identifying),
	lit("to", T.Identifying),
	lit("optionally to", T.NonIdentifying),
	lit(".-", T.NonIdentifying),
	lit("-.", T.NonIdentifying),
	run(isUnicodeText, T.UnicodeText),
	{
		first: null,
		kind: T.Char,
		match: (lx, i) => isLineEnd(lx.text.charCodeAt(i)) ? -1 : i + 1
	}
];
const END = lit("end", T.End);
/** Per ASCII code, the initial rules that can match there, in order; the last entry: the rest. */
const INITIAL_BY_CHAR = /* @__PURE__ */ (() => {
	const out = [];
	for (let c = 0; c <= 128; c++) {
		const ch = c < 128 ? String.fromCharCode(c) : "";
		out.push(INITIAL_RULES.filter((r) => r.first === null || ch !== "" && r.first.includes(ch)));
	}
	return out;
})();
/** One lex of one view. Holds the scan caches, so it is created per lex. */
var Lexer = class {
	text;
	out = new TokenWriter(64);
	n;
	stack = [S.INITIAL];
	dirFrom = -1;
	dirLineEnd = -1;
	dirLast = [
		-1,
		-1,
		-1,
		-1
	];
	dirEnd = [
		0,
		0,
		0,
		0
	];
	quoteFrom = -1;
	quoteAt = -1;
	tildeFrom = -1;
	tildeAt = -1;
	spaceFrom = -1;
	spaceAt = -1;
	lineFrom = -1;
	lineAt = -1;
	lastTildeLine = -1;
	lastTilde = -1;
	constructor(text) {
		this.text = text;
		this.n = text.length;
	}
	lex() {
		let i = 0;
		while (i < this.n) i = this.step(i);
		this.atEnd(this.state());
	}
	/** {@link lex}, telling `probe` the start condition each step reads its text in. */
	probedLex(probe, view, srcLength) {
		let i = 0;
		while (i < this.n) {
			const mode = S_NAMES[this.state()] ?? "";
			const before = i;
			i = this.step(i);
			probe.lexed(view.start(before), i > before ? view.end(i) : view.start(i), mode);
		}
		probe.lexed(srcLength, srcLength, S_NAMES[this.state()] ?? "");
		this.atEnd(this.state());
	}
	state() {
		return this.stack[this.stack.length - 1] ?? S.INITIAL;
	}
	/** One rule match from `i`: the offset after it. */
	step(i) {
		const t = this.text;
		const state = this.state();
		switch (state) {
			case S.INITIAL:
				i = this.initial(i);
				break;
			case S.block:
				i = this.block(i);
				break;
			case S.blockBq:
				if (t.charCodeAt(i) === 96) {
					this.stack.pop();
					i++;
				} else {
					const e = t.indexOf("`", i);
					i = this.emit(T.AttributeWord, i, e === -1 ? this.n : e);
				}
				break;
			case S.accTitle:
			case S.accDescr: {
				this.stack.pop();
				const e = t.indexOf("\n", i);
				i = this.emit(state === S.accTitle ? T.AccTitleValue : T.AccDescrValue, i, e === -1 ? this.n : e);
				break;
			}
			case S.accDescrMultiline:
				if (t.charCodeAt(i) === 125) {
					this.stack.pop();
					i++;
				} else {
					const e = t.indexOf("}", i);
					i = this.emit(T.AccDescrMultilineValue, i, e === -1 ? this.n : e);
				}
				break;
			default: i = this.style(i);
		}
		return i;
	}
	/** jison's last match attempt, on the empty rest of the input. */
	atEnd(state) {
		const n = this.n;
		if (state === S.INITIAL) this.emit(T.Eof, n, n);
		else if (state === S.accTitle) this.emit(T.AccTitleValue, n, n);
		else if (state === S.accDescr) this.emit(T.AccDescrValue, n, n);
		else if (state === S.accDescrMultiline) this.emit(T.AccDescrMultilineValue, n, n);
	}
	emit(kind, start, end) {
		if (kind !== SKIP) this.out.push(kind, start, end);
		return end;
	}
	initial(i) {
		const c = this.text.charCodeAt(i);
		const rules = INITIAL_BY_CHAR[c < 128 ? c : 128] ?? [];
		for (const r of rules) {
			const end = r.match(this, i);
			if (end < 0) continue;
			if (r.begin !== void 0) this.stack.push(r.begin);
			return this.emit(r.kind, i, end);
		}
		return i + 1;
	}
	block(i) {
		const t = this.text;
		const c = t.charCodeAt(i);
		if (isSpace(c)) return scanWhile(this.text, i, isSpace);
		const c0 = lower(c);
		if ((c0 === 112 || c0 === 102 || c0 === 117) && lower(t.charCodeAt(i + 1)) === 107 && !isWord(t.charCodeAt(i + 2))) return this.emit(T.AttributeKey, i, i + 2);
		const generic = this.generic(i);
		if (generic >= 0) return this.emit(T.AttributeWord, i, generic);
		if (isAttrStart(c)) {
			let j = i + 1;
			while (j < this.n && isAttrPart(t.charCodeAt(j))) j++;
			return this.emit(T.AttributeWord, i, j);
		}
		if (c === 96) {
			this.stack.push(S.blockBq);
			return i + 1;
		}
		if (c === 34) {
			const e = this.quoted(i);
			if (e >= 0) return this.emit(T.AttributeComment, i, e);
		}
		if (c === 125) {
			this.stack.pop();
			return this.emit(T.BlockStop, i, i + 1);
		}
		return this.emit(T.Char, i, i + 1);
	}
	style(i) {
		const t = this.text;
		const c = t.charCodeAt(i);
		if (c === 10) {
			this.stack.pop();
			let j = i + 1;
			while (t.charCodeAt(j) === 10) j++;
			return this.emit(Kind.Newline, i, j);
		}
		if (isSpace(c)) return scanWhile(this.text, i, isSpace);
		if (c === 58) return this.emit(T.Colon, i, i + 1);
		if (c === 44) return this.emit(T.Comma, i, i + 1);
		if (c === 35) return this.emit(T.Brkt, i, i + 1);
		if (isStyleText(c)) {
			let j = i + 1;
			while (j < this.n && isStyleText(t.charCodeAt(j))) j++;
			return this.emit(T.StyleText, i, j);
		}
		if (c === 59) return this.emit(T.Semi, i, i + 1);
		return this.emit(Kind.Error, i, codePointEnd(t, i));
	}
	/** `"[^"%\r\n\v\b\\]+"` at `i`, or -1. */
	entityName(i) {
		const t = this.text;
		let j = i + 1;
		for (; j < this.n; j++) {
			const c = t.charCodeAt(j);
			if (c === 34 || c === 37 || c === 13 || c === 10 || c === VT || c === BS || c === 92) break;
		}
		return j > i + 1 && t.charCodeAt(j) === 34 ? j + 1 : -1;
	}
	/** `"[^"]*"` at `i`, or -1. */
	quoted(i) {
		if (!(this.quoteFrom <= i + 1 && i + 1 <= this.quoteAt)) {
			this.quoteFrom = i + 1;
			const q = this.text.indexOf("\"", i + 1);
			this.quoteAt = q === -1 ? this.n : q;
		}
		return this.quoteAt < this.n ? this.quoteAt + 1 : -1;
	}
	/** `[0-9]+\.[0-9]+` at `i`, or -1. */
	decimal(i) {
		const t = this.text;
		let j = i;
		while (isDigit(t.charCodeAt(j))) j++;
		if (j === i || t.charCodeAt(j) !== 46 || !isDigit(t.charCodeAt(j + 1))) return -1;
		j++;
		while (isDigit(t.charCodeAt(j))) j++;
		return j;
	}
	/** After the `1` at `i`: `\s+[A-Za-z_"']` or `\s+[0-9]`. */
	oneBeforeWord(i) {
		const j = scanWhile(this.text, i + 1, isSpace);
		if (j === i + 1) return false;
		const c = this.text.charCodeAt(j);
		return isWord(c) || c === 34 || c === 39;
	}
	/** After the `1` at `i`: `--`, `..`, `.-` or `-.`. */
	oneBeforeLink(i) {
		const a = this.text.charCodeAt(i + 1);
		const b = this.text.charCodeAt(i + 2);
		return (a === 45 || a === 46) && (b === 45 || b === 46);
	}
	/** `[\.\-\|]` at `i` (MD_PARENT's lookahead). */
	beforeLink(i) {
		const c = this.text.charCodeAt(i);
		return c === 46 || c === 45 || c === 124;
	}
	/** `.*direction\s+XX[^\n]*` (XX the `d`th of TB, BT, RL, LR) at `i`: its end, or -1. */
	direction(i, d) {
		if (!(this.dirFrom <= i && i < this.dirLineEnd)) this.directions(i);
		return (this.dirLast[d] ?? -1) >= i ? this.dirEnd[d] ?? -1 : -1;
	}
	/** Find the last valid `direction` of each kind from `i` to the end of its line. */
	directions(i) {
		const t = this.text;
		let le = i;
		while (le < this.n && !isLineEnd(t.charCodeAt(le))) le++;
		this.dirFrom = i;
		this.dirLineEnd = le;
		this.dirLast.fill(-1);
		for (let k = i; k + 9 <= le; k++) {
			if (lower(t.charCodeAt(k)) !== 100 || DIRECTION.match(this, k) < 0) continue;
			const w = scanWhile(this.text, k + 9, isSpace);
			if (w === k + 9) continue;
			const pair = String.fromCharCode(lower(t.charCodeAt(w)), lower(t.charCodeAt(w + 1)));
			const dir = DIRECTIONS$1.indexOf(pair);
			if (dir < 0) continue;
			const lf = t.indexOf("\n", w + 2);
			this.dirLast[dir] = k;
			this.dirEnd[dir] = lf === -1 ? this.n : lf;
		}
	}
	/**
	* `([^\s]*)[~].*[~]([^\s]*)` at `i` (block attribute types such as `type~T~`): its end, or
	* -1. The second `~` is the last one on the line; the first is any `~` before it in the run
	* of non-blanks at `i`.
	*/
	generic(i) {
		const first = this.nextTilde(i);
		if (first >= this.nextSpace(i)) return -1;
		const last = this.lastTildeOnLine(i);
		return last > first ? this.nextSpace(last + 1) : -1;
	}
	nextTilde(i) {
		if (!(this.tildeFrom <= i && i <= this.tildeAt)) {
			this.tildeFrom = i;
			const k = this.text.indexOf("~", i);
			this.tildeAt = k === -1 ? this.n : k;
		}
		return this.tildeAt;
	}
	nextSpace(i) {
		if (!(this.spaceFrom <= i && i <= this.spaceAt)) {
			this.spaceFrom = i;
			this.spaceAt = scanWhile(this.text, i, (c) => !isSpace(c));
		}
		return this.spaceAt;
	}
	lastTildeOnLine(i) {
		if (!(this.lineFrom <= i && i <= this.lineAt)) {
			this.lineFrom = i;
			this.lineAt = scanWhile(this.text, i, (c) => !isLineEnd(c));
			this.lastTildeLine = -1;
		}
		if (this.lastTildeLine !== this.lineAt) {
			this.lastTildeLine = this.lineAt;
			this.lastTilde = this.lineAt > 0 ? this.text.lastIndexOf("~", this.lineAt - 1) : -1;
		}
		return this.lastTilde >= i ? this.lastTilde : -1;
	}
};
const DIRECTION = lit("direction", T.DirectionTB, false);
/**
* Lex an ER source (front matter and directives located by core's preprocess). With a `probe`,
* the start condition at the probe's offset is recorded as its mode.
*/
function lex(src, pre = preprocess(src), probe) {
	const view = erSourceView(src, pre.bodyStart, pre.directives.map((d) => d.range));
	const lexer = new Lexer(view.text);
	if (probe) lexer.probedLex(probe, view, src.length);
	else lexer.lex();
	const raw = lexer.out.finish(view.text);
	const count = raw.length - 1 + view.trivia.length;
	const out = new TokenWriter(count + 1);
	const textStart = new Int32Array(count + 1).fill(-1);
	const textEnd = new Int32Array(count + 1).fill(-1);
	let k = 0;
	let n = 0;
	for (let j = 0; j < raw.length - 1; j++) {
		const a = raw.start[j] ?? 0;
		const b = raw.end[j] ?? 0;
		const start = view.start(a);
		const end = b > a ? view.end(b) : start;
		for (; k < view.trivia.length && (view.trivia[k]?.start ?? 0) < start; k++, n++) {
			const tr = view.trivia[k];
			if (tr) out.push(tr.kind === "comment" ? Kind.Comment : Kind.Directive, tr.start, tr.end);
		}
		textStart[n] = a;
		textEnd[n] = b;
		out.push(raw.kind[j] ?? Kind.Error, start, end);
		n++;
	}
	for (; k < view.trivia.length; k++) {
		const tr = view.trivia[k];
		if (tr) out.push(tr.kind === "comment" ? Kind.Comment : Kind.Directive, tr.start, tr.end);
	}
	return {
		tokens: out.finish(src),
		textStart,
		textEnd,
		view
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/parser/model.js
/**
* The ER model (DESIGN §4.2): plain, serialisable data in insertion order, as v12's `ErDB`
* holds it after a parse, minus v12's rendering fields (`look`, DOM ids, colour indexes).
*
* {@link ErBuilder} replays the calls v12's grammar actions made on `ErDB` (`addEntity`,
* `addAttributes`, `addRelationship`, `setClass`, `addCssStyles`, `addClass`, `addSubGraph`,
* …), with v12's ordering and lookup rules, so the conformance suite can compare the two.
*/
/**
* A label written as a markdown string, `"`…`"` (#1368). v12 dropped the quotes and kept the
* backticks, so the model holds the label as v12 did and marks it; the layout reads the text
* between the backticks as markdown.
*/
const RE_MARKDOWN_STRING = /^"`[^`]*`"$/;
/** Whether `token`, as written, is a markdown string (see {@link RE_MARKDOWN_STRING}). */
const isMarkdownString = (token) => RE_MARKDOWN_STRING.test(token);
/** Percent-encodes what AST ids reserve, plus `.` (it separates entity and attribute). */
const esc = /* @__PURE__ */ idEscaper(`${ID_RESERVED}.`);
function attributeId(entity, name, n) {
	const id = `a:${esc(entity)}.${esc(name)}`;
	return n === 1 ? id : `${id}#${n}`;
}
/** v12's `ErDB`, as a builder for {@link ErModel}. One per parse. */
var ErBuilder = class {
	options;
	entities = /* @__PURE__ */ new Map();
	relationships = [];
	classes = /* @__PURE__ */ new Map();
	subgraphs = [];
	/** Subgraph by id: the last one closed with that id. */
	subgraphById = /* @__PURE__ */ new Map();
	/** Raw members already taken by a closed subgraph. */
	taken = /* @__PURE__ */ new Set();
	direction = "TB";
	accTitle = "";
	accDescr = "";
	limited = false;
	constructor(options) {
		this.options = options;
	}
	addEntity(name, id, range, alias = "", marks = {}) {
		let e = this.entities.get(name);
		if (!e) {
			if (this.entities.size + 1 > this.options.maxNodes) {
				this.limit("maxNodes", this.entities.size + 1, "entities", range);
				return;
			}
			e = {
				id,
				name,
				alias,
				attributes: [],
				classes: [],
				styles: []
			};
			if (marks.name) e.nameMarkdown = true;
			if (alias && marks.alias) e.aliasMarkdown = true;
			this.entities.set(name, e);
		} else if (!e.alias && alias) {
			e.alias = alias;
			if (marks.alias) e.aliasMarkdown = true;
		}
		return e;
	}
	addAttributes(entity, attributes) {
		this.entities.get(entity)?.attributes.push(...attributes);
	}
	/** Whether `name` is a closed subgraph's id now (v12 resolves ends at read time). */
	isSubgraph(name) {
		return this.subgraphById.has(name);
	}
	addRelationship(rel, range) {
		if (this.relationships.length + 1 > this.options.maxEdges) {
			this.limit("maxEdges", this.relationships.length + 1, "relationships", range);
			return;
		}
		this.relationships.push(rel);
	}
	setClass(ids, classNames) {
		for (const id of ids) {
			this.entities.get(id)?.classes.push(...classNames);
			this.subgraphById.get(id)?.classes.push(...classNames);
		}
	}
	addCssStyles(ids, styles) {
		for (const id of ids) {
			this.entities.get(id)?.styles.push(...styles);
			this.subgraphById.get(id)?.styles.push(...styles);
		}
	}
	addClass(ids, styles) {
		for (const id of ids) {
			let c = this.classes.get(id);
			if (!c) this.classes.set(id, c = {
				name: id,
				styles: [],
				textStyles: []
			});
			for (const s of styles) {
				if (s.includes("color")) c.textStyles.push(s.replace("fill", "bgFill"));
				c.styles.push(s);
			}
		}
	}
	setDirection(dir) {
		this.direction = dir;
	}
	setAccTitle(text) {
		this.accTitle = text.replace(/^\s+/, "");
	}
	setAccDescr(text) {
		this.accDescr = text.replace(/\n\s+/g, "\n");
	}
	/** v12 `addSubGraph`: members from the body's items, deduplicated, each taken once. */
	addSubgraph(id, name, title, items, titleMarkdown = false) {
		const seen = /* @__PURE__ */ new Set();
		const members = [];
		let direction;
		for (const item of items) {
			if (typeof item !== "string") {
				direction = item.dir;
				continue;
			}
			const t = item.trim();
			if (!t || seen.has(t)) continue;
			seen.add(t);
			if (!this.taken.has(item)) members.push(item);
		}
		for (const m of members) this.taken.add(m);
		const sg = {
			id,
			name,
			title: title.trim(),
			members,
			classes: [],
			styles: []
		};
		if (direction) sg.direction = direction;
		if (titleMarkdown) sg.titleMarkdown = true;
		this.subgraphs.push(sg);
		this.subgraphById.set(name, sg);
	}
	model(warnings) {
		const ids = new Set(this.subgraphs.map((s) => s.name));
		const entities = [];
		for (const e of this.entities.values()) {
			if (ids.has(e.name)) continue;
			entities.push(e);
		}
		const known = (m) => this.entities.has(m) || ids.has(m);
		return {
			direction: this.direction,
			entities,
			relationships: this.relationships,
			subgraphs: this.subgraphs.map((s) => ({
				...s,
				members: s.members.filter(known)
			})),
			classes: [...this.classes.values()],
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			warnings
		};
	}
	/**
	* The first entity or relationship over its cap, `count` with it: reported once, in core's
	* words, and the render fails with `LIMIT` (nothing is drawn). The one before was within the
	* cap, so core's `checkLimit` reports it.
	*/
	limit(limit, count, what, range) {
		if (this.limited) return;
		this.limited = true;
		checkLimit(this.options, limit, count, this.options[limit], what, range);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/parser/parser.js
/**
* ER parser: recursive descent over the {@link lex} tokens (a {@link TokenCursor}, or a
* {@link ProbeCursor} in probe mode), producing an {@link ErModel}, the typed AST, symbols,
* statement spans and diagnostics (DESIGN §4.3).
*
* The grammar is v12's `erDiagram.jison` (LALR), ported rule for rule (`grammar/er.ebnf` is
* the normative form), so it accepts and rejects what jison does. Statements need no separator
* (`A B` is two entities), as in v12. Unlike jison it does not stop at the first error: it
* reports it, skips to the next line (or past the `}` of an attribute block it is in) and
* carries on (R-PARSE-4).
*/
const ENTITY_NAME = [
	T.EntityName,
	T.UnicodeText,
	T.Num,
	T.DecimalNum,
	T.EntityOne
];
const CARDINALITY = [
	T.ZeroOrOne,
	T.ZeroOrMore,
	T.OneOrMore,
	T.OnlyOne,
	T.MdParent
];
const REL_TYPE = [T.Identifying, T.NonIdentifying];
const ROLE = [
	T.Word,
	T.EntityName,
	T.UnicodeText
];
const ID = [T.UnicodeText, T.StyleText];
const STYLE_PART = [
	T.StyleText,
	T.Num,
	T.Colon,
	T.Brkt
];
const SEPARATOR = [
	T.Semi,
	Kind.Newline,
	T.Eof
];
const DIRECTIONS = [
	T.DirectionTB,
	T.DirectionBT,
	T.DirectionRL,
	T.DirectionLR
];
const STATEMENT = [
	...ENTITY_NAME,
	T.AccTitle,
	T.AccDescr,
	T.AccDescrMultilineValue,
	...DIRECTIONS,
	T.ClassDef,
	T.Class,
	T.Style,
	T.Subgraph
];
const DOC = [
	...STATEMENT,
	Kind.Newline,
	T.Eof,
	Kind.EOF
];
const SUBGRAPH_DOC = [...DOC, T.End];
/** After an entity name, in a statement of its own. */
const AFTER_ENTITY = [
	...CARDINALITY,
	T.StyleSeparator,
	T.BlockStart,
	T.Sqs
];
const AFTER_CLASSES = [...CARDINALITY, T.BlockStart];
const AFTER_ALIAS = [T.StyleSeparator, T.BlockStart];
const ATTRIBUTE_START = [T.AttributeWord, T.BlockStop];
const AFTER_NAME = [
	T.AttributeKey,
	T.AttributeComment,
	T.AttributeWord,
	T.BlockStop
];
const COLON_OR_CLASSES = [T.Colon, T.StyleSeparator];
/** The cardinality each cardinality token kind reads as (the facet's hover reads it too). */
const CARDINALITIES = {
	[T.ZeroOrOne]: "zeroOrOne",
	[T.ZeroOrMore]: "zeroOrMore",
	[T.OneOrMore]: "oneOrMore",
	[T.OnlyOne]: "onlyOne",
	[T.MdParent]: "mdParent"
};
/** The direction each `direction` token kind sets (the facet's hover reads it too). */
const DIRECTION_OF = {
	[T.DirectionTB]: "TB",
	[T.DirectionBT]: "BT",
	[T.DirectionRL]: "RL",
	[T.DirectionLR]: "LR"
};
/** Where recovery resumes (R-PARSE-4). */
const BOUNDARY = kindSet(Kind.EOF, Kind.Newline, T.Eof, T.End);
const BLOCK_END = kindSet(Kind.EOF, T.BlockStop);
/** Kinds a probe's cursor follows rather than extends: punctuation and relationship parts. */
const PROBE_FOLLOWS = kindSet(...CARDINALITY, ...REL_TYPE, T.StyleSeparator, T.Colon, T.Comma, T.BlockStart, T.BlockStop, T.Sqs, T.Sqe, T.Semi, T.End);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["an entity name", ENTITY_NAME],
	["a cardinality such as `||` or `o{`", CARDINALITY],
	["a line such as `--` or `..`", REL_TYPE],
	["`:` and a label", [T.Colon]],
	["a label", [T.Word]],
	["`:::` and a class name", [T.StyleSeparator]],
	["a name", [T.StyleText]],
	["`{` and attributes", [T.BlockStart]],
	["`}`", [T.BlockStop]],
	["an attribute type or name", [T.AttributeWord]],
	["a key such as `PK`", [T.AttributeKey]],
	["an attribute comment `\"…\"`", [T.AttributeComment]],
	["`[` and an alias", [T.Sqs]],
	["`]`", [T.Sqe]],
	["a style such as `fill:#f9f`", [
		T.Num,
		T.Colon,
		T.Brkt
	]],
	["`,`", [T.Comma]],
	["a line break or `;`", [Kind.Newline, T.Semi]],
	["a statement such as `style`, `classDef`, `class` or `subgraph`", [
		T.AccTitle,
		T.AccDescr,
		T.AccDescrMultilineValue,
		...DIRECTIONS,
		T.ClassDef,
		T.Class,
		T.Style,
		T.Subgraph
	]],
	["the accessible title", [T.AccTitleValue]],
	["the accessible description", [T.AccDescrValue]],
	["`erDiagram`", [T.ErDiagram]],
	["`end`", [T.End]],
	["the end of the text", [Kind.EOF, T.Eof]]
]);
/** How each statement is written, for errors inside it. */
const HINTS = {
	[T.Style]: "write it as `style <entity> <styles>`, e.g. `style CUSTOMER fill:#f9f`",
	[T.ClassDef]: "write it as `classDef <name> <styles>`, e.g. `classDef hot fill:#f96`",
	[T.Class]: "write it as `class <entities> <class name>`, e.g. `class A,B hot`",
	[T.Subgraph]: "write it as `subgraph <id>` or `subgraph <id> [title]`, then statements and `end`"
};
const RELATIONSHIP_HINT = "write a relationship as `A ||--o{ B : label`, with a cardinality at each end and a label";
const ATTRIBUTE_HINT = "write each attribute as `type name`, e.g. `string name PK \"comment\"`";
const ALIAS_HINT = "write an alias as `A[Alias]`, e.g. `CUSTOMER[Customer]`";
const NAME = ["a name"];
const KEY_COMMA = ["`,` between keys, e.g. `PK, FK`"];
const LABEL = ["a label such as `places` or `\"places order\"`"];
const STYLE_NAMES = ["a style such as `fill:#f9f`"];
/** Parse an ER diagram. Never throws: problems are error diagnostics. */
function parseEr(src, options = {}) {
	return new ErParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var ErParser = class {
	src;
	options;
	pre;
	lexed;
	st = new ParseState();
	db;
	c;
	probe;
	maxDepth;
	/** The statements of the innermost open subgraph (or the document). */
	body;
	children = [];
	/** What the innermost open subgraph collects (v12's `$$` of each statement). */
	items;
	frames = [];
	/** The `{` of the attribute block being read, for recovery and unclosed errors. */
	block;
	hint;
	constructor(src, options) {
		this.src = src;
		this.options = options;
		const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS);
		this.pre = pre;
		this.probe = probe;
		this.lexed = lex(src, pre, probe);
		const diagnostics = this.st.diagnostics;
		this.db = new ErBuilder({
			maxNodes: options.maxNodes ?? DEFAULT_LIMITS.maxNodes,
			maxEdges: options.maxEdges ?? DEFAULT_LIMITS.maxEdges,
			error: (code, message, range) => {
				diagnostics.error(code, message, range);
			}
		});
		this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
		this.body = this.children;
		const { tokens } = this.lexed;
		this.c = probe === void 0 ? new TokenCursor(tokens, TRIVIA) : new ProbeCursor(tokens, probe, TRIVIA);
	}
	parse() {
		const { st, src } = this;
		this.statement(() => this.header());
		this.document();
		const model = this.db.model(parseWarnings(st));
		const title = this.pre.frontMatter?.title;
		if (title) model.title = title;
		return {
			...finishDocument(st, model, {
				start: this.pre.bodyStart,
				end: src.length,
				children: this.children
			}, this.lexed.tokens, this.options, this.probe),
			edgeCount: model.relationships.length
		};
	}
	/** The current token's text as v12 read it (removed spans dropped, entities decoded). */
	text() {
		const { textStart, textEnd, view } = this.lexed;
		const p = this.c.pos;
		return decodePlaceholders(view.text.slice(textStart[p] ?? 0, textEnd[p] ?? 0));
	}
	/** The current token's source range, without the blanks a token such as `end` takes. */
	range() {
		const { start } = this.c;
		let end = this.c.end;
		while (end > start && /\s/.test(this.src[end - 1] ?? "")) end--;
		return {
			start,
			end
		};
	}
	in(kinds) {
		this.c.tested(kinds);
		return kinds.includes(this.c.kind);
	}
	/**
	* Consume a token of one of `kinds` and return its text and range, or fail (`names`: what
	* the message says was expected, when the kinds' table names do not fit here).
	*/
	take(kinds, names) {
		if (!this.in(kinds)) this.fail(kinds, names);
		const out = {
			name: this.text(),
			range: this.range()
		};
		this.c.next();
		return out;
	}
	/** Consume a `.` token jison returned as the character itself (`?`, `,` in a block). */
	char(ch) {
		this.c.tested(T.Char);
		if (this.c.kind !== T.Char || this.text() !== ch) return false;
		this.c.next();
		return true;
	}
	/** Source range from `start` to the end of the last token consumed. */
	span(start, last) {
		return {
			start,
			end: Math.max(start, last.end)
		};
	}
	trimmed = -1;
	/** The end of the source without its trailing blanks. */
	textEnd() {
		if (this.trimmed < 0) this.trimmed = this.src.trimEnd().length;
		return this.trimmed;
	}
	/** How an error message names the current token. */
	found() {
		const k = this.c.kind;
		if (k === Kind.EOF || k === T.Eof) return "the end of the text";
		if (k === Kind.Newline) return "a line break";
		const t = this.src.slice(this.range().start, this.range().end).trim() || this.text().trim();
		return t.length > 24 ? `\`${t.slice(0, 24)}…\`` : `\`${t}\``;
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, names = EXPECTED.names(want)) {
		const { st, c } = this;
		this.c.tested(want);
		const where = this.range();
		const k = c.kind;
		if (this.block && (k === Kind.EOF || k === T.Eof)) {
			st.diagnostics.error("UNCLOSED_BLOCK", "Unclosed attribute block: the `{` has no closing `}`. Add `}` after the last attribute.", this.block, {
				expected: names,
				related: [eofRelated(this.src, where)]
			});
			throw STOP;
		}
		if (k === Kind.Error) {
			st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${this.text()}\`${this.hint ? `; ${this.hint}` : ""}.`, where, { expected: names });
			throw STOP;
		}
		st.diagnostics.unexpected("UNEXPECTED", where, names, this.found(), void 0, this.hint ?? this.explain());
		throw STOP;
	}
	explain() {
		const k = this.c.kind;
		if ((CARDINALITY.includes(k) || REL_TYPE.includes(k)) && /^[a-z]/i.test(this.text())) {
			const word = this.text().trim();
			return `\`${word}\` is a cardinality or line word: quote it to use it as text, e.g. \`"${word}"\``;
		}
		if (k === T.End || k === T.ErDiagram || k === T.Subgraph) {
			const word = this.text().trim();
			return `\`${word}\` is a keyword: quote it to use it as a name, e.g. \`"${word}"\``;
		}
	}
	/** Skip to the next statement boundary after an error (R-PARSE-4). */
	recover() {
		const { c } = this;
		if (this.block) {
			syncTo(c, BLOCK_END);
			c.eat(T.BlockStop);
			this.block = void 0;
			return;
		}
		syncTo(c, BOUNDARY);
	}
	/** Run one statement rule; on failure, recover. */
	statement(rule) {
		this.hint = void 0;
		try {
			rule();
		} catch (error) {
			if (error !== STOP) throw error;
			this.recover();
		}
		this.hint = void 0;
		this.block = void 0;
	}
	header() {
		const { name: _, range } = this.take([T.ErDiagram]);
		this.st.statement("header", range);
		this.body.push({
			id: this.st.ids.statement("header"),
			type: "Header",
			range
		});
	}
	document() {
		const { c } = this;
		let ended = false;
		for (;;) {
			c.tested(this.frames.length > 0 ? SUBGRAPH_DOC : DOC);
			const k = c.kind;
			if (k === Kind.EOF) break;
			if (k === Kind.Newline) {
				c.next();
				continue;
			}
			if (k === T.Eof) {
				ended = true;
				c.next();
				continue;
			}
			if (k === T.End) {
				if (this.frames.length > 0) this.closeSubgraph();
				else this.st.diagnostics.error("UNEXPECTED_END", "`end` without a `subgraph`: remove it, or open a subgraph before it with `subgraph <id>`.", this.range());
				c.next();
				continue;
			}
			this.statement(() => this.stmt());
		}
		for (let f = this.frames.pop(); f; f = this.frames.pop()) {
			if (f.name !== void 0) this.st.diagnostics.error("UNCLOSED_SUBGRAPH", "Unclosed subgraph: this subgraph has no `end`. Add `end` after its last statement.", f.node.nameRange, {
				expected: EXPECTED.names([T.End]),
				related: [eofRelated(this.src)]
			});
			this.st.endStatement(f.span, this.src.length);
			f.node.range.end = this.src.length;
			this.body = f.outer;
			this.items = f.outerItems;
			this.body.push(f.node);
		}
		if (!ended && !this.st.diagnostics.hasErrors) {
			const at = {
				start: this.src.length,
				end: this.src.length
			};
			this.st.diagnostics.error("UNEXPECTED", "Unexpected end of the text.", at);
		}
	}
	stmt() {
		const { c } = this;
		const k = c.kind;
		if (this.in(ENTITY_NAME)) return this.entityStatement();
		if (k === T.AccTitle || k === T.AccDescr) return this.accessible(k);
		if (k === T.AccDescrMultilineValue) {
			if (c.start === c.end && c.start === this.src.length) return void c.next();
			const { name, range } = this.take([k]);
			if (this.src[range.end] !== "}" && range.end >= this.textEnd()) {
				const r = this.multilineRange(range);
				this.st.diagnostics.error("UNCLOSED_DESCRIPTION", "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.", {
					start: r.start,
					end: Math.min(r.end, r.start + 10)
				}, eofNote(this.src));
				throw STOP;
			}
			const v = name.trim();
			this.db.setAccDescr(v);
			this.items?.push(v);
			return this.simple("AccDescr", "accDescr", this.multilineRange(range), []);
		}
		if (this.in(DIRECTIONS)) {
			const { range } = this.take(DIRECTIONS);
			const dir = DIRECTION_OF[k];
			if (this.frames.length === 0) this.db.setDirection(dir);
			else this.items?.push({ dir });
			return this.simple("Direction", "direction", range, []);
		}
		if (k === T.Style || k === T.ClassDef) return this.styleStatement(k);
		if (k === T.Class) return this.classStatement();
		if (k === T.Subgraph) return this.openSubgraph();
		this.fail(STATEMENT);
	}
	simple(type, kind, range, refs) {
		this.st.statement(kind, range);
		const node = {
			id: this.st.ids.statement(kind),
			type,
			range,
			refs
		};
		this.body.push(node);
	}
	/**
	* `accDescr { … }` around its value: the lexer emits no token for `accDescr {` and `}`
	* (`accDescr\s*\{\s*`, then `\}`).
	*/
	multilineRange(value) {
		const { src } = this;
		const blank = (i) => /\s/.test(src[i] ?? "");
		let b = value.start;
		while (b > 0 && blank(b - 1)) b--;
		if (src[b - 1] === "{") {
			b--;
			while (b > 0 && blank(b - 1)) b--;
			if (src.slice(b - 8, b).toLowerCase() === "accdescr") b -= 8;
			else b = value.start;
		} else b = value.start;
		let e = this.c.tokens.end[this.c.pos - 1] ?? value.end;
		if (src[e] === "}") e++;
		return {
			start: b,
			end: e
		};
	}
	accessible(k) {
		const start = this.c.start;
		const keyword = this.take([k]);
		const valueKind = k === T.AccTitle ? T.AccTitleValue : T.AccDescrValue;
		const value = this.take([valueKind]);
		const v = value.name.trim();
		if (k === T.AccTitle) this.db.setAccTitle(v);
		else this.db.setAccDescr(v);
		this.items?.push(v);
		const end = value.range.end > keyword.range.end ? value.range : keyword.range;
		const range = this.span(start, end);
		if (k === T.AccTitle) this.simple("AccTitle", "accTitle", range, []);
		else this.simple("AccDescr", "accDescr", range, []);
	}
	entityName() {
		const kind = this.c.kind;
		const n = this.take(ENTITY_NAME);
		if (kind === T.EntityName) {
			n.markdown = isMarkdownString(n.name);
			n.name = n.name.replace(/"/g, "");
		}
		return n;
	}
	mention(n, start = n.range.start) {
		const id = this.st.ids.node(n.name);
		this.st.symbol(n.name, "entity", n.range, id === nodeId(n.name) ? "def" : "ref");
		return {
			id,
			type: "Entity",
			name: n.name,
			nameRange: n.range,
			range: {
				start,
				end: n.range.end
			}
		};
	}
	/** `:::a,b`: class names (jison `idList`). */
	classList(node) {
		this.take([T.StyleSeparator]);
		const names = this.idList();
		node.classNames = names.map((n) => n.name);
		for (const n of names) this.st.symbol(n.name, "class", n.range, "ref");
		node.range.end = names[names.length - 1]?.range.end ?? node.range.end;
		return node.classNames;
	}
	idList() {
		const out = [this.take(ID, NAME)];
		while (this.c.at(T.Comma)) {
			this.c.next();
			out.push(this.take(ID, NAME));
		}
		return out;
	}
	entityStatement() {
		const { c } = this;
		const a = this.entityName();
		const node = this.mention(a);
		if (c.at(T.Sqs)) {
			c.next();
			this.hint = ALIAS_HINT;
			const alias = this.entityName();
			this.take([T.Sqe]);
			node.alias = alias.name;
			node.aliasRange = alias.range;
			node.range.end = c.tokens.end[c.pos - 1] ?? node.range.end;
			this.reach(node);
			let classes;
			if (c.at(T.StyleSeparator)) classes = this.classList(node);
			const attributes = this.in(AFTER_ALIAS) && c.at(T.BlockStart) ? this.attributes(node) : void 0;
			this.endEntity(node, alias.name, attributes, classes, {
				name: a.markdown,
				alias: alias.markdown
			});
			return;
		}
		let classesA;
		if (c.at(T.StyleSeparator)) classesA = this.classList(node);
		this.c.tested(classesA ? AFTER_CLASSES : AFTER_ENTITY);
		if (CARDINALITY.includes(c.kind)) return this.relationship(node, classesA, a.markdown);
		const attributes = c.at(T.BlockStart) ? this.attributes(node) : void 0;
		this.endEntity(node, "", attributes, classesA, { name: a.markdown });
	}
	/** The current token is the last of `node`. */
	reach(node) {
		node.range.end = Math.max(node.range.end, this.c.tokens.end[this.c.pos - 1] ?? 0);
	}
	endEntity(node, alias, attributes, classes, marks) {
		const { db } = this;
		db.addEntity(node.name, nodeId(node.name), node.nameRange, alias, marks);
		if (attributes) db.addAttributes(node.name, attributes);
		if (classes) db.setClass([node.name], classes);
		this.items?.push(node.name);
		this.st.statement("entity", node.range);
		this.body.push(node);
	}
	cardinality() {
		const k = this.c.kind;
		this.take(CARDINALITY);
		return CARDINALITIES[k];
	}
	relationship(a, classesA, aMarkdown) {
		const { c, db } = this;
		this.hint = RELATIONSHIP_HINT;
		const relStart = c.start;
		const cardA = this.cardinality();
		const identifying = c.kind === T.Identifying;
		this.take(REL_TYPE);
		const cardB = this.cardinality();
		const relRange = {
			start: relStart,
			end: c.tokens.end[c.pos - 1] ?? relStart
		};
		const bName = this.entityName();
		const b = this.mention(bName);
		let classesB;
		if (this.in(COLON_OR_CLASSES) && c.at(T.StyleSeparator)) classesB = this.classList(b);
		this.take([T.Colon]);
		const roleKind = c.kind;
		const role = this.take(ROLE, LABEL);
		const label = roleKind === T.UnicodeText ? role.name : role.name.replace(/"/g, "");
		const range = this.span(a.range.start, role.range);
		db.addEntity(a.name, nodeId(a.name), a.nameRange, "", { name: aMarkdown });
		db.addEntity(b.name, nodeId(b.name), b.nameRange, "", { name: bName.markdown });
		const id = this.st.ids.edge(a.name, b.name);
		const rel = {
			id,
			from: {
				name: a.name,
				subgraph: db.isSubgraph(a.name),
				cardinality: cardA
			},
			to: {
				name: b.name,
				subgraph: db.isSubgraph(b.name),
				cardinality: cardB
			},
			identifying,
			label
		};
		if (isMarkdownString(role.name)) rel.labelMarkdown = true;
		db.addRelationship(rel, range);
		if (classesA) db.setClass([a.name], classesA);
		if (classesB) db.setClass([b.name], classesB);
		this.items?.push(a.name, b.name);
		this.st.statement("relationship", range);
		const node = {
			id,
			type: "Relationship",
			range,
			from: a.name,
			to: b.name,
			relRange,
			label,
			labelRange: role.range,
			children: [a, b]
		};
		this.body.push(node);
	}
	/** Attribute names seen per entity, for the `#2` of a repeated name. */
	attributeCounts = /* @__PURE__ */ new Map();
	/** `{ … }`: the attributes in source order. */
	attributes(node) {
		const { c } = this;
		const open = this.take([T.BlockStart]);
		this.block = open.range;
		this.hint = ATTRIBUTE_HINT;
		const out = [];
		const nodes = [];
		let seen = this.attributeCounts.get(node.name);
		if (!seen) this.attributeCounts.set(node.name, seen = /* @__PURE__ */ new Map());
		while (!this.in([T.BlockStop])) {
			if (!this.in(ATTRIBUTE_START)) this.fail(ATTRIBUTE_START);
			const start = c.start;
			let type = this.take([T.AttributeWord]).name;
			if (this.char("?")) type += "?";
			const name = this.take([T.AttributeWord]);
			const keys = [];
			let last = name.range;
			this.c.tested(AFTER_NAME);
			if (c.at(T.AttributeKey)) {
				const k = this.take([T.AttributeKey]);
				keys.push(k.name);
				last = k.range;
				while (this.char(",")) {
					const more = this.take([T.AttributeKey]);
					keys.push(more.name);
					last = more.range;
				}
			}
			if (keys.length > 0 && c.at(T.AttributeKey)) this.fail([T.Char], KEY_COMMA);
			let comment = "";
			let commentMarkdown = false;
			if (c.at(T.AttributeComment)) {
				const cm = this.take([T.AttributeComment]);
				comment = cm.name.replace(/"/g, "");
				commentMarkdown = isMarkdownString(cm.name);
				last = cm.range;
			}
			const n = (seen.get(name.name) ?? 0) + 1;
			seen.set(name.name, n);
			const id = attributeId(node.name, name.name, n);
			const attribute = {
				id,
				type,
				name: name.name,
				keys,
				comment
			};
			if (commentMarkdown) attribute.commentMarkdown = true;
			out.push(attribute);
			nodes.push({
				id,
				type: "Attribute",
				range: {
					start,
					end: last.end
				},
				name: name.name,
				nameRange: name.range
			});
		}
		const close = this.take([T.BlockStop]);
		this.block = void 0;
		node.blockRange = {
			start: open.range.start,
			end: close.range.end
		};
		node.range.end = close.range.end;
		if (nodes.length > 0) node.children = nodes;
		return out;
	}
	/** A style: its parts joined (blanks between them are dropped, as in v12). */
	style() {
		let s = this.take(STYLE_PART, STYLE_NAMES).name;
		while (this.in(STYLE_PART)) s += this.take(STYLE_PART).name;
		return s;
	}
	styleStatement(k) {
		const { c } = this;
		this.hint = HINTS[k];
		const start = c.start;
		this.take([k]);
		const ids = this.idList();
		const styles = [this.style()];
		while (c.at(T.Comma)) {
			c.next();
			styles.push(this.style());
		}
		const lastEnd = c.tokens.end[c.pos - 1] ?? start;
		this.take(SEPARATOR);
		const names = ids.map((n) => n.name);
		const range = {
			start,
			end: lastEnd
		};
		if (k === T.Style) {
			this.db.addCssStyles(names, styles);
			for (const n of ids) this.st.symbol(n.name, "entity", n.range, "ref");
			this.items?.push(this.word(start));
			this.simple("Style", "style", range, names);
		} else {
			this.db.addClass(names, styles);
			for (const n of ids) this.st.symbol(n.name, "class", n.range, "def");
			this.items?.push(this.word(start));
			this.simple("ClassDef", "classDef", range, names);
		}
	}
	/** The keyword at `start` as written (v12's `$$ = $STYLE`). */
	word(start) {
		let e = start;
		while (e < this.src.length && /[A-Za-z]/.test(this.src[e] ?? "")) e++;
		return this.src.slice(start, e);
	}
	classStatement() {
		const { c } = this;
		this.hint = HINTS[T.Class];
		const start = c.start;
		this.take([T.Class]);
		const ids = this.idList();
		const classes = this.idList();
		const range = {
			start,
			end: classes[classes.length - 1]?.range.end ?? start
		};
		const names = ids.map((n) => n.name);
		this.db.setClass(names, classes.map((n) => n.name));
		for (const n of ids) this.st.symbol(n.name, "entity", n.range, "ref");
		for (const n of classes) this.st.symbol(n.name, "class", n.range, "ref");
		this.items?.push(this.word(start));
		this.simple("Class", "class", range, [...names, ...classes.map((n) => n.name)]);
	}
	openSubgraph() {
		const { c, st } = this;
		const start = c.start;
		const keyword = this.take([T.Subgraph]);
		const node = {
			id: "",
			type: "Subgraph",
			name: "",
			nameRange: keyword.range,
			range: {
				start,
				end: start
			},
			children: []
		};
		const frame = {
			node,
			name: void 0,
			title: "",
			items: [],
			span: st.beginStatement("subgraph", start),
			outer: this.body,
			outerItems: this.items
		};
		this.frames.push(frame);
		this.body = node.children;
		this.items = frame.items;
		if (this.frames.length > this.maxDepth) st.diagnostics.error(LIMIT_CODES.maxDepth, `Subgraphs are nested ${this.frames.length} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`, keyword.range);
		try {
			this.hint = HINTS[T.Subgraph];
			const id = this.entityName();
			node.name = id.name.trim();
			node.nameRange = id.range;
			let title = id.name;
			let titleMarkdown = id.markdown === true;
			if (c.at(T.Sqs)) {
				c.next();
				const parts = [this.entityName()];
				while (this.in(ENTITY_NAME)) parts.push(this.entityName());
				this.take([T.Sqe]);
				title = parts.map((p) => p.name).join(" ");
				titleMarkdown = parts.length === 1 && parts[0].markdown === true;
				node.title = title;
			}
			this.take(SEPARATOR);
			frame.name = node.name;
			frame.title = title;
			frame.titleMarkdown = titleMarkdown;
			st.symbol(node.name, "subgraph", id.range, "def");
		} finally {
			node.id = frame.name !== void 0 ? st.ids.subgraph(frame.name) : st.ids.statement("subgraph");
		}
	}
	closeSubgraph() {
		const f = this.frames.pop();
		const end = this.range().end;
		this.st.endStatement(f.span, end);
		f.node.range.end = end;
		this.body = f.outer;
		this.items = f.outerItems;
		this.body.push(f.node);
		if (f.name === void 0) return;
		this.db.addSubgraph(f.node.id, f.name, f.title, f.items, f.titleMarkdown);
		this.items?.push(f.name);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/parser/detect.js
/**
* ER detection, as v12's `erDetector` saw the text (`/^\s*erDiagram/`, case-sensitive): after
* the front matter, with directives and `%%` comments removed.
*/
function detectEr(src, pre = preprocess(src)) {
	return src.startsWith("erDiagram", diagramStart(src, pre));
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/render/edges.js
const RADIUS = 5;
const { half: HALF, bar: BAR, bar2: BAR_2, barMany: BAR_MANY, toe: TOE } = PX_END;
const { circleR: CIRCLE_R, circleOne: CIRCLE_ONE } = PX_END;
const END_GAP = 4;
const near = (a, b) => Math.abs(a.x - b.x) < .01 && Math.abs(a.y - b.y) < .01;
/** Unit vector from a to b, or (0, 0) when they meet. */
function unit(a, b) {
	const dx = b.x - a.x;
	const dy = b.y - a.y;
	const len = Math.hypot(dx, dy);
	return len < 1e-9 ? {
		x: 0,
		y: 0
	} : {
		x: dx / len,
		y: dy / len
	};
}
/** The route without repeated points and without points part of the way along a straight run. */
function corners(route) {
	const out = [];
	for (const p of route) {
		if (out.length > 0 && near(out[out.length - 1], p)) continue;
		if (out.length >= 2) {
			const a = out[out.length - 2];
			const b = out[out.length - 1];
			const u = unit(a, b);
			const v = unit(b, p);
			if (Math.abs(u.x * v.y - u.y * v.x) < 1e-6 && u.x * v.x + u.y * v.y > 0) out.pop();
		}
		out.push(p);
	}
	return out;
}
/** Path data along a route: straight legs, each corner rounded by up to {@link RADIUS}. */
function routePath(w, route) {
	const pts = corners(route);
	const b = w.path().moveTo(pts[0].x, pts[0].y);
	for (let i = 1; i < pts.length - 1; i++) {
		const prev = pts[i - 1];
		const p = pts[i];
		const next = pts[i + 1];
		const before = Math.hypot(p.x - prev.x, p.y - prev.y);
		const after = Math.hypot(next.x - p.x, next.y - p.y);
		const r = Math.min(RADIUS, before / 2, after / 2);
		const u = unit(prev, p);
		const v = unit(p, next);
		b.lineTo(p.x - u.x * r, p.y - u.y * r).quadTo(p.x, p.y, p.x + v.x * r, p.y + v.y * r);
	}
	const last = pts[pts.length - 1];
	return b.lineTo(last.x, last.y).done();
}
/**
* Each end with the scale it fits at: the ends that leave one side of one box (same box key,
* same direction) are drawn narrower when a neighbour is closer than a full span plus
* {@link END_GAP}, so no two overlap. The layout spaces them further apart than that when the
* side has room (`erMetrics`, #124).
*/
function fitEnds(ends) {
	const side = (e) => `${e.box}|${Math.round(e.end.dx)},${Math.round(e.end.dy)}`;
	const groups = /* @__PURE__ */ new Map();
	for (const e of ends) {
		const key = side(e);
		let g = groups.get(key);
		if (!g) groups.set(key, g = []);
		g.push(e);
	}
	return ends.map((e) => {
		let nearest = 1e400;
		for (const o of groups.get(side(e))) {
			if (o === e) continue;
			const d = Math.abs((o.end.x - e.end.x) * -e.end.dy + (o.end.y - e.end.y) * e.end.dx);
			if (d > .01) nearest = Math.min(nearest, d);
		}
		const fit = nearest / (2 * HALF + END_GAP);
		return fit >= 1 ? e.end : {
			...e.end,
			scale: fit
		};
	});
}
/** The end of a route at its first point (`start`) or its last, pointing back along it. */
function lineEnd(route, start) {
	const pts = corners(route);
	if (pts.length < 2) return void 0;
	const at = start ? pts[0] : pts[pts.length - 1];
	const u = unit(at, start ? pts[1] : pts[pts.length - 2]);
	return {
		x: at.x,
		y: at.y,
		dx: u.x,
		dy: u.y
	};
}
const CLASS = {
	onlyOne: "marker onlyOne",
	zeroOrOne: "marker zeroOrOne",
	oneOrMore: "marker oneOrMore",
	zeroOrMore: "marker zeroOrMore",
	mdParent: "marker mdParent"
};
/**
* Draws the end for `card` where the line meets the outline at `end`. `mdParent` draws
* nothing: v12 has no marker for it.
*/
function drawEnd(w, card, end, paint) {
	if (card === "mdParent") return;
	const { x, y, dx, dy } = end;
	const k = end.scale ?? 1;
	const px = (d, s) => x + dx * d - dy * s * k;
	const py = (d, s) => y + dy * d + dx * s * k;
	const b = w.path();
	const bar = (d) => void b.moveTo(px(d, -HALF), py(d, -HALF)).lineTo(px(d, HALF), py(d, HALF));
	const foot = () => {
		for (const s of [-HALF, HALF]) b.moveTo(px(0, s), py(0, s)).quadTo(px(TOE / 2, s), py(TOE / 2, s), px(TOE, 0), py(TOE, 0));
	};
	let circle;
	if (card === "onlyOne") {
		bar(BAR);
		bar(BAR_2);
	} else if (card === "zeroOrOne") {
		bar(BAR);
		circle = CIRCLE_ONE;
	} else if (card === "oneOrMore") {
		foot();
		bar(BAR_MANY);
	} else {
		foot();
		circle = paint.manyCircle;
	}
	w.open("g", { class: CLASS[card] });
	w.leaf("path", {
		d: b.done(),
		fill: "none",
		...paint.line
	});
	if (circle !== void 0) w.leaf("circle", {
		cx: px(circle, 0),
		cy: py(circle, 0),
		r: CIRCLE_R * k,
		fill: paint.circleFill,
		...paint.line
	});
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/render/render.js
const DASH = "8,8";
const CELL_CLASSES = [
	"attribute-type",
	"attribute-name",
	"attribute-keys",
	"attribute-comment"
];
/**
* The row fills and inks, looked up only when some entity draws such a row. A row with a fill of
* its own (the classic rows, D117) takes its own ink; one showing the entity fill keeps `text`.
*/
function rowPaints(theme, er) {
	const rows = er.entities.some((e) => e.rows.length > 0);
	const evens = er.entities.some((e) => e.rows.length > 1);
	const ownFill = (row) => theme.value(row) !== theme.value("mainBkg");
	return {
		rowOdd: rows ? theme.color("rowOdd") : void 0,
		rowEven: evens ? theme.color("rowEven") : void 0,
		rowOddText: rows && ownFill("rowOdd") ? theme.color("erRowOddTextColor") : void 0,
		rowEvenText: evens && ownFill("rowEven") ? theme.color("erRowEvenTextColor") : void 0
	};
}
/**
* Every theme variable the body uses, looked up before the root is written, so the root
* `style` declares exactly the aliases used (theme.rootStyle()).
*/
function paints(theme, er) {
	const table = {
		fill: theme.color("mainBkg"),
		stroke: theme.outline("nodeBorder"),
		strokeWidth: theme.length("strokeWidth"),
		text: theme.color("nodeTextColor"),
		...rowPaints(theme, er),
		shadow: theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow")
	};
	const line = er.edges.length > 0 ? {
		stroke: theme.color("lineColor"),
		strokeWidth: theme.length("strokeWidth")
	} : void 0;
	const zero = er.edges.some((e) => e.relationship.from.cardinality.startsWith("zero") || e.relationship.to.cardinality.startsWith("zero"));
	const ends = line && {
		line: {
			stroke: line.stroke,
			"stroke-width": line.strokeWidth
		},
		circleFill: zero ? theme.color("erMarkerFill") : void 0,
		manyCircle: zero ? theme.number("erZeroOrMoreCircleOffset") : 0
	};
	const cluster = er.groups.length > 0 ? {
		fill: theme.color("clusterBkg"),
		stroke: theme.outline("clusterBorder"),
		strokeWidth: theme.length("clusterStrokeWidth"),
		text: theme.color("titleColor")
	} : void 0;
	const labelPaint = er.edges.some((e) => e.label.width > 0) ? {
		fill: theme.color("erEdgeLabelBackground"),
		text: theme.color("erEdgeLabelColor")
	} : void 0;
	return {
		font: theme.font(),
		fontSize: theme.length("fontSize"),
		table,
		line,
		ends,
		cluster,
		edgeLabel: labelPaint,
		slotOf: paletteSlots(theme)
	};
}
/** The ends of every route, each drawn as wide as its neighbours on that side leave room for. */
function edgeEnds(er, layout) {
	const all = [];
	for (const e of er.edges) {
		const points = layout.edges.get(e.id)?.points;
		if (!points || points.length < 2) continue;
		const start = lineEnd(points, true);
		const end = lineEnd(points, false);
		if (start) all.push({
			box: e.source,
			end: start,
			edge: e.id,
			start: true
		});
		if (end) all.push({
			box: e.target,
			end,
			edge: e.id,
			start: false
		});
	}
	const fitted = fitEnds(all);
	const out = /* @__PURE__ */ new Map();
	all.forEach((a, i) => {
		let pair = out.get(a.edge);
		if (!pair) out.set(a.edge, pair = [void 0, void 0]);
		pair[a.start ? 0 : 1] = fitted[i];
	});
	return out;
}
/** Writes the whole `<svg>` document for a laid-out ER diagram. */
function renderEr(model, layout, ctx, w) {
	const er = layout.er ?? prepareEr(model, ctx);
	const scene = {
		w,
		layout,
		er,
		ctx,
		paint: paints(ctx.theme, er),
		padX: er.pad.x,
		ends: edgeEnds(er, layout)
	};
	const title = placeTitle(model.title, layout.width, ctx.config.er?.titleTopMargin ?? 25, ctx, ctx.theme.number("fontSize"));
	const ink = title && ctx.theme.color("textColor");
	openRoot(scene, model, titledViewBox(layout, title, 8));
	const order = new Map(model.relationships.map((r, i) => [r, i]));
	if (scene.paint.cluster) drawClusters(scene);
	w.open("g", {
		class: "edgePaths",
		fill: "none"
	});
	for (const e of er.edges) drawEdge(scene, e, order.get(e.relationship) ?? 0);
	w.close();
	w.open("g", { class: "edgeLabels" });
	if (scene.paint.edgeLabel) for (const e of er.edges) drawEdgeLabel(scene, e, order.get(e.relationship) ?? 0);
	w.close();
	w.open("g", {
		class: "nodes",
		fill: scene.paint.table.text
	});
	for (const view of er.entities) drawEntity(scene, view);
	w.close();
	if (title && ink) w.label(title.label, title.x, title.y, {
		class: "erDiagramTitleText",
		fill: ink
	});
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1). */
function openRoot({ w, ctx, paint }, model, viewBox) {
	openSvgRoot(w, ctx, {
		name: "er erDiagram",
		viewBox,
		maxWidth: ctx.config.er?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": paint.font,
			"font-size": paint.fontSize
		}
	});
}
function drawClusters({ w, layout, er, ctx, paint }) {
	const cluster = paint.cluster;
	w.open("g", { class: "clusters" });
	for (const g of er.groups) drawCluster(w, g, layout.groups.get(g.id), ctx, paint, cluster);
	w.close();
}
function drawCluster(w, g, box, ctx, paint, cluster) {
	if (!box) return;
	const sg = g.subgraph;
	const fill = g.style.shape.fill;
	w.open("g", {
		class: "cluster" + cls(sg.classes),
		"data-id": sg.name,
		"data-ast": sg.id
	});
	w.outline("group", "rect", {
		x: box.x - box.width / 2,
		y: box.y - box.height / 2,
		width: box.width,
		height: box.height,
		fill: cluster.fill,
		stroke: cluster.stroke,
		"stroke-width": cluster.strokeWidth,
		filter: paint.table.shadow,
		...g.style.shape
	});
	w.label(g.label, box.title.x, box.title.y, {
		class: "cluster-label",
		fill: fill && ctx.theme.ink(fill) || cluster.text,
		...g.style.text
	});
	w.close();
}
/**
* The edge's `data-id`: v12's `getEdgeId` shape (prefix `id`, the relationship's index `i`)
* over the entity names, not v12's entity ids. `CUSTOMER ||--o{ ORDER` is `id_CUSTOMER_ORDER_0`
* here and was `id_entity-CUSTOMER-0_entity-ORDER-1_0` in v12 (MIGRATION "ER SVG structure").
*/
const edgeDataId = (e, i) => `id_${e.relationship.from.name}_${e.relationship.to.name}_${i}`;
function drawEdge({ w, layout, paint, ends }, e, i) {
	const r = e.relationship;
	const route = layout.edges.get(e.id);
	w.open("g", {
		class: "edge relationshipLine edge-thickness-normal edge-pattern-" + (r.identifying ? "solid" : "dashed"),
		"data-id": edgeDataId(e, i),
		"data-ast": e.id
	});
	if (route && route.points.length > 1 && paint.line && paint.ends) {
		w.outline("edge", "path", {
			d: route.curve ? routePath$1(w, route.points, route.curve, 0, 0, route.radius).d : routePath(w, route.points),
			stroke: paint.line.stroke,
			"stroke-width": paint.line.strokeWidth,
			"stroke-dasharray": r.identifying ? void 0 : DASH
		});
		const [start, end] = ends.get(e.id) ?? [];
		if (start) drawEnd(w, r.from.cardinality, start, paint.ends);
		if (end) drawEnd(w, r.to.cardinality, end, paint.ends);
	}
	w.close();
}
/** A relationship's label as a tag, bordered in the relationship line's colour (D626, D627). */
function drawEdgeLabel({ w, layout, ctx, paint }, e, i) {
	const at = layout.edges.get(e.id)?.label;
	if (!at || e.label.width === 0 || !paint.line) return;
	const { fill, text } = paint.edgeLabel;
	edgeLabel(w, e.label, at, edgeDataId(e, i), {
		fill,
		stroke: paint.line.stroke,
		text: { fill: text },
		patch: (ctx.units ?? pxProfile).builder.labelPatch
	});
}
function drawEntity(scene, view) {
	const { w, layout, ctx, paint } = scene;
	const box = layout.nodes.get(view.id);
	if (!box) return;
	const slot = paint.slotOf(view.order);
	const t = paint.table;
	const shape = view.style.shape;
	w.open("g", {
		class: "node" + cls(view.classes),
		"data-id": view.entity.name,
		"data-ast": view.id,
		"data-color-id": slot?.id,
		transform: translate(box.x, box.y)
	});
	const frame = grownBox(view, box);
	const left = -frame.width / 2;
	const top = -frame.height / 2;
	const outline = {
		fill: slot?.fill ?? t.fill,
		stroke: slot?.stroke ?? t.stroke,
		"stroke-width": t.strokeWidth,
		...shape
	};
	w.outline("node", "rect", {
		class: "outer-path",
		x: left,
		y: top,
		width: frame.width,
		height: frame.height,
		filter: t.shadow,
		...outline
	});
	const text = {
		fill: shape.fill ? ctx.theme.ink(shape.fill) : void 0,
		...view.style.text
	};
	if (view.rows.length === 0) {
		w.label(view.label, 0, 0, {
			class: "name",
			...text
		});
		w.close();
		return;
	}
	drawRows(scene, view, slot, {
		left,
		top,
		width: frame.width
	}, text);
	drawDividers(w, view, outline, {
		left,
		top,
		width: frame.width,
		height: frame.height
	});
	const h = view.header;
	w.label(view.label, 0, top + h.at + h.size / 2, {
		class: "name",
		...text
	});
	w.close();
}
/**
* One attribute row's class, fill and ink. v12 counts the name row as row 0, so the first
* attribute row is odd. An author's or palette fill (`own`) fills the row and keeps the entity's
* ink; otherwise the row takes the theme's fill and its cells inherit the row's ink.
*/
function rowPaint(t, own, i) {
	const even = (i + 1) % 2 === 0;
	const rowClass = even ? "row-rect-even" : "row-rect-odd";
	if (own) return {
		rowClass,
		fill: own,
		ink: void 0
	};
	return even ? {
		rowClass,
		fill: t.rowEven,
		ink: t.rowEvenText
	} : {
		rowClass,
		fill: t.rowOdd,
		ink: t.rowOddText
	};
}
function drawRows({ w, paint, padX }, view, slot, { left, top, width }, text) {
	const own = view.style.shape.fill ?? slot?.fill;
	for (let i = 0; i < view.rows.length; i++) {
		const row = view.rows[i];
		const { rowClass, fill, ink } = rowPaint(paint.table, own, i);
		w.open("g", {
			class: rowClass,
			"data-id": row.attribute.name,
			"data-ast": row.attribute.id,
			fill: ink
		});
		w.outline("part", "rect", {
			x: left,
			y: top + row.band.at,
			width,
			height: row.band.size,
			fill,
			stroke: "none"
		});
		drawCells(w, view, row, {
			left,
			padX,
			cy: top + row.band.at + row.band.size / 2
		}, text);
		w.close();
	}
}
/** A row's cells, each left-aligned in its column (v12 erBox); empty columns are skipped. */
function drawCells(w, view, row, { left, padX, cy }, text) {
	for (let c = 0; c < 4; c++) {
		const col = view.columns[c];
		const cell = row.cells[c];
		if (col.size === 0 || cell.width === 0) continue;
		w.label(cell, left + col.at + padX + cell.width / 2, cy, {
			class: CELL_CLASSES[c],
			...text
		});
	}
}
/** The outline, the rule under the name, the rules between rows and between columns in use. */
function drawDividers(w, view, outline, { left, top, width, height }) {
	const right = left + width;
	const bottom = top + height;
	const under = top + view.header.at + view.header.size;
	const b = w.path().moveTo(left, top).lineTo(right, top).lineTo(right, bottom).lineTo(left, bottom).close().moveTo(left, under).lineTo(right, under);
	for (let i = 1; i < view.rows.length; i++) {
		const y = top + view.rows[i].band.at;
		b.moveTo(left, y).lineTo(right, y);
	}
	for (let c = 1; c < view.columns.length; c++) {
		const col = view.columns[c];
		if (col.size === 0) continue;
		b.moveTo(left + col.at, under).lineTo(left + col.at, bottom);
	}
	w.outline("divider", "path", {
		class: "divider",
		d: b.done(),
		fill: "none",
		stroke: outline.stroke,
		"stroke-width": outline["stroke-width"],
		"stroke-dasharray": outline["stroke-dasharray"],
		"stroke-opacity": outline["stroke-opacity"],
		opacity: outline.opacity
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178): entity names and
* aliases, attribute cells, relationship labels and subgraph titles, as measured.
*/
function erLabels(model) {
	return [
		...model.entities.flatMap((e) => [e.alias || e.name, ...e.attributes.flatMap((a) => [
			typeLabel(a.type),
			a.name,
			a.keys.join(","),
			a.comment
		])]),
		...model.relationships.map((r) => r.label),
		...model.subgraphs.map((s) => s.title)
	];
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/theme/generated/variables.js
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
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/theme/table.js
/**
* ER's theme table (`DiagramPlugin.theme`, D331, spec #414 T3): its row, label and marker
* colours and its crow's-foot geometry by family.
*/
const theme = {
	vars: /* @__PURE__ */ table("rowOdd ro color - rowEven re color - erEdgeLabelBackground eel color - erEdgeLabelColor eec color - erMarkerFill emf color - erRowOddTextColor eot color - erRowEvenTextColor eet color - erZeroOrMoreCircleOffset ezc length -"),
	rules: { light: {
		rowOdd: "inline(rowBkg)",
		rowEven: "inline(rowAltBkg)",
		erEdgeLabelBackground: "inline(linkLabelBkg)",
		erEdgeLabelColor: "contrast(erEdgeLabelBackground, textColor, contrast(erEdgeLabelBackground, #000000, #ffffff))",
		erMarkerFill: "#ffffff",
		erRowOddTextColor: "contrast(rowOdd, contrast(rowOdd, ifSet(nodeTextColor, textColor), textColor), background)",
		erRowEvenTextColor: "contrast(rowEven, contrast(rowEven, ifSet(nodeTextColor, textColor), textColor), background)"
	} },
	families: {
		classic: { tokens: { erZeroOrMoreCircleOffset: 30 } },
		redux: {
			rules: {
				rowOdd: "mainBkg",
				rowEven: "mainBkg",
				erMarkerFill: "mainBkg"
			},
			tokens: { erZeroOrMoreCircleOffset: 28 }
		},
		indigo: { fallback: "redux" },
		neo: { fallback: "redux" }
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/plugin.js
/** The pipeline's limits, or the ones the integrator config implies. */
const limits = (ctx) => ctx.limits ?? resolveLimits(ctx.config);
/**
* The ER diagram plugin (DESIGN §12.1). `parse` takes the whole source (front matter
* included); every range is into the source. `layout` measures and lays out (DESIGN §6.1);
* `render` writes the whole `<svg>` document into the writer. `configDefaults` are the `er`
* section's generated defaults (v12's: nodeSpacing 140, rankSpacing 80, …).
*/
const er = {
	id: "er",
	formats: ["svg", "ascii"],
	layoutKind: "graph",
	configDefaults: erConfigDefaults,
	detector: (text) => detectEr(text),
	parse: (text, ctx) => {
		const caps = limits(ctx);
		return parseEr(text, {
			preprocessed: ctx.preprocessed,
			maxEdges: caps.maxEdges,
			maxNodes: caps.maxNodes,
			maxDepth: caps.maxDepth
		});
	},
	labels: erLabels,
	layout: (model, ctx) => layoutEr(model, ctx),
	render: (model, layout, ctx, w) => renderEr(model, layout, ctx, w),
	theme
};
export { er };
