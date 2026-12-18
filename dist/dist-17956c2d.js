import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { i as prepareRequirement, n as angled, o as REQUIREMENT_METRICS, r as linesOf, t as layoutRequirement } from "./layout-6c2fbe50.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { c as ParseState, l as Probe, n as cook, s as sourceView } from "./source-view-4c83cce3.js";
import { a as kindSet, r as TokenCursor, t as ProbeCursor } from "./cursor-394d3dd4.js";
import { t as syncTo } from "./recovery-8ca10c59.js";
import { c as idEscaper, r as STOP } from "./support-37177b07.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { a as formatList } from "./diagnostics-03673152.js";
import { a as isLineEnd, n as codePointEnd } from "./chars-7c544850.js";
import { a as isWord, i as isSpace } from "./word-space-9a1d88ed.js";
import { i as lowerCode, t as StateLexer } from "./state-lexer-87c41153.js";
import { n as quotedEntities } from "./state-helpers-81c2182a.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
import { t as authoredColours } from "./authored-be368a34.js";
import { a as cls, c as paletteSlots, f as titleAt, p as titledViewBox, s as openSvgRoot } from "./document-186fb429.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { n as edgeLabel } from "./graph-22b6df3f.js";
import { o as routePath } from "./route-d0ce65aa.js";
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/generated/config-defaults.js
/** Defaults of the `requirement` config section. */
const requirementConfigDefaults = {
	"useMaxWidth": true,
	"theme": "default",
	"markdownAlwaysOn": true,
	"rect_fill": "#f9f9f9",
	"text_color": "#333",
	"rect_border_size": "0.5px",
	"rect_border_color": "#bbb",
	"rect_min_width": 200,
	"rect_min_height": 200,
	"fontSize": 14,
	"rect_padding": 10,
	"line_height": 20
};
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178): each box's
* `<<Kind>>`, name and body lines, each relation's `<<kind>>` and the front-matter title.
*/
function requirementLabels(model) {
	const out = [];
	const box = (lines) => {
		out.push(lines.kind, lines.name[0], ...lines.body.map(([, text]) => text));
	};
	for (const r of model.requirements) box(linesOf({
		is: "requirement",
		box: r
	}));
	for (const e of model.elements) box(linesOf({
		is: "element",
		box: e
	}));
	for (const r of model.relations) if (r.from !== void 0 && r.to !== void 0) out.push(angled(r.kind));
	if (model.title?.trim()) out.push(model.title.trim());
	return out;
}
const T = {
	/** `title`, one `\s` (a line break too), then `[^#\n;]+`: the whole token. No rule takes it. */
	Title: 16,
	/** `accTitle\s*:\s*` (the blanks and line breaks after the colon too). */
	AccTitle: 17,
	/** `[^\n]*` after {@link AccTitle}, untrimmed (possibly empty). */
	AccTitleValue: 18,
	/** `accDescr\s*:\s*`. */
	AccDescr: 19,
	/** `[^\n]*` after {@link AccDescr}, untrimmed (possibly empty). */
	AccDescrValue: 20,
	/** `accDescr\s*\{\s*` (jison returns no token for it). */
	AccDescrOpen: 21,
	/** `[^\}]*` inside `accDescr { … }`, line breaks included. */
	AccDescrMultilineValue: 22,
	/** The `}` closing `accDescr { … }` (jison returns no token for it). */
	AccDescrClose: 23,
	/**
	* `direction`, blanks and `TB`, `BT`, `RL` or `LR` (then `\b`) at the start of a line (D432),
	* nothing else of the line (v12's `.*direction\s+XX[^\n]*` took all of it, anywhere).
	*/
	DirectionTB: 24,
	DirectionBT: 25,
	DirectionRL: 26,
	DirectionLR: 27,
	/**
	* A run of line breaks right after a blank run that follows other text on its line (D431).
	* v12's `\s+` swallowed it with the blanks, so jison returned no `NEWLINE` there; the parser
	* can take it as one only where the grammar needs a line break.
	*/
	NewlineAfterBlank: 28,
	/** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text in the initial state. */
	Eof: 29,
	/** `requirementDiagram`. */
	Rd: 30,
	StructStart: 31,
	StructStop: 32,
	/** `:::`. */
	StyleSeparator: 33,
	/** `:` outside a style statement. */
	ColonSep: 34,
	Id: 35,
	Text: 36,
	Risk: 37,
	VerifyMethod: 38,
	Requirement: 39,
	FunctionalRequirement: 40,
	InterfaceRequirement: 41,
	PerformanceRequirement: 42,
	PhysicalRequirement: 43,
	DesignConstraint: 44,
	LowRisk: 45,
	MedRisk: 46,
	HighRisk: 47,
	VerifyAnalysis: 48,
	VerifyDemonstration: 49,
	VerifyInspection: 50,
	VerifyTest: 51,
	Element: 52,
	Contains: 53,
	Copies: 54,
	Derives: 55,
	Satisfies: 56,
	Verifies: 57,
	Refines: 58,
	Traces: 59,
	Type: 60,
	DocRef: 61,
	/** `style`, `classDef` and `class` each begin the style state. */
	Style: 62,
	ClassDef: 63,
	Class: 64,
	EndArrowL: 65,
	EndArrowR: 66,
	Line: 67,
	/** A `"` that opens or closes a quoted string (jison returns no token for it). */
	Quote: 68,
	/**
	* `[^"]*` inside quotes, line breaks included, no escapes. A text that ends inside quotes
	* ends with a zero-width one, as jison's empty match there.
	*/
	QString: 69,
	/** `[\w][^:,\r\n\{\<\>\-\=]*`; its range and text are trimmed (jison's `yytext.trim()`). */
	UnqString: 70,
	/** `\w+` in a style statement. */
	Alpha: 71,
	Comma: 72,
	/** `:` in a style statement. */
	Colon: 73,
	Semicolon: 74,
	/** `%` in a style statement (jison returns the bare name `PERCENT`). */
	Percent: 75,
	Minus: 76,
	/** `#` in a style statement. */
	Brkt: 77,
	/** The line break that ends a style statement (jison pops the state and returns no token). */
	StyleEnd: 78
};
/**
* Every keyword rule of v12's `requirementDiagram.jison`, in its rule order, spelled as v12's
* syntax page writes it. The lexer matches each case-insensitively (then `\b`); completion and
* hover show this spelling. A keyword is added here and nowhere else.
*/
const KEYWORD_SPELLINGS = [
	[T.Rd, "requirementDiagram"],
	[T.Id, "id"],
	[T.Text, "text"],
	[T.Risk, "risk"],
	[T.VerifyMethod, "verifymethod"],
	[T.Requirement, "requirement"],
	[T.FunctionalRequirement, "functionalRequirement"],
	[T.InterfaceRequirement, "interfaceRequirement"],
	[T.PerformanceRequirement, "performanceRequirement"],
	[T.PhysicalRequirement, "physicalRequirement"],
	[T.DesignConstraint, "designConstraint"],
	[T.LowRisk, "low"],
	[T.MedRisk, "medium"],
	[T.HighRisk, "high"],
	[T.VerifyAnalysis, "analysis"],
	[T.VerifyDemonstration, "demonstration"],
	[T.VerifyInspection, "inspection"],
	[T.VerifyTest, "test"],
	[T.Element, "element"],
	[T.Contains, "contains"],
	[T.Copies, "copies"],
	[T.Derives, "derives"],
	[T.Satisfies, "satisfies"],
	[T.Verifies, "verifies"],
	[T.Refines, "refines"],
	[T.Traces, "traces"],
	[T.Type, "type"],
	[T.DocRef, "docref"],
	[T.Style, "style"],
	[T.ClassDef, "classDef"],
	[T.Class, "class"]
];
T.Title, T.AccTitle, T.AccTitleValue, T.AccDescr, T.AccDescrValue, T.AccDescrMultilineValue, T.DirectionTB, T.DirectionBT, T.DirectionRL, T.DirectionLR, T.NewlineAfterBlank, T.Eof, T.Rd, T.StructStart, T.StructStop, T.StyleSeparator, T.ColonSep, T.Id, T.Text, T.Risk, T.VerifyMethod, T.Requirement, T.FunctionalRequirement, T.InterfaceRequirement, T.PerformanceRequirement, T.PhysicalRequirement, T.DesignConstraint, T.LowRisk, T.MedRisk, T.HighRisk, T.VerifyAnalysis, T.VerifyDemonstration, T.VerifyInspection, T.VerifyTest, T.Element, T.Contains, T.Copies, T.Derives, T.Satisfies, T.Verifies, T.Refines, T.Traces, T.Type, T.DocRef, T.Style, T.ClassDef, T.Class, T.EndArrowL, T.EndArrowR, T.Line, T.QString, T.UnqString, T.Alpha, T.Comma, T.Colon, T.Semicolon, T.Percent, T.Minus, T.Brkt, Kind.Newline, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/parser/lexer.js
/**
* Requirement lexer: a state machine mirroring the start conditions and rule order of v12's
* `requirementDiagram.jison` (parser-method §1), built on the venn lexer's source mapping:
* - it lexes the text v12 lexed, with comments and directives cut out ({@link sourceView}),
*   line breaks as v12 had them (CRLF and CR as LF), each `#name;` entity as an opaque run
*   (v12's placeholder: no rule takes its `#` or `;`) and each `"` v12 turned into `'` as
*   `'`, and maps each token back to its range in the source, which is never rewritten. A
*   token that runs over a removed span is one token whose range covers it;
* - comments and directives v12 removed are trivia tokens, each with its own range, in source
*   order; so is a dropped `;` that no token took (`Space`). Skipped blanks are no token.
*
* jison facts it reproduces: the first rule in order wins (no longest match); the lexer is
* case-insensitive (ASCII letters only) and each keyword ends in `\b`; `\w` is ASCII; the
* `#…` and `%…` comment rules apply only at a token start; `title\s` takes one `\s` of any
* kind, a line break too; `[^\n]` stops at LF only, `.` at every line terminator. In the
* style state (after `style`, `classDef`, `class`) a space is skipped, a line break ends the
* state with no token, and a tab, `.`, `(` or any other character is an error. Quotes begin
* the string state from the initial and the style state; a text that ends inside quotes, an
* `accTitle:`/`accDescr:` value or an `accDescr {` block ends with an empty value token, and
* one that ends in the initial state with a zero-width `EOF`.
*
* Two rules follow the maintainer's decisions instead of v12 (spec #520, both listed in the
* lexer-parity gate):
* - D431: v12's `\s+` comes after `(\r?\n)+` but takes line breaks too, so a blank before a
*   line end swallowed it. Here a blank run that follows other text on its line ends at its
*   first line break, which is then a {@link T.NewlineAfterBlank} run. A blank run at the
*   start of a line (after only blanks since the last line break) is skipped whole, line
*   breaks included, as in v12.
* - D432: v12's `.*direction\s+(TB|BT|RL|LR)[^\n]*` matched at any token start, anything
*   earlier and later on the line going into the token. Here a direction token is only
*   `direction`, blanks and `TB`, `BT`, `RL` or `LR` (case-insensitive, then `\b`) at the start
*   of a line; the rest of the line, and every other line, lexes as usual.
*
* jison throws where no rule matches; that is a one-character `Kind.Error` (a code point) and
* lexing goes on in the same state. Every scan is linear in the text it consumes (R-PARSE-7):
* the direction rule reads a few characters at a line start only (v12's rescans the rest of
* the line at every token, quadratic on a long line), and the scans to the next quote and the
* next `}` are cached.
*/
const S = {
	INITIAL: 0,
	STRING: 1,
	STYLE: 2,
	ACC_TITLE: 3,
	ACC_DESCR: 4,
	ACC_DESCR_MULTILINE: 5
};
/** Start condition names by number, for the probe's lexer mode. */
const S_NAMES = [
	"INITIAL",
	"string",
	"style",
	"accTitle",
	"accDescr",
	"accDescrMultiline"
];
/** Not in `[^#\n;]` (a title). */
const isTitleStop = (c) => c === 35 || c === 10 || c === 59;
/** Not in `[^:,\r\n\{\<\>\-\=]` (an unquoted string). */
const isUnqStop = (c) => c === 58 || c === 44 || c === 13 || c === 10 || c === 123 || c === 60 || c === 62 || c === 45 || c === 61;
/** Blanks within a line: `\s` less the line terminators. */
const isLineBlank = (c) => isSpace(c) && !isLineEnd(c);
/**
* The keyword rules in jison's order (lower case), each with `\b` after it, by first letter.
* `style`, `classDef` and `class` begin the style state.
*/
const KEYWORDS$1 = KEYWORD_SPELLINGS.map(([kind, spelling]) => [spelling.toLowerCase(), kind]);
const BEGINS_STYLE = /* @__PURE__ */ new Set([
	T.Style,
	T.ClassDef,
	T.Class
]);
const KEYWORDS_BY_LETTER = /* @__PURE__ */ (() => {
	const out = /* @__PURE__ */ new Map();
	for (const entry of KEYWORDS$1) {
		const c = entry[0].charCodeAt(0);
		const list = out.get(c) ?? [];
		list.push(entry);
		out.set(c, list);
	}
	return out;
})();
/** The direction rules' kinds and words, in jison's order. */
const DIRECTION_KINDS = [
	T.DirectionTB,
	T.DirectionBT,
	T.DirectionRL,
	T.DirectionLR
];
const DIRECTIONS$1 = [
	"tb",
	"bt",
	"rl",
	"lr"
];
/**
* Where the requirement body of `src` starts and its source view (what v12's preprocessing
* removed and rewrote), as `lex` takes them: the one path of the parser and the lexer gate.
* `pre` is `src`'s preprocess result, when the caller has it.
*/
function requirementView(src, pre = preprocess(src)) {
	const view = sourceView(src, pre.bodyStart, pre.directives.map((d) => d.range));
	return {
		from: pre.bodyStart,
		view
	};
}
/** How v12's lexer read its text (see `StateLexerOptions`). */
const OPTIONS = {
	charsPerToken: 4,
	crlf: "fold",
	dropSpace: true
};
/**
* Lex the requirement body `src[from…]`. `from` and `view` come from {@link requirementView}.
* With a `probe`, the start condition at its offset is recorded as its mode.
*/
function lex(src, from, view, probe) {
	const tokens = new RequirementLexer(src, from, view, OPTIONS).run(probe);
	const textOf = (start, end) => cook(src, start, end, view);
	return {
		tokens,
		textOf,
		text: (j) => textOf(tokens.start[j] ?? 0, tokens.end[j] ?? 0)
	};
}
/**
* One lex. Offsets are into {@link text}, v12's text; {@link emit} maps them to the source.
*/
var RequirementLexer = class extends StateLexer {
	/**
	* Whether everything consumed since the last line break (or the start) is blank: the next
	* token starts a line (D431, D432). What jison had matched so far ends in a line break and
	* blanks.
	*/
	clean = true;
	/** The next `"` at or after the last lookup (-2: not looked up; -1: none). */
	nextQuote = -2;
	/** The next `}` at or after the last lookup (-2: not looked up; -1: none). */
	nextBrace = -2;
	/**
	* `text` with v12's other rewrites that change what a rule matches, each in place (the
	* length is kept): a `"` that v12's `cleanupText` turned into `'` reads `'`, and each
	* `#name;` entity reads `ﬂ`, the name and `¶`, so no rule takes its `#` or `;` (v12's
	* placeholders `ﬂ°…¶ß` are not `\w`, blanks or a rule's punctuation either).
	*/
	prepare(text, { mask }) {
		return quotedEntities(text, mask, (q) => this.source(q));
	}
	run(probe) {
		this.trim();
		this.loop(probe, S_NAMES);
		const end = this.len;
		switch (this.state) {
			case S.INITIAL:
				this.emit(T.Eof, end, end);
				break;
			case S.STRING:
				this.emit(T.QString, end, end);
				break;
			case S.ACC_TITLE:
				this.emit(T.AccTitleValue, end, end);
				break;
			case S.ACC_DESCR:
				this.emit(T.AccDescrValue, end, end);
				break;
			case S.ACC_DESCR_MULTILINE: this.emit(T.AccDescrMultilineValue, end, end);
		}
		this.trivia(this.src.length + 1);
		return this.w.finish(this.src);
	}
	/**
	* Write the token `text[s, end)` with its source range, and move to `consumed` (past text
	* the rule matched but the token leaves out: an unquoted string's trailing blanks).
	*/
	emit(kind, s, end, consumed = end) {
		super.emit(kind, s, end, this.p);
		this.advance(consumed);
	}
	/** Move to `to`, keeping {@link clean} up to date with the text passed. */
	advance(to) {
		const { text } = this;
		for (let i = to - 1; i >= this.p; i--) {
			const c = text.charCodeAt(i);
			if (c === 10) {
				this.clean = true;
				break;
			}
			if (!isSpace(c)) {
				this.clean = false;
				break;
			}
		}
		this.p = to;
	}
	/** The first `"` at or after `q`, or the end. `q` never decreases between calls. */
	quote(q) {
		let e = this.nextQuote;
		if (e === -2 || e !== -1 && e < q) this.nextQuote = e = this.text.indexOf("\"", q);
		return e === -1 ? this.n : e;
	}
	/** The first `}` at or after `q`, or the end. `q` never decreases between calls. */
	brace(q) {
		let e = this.nextBrace;
		if (e === -2 || e !== -1 && e < q) this.nextBrace = e = this.text.indexOf("}", q);
		return e === -1 ? this.n : e;
	}
	step(c) {
		const { p } = this;
		switch (this.state) {
			case S.INITIAL:
				this.initial(c);
				return;
			case S.STRING:
				if (c === 34) {
					this.popState();
					this.emit(T.Quote, p, p + 1);
				} else this.emit(T.QString, p, this.quote(p));
				return;
			case S.STYLE:
				this.style(c);
				return;
			case S.ACC_TITLE:
			case S.ACC_DESCR: {
				const kind = this.state === S.ACC_TITLE ? T.AccTitleValue : T.AccDescrValue;
				this.popState();
				this.emit(kind, p, this.lineEnd(p));
				return;
			}
			default: if (c === 125) {
				this.popState();
				this.emit(T.AccDescrClose, p, p + 1);
			} else this.emit(T.AccDescrMultilineValue, p, this.brace(p));
		}
	}
	/** The initial state's rules, in jison's order. */
	initial(c) {
		const { text, p } = this;
		const lc = lowerCode(c);
		if (lc === 116 && this.title()) return;
		if (lc === 97 && this.acc()) return;
		if (this.clean && lc === 100 && this.direction()) return;
		if (c === 10) {
			this.emit(Kind.Newline, p, this.newlines(p));
			return;
		}
		if (isSpace(c)) {
			this.blankRun();
			return;
		}
		if (c === 35 || c === 37) {
			this.emit(Kind.Comment, p, this.lineEnd(p));
			return;
		}
		if (this.keyword(lc) || this.punctuation(c)) return;
		if (isWord(c)) {
			let e = p + 1;
			while (e < this.n && !isUnqStop(text.charCodeAt(e))) e++;
			let t = e;
			while (isSpace(text.charCodeAt(t - 1))) t--;
			this.emit(T.UnqString, p, t, e);
			return;
		}
		this.emit(Kind.Error, p, codePointEnd(text, p));
	}
	/** `{`, `}`, `:::`, `:`, then `<-`, `->`, `-`, `"` and `,`, in jison's order. */
	punctuation(c) {
		const { text, p } = this;
		switch (c) {
			case 123:
				this.emit(T.StructStart, p, p + 1);
				return true;
			case 125:
				this.emit(T.StructStop, p, p + 1);
				return true;
			case 58:
				if (text.charCodeAt(p + 1) === 58 && text.charCodeAt(p + 2) === 58) this.emit(T.StyleSeparator, p, p + 3);
				else this.emit(T.ColonSep, p, p + 1);
				return true;
			case 60:
				if (text.charCodeAt(p + 1) === 45) {
					this.emit(T.EndArrowL, p, p + 2);
					return true;
				}
				break;
			case 45:
				if (text.charCodeAt(p + 1) === 62) this.emit(T.EndArrowR, p, p + 2);
				else this.emit(T.Line, p, p + 1);
				return true;
			case 34:
				this.pushState(S.STRING);
				this.emit(T.Quote, p, p + 1);
				return true;
			case 44:
				this.emit(T.Comma, p, p + 1);
				return true;
		}
		return false;
	}
	/** The end of the run of LFs from `q`. */
	newlines(q) {
		let e = q + 1;
		while (this.text.charCodeAt(e) === 10) e++;
		return e;
	}
	/**
	* `\s+` (D431). At a line start the whole run is skipped, line breaks included, as in v12.
	* After other text on the line it ends at its first line break, and the run of line breaks
	* there is a {@link T.NewlineAfterBlank}.
	*/
	blankRun() {
		const { text, p } = this;
		if (this.clean) {
			this.advance(this.spaces(p));
			return;
		}
		let e = p + 1;
		while (e < this.n && isSpace(text.charCodeAt(e)) && text.charCodeAt(e) !== 10) e++;
		this.advance(e);
		if (text.charCodeAt(e) === 10) this.emit(T.NewlineAfterBlank, e, this.newlines(e));
	}
	/** `"title"\s[^#\n;]+`, at a `t`. */
	title() {
		const { text, p } = this;
		if (!this.literal("title", p) || !isSpace(text.charCodeAt(p + 5))) return false;
		let e = p + 6;
		while (e < this.n && !isTitleStop(text.charCodeAt(e))) e++;
		if (e === p + 6) return false;
		this.emit(T.Title, p, e);
		return true;
	}
	/** The three `acc…` openers, at an `a`. */
	acc() {
		const { text, p } = this;
		const title = this.literal("acctitle", p);
		if (!title && !this.literal("accdescr", p)) return false;
		const j = this.spaces(p + 8);
		const mark = text.charCodeAt(j);
		if (mark === 58) {
			this.pushState(title ? S.ACC_TITLE : S.ACC_DESCR);
			this.emit(title ? T.AccTitle : T.AccDescr, p, this.spaces(j + 1));
			return true;
		}
		if (mark === 123 && !title) {
			this.pushState(S.ACC_DESCR_MULTILINE);
			this.emit(T.AccDescrOpen, p, this.spaces(j + 1));
			return true;
		}
		return false;
	}
	/**
	* A direction at a line start (D432): `direction`, blanks (no line break), one of the four
	* directions and `\b`, case-insensitive.
	*/
	direction() {
		const { text, p } = this;
		if (!this.literal("direction", p)) return false;
		let w = p + 9;
		while (isLineBlank(text.charCodeAt(w))) w++;
		if (w === p + 9 || isWord(text.charCodeAt(w + 2))) return false;
		const pair = String.fromCharCode(lowerCode(text.charCodeAt(w)), lowerCode(text.charCodeAt(w + 1)));
		const d = DIRECTIONS$1.indexOf(pair);
		if (d < 0) return false;
		this.emit(DIRECTION_KINDS[d] ?? T.DirectionTB, p, w + 2);
		return true;
	}
	/** The keyword rules, each with `\b`, in jison's order. */
	keyword(lc) {
		const list = KEYWORDS_BY_LETTER.get(lc);
		if (!list) return false;
		const { text, p } = this;
		for (const [word, kind] of list) {
			if (!this.literal(word, p) || isWord(text.charCodeAt(p + word.length))) continue;
			if (BEGINS_STYLE.has(kind)) this.pushState(S.STYLE);
			this.emit(kind, p, p + word.length);
			return true;
		}
		return false;
	}
	/** The style state's rules (and the `<*>` ones), in jison's order. */
	style(c) {
		const { text, p } = this;
		if (isWord(c)) {
			let e = p + 1;
			while (isWord(text.charCodeAt(e))) e++;
			this.emit(T.Alpha, p, e);
			return;
		}
		switch (c) {
			case 58:
				this.emit(T.Colon, p, p + 1);
				return;
			case 59:
				this.emit(T.Semicolon, p, p + 1);
				return;
			case 37:
				this.emit(T.Percent, p, p + 1);
				return;
			case 45:
				this.emit(T.Minus, p, p + 1);
				return;
			case 35:
				this.emit(T.Brkt, p, p + 1);
				return;
			case 32: {
				let e = p + 1;
				while (text.charCodeAt(e) === 32) e++;
				this.advance(e);
				return;
			}
			case 34:
				this.pushState(S.STRING);
				this.emit(T.Quote, p, p + 1);
				return;
			case 10:
				this.popState();
				this.emit(T.StyleEnd, p, p + 1);
				return;
			case 44:
				this.emit(T.Comma, p, p + 1);
				return;
			default: this.emit(Kind.Error, p, codePointEnd(text, p));
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/codes.js
/**
* Every warning code requirement raises itself, one definition each. Syntax errors use core's
* shared codes (`UNEXPECTED`, `UNEXPECTED_CHARACTER`, `UNCLOSED_STRING`, …); the style-copy
* cap ends the render in core's `LimitError` (`limits.ts`, D433).
*/
/**
* Styling lost to v12's order (D433): a `style`, `class` or `:::` that names a box before it is
* defined (or one never defined; `style` also stops there for the ids after it), and a
* `classDef default` that reaches only the boxes defined before it. One warning per parse,
* listing each lost statement (`related`, and `astIds` for the render warning).
*/
const REQUIREMENT_STYLE_DROPPED = "REQUIREMENT_STYLE_DROPPED";
/**
* Relations whose source or target names no requirement or element (D434): kept in the model,
* left out of the layout. One warning per parse, listing each such relation.
*/
const REQUIREMENT_UNKNOWN_NODE = "REQUIREMENT_UNKNOWN_NODE";
/**
* A requirement or element defined twice (D434): the first definition is kept, later bodies are
* left out (a later `:::` still classes the first). One warning per parse, listing each later
* definition.
*/
const REQUIREMENT_DUPLICATE = "REQUIREMENT_DUPLICATE";
/**
* A requirement and an element of one name (D434): both boxes are drawn, and every relation,
* `style` and `class` naming it reaches the requirement (v12's order). One warning per parse,
* listing each shared name.
*/
const REQUIREMENT_SHARED_NAME = "REQUIREMENT_SHARED_NAME";
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/parser/boxes.js
/** The model's boxes by name, for {@link boxNamed}. */
function boxesByName(model) {
	return {
		requirements: new Map(model.requirements.map((r) => [r.name, r])),
		elements: new Map(model.elements.map((e) => [e.name, e]))
	};
}
/**
* The box `name` reaches: the requirement of that name, else the element (v12's order, D434).
* The one lookup of relation ends, `style`, `class`, symbols and hover.
*/
function boxNamed(name, boxes) {
	const r = boxes.requirements.get(name);
	if (r !== void 0) return {
		is: "requirement",
		box: r
	};
	const e = boxes.elements.get(name);
	return e === void 0 ? void 0 : {
		is: "element",
		box: e
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/parser/builder.js
/**
* v12's `RequirementDB` (`requirementDb.ts`) as a builder for the {@link RequirementModel}: the
* calls its grammar actions made (`addRequirement`, `addElement`, `addRelationship`,
* `setCssStyle`, `setClass`, `defineClass`, `setDirection`, the acc setters), with v12's order
* and lookup rules, so model parity holds. One per parse. On top of v12, as decided:
*
* - D433: what v12 drops silently is recorded for one `REQUIREMENT_STYLE_DROPPED` warning: a
*   `style` that names a box not defined yet (v12 stops there, so the ids after it get nothing
*   either), a `class` or `a:::c` that names one (v12 skips it), and a `classDef default` that
*   boxes are defined after (v12 copies its styles only to the boxes already there). Every
*   entry any statement adds to a box's classes or styles, or to a class's styles, counts
*   towards the cap (`maxStyleCopies`, R-SEC-5: `class a,a,… c,c,…` copies multiplicatively);
*   past it no more are made and the model records the overflow (`styleCopies`), which the
*   layout turns into a `LimitError` (`../limits.ts`), as gantt's step limit (D542);
* - D434: the first of duplicate definitions is kept (as v12) with one `REQUIREMENT_DUPLICATE`
*   warning; a requirement and an element of one name are both kept, lookups reaching the
*   requirement first (as v12), with one `REQUIREMENT_SHARED_NAME` warning; relations to names
*   no box has stay in the model with one `REQUIREMENT_UNKNOWN_NODE` warning.
*
* Lists are appended item by item, never spread into a call: a class may hold any number of
* styles (`classDef c …` on 300,000 lines), more than a call's arguments may be.
*/
const EMPTY_REQUIREMENT = {
	requirementId: "",
	text: "",
	risk: "",
	verifyMethod: ""
};
const EMPTY_ELEMENT = {
	type: "",
	docRef: ""
};
/** The lost names a D433 message names; the rest are counted (`and 35 more`). */
const LOST_NAMES_SHOWN = 5;
/** `"a"`, `"a" and "b"`, `"a", "b" and "c"`. */
const quotedList = (names) => formatList(names.map((n) => `"${n}"`));
var RequirementBuilder = class {
	options;
	sink;
	requirements = /* @__PURE__ */ new Map();
	elements = /* @__PURE__ */ new Map();
	byName = {
		requirements: this.requirements,
		elements: this.elements
	};
	relations = [];
	classes = /* @__PURE__ */ new Map();
	/** Boxes in definition order, both kinds: what a `classDef default` reached. */
	boxes = 0;
	/**
	* The boxes that have each class (v12 scanned every box for it in `defineClass`): a map, so
	* a `classDef` costs the copies it makes, not a scan of every box (R-PARSE-7).
	*/
	byClass = /* @__PURE__ */ new Map();
	/** Each box name's first definition, for the D433 messages. */
	firstOf = /* @__PURE__ */ new Map();
	direction = "TB";
	accTitle = "";
	accDescr = "";
	maxCopies;
	copies = 0;
	/** The statement being applied, for the cap's record. */
	current = {
		start: 0,
		end: 0
	};
	/** Set once the cap is passed; nothing more is copied. */
	overflow;
	lost = [];
	/** `classDef default` statements and how many boxes there were when each was read. */
	defaults = [];
	/** Box names in definition order, for the boxes a `classDef default` missed. */
	order = [];
	duplicates = [];
	shared = [];
	constructor(options = {}, sink = { error: () => void 0 }) {
		this.options = options;
		this.sink = sink;
		this.maxCopies = options.maxStyleCopies ?? 1e6;
	}
	/** v12 `addRequirement`: the first definition of a name wins. */
	addRequirement(name, kind, at, fields = EMPTY_REQUIREMENT) {
		this.add(this.requirements, this.elements, {
			...this.boxOf(name, at),
			kind,
			...fields
		}, false);
	}
	/** v12 `addElement`: the first definition of a name wins. */
	addElement(name, at, fields = EMPTY_ELEMENT) {
		this.add(this.elements, this.requirements, {
			...this.boxOf(name, at),
			...fields
		}, true);
	}
	/** v12 `addRelationship`: kept whatever its ends name. */
	addRelationship(kind, src, dst, at) {
		this.relations.push({
			kind,
			src,
			dst,
			at
		});
		const count = this.relations.length;
		checkLimit(this.sink, "maxEdges", count, this.options.maxEdges, "relationships", at.range);
	}
	/** v12 `setCssStyle`: stops at the first id that names no box yet (D433: recorded). */
	setCssStyle(ids, styles, at) {
		this.current = at.range;
		for (let k = 0; k < ids.length && !this.overflow; k++) {
			const id = ids[k];
			const node = this.lookup(id.name);
			if (!node) {
				this.dropped(at, id, "style", ids.length - k - 1);
				return;
			}
			for (const s of styles) this.push(node.styles, s.split(","));
		}
	}
	/** v12 `setClass`: skips an id that names no box yet (D433: recorded). */
	setClass(ids, classNames, at) {
		this.current = at.range;
		for (const id of ids) {
			if (this.overflow) return;
			const node = this.lookup(id.name);
			if (!node) {
				this.dropped(at, id, "class", 0);
				continue;
			}
			for (const name of classNames) {
				if (!this.push(node.classes, [name])) return;
				this.has(node, name);
				const styles = this.classes.get(name)?.styles;
				if (styles && !this.push(node.styles, styles)) return;
			}
		}
	}
	/**
	* v12 `defineClass`: adds the styles to each class, and copies them to every box that has
	* the class now (so `classDef default` reaches the boxes defined before it only, D433).
	*/
	defineClass(ids, styles, at) {
		this.current = at.range;
		const split = styles.flatMap((s) => s.split(","));
		const text = styles.filter((s) => s.includes("color")).map((s) => s.replace("fill", "bgFill"));
		for (const id of ids) {
			if (this.overflow) return;
			let c = this.classes.get(id);
			if (!c) this.classes.set(id, c = {
				name: id,
				styles: [],
				textStyles: []
			});
			if (!this.push(c.textStyles, text) || !this.push(c.styles, styles)) return;
			for (const box of this.byClass.get(id) ?? []) if (!this.push(box.styles, split)) return;
			if (id === "default" && this.defaults[this.defaults.length - 1]?.at !== at) this.defaults.push({
				at,
				boxes: this.boxes
			});
		}
	}
	setDirection(dir) {
		this.direction = dir;
	}
	/** v12 `setAccTitle`: leading blanks off. */
	setAccTitle(text) {
		this.accTitle = text.replace(/^\s+/, "");
	}
	/** v12 `setAccDescription`: blanks after each line break off. */
	setAccDescr(text) {
		this.accDescr = text.replace(/\n\s+/g, "\n");
	}
	/** The model, and the D433 and D434 warnings (in source order) for the parse. */
	model(title) {
		const requirements = [...this.requirements.values()];
		const elements = [...this.elements.values()];
		requirements.forEach((r, k) => r.slot = k);
		elements.forEach((e, k) => e.slot = requirements.length + k);
		const resolve = (name) => this.lookup(name)?.ast;
		const relations = this.relations.map(({ kind, src, dst, at }) => ({
			ast: at.ast,
			kind,
			src,
			dst,
			from: resolve(src),
			to: resolve(dst),
			range: at.range
		}));
		return {
			model: {
				requirements,
				elements,
				relations,
				classes: [...this.classes.values()],
				direction: this.direction,
				accTitle: this.accTitle,
				accDescr: this.accDescr,
				...title !== void 0 ? { title } : {},
				...this.overflow ? { styleCopies: this.overflow } : {}
			},
			warnings: [
				this.styleWarning(),
				this.duplicateWarning(),
				this.sharedWarning(),
				this.unknownWarning(relations)
			].filter((w) => w !== void 0)
		};
	}
	/** What a new box of either kind starts with. */
	boxOf(name, at) {
		return {
			ast: at.ast,
			name,
			range: at.range,
			nameRange: at.nameRange,
			classes: ["default"],
			styles: [],
			slot: 0
		};
	}
	/** Add `box` to `own` unless its name is there (D434), noting a name `other` has. */
	add(own, other, box, element) {
		const { name, ast, range, nameRange } = box;
		const at = {
			ast,
			range,
			nameRange
		};
		const first = own.get(name);
		if (first) {
			this.duplicates.push({
				at,
				first: first.range,
				element,
				name
			});
			return;
		}
		const shared = other.get(name);
		if (shared) this.shared.push({
			at,
			other: shared.range,
			name
		});
		own.set(name, box);
		this.boxes++;
		checkLimit(this.sink, "maxNodes", this.boxes, this.options.maxNodes, "requirements and elements", range);
		this.order.push({
			name,
			range
		});
		if (!this.firstOf.has(name)) this.firstOf.set(name, range);
		this.has(box, "default");
	}
	/** A box of `name`: the requirement, else the element (v12's order). */
	lookup(name) {
		return boxNamed(name, this.byName)?.box;
	}
	/** Record that `box` has class `name`. */
	has(box, name) {
		let boxes = this.byClass.get(name);
		if (!boxes) this.byClass.set(name, boxes = /* @__PURE__ */ new Set());
		boxes.add(box);
	}
	/**
	* Append `items` to `list`, counting each against the cap (D433); false once past it, with
	* the overflow recorded (the copies made, plus these).
	*/
	push(list, items) {
		if (this.overflow) return false;
		if (this.copies + items.length > this.maxCopies) {
			this.overflow = {
				max: this.maxCopies,
				found: this.copies + items.length,
				range: this.current
			};
			return false;
		}
		this.copies += items.length;
		for (const item of items) list.push(item);
		return true;
	}
	/** Record a name a statement lost; one entry per statement (its names in order). */
	dropped(at, id, what, rest) {
		const last = this.lost[this.lost.length - 1];
		if (last?.at === at) {
			last.names.push(id.name);
			last.rest = rest;
		} else this.lost.push({
			at,
			what,
			names: [id.name],
			rest
		});
	}
	lostEntry(l) {
		const distinct = [...new Set(l.names)];
		const shown = distinct.slice(0, LOST_NAMES_SHOWN);
		const more = distinct.length - shown.length;
		const extra = [];
		const why = shown.map((n) => {
			const box = this.firstOf.get(n);
			if (box) extra.push({
				message: `"${n}" is defined here.`,
				range: box
			});
			return box ? `"${n}" is defined only later` : `no requirement or element is named "${n}"`;
		});
		const names = more > 0 ? `${shown.map((n) => `"${n}"`).join(", ")} and ${more} more` : quotedList(shown);
		const rest = more > 0 ? `; and ${more} more` : "";
		const after = l.rest === 0 ? "" : ` The ${l.rest === 1 ? "name" : `${l.rest} names`} after it ${l.rest === 1 ? "gets" : "get"} no style either.`;
		const fix = distinct.some((n) => this.firstOf.has(n)) ? " Move the statement after the definition." : "";
		const message = `The ${l.what} for ${names} is lost: ${why.join("; ")}${rest}.${after}${fix}`;
		return extra.length > 0 ? {
			at: l.at,
			message,
			extra
		} : {
			at: l.at,
			message
		};
	}
	styleWarning() {
		const entries = this.lost.map((l) => this.lostEntry(l));
		for (const { at, boxes } of this.defaults) {
			const first = this.order[boxes];
			if (!first) continue;
			const more = this.order.length - boxes - 1;
			entries.push({
				at,
				message: `The default class reaches only the boxes defined before it: "${first.name}"${more > 0 ? ` and ${more} more get` : " gets"} none of its styles. Move the \`classDef default\` after the last definition.`,
				extra: [{
					message: `"${first.name}" is defined here.`,
					range: first.range
				}]
			});
		}
		entries.sort((a, b) => a.at.range.start - b.at.range.start);
		const first = entries[0];
		if (!first) return void 0;
		const message = entries.length === 1 ? first.message : `${entries.length} styling statements are lost to the order of the text: \`style\`, \`class\` and \`:::\` reach only the boxes defined before them.`;
		return this.warning({
			code: REQUIREMENT_STYLE_DROPPED,
			message,
			entries
		});
	}
	duplicateWarning() {
		const first = this.duplicates[0];
		if (!first) return void 0;
		const describe = (d) => `The ${d.element ? "element" : "requirement"} "${d.name}" is defined again: the earlier definition is kept, and this one is left out.`;
		const message = this.duplicates.length === 1 ? describe(first) : `${this.duplicates.length} requirements or elements are defined again (the first: "${first.name}"); the first definition of each is kept, and the later ones are left out.`;
		const entries = this.duplicates.map((d) => ({
			at: d.at,
			message: describe(d),
			extra: [{
				message: `Earlier definition of "${d.name}".`,
				range: d.first
			}]
		}));
		return this.warning({
			code: REQUIREMENT_DUPLICATE,
			message,
			entries
		});
	}
	sharedWarning() {
		const first = this.shared[0];
		if (!first) return void 0;
		const describe = (s) => `A requirement and an element are both named "${s.name}": both are drawn, and relations, \`style\` and \`class\` naming "${s.name}" reach the requirement.`;
		const message = this.shared.length === 1 ? describe(first) : `${this.shared.length} names are each used by a requirement and an element (the first: "${first.name}"): both boxes are drawn, and relations, \`style\` and \`class\` reach the requirement.`;
		const entries = this.shared.map((s) => ({
			at: s.at,
			message: describe(s),
			extra: [{
				message: `Other definition of "${s.name}".`,
				range: s.other
			}]
		}));
		return this.warning({
			code: REQUIREMENT_SHARED_NAME,
			message,
			entries
		});
	}
	unknownWarning(relations) {
		const bad = relations.filter((r) => r.from === void 0 || r.to === void 0);
		const first = bad[0];
		if (!first) return void 0;
		const describe = (r) => {
			const names = [r.from === void 0 ? r.src : void 0, r.to === void 0 ? r.dst : void 0].filter((n) => n !== void 0);
			return `The relation from "${r.src}" to "${r.dst}" names ${quotedList([...new Set(names)])}, which no requirement or element is called: it is left out of the drawing.`;
		};
		const message = bad.length === 1 ? describe(first) : `${bad.length} relations name a requirement or element that is not defined (the first: from "${first.src}" to "${first.dst}"); they are left out of the drawing.`;
		const entries = bad.map((r) => ({
			at: {
				ast: r.ast,
				range: r.range
			},
			message: describe(r)
		}));
		return this.warning({
			code: REQUIREMENT_UNKNOWN_NODE,
			message,
			entries
		});
	}
	/** One warning at its first entry, listing every entry (`related`, `astIds`). */
	warning({ code, message, entries }) {
		const related = entries.map((e) => ({
			message: e.message,
			range: e.at.range
		}));
		const seen = /* @__PURE__ */ new Set();
		for (const e of entries) for (const extra of e.extra ?? []) {
			const key = `${extra.range.start}:${extra.range.end}:${extra.message}`;
			if (seen.has(key)) continue;
			seen.add(key);
			related.push(extra);
		}
		return {
			severity: "warning",
			code,
			message,
			range: entries[0]?.at.range ?? {
				start: 0,
				end: 0
			},
			related,
			astIds: entries.map((e) => e.at.ast)
		};
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/parser/ids.js
/**
* Requirement AST ids (D437, DESIGN §4.2): `requirement:<name>`, `element:<name>`,
* `relation:<src>-><dst>` and `classDef:<name>`, each with `@2`, `@3`, … for a later one of the
* same names (pitfall 9); statements without a name of their own are core's `<kind>:<n>`
* (`style:1`, `class:2`). Names are escaped with the rules of core's `AstIds` (copied: core does
* not export its escape): `%`, `>`, `@` and `#` are percent-encoded, so the `->` between two
* names and the `@` before a count are the only ones in an id.
*/
/** A name with `%`, `>`, `@` and `#` percent-encoded (core `ast.ts` `esc`, copied). */
const escapeName = /* @__PURE__ */ idEscaper();
/** Hands out the named ids of one parse. */
var NameIds = class {
	seen = /* @__PURE__ */ new Map();
	bump(id) {
		const n = (this.seen.get(id) ?? 0) + 1;
		this.seen.set(id, n);
		return n === 1 ? id : `${id}@${n}`;
	}
	/** `<prefix>:<name>` (`requirement`, `element`, `classDef`), then `@2`, `@3`, … */
	named(prefix, name) {
		return this.bump(`${prefix}:${escapeName(name)}`);
	}
	/** `relation:<src>-><dst>`, then `@2`, `@3`, … */
	relation(src, dst) {
		return this.bump(`relation:${escapeName(src)}->${escapeName(dst)}`);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/parser/markdown.js
const RE_MARKDOWN_STRING = /^`[^`]*`$/;
/** Whether a name or value was written as a markdown string. */
const markdownString = (t) => t.quoted && RE_MARKDOWN_STRING.test(t.text);
/** A box's `markdown` mark: its name first, then its fields; nothing when no text is one. */
function markdownOf(name, body) {
	const markdown = markdownString(name) ? ["name"] : [];
	markdown.push(...body?.markdown ?? []);
	return markdown.length > 0 ? { markdown } : {};
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/parser/symbols.js
/**
* The symbols, in source order: the first box of a name defines it (a later box of that name,
* which the model drops, refers to it) and a relation end or a `style`, `class` or `:::` target
* refers to it, as a `requirement` when the model has a requirement of that name (the model's
* own order), else as an `element` when it has an element; the first `classDef` of a class name
* defines it, and the rest and every class use refer to it. The class `default`, which every box
* has (v12), is no symbol: renaming it would restyle them.
*/
function symbolsOf(occurrences, model) {
	const byName = boxesByName(model);
	const boxes = /* @__PURE__ */ new Set();
	const classes = /* @__PURE__ */ new Set();
	const out = [];
	const sorted = [...occurrences].sort((a, b) => a.range.start - b.range.start);
	for (const o of sorted) {
		let kind;
		let role = "ref";
		if (o.as === "name") kind = boxNamed(o.name, byName)?.is ?? "requirement";
		else if (o.as === "requirement" || o.as === "element") {
			kind = o.as;
			if (!boxes.has(o.name)) role = "def";
			boxes.add(o.name);
		} else {
			if (o.name === "default") continue;
			kind = "class";
			if (o.as === "classDef" && !classes.has(o.name)) role = "def";
			if (o.as === "classDef") classes.add(o.name);
		}
		out.push({
			name: o.name,
			kind,
			range: o.range,
			role
		});
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/parser/syntax.js
/**
* The requirement parser's tables (`./parser.ts`): the token kinds each rule takes, the display
* values of v12's tables (`requirementDb.ts`), the human names of what the parser expects
* (R-ERR-2, R-ERR-5) and the hints its messages add.
*/
const REQ_KINDS = [
	T.Requirement,
	T.FunctionalRequirement,
	T.InterfaceRequirement,
	T.PerformanceRequirement,
	T.PhysicalRequirement,
	T.DesignConstraint
];
const KIND_OF = {
	[T.Requirement]: "Requirement",
	[T.FunctionalRequirement]: "Functional Requirement",
	[T.InterfaceRequirement]: "Interface Requirement",
	[T.PerformanceRequirement]: "Performance Requirement",
	[T.PhysicalRequirement]: "Physical Requirement",
	[T.DesignConstraint]: "Design Constraint"
};
const RISKS = [
	T.LowRisk,
	T.MedRisk,
	T.HighRisk
];
const RISK_OF = {
	[T.LowRisk]: "Low",
	[T.MedRisk]: "Medium",
	[T.HighRisk]: "High"
};
const METHODS = [
	T.VerifyAnalysis,
	T.VerifyDemonstration,
	T.VerifyInspection,
	T.VerifyTest
];
const METHOD_OF = {
	[T.VerifyAnalysis]: "Analysis",
	[T.VerifyDemonstration]: "Demonstration",
	[T.VerifyInspection]: "Inspection",
	[T.VerifyTest]: "Test"
};
const RELS = [
	T.Contains,
	T.Copies,
	T.Derives,
	T.Satisfies,
	T.Verifies,
	T.Refines,
	T.Traces
];
const REL_OF = {
	[T.Contains]: "contains",
	[T.Copies]: "copies",
	[T.Derives]: "derives",
	[T.Satisfies]: "satisfies",
	[T.Verifies]: "verifies",
	[T.Refines]: "refines",
	[T.Traces]: "traces"
};
const DIRECTIONS = [
	T.DirectionTB,
	T.DirectionBT,
	T.DirectionRL,
	T.DirectionLR
];
const DIRECTION_OF = {
	[T.DirectionTB]: "TB",
	[T.DirectionBT]: "BT",
	[T.DirectionRL]: "RL",
	[T.DirectionLR]: "LR"
};
const REQ_FIELDS = [
	T.Id,
	T.Text,
	T.Risk,
	T.VerifyMethod
];
const ELEMENT_FIELDS = [T.Type, T.DocRef];
const NAME = [T.UnqString, T.Quote];
/** An `idList` item: `ALPHA` in a style statement, else a name. */
const ID_ITEM = [
	T.Alpha,
	T.UnqString,
	T.Quote
];
const STYLE_PART = [
	T.Alpha,
	T.Colon,
	T.Brkt,
	T.Minus,
	T.Semicolon
];
const NEWLINES = [Kind.Newline, T.NewlineAfterBlank];
const OTHER_STATEMENTS = [
	T.Style,
	T.ClassDef,
	T.Class,
	...DIRECTIONS,
	T.AccTitle,
	T.AccDescr,
	T.AccDescrOpen
];
/** What may start a statement. */
const STATEMENT = [
	...REQ_KINDS,
	T.Element,
	...NAME,
	...OTHER_STATEMENTS
];
/** Statements that end a body left open (its `}` is missing). */
const ENDS_BODY = kindSet(...REQ_KINDS, T.Element, ...OTHER_STATEMENTS, T.Eof, Kind.EOF);
/** Every keyword, for the hint where a name was expected. */
const KEYWORDS = kindSet(T.Rd, ...REQ_FIELDS, ...ELEMENT_FIELDS, ...REQ_KINDS, ...RISKS, ...METHODS, T.Element, ...RELS, T.Style, T.ClassDef, T.Class);
/** Where recovery resumes (R-PARSE-4). */
const BOUNDARY = kindSet(Kind.EOF, Kind.Newline, T.NewlineAfterBlank, T.StyleEnd, T.Eof);
/** Where a failed definition header looks for its `{`. */
const HEADER_SYNC = kindSet(Kind.EOF, Kind.Newline, T.NewlineAfterBlank, T.StyleEnd, T.Eof, T.StructStart);
const BODY_BOUNDARY = kindSet(Kind.EOF, Kind.Newline, T.NewlineAfterBlank, T.StyleEnd, T.Eof, T.StructStop);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["a requirement such as `requirement name {`", REQ_KINDS],
	["an element such as `element name {`", [T.Element]],
	["a name", [
		T.UnqString,
		T.Quote,
		T.Alpha
	]],
	["`-` and a relationship, as in `a - satisfies -> b`", [T.Line]],
	["`<-` and a relationship, as in `b <- satisfies - a`", [T.EndArrowL]],
	["`->`", [T.EndArrowR]],
	["a relationship such as `satisfies`, `traces` or `contains`", RELS],
	["`:::` and a class name", [T.StyleSeparator]],
	["`{`", [T.StructStart]],
	["`}`", [T.StructStop]],
	["a field such as `id: 1`, `text: …`, `risk: high` or `verifymethod: test`", REQ_FIELDS],
	["a field such as `type: …` or `docref: …`", ELEMENT_FIELDS],
	["`:` and a value", [T.ColonSep]],
	["a risk: `low`, `medium` or `high`", RISKS],
	["a method: `analysis`, `demonstration`, `inspection` or `test`", METHODS],
	["a style such as `fill:#f9f`", STYLE_PART],
	["`,`", [T.Comma]],
	["a line break", NEWLINES],
	["a statement such as `style`, `classDef`, `class`, `direction` or `accTitle`", OTHER_STATEMENTS],
	["`requirementDiagram`", [T.Rd]],
	["the end of the text", [Kind.EOF, T.Eof]]
]);
const HEADER_HINT = "a requirement diagram starts with `requirementDiagram` on a line of its own";
const HEADER_LINE_HINT = "`requirementDiagram` ends its line: start the statements on the next";
const BRACE_LINE_HINT = "`{` ends its line: put each field, and the `}`, on a line of its own";
const FIELD_LINE_HINT = "each field ends its line: write one `key: value` per line";
const REQUIREMENT_HINT = "write a requirement as `requirement name {`, then its fields one per line, then `}`";
const ELEMENT_HINT = "write an element as `element name {`, then its fields one per line, then `}`";
const REQUIREMENT_FIELD_HINT = "a requirement takes the fields `id`, `text`, `risk` and `verifymethod`";
const ELEMENT_FIELD_HINT = "an element takes the fields `type` and `docref`";
const RELATION_HINT = "write a relation as `a - satisfies -> b` or `b <- satisfies - a`";
const SHORTHAND_HINT = "write a class for a box as `name:::class`";
const STYLE_HINT = "write it as `style <names> <styles>`, e.g. `style req fill:#f9f,stroke:#333`";
const CLASSDEF_HINT = "write it as `classDef <names> <styles>`, e.g. `classDef hot fill:#f96`";
const CLASS_HINT = "write it as `class <names> <class names>`, e.g. `class req1,req2 hot`";
const TITLE_HINT = "requirement diagrams have no `title` statement: set `title` in the front matter";
const PERCENT_HINT = "a style cannot hold `%`: write the value another way, e.g. in `px`";
const STYLE_CHAR_HINT = "a style holds letters, digits, `_`, `:`, `#`, `-`, `;`, `,` and spaces only";
const DIRECTION_HINT = "a direction is `direction TB`, `direction BT`, `direction LR` or `direction RL`";
const STRAY_BRACE_HINT = "a `}` closes the body of a requirement or element";
const EMPTY_QUOTES_HINT = "a quoted name or text may not be empty";
const STATEMENT_HINT = "each statement is a requirement, an element, a relation or a styling statement";
const NAMES = ["a name"];
const CLASS_NAMES = ["a class name"];
const TEXT_VALUE = ["a value, unquoted or in quotes"];
/**
* Kinds a probe's cursor follows rather than extends: punctuation, and the line breaks the
* lexer gives kinds of its own.
*/
const PROBE_FOLLOWS = kindSet(T.StructStart, T.StructStop, T.StyleSeparator, T.ColonSep, T.Colon, T.Comma, T.Line, T.EndArrowL, T.EndArrowR, T.Quote, T.NewlineAfterBlank, T.StyleEnd, T.Eof);
/** Tokens the parser steps over (`skipSoft`) and trivia: a probe on one expects what follows. */
const SOFT = kindSet(T.StyleEnd, T.NewlineAfterBlank, T.AccDescrOpen, T.AccDescrClose, Kind.Comment, Kind.Directive, Kind.Space);
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/parser/parser.js
/**
* Requirement parser: recursive descent over the {@link lex} tokens (gated against v12's jison
* lexer, #560), producing a {@link RequirementModel}, the typed AST, statement spans and
* diagnostics (DESIGN §4.3), the symbols (D437) and, with a probe, what it expects at the probed
* offset (R-LANG-7: `ProbeCursor`, and `tested` where a rule looks at a token's kind itself).
*
* The grammar is v12's `requirementDiagram.jison` (LALR), ported rule for rule;
* `grammar/requirement.ebnf` is the normative form. Statements need no separator, as in v12:
* two quoted relations may share a line with nothing between them. The DB actions are v12's
* (`./builder.ts`); a body's repeated field keeps its first value (jison's right recursion ran
* the last action first).
*
* Two kinds the lexer adds where jison returns no token:
* - `NewlineAfterBlank` (D431, GAPS #560): a line break after blanks. It is the line break
*   where the grammar needs one (after `requirementDiagram`, after `{`, after a field's value),
*   which v12 rejected, and is skipped anywhere else, where v12's `\s+` swallowed it: so the six
*   forms v12 accepts that way (`requirement ⏎ a {`, `a - traces ⏎-> b`, …) keep their model;
* - `StyleEnd`: the line break that ends a `style`, `classDef` or `class` statement. jison
*   popped its style state there with no token, so the parser skips it inside a statement too,
*   and recovery stops at it.
*
* As decided for v13: a `direction` statement ends its line (D432; GAPS #560): text after it
* on the line is one diagnostic, where v12 dropped it silently.
*
* Unlike jison the parser does not stop at the first error: it reports it, skips to the next
* line (inside a body, to the next line of the body) and carries on (R-PARSE-4). A definition
* whose header or body fails is still added, so its `}` closes it (one error, one diagnostic).
*/
/** The first line of a text, for messages. */
const FIRST_LINE = /^[^\n]*/;
/** Parse a requirement diagram. Never throws: problems are error diagnostics. */
function parseRequirement(src, options = {}) {
	return new RequirementParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails records
* a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var RequirementParser = class {
	src;
	options;
	pre;
	lexed;
	st = new ParseState();
	c;
	probe;
	db;
	ids = new NameIds();
	children = [];
	/** Name and class occurrences in the order read; roles and kinds are settled at the end. */
	occurrences = [];
	/** The token after the last one consumed: soft tokens after it are not part of a rule. */
	mark = 0;
	/** The range of the last token consumed. */
	last = {
		start: 0,
		end: 0
	};
	/** The text ended inside a string or description, which was reported. */
	exhausted = false;
	/** jison's `EOF` was read. */
	ended = false;
	/** The hint for errors in the statement being read. */
	hint;
	constructor(src, options) {
		this.src = src;
		this.options = options;
		const pre = this.pre = options.preprocessed ?? preprocess(src);
		if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
		const { from, view } = requirementView(src, pre);
		const probe = options.probe === void 0 ? void 0 : this.probe = new Probe(src, options.probe, PROBE_FOLLOWS);
		this.lexed = lex(src, from, view, probe);
		if (probe === void 0) this.c = new TokenCursor(this.lexed.tokens);
		else {
			if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
			this.c = new ProbeCursor(this.lexed.tokens, probe);
		}
		this.mark = this.c.pos;
		this.db = new RequirementBuilder(options, this.st.diagnostics);
	}
	parse() {
		const { st, pre, src } = this;
		this.header();
		this.document();
		const built = this.db.model(pre.frontMatter?.title);
		st.diagnostics.list.push(...built.warnings);
		st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
		for (const o of symbolsOf(this.occurrences, built.model)) st.symbol(o.name, o.kind, o.range, o.role);
		const model = {
			...built.model,
			warnings: st.diagnostics.list.filter((d) => d.severity === "warning")
		};
		const ast = {
			id: "doc",
			type: "Document",
			range: {
				start: pre.bodyStart,
				end: src.length
			},
			children: this.children
		};
		return st.result(model, ast, this.lexed.tokens, this.options, this.probe);
	}
	recordNames(as, names) {
		for (const n of names) this.occurrences.push({
			as,
			name: n.text,
			range: n.range
		});
	}
	range(j) {
		const t = this.c.tokens;
		return {
			start: t.start[j] ?? 0,
			end: t.end[j] ?? 0
		};
	}
	/**
	* Whether the token at the cursor, past any soft token (a line break after blanks, the end
	* of a style line), is one of `kinds`. The cursor moves past the soft tokens either way.
	*/
	in(kinds) {
		this.skipSoft(false);
		this.test(kinds);
		return kinds.includes(this.c.kind);
	}
	/**
	* Step over what jison never returned to its parser: the end of a style line, an empty
	* `accDescr {}` (no value token, so v12 read nothing there, even inside a statement) and,
	* unless `newlines`, a line break after blanks (D431: v12's `\s+` swallowed it).
	*/
	skipSoft(newlines) {
		const { c } = this;
		for (;;) {
			const k = c.kind;
			if (k === T.StyleEnd || k === T.NewlineAfterBlank && !newlines) c.next();
			else if (k === T.AccDescrOpen && c.peek() === T.AccDescrClose) {
				c.next();
				c.next();
			} else return;
		}
	}
	/**
	* Tell a probe the rule tests the token at the cursor for `kinds`, and the soft tokens (and
	* trivia) the cursor stepped over just before it: a probe on one of those expects the same.
	*/
	test(kinds) {
		const { c } = this;
		c.tested(kinds);
		if (this.probe === void 0) return;
		const at = c.pos;
		const { kind } = c.tokens;
		for (let j = at - 1; j >= 0 && SOFT[kind[j] ?? 0] === 1; j--) {
			c.pos = j;
			c.tested(kinds);
		}
		c.pos = at;
	}
	/** Consume a token of one of `kinds` (past soft tokens), or fail. */
	take(kinds, names) {
		if (!this.in(kinds)) this.fail(kinds, names);
		return this.consume();
	}
	/** Consume the token at the cursor. */
	consume() {
		const { c } = this;
		const j = c.pos;
		const out = {
			j,
			kind: c.kind,
			text: this.lexed.text(j),
			range: this.range(j)
		};
		c.next();
		this.mark = c.pos;
		this.last = out.range;
		return out;
	}
	/** Consume a line break (a plain one, or one after blanks: D431), or fail. */
	newline(hint) {
		const { c } = this;
		this.skipSoft(true);
		this.test(NEWLINES);
		if (NEWLINES.includes(c.kind)) {
			c.next();
			this.mark = c.pos;
			return;
		}
		this.hint = hint;
		this.fail(NEWLINES);
	}
	/** At a line end: a line break, the end of a style line or the end of the text. */
	atLineEnd() {
		const k = this.c.kind;
		return BOUNDARY[k] === 1;
	}
	/** How an error message names the token at the cursor. */
	found() {
		const { c } = this;
		const k = c.kind;
		if (k === Kind.EOF || k === T.Eof) return "the end of the text";
		if (NEWLINES.includes(k) || k === T.StyleEnd) return "a line break";
		if (k === T.Quote) return "a `\"`";
		const raw = this.src.slice(c.start, c.end);
		if (k === Kind.Error) {
			if (raw === "	") return "a tab";
			if (/^\s$/.test(raw)) return "a blank other than a space";
			return `\`${raw}\``;
		}
		const t = (raw.trim() || this.lexed.text(c.pos).trim()).replace(/\s+/g, " ");
		if (t === "") return "blanks";
		const line = FIRST_LINE.exec(t)?.[0] ?? "";
		const cut = line.length > 24 ? line.slice(0, 24) : line;
		return cut.length < t.length ? `\`${cut}…\`` : `\`${cut}\``;
	}
	/** Why the token at the cursor cannot stand here, beyond what was expected. */
	explain(want) {
		const { c } = this;
		const k = c.kind;
		if (k === T.Title) return TITLE_HINT;
		if (k === T.Percent) return PERCENT_HINT;
		if (k === T.StructStop && want.includes(T.UnqString)) return STRAY_BRACE_HINT;
		if (KEYWORDS[k] === 1 && (want.includes(T.UnqString) || want.includes(T.Alpha)) && /^[a-z]/i.test(this.lexed.text(c.pos))) {
			const word = this.lexed.text(c.pos).trim();
			return `\`${word}\` is a keyword: put it in quotes to use it as a name or text, e.g. \`"${word}"\``;
		}
	}
	/**
	* Report what was found where one of `want` was expected (`names`: what the message says
	* was expected, when the kinds' table names do not fit), then stop the statement. When a
	* style line ended before the token, recovery starts there.
	*/
	fail(want, names = EXPECTED.names(want)) {
		const { st, c } = this;
		this.test(want);
		const k = c.kind;
		const at = k === Kind.EOF || k === T.Eof || NEWLINES.includes(k) ? {
			start: c.start,
			end: c.start
		} : c.range;
		const hint = this.explain(want) ?? this.hint;
		if (k === Kind.Error) {
			const why = this.hint === "write it as `style <names> <styles>`, e.g. `style req fill:#f9f,stroke:#333`" || this.hint === "write it as `classDef <names> <styles>`, e.g. `classDef hot fill:#f96`" || this.hint === "write it as `class <names> <class names>`, e.g. `class req1,req2 hot`" ? STYLE_CHAR_HINT : hint;
			st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character ${this.found()}${why ? `; ${why}` : ""}.`, at, { expected: names });
		} else st.diagnostics.unexpected("UNEXPECTED", at, names, this.found(), void 0, hint);
		const tokens = c.tokens;
		for (let j = this.mark; j < c.pos; j++) if (tokens.kind[j] === T.StyleEnd) {
			c.pos = j;
			break;
		}
		throw STOP;
	}
	/** Run one statement rule; on failure, skip to the next line. */
	statement(rule, boundary = BOUNDARY) {
		const { c } = this;
		const from = c.pos;
		this.hint = void 0;
		this.mark = from;
		try {
			rule();
		} catch (error) {
			if (error !== STOP) throw error;
			syncTo(c, boundary);
		}
		this.hint = void 0;
		if (c.pos === from && boundary[c.kind] !== 1) c.next();
	}
	unclosedString(open) {
		this.st.diagnostics.error("UNCLOSED_STRING", "Unclosed string: the `\"` has no closing `\"`. Add `\"` after the text.", {
			start: open.start,
			end: open.start + 1
		});
		this.exhausted = true;
		throw STOP;
	}
	header() {
		const { c, st } = this;
		if (!this.in([T.Rd])) {
			this.statement(() => {
				this.hint = HEADER_HINT;
				this.fail([T.Rd]);
			});
			return;
		}
		const { range } = this.consume();
		st.statement("header", range);
		this.children.push({
			id: st.ids.statement("header"),
			type: "Header",
			range
		});
		if (NEWLINES.includes(c.kind)) {
			c.next();
			return;
		}
		try {
			this.newline(HEADER_LINE_HINT);
		} catch (error) {
			if (error !== STOP) throw error;
		}
	}
	document() {
		const { c, st } = this;
		for (;;) {
			const k = c.kind;
			this.test(STATEMENT);
			if (k === Kind.EOF) break;
			if (k === T.NewlineAfterBlank || k === T.StyleEnd || k === Kind.Newline) {
				c.next();
				continue;
			}
			if (k === T.Eof) {
				this.ended = true;
				c.next();
				continue;
			}
			this.statement(() => this.stmt());
		}
		if (!this.ended && !this.exhausted && !st.diagnostics.hasErrors) {
			const at = {
				start: this.src.length,
				end: this.src.length
			};
			st.diagnostics.error("UNEXPECTED", "Unexpected end of the text.", at);
		}
	}
	stmt() {
		const { c } = this;
		this.test(STATEMENT);
		const k = c.kind;
		if (REQ_KINDS.includes(k)) return this.box(false);
		if (k === T.Element) return this.box(true);
		if (NAME.includes(k)) return this.nameStatement();
		if (k === T.AccTitle || k === T.AccDescr) return this.accessible(k);
		if (k === T.AccDescrOpen) return this.accDescrBlock();
		if (DIRECTIONS.includes(k)) return this.direction();
		if (k === T.Style || k === T.ClassDef) return this.styleStatement(k);
		if (k === T.Class) return this.classStatement();
		this.hint = STATEMENT_HINT;
		this.fail(STATEMENT);
	}
	/** Record a statement with no box of its own: its span and its AST node. */
	simple({ kind, id = this.st.ids.statement(kind), ...node }) {
		this.st.statement(kind, node.range);
		this.children.push({
			id,
			...node
		});
	}
	/** A name or text: an unquoted string, or one in quotes (v12's `unqString | qString`). */
	name(names = NAMES) {
		if (!this.in(NAME)) this.fail(NAME, names);
		if (this.c.kind === T.UnqString) {
			const t = this.consume();
			return {
				text: t.text,
				quoted: false,
				range: t.range
			};
		}
		return this.quoted();
	}
	/** `"…"`: the quotes and the text between them, which may span lines. */
	quoted() {
		const { c } = this;
		const open = this.consume().range;
		if (c.kind === T.Quote) {
			this.hint = EMPTY_QUOTES_HINT;
			this.fail([T.QString], TEXT_VALUE);
		}
		if (c.kind !== T.QString) this.unclosedString(open);
		const value = this.consume();
		if (c.kind !== T.Quote) this.unclosedString(open);
		const close = this.consume().range;
		return {
			text: value.text,
			quoted: true,
			range: {
				start: open.start,
				end: close.end
			}
		};
	}
	/** `idList`: names separated by `,` (in a style statement a name may be `ALPHA`). */
	idList(names = NAMES) {
		const out = [this.idItem(names)];
		while (this.in([T.Comma])) {
			this.consume();
			out.push(this.idItem(names));
		}
		return out;
	}
	idItem(names) {
		if (!this.in(ID_ITEM)) this.fail(ID_ITEM, names);
		if (this.c.kind === T.Alpha) {
			const t = this.consume();
			return {
				text: t.text,
				quoted: false,
				range: t.range
			};
		}
		return this.name(names);
	}
	/** `requirement name { … }` (any of the six kinds) or `element name { … }`. */
	box(element) {
		const { c, st } = this;
		const start = c.start;
		this.hint = element ? ELEMENT_HINT : REQUIREMENT_HINT;
		const keyword = this.consume();
		const range = {
			start,
			end: keyword.range.end
		};
		const name = {
			text: "",
			quoted: false,
			range: keyword.range
		};
		const node = element ? {
			id: "",
			type: "Element",
			range,
			name,
			fields: []
		} : {
			id: "",
			type: "Requirement",
			range,
			name,
			fields: [],
			keyword: keyword.text
		};
		let body;
		try {
			this.boxHeader(node);
			body = this.body(node, element ? ELEMENT_BODY : REQUIREMENT_BODY);
		} finally {
			const named = node.name.text !== "" || node.name.quoted;
			const kind = element ? "element" : "requirement";
			node.id = named ? this.ids.named(kind, node.name.text) : st.ids.statement(kind);
			node.range.end = Math.max(node.range.end, this.last.end);
			if (named) {
				this.recordNames(kind, [node.name]);
				const at = {
					ast: node.id,
					range: node.range,
					nameRange: node.name.range
				};
				const fields = {
					...body?.fields,
					...markdownOf(node.name, body)
				};
				if (element) this.db.addElement(node.name.text, at, {
					...emptyElement(),
					...fields
				});
				else {
					const k = KIND_OF[keyword.kind];
					this.db.addRequirement(node.name.text, k, at, {
						...emptyRequirement(),
						...fields
					});
				}
				this.classes(node);
			}
			st.statement(kind, node.range);
			this.children.push(node);
		}
	}
	/** v12's `setClass([$2], $4)` after the definition's `:::`. */
	classes(node) {
		if (!node.classNames) return;
		this.recordNames("class", node.classNames);
		this.db.setClass([{
			name: node.name.text,
			range: node.name.range
		}], node.classNames.map((n) => n.text), {
			ast: node.id,
			range: node.range
		});
	}
	/** `name [::: classes] {`. A header that fails still opens its body when a `{` follows. */
	boxHeader(node) {
		const { c } = this;
		try {
			node.name = this.name();
			if (this.in([T.StyleSeparator])) {
				this.consume();
				node.classNames = this.idList(CLASS_NAMES);
			}
			if (!this.in([T.StructStart])) this.fail([T.StyleSeparator, T.StructStart]);
		} catch (error) {
			if (error !== STOP) throw error;
			syncTo(c, HEADER_SYNC);
			if (c.kind !== T.StructStart) {
				const back = c.pos;
				while (NEWLINES.includes(c.kind)) c.next();
				if (c.kind !== T.StructStart) {
					c.pos = back;
					throw STOP;
				}
			}
		}
	}
	/**
	* `{`, a line break, then `key: value` lines and blank lines up to `}`. An error in a line
	* skips to the end of that line, inside the body. A statement keyword or the end of the text
	* before the `}` ends the body there (one error, one diagnostic).
	*/
	body(node, { own, other, otherHint }) {
		const { c } = this;
		const open = this.consume().range;
		const body = {
			nodes: node.fields,
			fields: {},
			seen: /* @__PURE__ */ new Set(),
			markdown: [],
			range: {
				start: open.start,
				end: open.end
			}
		};
		node.bodyRange = body.range;
		const close = () => {
			body.range.end = this.last.end;
			return body;
		};
		this.statement(() => {
			if (c.kind === T.StructStop) {
				this.hint = BRACE_LINE_HINT;
				this.fail(NEWLINES);
			}
			this.newline(BRACE_LINE_HINT);
		}, BODY_BOUNDARY);
		for (;;) {
			const k = c.kind;
			this.test(own);
			this.test(T.StructStop);
			if (NEWLINES.includes(k) || k === T.StyleEnd) {
				c.next();
				continue;
			}
			if (k === T.AccDescrOpen && c.peek() === T.AccDescrClose) {
				this.skipSoft(true);
				continue;
			}
			if (k === T.StructStop) {
				this.consume();
				return close();
			}
			if (ENDS_BODY[k] === 1) {
				if (!this.exhausted) this.unclosedBody(open, node);
				return close();
			}
			this.statement(() => {
				if (other.includes(k)) {
					this.hint = otherHint;
					this.fail(own);
				}
				if (!own.includes(k)) this.fail([...own, T.StructStop]);
				const key = this.consume();
				this.take([T.ColonSep]);
				this.record(body, key, this.value(key));
				this.newline(FIELD_LINE_HINT);
			}, BODY_BOUNDARY);
		}
	}
	unclosedBody(open, node) {
		const tail = node.fields[node.fields.length - 1]?.value.trimEnd().endsWith("}") ? " (a `}` after a value on its line is part of the value)" : "";
		const what = node.type === "Requirement" ? "requirement" : "element";
		this.st.diagnostics.error("UNCLOSED_BLOCK", `Unclosed ${what}: the \`{\` has no closing \`}\`${tail}. Add \`}\` on a line of its own after the last field.`, open, { expected: EXPECTED.names([T.StructStop]) });
	}
	/** Record a field line; the first of a repeated key is the one the model keeps. */
	record(body, key, field) {
		body.nodes.push({
			key: field.key,
			keyRange: key.range,
			value: field.value,
			valueRange: field.range
		});
		if (body.seen.has(field.key)) return;
		body.seen.add(field.key);
		body.fields[FIELD_SLOT[field.key]] = field.value;
		if (field.markdown) body.markdown.push(FIELD_SLOT[field.key]);
	}
	/** A field's value: a risk or method in its display form, else a name or text. */
	value(key) {
		if (key.kind === T.Risk) {
			const v = this.take(RISKS);
			return {
				key: "risk",
				value: RISK_OF[v.kind] ?? "",
				range: v.range
			};
		}
		if (key.kind === T.VerifyMethod) {
			const v = this.take(METHODS);
			return {
				key: "verifyMethod",
				value: METHOD_OF[v.kind] ?? "",
				range: v.range
			};
		}
		const v = this.name(TEXT_VALUE);
		return {
			key: FIELD_KEY[key.kind] ?? "text",
			value: v.text,
			range: v.range,
			markdown: markdownString(v)
		};
	}
	/** `a - kind -> b`, `b <- kind - a` or `a:::class,…`. */
	nameStatement() {
		const { c } = this;
		const start = c.start;
		const a = this.name();
		if (/^direction\b/i.test(a.text) && !a.quoted) this.hint = DIRECTION_HINT;
		if (this.in([T.StyleSeparator])) {
			this.hint = SHORTHAND_HINT;
			this.consume();
			const classNames = this.idList(CLASS_NAMES);
			const range = {
				start,
				end: this.last.end
			};
			const id = this.st.ids.statement("class");
			this.recordNames("name", [a]);
			this.recordNames("class", classNames);
			this.db.setClass([{
				name: a.text,
				range: a.range
			}], classNames.map((n) => n.text), {
				ast: id,
				range
			});
			this.simple({
				type: "Class",
				kind: "class",
				range,
				targets: [a],
				classNames,
				id
			});
			return;
		}
		this.hint ??= RELATION_HINT;
		if (!this.in([T.Line, T.EndArrowL])) this.fail([
			T.Line,
			T.EndArrowL,
			T.StyleSeparator
		]);
		const left = this.consume().kind === T.EndArrowL;
		const rel = this.take(RELS);
		this.take([left ? T.Line : T.EndArrowR]);
		const b = this.name();
		const [src, dst] = left ? [b, a] : [a, b];
		const kind = REL_OF[rel.kind];
		const range = {
			start,
			end: b.range.end
		};
		const id = this.ids.relation(src.text, dst.text);
		this.recordNames("name", [a, b]);
		this.db.addRelationship(kind, src.text, dst.text, {
			ast: id,
			range
		});
		this.st.statement("relation", range);
		this.children.push({
			id,
			type: "Relation",
			range,
			kind,
			src,
			dst
		});
	}
	accessible(k) {
		const { c } = this;
		const title = k === T.AccTitle;
		const keyword = this.consume();
		const value = this.consume();
		if (value.kind !== (title ? T.AccTitleValue : T.AccDescrValue)) {
			c.pos = value.j;
			this.fail([title ? T.AccTitleValue : T.AccDescrValue]);
		}
		if (value.range.start === value.range.end && value.range.end >= this.src.length) {
			this.st.diagnostics.error("UNEXPECTED", `The accessible ${title ? "title" : "description"} is missing: write it after \`${title ? "accTitle" : "accDescr"}:\`.`, keyword.range);
			this.exhausted = true;
			throw STOP;
		}
		const v = value.text.trim();
		if (title) this.db.setAccTitle(v);
		else this.db.setAccDescr(v);
		const range = {
			start: keyword.range.start,
			end: trimEnd(this.src, value.range).end
		};
		if (title) this.simple({
			type: "AccTitle",
			kind: "accTitle",
			range
		});
		else this.simple({
			type: "AccDescr",
			kind: "accDescr",
			range
		});
	}
	/** `accDescr { … }`: the description runs to the first `}`, over lines. */
	accDescrBlock() {
		const { c } = this;
		const open = this.consume().range;
		let value;
		if (c.kind === T.AccDescrMultilineValue) value = this.consume();
		if (c.kind !== T.AccDescrClose) {
			this.st.diagnostics.error("UNCLOSED_DESCRIPTION", "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.", {
				start: open.start,
				end: Math.min(open.end, open.start + 10)
			});
			this.exhausted = true;
			throw STOP;
		}
		const close = this.consume().range;
		const range = {
			start: open.start,
			end: close.end
		};
		if (!value) {
			this.st.statement("accDescr", range);
			return;
		}
		this.db.setAccDescr(value.text.trim());
		this.simple({
			type: "AccDescr",
			kind: "accDescr",
			range
		});
	}
	/** `direction LR`: a statement of its own line (D432); text after it is one error. */
	direction() {
		const { c, st } = this;
		const d = this.consume();
		this.db.setDirection(DIRECTION_OF[d.kind]);
		this.simple({
			type: "Direction",
			kind: "direction",
			range: d.range
		});
		if (this.atLineEnd()) return;
		const from = c.range;
		let to = from;
		while (!this.atLineEnd()) {
			to = c.range;
			c.next();
		}
		const text = this.src.slice(from.start, to.end).replace(/\s+/g, " ");
		const shown = text.length > 24 ? `${text.slice(0, 24)}…` : text;
		st.diagnostics.error("UNEXPECTED", `Unexpected \`${shown}\` after \`${d.text.replace(/\s+/g, " ")}\`; a direction statement ends its line: move what follows to a line of its own.`, {
			start: from.start,
			end: to.end
		}, { expected: EXPECTED.names(NEWLINES) });
	}
	/** A style: its parts joined (v12 skipped the spaces between them). */
	style() {
		let s = this.take(STYLE_PART).text;
		while (this.in(STYLE_PART)) s += this.consume().text;
		return s;
	}
	styles() {
		const out = [this.style()];
		while (this.in([T.Comma])) {
			this.consume();
			out.push(this.style());
		}
		return out;
	}
	styleStatement(k) {
		const { c } = this;
		const style = k === T.Style;
		this.hint = style ? STYLE_HINT : CLASSDEF_HINT;
		const start = c.start;
		this.consume();
		const ids = this.idList(style ? NAMES : CLASS_NAMES);
		const styles = this.styles();
		const range = {
			start,
			end: this.last.end
		};
		this.recordNames(style ? "name" : "classDef", ids);
		if (style) {
			const id = this.st.ids.statement("style");
			this.db.setCssStyle(refs(ids), styles, {
				ast: id,
				range
			});
			this.simple({
				type: "Style",
				kind: "style",
				range,
				targets: ids,
				id
			});
			return;
		}
		const id = this.ids.named("classDef", ids[0]?.text ?? "");
		this.db.defineClass(ids.map((n) => n.text), styles, {
			ast: id,
			range
		});
		this.simple({
			type: "ClassDef",
			kind: "classDef",
			range,
			classNames: ids,
			id
		});
	}
	classStatement() {
		const { c } = this;
		this.hint = CLASS_HINT;
		const start = c.start;
		this.consume();
		const ids = this.idList();
		const classNames = this.idList(CLASS_NAMES);
		const range = {
			start,
			end: this.last.end
		};
		const id = this.st.ids.statement("class");
		this.recordNames("name", ids);
		this.recordNames("class", classNames);
		this.db.setClass(refs(ids), classNames.map((n) => n.text), {
			ast: id,
			range
		});
		this.simple({
			type: "Class",
			kind: "class",
			range,
			targets: ids,
			classNames,
			id
		});
	}
};
const REQUIREMENT_BODY = {
	own: REQ_FIELDS,
	other: ELEMENT_FIELDS,
	otherHint: REQUIREMENT_FIELD_HINT
};
const ELEMENT_BODY = {
	own: ELEMENT_FIELDS,
	other: REQ_FIELDS,
	otherHint: ELEMENT_FIELD_HINT
};
/** The AST key of each text field's keyword. */
const FIELD_KEY = {
	[T.Id]: "id",
	[T.Text]: "text",
	[T.Type]: "type",
	[T.DocRef]: "docRef"
};
/** The model's field each body key fills. */
const FIELD_SLOT = {
	id: "requirementId",
	text: "text",
	risk: "risk",
	verifyMethod: "verifyMethod",
	type: "type",
	docRef: "docRef"
};
const emptyRequirement = () => ({
	requirementId: "",
	text: "",
	risk: "",
	verifyMethod: ""
});
const emptyElement = () => ({
	type: "",
	docRef: ""
});
const refs = (names) => names.map((n) => ({
	name: n.text,
	range: n.range
}));
/** `range` without the blanks at its end. */
function trimEnd(src, range) {
	let end = range.end;
	while (end > range.start && /\s/.test(src[end - 1] ?? "")) end--;
	return {
		start: range.start,
		end
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/render/markers.js
/** Draws a relation's marker at `end` in `stroke`, as `geometry` sizes it. */
function drawMarker(w, marker, end, stroke, geometry, dataId) {
	const { x, y, ux, uy } = end;
	const nx = -uy;
	const ny = ux;
	if (marker === "contains") {
		const { cx, r } = REQUIREMENT_METRICS.circle;
		const ox = x + ux * cx;
		const oy = y + uy * cx;
		const plus = w.path().moveTo(ox - ux * r, oy - uy * r).lineTo(ox + ux * r, oy + uy * r).moveTo(ox - nx * r, oy - ny * r).lineTo(ox + nx * r, oy + ny * r).done();
		w.open("g", {
			class: "marker requirement_contains",
			"data-id": dataId
		});
		w.leaf("circle", {
			cx: ox,
			cy: oy,
			r,
			fill: "none",
			stroke,
			"stroke-width": geometry.stroke
		});
		w.leaf("path", {
			d: plus,
			fill: "none",
			stroke,
			"stroke-width": geometry.stroke
		});
		w.close();
		return;
	}
	const k = geometry.arrowScale;
	const bx = x + ux * REQUIREMENT_METRICS.chevron.length * k;
	const by = y + uy * REQUIREMENT_METRICS.chevron.length * k;
	const hx = nx * REQUIREMENT_METRICS.chevron.width * k / 2;
	const hy = ny * REQUIREMENT_METRICS.chevron.width * k / 2;
	const d = w.path().moveTo(bx + hx, by + hy).lineTo(x, y).moveTo(x, y).lineTo(bx - hx, by - hy).done();
	w.leaf("path", {
		class: "marker requirement_arrow",
		"data-id": dataId,
		d,
		fill: "none",
		stroke,
		"stroke-width": geometry.stroke * k
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/render/render.js
const DASH = REQUIREMENT_METRICS.dash.join(",");
/**
* Every theme variable the body uses, looked up before the root is written, so the root
* `style` declares exactly the aliases used (`theme.rootStyle()`).
*/
function paints(ctx, p) {
	const { theme } = ctx;
	const authored = authoredColours(ctx.config);
	const relations = p.relations.length > 0;
	return {
		font: theme.font(),
		fontSize: theme.length("fontSize"),
		box: {
			fill: theme.color("requirementBackground"),
			stroke: theme.outline("requirementBorderColor"),
			strokeWidth: theme.length("requirementBorderSize"),
			text: theme.color("requirementTextColor"),
			shadow: theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow"),
			lift: theme.gradient() ? REQUIREMENT_METRICS.dividerLift : 0,
			authoredFill: authored.has("requirementBackground"),
			authoredStroke: authored.has("requirementBorderColor")
		},
		line: relations ? {
			stroke: theme.color("relationColor"),
			strokeWidth: theme.length("relationStrokeWidth")
		} : void 0,
		label: relations ? {
			fill: theme.color("relationLabelBackground"),
			text: theme.color("relationLabelColor")
		} : void 0,
		title: p.title ? theme.color("textColor") : void 0,
		slotOf: paletteSlots(theme)
	};
}
/** Writes the whole `<svg>` document for a laid-out requirement diagram. */
function renderRequirement(model, layout, ctx, w) {
	const p = layout.requirement ?? prepareRequirement(model, ctx);
	const scene = {
		w,
		layout,
		p,
		ctx,
		paint: paints(ctx, p)
	};
	const title = p.title && titleAt(p.title, layout.width, REQUIREMENT_METRICS.titleMargin);
	openRoot(scene, model, titledViewBox(layout, title, REQUIREMENT_METRICS.viewBoxPadding));
	w.open("g", {
		class: "edgePaths",
		fill: "none"
	});
	for (const r of p.relations) drawRelation(scene, r);
	w.close();
	w.open("g", { class: "edgeLabels" });
	for (const r of p.relations) drawRelationLabel(scene, r);
	w.close();
	w.open("g", {
		class: "nodes",
		fill: scene.paint.box.text
	});
	for (const box of p.boxes) drawBox(scene, box);
	w.close();
	if (title) w.label(title.label, title.x, title.y, {
		class: "requirementDiagramTitleText",
		fill: scene.paint.title
	});
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1). */
function openRoot({ w, ctx, paint }, model, viewBox) {
	openSvgRoot(w, ctx, {
		name: "requirement requirementDiagram",
		viewBox,
		maxWidth: ctx.config.requirement?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": paint.font,
			"font-size": paint.fontSize
		}
	});
}
function drawRelation({ w, layout, p, paint }, r) {
	const route = layout.edges.get(r.id);
	if (!route || route.points.length < 2) return;
	const line = paint.line;
	const curve = route.curve ?? (r.source === r.target ? "rounded" : p.curve);
	const path = routePath(w, route.points, curve, 0, 0, route.radius);
	w.outline("edge", "path", {
		class: "edge-thickness-normal edge-pattern-" + (r.dashed ? "dashed" : "solid") + " relationshipLine",
		"data-id": r.dataId,
		"data-ast": r.id,
		d: path.d,
		stroke: line.stroke,
		"stroke-width": line.strokeWidth,
		"stroke-dasharray": r.dashed ? DASH : void 0
	});
	const end = r.markerAt === "source" ? {
		x: path.sx,
		y: path.sy,
		ux: -path.sdx,
		uy: -path.sdy
	} : {
		x: path.ex,
		y: path.ey,
		ux: -path.edx,
		uy: -path.edy
	};
	if (p.markers) drawMarker(w, r.marker, end, line.stroke, p.markers, r.dataId);
}
/**
* A relation's label as the shared tag (D626–D628): bordered 1 px solid in the relation colour,
* solid on dashed lines too, and as large as the room the layout reserved (`labelPatch`, D629).
*/
function drawRelationLabel({ w, layout, ctx, paint }, r) {
	const at = layout.edges.get(r.id)?.label;
	if (!at || r.label.width === 0) return;
	const label = paint.label;
	edgeLabel(w, r.label, at, r.dataId, {
		fill: label.fill,
		stroke: paint.line.stroke,
		text: { fill: label.text },
		patch: (ctx.units ?? pxProfile).builder.labelPatch
	});
}
/**
* Box outline paint with precedence: per-element `style` / `classDef` (`...shape`) beats authored
* diagram variables (D815), which beat the per-kind palette slot, which beats the theme default.
*/
function boxOutline(boxPaint, slot, shape) {
	return {
		fill: boxPaint.authoredFill ? boxPaint.fill : slot?.fill ?? boxPaint.fill,
		stroke: boxPaint.authoredStroke ? boxPaint.stroke : slot?.stroke ?? boxPaint.stroke,
		"stroke-width": boxPaint.strokeWidth,
		...shape
	};
}
function drawBox({ w, layout, ctx, paint }, view) {
	const placed = layout.nodes.get(view.id);
	if (!placed) return;
	const slot = paint.slotOf(view.slot);
	const boxPaint = paint.box;
	const shape = view.style.shape;
	w.open("g", {
		class: "node" + cls(view.classes),
		"data-id": view.box.name,
		"data-ast": view.id,
		"data-color-id": slot?.id,
		transform: translate(placed.x, placed.y)
	});
	const frame = grownBox(view, placed);
	const left = -view.width / 2;
	const top = -view.height / 2;
	const outline = boxOutline(boxPaint, slot, shape);
	w.outline("node", "rect", {
		class: "basic label-container outer-path",
		x: left - frame.dx,
		y: top - frame.dy,
		width: frame.width,
		height: frame.height,
		filter: boxPaint.shadow,
		...outline
	});
	const text = {
		fill: shape.fill ? ctx.theme.ink(shape.fill) : void 0,
		...view.style.text
	};
	for (const line of view.lines) {
		const label = line.align === "start" ? {
			...line.label,
			left: true
		} : line.label;
		w.label(label, left + line.x + line.label.width / 2, top + line.y + line.label.height / 2, {
			class: `label ${line.part}`,
			...text
		});
	}
	if (view.divider !== void 0) {
		const lift = outline.stroke === boxPaint.stroke ? boxPaint.lift : 0;
		drawDivider(w, view, outline, {
			left: left - frame.dx,
			top,
			width: frame.width
		}, lift);
	}
	w.close();
}
/**
* The rule between the name and the body, alone, so an outline drawer sketches it once. Under
* the gradient (D182) its right end is lifted `lift` so its box has a height and the
* objectBoundingBox gradient paints it (D185, as class's dividers and v12 neo's 0.001-tall
* polygon); the gradient's colour runs along it as along the outline.
*/
function drawDivider(w, view, outline, { left, top, width }, lift) {
	const y = top + view.divider;
	const rule = w.path().moveTo(left, y).lineTo(left + width, y - lift).done();
	w.open("g", { class: "divider" });
	w.outline("divider", "path", {
		d: rule,
		fill: "none",
		stroke: outline.stroke,
		"stroke-width": outline["stroke-width"],
		"stroke-dasharray": outline["stroke-dasharray"],
		"stroke-opacity": outline["stroke-opacity"],
		opacity: outline.opacity
	});
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/theme/generated/variables.js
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
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/theme/table.js
/**
* Requirement's theme table (`DiagramPlugin.theme`, D331, spec #520 T4). The rules are what
* mermaid\@12.2.0 draws (D435): the box fill `mainBkg`, its outline `nodeBorder`, its text
* `nodeTextColor` where the theme writes one, else `textColor` (v12 `.label text, span`:
* `nodeTextColor || textColor`; equal to v12 in all eleven themes), the relation label ink
* `textColor` where it reads on the tag, else black or white (D713; v12 drew `nodeTextColor`,
* #e0dfdf rather than #cccccc in redux-dark, redux-dark-color and neo-dark),
* the lines and markers `canvasLineColor` (the theme's `lineColor`, which `default` and `dark`
* keep under an override as v12's lines do, D656), the label tag `edgeLabelBackground` where the
* theme has no `linkLabelBkg` (v12 `.labelBkg`).
*
* The families replace v12's `look: neo` branches (D152, D153). Classic is v12 classic: 1.3px
* box strokes (`userNodeOverrides`), 1px lines (`.relationshipLine`) and a 20 × 20 chevron and
* r 9 circle with 1px strokes (`markers.js`, scaled by the 1px line). Redux and neo are v12 neo:
* box, lines and marker strokes at `strokeWidth` (one token, `relationStrokeWidth`, for the
* lines and the marker strokes) (`[data-look="neo"].node path`,
* `.relationshipLine`, the `_neo` markers in user space) and the chevron at 0.8 (its
* `viewBox 0 0 25 20` in a 20 × 20 marker). The label tag's fill is the theme background in
* every family (D628): v12's redux `requirementEdgeLabelBackground` literals (GAPS #587) are
* gone, and an author's `relationLabelBackground` still wins.
*/
const theme = {
	vars: /* @__PURE__ */ table("requirementBackground rqb color - requirementBorderColor rqc color - requirementBorderSize rqs length - requirementTextColor rqt color - relationLabelBackground rqlb color - relationColor rqrc color - relationLabelColor rqlc color - requirementEdgeLabelBackground rqeb color - requirementEdgeLabelColor rqec color - relationStrokeWidth rqw length - relationArrowScale rqas length -"),
	rules: { light: {
		requirementBackground: "mainBkg",
		requirementBorderColor: "nodeBorder",
		requirementBorderSize: "strokeWidth",
		requirementTextColor: "inline(nodeTextColor, textColor)",
		requirementEdgeLabelBackground: "inline(linkLabelBkg, edgeLabelBackground)",
		relationLabelBackground: "requirementEdgeLabelBackground",
		requirementEdgeLabelColor: "contrast(relationLabelBackground, textColor, contrast(relationLabelBackground, #000000, #ffffff))",
		relationLabelColor: "requirementEdgeLabelColor",
		relationColor: "canvasLineColor",
		relationStrokeWidth: "strokeWidth",
		relationArrowScale: "1"
	} },
	families: {
		classic: { tokens: {
			requirementBorderSize: 1.3,
			relationStrokeWidth: 1,
			relationArrowScale: 1
		} },
		redux: { tokens: { relationArrowScale: .8 } },
		indigo: { fallback: "redux" },
		neo: { fallback: "redux" }
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/plugin.js
/**
* v12's detector (`requirementDetector.ts:10`): case-sensitive, no word boundary, on the text
* the pipeline hands `detector` (front matter, directives and `%%` comments removed).
*/
const DETECT = /^\s*requirement(Diagram)?/;
/**
* The requirement diagram plugin (DESIGN §12.1, spec #520). `parse` takes the whole source
* (front matter included); `layout` checks the style-copy cap (D433), measures every box and
* label and lays them out with the pipeline's engine (`layoutKind: 'graph'`, D327); `render`
* writes the whole `<svg>` document; `theme` is the diagram's own table (D331). `configDefaults`
* are the `requirement` section's generated defaults (`theme: redux-color`, `useMaxWidth`).
* Text output (`format: 'ascii'`) is the lazily loaded `./ascii` entry (manifest key `ascii`,
* #588); `layout` sizes in cells when the context's unit profile is the cell one.
*/
const requirement = {
	id: "requirement",
	formats: ["svg", "ascii"],
	layoutKind: "graph",
	detector: (text) => DETECT.test(text),
	parse: (text, ctx) => {
		const caps = ctx.limits ?? resolveLimits(ctx.config);
		return parseRequirement(text, {
			preprocessed: ctx.preprocessed,
			maxEdges: caps.maxEdges,
			maxNodes: caps.maxNodes
		});
	},
	labels: requirementLabels,
	layout: (model, ctx) => layoutRequirement(model, ctx),
	render: (model, layout, ctx, w) => renderRequirement(model, layout, ctx, w),
	configDefaults: requirementConfigDefaults,
	theme
};
export { requirement };
