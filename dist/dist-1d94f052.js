import { d as resolveLimits, n as LIMIT_CODES, s as checkLimit, t as DEFAULT_LIMITS } from "./limits-ae4e8715.js";
import { a as sequenceMetrics, i as walk, n as REVERSE_ARROWS, o as ARROW_HEADS, r as fontsOf, s as PARTICIPANT_KINDS, t as layoutSequence } from "./layout-376635fe.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { a as kindSet, i as inKindSet, n as TRIVIA } from "./cursor-394d3dd4.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { c as ParseState, l as Probe, n as cook, s as sourceView } from "./source-view-4c83cce3.js";
import { n as skipTo, t as significantTokens } from "./view-72e02ac1.js";
import { a as eofNote, c as idEscaper, r as STOP } from "./support-37177b07.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { a as isLineEnd, n as codePointEnd } from "./chars-7c544850.js";
import { a as isWord, i as isSpace, n as isDigit } from "./word-space-9a1d88ed.js";
import { i as lowerCode } from "./state-lexer-87c41153.js";
import { t as KeepTextLexer } from "./state-helpers-81c2182a.js";
import { n as decodePlaceholders } from "./support-4e1e1558.js";
import { d as isYamlMap, i as parseYaml } from "./frontmatter-cbd7b7ed.js";
import { s as quoteFound, t as OffsetTokenParser } from "./document-2487827c.js";
import { l as checkCssColor } from "./style-6f851805.js";
import { c as paletteSlots, n as centreX, r as centreY, s as openSvgRoot } from "./document-186fb429.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
const T = {
	/** `sequenceDiagram`. */
	SD: 16,
	Num: 17,
	ConfigStart: 18,
	ConfigContent: 19,
	ConfigEnd: 20,
	Actor: 21,
	/** jison's `INVALID` token (a bad id, or a character no rule takes). Not a lexical error. */
	Invalid: 22,
	Box: 23,
	Participant: 24,
	/** The `actor` keyword (jison `participant_actor`). */
	ParticipantActor: 25,
	Create: 26,
	Destroy: 27,
	As: 28,
	Loop: 29,
	Rect: 30,
	Opt: 31,
	Alt: 32,
	Else: 33,
	Par: 34,
	ParOver: 35,
	And: 36,
	Critical: 37,
	Option: 38,
	Break: 39,
	RestOfLine: 40,
	End: 41,
	LeftOf: 42,
	RightOf: 43,
	Links: 44,
	Link: 45,
	Properties: 46,
	Details: 47,
	Over: 48,
	Note: 49,
	Activate: 50,
	Deactivate: 51,
	/** `title …` to the end of the line, one token. */
	Title: 52,
	/** `title: …` to the end of the line, one token. */
	LegacyTitle: 53,
	AccTitle: 54,
	AccTitleValue: 55,
	AccDescr: 56,
	AccDescrValue: 57,
	/** `accDescr {` (jison returns no token for it). */
	AccDescrMultiline: 58,
	AccDescrMultilineValue: 59,
	/** The `}` closing `accDescr {` (jison returns no token for it). */
	AccDescrMultilineEnd: 60,
	Autonumber: 61,
	Off: 62,
	Comma: 63,
	/** `;`: a statement separator (jison `NEWLINE`). */
	Semi: 64,
	SolidArrow: 65,
	BidirectionalSolidArrow: 66,
	DottedArrow: 67,
	BidirectionalDottedArrow: 68,
	SolidOpenArrow: 69,
	DottedOpenArrow: 70,
	SolidCross: 71,
	DottedCross: 72,
	SolidPoint: 73,
	DottedPoint: 74,
	SolidArrowTopDotted: 75,
	SolidArrowBottomDotted: 76,
	StickArrowTopDotted: 77,
	StickArrowBottomDotted: 78,
	SolidArrowTopReverseDotted: 79,
	SolidArrowBottomReverseDotted: 80,
	StickArrowTopReverseDotted: 81,
	StickArrowBottomReverseDotted: 82,
	SolidArrowTop: 83,
	SolidArrowBottom: 84,
	StickArrowTop: 85,
	StickArrowBottom: 86,
	SolidArrowTopReverse: 87,
	SolidArrowBottomReverse: 88,
	StickArrowTopReverse: 89,
	StickArrowBottomReverse: 90,
	/** `:` and the message text after it, to `#`, `;` or the line end. */
	Txt: 91,
	Plus: 92,
	Minus: 93,
	/** `()`: a central connection. */
	Parens: 94,
	/**
	* The zero-width separator after an id that a `\s+as\s` lookahead sent to the alias state
	* when no `as` followed (jison's empty-match `NEWLINE`).
	*/
	AliasEnd: 95,
	/** jison's `<<EOF>>` `NEWLINE`: zero-width, at the end of the text. A separator. */
	Eof: 96
};
T.SD, T.Num, T.ConfigStart, T.ConfigContent, T.ConfigEnd, T.Actor, T.Invalid, T.Box, T.Participant, T.ParticipantActor, T.Create, T.Destroy, T.As, T.Loop, T.Rect, T.Opt, T.Alt, T.Else, T.Par, T.ParOver, T.And, T.Critical, T.Option, T.Break, T.RestOfLine, T.End, T.LeftOf, T.RightOf, T.Links, T.Link, T.Properties, T.Details, T.Over, T.Note, T.Activate, T.Deactivate, T.Title, T.LegacyTitle, T.AccTitle, T.AccTitleValue, T.AccDescr, T.AccDescrValue, T.AccDescrMultilineValue, T.Autonumber, T.Off, T.Comma, T.Semi, T.SolidArrow, T.BidirectionalSolidArrow, T.DottedArrow, T.BidirectionalDottedArrow, T.SolidOpenArrow, T.DottedOpenArrow, T.SolidCross, T.DottedCross, T.SolidPoint, T.DottedPoint, T.SolidArrowTopDotted, T.SolidArrowBottomDotted, T.StickArrowTopDotted, T.StickArrowBottomDotted, T.SolidArrowTopReverseDotted, T.SolidArrowBottomReverseDotted, T.StickArrowTopReverseDotted, T.StickArrowBottomReverseDotted, T.SolidArrowTop, T.SolidArrowBottom, T.StickArrowTop, T.StickArrowBottom, T.SolidArrowTopReverse, T.SolidArrowBottomReverse, T.StickArrowTopReverse, T.StickArrowBottomReverse, T.Txt, T.Plus, T.Minus, T.Parens, T.AliasEnd, T.Eof, Kind.Newline, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/lexer.js
/**
* Sequence lexer: a state machine mirroring the start conditions and rule order of v12's
* `sequenceDiagram.jison` (parser-method §1), modelled on the flowchart lexer:
* - it lexes the text v12 lexed, with comments and directives cut out ({@link sourceView}), and
*   maps each token back to its range in the source, which is never rewritten. A token that
*   runs over a removed span is one token whose range covers it;
* - comments and directives are trivia tokens, each with its own range, in source order; so
*   are the `#`, `%` and `x%%` comments the jison lexer skipped;
* - where jison threw (no rule matched), an `Error` token is written and lexing carries on in
*   the initial state (for recovery).
*
* jison facts it reproduces: the first rule in order wins (no longest match); the lexer is
* case-insensitive (ASCII letters only); keyword literals end in `\b`; `\n` in a rule is LF
* only, while `\s` and `trim()` take every line terminator. Every scan is linear in the text
* it consumes (R-PARSE-7).
*/
const S = {
	INITIAL: 0,
	ID: 1,
	ALIAS: 2,
	LINE: 3,
	CONFIG: 4,
	acc_title: 5,
	acc_descr: 6,
	acc_descr_multiline: 7,
	ARROW_END: 8
};
/** Start condition names by number, for the probe's lexer mode. */
const S_NAMES = [
	"INITIAL",
	"ID",
	"ALIAS",
	"LINE",
	"CONFIG",
	"acc_title",
	"acc_descr",
	"acc_descr_multiline",
	"ARROW_END"
];
/** What a keyword rule does after its literal. */
const B = {
	/** `\b`: the next character is not a word character. */
	Word: 0,
	/** `(?=[ \t]+[^/\\+()<>:\n,;\s-])`: the menu keywords `links`, `link`, … */
	Menu: 1
};
const kw = (word, kind, begin = -1, boundary = B.Word) => ({
	word,
	kind,
	begin,
	boundary
});
/** The INITIAL keyword literals, in rule order (built once). */
const KEYWORDS$1 = [
	kw("box", T.Box, S.LINE),
	kw("participant", T.Participant, S.ID),
	kw("actor", T.ParticipantActor, S.ID),
	kw("create", T.Create),
	kw("destroy", T.Destroy, S.ID),
	kw("loop", T.Loop, S.LINE),
	kw("rect", T.Rect, S.LINE),
	kw("opt", T.Opt, S.LINE),
	kw("alt", T.Alt, S.LINE),
	kw("else", T.Else, S.LINE),
	kw("par", T.Par, S.LINE),
	kw("par_over", T.ParOver, S.LINE),
	kw("and", T.And, S.LINE),
	kw("critical", T.Critical, S.LINE),
	kw("option", T.Option, S.LINE),
	kw("break", T.Break, S.LINE),
	kw("end", T.End),
	kw("left of", T.LeftOf),
	kw("right of", T.RightOf),
	kw("links", T.Links, -1, B.Menu),
	kw("link", T.Link, -1, B.Menu),
	kw("properties", T.Properties, -1, B.Menu),
	kw("details", T.Details, -1, B.Menu),
	kw("over", T.Over),
	kw("note", T.Note),
	kw("activate", T.Activate, S.ID),
	kw("deactivate", T.Deactivate, S.ID)
];
/** The keywords after `title`/`accTitle`/`accDescr` in rule order. */
const LATE_KEYWORDS = [
	kw("sequencediagram", T.SD),
	kw("autonumber", T.Autonumber),
	kw("off", T.Off)
];
/** The arrow literals, in rule order (jison rules 61–86). `x` matches either case. */
const ARROWS = [
	["->>", T.SolidArrow],
	["<<->>", T.BidirectionalSolidArrow],
	["-->>", T.DottedArrow],
	["<<-->>", T.BidirectionalDottedArrow],
	["->", T.SolidOpenArrow],
	["-->", T.DottedOpenArrow],
	["-x", T.SolidCross],
	["--x", T.DottedCross],
	["-)", T.SolidPoint],
	["--)", T.DottedPoint],
	["--|\\", T.SolidArrowTopDotted],
	["--|/", T.SolidArrowBottomDotted],
	["--\\\\", T.StickArrowTopDotted],
	["--//", T.StickArrowBottomDotted],
	["/|--", T.SolidArrowTopReverseDotted],
	["\\|--", T.SolidArrowBottomReverseDotted],
	["//--", T.StickArrowTopReverseDotted],
	["\\\\--", T.StickArrowBottomReverseDotted],
	["-|\\", T.SolidArrowTop],
	["-|/", T.SolidArrowBottom],
	["-\\\\", T.StickArrowTop],
	["-//", T.StickArrowBottom],
	["/|-", T.SolidArrowTopReverse],
	["\\|-", T.SolidArrowBottomReverse],
	["//-", T.StickArrowTopReverse],
	["\\\\-", T.StickArrowBottomReverse]
];
/** First characters of {@link ARROWS}. */
const isArrowStart = (c) => c === 45 || c === 60 || c === 47 || c === 92;
/** Not in the generic ACTOR rule's first class `[^/\\+()<\->:\n,;]`. */
const isActorStop = (c) => c === 47 || c === 92 || c === 40 || c === 41 || isActorTailStop(c);
/** Not in the generic ACTOR rule's repeated class `[^+<\->:\n,;]`. */
const isActorTailStop = (c) => c === 43 || c === 60 || c === 45 || c === 62 || c === 58 || c === 10 || c === 44 || c === 59;
/** Not in the ID-state class `[^<>:\n,;@]`. */
const isIdStop = (c) => c === 60 || c === 62 || c === 58 || c === 10 || c === 44 || c === 59 || c === 64;
/** Not in `[^#\n;]` (TXT, `restOfLine`, `title`). */
const isLineStop = (c) => c === 35 || c === 10 || c === 59;
/** Not in the menu keywords' lookahead class `[^/\\+()<>:\n,;\s-]`. */
const isMenuStop = (c) => Number.isNaN(c) || isSpace(c) || c === 47 || c === 92 || c === 43 || c === 40 || c === 41 || c === 60 || c === 62 || c === 58 || c === 44 || c === 59 || c === 45;
/** A blank of `((?!\n)\s)`. */
const isLineBlank = (c) => c !== 10 && isSpace(c);
/** How v12's lexer read its text (see `StateLexerOptions`). */
const OPTIONS = {
	charsPerToken: 4,
	crlf: "keep",
	dropSpace: false
};
/**
* Lex the sequence body `src[from…]`. `view` comes from {@link sourceView}. With a `probe`, the
* start condition at the probe's offset is recorded as its mode.
*/
function lex(src, from, view, probe) {
	return new SequenceLexer(src, from, view, OPTIONS).run(probe, S_NAMES);
}
/**
* One lex. Offsets are into {@link text}, v12's text; {@link emit} maps them to the source.
* Each start condition is a method named after it.
*/
var SequenceLexer = class extends KeepTextLexer {
	/** One step: the rule that matches at {@link p}, or an Error token where none does. */
	step(c) {
		if (!this.rule(c)) {
			this.emit(Kind.Error, this.p, c === 10 ? this.p : codePointEnd(this.text, this.p));
			this.stack.length = 0;
			this.state = S.INITIAL;
		}
	}
	/** The token a rule matching the empty input at the end gives in the current state. */
	endKind() {
		switch (this.state) {
			case S.INITIAL: return T.Eof;
			case S.ALIAS: return T.AliasEnd;
			case S.LINE: return T.RestOfLine;
			case S.acc_title: return T.AccTitleValue;
			case S.acc_descr: return T.AccDescrValue;
			case S.acc_descr_multiline: return T.AccDescrMultilineValue;
			default: return -1;
		}
	}
	emit(kind, s, end, next = end) {
		super.emit(kind, s, end, next);
		return true;
	}
	/** Write `text[s, e)` trimmed (jison's `yytext.trim()`), and move past it. */
	trimmed(kind, s, e) {
		let a = s;
		let b = e;
		while (a < b && isSpace(this.text.charCodeAt(a))) a++;
		while (b > a && isSpace(this.text.charCodeAt(b - 1))) b--;
		return this.emit(kind, a, b, e);
	}
	/** The end of the run of `[^#\n;]` from `q`. */
	lineRun(q) {
		let j = q;
		while (j < this.n && !isLineStop(this.text.charCodeAt(j))) j++;
		return j;
	}
	/** `as` followed by `\s`, at `q` (the alias lookahead `\s+as\s`, after its blanks). */
	asAt(q) {
		return this.literal("as", q) && isSpace(this.text.charCodeAt(q + 2));
	}
	/** The rule of the current start condition that matches at {@link p}, if any. */
	rule(c) {
		switch (this.state) {
			case S.INITIAL: return this.initial(c);
			case S.ID: return this.id(c);
			case S.ALIAS: return this.alias(c);
			case S.LINE: return this.line(c);
			case S.CONFIG: return this.config(c);
			case S.acc_title:
			case S.acc_descr: return this.accValue();
			case S.ARROW_END: return this.arrowEnd(c);
			default: return this.accDescrMultiline(c);
		}
	}
	initial(c) {
		const { text, p } = this;
		if (c === 10) {
			let e = p + 1;
			while (text.charCodeAt(e) === 10) e++;
			return this.emit(Kind.Newline, p, e);
		}
		if (isSpace(c)) {
			this.p = this.spaces(p);
			return true;
		}
		if (c === 35 || c === 37 && text.charCodeAt(p + 1) !== 123 || c !== 125 && text.charCodeAt(p + 1) === 37 && text.charCodeAt(p + 2) === 37) return this.emit(Kind.Comment, p, this.lineEnd(p));
		if (this.num(c)) return true;
		if (this.keyword(KEYWORDS$1)) return true;
		if (this.titles(c)) return true;
		if (this.acc(c)) return true;
		if (this.keyword(LATE_KEYWORDS)) return true;
		if (c === 44) return this.emit(T.Comma, p, p + 1);
		if (c === 59) return this.emit(T.Semi, p, p + 1);
		if (this.actor(c)) return true;
		if (isArrowStart(c) && this.arrow()) return true;
		if (c === 58) return this.emit(T.Txt, p, this.lineRun(p + 1));
		if (c === 43) return this.emit(T.Plus, p, p + 1);
		if (c === 45) return this.emit(T.Minus, p, p + 1);
		if (c === 40 && text.charCodeAt(p + 1) === 41) return this.emit(T.Parens, p, p + 2);
		return this.emit(T.Invalid, p, p + 1);
	}
	/** `([0-9]+(\.[0-9]{1,2})?|\.[0-9]{1,2})(?=[ \n]+)` */
	num(c) {
		const { text, p } = this;
		let e = p;
		while (isDigit(text.charCodeAt(e))) e++;
		if (e === p && c !== 46) return false;
		if (text.charCodeAt(e) === 46 && isDigit(text.charCodeAt(e + 1))) {
			e += 2;
			if (isDigit(text.charCodeAt(e))) e++;
		} else if (e === p) return false;
		const d = text.charCodeAt(e);
		if (d !== 32 && d !== 10) return false;
		return this.emit(T.Num, p, e);
	}
	keyword(list) {
		const { text, p } = this;
		const c = lowerCode(text.charCodeAt(p));
		for (const k of list) {
			if (k.word.charCodeAt(0) !== c || !this.literal(k.word, p)) continue;
			const e = p + k.word.length;
			if (k.boundary === B.Word) {
				if (isWord(text.charCodeAt(e))) continue;
			} else {
				let j = e;
				while (text.charCodeAt(j) === 32 || text.charCodeAt(j) === 9) j++;
				if (j === e || isMenuStop(text.charCodeAt(j))) continue;
			}
			this.emit(k.kind, p, e);
			if (k.begin !== -1) this.pushState(k.begin);
			return true;
		}
		return false;
	}
	/** `title\s[^#\n;]+` and `title:\s[^#\n;]+`. */
	titles(c) {
		if (lowerCode(c) !== 116 || !this.literal("title", this.p)) return false;
		const q = this.p + 5;
		const colon = this.text.charCodeAt(q) === 58 ? 1 : 0;
		if (!isSpace(this.text.charCodeAt(q + colon))) return false;
		const after = q + colon + (this.raw.charCodeAt(q + colon) === 13 ? 2 : 1);
		const e = this.lineRun(after);
		if (e === after) return false;
		return this.emit(colon ? T.LegacyTitle : T.Title, this.p, e);
	}
	/** `accTitle\s*:\s*`, `accDescr\s*:\s*` and `accDescr\s*\{\s*`. */
	acc(c) {
		const { text, p } = this;
		if (lowerCode(c) !== 97) return false;
		const title = this.literal("acctitle", p);
		if (!title && !this.literal("accdescr", p)) return false;
		const j = this.spaces(p + 8);
		const d = text.charCodeAt(j);
		if (d === 58) {
			this.emit(title ? T.AccTitle : T.AccDescr, p, this.spaces(j + 1));
			this.pushState(title ? S.acc_title : S.acc_descr);
			return true;
		}
		if (title || d !== 123) return false;
		this.emit(T.AccDescrMultiline, p, j + 1, this.spaces(j + 1));
		this.pushState(S.acc_descr_multiline);
		return true;
	}
	/**
	* The generic ACTOR rule, trimmed: a run of the first class, then repeats of
	* `(?!arrow prefix)-*` and a run of the second class. Greedy without backtracking: each
	* repeat stops at a character neither class takes, so no shorter split matches more.
	*/
	actor(c) {
		const { text, p } = this;
		if (isActorStop(c)) return false;
		let q = p + 1;
		while (q < this.n && !isActorStop(text.charCodeAt(q))) q++;
		for (;;) {
			if (this.arrowPrefix(q)) break;
			let j = q;
			while (text.charCodeAt(j) === 45) j++;
			if (j >= this.n || isActorTailStop(text.charCodeAt(j))) break;
			while (j < this.n && !isActorTailStop(text.charCodeAt(j))) j++;
			q = j;
		}
		return this.trimmed(T.Actor, p, q);
	}
	/**
	* The ACTOR rule's negative lookahead: `-x`, `--x`, `-)`, `--)`, `-|\`, `-\`, `-/`, `-//`,
	* `-|/`, `/|-`, `\|-`, `//-`, `\\-`, `--|\`, `--` or `()` at `q`.
	*/
	arrowPrefix(q) {
		const t = this.text;
		const c = t.charCodeAt(q);
		const d = t.charCodeAt(q + 1);
		if (c === 45) {
			if (lowerCode(d) === 120 || d === 41 || d === 92 || d === 47 || d === 45) return true;
			const e = t.charCodeAt(q + 2);
			return d === 124 && (e === 92 || e === 47);
		}
		if (c === 47 || c === 92) return (d === 124 || d === c) && t.charCodeAt(q + 2) === 45;
		return c === 40 && d === 41;
	}
	arrow() {
		for (const [word, kind] of ARROWS) {
			if (!this.literal(word, this.p)) continue;
			this.emit(kind, this.p, this.p + word.length);
			this.pushState(S.ARROW_END);
			return true;
		}
		return false;
	}
	/**
	* Right after an arrow (D875): a `-` or `+` is the activation shortcut, never the start of
	* another arrow (`B-->>-xA` deactivates `B` and sends to `xA`). `(?!\n)\s+` first: a run of
	* `\s` that does not start with a line break is skipped whole, as the initial state's `\s+`
	* skips it. Anything else, a line break directly after the arrow included, leaves the state
	* without reading a character (jison's empty rule), and the initial state reads it.
	*/
	arrowEnd(c) {
		if (isLineBlank(c)) {
			this.p = this.spaces(this.p);
			return true;
		}
		this.popState();
		if (c === 45) return this.emit(T.Minus, this.p, this.p + 1);
		if (c === 43) return this.emit(T.Plus, this.p, this.p + 1);
		return true;
	}
	id(c) {
		const { text, p } = this;
		if (isLineBlank(c)) {
			let e = p + 1;
			while (isLineBlank(text.charCodeAt(e))) e++;
			this.p = e;
			return true;
		}
		if (c === 35) return this.emit(Kind.Comment, p, this.lineEnd(p));
		if (c === 64 && text.charCodeAt(p + 1) === 123) {
			this.emit(T.ConfigStart, p, p + 2);
			this.pushState(S.CONFIG);
			return true;
		}
		let e = p;
		while (e < this.n && !isIdStop(text.charCodeAt(e)) && !isSpace(text.charCodeAt(e))) e++;
		if (e > p) {
			const j = this.spaces(e);
			if (text.charCodeAt(j) === 64 && text.charCodeAt(j + 1) === 123) return this.emit(T.Actor, p, e);
			if (j > e && this.asAt(j)) {
				this.emit(T.Actor, p, e);
				this.pushState(S.ALIAS);
				return true;
			}
		}
		return this.idRun(c, e);
	}
	/**
	* The ID rules after the lookahead ones, from the end `from` of the run without blanks:
	* `[^<>:\n,;@]+(?=\s*[\n;#]|$)` (the whole run when a line end or `;` follows it, else the
	* run up to its last `#`, where the lookahead backtracks to), then `[^<>:\n,;@]*<[^\n]*` and
	* `[^\n]+` (trimmed), both INVALID.
	*/
	idRun(c, from) {
		const { text, p } = this;
		let e = from;
		while (e < this.n && !isIdStop(text.charCodeAt(e))) e++;
		const d = text.charCodeAt(e);
		if (e > p) {
			let end = d === 10 || d === 59 || e >= this.n ? e : -1;
			for (let h = e - 1; end === -1 && h > p; h--) if (text.charCodeAt(h) === 35) end = h;
			if (end !== -1) {
				this.trimmed(T.Actor, p, end);
				this.popState();
				return true;
			}
		}
		if (d === 60) {
			this.emit(T.Invalid, p, this.lineEnd(e));
			this.popState();
			return true;
		}
		if (c === 10) return false;
		this.trimmed(T.Invalid, p, this.lineEnd(p));
		this.popState();
		return true;
	}
	alias(c) {
		const { p } = this;
		if (isLineBlank(c)) {
			let e = p + 1;
			while (isLineBlank(this.text.charCodeAt(e))) e++;
			this.p = e;
			return true;
		}
		if (c === 35) return this.emit(Kind.Comment, p, this.lineEnd(p));
		this.popState();
		this.popState();
		if (this.literal("as", p) && !isWord(this.text.charCodeAt(p + 2))) {
			this.emit(T.As, p, p + 2);
			this.pushState(S.LINE);
			return true;
		}
		return this.emit(T.AliasEnd, p, p);
	}
	line(c) {
		const { p } = this;
		if (isLineBlank(c)) {
			let e = p + 1;
			while (isLineBlank(this.text.charCodeAt(e))) e++;
			this.p = e;
			return true;
		}
		if (c === 35) return this.emit(Kind.Comment, p, this.lineEnd(p));
		this.popState();
		return this.emit(T.RestOfLine, p, this.lineRun(p));
	}
	config(c) {
		const { text, p } = this;
		if (c !== 125) {
			const e = text.indexOf("}", p);
			return this.emit(T.ConfigContent, p, e === -1 ? this.n : e);
		}
		this.emit(T.ConfigEnd, p, p + 1);
		this.popState();
		const j = this.spaces(p + 1);
		if (j > p + 1 && this.asAt(j)) this.pushState(S.ALIAS);
		else this.popState();
		return true;
	}
	/** `[^\n]*` (the acc title and the one-line acc description). */
	accValue() {
		const kind = this.state === S.acc_title ? T.AccTitleValue : T.AccDescrValue;
		this.popState();
		return this.emit(kind, this.p, this.lineEnd(this.p));
	}
	accDescrMultiline(c) {
		const { text, p } = this;
		if (c === 125) {
			this.popState();
			return this.emit(T.AccDescrMultilineEnd, p, p + 1);
		}
		const e = text.indexOf("}", p);
		return this.emit(T.AccDescrMultilineValue, p, e === -1 ? this.n : e);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/arrows.js
/** Arrow token kind → model arrow kind (v12 `signaltype`). */
const ARROW_KINDS = {
	[T.SolidOpenArrow]: "solid_open",
	[T.DottedOpenArrow]: "dotted_open",
	[T.SolidArrow]: "solid",
	[T.SolidArrowTop]: "solid_top",
	[T.SolidArrowBottom]: "solid_bottom",
	[T.StickArrowTop]: "stick_top",
	[T.StickArrowBottom]: "stick_bottom",
	[T.SolidArrowTopDotted]: "solid_top_dotted",
	[T.SolidArrowBottomDotted]: "solid_bottom_dotted",
	[T.StickArrowTopDotted]: "stick_top_dotted",
	[T.StickArrowBottomDotted]: "stick_bottom_dotted",
	[T.SolidArrowTopReverse]: "solid_arrow_top_reverse",
	[T.SolidArrowBottomReverse]: "solid_arrow_bottom_reverse",
	[T.StickArrowTopReverse]: "stick_arrow_top_reverse",
	[T.StickArrowBottomReverse]: "stick_arrow_bottom_reverse",
	[T.SolidArrowTopReverseDotted]: "solid_arrow_top_reverse_dotted",
	[T.SolidArrowBottomReverseDotted]: "solid_arrow_bottom_reverse_dotted",
	[T.StickArrowTopReverseDotted]: "stick_arrow_top_reverse_dotted",
	[T.StickArrowBottomReverseDotted]: "stick_arrow_bottom_reverse_dotted",
	[T.BidirectionalSolidArrow]: "bidirectional_solid",
	[T.DottedArrow]: "dotted",
	[T.BidirectionalDottedArrow]: "bidirectional_dotted",
	[T.SolidCross]: "solid_cross",
	[T.DottedCross]: "dotted_cross",
	[T.SolidPoint]: "solid_point",
	[T.DottedPoint]: "dotted_point"
};
/** Every arrow token kind. */
const ARROW_TOKENS = Object.keys(ARROW_KINDS).map(Number);
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/tables.js
/**
* The sequence parser's tables: token sets for its decisions and the probe, the human names
* of what it expects (R-ERR-2, R-ERR-5) and the statement hints. Built once at module load.
*/
/** jison's `NEWLINE`: a line break, `;`, the alias state's empty match, the end of the text. */
const LINE_END = [
	Kind.Newline,
	T.Semi,
	T.AliasEnd,
	T.Eof
];
const NEWLINE = kindSet(...LINE_END);
/** Where recovery resumes (R-PARSE-4). */
const BOUNDARY = kindSet(Kind.EOF, ...LINE_END);
/**
* `accDescr {` and its `}`: jison returns no token for them, so the parser skips them as it
* skips comments; the statement is the text between.
*/
const PARSER_TRIVIA = kindSet(...[...TRIVIA.keys()].filter((k) => TRIVIA[k] === 1), T.AccDescrMultiline, T.AccDescrMultilineEnd);
const ACTOR = [T.Actor];
const ACTOR_OR_LINK = [T.Actor, T.Link];
const PARTICIPANT_KEYWORDS = [
	T.Participant,
	T.ParticipantActor,
	T.Destroy
];
const FRAGMENTS = {
	[T.Loop]: "loop",
	[T.Alt]: "alt",
	[T.Opt]: "opt",
	[T.Par]: "par",
	[T.ParOver]: "par_over",
	[T.Critical]: "critical",
	[T.Break]: "break"
};
/** The section keyword each fragment takes (`else`, `and`, `option`), if any. */
const SECTION_OF = {
	alt: T.Else,
	par: T.And,
	par_over: T.And,
	critical: T.Option
};
const SECTION_NAMES = {
	[T.Else]: "else",
	[T.And]: "and",
	[T.Option]: "option"
};
const MENUS = {
	[T.Links]: "Links",
	[T.Link]: "Link",
	[T.Properties]: "Properties",
	[T.Details]: "Details"
};
const STATEMENT_START = [
	T.Actor,
	T.Participant,
	T.ParticipantActor,
	T.Create,
	T.Destroy,
	T.Box,
	T.Autonumber,
	T.Activate,
	T.Deactivate,
	T.Note,
	T.Links,
	T.Link,
	T.Properties,
	T.Details,
	T.Title,
	T.LegacyTitle,
	T.AccTitle,
	T.AccDescr,
	T.AccDescrMultilineValue,
	T.Loop,
	T.Rect,
	T.Opt,
	T.Alt,
	T.Par,
	T.ParOver,
	T.Critical,
	T.Break
];
const DOC_KINDS = [
	...STATEMENT_START,
	...LINE_END,
	T.Invalid,
	Kind.EOF
];
/** In a block: `end`, and the section keyword of the innermost fragment. */
const BLOCK_KINDS = [...DOC_KINDS, T.End];
const SECTION_KINDS = {
	[T.Else]: [...BLOCK_KINDS, T.Else],
	[T.And]: [...BLOCK_KINDS, T.And],
	[T.Option]: [...BLOCK_KINDS, T.Option]
};
const BOX_KINDS = [
	...PARTICIPANT_KEYWORDS,
	...LINE_END,
	T.End
];
const HEADER = [T.SD];
const HEADER_START = [...LINE_END, T.SD];
const AFTER_ACTOR = [...ARROW_TOKENS, T.Parens];
const AFTER_ARROW = [
	T.Plus,
	T.Minus,
	T.Parens,
	T.Actor,
	T.Link
];
const AFTER_CENTRAL_ARROW = [
	T.Parens,
	T.Actor,
	T.Link
];
const AFTER_PARTICIPANT = [
	T.As,
	T.ConfigStart,
	...LINE_END
];
const AFTER_CONFIG = [T.As, ...LINE_END];
const PLACEMENTS = [
	T.LeftOf,
	T.RightOf,
	T.Over
];
const AFTER_OVER = [T.Comma, T.Txt];
const AFTER_AUTONUMBER = [
	T.Num,
	T.Off,
	...LINE_END
];
const AFTER_NUM = [T.Num, ...LINE_END];
const TXT = [T.Txt];
const REST = [T.RestOfLine];
const AS_REST = [T.RestOfLine];
const CONFIG_CONTENT = [T.ConfigContent];
const CONFIG_END = [T.ConfigEnd];
const ACC_TITLE_VALUE = [T.AccTitleValue];
const ACC_DESCR_VALUE = [T.AccDescrValue];
/**
* Kinds a probe's cursor follows rather than extends when the token ends at the offset:
* arrows and punctuation. Ids and text are absent, so a half-typed id is a word.
*/
const PROBE_FOLLOWS = kindSet(...ARROW_TOKENS, T.Plus, T.Minus, T.Parens, T.Comma, T.Semi);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["a participant id", [T.Actor, T.Link]],
	["an arrow such as `->>`", ARROW_TOKENS],
	["an activation sign such as `+`", [T.Plus, T.Minus]],
	["a central connection `()`", [T.Parens]],
	["a message text such as `: Hello`", [T.Txt]],
	["`as`", [T.As]],
	["participant data `@{ … }`", [T.ConfigStart]],
	["the participant data", [T.ConfigContent]],
	["`}`", [T.ConfigEnd]],
	["a note position such as `left of`", PLACEMENTS],
	["`,`", [T.Comma]],
	["a number", [T.Num]],
	["`off`", [T.Off]],
	["a participant line such as `participant A`", PARTICIPANT_KEYWORDS],
	["`end`", [T.End]],
	["`else`", [T.Else]],
	["`and`", [T.And]],
	["`option`", [T.Option]],
	["a line break or `;`", [
		Kind.Newline,
		T.Semi,
		T.AliasEnd
	]],
	["a statement such as `participant` or `loop`", STATEMENT_START.filter((k) => k !== T.Actor)],
	["`sequenceDiagram`", [T.SD]],
	["text", [
		T.RestOfLine,
		T.AccTitleValue,
		T.AccDescrValue,
		T.AccDescrMultilineValue
	]],
	["the end of the text", [Kind.EOF, T.Eof]]
]);
/** How each statement is written, for errors inside it. */
const HINTS = {
	[T.Participant]: "write it as `participant <id>` or `participant <id> as <label>`",
	[T.ParticipantActor]: "write it as `actor <id>` or `actor <id> as <label>`",
	[T.Destroy]: "write it as `destroy <id>`",
	[T.Create]: "write it as `create participant <id>` or `create actor <id>`",
	[T.Note]: "write it as `note left of <id>: <text>`, `note right of <id>: <text>` or `note over <id>,<id>: <text>`",
	[T.Activate]: "write it as `activate <id>`",
	[T.Deactivate]: "write it as `deactivate <id>`",
	[T.Autonumber]: "write it as `autonumber`, `autonumber <start>`, `autonumber <start> <step>` or `autonumber off`",
	[T.Actor]: "write a message as `<from><arrow><to>: <text>`, e.g. `Alice->>Bob: Hello`",
	[T.Links]: "write it as `links <id>: {\"label\": \"url\"}`",
	[T.Link]: "write it as `link <id>: <label> @ <url>`",
	[T.Properties]: "write it as `properties <id>: {\"key\": \"value\"}`",
	[T.Details]: "write it as `details <id>: <element id>`"
};
/** `%`, `>`, `@` and `#` in names are percent-encoded in AST ids (as core's `AstIds`). */
const esc = /* @__PURE__ */ idEscaper();
const KEYWORD_NAMES = {
	[T.Participant]: "participant",
	[T.ParticipantActor]: "actor",
	[T.Destroy]: "destroy"
};
const PLACEMENT_NAMES = {
	[T.LeftOf]: "left",
	[T.RightOf]: "right",
	[T.Over]: "over"
};
/** The fragments each section keyword divides, for errors. */
const SECTION_OWNERS = {
	[T.Else]: "`alt`",
	[T.And]: "`par` or `par_over`",
	[T.Option]: "`critical`"
};
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/builder.js
/**
* The sequence model builder: v12's `SequenceDB.apply` (DB:557–718) as plain data in source
* order. Each method is one `apply` case, with v12's checks; a check that threw in v12 is an
* error diagnostic here and the parse goes on (R-PARSE-4).
*
* v12 facts it keeps:
* - participants are kept in first-mention order; a mention never changes a participant, a
*   declaration with a description (`as …`, `@{ alias }`) rewrites it in place (kind, label and
*   wrap), one without keeps it as it is, except that it may move it into the open box;
* - every box member line adds the id to the box's member list, so a member declared twice is
*   listed twice;
* - `create` must name a new id, and the next message must go to it; after `destroy` the next
*   message must come from or go to it;
* - a deactivation needs an activation open on that participant, counted over the whole
*   diagram so far (blocks do not scope it);
* - `activate`, `deactivate` and `destroy` do not add a participant (v12 adds one only for
*   declarations and for message, note and menu statements).
*/
var SequenceBuilder = class {
	sink;
	caps;
	participants = /* @__PURE__ */ new Map();
	boxes = [];
	/** The statement list being filled, innermost block last. */
	lists = [[]];
	currentBox;
	lastCreated;
	lastDestroyed;
	/** Participants whose destroying message has passed. */
	gone = /* @__PURE__ */ new Set();
	/** Open activations per participant, over the whole diagram so far (v12 `activationCount`). */
	active = /* @__PURE__ */ new Map();
	/** Messages so far, blocks included, for the `maxEdges` cap. */
	messages = 0;
	title;
	accTitle = "";
	accDescr = "";
	constructor(sink, caps) {
		this.sink = sink;
		this.caps = caps;
	}
	get list() {
		return this.lists[this.lists.length - 1];
	}
	/** A mention in a message, note or menu statement: adds the participant if it is new. */
	mention(id, ast, range) {
		this.add({
			id,
			ast,
			range
		});
	}
	/** `participant …`, `actor …` (and the participant line of `create …`). */
	declare(parts) {
		this.add(parts);
	}
	/** `create participant …`: the id must be new, and the next message must go to it. */
	create(parts) {
		if (this.participants.has(parts.id)) this.sink.error("SEQUENCE_CREATE_EXISTING", `\`${parts.id}\` already exists, so it cannot be created here: give the created participant another id and use \`as\` for its label.`, parts.range);
		this.lastCreated = {
			id: parts.id,
			range: parts.range
		};
		this.add(parts).createAst = parts.ast;
	}
	/** `destroy A`: the next message must come from or go to it. */
	destroy(id, ast, range) {
		this.lastDestroyed = {
			id,
			range
		};
		const p = this.participants.get(id);
		if (p) p.destroyAst = ast;
		else this.pendingDestroyAst.set(id, ast);
	}
	pendingDestroyAst = /* @__PURE__ */ new Map();
	/** The description a declaration gives: its `as …`, or the `@{ alias }` in its place. */
	description(parts) {
		const d = parts.description;
		if (parts.dataAlias === void 0 || d && d.text !== parts.id) return d;
		return d?.wrap === void 0 ? { text: parts.dataAlias } : {
			text: parts.dataAlias,
			wrap: d.wrap
		};
	}
	/** The box a participant ends up in (index), checking that it is in one box only. */
	boxOf(old, parts) {
		const box = this.currentBox;
		const current = box ? this.boxes.indexOf(box) : void 0;
		if (!old) return current;
		if (box && old.box !== void 0 && this.boxes[old.box] !== box) this.sink.error("SEQUENCE_BOX_CONFLICT", `\`${parts.id}\` is already in the box \`${this.boxes[old.box]?.label ?? ""}\`: a participant can be in one box only.`, parts.range);
		return old.box ?? current;
	}
	/** Adds or redeclares a participant; returns its record. */
	add(parts) {
		const { id } = parts;
		const kind = parts.dataType ?? parts.kind;
		let description = this.description(parts);
		const old = this.participants.get(id);
		const boxIndex = this.boxOf(old, parts);
		if (old) {
			setBox(old, boxIndex);
			if (description === void 0) return old;
		}
		if (kind === void 0) description = void 0;
		const p = old ?? {
			id,
			ast: parts.ast,
			label: id,
			kind: "participant"
		};
		delete p.links;
		delete p.properties;
		if (old) this.sink.menusReset(id);
		p.label = description?.text ?? id;
		p.kind = kind ?? "participant";
		if (description?.wrap !== void 0) p.wrap = description.wrap;
		else delete p.wrap;
		setBox(p, boxIndex);
		if (!old) {
			const destroyAst = this.pendingDestroyAst.get(id);
			if (destroyAst !== void 0) p.destroyAst = destroyAst;
			this.participants.set(id, p);
			const { size } = this.participants;
			checkLimit(this.sink, "maxNodes", size, this.caps.maxNodes, "participants", parts.range);
		}
		this.currentBox?.participants.push(id);
		return p;
	}
	/** Merge actor menu data into `id` (v12 `insertLinks`/`insertProperties`). */
	menu(id, data) {
		const p = this.participants.get(id);
		if (data.links) p.links = {
			...p.links,
			...data.links
		};
		if (data.properties) p.properties = {
			...p.properties,
			...data.properties
		};
	}
	openBox(ast, data) {
		const box = {
			ast,
			label: data.text ?? "",
			participants: []
		};
		if (data.color !== "transparent") box.color = data.color;
		if (data.wrap !== void 0) box.wrap = data.wrap;
		this.boxes.push(box);
		this.currentBox = box;
	}
	closeBox() {
		this.currentBox = void 0;
	}
	/** A message (v12 `addMessage`, with its create/destroy checks). */
	message(m, range) {
		const created = this.lastCreated;
		const destroyed = this.lastDestroyed;
		let ends;
		if (created) {
			this.lastCreated = void 0;
			if (m.to === created.id) {
				const p = this.participants.get(created.id);
				if (p) p.createdBy = m.ast;
			} else this.sink.error("SEQUENCE_CREATE_MESSAGE", `\`${created.id}\` is created here, so the next message must go to it.`, created.range);
		} else if (destroyed) {
			this.lastDestroyed = void 0;
			if (m.to === destroyed.id || m.from === destroyed.id) {
				const p = this.participants.get(destroyed.id);
				if (p) p.destroyedBy = m.ast;
				ends = destroyed.id;
			} else this.sink.error("SEQUENCE_DESTROY_MESSAGE", `\`${destroyed.id}\` is destroyed here, so the next message must come from it or go to it.`, destroyed.range);
		}
		if (this.gone.has(m.from) || this.gone.has(m.to)) this.afterDestroy(m, range);
		if (ends !== void 0) this.gone.add(ends);
		this.list.push(m);
		this.messages++;
		checkLimit(this.sink, "maxEdges", this.messages, this.caps.maxEdges, "messages", range);
	}
	afterDestroy(m, range) {
		const id = this.gone.has(m.from) ? m.from : m.to;
		this.sink.warn("SEQUENCE_AFTER_DESTROY", `\`${id}\` was destroyed by an earlier message: this message is drawn below its end.`, range);
	}
	/** An activation change on `id` (`activate`, `+`); true when it is allowed. */
	activate(id) {
		this.active.set(id, (this.active.get(id) ?? 0) + 1);
	}
	/** A deactivation (`deactivate`, `-`): an error when `id` has no open activation. */
	deactivate(id, range) {
		const n = this.active.get(id) ?? 0;
		if (n < 1) {
			this.sink.error("SEQUENCE_INACTIVE", `\`${id}\` is not active here, so it cannot be deactivated: activate it first, with \`activate ${id}\` or a \`+\` message.`, range);
			return false;
		}
		this.active.set(id, n - 1);
		return true;
	}
	statement(s) {
		this.list.push(s);
	}
	/** Open a fragment; its first section is filled until {@link section} or {@link close}. */
	openFragment(ast, fragment, label) {
		const first = {
			label: label.text,
			statements: []
		};
		if (label.wrap !== void 0) first.wrap = label.wrap;
		const f = {
			kind: "fragment",
			ast,
			fragment,
			sections: [first]
		};
		this.list.push(f);
		this.lists.push(first.statements);
		return f;
	}
	/** An `else`/`and`/`option` line of the open fragment `f`. */
	section(f, ast, label) {
		const s = {
			ast,
			label: label.text,
			statements: []
		};
		if (label.wrap !== void 0) s.wrap = label.wrap;
		f.sections.push(s);
		this.lists.pop();
		this.lists.push(s.statements);
	}
	openRect(ast, color) {
		const r = {
			kind: "rect",
			ast,
			color,
			statements: []
		};
		this.list.push(r);
		this.lists.push(r.statements);
	}
	/** Close the innermost fragment or rect. */
	close() {
		if (this.lists.length > 1) this.lists.pop();
	}
	model(warnings) {
		const out = {
			participants: [...this.participants.values()],
			boxes: this.boxes,
			statements: this.lists[0] ?? [],
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			warnings
		};
		if (this.title !== void 0) out.title = this.title;
		return out;
	}
};
function setBox(p, box) {
	if (box === void 0) delete p.box;
	else p.box = box;
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/colors.js
/**
* The CSS named colours (CSS Color 4, `grey` spellings aside), for the box line's colour test.
* Kept here rather than imported from `@mermaid-js/core/theme`: that import made the bundler
* split the theme modules out of the entry into a chunk shared with the sequence plugin, one
* more file on every SVG render (#145 review). `colors.spec.ts` checks it against core's `parseColor`. The CSS list is frozen.
*/
const NAMES = new Set("aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan darkgoldenrod darkgray darkgreen darkkhaki darkmagenta darkolivegreen darkorange darkorchid darkred darksalmon darkseagreen darkslateblue darkslategray darkturquoise darkviolet deeppink deepskyblue dimgray dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro ghostwhite gold goldenrod gray green greenyellow honeydew hotpink indianred indigo ivory khaki lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow lightgray lightgreen lightpink lightsalmon lightseagreen lightskyblue lightslategray lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell sienna silver skyblue slateblue slategray snow springgreen tan teal thistle turquoise violet wheat white whitesmoke yellow yellowgreen".split(" "));
/** Whether `word` (lower case) is a CSS named colour; `grey` spellings count as `gray`. */
function isNamedColor(word) {
	return NAMES.has(word.replace(/grey/g, "gray"));
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/normalise.js
/**
* Value conversion as v12's `SequenceDB` did it (parser-method §3): `wrap:`/`nowrap:` prefixes
* (`extractWrap`, `parseMessage`), message text (`text2`), box data (`parseBoxData`) and the
* actor menu texts (`addLinks`, `addALink`, `addProperties`). Text is otherwise kept as written:
* v12's `sanitizeText` runs when SVG is written, not here.
*/
/** v12 `extractWrap` on trimmed text: `wrap:`/`:wrap:` → true, `nowrap:`/`:nowrap:` → false. */
function parseMessage(str) {
	const t = str.trim();
	const colon = t.startsWith(":") ? 1 : 0;
	if (t.startsWith("wrap:", colon)) return {
		text: t.slice(colon + 5).trim(),
		wrap: true
	};
	if (t.startsWith("nowrap:", colon)) return {
		text: t.slice(colon + 7).trim(),
		wrap: false
	};
	return { text: t };
}
/** A message or note text: the `:` token's text (`text2`: trim, drop the `:`, parse). */
function messageText(txt) {
	return parseMessage(txt.trim().slice(1));
}
/** CSS system colours (CSS Color 4, deprecated ones included), lower case. */
const SYSTEM_COLORS = new Set("accentcolor accentcolortext activetext buttonborder buttonface buttontext canvas canvastext field fieldtext graytext highlight highlighttext linktext mark marktext selecteditem selecteditemtext visitedtext activeborder activecaption appworkspace background buttonhighlight buttonshadow captiontext inactiveborder inactivecaption inactivecaptiontext infobackground infotext menu menutext scrollbar threeddarkshadow threedface threedhighlight threedlightshadow threedshadow window windowframe windowtext".split(" "));
const KEYWORDS = /* @__PURE__ */ new Set([
	"transparent",
	"currentcolor",
	"inherit",
	"initial",
	"unset",
	"revert"
]);
const NUMBER = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
const isNumber = (s) => NUMBER.test(s);
const isPercent = (s) => s.endsWith("%") && isNumber(s.slice(0, -1));
const isAngle = (s) => {
	const m = /^(.*?)(deg|grad|rad|turn)$/i.exec(s);
	return m ? isNumber(m[1] ?? "") : isNumber(s);
};
/** The arguments of `rgb()`/`hsl()` as CSS Color 4 accepts them (legacy commas or modern). */
function colorArgs(fn, body) {
	const s = body.trim();
	if (s.includes(",")) {
		const a = s.split(",").map((x) => x.trim());
		if (a.length !== 3 && a.length !== 4) return false;
		const alpha = a[3] === void 0 || isNumber(a[3]) || isPercent(a[3]);
		const [x = "", y = "", z = ""] = a;
		if (fn === "hsl") return alpha && isAngle(x) && isPercent(y) && isPercent(z);
		const allNumbers = [
			x,
			y,
			z
		].every(isNumber);
		return alpha && (allNumbers || [
			x,
			y,
			z
		].every(isPercent));
	}
	const [main = "", alpha, extra] = s.split("/");
	if (extra !== void 0) return false;
	const a = main.trim().split(/\s+/);
	if (a.length !== 3) return false;
	const value = (x) => x.toLowerCase() === "none" || isNumber(x) || isPercent(x);
	const alphaOk = alpha === void 0 || value(alpha.trim());
	const [h = ""] = a;
	if (fn === "hsl") return alphaOk && (h.toLowerCase() === "none" || isAngle(h)) && a.slice(1).every(value);
	return alphaOk && a.every(value);
}
/**
* What a browser's `CSS.supports('color', c)` answers for the colours v12's box line can pass:
* a word (named, system or keyword colour) or `rgb[a](…)` / `hsl[a](…)`.
*/
function isCssColor(c) {
	const lower = c.toLowerCase();
	if (KEYWORDS.has(lower) || SYSTEM_COLORS.has(lower)) return true;
	const fn = /^(rgba?|hsla?)\((.*)\)$/s.exec(lower);
	if (fn) return colorArgs(fn[1]?.startsWith("rgb") ? "rgb" : "hsl", fn[2] ?? "");
	return /^[a-z]+$/.test(lower) && isNamedColor(lower);
}
/**
* v12 `parseBoxData`: the colour first (`rgb(…)`, `rgba(…)`, `hsl(…)`, `hsla(…)` or a word),
* the title after it. A first word that is not a CSS colour makes the whole text the title.
* It ports `/^((?:rgba?|hsla?)\s*\(.*\)|\w*)(.*)$/` as a scan.
*/
function parseBoxData(str) {
	let color = "transparent";
	let title;
	let line = true;
	for (let i = 0; i < str.length; i++) if (isLineEnd(str.charCodeAt(i))) line = false;
	if (line) {
		let split = -1;
		const fn = /^(?:rgba?|hsla?)/.exec(str);
		if (fn) {
			let j = fn[0].length;
			while (j < str.length && isSpace(str.charCodeAt(j))) j++;
			const close = str.lastIndexOf(")");
			if (str.charCodeAt(j) === 40 && close > j) split = close + 1;
		}
		if (split < 0) {
			split = 0;
			while (split < str.length && isWord(str.charCodeAt(split))) split++;
		}
		const head = str.slice(0, split);
		const tail = str.slice(split);
		if (head) color = head.trim();
		if (tail) title = tail.trim();
	}
	if (!isCssColor(color)) {
		color = "transparent";
		title = str.trim();
	}
	if (title === void 0) return { color };
	const { text, wrap } = parseMessage(title);
	const out = { color };
	if (text) out.text = text;
	if (wrap !== void 0) out.wrap = wrap;
	return out;
}
/** `&equals;` and `&amp;` back to `=` and `&`, as v12's menu statements did. */
const unescapeMenu = (text) => text.replace(/&equals;/g, "=").replace(/&amp;/g, "&");
/** v12's `encodeEntities` placeholders, which its menu statements worked on. */
const encode = (text) => text.replace(/#(\w+);/g, (_, name) => /^\+?\d+$/.test(name) ? `ﬂ°°${name}¶ß` : `ﬂ°${name}¶ß`);
const decoded = (v) => {
	if (typeof v === "string") return decodePlaceholders(v);
	if (Array.isArray(v)) return v.map(decoded);
	if (v !== null && typeof v === "object") {
		const out = {};
		for (const [k, x] of Object.entries(v)) out[decodePlaceholders(k)] = decoded(x);
		return out;
	}
	return v;
};
/**
* What `links`/`link`/`properties` carry (D105), as v12 merged it into the participant, from
* the text after `:` as written (entities as `#name;`): the value's `for … in` keys, so an
* array merges by index and a string by character; undefined when the text is not JSON (v12
* logged that and ignored the statement). v12 worked on its entity placeholders, so this does
* too, and decodes them at the end.
*/
function menuData(type, written) {
	if (type === "Details") return {};
	const text = encode(written);
	if (type === "Link") return { links: decoded(menuLink(text)) };
	let value;
	try {
		value = JSON.parse(type === "Links" ? unescapeMenu(text) : text);
	} catch {
		return;
	}
	const merged = {};
	if (typeof value === "string") for (let i = 0; i < value.length; i++) merged[String(i)] = value[i];
	else if (value !== null && typeof value === "object") for (const [k, v] of Object.entries(value)) merged[k] = v;
	const out = decoded(merged);
	return type === "Links" ? { links: out } : { properties: out };
}
/** `link A: label @ url`, split as v12's `addALink` did (the character before `@` is dropped). */
function menuLink(text) {
	const sep = text.indexOf("@");
	const t = unescapeMenu(text);
	return { [t.slice(0, sep - 1).trim()]: t.slice(sep + 1).trim() };
}
/** v12's participant types (`PARTICIPANT_TYPE`). */
const KINDS = PARTICIPANT_KINDS;
/**
* The `@{ … }` data: v12 read it as YAML (JSON schema), wrapped in braces when it is one line,
* and took `type` and `alias` from it (DB:164–177).
*/
function participantData(text) {
	const result = parseYaml(text.includes("\n") ? `${text}\n` : `{\n${text}\n}`);
	const error = result.diagnostics.find((d) => d.severity === "error");
	if (error) return { error: error.message };
	const value = result.value;
	if (!isYamlMap(value)) return {};
	const out = {};
	const { type, alias } = value;
	if (typeof type === "string" && KINDS.includes(type)) out.type = type;
	else if (type !== void 0 && type !== null) {
		out.type = "participant";
		out.unknownType = typeof type === "string" ? type : JSON.stringify(type);
	}
	if (typeof alias === "string" && alias !== "") out.alias = alias;
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/rules.js
/**
* Token-level rules of the sequence parser: token access, the probe hook, error reports with
* human names (R-ERR-2, R-ERR-5) and statement recovery (R-PARSE-4). The grammar rules are in
* `parser.ts`, which extends this class.
*/
/**
* One parse's token position and error handling. A rule that fails records a diagnostic and
* throws {@link STOP}; the statement loop catches it and calls {@link recover}.
*/
var TokenRules = class extends OffsetTokenParser {
	view;
	st;
	tokens;
	probe;
	/** How the current statement is written, for errors inside it. */
	hint;
	constructor(src, view, st, tokens, probe) {
		super(src);
		this.view = view;
		this.st = st;
		this.tokens = tokens;
		this.probe = probe;
	}
	/** A token's text as v12 saw it (removed spans dropped, entities decoded). */
	raw(j = this.i) {
		return cook(this.src, this.start(j), this.end(j), this.view);
	}
	/**
	* Probe hook: the parser tests the current token for `kinds` (a constant list), or would
	* accept them there. Records them when it is the probed token.
	*/
	tested(kinds) {
		const p = this.probe;
		if (p?.isAt(this.tokens, this.i)) p.tested(kinds, this.start(this.i));
	}
	range(a, b = a) {
		return {
			start: this.start(a),
			end: this.end(b)
		};
	}
	/** From token `from` to the last one consumed. */
	span(from) {
		const start = this.start(from);
		return {
			start,
			end: this.i > from ? this.end(this.i - 1) : start
		};
	}
	/** How an error message names the token at `j`. */
	found(j = this.i) {
		const k = this.kind(j);
		if (k === Kind.EOF || k === T.Eof) return "the end of the text";
		if (k === Kind.Newline || k === T.AliasEnd) return "a line break";
		if (k === Kind.Error && this.start(j) === this.end(j)) return this.start(j) >= this.src.length ? "the end of the text" : "a line break";
		const raw = this.raw(j);
		if (raw.trim() === "" && k === T.Semi) return "`;`";
		return quoteFound(raw, "nothing");
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint = this.hint) {
		this.tested(want);
		const { st } = this;
		const k = this.kind();
		const where = this.range(this.i);
		if (k === Kind.Error && where.end > where.start) {
			st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${this.raw()}\`${hint ? `; ${hint}` : ""}.`, where, { expected: EXPECTED.names(want) });
			throw STOP;
		}
		st.diagnostics.unexpected("UNEXPECTED", where, EXPECTED.names(want), this.found(), void 0, this.explain() ?? hint);
		throw STOP;
	}
	/** A fix for the unexpected token, from what it is. */
	explain() {
		if (this.kind() === T.Invalid && /[<>]/.test(this.raw())) return "a participant id cannot hold `<` or `>`: write the label with `as`, e.g. `participant A as <label>`";
	}
	/** Skip to the next statement boundary after an error (R-PARSE-4). */
	recover() {
		this.probe?.freeze();
		this.i = skipTo(this.tokens, this.i, BOUNDARY);
	}
	expect(want) {
		this.tested(want);
		if (!want.includes(this.kind())) this.fail(want);
		return this.i++;
	}
	/** jison's `NEWLINE` after a statement. */
	separator() {
		this.tested(LINE_END);
		if (!inKindSet(NEWLINE, this.kind())) this.fail(LINE_END);
		this.i++;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/parser.js
/**
* Sequence parser: recursive descent over the {@link lex} tokens (gated against v12's jison
* lexer, #137), producing a {@link SequenceModel}, the typed AST, symbols, statement spans
* and diagnostics (DESIGN §4.2).
*
* The grammar is v12's `sequenceDiagram.jison` (LALR), ported rule by rule, so it accepts and
* rejects what jison does; `grammar/sequence.ebnf` is the normative form. Unlike jison it does
* not stop at the first error: it reports it, skips to the next line break or `;` and carries
* on (R-PARSE-4). Blocks (`loop … end`, `box … end`, …) are frames on a stack, not recursion,
* so nesting depth is capped by a limit rather than the call stack.
*/
/** Parse a sequence diagram. Never throws: problems are error diagnostics. */
function parseSequence(src, options = {}) {
	return new SequenceParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method; `i` indexes the significant tokens. A rule that
* fails records a diagnostic and throws {@link STOP}; the statement loop catches it and
* recovers.
*/
var SequenceParser = class extends TokenRules {
	options;
	pre;
	ids;
	db;
	fullTokens;
	children = [];
	frames = [];
	maxDepth;
	mentions = /* @__PURE__ */ new Map();
	pairs = /* @__PURE__ */ new Map();
	fragmentCount = /* @__PURE__ */ new Map();
	/** Menu statements per target since its last redeclaration, whose `menu` a reset drops. */
	menus = /* @__PURE__ */ new Map();
	/** Depth of a box closed early by a non-participant line; its `end` is taken silently. */
	danglingEnd = -1;
	constructor(src, options) {
		const pre = options.preprocessed ?? preprocess(src);
		const view = sourceView(src, pre.bodyStart, pre.directives.map((d) => d.range));
		const probe = options.probe === void 0 ? void 0 : new Probe(src, options.probe, PROBE_FOLLOWS);
		const fullTokens = lex(src, pre.bodyStart, view, probe);
		super(src, view, new ParseState(), significantTokens(fullTokens, PARSER_TRIVIA), probe);
		this.options = options;
		this.pre = pre;
		this.fullTokens = fullTokens;
		if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
		this.ids = this.st.ids;
		const diagnostics = this.st.diagnostics;
		this.db = new SequenceBuilder({
			error: (code, message, range) => {
				diagnostics.error(code, message, range);
			},
			warn: (code, message, range) => {
				diagnostics.warning(code, message, range);
			},
			menusReset: (id) => {
				for (const node of this.menus.get(id) ?? []) delete node.menu;
				this.menus.delete(id);
			}
		}, {
			maxNodes: options.maxNodes,
			maxEdges: options.maxEdges
		});
		this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
		if (probe) {
			if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
			else probe.trivia(fullTokens);
		}
	}
	parse() {
		const { st, db, src, options } = this;
		this.header();
		this.document();
		const warnings = st.diagnostics.list.filter((d) => d.severity === "warning");
		if (!db.title && this.pre.frontMatter?.title) db.title = this.pre.frontMatter.title;
		const model = db.model(warnings);
		const ast = {
			id: "doc",
			type: "Document",
			range: {
				start: this.pre.bodyStart,
				end: src.length
			},
			children: this.children
		};
		return st.result(model, ast, this.fullTokens, options, this.probe);
	}
	/** `p:<id>` for the first mention of a participant, `p:<id>@<n>` for the n-th. */
	participantAst(name) {
		const n = (this.mentions.get(name) ?? 0) + 1;
		this.mentions.set(name, n);
		const id = `p:${esc(name)}`;
		return n === 1 ? id : `${id}@${n}`;
	}
	/** A participant id token (jison `actor`: `ACTOR` or the `link` keyword). */
	actor(want = ACTOR_OR_LINK) {
		const j = this.expect(want);
		return [this.raw(j), this.range(j)];
	}
	/** A participant mentioned by a message, note or menu statement: v12 adds it. */
	ref(name, range) {
		const first = !this.mentions.has(name);
		const id = this.participantAst(name);
		this.st.symbol(name, "participant", range, first ? "def" : "ref");
		this.db.mention(name, id, range);
		return {
			id,
			type: "ParticipantRef",
			range,
			name
		};
	}
	/** `participant …`, `actor …` or `destroy …`, after an optional `create`. */
	participantStatement(from, create) {
		const { db, st } = this;
		const kw = this.kind();
		this.hint = HINTS[create ? T.Create : kw];
		this.expect(PARTICIPANT_KEYWORDS);
		const [name, nameRange] = this.actor(kw === T.Destroy ? ACTOR_OR_LINK : ACTOR);
		let data;
		let alias;
		if (kw !== T.Destroy) {
			this.tested(AFTER_PARTICIPANT);
			if (this.kind() === T.ConfigStart) {
				const open = this.i++;
				const content = this.expect(CONFIG_CONTENT);
				const close = this.expect(CONFIG_END);
				data = [this.raw(content).trim(), this.range(open, close)];
				this.tested(AFTER_CONFIG);
			}
			if (this.kind() === T.As) {
				this.i++;
				const rest = this.expect(AS_REST);
				alias = {
					text: this.raw(rest),
					range: this.range(rest)
				};
			}
		}
		const range = this.span(from);
		this.separator();
		const adds = kw !== T.Destroy || create;
		const first = adds && !this.mentions.has(name);
		const id = adds ? this.participantAst(name) : this.ids.statement("st");
		const keyword = KEYWORD_NAMES[kw] ?? "participant";
		const node = {
			id,
			type: "Participant",
			range,
			keyword,
			name,
			nameRange
		};
		if (create) node.create = true;
		if (alias) node.alias = alias;
		if (data) node.dataRange = data[1];
		st.symbol(name, "participant", nameRange, first ? "def" : "ref");
		st.statement(create ? "create" : keyword, range);
		if (kw === T.Destroy && !create) {
			db.destroy(name, id, range);
			return node;
		}
		const parts = {
			id: name,
			ast: id,
			range
		};
		if (kw !== T.Destroy) parts.kind = keyword;
		if (alias) parts.description = parseMessage(alias.text);
		if (data) this.participantData(data[0], data[1], parts);
		if (create) db.create(parts);
		else db.declare(parts);
		return node;
	}
	/** The `@{ … }` data's `type` and `alias` (YAML errors are errors, unknown types warnings). */
	participantData(text, range, parts) {
		const d = participantData(text);
		if (d.error !== void 0) this.st.diagnostics.error("SEQUENCE_PARTICIPANT_DATA", `The participant data is not valid YAML: ${d.error}`, range);
		if (d.unknownType !== void 0) this.st.diagnostics.warning("SEQUENCE_PARTICIPANT_TYPE", `Unknown participant type \`${d.unknownType}\`: it is drawn as a participant. Use one of ${KINDS.map((k) => `\`${k}\``).join(", ")}.`, range);
		if (d.type) parts.dataType = d.type;
		if (d.alias !== void 0) parts.dataAlias = d.alias;
	}
	/** Where the current statement's AST node goes. */
	get body() {
		return this.frames[this.frames.length - 1]?.body ?? this.children;
	}
	/** A message: `A->>B: text`, with `+`, `-` or `()` around the arrow. */
	signal(from) {
		const { db, st } = this;
		this.hint = HINTS[T.Actor];
		const [fromName, fromRange] = this.actor();
		let central;
		let activation;
		const arrowFrom = this.i;
		this.tested(AFTER_ACTOR);
		if (this.kind() === T.Parens) {
			this.i++;
			central = "from";
		}
		const arrowTok = this.expect(ARROW_TOKENS);
		this.tested(central ? AFTER_CENTRAL_ARROW : AFTER_ARROW);
		const k = this.kind();
		if (k === T.Parens) {
			this.i++;
			central = central ? "both" : "to";
		} else if (!central && (k === T.Plus || k === T.Minus)) {
			this.i++;
			activation = k === T.Plus ? "activate" : "deactivate";
		}
		const arrowRange = this.span(arrowFrom);
		const [toName, toRange] = this.actor();
		const txt = this.expect(TXT);
		this.separator();
		const range = this.range(from, txt);
		const refs = [this.ref(fromName, fromRange), this.ref(toName, toRange)];
		const pair = `${esc(fromName)}>${esc(toName)}`;
		const n = (this.pairs.get(pair) ?? 0) + 1;
		this.pairs.set(pair, n);
		const ast = n === 1 ? `m:${pair}` : `m:${pair}#${n}`;
		const text = messageText(this.raw(txt));
		const arrow = ARROW_KINDS[this.kind(arrowTok)] ?? "solid";
		const m = {
			kind: "message",
			ast,
			from: fromName,
			to: toName,
			text: text.text,
			arrow
		};
		if (text.wrap !== void 0) m.wrap = text.wrap;
		if (activation) m.activation = activation;
		if (central) m.central = central;
		db.message(m, range);
		if (activation === "activate") db.activate(toName);
		else if (activation === "deactivate") db.deactivate(fromName, arrowRange);
		st.statement("message", range);
		this.body.push({
			id: ast,
			type: "Message",
			range,
			from: fromName,
			to: toName,
			arrow,
			text: text.text,
			arrowRange,
			children: refs
		});
	}
	/** `note left of A: …`, `note right of A: …`, `note over A[,B]: …`. */
	note(from) {
		const { db, st } = this;
		this.hint = HINTS[T.Note];
		this.i++;
		const where = this.kind(this.expect(PLACEMENTS));
		const placement = PLACEMENT_NAMES[where] ?? "over";
		const names = [this.actor()];
		if (where === T.Over) {
			this.tested(AFTER_OVER);
			if (this.kind() === T.Comma) {
				this.i++;
				names.push(this.actor());
			}
		}
		const txt = this.expect(TXT);
		this.separator();
		const range = this.range(from, txt);
		const refs = names.map(([n, r]) => this.ref(n, r));
		const ast = this.ids.statement("note");
		const text = messageText(this.raw(txt));
		const note = {
			kind: "note",
			ast,
			placement,
			participants: names.map(([n]) => n),
			text: text.text
		};
		if (text.wrap !== void 0) note.wrap = text.wrap;
		db.statement(note);
		st.statement("note", range);
		this.body.push({
			id: ast,
			type: "Note",
			range,
			placement,
			text: text.text,
			children: refs
		});
	}
	/** `links A: …`, `link A: …`, `properties A: …`, `details A: …` (D105). */
	menu(from) {
		const { st } = this;
		const kw = this.kind();
		this.hint = HINTS[kw];
		this.i++;
		const [name, nameRange] = this.actor();
		const txt = this.expect(TXT);
		this.separator();
		const range = this.range(from, txt);
		const ref = this.ref(name, nameRange);
		const type = MENUS[kw] ?? "Links";
		const text = messageText(this.raw(txt)).text;
		const node = {
			id: this.ids.statement("st"),
			type,
			range,
			participant: name,
			text,
			children: [ref]
		};
		const data = menuData(type, messageText(this.src.slice(this.start(txt), this.end(txt))).text);
		if (data === void 0) {
			const example = type === "Links" ? "`{\"label\": \"url\"}`" : "`{\"key\": \"value\"}`";
			st.diagnostics.warning("SEQUENCE_MENU_DATA", `The \`${type.toLowerCase()}\` text is not a JSON object, so it is ignored: write it as ${example}.`, this.range(txt));
		} else {
			Object.assign(node, data);
			this.db.menu(name, data);
		}
		node.menu = {
			target: name,
			...data?.links !== void 0 && { links: data.links },
			...data?.properties !== void 0 && { properties: data.properties },
			...type === "Details" && { details: text }
		};
		this.menus.set(name, [...this.menus.get(name) ?? [], node]);
		st.statement(type.toLowerCase(), range);
		this.body.push(node);
	}
	/** `activate A` / `deactivate A`: no participant is added (as v12). */
	activation(from) {
		const { db, st } = this;
		const kw = this.kind();
		this.hint = HINTS[kw];
		this.i++;
		const [name, nameRange] = this.actor();
		this.separator();
		const range = this.range(from, this.i - 2);
		this.st.symbol(name, "participant", nameRange, "ref");
		const active = kw === T.Activate;
		const ast = this.ids.statement("st");
		if (active) db.activate(name);
		if (active || db.deactivate(name, range)) db.statement({
			kind: "activation",
			ast,
			participant: name,
			active
		});
		st.statement(active ? "activate" : "deactivate", range);
		this.body.push({
			id: ast,
			type: "Activation",
			range,
			active,
			participant: name,
			nameRange
		});
	}
	/** `autonumber`, `autonumber N`, `autonumber N M`, `autonumber off`. */
	autonumber(from) {
		const { db, st } = this;
		this.hint = HINTS[T.Autonumber];
		this.i++;
		let start;
		let step;
		let visible = true;
		this.tested(AFTER_AUTONUMBER);
		if (this.kind() === T.Off) {
			this.i++;
			visible = false;
		} else if (this.kind() === T.Num) {
			start = Number(this.raw(this.i++));
			step = 1;
			this.tested(AFTER_NUM);
			if (this.kind() === T.Num) step = Number(this.raw(this.i++));
		}
		this.separator();
		const range = this.range(from, this.i - 2);
		const ast = this.ids.statement("st");
		const s = {
			kind: "autonumber",
			ast,
			visible
		};
		if (start !== void 0) s.start = start;
		if (step !== void 0) s.step = step;
		db.statement(s);
		st.statement("autonumber", range);
		this.body.push({
			id: ast,
			type: "Autonumber",
			range,
			visible,
			...start !== void 0 ? { start } : {},
			...step !== void 0 ? { step } : {}
		});
	}
	/** `title …`, `title: …`, `accTitle: …`, `accDescr: …`, `accDescr { … }`. */
	text(from) {
		const { db, st } = this;
		const k = this.kind();
		let type;
		let text;
		let last = from;
		if (k === T.Title || k === T.LegacyTitle) {
			this.i++;
			type = "Title";
			text = this.raw(from).slice(k === T.Title ? 6 : 7);
			db.title = text;
		} else if (k === T.AccTitle) {
			this.i++;
			last = this.expect(ACC_TITLE_VALUE);
			type = "AccTitle";
			text = this.raw(last).trim();
			db.accTitle = text;
		} else if (k === T.AccDescr) {
			this.i++;
			last = this.expect(ACC_DESCR_VALUE);
			type = "AccDescr";
			text = this.raw(last).trim().replace(/\n\s+/g, "\n");
			db.accDescr = text;
		} else {
			this.i++;
			type = "AccDescr";
			text = this.raw(from).trim().replace(/\n\s+/g, "\n");
			db.accDescr = text;
		}
		const range = this.range(from, last);
		if (k === T.AccDescrMultilineValue) this.multilineRange(range);
		st.statement(type.charAt(0).toLowerCase() + type.slice(1), range);
		this.body.push({
			id: this.ids.statement("st"),
			type,
			range,
			text
		});
	}
	/**
	* `accDescr {` and its `}` are trivia to the parser (jison returns no token for them): take
	* them into the range of the text between, from the full token stream.
	*/
	multilineRange(range) {
		const t = this.fullTokens;
		let lo = 0;
		let hi = t.length;
		while (lo < hi) {
			const mid = lo + hi >> 1;
			if ((t.start[mid] ?? 0) < range.start) lo = mid + 1;
			else hi = mid;
		}
		let j = lo;
		while (j < t.length && t.kind[j] !== T.AccDescrMultilineValue) j++;
		for (let o = j - 1; o >= 0; o--) {
			const k = t.kind[o];
			if (k === T.AccDescrMultiline) range.start = t.start[o] ?? range.start;
			if (k !== Kind.Comment && k !== Kind.Directive) break;
		}
		for (let c = j + 1; c < t.length; c++) {
			const k = t.kind[c];
			if (k === T.AccDescrMultilineEnd) range.end = t.end[c] ?? range.end;
			if (k !== Kind.Comment && k !== Kind.Directive) break;
		}
	}
	/** One statement of a document (jison `statement`), at token `from`. */
	statement(from) {
		const k = this.kind();
		this.hint = void 0;
		if (k === T.Participant || k === T.ParticipantActor || k === T.Destroy) this.body.push(this.participantStatement(from, false));
		else if (k === T.Create) {
			this.hint = HINTS[T.Create];
			this.i++;
			this.tested(PARTICIPANT_KEYWORDS);
			if (!PARTICIPANT_KEYWORDS.includes(this.kind())) this.fail(PARTICIPANT_KEYWORDS);
			const node = this.participantStatement(this.i, true);
			node.range.start = this.start(from);
			this.body.push(node);
		} else if (k === T.Actor) this.signal(from);
		else if (k === T.Link && [...ARROW_TOKENS, T.Parens].includes(this.kind(from + 1))) this.signal(from);
		else if (k === T.Note) this.note(from);
		else if (MENUS[k] !== void 0) this.menu(from);
		else if (k === T.Activate || k === T.Deactivate) this.activation(from);
		else if (k === T.Autonumber) this.autonumber(from);
		else if (k === T.Title || k === T.LegacyTitle || k === T.AccTitle || k === T.AccDescr || k === T.AccDescrMultilineValue) this.text(from);
		else if (FRAGMENTS[k] !== void 0 || k === T.Rect || k === T.Box) this.open(from);
		else this.fail(DOC_KINDS);
	}
	/** A block keyword and its text: `loop …`, `rect …`, `box …`, … Opens a frame. */
	open(from) {
		const { db, st, frames } = this;
		const k = this.kind();
		this.i++;
		const rest = this.expect(REST);
		const text = this.raw(rest);
		const opener = this.range(from, rest);
		const word = this.raw(from);
		const fragment = FRAGMENTS[k];
		const base = {
			id: "",
			range: { ...opener },
			children: []
		};
		let node;
		let kind;
		let opened;
		if (fragment !== void 0) {
			const n = (this.fragmentCount.get(fragment) ?? 0) + 1;
			this.fragmentCount.set(fragment, n);
			const label = parseMessage(text);
			node = {
				...base,
				id: `f:${fragment}#${n}`,
				type: "Fragment",
				fragment,
				label: label.text
			};
			opened = db.openFragment(node.id, fragment, label);
			kind = fragment;
		} else if (k === T.Rect) {
			const color = parseMessage(text).text;
			node = {
				...base,
				id: this.ids.statement("st"),
				type: "Rect",
				color
			};
			db.openRect(node.id, color);
			kind = "rect";
		} else {
			const data = parseBoxData(text);
			node = {
				...base,
				id: this.ids.statement("box"),
				type: "Box",
				label: data.text ?? ""
			};
			if (data.color !== "transparent") node.color = data.color;
			db.openBox(node.id, data);
			kind = "box";
		}
		const span = st.beginStatement(kind, opener.start);
		const body = node.children;
		const frame = {
			keyword: k,
			word,
			opener,
			span,
			node,
			body
		};
		if (opened) frame.fragment = opened;
		this.body.push(frame.node);
		frames.push(frame);
		if (frames.length === this.maxDepth + 1) st.diagnostics.error(LIMIT_CODES.maxDepth, `Blocks are nested ${frames.length} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`, opener);
	}
	/** `else …`, `and …` or `option …` inside its fragment. */
	section(from) {
		const { st, db } = this;
		const k = this.kind();
		const frame = this.frames[this.frames.length - 1];
		const fragment = frame?.fragment;
		if (!frame || !fragment || SECTION_OF[fragment.fragment] !== k) {
			const name = SECTION_NAMES[k] ?? "";
			const owner = SECTION_OWNERS[k] ?? "`critical`";
			const where = this.range(from);
			st.diagnostics.error("UNEXPECTED_SECTION", `Unexpected \`${name}\`: it divides ${owner} blocks only${frame ? `, and the innermost open block here is \`${frame.word}\`` : ""}.`, where);
			throw STOP;
		}
		this.i++;
		const rest = this.expect(REST);
		const label = parseMessage(this.raw(rest));
		const range = this.range(from, rest);
		const ast = this.ids.statement("st");
		db.section(fragment, ast, label);
		if (frame.section) st.endStatement(frame.section.span, this.end(from - 1));
		const node = {
			id: ast,
			type: "Section",
			range,
			label: label.text,
			children: []
		};
		const span = st.beginStatement(SECTION_NAMES[k] ?? "section", range.start);
		if (frame.section) frame.section.node.range.end = this.end(from - 1);
		frame.node.children.push(node);
		frame.body = node.children;
		frame.section = {
			node,
			span
		};
	}
	/** `end`: closes the innermost block. */
	close(from) {
		const { st, db, frames } = this;
		if (this.danglingEnd === frames.length) {
			this.danglingEnd = -1;
			this.i++;
			return;
		}
		const frame = frames.pop();
		if (!frame) {
			st.diagnostics.error("UNEXPECTED_END", "Unexpected `end`: there is no open block (`loop`, `alt`, `box`, …) to close here.", this.range(from));
			this.i++;
			throw STOP;
		}
		this.i++;
		const end = this.end(from);
		this.closeFrame(frame, end, this.end(from - 1));
		if (frame.keyword === T.Box) db.closeBox();
		else db.close();
	}
	/** Close `frame` at `end`; its last section ends at `sectionEnd`, before the `end` line. */
	closeFrame(frame, end, sectionEnd = end) {
		if (frame.section) {
			frame.section.node.range.end = sectionEnd;
			this.st.endStatement(frame.section.span, sectionEnd);
		}
		frame.node.range.end = end;
		this.st.endStatement(frame.span, end);
	}
	/** The `box … end` body: participant statements and line breaks only (jison `box_section`). */
	boxLine(from) {
		const k = this.kind();
		if (PARTICIPANT_KEYWORDS.includes(k)) {
			this.body.push(this.participantStatement(from, false));
			return;
		}
		const frame = this.frames.pop();
		this.st.diagnostics.error("UNCLOSED_BLOCK", "Unclosed `box`: this `box` holds participant lines only, and a line that is not a participant line comes before its `end`. Add `end` after its participants.", frame.opener, { related: [{
			message: "This line is not a participant line.",
			range: this.range(from)
		}] });
		this.closeFrame(frame, this.end(from - 1));
		this.db.closeBox();
		this.danglingEnd = this.frames.length;
	}
	/** `sequenceDiagram`, after optional line breaks (jison `start`). */
	header() {
		for (;;) {
			this.tested(HEADER_START);
			if (!inKindSet(NEWLINE, this.kind())) break;
			this.i++;
		}
		const from = this.i;
		try {
			this.tested(HEADER);
			if (this.kind() !== T.SD) this.fail(HEADER, "a sequence diagram starts with `sequenceDiagram`");
			this.i++;
			const range = this.range(from);
			this.st.statement("header", range);
			this.children.push({
				id: this.ids.statement("header"),
				type: "Header",
				range
			});
		} catch (e) {
			if (e !== STOP) throw e;
			this.recover();
		}
	}
	/** What a line may start with inside `frame` (or at the top). */
	expected(frame) {
		if (!frame) return DOC_KINDS;
		if (frame.keyword === T.Box) return BOX_KINDS;
		const section = frame.fragment && SECTION_OF[frame.fragment.fragment];
		return (section === void 0 ? void 0 : SECTION_KINDS[section]) ?? BLOCK_KINDS;
	}
	/** The statements up to the end of the text, through every block (jison `document`). */
	document() {
		const { frames, st, src } = this;
		for (;;) {
			const frame = frames[frames.length - 1];
			const inBox = frame?.keyword === T.Box;
			this.tested(this.expected(frame));
			const k = this.kind();
			if (k === Kind.EOF) break;
			const from = this.i;
			try {
				if (inKindSet(NEWLINE, k) || k === T.Invalid && !inBox) this.i++;
				else if (k === T.End) this.close(from);
				else if (inBox) this.boxLine(from);
				else if (k === T.Else || k === T.And || k === T.Option) this.section(from);
				else this.statement(from);
			} catch (e) {
				if (e !== STOP) throw e;
				this.recover();
			}
		}
		while (frames.length > 0) {
			const frame = frames.pop();
			const { word } = frame;
			st.diagnostics.error("UNCLOSED_BLOCK", `Unclosed \`${word}\`: this \`${word}\` has no \`end\`. Add \`end\` to close it.`, frame.opener, eofNote(src));
			this.closeFrame(frame, src.length);
			if (frame.keyword === T.Box) this.db.closeBox();
			else this.db.close();
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/parser/detect.js
/**
* Sequence detection, as v12's detector saw the text (`/^\s*sequenceDiagram/` after the front
* matter, with directives and `%%` comments removed).
*/
function detectSequence(src, pre = preprocess(src)) {
	return src.startsWith("sequenceDiagram", diagramStart(src, pre));
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/render/arrows.js
/** The message line's width (v12 `.messageLine0/1`), which strokeWidth markers scale with. */
const MESSAGE_STROKE = 1.5;
const DOTTED = "3, 3";
/** v12's curved self message: its second control point is 1.5 drops below the start. */
const SELF_CURVE_C2_DROP = 1.5;
/** v12 `drawSequenceNumber`: the text shrinks past 3, then past 5 characters. */
const NUMBER_LENGTHS = {
	short: 3,
	medium: 5
};
const HEADS = {
	arrow: {
		paths: [[
			[0, 0],
			[10, 5],
			[0, 10]
		]],
		ref: [7.9, 5],
		scale: 1,
		stroked: false,
		strokeWidth: 1
	},
	open: {
		paths: [[
			[18, 7],
			[9, 13],
			[14, 7],
			[9, 1]
		]],
		ref: [15.5, 7],
		scale: MESSAGE_STROKE,
		stroked: false
	},
	cross: {
		paths: [[[1, 2], [6, 7]], [[6, 2], [1, 7]]],
		ref: [4, 4.5],
		scale: MESSAGE_STROKE,
		stroked: true,
		strokeWidth: 4 / 3 * MESSAGE_STROKE
	},
	solidTop: {
		paths: [[
			[0, 0],
			[10, 8],
			[0, 8]
		]],
		ref: [7.9, 7.25],
		scale: 1,
		stroked: false
	},
	solidBottom: {
		paths: [[
			[0, 0],
			[10, 0],
			[0, 8]
		]],
		ref: [7.9, .75],
		scale: 1,
		stroked: false
	},
	stickTop: {
		paths: [[[0, 0], [7, 7]]],
		ref: [7.5, 7],
		scale: 1,
		stroked: true,
		strokeWidth: 1.5
	},
	stickBottom: {
		paths: [[[0, 7], [7, 0]]],
		ref: [7.5, 0],
		scale: 1,
		stroked: true,
		strokeWidth: 1.5
	}
};
const isDotted = (arrow) => arrow.includes("dotted");
const isBidirectional = (arrow) => arrow.startsWith("bidirectional");
/** `points` in a marker's units, placed with `ref` on `at` and turned by `angle` radians. */
function placePoints(points, ref, scale, at, angle) {
	const cos = Math.cos(angle);
	const sin = Math.sin(angle);
	const out = [];
	for (const [px, py] of points) {
		const dx = (px - ref[0]) * scale;
		const dy = (py - ref[1]) * scale;
		out.push(at[0] + dx * cos - dy * sin, at[1] + dx * sin + dy * cos);
	}
	return out;
}
function drawHead(w, name, at, angle, paint) {
	const head = HEADS[name];
	for (const path of head.paths) {
		const points = placePoints(path, head.ref, head.scale, at, angle);
		if (head.stroked) w.leaf("polyline", {
			class: "arrowhead",
			points,
			fill: "none",
			stroke: paint,
			"stroke-width": head.strokeWidth
		});
		else w.leaf("polygon", {
			class: "arrowhead",
			points,
			fill: paint,
			stroke: head.strokeWidth === void 0 ? void 0 : paint,
			"stroke-width": head.strokeWidth
		});
	}
}
/**
* The x a line starts and ends at, moved clear of a sequence number as v12 `drawMessage`
* moved it, central connections included.
*/
function lineEnds(m, d) {
	let x1 = m.startX;
	let x2 = m.stopX;
	if (!m.number || m.self) return [x1, x2];
	const fromCircle = m.central === "from" || m.central === "both";
	if (isBidirectional(m.arrow)) {
		if (x1 < x2) x1 += 2 * d.numberShift;
		else {
			x1 -= d.numberShift + (m.central ? d.numberCentralShift : 0);
			if (fromCircle) x1 -= d.numberCentralFromShift;
		}
	} else if (REVERSE_ARROWS.has(m.arrow)) {
		if (x2 > x1) x2 -= 2 * d.numberShift;
		else {
			x2 -= d.numberShift;
			if (fromCircle) x1 -= d.numberCentralFromShift;
		}
		if (m.central) x2 += d.numberCentralReverseShift;
	} else x1 = m.number.x;
	return [x1, x2];
}
/** The line (or self loop) and its heads. */
function drawMessageLine(w, m, rightAngles, paint, d) {
	const lineAttrs = {
		class: isDotted(m.arrow) ? "messageLine1" : "messageLine0",
		fill: "none",
		stroke: paint.line,
		"stroke-width": MESSAGE_STROKE,
		"stroke-dasharray": isDotted(m.arrow) ? DOTTED : void 0
	};
	const { start, end } = ARROW_HEADS[m.arrow];
	if (m.self) {
		const y = m.y;
		const x = m.startX;
		const x0 = x + (m.number && (start !== void 0 || isBidirectional(m.arrow)) ? d.numberSelfShift : 0);
		const { right, bottom } = m.self;
		const p = w.path().moveTo(x0, y);
		let endAngle;
		let startAngle;
		if (rightAngles) {
			p.lineTo(right, y).lineTo(right, bottom).lineTo(x, bottom);
			endAngle = Math.PI;
			startAngle = Math.PI;
		} else {
			const drop = bottom - y;
			const c1 = [x0 + (right - x), y - drop / 2];
			const c2 = [right, y + drop * SELF_CURVE_C2_DROP];
			p.curveTo(c1[0], c1[1], c2[0], c2[1], x, bottom);
			endAngle = Math.atan2(bottom - c2[1], x - c2[0]);
			startAngle = Math.atan2(c1[1] - y, c1[0] - x0) + Math.PI;
		}
		w.leaf("path", {
			...lineAttrs,
			d: p.done()
		});
		if (end) drawHead(w, end, [x, bottom], endAngle, paint.line);
		if (start) drawHead(w, start, [x0, y], startAngle, paint.line);
		return;
	}
	const [x1, x2] = lineEnds(m, d);
	w.leaf("line", {
		...lineAttrs,
		x1,
		y1: m.y,
		x2,
		y2: m.y
	});
	const angle = x2 >= x1 ? 0 : Math.PI;
	if (end) drawHead(w, end, [x2, m.y], angle, paint.line);
	if (start) drawHead(w, start, [x1, m.y], angle + Math.PI, paint.line);
}
/** Central connection circles `()` on the lifelines (v12 `drawCentralConnection`). */
function drawCentral(w, m, columns, fill, d) {
	if (!m.central) return;
	const from = columns.get(m.from);
	const to = columns.get(m.to);
	if (!from || !to) return;
	let fromX = from.lifeline.x;
	let toX = to.lifeline.x;
	const ltr = fromX <= toX;
	const reverse = REVERSE_ARROWS.has(m.arrow);
	const offset = ltr ? d.centralNumberOffset : -d.centralNumberOffset;
	if (m.number) {
		if (m.central === "to" && reverse) toX -= offset;
		if (m.central === "from" && !reverse) fromX += offset;
		if (m.central === "both") {
			if (reverse) toX -= offset;
			else fromX += offset;
		}
	}
	const circle = (cx) => w.leaf("circle", {
		class: "centralConnection",
		cx,
		cy: m.y,
		r: d.centralRadius,
		fill
	});
	if (m.central === "from" || m.central === "both") circle(fromX);
	if (m.central === "to" || m.central === "both") circle(toX);
}
/** The autonumber badge: a filled circle and the number (v12 `-sequencenumber` marker). */
function drawNumber(w, m, paint, d) {
	if (!m.number || !paint.number) return;
	const { value, x } = m.number;
	const text = String(value);
	const [short, medium, long] = d.numberFontSizes;
	let size = short;
	if (text.length > NUMBER_LENGTHS.medium) size = long;
	else if (text.length > NUMBER_LENGTHS.short) size = medium;
	w.leaf("circle", {
		class: "sequenceNumberCircle",
		cx: x,
		cy: m.y,
		r: d.numberRadius,
		fill: paint.number.fill
	});
	w.open("text", {
		class: "sequenceNumber",
		x,
		y: m.y + d.numberBaseline,
		"font-size": size,
		"text-anchor": "middle",
		fill: paint.number.text
	});
	w.text(text);
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/render/paint.js
const NORMAL = 400;
function fontAttrs(f, family, size) {
	return {
		"font-family": f.family === family ? void 0 : checkStyle(["font-family:" + f.family]).text["font-family"],
		"font-size": f.size === size ? void 0 : f.size,
		"font-weight": f.weight === NORMAL ? void 0 : String(f.weight)
	};
}
/** Every theme variable the body uses; groups the layout has none of are left out. */
function paints(ctx, l) {
	const { theme } = ctx;
	const family = theme.value("fontFamily");
	const size = theme.number("fontSize");
	const f = fontsOf(ctx);
	return {
		actor: {
			fill: theme.color("actorBkg"),
			stroke: theme.color("actorBorder"),
			strokeWidth: theme.length("strokeWidth"),
			text: theme.color("actorTextColor"),
			line: theme.color("actorLineColor"),
			radius: theme.number("actorRadius")
		},
		signal: {
			line: theme.color("signalColor"),
			text: theme.color("signalTextColor")
		},
		number: l.messages.some((m) => m.number) ? {
			fill: theme.color("signalColor"),
			text: theme.color("sequenceNumberColor")
		} : void 0,
		note: l.notes.length > 0 ? {
			fill: theme.color("noteBkgColor"),
			stroke: theme.color("noteBorderColor"),
			text: theme.color("noteTextColor")
		} : void 0,
		frame: l.fragments.length > 0 ? {
			line: theme.color("labelBoxBorderColor"),
			tabFill: theme.color("labelBoxBkgColor"),
			tabText: theme.color("labelTextColor"),
			title: theme.color("loopTextColor")
		} : void 0,
		activation: l.activations.length > 0 ? {
			fill: theme.color("activationBkgColor"),
			stroke: theme.color("activationBorderColor"),
			opaque: theme.color("mainBkg")
		} : void 0,
		box: l.boxes.length > 0 ? {
			stroke: theme.color("nodeBorder"),
			text: theme.color("textColor")
		} : void 0,
		rect: l.rects.some((r) => r.color.trim() === "" || !checkCssColor(r.color)) ? theme.color("rectBkgColor") : void 0,
		title: l.title ? theme.color("textColor") : void 0,
		shadow: theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow"),
		slotOf: paletteSlots(theme),
		fonts: {
			actor: fontAttrs(f.actor, family, size),
			message: fontAttrs(f.message, family, size),
			note: fontAttrs(f.note, family, size)
		}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/render/symbols.js
/** v12's figure lines and circles take its `line` / `.actor-man circle` CSS width. */
const FIGURE_STROKE = 2;
/**
* The stick figure (v12 `ACTOR_GLYPH_*`, `ACTOR_TYPE_WIDTH`), unscaled, down from its classic
* top; its height (head top -5 to feet 60) is the metrics' `figureLabelHeight`.
*/
const STICK = {
	head: 10,
	headRadius: 15,
	neck: 25,
	hip: 45,
	arms: 33,
	feet: 60,
	halfSpan: 18,
	/** The right leg ends 2 short of the arm span. */
	rightFoot: 16
};
const CONTROL_CY = 32;
const ENTITY_CY = 31;
const BOUNDARY_CY = 33;
/** The boundary's bar: 2.5 radii left of the centre, to 15 px short of the circle, ticks ±10. */
const BOUNDARY_BAR_RADII = 2.5;
const BOUNDARY_GAP = 15;
const BOUNDARY_TICK = 10;
/** v12's database cylinder is the middle third of its box. */
const CYLINDER_PARTS = 3;
/** v12's cylinder: its ends' ry is rx / (2.5 + w / 50) for a body w wide. */
const CYLINDER_RY = {
	base: 2.5,
	per: 50
};
const CONTROL_HEAD = {
	points: [
		[14.4, 5.6],
		[7.2, 10.4],
		[8.8, 5.6],
		[7.2, .8]
	],
	ref: [11, 5.8],
	scale: FIGURE_STROKE,
	angle: 172.5 * Math.PI / 180,
	/** The marker's 1.2, in its units. */
	strokeWidth: 1.2 * FIGURE_STROKE
};
const fillOf = (s) => s.tint?.fill ?? s.paint.fill;
const strokeOf = (s) => s.tint?.stroke ?? s.paint.stroke;
/** The box kinds' outline paint. */
const boxAttrs = (s) => ({
	class: "actor",
	fill: fillOf(s),
	stroke: strokeOf(s),
	"stroke-width": s.paint.strokeWidth
});
/** The figure kinds' group paint; lines and circles inherit it. */
const figureAttrs = (s) => ({
	fill: fillOf(s),
	stroke: strokeOf(s),
	"stroke-width": FIGURE_STROKE,
	filter: s.shadow
});
function participant(s) {
	const { p, y, w } = s;
	const r = s.paint.radius;
	w.leaf("rect", {
		...boxAttrs(s),
		x: p.x,
		y,
		width: p.width,
		height: p.height,
		rx: r,
		ry: r,
		filter: s.shadow
	});
}
function collections(s) {
	const { p, y, w } = s;
	w.open("g", { filter: s.shadow });
	const rect = {
		...boxAttrs(s),
		width: p.width,
		height: p.height - (p.stackInset ?? 0)
	};
	const off = s.m.stackOffset;
	w.leaf("rect", {
		...rect,
		x: p.x,
		y
	});
	w.leaf("rect", {
		...rect,
		x: p.x - off,
		y: y + off
	});
	w.close();
}
function queue(s) {
	const { p, y, w } = s;
	const h = p.height;
	const ry = h / 2;
	const rx = ry / (CYLINDER_RY.base + h / CYLINDER_RY.per);
	const left = p.x + rx;
	const right = p.x + p.width - rx;
	const body = w.path().moveTo(left, y).arcTo(rx, ry, 0, false, false, left, y + h).lineTo(right, y + h).arcTo(rx, ry, 0, false, false, right, y).close().done();
	const cap = w.path().moveTo(right, y).arcTo(rx, ry, 0, false, false, right, y + h).done();
	w.open("g", {
		...boxAttrs(s),
		filter: s.shadow
	});
	w.leaf("path", { d: body });
	w.leaf("path", { d: cap });
	w.close();
}
function database(s) {
	const { p, y, w } = s;
	const third = p.width / CYLINDER_PARTS;
	const rx = third / 2;
	const h = p.band ? p.band.height : third;
	const ry = Math.min(rx / (CYLINDER_RY.base + third / CYLINDER_RY.per), h / 2);
	const y0 = s.glyphBottom !== void 0 ? s.glyphBottom - h - ry : y;
	const x0 = p.x + third;
	const x1 = x0 + third;
	const top = y0 + 2 * ry;
	const d = w.path().moveTo(x0, top).arcTo(rx, ry, 0, false, false, x1, top).arcTo(rx, ry, 0, false, false, x0, top).lineTo(x0, y0 + h).arcTo(rx, ry, 0, false, false, x1, y0 + h).lineTo(x1, top).done();
	w.leaf("path", {
		...boxAttrs(s),
		d,
		filter: s.shadow
	});
}
function actor(s) {
	const { p, y, w } = s;
	const cx = p.x + p.width / 2;
	const bottom = s.glyphBottom;
	const k = p.band && bottom !== void 0 ? p.band.height / s.m.figureLabelHeight : 1;
	const gy = (o) => bottom !== void 0 ? bottom - (STICK.feet - o) * k : y + o;
	const gx = (o) => cx + o * k;
	w.open("g", {
		...figureAttrs(s),
		filter: void 0
	});
	w.leaf("line", {
		x1: cx,
		y1: gy(STICK.neck),
		x2: cx,
		y2: gy(STICK.hip)
	});
	w.leaf("line", {
		x1: gx(-STICK.halfSpan),
		y1: gy(STICK.arms),
		x2: gx(STICK.halfSpan),
		y2: gy(STICK.arms)
	});
	w.leaf("line", {
		x1: gx(-STICK.halfSpan),
		y1: gy(STICK.feet),
		x2: cx,
		y2: gy(STICK.hip)
	});
	w.leaf("line", {
		x1: cx,
		y1: gy(STICK.hip),
		x2: gx(STICK.rightFoot),
		y2: gy(STICK.feet)
	});
	w.leaf("circle", {
		cx,
		cy: gy(STICK.head),
		r: STICK.headRadius * k
	});
	w.close();
}
/**
* A round symbol's circle: on the band it fills the band, touching its bottom edge (v12 neo's
* 22 px circle on a 44 px band), and `k` scales its other parts; else v12 classic.
*/
function round(s, classicCy) {
	const cx = s.p.x + s.p.width / 2;
	const classic = s.m.figureRadius;
	if (!s.p.band || s.glyphBottom === void 0) return {
		cx,
		cy: s.y + classicCy,
		r: classic,
		k: 1
	};
	const r = s.p.band.height / 2;
	return {
		cx,
		cy: s.glyphBottom - r,
		r,
		k: r / classic
	};
}
function control(s) {
	const { w } = s;
	const { cx, cy, r, k } = round(s, CONTROL_CY);
	w.open("g", {
		...figureAttrs(s),
		filter: void 0
	});
	w.leaf("circle", {
		cx,
		cy,
		r,
		filter: s.shadow
	});
	const h = CONTROL_HEAD;
	w.leaf("polygon", {
		points: placePoints(h.points, h.ref, h.scale * Math.min(k, 1), [cx, cy - r], h.angle),
		"stroke-width": h.strokeWidth
	});
	w.close();
}
function entity(s) {
	const { w } = s;
	const { cx, cy, r } = round(s, ENTITY_CY);
	w.open("g", figureAttrs(s));
	w.leaf("circle", {
		cx,
		cy,
		r
	});
	w.leaf("line", {
		x1: cx - r,
		y1: cy + r,
		x2: cx + r,
		y2: cy + r
	});
	w.close();
}
function boundary(s) {
	const { w } = s;
	const { cx, cy, r, k } = round(s, BOUNDARY_CY);
	const bar = cx - BOUNDARY_BAR_RADII * r;
	const tick = BOUNDARY_TICK * k;
	w.open("g", figureAttrs(s));
	w.leaf("line", {
		x1: bar,
		y1: cy,
		x2: cx - BOUNDARY_GAP * k,
		y2: cy
	});
	w.leaf("line", {
		x1: bar,
		y1: cy - tick,
		x2: bar,
		y2: cy + tick
	});
	w.leaf("circle", {
		cx,
		cy,
		r
	});
	w.close();
}
const SYMBOLS = {
	participant,
	collections,
	queue,
	database,
	actor,
	control,
	entity,
	boundary
};
/** Kinds drawn as a figure above their label (v12 `actor-man`), the rest as a box. */
const FIGURES = /* @__PURE__ */ new Set([
	"actor",
	"control",
	"entity",
	"boundary"
]);
/**
* One participant symbol and its label, as a group classed like v12's (`actor-top` /
* `actor-bottom`, `actor-man` for figures). The label carries `data-id` only.
*/
function drawSymbol(scene, position) {
	const { p, w } = scene;
	const figure = FIGURES.has(p.kind);
	const bottom = position === "bottom";
	const s = p.band ? {
		...scene,
		glyphBottom: scene.y + (bottom ? p.band.bottom : p.band.top)
	} : scene;
	w.open("g", {
		class: `${figure ? "actor-man " : ""}actor-${position}`,
		"data-id": p.id
	});
	SYMBOLS[p.kind](s);
	const dx = p.kind === "collections" ? -s.m.stackOffset : 0;
	const labelY = bottom ? p.bottomLabelY ?? p.labelY : p.labelY;
	w.label(p.label, p.x + dx + p.width / 2, s.y + labelY, {
		class: `actor ${figure ? "actor-man" : "actor-box"}`,
		"data-id": p.id,
		fill: s.paint.text
	});
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/render/render.js
/** v12 `.loopLine`: 2px, dashed 2,2; sections dashed 3,3. */
const FRAME_STROKE = 2;
const FRAME_DASH = "2, 2";
const SECTION_DASH = "3, 3";
/** v12 `drawLabel`: the tab's cut corner. */
const TAB_CUT = 7;
const TAB_SLANT = 1.2;
/** v12 lifelines take the `line` CSS width (2px). */
const LIFELINE_STROKE = 2;
/** Writes the whole `<svg>` document for a laid-out sequence diagram. */
function renderSequence(model, layout, ctx, w) {
	const scene = {
		w,
		model,
		layout,
		ctx,
		paint: paints(ctx, layout),
		columns: new Map(layout.participants.map((p) => [p.id, p])),
		order: new Map(model.participants.map((p, i) => [p.id, i])),
		m: sequenceMetrics(ctx.units, ctx.config.sequence, ctx.theme)
	};
	openRoot(scene);
	if (layout.boxes.length > 0) drawBoxes(scene);
	if (layout.rects.length > 0) drawRects(scene);
	drawParticipants(scene);
	if (layout.activations.length > 0) drawActivations(scene);
	if (layout.fragments.length > 0) drawFragments(scene);
	if (layout.notes.length > 0) drawNotes(scene);
	drawMessages(scene);
	if (layout.title && scene.paint.title) w.label(layout.title.text, centreX(layout.title), centreY(layout.title), {
		class: "sequenceTitle",
		fill: scene.paint.title
	});
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1). */
function openRoot({ w, layout, ctx, model }) {
	const { theme, config } = ctx;
	const font = theme.font();
	const fontSize = theme.length("fontSize");
	openSvgRoot(w, ctx, {
		name: "sequence",
		viewBox: layout.bounds,
		maxWidth: config.sequence?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": font,
			"font-size": fontSize
		}
	});
}
/** An author colour (`rect`, `box`), checked; a refused one warns and takes `fallback`. */
function authorColor(scene, color, ast, fallback) {
	if (color.trim() === "") return fallback;
	const safe = checkCssColor(color);
	if (safe) return safe;
	scene.ctx.warn({
		code: "STYLE_VALUE_DROPPED",
		message: `Dropped the colour ${JSON.stringify(color)}: it is not a CSS colour Mermaid allows`,
		astIds: [ast]
	});
	return fallback;
}
/** `box` groups behind their participants (v12 `drawBox`). */
function drawBoxes(scene) {
	const { w, layout, paint } = scene;
	const boxPaint = paint.box;
	w.open("g", { class: "boxes" });
	for (const box of layout.boxes) drawBox(scene, box, boxPaint);
	w.close();
}
function drawBox(scene, box, boxPaint) {
	const { w, paint } = scene;
	w.open("g", {
		class: "box",
		"data-id": box.ast,
		"data-ast": box.ast
	});
	w.leaf("rect", {
		class: "rect",
		x: box.x,
		y: box.y,
		width: box.width,
		height: box.height,
		fill: box.color === void 0 ? "none" : authorColor(scene, box.color, box.ast, "none"),
		stroke: boxPaint.stroke,
		filter: paint.shadow
	});
	if (box.label) w.label(box.label.text, centreX(box.label), centreY(box.label), {
		class: "text",
		"data-id": box.ast,
		fill: boxPaint.text,
		...paint.fonts.message
	});
	w.close();
}
/**
* `rect` background blocks (v12 `drawBackgroundRect`): filled, with no stroke and no shadow. v12's
* `g rect.rect` style never matched them, as they sit directly under the `<svg>`.
*/
function drawRects(scene) {
	const { w, layout } = scene;
	w.open("g", { class: "rects" });
	for (const r of layout.rects) drawRect(scene, r);
	w.close();
}
function drawRect(scene, r) {
	const { w, paint } = scene;
	w.leaf("rect", {
		class: "rect",
		"data-id": r.ast,
		"data-ast": r.ast,
		x: r.x,
		y: r.y,
		width: r.width,
		height: r.height,
		fill: authorColor(scene, r.color, r.ast, paint.rect ?? "none")
	});
}
/** Each participant: its lifeline, its top symbol and its mirrored bottom symbol. */
function drawParticipants(scene) {
	const { w, layout, paint } = scene;
	w.open("g", {
		class: "participants",
		...paint.fonts.actor
	});
	for (const p of layout.participants) drawParticipant(scene, p);
	w.close();
}
function drawParticipant(scene, p) {
	const { w, paint } = scene;
	const tint = paint.slotOf(scene.order.get(p.id) ?? 0);
	w.open("g", {
		class: `participant participant-${p.kind}`,
		"data-id": p.id,
		"data-ast": p.ast,
		"data-color-id": tint?.id
	});
	const { x, y1, y2 } = p.lifeline;
	if (y2 > y1) w.leaf("line", {
		class: "actor-line",
		"data-id": p.id,
		x1: x,
		y1,
		x2: x,
		y2,
		stroke: paint.actor.line,
		"stroke-width": LIFELINE_STROKE
	});
	const symbol = {
		w,
		p,
		paint: paint.actor,
		tint,
		shadow: paint.shadow,
		m: scene.m
	};
	drawSymbol({
		...symbol,
		y: p.top
	}, "top");
	if (p.bottom !== void 0) drawSymbol({
		...symbol,
		y: p.bottom
	}, "bottom");
	w.close();
}
/** Activation bars (v12 `drawActivation`): `activation0`–`2` by nesting depth. */
function drawActivations(scene) {
	const { w, layout, paint } = scene;
	const a = paint.activation;
	w.open("g", { class: "activations" });
	for (const bar of layout.activations) {
		const tint = paint.slotOf(scene.order.get(bar.participant) ?? 0);
		w.leaf("rect", {
			class: `activation${bar.depth % 3}`,
			"data-id": bar.ast ?? bar.message ?? bar.participant,
			"data-ast": bar.ast,
			"data-color-id": tint?.id,
			x: bar.x,
			y: bar.y,
			width: bar.width,
			height: bar.height,
			fill: tint ? tint.fill ?? a.opaque : a.fill,
			stroke: tint?.stroke ?? a.stroke
		});
	}
	w.close();
}
/** Fragment frames: a dashed border, the keyword tab, the title and section dividers. */
function drawFragments(scene) {
	const { w, layout, paint } = scene;
	w.open("g", {
		class: "fragments",
		...paint.fonts.message
	});
	for (const f of layout.fragments) drawFragment(scene, f);
	w.close();
}
function drawFragment(scene, f) {
	const { w, paint } = scene;
	const frame = paint.frame;
	const line = {
		class: "loopLine",
		stroke: frame.line,
		"stroke-width": FRAME_STROKE,
		"stroke-dasharray": FRAME_DASH
	};
	const x2 = f.x + f.width;
	const y2 = f.y + f.height;
	w.open("g", {
		class: `fragment fragment-${f.kind}`,
		"data-id": f.ast,
		"data-ast": f.ast
	});
	w.leaf("line", {
		...line,
		x1: f.x,
		y1: f.y,
		x2,
		y2: f.y
	});
	w.leaf("line", {
		...line,
		x1: x2,
		y1: f.y,
		x2,
		y2
	});
	w.leaf("line", {
		...line,
		x1: f.x,
		y1: y2,
		x2,
		y2
	});
	w.leaf("line", {
		...line,
		x1: f.x,
		y1: f.y,
		x2: f.x,
		y2
	});
	const t = f.tab;
	const cut = Math.min(TAB_CUT, t.height, t.width / TAB_SLANT);
	w.leaf("polygon", {
		class: "labelBox",
		points: [
			t.x,
			t.y,
			t.x + t.width,
			t.y,
			t.x + t.width,
			t.y + t.height - cut,
			t.x + t.width - cut * TAB_SLANT,
			t.y + t.height,
			t.x,
			t.y + t.height
		],
		fill: frame.tabFill,
		stroke: frame.line,
		filter: paint.shadow
	});
	w.label(t.text, centreX(t), centreY(t), {
		class: "labelText",
		"data-id": f.ast,
		fill: frame.tabText
	});
	if (f.title) w.label(f.title.text, centreX(f.title), centreY(f.title), {
		class: "loopText",
		"data-id": f.ast,
		fill: frame.title
	});
	for (const section of f.sections) {
		const id = section.ast ?? f.ast;
		w.open("g", {
			class: "loopSection",
			"data-id": id,
			"data-ast": section.ast
		});
		w.leaf("line", {
			...line,
			"stroke-dasharray": SECTION_DASH,
			x1: f.x,
			y1: section.y,
			x2,
			y2: section.y
		});
		if (section.label) w.label(section.label.text, centreX(section.label), centreY(section.label), {
			class: "sectionTitle",
			"data-id": id,
			fill: frame.title
		});
		w.close();
	}
	w.close();
}
/**
* A multi-line label's lines at the edge `messageAlign` or `noteAlign` names, as v12 anchors
* each line (`text-anchor` start or end, #1241): `left` starts every line at the box's left edge,
* `right` ends every line at its right edge. Each line keeps its own indent (a bullet's hang).
* `center`, and a one-line label, draw as measured.
*/
function aligned(text, align) {
	if (text.lines.length < 2) return text;
	if (align === "left") return {
		...text,
		left: true
	};
	if (align === "right") return {
		...text,
		left: true,
		indents: text.widths.map((w, i) => text.width - w + (text.indents[i] ?? 0))
	};
	return text;
}
/** Notes (v12 `drawNote`). */
function drawNotes(scene) {
	const { w, layout, paint, ctx } = scene;
	const align = ctx.config.sequence?.noteAlign;
	const note = paint.note;
	w.open("g", {
		class: "notes",
		...paint.fonts.note
	});
	for (const n of layout.notes) {
		w.open("g", {
			class: `note-${n.placement}`,
			"data-id": n.ast,
			"data-ast": n.ast
		});
		w.leaf("rect", {
			class: "note",
			x: n.x,
			y: n.y,
			width: n.width,
			height: n.height,
			fill: note.fill,
			stroke: note.stroke,
			filter: paint.shadow
		});
		w.label(aligned(n.label.text, align), centreX(n.label), centreY(n.label), {
			class: "noteText",
			"data-id": n.ast,
			fill: note.text
		});
		w.close();
	}
	w.close();
}
/** Messages, with their labels, central connections and sequence numbers. */
function drawMessages(scene) {
	const { w, layout, paint, ctx } = scene;
	const rightAngles = ctx.config.sequence?.rightAngles === true;
	const align = ctx.config.sequence?.messageAlign;
	const mp = {
		line: paint.signal.line,
		text: paint.signal.text,
		number: paint.number
	};
	w.open("g", {
		class: "messages",
		...paint.fonts.message
	});
	for (const m of layout.messages) {
		w.open("g", {
			class: "message",
			"data-id": m.ast,
			"data-ast": m.ast
		});
		if (m.label) w.label(aligned(m.label.text, align), centreX(m.label), centreY(m.label), {
			class: "messageText",
			"data-id": m.ast,
			fill: mp.text
		});
		drawMessageLine(w, m, rightAngles, mp, scene.m);
		drawCentral(w, m, scene.columns, mp.line, scene.m);
		drawNumber(w, m, mp, scene.m);
		w.close();
	}
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178): the title,
* participants, boxes, messages, notes and fragment labels, as written. Links are not labels.
*/
function sequenceLabels(model) {
	const out = [
		...model.title === void 0 ? [] : [model.title],
		...model.participants.map((p) => p.label),
		...model.boxes.map((b) => b.label)
	];
	for (const s of walk(model.statements)) if (s.kind === "message" || s.kind === "note") out.push(s.text);
	else if (s.kind === "fragment") for (const section of s.sections) out.push(section.label);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("actorTextColor at color - actorLineColor alc color - signalColor sc color - signalTextColor stc color - labelBoxBkgColor lbb color - labelBoxBorderColor lbr color - labelTextColor ltc color - loopTextColor lpt color - activationBkgColor acb color - activationBorderColor acr color - sequenceNumberColor snc color - rectBkgColor rcb color - actorRadius arx length - actorGlyphBand agb length - messageEndGap meg length - labelBoxExtraHeight lbx length - actorFooterPadding afp length -");
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/theme/table.js
/**
* v12 `look: neo` (#194): the participant box corner (`svgDraw.js`); the glyph band of
* `actorBands.ts` (`GLYPH_BAND_HEIGHT`), which also turns on its band model; the 3 px a message
* stops short of its target (`sequenceRenderer.ts` `buildMessageModel`); the 15 px taller
* fragment label tab (`svgDraw.js` `drawLoop`); the 30 px added below a diagram with
* participants (`sequenceRenderer.ts` viewBox).
*/
const NEO = {
	actorRadius: 6,
	actorGlyphBand: 44,
	messageEndGap: 3,
	labelBoxExtraHeight: 15,
	actorFooterPadding: 30
};
/** v12 classic: corner 3, no glyph band (per-shape symbols), and none of the neo extras. */
const CLASSIC = {
	actorRadius: 3,
	actorGlyphBand: 0,
	messageEndGap: 0,
	labelBoxExtraHeight: 0,
	actorFooterPadding: 0
};
/**
* v12 theme-neo.js, theme-redux.js and theme-redux-color.js fill a colourless `rect` with the
* background darkened 4 (khroma, HSL lightness); their dark themes keep theme-base's
* `tertiaryColor`.
*/
const REDUX_RECT = "darkenHsl(background, 4%)";
// node_modules/.pnpm/@mermaid-js+diagram-sequence@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sequence/dist/plugin.js
/**
* The sequence diagram plugin (DESIGN §12.1, spec #125): `layoutKind: 'custom'` with its own
* `SequenceLayout`. `parse` takes the whole source; `layout` measures and places everything;
* `render` writes the whole `<svg>` document into the writer. The registry loads it from the
* package's `mermaid` manifest, with the text hook from `./ascii` (#145).
*/
const sequence = {
	id: "sequence",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	detector: (text) => detectSequence(text),
	parse: (text, ctx) => {
		const caps = ctx.limits ?? resolveLimits(ctx.config);
		return parseSequence(text, {
			preprocessed: ctx.preprocessed,
			maxEdges: caps.maxEdges,
			maxNodes: caps.maxNodes,
			maxDepth: caps.maxDepth
		});
	},
	labels: sequenceLabels,
	layout: (model, ctx) => layoutSequence(model, ctx),
	render: (model, layout, ctx, w) => renderSequence(model, layout, ctx, w),
	theme: {
		vars: THEME_VARIABLE_TABLE,
		rules: { light: {
			actorTextColor: "inline(scaleLabelColor)",
			actorLineColor: "actorBorder",
			signalColor: "inline(linkInkColor)",
			signalTextColor: "inline(linkInkColor)",
			labelBoxBkgColor: "actorBkg",
			labelBoxBorderColor: "inline(frameBorder, actorBorder)",
			labelTextColor: "actorTextColor",
			loopTextColor: "actorTextColor",
			activationBkgColor: "inline(mutedBkg)",
			activationBorderColor: "inline(mutedBorder)",
			sequenceNumberColor: "inline(lineTextColor)",
			rectBkgColor: "canvasItemBkg3"
		} },
		families: {
			classic: {
				tokens: CLASSIC,
				dark: { rules: { activationBkgColor: "lightenHsl(mainBkg, 16%)" } }
			},
			redux: {
				tokens: NEO,
				rules: { rectBkgColor: REDUX_RECT },
				dark: {
					rules: { rectBkgColor: "tertiaryColor" },
					values: { signalColor: "#ffffff" }
				}
			},
			indigo: {
				fallback: "redux",
				rules: { actorLineColor: "signalColor" }
			},
			neo: {
				tokens: NEO,
				rules: { rectBkgColor: REDUX_RECT },
				dark: { rules: { rectBkgColor: "tertiaryColor" } }
			}
		}
	}
};
export { sequence };
