import { d as resolveLimits, n as LIMIT_CODES, s as checkLimit, t as DEFAULT_LIMITS } from "./limits-ae4e8715.js";
import { i as stateConfigDefaults, n as layoutState, r as stateMetrics, t as completeLayout } from "./layout-036e82a8.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { n as TokenWriter, t as Kind } from "./tokens-6abe55eb.js";
import { a as localOffset, c as ParseState, l as Probe, s as sourceView, t as SourceOffsets } from "./source-view-4c83cce3.js";
import { n as skipTo } from "./view-72e02ac1.js";
import { a as eofNote, d as nodeId, o as eofRelated, r as STOP } from "./support-37177b07.js";
import { n as isCollapsedView } from "./fold-8e6e790b.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { n as TokenParser, s as quoteFound } from "./document-2487827c.js";
import { t as ampEntities } from "./support-4e1e1558.js";
import { n as openerBrace, t as closingLine } from "./embed-block-be63e7d7.js";
import { a as isLineEnd, n as codePointEnd } from "./chars-7c544850.js";
import { a as isWord, i as isSpace, n as isDigit, t as isBlank } from "./word-space-9a1d88ed.js";
import { c as scanWhile } from "./diagnostics-03673152.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
import { i as markerTrim, n as marker, t as arrowheads } from "./arrowheads-e91af84d.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { n as edgeLabel } from "./graph-22b6df3f.js";
import { o as routePath } from "./route-d0ce65aa.js";
import { d as checkUrl, u as checkLinkTarget } from "./markdown-warning-040546e1.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { a as cls, c as paletteSlots, d as textElement, l as placeTitle, p as titledViewBox, s as openSvgRoot } from "./document-186fb429.js";
import { a as drawFolded, t as drawFramed } from "./framed-db4ef567.js";
import { p as drawPoly } from "./kit-c3af29a6.js";
const T = {
	/** `stateDiagram` / `stateDiagram-v2` with the blanks after it. */
	Sd: 16,
	/** The end of the text in the initial state (jison's `<<EOF>>` rule returns `NL`). */
	EndOfInput: 17,
	Click: 18,
	Href: 19,
	String: 20,
	Default: 21,
	DirectionTB: 22,
	DirectionBT: 23,
	DirectionRL: 24,
	DirectionLR: 25,
	Scale: 26,
	Width: 27,
	/** `width` after `scale N` (no terminal). */
	ScaleWidth: 28,
	AccTitle: 29,
	AccTitleValue: 30,
	AccDescr: 31,
	AccDescrValue: 32,
	/** `accDescr {` (no terminal). */
	AccDescrOpen: 33,
	AccDescrMultilineValue: 34,
	/** The `}` closing a multi-line `accDescr` (no terminal). */
	AccDescrClose: 35,
	ClassDef: 36,
	DefaultClassDefId: 37,
	ClassDefId: 38,
	ClassDefStyleOpts: 39,
	Class: 40,
	ClassEntityIds: 41,
	StyleClass: 42,
	Style: 43,
	StyleIds: 44,
	StyleDefStyleOpts: 45,
	/** The `state` keyword (no terminal). */
	State: 46,
	Fork: 47,
	Join: 48,
	Choice: 49,
	/** `<<fork>>`, `[[join]]`, … after a fork, join or choice name (no terminal). */
	Marker: 50,
	/** A `"` around a state description or a floating note (no terminal). */
	Quote: 51,
	As: 52,
	Id: 53,
	StateDescr: 54,
	CompositeState: 55,
	/** `state a b {`: v12's lexer throws "State name must be a single word". */
	MultiWordState: 56,
	StructStart: 57,
	StructStop: 58,
	Note: 59,
	LeftOf: 60,
	RightOf: 61,
	NoteText: 62,
	/** `end note` closing a multi-line note (no terminal). */
	EndNote: 63,
	HideEmpty: 64,
	EdgeState: 65,
	Descr: 66,
	Arrow: 67,
	Concurrent: 68,
	StyleSeparator: 69,
	/** A character jison's catch-all `.` rule returns as `INVALID`. */
	Invalid: 70,
	/** `mermaid` opening an embedded diagram block (ADR-15): only on a line ending in `{`. */
	Embed: 71,
	/** A block's id, after `mermaid`. */
	EmbedId: 72,
	/** A block's `["Title"]`, brackets and quotes included. */
	EmbedTitle: 73,
	/** The `{` ending a block's opening line. */
	EmbedOpen: 74,
	/** A block's body, verbatim: from the line after the opener to its closing line. */
	EmbedBody: 75,
	/** The `}` that closes a block, first on its line. */
	EmbedEnd: 76,
	/** `@{ … }` after a block id, folding the block (#670): up to the first `}` on the line. */
	EmbedFold: 77
};
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/lexer.js
/**
* State lexer: a state machine mirroring the start conditions of v12's `stateDiagram.jison`
* (DESIGN §4.3, parser-method §1), checked token by token against it (#138). It lexes the text
* v12 lexed ({@link stateView}) and maps every token back to its source range; the source is
* never rewritten.
*
* jison's matching, reproduced: per start condition the first rule that matches wins (no
* longest match); every rule is case-insensitive; literals ending in a word character carry a
* trailing `\b`; at the end of the text one more match is tried (rules that match the empty
* string fire there once). Where v12's lexer threw, an `Error` token is written and lexing
* goes on (for recovery). Comments are trivia tokens; blanks are not tokens.
*
* Every scan is linear in the text it consumes (R-PARSE-7): searches that look ahead along a
* line (`.*direction…`, `.*<<fork>>`, `end note`) keep the next match found as a memo.
*/
const S = {
	INITIAL: 0,
	struct: 1,
	STATE: 2,
	STATE_STRING: 3,
	STATE_ID: 4,
	SCALE: 5,
	acc_title: 6,
	acc_descr: 7,
	acc_descr_multiline: 8,
	CLASSDEF: 9,
	CLASSDEFID: 10,
	CLASS: 11,
	CLASS_STYLE: 12,
	STYLE: 13,
	STYLEDEF_STYLES: 14,
	NOTE: 15,
	NOTE_ID: 16,
	NOTE_TEXT: 17,
	FLOATING_NOTE: 18,
	FLOATING_NOTE_ID: 19
};
/** Start condition names by number, for the probe's lexer mode (R-LANG-7). */
const S_NAMES = /* @__PURE__ */ Object.keys(S);
const RE_CLICK = /click\b/iy;
const RE_HREF = /href\b/iy;
const RE_DEFAULT = /default\b/iy;
const RE_SCALE = /scale\s+/iy;
const RE_WIDTH = /\s+width\b/iy;
const RE_ACC_TITLE = /accTitle\s*:\s*/iy;
const RE_ACC_DESCR = /accDescr\s*:\s*/iy;
const RE_ACC_DESCR_ML = /accDescr\s*\{\s*/iy;
const RE_CLASSDEF = /classDef\s+/iy;
const RE_CLASS = /class\s+/iy;
const RE_STYLE = /style\s+/iy;
const RE_STATE = /state\s+/iy;
const RE_NOTE = /note\s+/iy;
const RE_SD = /stateDiagram\s+/iy;
const RE_SD2 = /stateDiagram-v2\s+/iy;
const RE_HIDE = /hide empty description\b/iy;
const RE_FOLD = /@\{[^}\n]*\}?/y;
const RE_DEFAULT_ID = /default\s+/iy;
const RE_WORD_SPACE = /\w+\s+/y;
const RE_IDS_SPACE = /[\w,]+\s+/y;
const RE_AS = /\s*as\s+/iy;
const RE_FLOATING_AS = /\s*as\s*/iy;
const RE_LEFT_OF = /left of\b/iy;
const RE_RIGHT_OF = /right of\b/iy;
/** States whose one rule is `[^\n]*` (pop, return the value), with the value's kind. */
const LINE_VALUES = {
	[S.acc_title]: T.AccTitleValue,
	[S.acc_descr]: T.AccDescrValue,
	[S.CLASSDEFID]: T.ClassDefStyleOpts,
	[S.CLASS_STYLE]: T.StyleClass,
	[S.STYLEDEF_STYLES]: T.StyleDefStyleOpts
};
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
const MARKERS = [
	"<<fork>>",
	"<<join>>",
	"<<choice>>",
	"[[fork]]",
	"[[join]]",
	"[[choice]]"
];
const MARKER_KINDS = [
	T.Fork,
	T.Join,
	T.Choice,
	T.Fork,
	T.Join,
	T.Choice
];
const NO_VIEW = 0xffffffff;
const LOWER_M = 109;
/**
* Lex the state source `src` whose v12 text is `view`. With a `probe`, the start condition at
* the probe's offset is recorded as its mode.
*/
function lex(src, view, probe) {
	return new StateLexer(src, view).run(probe);
}
var StateLexer = class {
	src;
	view;
	t;
	/** `t` with ASCII letters lower-cased (same length), for case-insensitive searches. */
	lower;
	n;
	w = new TokenWriter(64);
	vs = [];
	ve = [];
	stack = [S.INITIAL];
	state = S.INITIAL;
	p = 0;
	removed = 0;
	lineEndAt = -1;
	directionAt = [
		-1,
		-1,
		-1,
		-1
	];
	markerAt = [
		-1,
		-1,
		-1,
		-1,
		-1,
		-1
	];
	noEndNoteFrom = -1;
	braceAt = -1;
	quoteAt = -1;
	percentAt = -1;
	constructor(src, view) {
		this.src = src;
		this.view = view;
		this.t = view.text;
		this.n = view.text.length;
		this.lower = view.text.replace(/[A-Z]+/g, (s) => s.toLowerCase());
	}
	run(probe) {
		if (probe === void 0) while (this.p < this.n) this.step();
		else this.probedSteps(probe);
		this.atEnd();
		this.flushRemoved(this.src.length + 1);
		return {
			tokens: this.w.finish(this.src),
			viewStart: Uint32Array.from(this.vs),
			viewEnd: Uint32Array.from(this.ve)
		};
	}
	/** The steps, telling `probe` the start condition each one reads its text in. */
	probedSteps(probe) {
		while (this.p < this.n) {
			const before = this.p;
			const mode = S_NAMES[this.state] ?? "";
			this.step();
			probe.lexed(this.sourceStart(before), this.sourceStart(this.p), mode);
		}
		probe.lexed(this.src.length, this.src.length, S_NAMES[this.state] ?? "");
	}
	sourceStart(a) {
		return this.view.at[a] ?? this.src.length;
	}
	sourceEnd(a, b) {
		if (b <= a) return this.sourceStart(a);
		const s = this.view.at[b - 1] ?? this.src.length;
		if (s >= this.src.length) return this.src.length;
		return s + (this.src.charCodeAt(s) === 13 && this.src.charCodeAt(s + 1) === 10 ? 2 : 1);
	}
	/** Write removed spans (comment lines, directives) that start before `at` as trivia. */
	flushRemoved(at) {
		const r = this.view.removed;
		while (this.removed < r.length && (r[this.removed]?.start ?? 0) < at) {
			const h = r[this.removed++];
			if (!h) break;
			this.w.push(h.kind === "comment" ? Kind.Comment : Kind.Directive, h.start, h.end);
			this.vs.push(NO_VIEW);
			this.ve.push(NO_VIEW);
		}
	}
	emit(kind, a, b) {
		const start = this.sourceStart(a);
		this.flushRemoved(start);
		this.w.push(kind, start, Math.max(start, this.sourceEnd(a, b)));
		this.vs.push(a);
		this.ve.push(b);
	}
	/** Write `[a, b)` trimmed of blanks (jison's `yytext.trim()`). */
	emitTrimmed(kind, a, b) {
		let x = a;
		let y = b;
		while (x < y && isSpace(this.code(x))) x++;
		while (y > x && isSpace(this.code(y - 1))) y--;
		this.emit(kind, x, y);
	}
	push(state) {
		this.stack.push(state);
		this.state = state;
	}
	pop() {
		if (this.stack.length > 1) this.stack.pop();
		this.state = this.stack[this.stack.length - 1] ?? S.INITIAL;
	}
	code(i) {
		return this.t.charCodeAt(i);
	}
	/** End of a sticky case-insensitive literal rule at `p`, or -1. */
	match(re) {
		re.lastIndex = this.p;
		return re.test(this.t) ? re.lastIndex : -1;
	}
	/**
	* The first offset at or after `from` (default `p`) that regex `.` does not match. The last
	* answer stays valid for any `from` up to it.
	*/
	lineEnd(from = this.p) {
		if (this.lineEndAt < from) {
			let i = from;
			while (i < this.n && !isLineEnd(this.code(i))) i++;
			this.lineEndAt = i;
		}
		return this.lineEndAt;
	}
	/** The next `\n` at or after `i` (the view always ends in one). */
	nextLf(i) {
		const k = this.t.indexOf("\n", i);
		return k < 0 ? this.n : k;
	}
	/** End of the entity `#name;` at `i`, or -1. v12 lexed it as one opaque placeholder. */
	entityEnd(i) {
		if (this.code(i) !== 35) return -1;
		let j = i + 1;
		while (isWord(this.code(j))) j++;
		return j > i + 1 && this.code(j) === 59 ? j + 1 : -1;
	}
	/**
	* After `i`, the end of one unit of `[^:\n;]` (an entity counts as one), or -1. The
	* `;` of an entity is not a stop: in v12's text it was a placeholder character.
	*/
	textUnit(i) {
		const c = this.code(i);
		if (i >= this.n || c === 58 || c === 10 || c === 59) return -1;
		const e = this.entityEnd(i);
		return e < 0 ? i + 1 : e;
	}
	/** `#…` and `%%(?!{)…` comments: the end of the comment at `p`, or -1. */
	comment() {
		const c = this.code(this.p);
		const isHash = c === 35 && this.entityEnd(this.p) < 0;
		const isPercent = c === 37 && this.code(this.p + 1) === 37 && this.code(this.p + 2) !== 123;
		return isHash || isPercent ? this.nextLf(this.p) : -1;
	}
	/** `<cond>((?!\n)\s)+`: the end of same-line blanks at `p`, or -1. */
	blanks() {
		let i = this.p;
		while (i < this.n && this.code(i) !== 10 && isSpace(this.code(i))) i++;
		return i > this.p ? i : -1;
	}
	/**
	* jison's `processId`: an id holding `%%` ends before it, and the rest is lexed again; an id
	* that starts with `%%` is dropped. Returns false when dropped.
	*/
	processId(kind, a, b) {
		if (this.percentAt !== -2 && this.percentAt < a) {
			const at = this.t.indexOf("%%", a);
			this.percentAt = at < 0 ? -2 : at;
		}
		const k = this.percentAt;
		if (k === a && b > a) {
			this.p = b;
			return false;
		}
		const end = k >= 0 && k < b ? k : b;
		this.emit(kind, a, end);
		this.p = end;
		return true;
	}
	/** `.*direction\s+XX[^\n]*` (XX in rule order): `[kind, end]` at `p`, or undefined. */
	direction() {
		const le = this.lineEnd();
		for (let d = 0; d < 4; d++) {
			let q = this.nextDirection(d, this.p);
			if (q < 0 || q >= le) continue;
			for (let r = this.nextDirection(d, q + 1); r >= 0 && r < le; r = this.nextDirection(d, r + 1)) q = r;
			let i = q + 9;
			while (isSpace(this.code(i))) i++;
			return [DIRECTION_KINDS[d] ?? T.DirectionTB, this.nextLf(i + 2)];
		}
	}
	/** The first `direction\s+XX` (XX = `DIRECTIONS[d]`) at or after `from`, or -1. */
	nextDirection(d, from) {
		const memo = this.directionAt[d] ?? -1;
		if (memo === -2 || memo >= from) return memo === -2 ? -1 : memo;
		const xx = DIRECTIONS$1[d] ?? "";
		for (let k = this.lower.indexOf("direction", from); k >= 0; k = this.lower.indexOf("direction", k + 1)) {
			let i = k + 9;
			if (!isSpace(this.code(i))) continue;
			while (isSpace(this.code(i))) i++;
			if (this.lower.startsWith(xx, i)) {
				this.directionAt[d] = k;
				return k;
			}
		}
		this.directionAt[d] = -2;
		return -1;
	}
	/** The first `MARKERS[m]` at or after `from`, or -1. */
	nextMarker(m, from) {
		const memo = this.markerAt[m] ?? -1;
		if (memo === -2 || memo >= from) return memo === -2 ? -1 : memo;
		const k = this.lower.indexOf(MARKERS[m] ?? "", from);
		this.markerAt[m] = k < 0 ? -2 : k;
		return k;
	}
	step() {
		switch (this.state) {
			case S.INITIAL: return this.initial();
			case S.struct: return this.struct();
			case S.STATE: return this.stateRules();
			default: return this.leaf();
		}
	}
	/** No rule matched: an error. In a value state, leave it; else skip one character. */
	error() {
		if (this.state !== S.INITIAL && this.state !== S.struct && this.state !== S.STATE) {
			this.emit(Kind.Error, this.p, this.p);
			this.pop();
			return;
		}
		const end = codePointEnd(this.t, this.p);
		this.emit(Kind.Error, this.p, end);
		this.p = end;
	}
	token(kind, end) {
		this.emit(kind, this.p, end);
		this.p = end;
	}
	/** Rules shared by INITIAL and struct, in their order: `classDef` … `state`. */
	statements() {
		let e;
		if ((e = this.match(RE_CLASSDEF)) >= 0) {
			this.token(T.ClassDef, e);
			this.push(S.CLASSDEF);
		} else if ((e = this.match(RE_CLASS)) >= 0) {
			this.token(T.Class, e);
			this.push(S.CLASS);
		} else if ((e = this.match(RE_STYLE)) >= 0) {
			this.token(T.Style, e);
			this.push(S.STYLE);
		} else return false;
		return true;
	}
	stateKeyword() {
		const e = this.match(RE_STATE);
		if (e < 0) return false;
		this.token(T.State, e);
		this.push(S.STATE);
		return true;
	}
	note() {
		const e = this.match(RE_NOTE);
		if (e < 0) return false;
		this.token(T.Note, e);
		this.push(S.NOTE);
		return true;
	}
	/** `[*]`, the id, the description, `-->`, (`--` in struct), `:::`, in that order. */
	edges(inStruct) {
		const p = this.p;
		const c = this.code(p);
		if (this.t.startsWith("[*]", p)) {
			this.token(T.EdgeState, p + 3);
			return true;
		}
		let i = p;
		while (i < this.n) {
			const x = this.code(i);
			if (x === 58 || x === 10 || x === 45 || x === 123 || isSpace(x)) break;
			if (this.t.startsWith("@{", i)) break;
			i++;
		}
		if (i > p) {
			this.processId(T.Id, p, i);
			return true;
		}
		const e = this.descr();
		if (e >= 0) {
			this.emitTrimmed(T.Descr, p, e);
			this.p = e;
			return true;
		}
		if (c === 45 && this.t.startsWith("-->", p)) this.token(T.Arrow, p + 3);
		else if (inStruct && c === 45 && this.code(p + 1) === 45) this.token(T.Concurrent, p + 2);
		else if (this.t.startsWith(":::", p)) this.token(T.StyleSeparator, p + 3);
		else if (this.t.startsWith("@{", p)) this.token(T.EmbedFold, this.match(RE_FOLD));
		else return false;
		return true;
	}
	/** `\s*:(?:[^:\n;]|:[^:\n;])+`: its end at `p`, or -1. */
	descr() {
		let i = this.p;
		while (isSpace(this.code(i))) i++;
		if (this.code(i) !== 58) return -1;
		i++;
		let units = 0;
		for (;;) {
			let e = this.textUnit(i);
			if (e < 0 && this.code(i) === 58) e = this.textUnit(i + 1);
			if (e < 0) break;
			i = e;
			units++;
		}
		return units > 0 ? i : -1;
	}
	/** INITIAL's first rules: `click`, `href`, a string, `default`, the `direction` lines. */
	initialHead() {
		const p = this.p;
		let e;
		if ((e = this.match(RE_CLICK)) >= 0) this.token(T.Click, e);
		else if ((e = this.match(RE_HREF)) >= 0) this.token(T.Href, e);
		else if ((e = this.string()) >= 0) this.token(T.String, e);
		else if ((e = this.match(RE_DEFAULT)) >= 0) this.token(T.Default, e);
		else {
			const dir = this.direction();
			if (!dir) return false;
			this.token(dir[0], dir[1]);
		}
		return this.p > p;
	}
	/** `"[^"]*"`: its end at `p`, or -1. */
	string() {
		const p = this.p;
		if (this.code(p) !== 34) return -1;
		if (this.quoteAt !== -2 && this.quoteAt <= p) {
			const k = this.t.indexOf("\"", p + 1);
			this.quoteAt = k < 0 ? -2 : k;
		}
		return this.quoteAt >= 0 ? this.quoteAt + 1 : -1;
	}
	initial() {
		const p = this.p;
		const c = this.code(p);
		let e;
		if (c === LOWER_M && this.embed()) return;
		if (this.initialHead()) return;
		if (c === 10) {
			let i = p;
			while (this.code(i) === 10) i++;
			return this.token(Kind.Newline, i);
		}
		if (isSpace(c)) {
			let i = p;
			while (isSpace(this.code(i))) i++;
			this.p = i;
			return;
		}
		if ((e = this.comment()) >= 0) return this.token(Kind.Comment, e);
		if ((e = this.match(RE_SCALE)) >= 0) {
			this.token(T.Scale, e);
			return this.push(S.SCALE);
		}
		if ((e = this.match(RE_ACC_TITLE)) >= 0) {
			this.token(T.AccTitle, e);
			return this.push(S.acc_title);
		}
		if ((e = this.match(RE_ACC_DESCR)) >= 0) {
			this.token(T.AccDescr, e);
			return this.push(S.acc_descr);
		}
		if ((e = this.match(RE_ACC_DESCR_ML)) >= 0) {
			this.token(T.AccDescrOpen, e);
			return this.push(S.acc_descr_multiline);
		}
		if (this.statements() || this.stateKeyword()) return;
		if (c === 123) {
			this.token(T.StructStart, p + 1);
			this.pop();
			return this.push(S.struct);
		}
		if (this.note()) return;
		if ((e = this.match(RE_SD)) >= 0 || (e = this.match(RE_SD2)) >= 0) return this.token(T.Sd, e);
		if ((e = this.match(RE_HIDE)) >= 0) return this.token(T.HideEmpty, e);
		if (this.edges(false)) return;
		this.token(T.Invalid, p + 1);
	}
	struct() {
		const p = this.p;
		const c = this.code(p);
		let e;
		if ((e = this.blanks()) >= 0) {
			this.p = e;
			return;
		}
		if ((e = this.comment()) >= 0) return this.token(Kind.Comment, e);
		if (c === LOWER_M && this.embed()) return;
		if (this.statements() || this.stateKeyword()) return;
		const dir = this.direction();
		if (dir) return this.token(dir[0], dir[1]);
		if (c === 125) {
			this.token(T.StructStop, p + 1);
			return this.pop();
		}
		if (c === 10) {
			this.p++;
			return;
		}
		if (this.note() || this.edges(true)) return;
		this.error();
	}
	/**
	* `mermaid <id>["Title"] {` opening a block: `mermaid` first on its line, a blank, and the
	* line ends in `{`. Anything else (`mermaid`, `mermaid --> B`, `mermaid sub["T"]`) is lexed
	* as before. The opener's parts, the body as one token and the closing `}` are written in
	* one step; the body is never lexed as state syntax.
	*/
	embed() {
		const p = this.p;
		let b = p - 1;
		while (b >= 0 && isBlank(this.code(b))) b--;
		if (b >= 0 && this.code(b) !== 10) return false;
		const le = this.nextLf(p);
		const last = openerBrace(this.t, p, le);
		if (last < 0) return false;
		this.emit(T.Embed, p, p + 7);
		this.embedHead(scanWhile(this.t, p + 7, isBlank), last);
		this.emit(T.EmbedOpen, last, last + 1);
		this.embedBody(le + 1);
		return true;
	}
	/** The opener between `mermaid` and its `{` at `last`: the id, then `["Title"]`. */
	embedHead(from, last) {
		let i = from;
		while (i < last && this.code(i) !== 91 && !isBlank(this.code(i))) i++;
		if (i > from) this.emit(T.EmbedId, from, i);
		if (this.code(i) === 91) {
			let k = i + 1;
			if (this.code(k) === 34) {
				k++;
				while (k < last && this.code(k) !== 34) k++;
				k++;
			}
			while (k < last && this.code(k) !== 93) k++;
			if (k < last) {
				this.emit(T.EmbedTitle, i, k + 1);
				i = k + 1;
			}
		}
		while (i < last && isBlank(this.code(i))) i++;
		if (i < last) this.emit(Kind.Error, i, last);
	}
	/**
	* The body from view offset `s` (the line after the opener) to the `}` that closes it,
	* found by line: a line ending in `{` opens a level, a line starting with `}` closes one;
	* braces in `"…"` strings never count, and `%%` comment lines are not in the view at all.
	* The body's range is the source's, comment lines included.
	*/
	embedBody(s) {
		const start = this.sourceEnd(s - 1, s);
		const line = closingLine(this.t, s, this.n, isSpace);
		if (line < 0) {
			this.emitBody(start, this.src.length, s, this.n);
			this.p = this.n;
			return;
		}
		const a = scanWhile(this.t, line, isBlank);
		this.emitBody(start, this.sourceStart(line), s, line);
		this.emit(T.EmbedEnd, a, a + 1);
		this.p = a + 1;
	}
	/** The body token, from source offsets; the comment lines inside it are part of it. */
	emitBody(start, end, a, b) {
		this.flushRemoved(start);
		this.w.push(T.EmbedBody, start, Math.max(start, end));
		this.vs.push(a);
		this.ve.push(b);
		const r = this.view.removed;
		while (this.removed < r.length && (r[this.removed]?.start ?? 0) < end) this.removed++;
	}
	stateRules() {
		const p = this.p;
		const c = this.code(p);
		let e;
		if ((e = this.blanks()) >= 0) {
			this.p = e;
			return;
		}
		if ((e = this.comment()) >= 0) return this.token(Kind.Comment, e);
		const le = this.lineEnd();
		for (let m = 0; m < MARKERS.length; m++) {
			let q = this.nextMarker(m, p);
			if (q < 0 || q >= le) continue;
			for (let r = this.nextMarker(m, q + 1); r >= 0 && r < le; r = this.nextMarker(m, r + 1)) q = r;
			const end = q + (MARKERS[m]?.length ?? 0);
			this.emitTrimmed(MARKER_KINDS[m] ?? T.Fork, p, q);
			this.emit(T.Marker, q, end);
			this.p = end;
			return this.pop();
		}
		if (c === 34) {
			this.token(T.Quote, p + 1);
			return this.push(S.STATE_STRING);
		}
		if ((e = this.match(RE_AS)) >= 0) {
			this.token(T.As, e);
			return this.push(S.STATE_ID);
		}
		if ((e = this.multiWord()) >= 0) return this.token(T.MultiWordState, e);
		let i = p;
		while (i < this.n && this.code(i) !== 123 && !isSpace(this.code(i))) i++;
		if (i > p) return this.token(T.CompositeState, i);
		if (c === 10) {
			this.p++;
			return this.pop();
		}
		if (c === 123) {
			this.token(T.StructStart, p + 1);
			this.pop();
			return this.push(S.struct);
		}
		this.error();
	}
	/**
	* `\w+\s+\w+.*?\{` (v12 throws "State name must be a single word"): the offset of the `{`,
	* which is left to open the struct, or -1.
	*/
	multiWord() {
		let i = this.p;
		while (isWord(this.code(i))) i++;
		if (i === this.p || !isSpace(this.code(i))) return -1;
		while (isSpace(this.code(i))) i++;
		if (!isWord(this.code(i))) return -1;
		if (this.braceAt !== -2 && this.braceAt <= i) {
			const k = this.t.indexOf("{", i + 1);
			this.braceAt = k < 0 ? -2 : k;
		}
		return this.braceAt >= 0 && this.braceAt < this.lineEnd(i) ? this.braceAt : -1;
	}
	/** The states that read one value, a keyword or a name. */
	leaf() {
		const line = LINE_VALUES[this.state];
		if (line !== void 0) {
			this.token(line, this.nextLf(this.p));
			return this.pop();
		}
		const p = this.p;
		const c = this.code(p);
		let e;
		switch (this.state) {
			case S.STATE_ID: {
				let i = p;
				while (i < this.n && this.code(i) !== 10 && this.code(i) !== 123) i++;
				if (this.processId(T.Id, p, i)) this.pop();
				return;
			}
			case S.STATE_STRING:
				if (c === 34) {
					this.token(T.Quote, p + 1);
					return this.pop();
				}
				return this.token(T.StateDescr, this.upTo("\""));
			case S.SCALE: return this.scale();
			case S.acc_descr_multiline:
				if (c === 125) {
					this.token(T.AccDescrClose, p + 1);
					return this.pop();
				}
				return this.token(T.AccDescrMultilineValue, this.upTo("}"));
			case S.CLASSDEF:
			case S.CLASS:
			case S.STYLE: return this.styleNames();
			case S.NOTE: return this.noteSide();
			case S.NOTE_ID: return this.noteId();
			case S.NOTE_TEXT: return this.noteText();
			case S.FLOATING_NOTE:
				if ((e = this.match(RE_FLOATING_AS)) >= 0) {
					this.token(T.As, e);
					this.pop();
					return this.push(S.FLOATING_NOTE_ID);
				}
				if (c === 34) return this.token(T.Quote, p + 1);
				return this.token(T.NoteText, this.upTo("\""));
			case S.FLOATING_NOTE_ID:
				if (this.processId(T.Id, p, this.nextLf(p))) this.pop();
				return;
			default: return this.error();
		}
	}
	/** SCALE: `\d+` (WIDTH), or `\s+width\b`, which leaves it. */
	scale() {
		if (isDigit(this.code(this.p))) {
			let i = this.p;
			while (isDigit(this.code(i))) i++;
			return this.token(T.Width, i);
		}
		const e = this.match(RE_WIDTH);
		if (e < 0) return this.error();
		this.token(T.ScaleWidth, e);
		this.pop();
	}
	/** The names after `classDef`, `class` and `style`; then the rest of the line. */
	styleNames() {
		let e;
		let next;
		if (this.state === S.CLASSDEF) {
			next = S.CLASSDEFID;
			if ((e = this.match(RE_DEFAULT_ID)) >= 0) this.token(T.DefaultClassDefId, e);
			else if ((e = this.match(RE_WORD_SPACE)) >= 0) this.token(T.ClassDefId, e);
			else return this.error();
		} else if (this.state === S.CLASS) {
			next = S.CLASS_STYLE;
			if ((e = this.classIds()) < 0) return this.error();
			this.token(T.ClassEntityIds, e);
		} else {
			next = S.STYLEDEF_STYLES;
			if ((e = this.match(RE_IDS_SPACE)) < 0) return this.error();
			this.token(T.StyleIds, e);
		}
		this.pop();
		this.push(next);
	}
	/** `[^x]*` from `p`: the next `x`, or the end. */
	upTo(x) {
		const k = this.t.indexOf(x, this.p);
		return k < 0 ? this.n : k;
	}
	/** `(\w+)+((,\s*\w+)*)`: its end at `p`, or -1. */
	classIds() {
		let i = this.p;
		while (isWord(this.code(i))) i++;
		if (i === this.p) return -1;
		for (;;) {
			if (this.code(i) !== 44) return i;
			let j = i + 1;
			while (isSpace(this.code(j))) j++;
			if (!isWord(this.code(j))) return i;
			while (isWord(this.code(j))) j++;
			i = j;
		}
	}
	noteSide() {
		let e;
		if ((e = this.match(RE_LEFT_OF)) >= 0) this.token(T.LeftOf, e);
		else if ((e = this.match(RE_RIGHT_OF)) >= 0) this.token(T.RightOf, e);
		else if (this.code(this.p) === 34) {
			this.token(T.Quote, this.p + 1);
			this.pop();
			return this.push(S.FLOATING_NOTE);
		} else return this.error();
		this.pop();
		this.push(S.NOTE_ID);
	}
	/** `\s*[^:\n\s\-]+`, then `processId`. */
	noteId() {
		const p = this.p;
		let i = p;
		while (isSpace(this.code(i))) i++;
		const s = i;
		while (i < this.n) {
			const x = this.code(i);
			if (x === 58 || x === 10 || x === 45 || isSpace(x)) break;
			i++;
		}
		if (i === s) return this.error();
		if (!this.processId(T.Id, p, i)) return;
		this.pop();
		this.push(S.NOTE_TEXT);
	}
	noteText() {
		const p = this.p;
		let i = p;
		while (isSpace(this.code(i))) i++;
		if (this.code(i) === 58) {
			let j = i + 1;
			for (let e = this.textUnit(j); e >= 0; e = this.textUnit(j)) j = e;
			if (j > i + 1) {
				this.emitTrimmed(T.NoteText, p + 2, j);
				this.p = j;
				return this.pop();
			}
		}
		const k = this.endNote();
		if (k < 0) return this.error();
		this.emitTrimmed(T.NoteText, p, k);
		this.emit(T.EndNote, k, k + 8);
		this.p = k + 8;
		this.pop();
	}
	/** The first `end note\b` at or after `p` with a `\n` in the blanks before it, or -1. */
	endNote() {
		const p = this.p;
		if (this.noEndNoteFrom >= 0 && this.noEndNoteFrom <= p) return -1;
		for (let k = this.lower.indexOf("end note", p); k >= 0; k = this.lower.indexOf("end note", k + 1)) {
			if (isWord(this.code(k + 8))) continue;
			let j = k;
			while (j > p && isSpace(this.code(j - 1))) {
				j--;
				if (this.code(j) === 10) return k;
			}
		}
		this.noEndNoteFrom = p;
		return -1;
	}
	/** The one match jison tries on the empty rest of the text. */
	atEnd() {
		const n = this.n;
		const line = LINE_VALUES[this.state];
		if (line !== void 0) return this.emit(line, n, n);
		switch (this.state) {
			case S.INITIAL: return this.emit(T.EndOfInput, n, n);
			case S.STATE_ID:
			case S.FLOATING_NOTE_ID: return this.emit(T.Id, n, n);
			case S.STATE_STRING: return this.emit(T.StateDescr, n, n);
			case S.acc_descr_multiline: return this.emit(T.AccDescrMultilineValue, n, n);
			case S.FLOATING_NOTE: return this.emit(T.NoteText, n, n);
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/view.js
/**
* The text v12's state lexer saw, built on the parser kit's v12 source view (D114,
* `sourceView` in `@mermaid-js/core/parser-kit`): the kit finds the comment lines,
* directives, dropped `;` and HTML-attribute quotes; this adds what only state's pipeline
* did, the `trimStart` after comments were removed and the appended `\n`, and reads CRLF as
* LF and the marked quotes as `'`. Every character keeps its source offset, so each token
* maps back to a source range; the source is never rewritten. Linear (R-PARSE-7).
*/
/** The state view of `src[from…]`; `directives` are the `%%{…}%%` ranges from preprocess. */
function stateView(src, from, directives) {
	const kit = sourceView(src, from, directives);
	const { text, mask } = kit;
	const offsets = kit.runs ? new SourceOffsets(kit.runs) : void 0;
	const start = localOffset(kit, from);
	const codes = new Uint16Array(text.length - start + 1);
	const at = new Uint32Array(text.length - start + 2);
	let n = 0;
	let lead = true;
	for (let i = start; i < text.length; i++) {
		let c = text.charCodeAt(i);
		if (lead && isSpace(c)) {
			if (c === 13 && text.charCodeAt(i + 1) === 10) i++;
			continue;
		}
		lead = false;
		const s = offsets ? offsets.source(i) : i;
		if (c === 13) {
			c = 10;
			if (text.charCodeAt(i + 1) === 10) i++;
		} else if (((mask?.[s] ?? 0) & 1) !== 0) c = 39;
		codes[n] = c;
		at[n++] = s;
	}
	codes[n] = 10;
	at[n] = at[n + 1] = src.length;
	let out = "";
	for (let i = 0; i <= n; i += 4096) out += String.fromCharCode(...codes.subarray(i, Math.min(i + 4096, n + 1)));
	const removed = [];
	const drops = /* @__PURE__ */ new Set();
	for (const h of kit.holes) if (h.kind === "drop") drops.add(h.start);
	else removed.push(h);
	return {
		text: out,
		at: at.subarray(0, n + 2),
		removed,
		drops
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/fold.js
/** Whether `data` (`@{ … }` as written) is exactly `view: collapsed`; reports it when not. */
function foldData(data, range, error) {
	if (!data.endsWith("}")) {
		error("UNCLOSED", "Unclosed `@{`: add `}` at the end of the line to close it.", range);
		return false;
	}
	const ok = isCollapsedView(data);
	if (!ok) error("STATE_DATA", "`@{ … }` in a state diagram takes only `view: collapsed`, which folds a `mermaid` block.", range);
	return ok;
}
/**
* `embeds` with the folded ones marked, and each block's model record (`marks`, by id) too;
* a fold whose id is not a block is an error.
*/
function applyFolds(folds, embeds, marks, error) {
	for (const { id, range } of folds) {
		const i = embeds.findIndex((b) => b.id === id);
		if (i < 0) {
			error("STATE_DATA", `\`@{ view: collapsed }\` folds a \`mermaid\` block, and \`${id}\` is not one. Folding other states is not supported.`, range);
			continue;
		}
		embeds[i] = {
			...embeds[i],
			folded: true
		};
		marks.get(id).folded = true;
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/model.js
/**
* The state model (DESIGN §4.2, R-ARCH-7) and its builder. The parser hands the builder v12's
* statement tree (the values `stateDiagram.jison`'s actions build); the builder reproduces what
* v12's `StateDB` made of it, one step per v12 method, so the model is what v12 drew:
*
* 1. `docTranslator`: `[*]` becomes `<scope>_start` or `<scope>_end` (scope: the composite or
*    region it is written in, `root` at the top level), and the statements of a composite with
*    `--` are split into regions;
* 2. `extract`, over the top-level statements only: the state table that `classDef`, `class`,
*    `style` and `click` act on (v12 ignores them inside composites);
* 3. `dataFetcher`: the walk over the tree that makes v12's graph, with one node per state id
*    across all composites, its descriptions in order and its last parent (never itself or a
*    state inside it, #688).
*
* Every collection keeps insertion order.
*/
const START = "[*]";
const GROUP = "roundedWithTitle";
const WITH_DESC = "rectWithTitle";
const RECT = "rect";
const DIVIDER = "divider";
const KINDS = {
	stateStart: "start",
	stateEnd: "end",
	fork: "fork",
	join: "join",
	choice: "choice"
};
/** A region's model id. */
function regionId(composite, k) {
	return `${composite}:region${k}`;
}
/** v12's `getDir`: the last `direction` among the statements, if any. */
function dirOf(doc) {
	let dir;
	for (const item of doc ?? []) if (item.stmt === "dir") dir = item.value;
	return dir;
}
/** `s` without the `"` runs at its ends: `/^"+|"+$/g`, scanned (R-PARSE-7). */
function unquote(s) {
	let from = 0;
	let to = s.length;
	while (from < to && s[from] === "\"") from++;
	while (to > from && s[to - 1] === "\"") to--;
	return s.slice(from, to);
}
/**
* Before a mention adds its description to `rec`: when that description was written as a
* markdown string, the index its first line takes among `rec`'s descriptions, as
* `describe` merges them (a description equal to the id is replaced).
*/
function mark(rec, markdown) {
	if (!markdown) return;
	const d = rec.description;
	let at = d.length > 0 && d !== rec.id ? 1 : 0;
	if (Array.isArray(d)) at = d.length;
	(rec.markdown ??= []).push(at);
}
/** Builds the {@link StateModel} from the top-level statements. One per parse. */
var StateBuilder = class {
	ctx;
	table = /* @__PURE__ */ new Map();
	classes = /* @__PURE__ */ new Map();
	links = [];
	nodes = [];
	records = /* @__PURE__ */ new Map();
	regions = [];
	transitions = [];
	notes = [];
	edgeCount = 0;
	/** States made so far that the model draws, for the `maxNodes` cap. */
	states = 0;
	emptyRegionWarned = false;
	accTitle = "";
	accDescr = "";
	constructor(ctx) {
		this.ctx = ctx;
	}
	setAccTitle(text) {
		this.accTitle = text.replace(/^\s+/g, "");
	}
	setAccDescr(text) {
		this.accDescr = text.replace(/\n\s+/g, "\n");
	}
	build(root) {
		const top = {
			stmt: "state",
			id: "root",
			type: "default",
			doc: root,
			ast: "doc",
			range: {
				start: 0,
				end: 0
			}
		};
		this.translate("root", top, true);
		this.extract(top.doc ?? []);
		this.fetch(top);
		const states = [];
		for (const n of this.nodes) {
			if (n.region) continue;
			const lines = typeof n.description === "string" ? [n.description] : n.description;
			if (n.isGroup && lines.length > 1) this.ctx.error("COMPOSITE_DESCRIPTION", `A composite state takes one description, and \`${n.id}\` has ${lines.length}: remove the extra ones.`, n.range);
			let kind = n.isGroup ? "composite" : KINDS[n.shape ?? ""] ?? "plain";
			if (n.embed) kind = "embed";
			const state = {
				id: n.id,
				ast: n.ast,
				kind,
				descriptions: lines.length === 1 && lines[0] === n.id ? [] : [...lines],
				classes: n.classes,
				styles: n.styles
			};
			if (n.parent !== void 0) state.parent = n.parent;
			if (n.isGroup && n.dir !== void 0) state.dir = n.dir;
			if (n.markdown) state.markdown = [...n.markdown];
			if (n.embed?.title !== void 0) state.title = n.embed.title;
			if (n.embed?.folded) state.folded = true;
			states.push(state);
		}
		return {
			direction: dirOf(root) ?? "TB",
			states,
			regions: this.regions,
			transitions: this.transitions,
			notes: this.notes,
			classes: [...this.classes.values()],
			links: this.links,
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			warnings: []
		};
	}
	/** v12 `docTranslator`. `scope` is the id of the composite or region `item` is written in. */
	translate(scope, item, first) {
		if (item.stmt === "relation") {
			this.translate(scope, item.state1, true);
			this.translate(scope, item.state2, false);
			return;
		}
		if (item.stmt !== "state") return;
		if (item.id === START) {
			item.id = scope + (first ? "_start" : "_end");
			item.start = first;
		} else item.id = item.id.trim();
		if (!item.doc) return;
		const regions = [];
		let current = [];
		for (const stmt of item.doc) if (stmt.stmt === "state" && stmt.type === DIVIDER) {
			regions.push({
				...stmt,
				doc: current
			});
			current = [];
		} else current.push(stmt);
		if (regions.length > 0 && current.length > 0) {
			const last = regions[regions.length - 1];
			regions.push({
				...last,
				doc: current,
				ast: item.tail?.ast ?? last.ast,
				region: item.tail?.region ?? regions.length + 1
			});
			regions.forEach((r, k) => r.id = regionId(item.id, r.region ?? k + 1));
			item.doc = regions;
		} else if (regions.length > 0) {
			if (!this.emptyRegionWarned) {
				this.emptyRegionWarned = true;
				this.ctx.warn("EMPTY_REGION", "A `--` separator needs states after it: a composite state whose last region is empty is drawn without regions.", regions[regions.length - 1]?.range ?? item.range);
			}
			item.doc = item.doc.filter((s) => !(s.stmt === "state" && s.type === DIVIDER));
		}
		for (const stmt of item.doc) this.translate(item.id, stmt, true);
	}
	/** v12 `addState`, for the state table. */
	addState(id, classes) {
		const key = id.trim();
		let s = this.table.get(key);
		if (!s) this.table.set(key, s = {
			classes: [],
			styles: []
		});
		for (const c of classes ?? []) this.setCssClass(key, c.trim());
		return s;
	}
	/** v12 `setCssClass`. */
	setCssClass(ids, cls) {
		for (const id of ids.split(",")) (this.table.get(id) ?? this.addState(id)).classes.push(cls);
	}
	/** v12 `extract`: the top-level statements fill the state table, classes and links. */
	extract(root) {
		for (const item of root) switch (item.stmt) {
			case "state":
				this.addState(item.id);
				this.classNotApplied(item, void 0);
				if (item.doc && item.type !== DIVIDER) this.classesInside(item.doc, item.id);
				break;
			case "relation":
				this.addState(item.state1.id, item.state1.classes);
				this.addState(item.state2.id, item.state2.classes);
				break;
			case "classDef":
				this.addStyleClass(item.id.trim(), item.classes);
				break;
			case "style": {
				const styles = item.styleClass.split(",").map((x) => x.replace(/;/g, "").trim());
				for (const id of item.id.trim().split(",")) (this.table.get(id) ?? this.addState(id)).styles = [...styles];
				break;
			}
			case "applyClass":
				this.setCssClass(item.id.trim(), item.styleClass);
				break;
			case "click": this.links.push({
				ast: item.ast,
				id: item.id.id,
				url: unquote(item.url),
				tooltip: unquote(item.tooltip)
			});
		}
	}
	/**
	* `A:::cls` that sets no class (D128): v12's `extract` applies `:::`
	* only from a transition at the top level, so a state written on its own and any `:::` inside
	* a composite do nothing. Rendering is unchanged (v12 parity); only the warning is new.
	*/
	classNotApplied(item, composite) {
		const cls = item.classes?.[0];
		if (cls === void 0) return;
		const where = composite ? `inside composite state \`${composite}\`` : "on a state written on its own";
		this.ctx.warn("CLASS_NOT_APPLIED", `\`:::${cls}\` ${where} sets no class (v12 ignores it too): use it in a top-level transition, or write \`class ${item.id} ${cls}\` at the top level.`, item.range);
	}
	/** Every `:::` inside composite `composite` (regions included), which v12 ignores. */
	classesInside(doc, composite) {
		for (const stmt of doc) if (stmt.stmt === "relation") {
			this.classNotApplied(stmt.state1, composite);
			this.classNotApplied(stmt.state2, composite);
		} else if (stmt.stmt === "state") {
			this.classNotApplied(stmt, composite);
			if (stmt.doc) this.classesInside(stmt.doc, stmt.type === DIVIDER ? composite : stmt.id);
		}
	}
	/** v12 `addStyleClass`. */
	addStyleClass(id, attributes) {
		let c = this.classes.get(id);
		if (!c) this.classes.set(id, c = {
			id,
			styles: [],
			textStyles: []
		});
		if (!attributes) return;
		for (const attrib of attributes.split(",")) {
			const fixed = attrib.replace(/([^;]*);/, "$1").trim();
			if (attrib.includes("color")) c.textStyles.push(fixed.replace("fill", "bgFill").replace("color", "fill"));
			c.styles.push(fixed);
		}
	}
	/** v12 `dataFetcher` with `setupDoc`: the walk that makes the graph. */
	fetch(item, parent) {
		if (item.id !== "root") this.node(item, parent);
		for (const stmt of item.doc ?? []) if (stmt.stmt === "state") this.fetch(stmt, item);
		else if (stmt.stmt === "relation") {
			this.fetch(stmt.state1, item);
			this.fetch(stmt.state2, item);
			const range = {
				start: stmt.state1.range.start,
				end: stmt.state2.range.end
			};
			this.transitions.push({
				id: `edge${this.edgeCount++}`,
				ast: stmt.ast,
				from: stmt.state1.id,
				to: stmt.state2.id,
				label: stmt.description ?? ""
			});
			const count = this.transitions.length;
			checkLimit(this.ctx, "maxEdges", count, this.ctx.maxEdges, "transitions", range);
		}
	}
	/** One mention of a state in the walk (`dataFetcher` for an item that is not the root). */
	node(item, parent) {
		const { id } = item;
		let rec = this.records.get(id);
		let drawn = false;
		if (!rec) {
			let shape = RECT;
			if (item.start === true) shape = "stateStart";
			else if (item.start === false) shape = "stateEnd";
			if (item.type !== "default") shape = item.type;
			const entry = this.table.get(id);
			rec = {
				id,
				ast: item.ast,
				range: item.range,
				shape,
				description: id,
				isGroup: false,
				region: false,
				classes: entry ? [...entry.classes] : [],
				styles: entry ? [...entry.styles] : []
			};
			this.records.set(id, rec);
			drawn = id !== "" && id !== "</join></fork>" && id !== "</choice>";
			if (drawn) this.nodes.push(rec);
		}
		if (item.embed || rec.embed) this.blockMention(rec, item);
		this.describe(rec, item.description, item.markdown);
		if (!rec.isGroup && item.doc) this.group(rec, item, parent);
		if (drawn && !rec.region) this.countState(item.range);
		if (item.doc || item.description && item.description !== "") rec.content = true;
		if (parent && parent.id !== "root" && !this.holds(id, parent.id)) rec.parent = parent.id;
		if (item.note) {
			const side = item.note.position === "left of" ? "left" : "right";
			this.notes.push({
				ast: item.note.ast,
				target: id,
				side,
				text: item.note.text
			});
			this.edgeCount++;
		}
	}
	countState(range) {
		this.states++;
		checkLimit(this.ctx, "maxNodes", this.states, this.ctx.maxNodes, "states", range);
	}
	/**
	* Whether the scope `scope` is the state `id` or sits inside it, by the parents filed so far.
	* v12 files a state under every scope that mentions it, so `Boot --> Running` written inside
	* `Boot` made `Boot` its own parent, and no layout survives a loop in the tree (#688). Such a
	* mention moves nothing: the state stays where it was. The parents therefore always form a
	* tree, which is also why this walk ends.
	*/
	holds(id, scope) {
		for (let at = scope; at !== void 0; at = this.records.get(at)?.parent) if (at === id) return true;
		return false;
	}
	/**
	* A mention of an embedded diagram block's id (ADR-15). Repeating a state id is legal, so a
	* plain mention (a transition, a note, `class`) refers to the block; a second block, or a
	* description or statements for the same id, is an error: the id names two things.
	*/
	blockMention(rec, item) {
		const { id } = rec;
		if (item.embed && !rec.embed) {
			if (rec.content) this.duplicate(id, item.range, false);
			else {
				rec.embed = item.embed;
				rec.ast = item.ast;
				rec.range = item.range;
			}
			return;
		}
		if (item.embed) this.duplicate(id, item.range, true);
		else if (item.doc || item.description && item.description !== "") this.duplicate(id, item.range, false);
	}
	duplicate(id, range, block) {
		this.ctx.error("EMBED_DUPLICATE_ID", block ? `Duplicate block id \`${id}\`: another \`mermaid ${id}\` block has it. Give each block its own id.` : `Duplicate id \`${id}\`: it names the \`mermaid ${id}\` block, so it cannot also be a composite state or a state with a description. Rename the state, or drop its description and body to refer to the block.`, range);
	}
	/** The description of one mention, as `dataFetcher` adds it to the node. */
	describe(rec, d, markdown) {
		const { id } = rec;
		if (d) {
			mark(rec, markdown);
			if (Array.isArray(rec.description)) {
				rec.shape = WITH_DESC;
				rec.description.push(...[d].flat());
			} else if (rec.description.length > 0) {
				rec.shape = WITH_DESC;
				rec.description = rec.description === id ? [d].flat() : [rec.description, d].flat();
			} else {
				rec.shape = RECT;
				rec.description = Array.isArray(d) ? [...d] : d;
			}
		}
		if (Array.isArray(rec.description) && rec.description.length === 1 && rec.shape === WITH_DESC) rec.shape = rec.isGroup ? GROUP : RECT;
	}
	/** The first mention with statements makes the node a composite (or a region). */
	group(rec, item, parent) {
		const { id } = rec;
		rec.isGroup = true;
		const dir = dirOf(item.doc);
		if (dir !== void 0) rec.dir = dir;
		if (item.type === DIVIDER && parent) {
			rec.shape = DIVIDER;
			rec.region = true;
			const region = {
				id,
				ast: item.ast,
				parent: parent.id
			};
			if (dir !== void 0) region.dir = dir;
			this.regions.push(region);
		} else {
			rec.shape = GROUP;
			if (item.ast.startsWith("s:")) rec.ast = item.ast;
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/tables.js
/**
* The state parser's constant tables: what it accepts at each decision point (constant lists,
* so a parse without a probe allocates nothing for them), the human names of what it expects
* (R-ERR-2, R-ERR-5) and the hints its messages give.
*/
const NL = [Kind.Newline, T.EndOfInput];
const BOUNDARY = kindSet(Kind.Newline, T.EndOfInput, Kind.EOF);
const BOUNDARY_IN_COMPOSITE = kindSet(Kind.Newline, T.EndOfInput, Kind.EOF, T.StructStop);
const DIRECTIONS = {
	[T.DirectionTB]: "TB",
	[T.DirectionBT]: "BT",
	[T.DirectionRL]: "RL",
	[T.DirectionLR]: "LR"
};
const PSEUDO = {
	[T.Fork]: "fork",
	[T.Join]: "join",
	[T.Choice]: "choice"
};
const STATEMENT_KINDS = [
	T.Id,
	T.EdgeState,
	T.CompositeState,
	T.StateDescr,
	T.Fork,
	T.Join,
	T.Choice,
	T.Note,
	T.ClassDef,
	T.Class,
	T.Style,
	T.DirectionTB,
	T.DirectionBT,
	T.DirectionRL,
	T.DirectionLR,
	T.AccTitle,
	T.AccDescr,
	T.AccDescrMultilineValue,
	T.Click,
	T.HideEmpty,
	T.Scale,
	T.Embed
];
const DOC_KINDS = [
	...STATEMENT_KINDS,
	...NL,
	Kind.EOF
];
const COMPOSITE_DOC_KINDS = [
	...STATEMENT_KINDS,
	T.Concurrent,
	...NL,
	T.StructStop
];
const HEADER = [T.Sd];
const HEADER_START = [T.Sd, ...NL];
const ID_KINDS = [T.Id, T.EdgeState];
const ID_ONLY = [T.Id];
const AFTER_ID = [
	T.StyleSeparator,
	T.Descr,
	T.Arrow
];
/** After a statement's first id: `@{ view: collapsed }` too (#670). */
const AFTER_STATE = [...AFTER_ID, T.EmbedFold];
const AFTER_TARGET = [T.StyleSeparator, T.Descr];
const STRUCT_START = [T.StructStart];
const STRUCT_STOP = [T.StructStop];
const AS = [T.As];
const CLASSDEF_ID = [T.ClassDefId];
const CLASSDEF_STYLES = [T.ClassDefStyleOpts];
const STYLE_IDS = [T.StyleIds];
const STYLE_STYLES = [T.StyleDefStyleOpts];
const CLASS_IDS = [T.ClassEntityIds];
const CLASS_NAME = [T.StyleClass];
const NOTE_AFTER = [
	T.LeftOf,
	T.RightOf,
	T.NoteText
];
const NOTE_TEXT = [T.NoteText];
const WIDTH = [T.Width];
const TITLE = [T.AccTitleValue];
const DESCR_VALUE = [T.AccDescrValue];
const CLICK_ACTION = [T.String, T.Href];
const STRING = [T.String];
const EMBED_ID = [T.EmbedId];
const EMBED_AFTER_ID = [T.EmbedTitle, T.EmbedOpen];
const EMBED_OPEN = [T.EmbedOpen];
const EMBED_BODY = [T.EmbedBody];
const EMBED_END = [T.EmbedEnd];
/** Kinds a probe's cursor follows rather than extends: punctuation. */
const PROBE_FOLLOWS = kindSet(T.Arrow, T.StyleSeparator, T.StructStart, T.StructStop, T.Concurrent);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`stateDiagram` or `stateDiagram-v2`", [T.Sd]],
	["a state such as `A` or `[*]`", [T.Id, T.EdgeState]],
	["an arrow `-->`", [T.Arrow]],
	["`:::` and a class name", [T.StyleSeparator]],
	["a description such as `: text`", [T.Descr]],
	["`as` and a state id", [T.As]],
	["`{`", [T.StructStart]],
	["`}`", [T.StructStop]],
	["a class name", [T.ClassDefId, T.StyleClass]],
	["state ids such as `A,B`", [T.StyleIds, T.ClassEntityIds]],
	["styles such as `fill:#f96`", [T.ClassDefStyleOpts, T.StyleDefStyleOpts]],
	["`left of` or `right of`", [T.LeftOf, T.RightOf]],
	["note text", [T.NoteText]],
	["a quoted string", [T.String]],
	["`href`", [T.Href]],
	["a width such as `200`", [T.Width]],
	["a title", [T.AccTitleValue]],
	["a description", [T.AccDescrValue]],
	["`--` between regions", [T.Concurrent]],
	["a block id", [T.EmbedId]],
	["a block title such as `[\"Title\"]`", [T.EmbedTitle]],
	["`{` at the end of the line", [T.EmbedOpen]],
	["`}` on its own line, closing the block", [T.EmbedEnd]],
	["`@{ view: collapsed }`", [T.EmbedFold]],
	["a statement such as `state`, `note`, `classDef`, `class` or `style`", [
		T.CompositeState,
		T.StateDescr,
		T.Fork,
		T.Join,
		T.Choice,
		T.Note,
		T.ClassDef,
		T.Class,
		T.Style,
		T.DirectionTB,
		T.DirectionBT,
		T.DirectionRL,
		T.DirectionLR,
		T.AccTitle,
		T.AccDescr,
		T.AccDescrMultilineValue,
		T.Click,
		T.HideEmpty,
		T.Scale,
		T.Embed
	]],
	["a line break", [Kind.Newline, T.EndOfInput]],
	["the end of the text", [Kind.EOF]]
]);
/** How each statement is written, for errors inside it. */
const HINTS = {
	[T.ClassDef]: "write it as `classDef <name> <styles>`, e.g. `classDef hot fill:#f96`",
	[T.Class]: "write it as `class <state ids> <class name>`, e.g. `class A,B hot`",
	[T.Style]: "write it as `style <state ids> <styles>`, e.g. `style A fill:#f96`",
	[T.Note]: "write it as `note left of <state> : <text>`, or `note right of <state>`, the text on the lines after it, then `end note`",
	[T.Click]: "write it as `click <state> \"<url>\" \"<tooltip>\"` or `click <state> href \"<url>\"`",
	[T.StateDescr]: "write it as `state \"<description>\" as <id>`",
	[T.Scale]: "write it as `scale <number> width`",
	[T.Embed]: "write it as `mermaid <id>[\"Title\"] {`, then the diagram, then `}` on its own line"
};
/** Why a token cannot start a statement, for the ones authors put there. */
const MISPLACED = {
	[T.StructStart]: "a composite state is written `state <id> {`",
	[T.Descr]: "a description follows a state id, e.g. `A : waiting`",
	[T.String]: "quoted text is a description, e.g. `state \"Waiting\" as W`",
	[T.Default]: "`default` is a keyword: use another state id",
	[T.Href]: "`href` is a keyword: use another state id",
	[T.Arrow]: "a transition starts at a state, e.g. `A --> B`"
};
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/names.js
/** Small naming helpers of the state parser. */
/** The name a mention's AST id is built from: `[*]` is scoped to its composite. */
function keyOf(name, scope, end) {
	if (name !== "[*]") return name;
	return `${scope ? `${scope.name}/` : ""}[*]${end ? "end" : "start"}`;
}
/** How a message names the blank (or the end) at `at`. */
function blankAt(src, at) {
	const c = src.charCodeAt(at);
	if (Number.isNaN(c)) return "end of the text";
	return c === 10 || c === 13 ? "line break" : "space";
}
/** v12's `trimColon`: a description without its `:`. */
function trimColon(s) {
	return s.startsWith(":") ? s.slice(1).trim() : s.trim();
}
/** The error for `state a b {` (v12's lexer threw "State name must be a single word"). */
function multiWordMessage(name) {
	return `A state name must be a single word, got \`${name}\`: write \`state "${name}" as ${name.replace(/\s+/g, "_")} {\` to show the words.`;
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/notices.js
/** `classDef`, `class`, `style` and `click` inside a composite: v12 reads them at the top only. */
function ignoredInComposite(sink, keyword, scope, at) {
	if (!scope) return;
	sink.warning("IGNORED_IN_COMPOSITE", `\`${keyword}\` inside composite state \`${scope.name}\` does nothing (v12 ignores it too): move it to the top level.`, at);
}
/** In a composite v12's lexer has no `click` keyword: the line reads as state names. */
function clickInComposite(sink, scope, id, at) {
	if (!scope || id.trim() !== "click") return;
	sink.warning("IGNORED_IN_COMPOSITE", `\`click\` inside composite state \`${scope.name}\` is no link: v12 reads the line as state names, and so does v13. Move it to the top level.`, at);
}
function scaleIgnored(sink, at) {
	sink.warning("SCALE_IGNORED", "`scale … width` does nothing (v12 ignores it too): set the width with `state.useMaxWidth` or the container instead.", at);
}
/** `state A B` or `state A: text`: the line draws nothing of its own, whatever else draws A. */
function lineMessage(first, words) {
	const id = first.endsWith(":") ? first.slice(0, -1) : first;
	const rest = words.slice(id.length).trim();
	if (rest.startsWith(":")) return `\`state ${words}\` is not read: \`state\` takes no description, so the text after \`:\` is not drawn (v12 ignores it too). Write \`${id} : ${rest.slice(1).trim() || "text"}\`, without \`state\`.`;
	return `\`state ${words}\` declares nothing: v12 reads each word after \`state\` as a \`state X\` line of its own, and those draw nothing. Write one state per line, and mention it in a transition or give it a description, e.g. \`${id} : text\`.`;
}
/**
* Once the model is built: `state X` lines that draw nothing (`STATE_NOT_DRAWN`) and top-level
* `click` links on a composite or an undrawn state (`LINK_NOT_DRAWN`; the renderer links
* simple states only).
*/
function undrawnNotices(sink, model, declared, clicks) {
	const drawn = new Set(model.states.map((s) => s.id));
	for (const { name, range, words } of declared) {
		if (words !== void 0) {
			sink.warning("STATE_NOT_DRAWN", lineMessage(name, words), range);
			continue;
		}
		if (drawn.has(name)) continue;
		sink.warning("STATE_NOT_DRAWN", `\`state ${name}\` on its own declares nothing, so \`${name}\` is not drawn: mention it in a transition or give it a description, e.g. \`${name} : text\`.`, range);
	}
	const composites = new Set(model.states.filter((s) => s.kind === "composite").map((s) => s.id));
	for (const [name, range] of clicks) if (composites.has(name)) sink.warning("LINK_NOT_DRAWN", `\`${name}\` is a composite state, and only simple states take a \`click\` link: this one is not drawn.`, range);
	else if (!drawn.has(name)) sink.warning("LINK_NOT_DRAWN", `\`${name}\` is not drawn, so its \`click\` link is not either: mention it in a transition or give it a description.`, range);
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/regions.js
/** Concurrency regions in the AST: a composite state's statements split at `--`. */
/**
* The children of composite `name`: its statements, or its regions (`r:<name>#<k>`, k counted
* per name in `counts`) when `--` splits it and the last region is not empty (v12 splits
* nothing otherwise). Each `--` statement in `items` (one per node) takes the AST id and
* ordinal of the region it closes, for the model builder.
*/
function splitRegions(name, nodes, items, counts) {
	let last = nodes.length - 1;
	while (last >= 0 && nodes[last]?.type !== "Divider") last--;
	if (last < 0 || last === nodes.length - 1) return { children: nodes };
	const key = nodeId(name).slice(2);
	const out = [];
	let part = [];
	let k = counts.get(name) ?? 0;
	const close = (children) => {
		k++;
		const first = children[0];
		const end = children[children.length - 1];
		out.push({
			id: `r:${key}#${k}`,
			type: "Region",
			range: {
				start: first?.range.start ?? 0,
				end: end?.range.end ?? 0
			},
			children
		});
	};
	nodes.forEach((node, n) => {
		part.push(node);
		if (node.type !== "Divider") return;
		close(part);
		const item = items[n];
		item.ast = `r:${key}#${k}`;
		item.region = k;
		part = [];
	});
	close(part);
	counts.set(name, k);
	return {
		children: out,
		tail: {
			ast: `r:${key}#${k}`,
			region: k
		}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/cursor.js
/**
* The state parser's cursor over the parser tokens (DESIGN §4.2): reading tokens, reporting
* what was found where something else was expected (R-ERR-2), recording symbols, and
* recovering at the next statement boundary (R-PARSE-4). The grammar rules are in
* `parser.ts`.
*/
/**
* Token access, errors and recovery for one parse; `i` indexes the parser tokens. A rule that
* fails records a diagnostic and throws {@link STOP}; the statement loop catches it and
* recovers.
*/
var StateCursor = class extends TokenParser {
	probe;
	st = new ParseState();
	tokens;
	all;
	seen = /* @__PURE__ */ new Set();
	/**
	* Symbols of the statements being parsed: recorded when a statement completes, dropped when
	* it fails, so a failed `A -->` does not define `A`.
	*/
	pending = [];
	hint;
	/** The hint of the statement before the current one, and where the current one starts. */
	prevHint;
	stmtFrom = 0;
	constructor(src, lexed, probe) {
		super(src);
		this.probe = probe;
		this.tokens = lexed.tokens;
		this.all = lexed.all;
	}
	text(j = this.i) {
		return this.tokens.text[j] ?? "";
	}
	/** Source range of token `j` (with the text jison consumed around it). */
	range(j = this.i) {
		const t = this.tokens;
		if (j >= t.length) return {
			start: this.src.length,
			end: this.src.length
		};
		return {
			start: t.from[j] ?? 0,
			end: t.to[j] ?? 0
		};
	}
	/** From token `from` to the last one consumed, blanks trimmed off the end. */
	span(from) {
		const start = this.range(from).start;
		if (this.i <= from) return {
			start,
			end: start
		};
		let end = this.range(this.i - 1).end;
		while (end > start && /\s/.test(this.src[end - 1] ?? "")) end--;
		return {
			start,
			end
		};
	}
	/** A token's own range, blanks trimmed. */
	own(j) {
		let s = this.tokens.start[j] ?? 0;
		let e = this.tokens.end[j] ?? 0;
		while (s < e && /\s/.test(this.src[s] ?? "")) s++;
		while (e > s && /\s/.test(this.src[e - 1] ?? "")) e--;
		return {
			start: s,
			end: e
		};
	}
	/** Probe hook: the parser tests the current token for `kinds` (a constant list). */
	tested(kinds) {
		const p = this.probe;
		if (p?.isAt(this.tokens, this.i)) p.tested(kinds, this.tokens.start[this.i] ?? 0);
	}
	at(kinds, k) {
		this.tested(kinds);
		return this.kind() === k;
	}
	expect(want) {
		this.tested(want);
		if (!want.includes(this.kind())) this.fail(want);
		return this.i++;
	}
	/** How an error message names the token at `j`. */
	found(j = this.i) {
		const k = this.kind(j);
		if (k === Kind.EOF || k === T.EndOfInput && this.text(j) === "") return "the end of the text";
		if (k === Kind.Newline || k === T.EndOfInput) return "a line break";
		const r = this.own(j);
		return quoteFound(this.src.slice(r.start, r.end), "nothing");
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint) {
		this.tested(want);
		const { st } = this;
		const k = this.kind();
		const where = this.where();
		if (k === T.MultiWordState) {
			this.multiWord(where);
			throw STOP;
		}
		if (k === T.DefaultClassDefId) {
			st.diagnostics.error("CLASSDEF_DEFAULT", "`classDef default` is not supported in state diagrams: give the class another name and apply it with `class`.", where);
			throw STOP;
		}
		const zeroWidth = k === Kind.Error && where.end === where.start;
		const why = this.why(hint ?? (zeroWidth && this.i === this.stmtFrom ? this.prevHint : void 0));
		if ((k === Kind.Error || k === T.Invalid) && !this.crossesLine()) {
			const ch = this.src.slice(where.start, Math.max(where.end, where.start + 1)).trim();
			const what = ch ? `character \`${ch}\`` : blankAt(this.src, where.start);
			const arrow = ch === "-" && !why ? "; a transition is written `A --> B`" : "";
			st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected ${what}${why || arrow}.`, where, { expected: EXPECTED.names(want) });
			throw STOP;
		}
		const found = this.crossesLine() ? "the end of the line" : this.found();
		const d = st.diagnostics.unexpected("UNEXPECTED", where, EXPECTED.names(want), found);
		if (why) d.message = `${d.message.slice(0, -1)}${why}.`;
		throw STOP;
	}
	/** Whether the current token is on a later line than the statement's previous token. */
	crossesLine() {
		const { i, tokens } = this;
		if (i <= this.stmtFrom || i >= tokens.length) return false;
		const k = this.kind();
		if (k === Kind.Newline || k === T.EndOfInput) return false;
		return /[\n\r]/.test(this.src.slice(tokens.end[i - 1] ?? 0, tokens.start[i] ?? 0));
	}
	/**
	* Where an error is reported: the current token, or, at a line break or on a later line, the
	* end of the statement's line.
	*/
	where() {
		const { i, tokens } = this;
		if (i >= tokens.length) return {
			start: this.src.length,
			end: this.src.length
		};
		const k = this.kind();
		if (k === Kind.Newline || k === T.EndOfInput) {
			const s = tokens.start[i] ?? 0;
			return {
				start: s,
				end: s
			};
		}
		if (this.crossesLine()) {
			const e = this.own(i - 1).end;
			return {
				start: e,
				end: e
			};
		}
		return this.own(i);
	}
	/** Queue a symbol; a state's role is decided when it is recorded (its first is the def). */
	symbol(name, kind, range, role) {
		this.pending.push([
			name,
			kind,
			range,
			role
		]);
	}
	/** Record the queued symbols of the statements that completed. */
	flushSymbols() {
		for (const [name, kind, range, role] of this.pending) {
			const r = role ?? (this.seen.has(name) ? "ref" : "def");
			if (role === void 0) this.seen.add(name);
			this.st.symbol(name, kind, range, r);
		}
		this.pending.length = 0;
	}
	/** `state a b {`: one error for the name, which is returned (v12's lexer threw here). */
	multiWord(where) {
		const name = this.text().replace(/\s*\{$/, "").trim();
		this.st.diagnostics.error("MULTI_WORD_STATE", multiWordMessage(name), where);
		return name;
	}
	why(hint) {
		const h = hint ?? this.hint;
		return h ? `; ${h}` : "";
	}
	/**
	* Skip to the next statement boundary after an error in the statement that starts at token
	* `from` (R-PARSE-4): a line break, or the `}` of the composite state it is in. Some line
	* breaks are no tokens (all of them inside a composite, as in jison), so the first token on
	* a later line is a boundary too.
	*/
	recover(inComposite, from) {
		this.prevHint = this.hint;
		this.hint = void 0;
		this.probe?.freeze();
		const { tokens, src } = this;
		const boundary = inComposite ? BOUNDARY_IN_COMPOSITE : BOUNDARY;
		let j = this.i;
		while (j < tokens.length && boundary[tokens.kind[j] ?? Kind.EOF] !== 1) {
			if (j > from && /[\n\r]/.test(src.slice(tokens.end[j - 1] ?? 0, tokens.start[j] ?? 0))) break;
			j++;
		}
		this.i = j;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/terminals.js
/**
* The parser's view of the lexer's tokens: the jison terminals only, each with its image as
* v12's lexer gave it (entities read as v12's renderer read them) and the range it covers in
* the source, widened over the text jison consumed without a terminal (the `state` keyword,
* quotes, `<<fork>>`-style markers, `end note`, …) and over a `;` v12 dropped.
*/
/** Kinds jison consumed without a terminal: they only widen the ranges of their neighbours. */
const NO_TERMINAL = kindSet(T.State, T.Quote, T.Marker, T.EndNote, T.AccDescrOpen, T.AccDescrClose, T.ScaleWidth);
/** Of those, the kinds that belong to the terminal after them. */
const LEADING = kindSet(T.State, T.AccDescrOpen);
function terminals(src, pre, probe) {
	const view = stateView(src, pre.bodyStart, pre.directives.map((d) => d.range));
	const { tokens, viewStart, viewEnd } = lex(src, view, probe);
	const last = view.text.length - 1;
	const kind = [];
	const start = [];
	const end = [];
	const from = [];
	const to = [];
	const text = [];
	let lead = -1;
	let prevKind = Kind.EOF;
	for (let j = 0; j < tokens.length; j++) {
		const k = tokens.kind[j] ?? Kind.EOF;
		const a = viewStart[j] ?? 0xffffffff;
		if (k === Kind.EOF || a === 0xffffffff || k === Kind.Comment || k === Kind.Directive) continue;
		const s = tokens.start[j] ?? 0;
		const e = tokens.end[j] ?? 0;
		if (NO_TERMINAL[k] === 1) {
			if (LEADING[k] !== 1 && !(k === T.Quote && prevKind !== T.StateDescr && prevKind !== T.NoteText) && to.length > 0) to[to.length - 1] = Math.max(to[to.length - 1] ?? 0, e);
			else if (lead < 0) lead = s;
			prevKind = k;
			continue;
		}
		const b = Math.min(viewEnd[j] ?? a, last);
		kind.push(k);
		start.push(s);
		end.push(e);
		from.push(lead >= 0 ? lead : s);
		to.push(view.drops.has(e) ? e + 1 : e);
		text.push(ampEntities(view.text.slice(Math.min(a, b), b)));
		lead = -1;
		prevKind = k;
	}
	return {
		tokens: {
			kind: Uint16Array.from(kind),
			start: Uint32Array.from(start),
			end: Uint32Array.from(end),
			from: Uint32Array.from(from),
			to: Uint32Array.from(to),
			text,
			length: kind.length
		},
		all: tokens
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/parser.js
/**
* State parser: recursive descent over the {@link lex} tokens, producing a {@link StateModel},
* the typed AST, symbols, statement spans and diagnostics (DESIGN §4.2, R-PARSE-3).
*
* The grammar is v12's `stateDiagram.jison` (LALR), ported rule by rule; the normative form is
* `grammar/state.ebnf`. Statements need no separator: a line break is a statement of its own,
* so `A B` is two states, as in v12. Unlike jison the parser does not stop at the first error:
* it reports it, skips to the next line break (or the `}` closing the composite state it is
* in) and carries on (R-PARSE-4).
*
* jison's lexer threw on `state a b {`; the lexer writes a token there and the parser reports
* it. Tokens for text jison consumed without a terminal (the `state` keyword, quotes,
* `<<fork>>`-style markers, `end note`, …) only widen the ranges of the terminals around them.
*/
/** Parse a state diagram. Never throws: problems are error diagnostics. */
function parseState(src, options = {}) {
	return new StateParser(src, options).parse();
}
/** What v12 kept of a statement whose action returned a string: nothing, but it counts. */
const NOOP = Object.freeze({ stmt: "noop" });
/**
* One parse. Each grammar rule is a method; `i` indexes the parser tokens. A rule that fails
* records a diagnostic and throws {@link STOP}; the statement loop catches it and recovers.
*/
/** The header keyword at the start of the `stateDiagram` token. */
const RE_HEADER_KEYWORD = /^stateDiagram(?:-v2)?/i;
const RE_MARKDOWN_STRING = /^`[^`]*`$/;
/** Whether the quoted description `descr`, without its quotes, was written as a markdown string. */
const markdownString = (descr) => RE_MARKDOWN_STRING.test(descr.trim());
var StateParser = class extends StateCursor {
	options;
	pre;
	ids;
	db;
	maxDepth;
	/** Region ordinals handed out per composite name. */
	regionCount = /* @__PURE__ */ new Map();
	/** `state X` lines on their own, which v12 does not draw unless X is mentioned elsewhere. */
	declared = [];
	/** The token of the last `state X` word, to join the words of one line (#362). */
	lastDeclared = -1;
	/** Where that line's first word starts. */
	firstWord = 0;
	clicks = [];
	/** Embedded diagram blocks (ADR-15), for `ParseResult.embeds`. */
	embeds = [];
	/** Each block's model record by id, and the `id@{ view: collapsed }` folds (#670). */
	blocks = /* @__PURE__ */ new Map();
	folds = [];
	dividers = 0;
	constructor(src, options) {
		const pre = options.preprocessed ?? preprocess(src);
		const probe = options.probe === void 0 ? void 0 : new Probe(src, options.probe, PROBE_FOLLOWS);
		if (probe && pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
		super(src, terminals(src, pre, probe), probe);
		this.options = options;
		this.pre = pre;
		if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
		this.ids = this.st.ids;
		const diagnostics = this.st.diagnostics;
		this.db = new StateBuilder({
			error: (code, message, range) => void diagnostics.error(code, message, range),
			warn: (code, message, range) => void diagnostics.warning(code, message, range),
			maxNodes: options.maxNodes,
			maxEdges: options.maxEdges
		});
		this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
		probe?.trivia(this.all);
	}
	parse() {
		const { st, src } = this;
		const children = [];
		const items = [];
		this.header(children);
		this.document(void 0, {
			items,
			nodes: children
		});
		applyFolds(this.folds, this.embeds, this.blocks, this.report);
		const warnings = () => st.diagnostics.list.filter((d) => d.severity === "warning");
		const model = this.db.build(items);
		undrawnNotices(this.st.diagnostics, model, this.declared, this.clicks);
		model.warnings = warnings();
		const title = this.pre.frontMatter?.title;
		if (title) model.title = title;
		const ast = {
			id: "doc",
			type: "Document",
			range: {
				start: this.pre.bodyStart,
				end: src.length
			},
			children
		};
		const result = st.result(model, ast, this.all, this.options, this.probe);
		if (this.embeds.length > 0) result.embeds = this.embeds;
		result.edgeCount = model.transitions.length;
		return result;
	}
	header(out) {
		for (;;) {
			this.tested(HEADER_START);
			const k = this.kind();
			if (k === Kind.Newline || k === T.EndOfInput) this.i++;
			else break;
		}
		if (this.kind() !== T.Sd) {
			try {
				this.fail(HEADER);
			} catch (e) {
				if (e !== STOP) throw e;
			}
			const sd = this.tokens.kind.indexOf(T.Sd, this.i);
			if (sd < 0) {
				this.i = skipTo(this.tokens, this.i, BOUNDARY);
				return;
			}
			this.probe?.freeze();
			this.i = sd;
		}
		const j = this.i++;
		const { start } = this.own(j);
		const keyword = RE_HEADER_KEYWORD.exec(this.text(j).trim())[0];
		const node = {
			id: this.ids.statement("st"),
			type: "Header",
			range: {
				start,
				end: start + keyword.length
			},
			keyword
		};
		out.push(node);
		this.st.statement("header", node.range);
	}
	/** `document`: statements and line breaks, to the end (or the `}` of `scope`). */
	document(scope, doc) {
		for (;;) {
			this.tested(scope ? COMPOSITE_DOC_KINDS : DOC_KINDS);
			const k = this.kind();
			if (k === Kind.Newline || k === T.EndOfInput) {
				this.i++;
				continue;
			}
			if (k === Kind.EOF) return;
			if (k === T.StructStop && scope) return;
			const from = this.stmtFrom = this.i;
			const mark = this.pending.length;
			try {
				this.statement(scope, doc);
				this.prevHint = this.hint;
				this.flushSymbols();
			} catch (e) {
				if (e !== STOP) throw e;
				this.pending.length = mark;
				this.recover(scope !== void 0, from);
				if (this.i === from) this.i++;
			}
		}
	}
	simple(kind, from, refs = []) {
		const node = {
			id: this.ids.statement("st"),
			type: kind,
			range: this.span(from),
			refs
		};
		this.st.statement(kind.charAt(0).toLowerCase() + kind.slice(1), node.range);
		return node;
	}
	statement(scope, doc) {
		const { items, nodes } = doc;
		const from = this.i;
		const k = this.kind();
		this.hint = HINTS[k];
		switch (k) {
			case T.Id:
			case T.EdgeState:
				if (k === T.Id) clickInComposite(this.st.diagnostics, scope, this.text(from), this.own(from));
				return this.stateOrTransition(scope, doc);
			case T.ClassDef: {
				this.i++;
				const id = this.text(this.expect(CLASSDEF_ID)).trim();
				const classes = this.text(this.expect(CLASSDEF_STYLES)).trim();
				this.symbol(id, "class", this.own(from + 1), "def");
				items.push({
					stmt: "classDef",
					id,
					classes
				});
				nodes.push(this.simple("ClassDef", from, [id]));
				ignoredInComposite(this.st.diagnostics, "classDef", scope, nodes.at(-1).range);
				return;
			}
			case T.Style: {
				this.i++;
				const id = this.text(this.expect(STYLE_IDS)).trim();
				const styleClass = this.text(this.expect(STYLE_STYLES)).trim();
				this.refs(from + 1);
				items.push({
					stmt: "style",
					id,
					styleClass
				});
				nodes.push(this.simple("Style", from, id.split(",")));
				ignoredInComposite(this.st.diagnostics, "style", scope, nodes.at(-1).range);
				return;
			}
			case T.Class: {
				this.i++;
				const id = this.text(this.expect(CLASS_IDS)).trim();
				const j = this.expect(CLASS_NAME);
				const styleClass = this.text(j).trim();
				this.refs(from + 1);
				this.symbol(styleClass, "class", this.own(j), "ref");
				items.push({
					stmt: "applyClass",
					id,
					styleClass
				});
				nodes.push(this.simple("Class", from, [...id.split(","), styleClass]));
				ignoredInComposite(this.st.diagnostics, "class", scope, nodes.at(-1).range);
				return;
			}
			case T.CompositeState: {
				this.i++;
				const name = this.text(from).trim();
				if (this.at(STRUCT_START, T.StructStart)) return this.composite(scope, doc, from, name, from, void 0);
				const node = this.stateNode(from, name, this.own(from), scope, void 0, true);
				node.declaredOnly = true;
				nodes.push(node);
				this.st.statement("state", node.range);
				this.declare(from, name, node.range);
				items.push(NOOP);
				return;
			}
			case T.StateDescr: return this.describedState(scope, doc);
			case T.MultiWordState: {
				const name = this.multiWord(this.own(this.i));
				this.i++;
				if (this.at(STRUCT_START, T.StructStart)) return this.composite(scope, doc, from, name, from, void 0);
				return;
			}
			case T.Click: return this.click(doc);
			case T.Embed: return this.embed(doc);
			default:
				if (this.simpleStatement(k, scope, doc)) return;
				return this.fail(scope ? COMPOSITE_DOC_KINDS : DOC_KINDS, MISPLACED[k]);
		}
	}
	/** The statements with no state name to parse: pseudo-states, `--`, notes, keywords. */
	simpleStatement(k, scope, doc) {
		const { items, nodes } = doc;
		const from = this.i;
		switch (k) {
			case T.Fork:
			case T.Join:
			case T.Choice: {
				this.i++;
				const name = this.text(from).trim();
				const node = this.stateNode(from, name, this.own(from), scope);
				node.pseudo = PSEUDO[k];
				nodes.push(node);
				this.st.statement("state", node.range);
				items.push({
					stmt: "state",
					id: this.text(from),
					type: PSEUDO[k],
					ast: node.id,
					range: node.range
				});
				return true;
			}
			case T.Concurrent: {
				this.i++;
				const node = this.simple("Divider", from);
				nodes.push(node);
				items.push({
					stmt: "state",
					id: `divider-id-${++this.dividers}`,
					type: "divider",
					ast: node.id,
					range: node.range
				});
				return true;
			}
			case T.Note:
				this.note(scope, doc);
				return true;
			case T.DirectionTB:
			case T.DirectionBT:
			case T.DirectionRL:
			case T.DirectionLR:
				this.i++;
				items.push({
					stmt: "dir",
					value: DIRECTIONS[k] ?? "TB"
				});
				nodes.push(this.simple("Direction", from));
				return true;
			case T.AccTitle:
				this.i++;
				this.db.setAccTitle(this.text(this.expect(TITLE)).trim());
				items.push(NOOP);
				nodes.push(this.simple("AccTitle", from));
				return true;
			case T.AccDescr:
				this.i++;
				this.db.setAccDescr(this.text(this.expect(DESCR_VALUE)).trim());
				items.push(NOOP);
				nodes.push(this.simple("AccDescr", from));
				return true;
			case T.AccDescrMultilineValue:
				this.i++;
				this.db.setAccDescr(this.text(from).trim());
				items.push(NOOP);
				nodes.push(this.simple("AccDescr", from));
				return true;
			case T.HideEmpty:
				this.i++;
				items.push(NOOP);
				nodes.push(this.simple("HideEmpty", from));
				return true;
			case T.Scale:
				this.i++;
				this.expect(WIDTH);
				items.push(NOOP);
				nodes.push(this.simple("Scale", from));
				scaleIgnored(this.st.diagnostics, nodes.at(-1).range);
				return true;
			default: return false;
		}
	}
	/** Symbols for the ids of `style` / `class` (`A,B`). */
	refs(j) {
		const r = this.own(j);
		let at = r.start;
		for (const part of this.src.slice(r.start, r.end).split(",")) {
			const name = part.trim();
			const s = at + part.indexOf(name);
			if (name) this.symbol(name, "state", {
				start: s,
				end: s + name.length
			}, "ref");
			at += part.length + 1;
		}
	}
	/**
	* Record the `state X` word at token `j`. v12's lexer reads each word of `state A B` (or
	* `state A: text`) as its own `state X`, and so does v13; a word right after another on the
	* same line joins that line's record, so the line gets one warning (#362, D609).
	*/
	declare(j, name, range) {
		const prev = this.declared.at(-1);
		const own = this.own(j);
		if (prev && this.lastDeclared === j - 1 && !this.src.slice(prev.range.end, own.start).includes("\n")) {
			prev.range = {
				start: prev.range.start,
				end: own.end
			};
			prev.words = this.src.slice(this.firstWord, own.end);
		} else {
			this.declared.push({
				name,
				range
			});
			this.firstWord = own.start;
		}
		this.lastDeclared = j;
	}
	/** A state mention's AST node, `n:<name>` (or the scoped id of `[*]`). */
	stateNode(j, name, nameRange, scope, end, declared) {
		const ast = this.ids.node(keyOf(name, scope, end));
		if (declared && name.length > 1 && name.endsWith(":")) this.symbol(name.slice(0, -1), "state", {
			...nameRange,
			end: nameRange.end - 1
		});
		else if (name !== "[*]") this.symbol(name, "state", nameRange);
		return {
			id: ast,
			type: "State",
			range: this.span(j),
			name,
			nameRange
		};
	}
	/** `idStatement`: `A`, `[*]`, `A:::cls`. */
	idStatement(scope, end) {
		const j = this.expect(ID_KINDS);
		const name = this.text(j).trim();
		const node = this.stateNode(j, name, this.own(j), scope, end);
		const item = {
			stmt: "state",
			id: name,
			type: "default",
			description: "",
			ast: node.id,
			range: node.range
		};
		if (this.at(AFTER_ID, T.StyleSeparator)) {
			this.i++;
			const c = this.expect(ID_ONLY);
			const cls = this.text(c).trim();
			this.symbol(cls, "class", this.own(c), "ref");
			item.classes = [cls];
			node.className = cls;
			node.range = item.range = this.span(j);
		}
		return [item, node];
	}
	stateOrTransition(scope, doc) {
		const from = this.i;
		const [item, node] = this.idStatement(scope);
		this.tested(AFTER_STATE);
		if (this.kind() === T.EmbedFold) return this.fold(from, item.range);
		if (this.kind() === T.Descr) {
			const d = this.i++;
			item.description = trimColon(this.text(d));
			node.description = item.description;
			node.range = this.span(from);
			doc.items.push(item);
			doc.nodes.push(node);
			this.st.statement("state", node.range);
			return;
		}
		if (this.kind() !== T.Arrow) {
			doc.items.push(item);
			doc.nodes.push(node);
			this.st.statement("state", node.range);
			return;
		}
		this.i++;
		const [item2, node2] = this.idStatement(scope, true);
		const fromName = keyOf(node.name, scope, false);
		const toName = keyOf(node2.name, scope, true);
		const edge = {
			id: this.ids.edge(fromName, toName),
			type: "Transition",
			range: this.span(from),
			from: node.name,
			to: node2.name,
			children: [node, node2]
		};
		const rel = {
			stmt: "relation",
			state1: item,
			state2: item2,
			ast: edge.id
		};
		this.tested(AFTER_TARGET);
		if (this.kind() === T.Descr) {
			const label = trimColon(this.text(this.i++));
			rel.description = label;
			edge.label = label;
			edge.range = this.span(from);
		}
		doc.items.push(rel);
		doc.nodes.push(edge);
		this.st.statement("transition", edge.range);
	}
	/** `state "…" as X`, optionally with a body. */
	describedState(scope, doc) {
		const from = this.i++;
		const descr = this.text(from);
		this.expect(AS);
		const j = this.expect(ID_ONLY);
		const raw = this.text(j);
		if (this.at(STRUCT_START, T.StructStart)) return this.composite(scope, doc, from, raw.trim(), j, descr);
		let id = raw;
		let description = descr.trim();
		if (raw.includes(":")) {
			const parts = raw.split(":");
			id = parts[0] ?? "";
			description = [description, parts[1] ?? ""];
		}
		const own = this.own(j);
		const name = id.trim();
		const nameRange = {
			start: own.start,
			end: own.start + name.length
		};
		const node = this.stateNode(from, name, nameRange, scope);
		node.description = Array.isArray(description) ? description.join(":") : description;
		doc.nodes.push(node);
		this.st.statement("state", node.range);
		const item = {
			stmt: "state",
			id,
			type: "default",
			description,
			ast: node.id,
			range: node.range
		};
		if (markdownString(descr)) item.markdown = true;
		doc.items.push(item);
	}
	/** `… { document }`: the `{` is the current token. */
	composite(scope, doc, from, name, nameTok, descr) {
		const open = this.i++;
		const depth = (scope?.depth ?? 0) + 1;
		const nameRange = this.own(nameTok);
		if (name !== "") this.symbol(name, "state", nameRange);
		const node = {
			id: this.ids.subgraph(name),
			type: "Composite",
			range: this.range(from),
			name,
			nameRange,
			children: []
		};
		if (descr !== void 0) node.description = descr;
		const span = this.st.beginStatement("composite", node.range.start);
		const body = {
			items: [],
			nodes: []
		};
		if (depth > this.maxDepth) {
			this.st.diagnostics.error(LIMIT_CODES.maxDepth, `Composite states are nested ${depth} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`, this.own(open));
			this.skipBody();
		} else this.document({
			name,
			depth
		}, body);
		if (this.kind() === T.StructStop) this.i++;
		else {
			const opener = this.own(open);
			this.st.diagnostics.error("UNCLOSED_COMPOSITE", `Unclosed composite state: the \`{\` of \`${name}\` has no closing \`}\`. Add \`}\` after its last statement.`, opener, {
				expected: EXPECTED.names(STRUCT_STOP),
				related: [eofRelated(this.src)]
			});
		}
		node.range = this.span(from);
		this.st.endStatement(span, node.range.end);
		const split = splitRegions(name, body.nodes, body.items, this.regionCount);
		node.children = split.children;
		const item = {
			stmt: "state",
			id: name,
			type: "default",
			description: descr ?? "",
			doc: body.items,
			ast: node.id,
			range: node.range
		};
		if (descr !== void 0 && markdownString(descr)) item.markdown = true;
		if (split.tail) item.tail = split.tail;
		doc.items.push(item);
		doc.nodes.push(node);
	}
	/** Past the body of a composite nested over the limit, to its `}`. */
	skipBody() {
		let depth = 0;
		for (;;) {
			const k = this.kind();
			if (k === Kind.EOF) return;
			if (k === T.StructStart) depth++;
			else if (k === T.StructStop) {
				if (depth === 0) return;
				depth--;
			}
			this.i++;
		}
	}
	/** `note left of A : …`, `note right of A … end note`, `note "…" as N`. */
	note(scope, doc) {
		const from = this.i++;
		this.tested(NOTE_AFTER);
		const k = this.kind();
		if (k === T.NoteText) {
			const text = this.text(this.i++).trim();
			this.expect(AS);
			const j = this.expect(ID_ONLY);
			const node = {
				id: this.ids.statement("note"),
				type: "Note",
				range: this.span(from),
				target: this.text(j).trim(),
				text,
				floating: true
			};
			doc.nodes.push(node);
			doc.items.push(NOOP);
			this.st.statement("note", node.range);
			this.st.diagnostics.warning("FLOATING_NOTE", "A note with `as` is not attached to a state and is not drawn: write `note left of <state>` or `note right of <state>`.", node.range);
			return;
		}
		if (k !== T.LeftOf && k !== T.RightOf) this.fail(NOTE_AFTER);
		const position = this.text(this.i++).trim();
		const j = this.expect(ID_ONLY);
		const target = this.text(j).trim();
		if (this.kind() === Kind.Error) {
			const r = this.own(from);
			this.st.diagnostics.error("UNCLOSED_NOTE", `Unclosed note: the note on \`${target}\` has no text. Write it after \`:\` on the same line, or on the lines after it and end it with \`end note\`.`, r, eofNote(this.src, this.where()));
			throw STOP;
		}
		const t = this.expect(NOTE_TEXT);
		const text = this.text(t).trim();
		const noteId = this.ids.statement("note");
		const mention = this.stateNode(j, target, this.own(j), scope);
		mention.range = this.own(j);
		const node = {
			id: noteId,
			type: "Note",
			range: this.span(from),
			target,
			side: position === "left of" ? "left" : "right",
			text,
			children: [mention]
		};
		doc.nodes.push(node);
		this.st.statement("note", node.range);
		doc.items.push({
			stmt: "state",
			id: target,
			type: void 0,
			note: {
				position,
				text,
				ast: noteId
			},
			ast: mention.id,
			range: mention.range
		});
	}
	/**
	* `mermaid id["Title"] {` body `}` (ADR-15): a state with the block's id, and the block in
	* the parse result. The body is one token; the host never reads it.
	*/
	embed(doc) {
		const from = this.i++;
		const j = this.expect(EMBED_ID);
		const name = this.text(j).trim();
		const nameRange = this.own(j);
		let title;
		this.tested(EMBED_AFTER_ID);
		if (this.kind() === T.EmbedTitle) title = this.text(this.i++).slice(1, -1).trim().replace(/^"(.*)"$/s, "$1");
		const open = this.expect(EMBED_OPEN);
		const body = this.expect(EMBED_BODY);
		const bodyRange = {
			start: this.tokens.start[body] ?? 0,
			end: this.tokens.end[body] ?? 0
		};
		this.tested(EMBED_END);
		if (this.kind() !== T.EmbedEnd) {
			const opener = {
				start: this.range(from).start,
				end: this.own(open).end
			};
			this.st.diagnostics.error("UNCLOSED", `Unclosed block: the \`mermaid ${name}\` block has no closing \`}\`. Add \`}\` on its own line to close it.`, opener, {
				expected: EXPECTED.names(EMBED_END),
				related: [eofRelated(this.src)]
			});
			throw STOP;
		}
		this.i++;
		this.symbol(name, "state", nameRange);
		const range = this.span(from);
		const node = {
			id: this.ids.node(name),
			type: "Embed",
			range,
			name,
			nameRange,
			bodyRange
		};
		if (title) node.title = title;
		doc.nodes.push(node);
		this.st.statement("embed", range);
		doc.items.push({
			stmt: "state",
			id: name,
			type: "default",
			description: "",
			ast: node.id,
			range: nameRange,
			embed: this.block(name, title)
		});
		this.embeds.push({
			id: name,
			...title ? { title } : {},
			text: this.src.slice(bodyRange.start, bodyRange.end),
			offset: bodyRange.start
		});
	}
	/** A block's model record, kept by id for a fold (#670). */
	block(name, title) {
		const rec = title ? { title } : {};
		if (!this.blocks.has(name)) this.blocks.set(name, rec);
		return rec;
	}
	/** `id@{ view: collapsed }` (#670): folds block `id` (at `at`), checked once all is read. */
	fold(from, at) {
		const k = this.i++;
		if (foldData(this.text(k), this.own(k), this.report)) this.folds.push({
			id: this.text(from).trim(),
			range: at
		});
		this.st.statement("fold", this.span(from));
	}
	report = (code, message, range) => void this.st.diagnostics.error(code, message, range);
	/** `click A "url" "tooltip"` / `click A href "url"`, then a line break. */
	click(doc) {
		const from = this.i++;
		const j = this.expect(ID_KINDS);
		const name = this.text(j).trim();
		this.symbol(name, "state", this.own(j));
		const id = {
			stmt: "state",
			id: name,
			type: "default",
			description: "",
			ast: "",
			range: this.own(j)
		};
		this.tested(CLICK_ACTION);
		let url;
		let tooltip = "";
		if (this.kind() === T.Href) {
			this.i++;
			url = this.text(this.expect(STRING));
		} else {
			url = this.text(this.expect(STRING));
			tooltip = this.text(this.expect(STRING));
		}
		this.expect(NL);
		const node = this.simple("Click", from, [name]);
		doc.items.push({
			stmt: "click",
			id,
			url,
			tooltip,
			ast: node.id
		});
		doc.nodes.push(node);
		this.clicks.push([name, node.range]);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/parser/detect.js
/**
* State detection, as v12's one state detector (`stateDetector-V2`, `/^\s*stateDiagram/`) saw
* the text: after the front matter, with directives and `%%` comments removed. Both
* `stateDiagram` and `stateDiagram-v2` go to the one diagram (D101).
*/
function detectState(src) {
	return src.startsWith("stateDiagram", diagramStart(src, preprocess(src)));
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/render/shapes.js
const STATE_RADIUS = 5;
const END_STROKE = 2;
const END_DOT = 5 / 14;
/** Draws a node's shape (not its labels) centred on (0, 0). */
function drawShape(w, view, paint) {
	const { w: width, h: height } = view;
	const x = -width / 2;
	const y = -height / 2;
	switch (view.shape) {
		case "start":
			w.outline("mark", "circle", {
				class: "state-start",
				cx: 0,
				cy: 0,
				r: width / 2,
				...paint.solid,
				filter: paint.shape.filter
			});
			return;
		case "end":
			w.outline("mark", "circle", {
				class: "state-end",
				cx: 0,
				cy: 0,
				r: width / 2,
				...paint.shape,
				stroke: paint.ring,
				"stroke-width": END_STROKE
			});
			w.outline("mark", "circle", {
				class: "end-state-inner",
				cx: 0,
				cy: 0,
				r: width * END_DOT / 2,
				fill: paint.line.stroke,
				stroke: paint.shape.stroke,
				"stroke-width": END_STROKE
			});
			return;
		case "choice": {
			const s = width / 2;
			drawPoly(w, "mark", [
				0,
				-s,
				s,
				0,
				0,
				s,
				-s,
				0
			], paint.choiceRadius, paint.shape);
			return;
		}
		case "fork":
		case "join":
			w.outline("mark", "rect", {
				class: "fork-join",
				x,
				y,
				width,
				height,
				...paint.solid
			});
			return;
		case "note":
			w.outline("node", "rect", {
				x,
				y,
				width,
				height,
				...paint.shape
			});
			return;
		case "state":
		case "described": w.outline("node", "rect", {
			x,
			y,
			width,
			height,
			rx: STATE_RADIUS,
			...paint.shape
		});
	}
}
/**
* A described state's labels: its title (the first description) at the top, a divider, and the
* other description lines below, as v12 `rectWithTitle` stacks them.
*/
function drawDescribed(w, view, sm, paint, text) {
	const top = -view.h / 2 + sm.statePad.y;
	const rule = top + view.label.height + sm.descGap / 2;
	w.label(view.label, 0, top + view.label.height / 2, {
		class: "state-title",
		...text
	});
	w.outline("divider", "line", {
		class: "divider",
		x1: -view.w / 2,
		y1: rule,
		x2: view.w / 2,
		y2: rule,
		...paint.line
	});
	const rows = view.rows;
	w.label(rows, 0, rule + sm.descGap / 2 + rows.height / 2, {
		class: "state-description",
		...text
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/render/render.js
const NOTE_DASH = "5";
const DIVIDER_DASH = "10 10";
/**
* Whether a state has a class or a style, other than one whose every declaration the style check
* dropped (a misspelt colour, #1195). `declares` holds the classes that have declarations.
*/
function isStyled(st, declares, s) {
	if (st.classes.length === 0 && st.styles.length === 0) return false;
	const given = st.styles.length > 0 || st.classes.some((c) => declares.has(c));
	const kept = s.views.get(st.id)?.style;
	if (!given || !kept) return true;
	return Object.keys(kept.shape).length > 0 || Object.keys(kept.text).length > 0;
}
/**
* Per-composite palette colour (v12 `colorSlotFor`, `state/styles.js` `genColor`). On only when
* the theme carries a non-empty `borderColorArray`, never by theme name (D152), and not where
* the theme turns it off (`stateCompositePalette`, D909): composites then take the box colours. Each composite
* takes the next slot in declaration order; a styled one (`class`, `:::`, `style`) spends its
* slot but is not painted; its regions share its slot. The fill comes from `bkgColorArray`
* only when that is not empty, so `redux-dark-color` colours borders only.
*/
function compositeSlots(theme, model, s) {
	const slots = /* @__PURE__ */ new Map();
	if (theme.value("stateCompositePalette") === "false") return slots;
	const slotOf = paletteSlots(theme);
	const declares = new Set(model.classes.filter((c) => c.styles.length > 0).map((c) => c.id));
	let next = 0;
	for (const st of model.states) {
		if (st.kind !== "composite") continue;
		const tint = slotOf(next++);
		if (!tint) return slots;
		if (isStyled(st, declares, s)) continue;
		slots.set(st.id, tint);
		for (const r of s.regions.get(st.id) ?? []) slots.set(r, tint);
	}
	return slots;
}
function paints(theme, model, s) {
	const node = {
		head: arrowheads(theme),
		font: theme.font(),
		fontSize: theme.length("fontSize"),
		strokeWidth: theme.length("strokeWidth"),
		fill: theme.color("stateBkg"),
		border: theme.outline("nodeBorder"),
		plainBorder: theme.color("nodeBorder"),
		text: theme.color("stateLabelColor"),
		transition: theme.color("transitionColor"),
		line: theme.color("lineColor"),
		lineOutline: theme.outline("lineColor"),
		arrow: theme.color("arrowheadColor"),
		shadow: theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow"),
		choiceRadius: theme.number("stateChoiceRadius")
	};
	const composite = s.groups.length > 0 ? {
		title: theme.color("compositeTitleBackground"),
		body: theme.color("compositeBackground"),
		alt: theme.color("altBackground"),
		text: theme.color("compositeTitleColor"),
		radius: theme.number("radius")
	} : void 0;
	const note = s.nodes.some((v) => v.shape === "note") ? {
		fill: theme.color("noteBkgColor"),
		stroke: theme.outline("noteBorderColor"),
		text: theme.color("noteTextColor")
	} : void 0;
	const labelPaint = s.edges.some((e) => e.label.width > 0) ? {
		fill: theme.color("stateEdgeLabelBackground"),
		text: theme.color("transitionLabelColor")
	} : void 0;
	const folded = s.nodes.some((v) => v.block === "folded") ? {
		ink: theme.color("nodeBorder"),
		muted: theme.color("mutedBorder")
	} : void 0;
	const embed = s.nodes.some((v) => v.block === "embed") ? {
		panel: theme.color("embedBkg"),
		radius: theme.number("radius"),
		frame: theme.value("stateEmbedFrameBkg") === "currentColor" ? void 0 : theme.color("stateEmbedFrameBkg")
	} : void 0;
	return {
		...node,
		composite,
		note,
		folded,
		embed,
		edgeLabel: labelPaint,
		slots: compositeSlots(theme, model, s)
	};
}
/** Writes the whole `<svg>` document for a laid-out state diagram. */
function renderState(model, layout, ctx, w) {
	const full = completeLayout(model, layout, ctx);
	const s = full.state;
	const units = ctx.units ?? pxProfile;
	const scene = {
		w,
		layout: full,
		s,
		sm: stateMetrics(units),
		titlePad: units.builder.titlePad,
		ctx,
		paint: paints(ctx.theme, model, s),
		warn: (warning) => ctx.warn(warning)
	};
	const title = placeTitle(model.title, layout.width, ctx.config.state?.titleTopMargin ?? 25, ctx, 18);
	const ink = title && ctx.theme.color("textColor");
	openRoot(scene, model, titledViewBox(layout, title, 8));
	drawClusters(scene);
	w.open("g", {
		class: "edgePaths",
		fill: "none",
		stroke: scene.paint.transition,
		"stroke-width": scene.paint.strokeWidth,
		"stroke-linecap": "round"
	});
	for (const e of s.edges) drawEdge(scene, e);
	w.close();
	w.open("g", { class: "edgeLabels" });
	if (scene.paint.edgeLabel) for (const e of s.edges) drawEdgeLabel(scene, e);
	w.close();
	const links = /* @__PURE__ */ new Map();
	for (const l of model.links) links.set(l.id, l);
	w.open("g", {
		class: "nodes",
		fill: scene.paint.text
	});
	for (const view of s.nodes) drawNode(scene, view, view.state && links.get(view.state.id));
	w.close();
	if (title && ink) w.label(title.label, title.x, title.y, {
		class: "statediagramTitleText",
		fill: ink,
		"font-size": 18
	});
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1). */
function openRoot({ w, ctx, paint }, model, viewBox) {
	openSvgRoot(w, ctx, {
		name: "state statediagram",
		roleDescription: "stateDiagram",
		viewBox,
		maxWidth: ctx.config.state?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": paint.font,
			"font-size": paint.fontSize
		}
	});
}
/** Composites and their regions, outermost first, then the dividers between regions. */
function drawClusters(scene) {
	const { w, s } = scene;
	w.open("g", { class: "clusters" });
	for (const g of s.groups) if (g.region) drawRegion(scene, g);
	else drawComposite(scene, g);
	w.close();
}
/**
* A composite as v12 `roundedWithTitle` drew it: an outer rounded rect whose top shows as the
* title band, and an inner rect for the body below the title. A composite nested in an odd
* number of scopes is `statediagram-cluster-alt`, with the alternate body fill.
*/
function drawComposite({ w, layout, ctx, paint, titlePad }, g) {
	const box = layout.groups.get(g.id);
	const c = paint.composite;
	if (!box) return;
	const slot = paint.slots.get(g.id);
	const alt = g.depth % 2 === 1;
	const left = box.x - box.width / 2;
	const top = box.y - box.height / 2;
	const bottom = top + box.height;
	const band = Math.min(bottom, box.title.y + g.label.height / 2 + titlePad / 4);
	w.open("g", {
		class: "statediagram-state statediagram-cluster" + (alt ? " statediagram-cluster-alt" : "") + cls(g.state?.classes ?? []),
		"data-id": g.id,
		"data-ast": g.ast,
		"data-color-id": slot?.id
	});
	const stroke = slot?.stroke ?? paint.border;
	w.outline("part", "rect", {
		class: "outer",
		x: left,
		y: top,
		width: box.width,
		height: box.height,
		rx: c.radius,
		fill: slot?.fill ?? c.title,
		stroke,
		"stroke-width": paint.strokeWidth,
		filter: paint.shadow,
		...g.style.shape
	});
	w.outline("part", "rect", {
		class: "inner",
		x: left,
		y: band,
		width: box.width,
		height: bottom - band,
		fill: alt ? c.alt : c.body,
		stroke,
		"stroke-width": paint.strokeWidth,
		...g.style.shape
	});
	const fill = g.style.shape.fill;
	w.label(g.label, box.title.x, box.title.y, {
		class: "cluster-label",
		fill: fill && ctx.theme.ink(fill) || c.text,
		...g.style.text
	});
	const divider = slot?.stroke ?? paint.plainBorder;
	for (const d of layout.dividers) {
		if (d.composite !== g.id) continue;
		w.outline("divider", "line", {
			class: "divider",
			x1: d.x1,
			y1: d.y1,
			x2: d.x2,
			y2: d.y2,
			stroke: divider,
			"stroke-width": paint.strokeWidth,
			"stroke-dasharray": DIVIDER_DASH
		});
	}
	w.close();
}
/**
* A concurrency region: its frame, with no border and no fill (the dividers separate regions, and
* the composite's body shows through). It carries its composite's palette slot.
*/
function drawRegion({ w, layout, paint }, g) {
	const box = layout.groups.get(g.id);
	if (!box) return;
	const slot = paint.slots.get(g.id);
	w.open("g", {
		class: "statediagram-state statediagram-cluster statediagram-region",
		"data-id": g.id,
		"data-ast": g.ast,
		"data-color-id": slot?.id
	});
	w.outline("group", "rect", {
		class: "region",
		x: box.x - box.width / 2,
		y: box.y - box.height / 2,
		width: box.width,
		height: box.height,
		fill: "none",
		stroke: "none"
	});
	w.close();
}
/**
* A transition: its path and a point arrowhead. A note's connector is dashed, with no
* arrowhead and no `data-ast` (the note element carries the note's AST id, R-PARSE-8).
*/
function drawEdge({ w, layout, s, paint }, e) {
	const route = layout.edges.get(e.id);
	w.open("g", {
		class: e.note ? "transition note-edge edge-thickness-normal edge-pattern-dashed" : "transition edge-thickness-normal edge-pattern-solid",
		"data-id": e.id,
		"data-ast": e.note ? void 0 : e.ast
	});
	if (route && route.points.length > 1) {
		const path = routePath(w, route.points, route.curve ?? (e.source === e.target ? "rounded" : s.curve), 0, e.note ? 0 : markerTrim("arrow_point", paint.head), route.radius);
		w.outline("edge", "path", {
			d: path.d,
			"stroke-dasharray": e.note ? NOTE_DASH : void 0,
			"stroke-linecap": e.note ? "butt" : void 0
		});
		if (!e.note) {
			const end = {
				x: path.ex,
				y: path.ey,
				dx: path.edx,
				dy: path.edy
			};
			marker(w, "arrow_point", end, { fill: paint.arrow }, paint.head);
		}
	}
	w.close();
}
/** A transition's label as a tag, bordered in the transitions' line colour (D626, D627). */
function drawEdgeLabel({ w, layout, ctx, paint }, e) {
	const at = layout.edges.get(e.id)?.label;
	if (!at || e.label.width === 0) return;
	const { fill, text } = paint.edgeLabel;
	edgeLabel(w, e.label, at, e.id, {
		fill,
		stroke: paint.transition,
		text: { fill: text },
		patch: (ctx.units ?? pxProfile).builder.labelPatch
	});
}
function nodeClass(view) {
	if (view.shape === "note") return "node statediagram-note";
	if (view.shape === "start" || view.shape === "end") return "node default";
	if (view.block) return (view.block === "folded" ? "node embed folded" : "node embed") + cls(view.state?.classes ?? []);
	return "node statediagram-state" + cls(view.state?.classes ?? []);
}
/** A block is one image to assistive technology, named by its title (ADR-15). */
function blockAria(view) {
	if (!view.block) return {};
	return {
		role: "img",
		"aria-label": view.state?.title || view.id
	};
}
/**
* The view as drawn in its layout box: a state or a note the layout grew (TALA, D785) is drawn
* at the box's size. The pseudo-states are symbols of a fixed size and keep theirs.
*/
function grown(view, box) {
	if (view.shape !== "state" && view.shape !== "described" && view.shape !== "note") return view;
	const frame = grownBox({
		width: view.w,
		height: view.h
	}, box);
	return frame.width === view.w && frame.height === view.h ? view : {
		...view,
		w: frame.width,
		h: frame.height
	};
}
function drawNode(scene, view, link) {
	const { w, layout, ctx, paint, warn } = scene;
	const box = layout.nodes.get(view.id);
	if (!box) return;
	w.open("g", {
		class: nodeClass(view),
		"data-id": view.id,
		"data-ast": view.ast,
		transform: translate(box.x, box.y),
		...blockAria(view)
	});
	if (link?.tooltip) textElement(w, "title", link.tooltip);
	const href = link ? checkUrl(link.url, {
		securityLevel: ctx.securityLevel ?? "strict",
		linkSchemes: ctx.linkSchemes,
		warn
	}) : void 0;
	if (href) w.open("a", {
		href,
		target: checkLinkTarget("_blank", warn)
	});
	if (view.block) {
		const size = {
			width: view.w,
			height: view.h
		};
		if (view.block === "folded") {
			const frame = {
				fill: "none",
				stroke: paint.border,
				"stroke-width": paint.strokeWidth,
				...view.style.shape
			};
			const fold = view.fold;
			const marks = {
				frame,
				mark: frame.stroke ?? paint.border,
				...paint.folded
			};
			drawFolded(w, size, view.label, fold.label, fold.type.length, {
				...marks,
				title: view.style.text
			});
		} else {
			const { panel, radius, frame: frameFill } = paint.embed;
			const frame = {
				rx: radius > 0 ? radius : void 0,
				fill: frameFill ?? paint.fill,
				stroke: paint.border,
				"stroke-width": paint.strokeWidth,
				filter: paint.shadow,
				...view.style.shape
			};
			const y = drawFramed(w, size, view.label.height, view.embed ?? null, frame, panel);
			if (view.label.height > 0) {
				const fill = view.style.shape.fill;
				const text = fill ? {
					fill: ctx.theme.ink(fill),
					...view.style.text
				} : view.style.text;
				w.label(view.label, 0, y, text);
			}
		}
	} else drawState(scene, grown(view, box));
	if (href) w.close();
	w.close();
}
/** A state's, pseudo-state's or note's shape and label. */
function drawState({ w, sm, ctx, paint }, view) {
	const note = view.shape === "note" ? paint.note : void 0;
	const shape = {
		fill: note?.fill ?? paint.fill,
		stroke: note?.stroke ?? paint.border,
		"stroke-width": paint.strokeWidth,
		filter: view.shape === "fork" || view.shape === "join" ? void 0 : paint.shadow,
		...view.style.shape
	};
	const solid = {
		fill: paint.line,
		stroke: paint.lineOutline,
		...view.style.shape
	};
	const shapePaint = {
		shape,
		solid,
		ring: solid.fill === paint.line ? paint.lineOutline : solid.fill,
		line: {
			stroke: shape.stroke === paint.border ? paint.plainBorder : shape.stroke,
			"stroke-width": shape["stroke-width"]
		},
		choiceRadius: paint.choiceRadius
	};
	drawShape(w, view, shapePaint);
	const fill = view.style.shape.fill;
	const text = {
		fill: fill ? ctx.theme.ink(fill) : note?.text,
		...view.style.text
	};
	if (view.shape === "described") drawDescribed(w, view, sm, shapePaint, text);
	else w.label(view.label, 0, 0, text);
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178): state names and
* descriptions, transition labels and notes, as written. A state with several descriptions is
* titled by the first and lists the rest below it as one label. Links are not labels.
*/
function stateLabels(model) {
	return [
		...model.states.flatMap((s) => [
			s.id,
			...s.descriptions,
			...rowsOf(s.descriptions)
		]),
		...model.transitions.map((t) => t.label),
		...model.notes.map((n) => n.text)
	];
}
/** The rows of a state with several descriptions: every one after the title, as one label. */
const rowsOf = (descriptions) => descriptions.length > 1 ? [descriptions.slice(1).join("\n")] : [];
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("compositeBackground cbg color - compositeTitleBackground ctb color - altBackground alb color - stateLabelColor stx color - compositeTitleColor ctc color - stateEdgeLabelBackground seb color - stateEdgeLabelColor sel color - stateBkg sbg color - transitionColor trc color - transitionLabelColor tlc color - stateCompositePalette scp flag - stateChoiceRadius scr length - stateEmbedFrameBkg sef color -");
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/theme/table.js
/**
* State's theme table (`DiagramPlugin.theme`, D331, spec #414 T3): its composite state fills by
* family.
*/
const V12_SHAPES = {
	stateCompositePalette: true,
	stateChoiceRadius: 0
};
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/plugin.js
/**
* The state diagram plugin (DESIGN §12.1): `stateDiagram` and `stateDiagram-v2`, one renderer
* (D101). `parse` takes the whole source (front matter included); `layout` measures and lays
* out (#144); `render` writes the whole `<svg>` document into the writer (#146). Registered by
* the package's `mermaid` manifest (#148); `configDefaults` are the `state` section's v12 defaults.
*/
const state = {
	id: "state",
	aliases: ["stateDiagram", "stateDiagram-v2"],
	formats: ["svg", "ascii"],
	layoutKind: "graph",
	configDefaults: stateConfigDefaults,
	detector: (text) => detectState(text),
	parse: (text, ctx) => {
		const caps = ctx.limits ?? resolveLimits(ctx.config);
		return parseState(text, {
			preprocessed: ctx.preprocessed,
			maxEdges: caps.maxEdges,
			maxNodes: caps.maxNodes,
			maxDepth: caps.maxDepth
		});
	},
	labels: stateLabels,
	layout: (model, ctx) => layoutState(model, ctx),
	render: (model, layout, ctx, w) => renderState(model, layout, ctx, w),
	theme: {
		vars: THEME_VARIABLE_TABLE,
		rules: { light: {
			compositeBackground: "canvasBkg",
			compositeTitleBackground: "mainBkg",
			altBackground: "inline(nestedBkg)",
			stateLabelColor: "nodeTextColor",
			compositeTitleColor: "titleColor",
			stateEdgeLabelBackground: "edgeLabelBackground",
			stateEdgeLabelColor: "contrast(stateEdgeLabelBackground, textColor, contrast(stateEdgeLabelBackground, #000000, #ffffff))",
			stateBkg: "mainBkg",
			transitionColor: "lineColor",
			transitionLabelColor: "stateEdgeLabelColor"
		} },
		families: {
			classic: {
				tokens: V12_SHAPES,
				rules: {
					compositeTitleBackground: "canvasNodeBkg",
					stateLabelColor: "primaryTextColor",
					compositeTitleColor: "stateLabelColor"
				}
			},
			redux: {
				tokens: V12_SHAPES,
				values: {
					compositeTitleBackground: "#f9f9fb",
					altBackground: "#f9f9fb"
				},
				dark: { values: {
					compositeBackground: "#16141f",
					compositeTitleBackground: "#16141f",
					altBackground: "#16141f"
				} }
			},
			indigo: {
				fallback: "redux",
				tokens: {
					stateCompositePalette: false,
					stateChoiceRadius: 2
				},
				rules: { stateEmbedFrameBkg: "embedBkg" },
				values: { compositeTitleBackground: "#f0f1fe" },
				dark: { values: { compositeTitleBackground: "#16141f" } }
			},
			neo: {
				tokens: V12_SHAPES,
				values: { altBackground: "#f0f0f0" },
				dark: { values: { altBackground: "#404040" } }
			}
		}
	}
};
export { state };
