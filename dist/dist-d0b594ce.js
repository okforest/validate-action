import { DEFAULT_LIMITS, LIMIT_CODES, resolveLimits } from "./limits-ae4e8715.js";
import { RAILROAD_COLOUR_KEYS, keepsSpaces, layoutRailroad, railroadConfigDefaults } from "./layout-ff8e33c7.js";
import { diagramStart } from "./diagram-start-0789f126.js";
import { firstPartyDetects } from "./detect-text-cb46c649.js";
import { preprocess } from "./preprocess-49d8d715.js";
import { ExpectedTable } from "./expected-292a5c35.js";
import { Kind } from "./tokens-6abe55eb.js";
import { accDescrValue, accTitleValue, oneLine, unquote } from "./common-values-dd46cd35.js";
import { kindSet } from "./cursor-394d3dd4.js";
import { displayText } from "./display-text-ec08486e.js";
import { RuleParser } from "./rule-parser-f73f6aec.js";
import { RuleLexer, textProbeMode, textStatements } from "./rule-text-7fcea05e.js";
import { STOP } from "./support-37177b07.js";
import { isDigit, isLetter, isSpace, isWord } from "./word-space-9a1d88ed.js";
import { isHex } from "./chars-7c544850.js";
import { num } from "./escape-02d2fbae.js";
import { translate } from "./path-ffe3e0d9.js";
import { openSvgRoot } from "./document-186fb429.js";
const T = {
	/**
	* The notation's header keyword (`railroad-beta`, `railroad-ebnf-beta`, …), followed by `%%`,
	* a `\s` or the end. Case-sensitive, where v12's detection is not (D513).
	*/
	Header: 16,
	/** `title`, then a blank and the line to `%%` or its end; or `title` alone (`titleCase`). */
	Title: 17,
	/** `accTitle`, blanks, `:` and the line to `%%` or its end. */
	AccTitle: 18,
	/** `accDescr` with `:` and the line to `%%` or its end, or `accDescr {…}`. */
	AccDescr: 19,
	/**
	* A name: `[A-Z_a-z][\w-]*` (IR, EBNF, PEG) or `[A-Za-z][A-Za-z0-9-]*` (ABNF `rulename`).
	* Also an IR keyword followed by a name character (`sequenceX`).
	*/
	Id: 20,
	/** `"…"` or `'…'` with `\` escapes (IR, EBNF, PEG), or `"[^"]*"` (ABNF). */
	String: 21,
	Equals: 22,
	Semi: 23,
	LParen: 24,
	RParen: 25,
	Comma: 26,
	KwNonterminal: 27,
	KwZeroOrMore: 28,
	KwOneOrMore: 29,
	KwSequence: 30,
	KwOptional: 31,
	KwTerminal: 32,
	KwSpecial: 33,
	KwChoice: 34,
	/** `::=`. */
	Define: 35,
	Pipe: 36,
	LBracket: 37,
	RBracket: 38,
	LBrace: 39,
	RBrace: 40,
	/** `?` (EBNF and PEG), when no special sequence starts there (EBNF). */
	Question: 41,
	Star: 42,
	Plus: 43,
	/** `-` (EBNF), when no YAML block starts there. */
	Minus: 44,
	/** `? … ?` (EBNF): no `;` or `?` inside, and at least one non-blank. May span lines. */
	Special: 45,
	Slash: 46,
	/** `%x41`, `%d65-90`, `%b1.0.1`: `%[xXdDbB]` and hex digits, `-` ranges and `.` lists. */
	NumVal: 47,
	/** `[0-9]*\*[0-9]*`: `*`, `1*`, `*3`, `2*5`. */
	Repeat: 48,
	/** `[0-9]+` not followed by `*`. */
	ExactRepeat: 49,
	/** `<-`. */
	Arrow: 50,
	Amp: 51,
	Bang: 52,
	/** `.` (PEG's any character). */
	Dot: 53,
	/** A `---` … `---` block in the body. */
	Yaml: 54,
	/** `/* … *\/` (IR, EBNF). */
	BlockComment: 55,
	/** `(* … *)` (EBNF). */
	IsoComment: 56,
	/** `;` and at least one more character to the line end (ABNF): a comment, not a rule end. */
	SemiComment: 57,
	/** `#` to the line end (PEG). */
	HashComment: 58
};
/**
* Trivia for the railroad parsers: the shared trivia kinds and every hidden comment kind. In-text
* `%%` comments are `Kind.Comment` and `%%{…}%%` directives `Kind.Directive`, like the spans v12
* removed before lexing. No notation has a newline token: line breaks are blanks.
*/
const RAILROAD_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml, T.BlockComment, T.IsoComment, T.SemiComment, T.HashComment);
T.Header, T.KwNonterminal, T.KwZeroOrMore, T.KwOneOrMore, T.KwSequence, T.KwOptional, T.KwTerminal, T.KwSpecial, T.KwChoice, T.Equals, T.Semi, T.LParen, T.Comma, T.RParen, T.Title, T.AccTitle, T.AccDescr, T.Id, T.String, T.Yaml, T.BlockComment;
T.Header, T.Define, T.Equals, T.Semi, T.Pipe, T.Comma, T.IsoComment, T.LParen, T.RParen, T.LBracket, T.RBracket, T.LBrace, T.RBrace, T.Special, T.Question, T.Star, T.Plus, T.Yaml, T.Minus, T.Title, T.AccTitle, T.AccDescr, T.Id, T.String, T.BlockComment;
T.Header, T.Equals, T.SemiComment, T.Semi, T.Slash, T.LParen, T.RParen, T.LBracket, T.RBracket, T.Title, T.AccTitle, T.AccDescr, T.Id, T.String, T.NumVal, T.Repeat, T.ExactRepeat, T.Yaml;
T.Header, T.Arrow, T.Semi, T.Slash, T.Amp, T.Bang, T.Question, T.Star, T.Plus, T.LParen, T.RParen, T.Dot, T.Title, T.AccTitle, T.AccDescr, T.Id, T.String, T.Yaml, T.HashComment;
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/lexer.js
/**
* What the four railroad lexers share (D511): reading the text v12 lexed, the Chevrotain loop,
* the rules every grammar repeats, and the mapping of tokens back to the source. Each notation's
* lexer (`ir/`, `ebnf/`, `abnf/`, `peg/`) is a subclass whose {@link RailroadLexer.scan} tries
* its grammar's token types in the order `@mermaid-js/parser@2.0.1` built them (parser-method
* §1, D213). The four grammars do not import `common.langium`; each repeats the same TITLE,
* ACC_TITLE, ACC_DESCR, whitespace, YAML, directive and `%%` comment terminals, which live here.
*
* Chevrotain facts it reproduces: the first token type in order wins, except that a longer
* match of the type's longer alternative replaces it (`choiceX` is a name, not `choice`; EBNF
* `(*…*)` is a comment, not `(`); a keyword written as a string has no boundary (`titleCase` is
* TITLE `title`, then a name); `\s`/`\S` are JS's; `[^\n\r]` stops at LF and CR only; whitespace
* is `[\t \r\n]+`, so any other `\s` (U+2028, NBSP) is an error outside a string or comment.
* Where no rule matches it writes one `Error` token over the characters up to the next offset
* where one does, as Chevrotain skips them.
*
* Like the other v13 lexers it lexes the text v12 lexed (pitfall 1): the source view
* ({@link sourceView}) cuts the comment lines, directives and dropped `;` v12 removed, and marks
* the tag quotes it turned into `'`; every token maps back to its range in the source, which is
* never rewritten, and each removed span is a trivia token in source order. v12 turned CRLF and
* CR into LF; every rule here reads CR as a line break too. Each `#name;` entity reads as `ﬂ`,
* the name and `¶` (same length), as v12's placeholder did, so no rule takes its `#` or `;`
* (PEG's `#x;` is an error, not a comment).
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5): a string, comment, `accDescr {…}`,
* YAML or directive scan that failed is not repeated for a start it covered.
*/
/** The shared terminals' kinds; about one token per four characters of railroad text. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	string: T.String,
	yaml: T.Yaml,
	trivia: RAILROAD_TRIVIA,
	charsPerToken: 4
};
/** In `[\t \r\n]`, the grammars' whitespace. */
const isWhite = (c) => c === 32 || c === 9 || c === 10 || c === 13;
/** In `[A-Z_a-z]`. */
const isIdStart = (c) => isLetter(c) || c === 95;
/** In `[\w-]`. */
const isIdPart = (c) => isWord(c) || c === 45;
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var RailroadLexer = class extends RuleLexer {
	/** A `/*` (`[0]`) or `(*` (`[1]`) comment whose body starts at or after this is never closed. */
	commentFails = [1e400, 1e400];
	constructor(src, from, view) {
		super(src, from, {
			...view,
			text: placeholders(view.text)
		}, OPTIONS);
	}
	/**
	* The header keyword `${bare}-beta(?:(?=%%)|(?!\S))`, or bare `bare(?:(?=%%)|(?!\S))` at the
	* diagram start only (D946), as {@link T.Header}.
	*/
	header(bare, p) {
		const beta = this.headerWord(`${bare}-beta`, p);
		if (beta >= 0) return beta;
		return this.seenToken ? -1 : this.headerWord(bare, p);
	}
	headerWord(word, p) {
		if (!this.text.startsWith(word, p)) return -1;
		const q = p + word.length;
		const c = this.text.charCodeAt(q);
		return q >= this.n || isSpace(c) || c === 37 && this.isPercent(q + 1) ? this.match(T.Header, q) : -1;
	}
	/** `[A-Z_a-z][\w-]*` at `p` (an identifier start): its end. */
	idEnd(p) {
		let j = p + 1;
		while (j < this.n && isIdPart(this.text.charCodeAt(j))) j++;
		return j;
	}
	/** Whether `c` starts an IR, EBNF or PEG string. */
	static isQuote(c) {
		return c === 34 || c === 39;
	}
	/**
	* The hidden rules every grammar ends with, in its order: whitespace `[\t \r\n]+` (skipped),
	* then YAML (when `yaml`: EBNF reaches it through `-` instead), DIRECTIVE and the `%%`
	* SINGLE_LINE_COMMENT. The `[\t ]*` the last two start with is always whitespace's.
	*/
	hidden(p, c, yaml) {
		if (isWhite(c)) {
			let j = p + 1;
			while (j < this.n && isWhite(this.text.charCodeAt(j))) j++;
			return this.match(-1, j);
		}
		if (yaml && c === 45) {
			const e = this.yaml(p);
			if (e >= 0) return e;
		}
		if (c === 37 && this.isPercent(p + 1)) {
			const e = this.directive(p);
			if (e >= 0) return e;
			return this.match(Kind.Comment, this.lineEnd(p + 2));
		}
		return -1;
	}
	/**
	* `\/\*[\s\S]*?\*\/` (`open` `/`) or `\(\*[\s\S]*?\*\)` (`open` `(`) at `p`, as `kind`: to the
	* first closer after the opener, or -1 when it is never closed.
	*/
	comment(p, open, kind) {
		const { text } = this;
		if (text.charCodeAt(p) !== open || text.charCodeAt(p + 1) !== 42) return -1;
		const k = open === 47 ? 0 : 1;
		const body = p + 2;
		if (body >= (this.commentFails[k] ?? 1e400)) return -1;
		const close = text.indexOf(open === 47 ? "*/" : "*)", body);
		if (close >= 0) return this.match(kind, close + 2);
		this.commentFails[k] = body;
		return -1;
	}
	isPercent(q) {
		return this.text.charCodeAt(q) === 37;
	}
};
/**
* Each `#name;` as `ﬂ`, the name and `¶`, of the same length: what v12's `encodeEntities` wrote
* in its place (`ﬂ°name¶ß`) begins with a character no rule takes, and lexes inside a string or
* a comment as any other text would.
*/
function placeholders(text) {
	return text.includes("#") ? text.replace(/#(\w+);/g, (_, name) => `ﬂ${name}¶`) : text;
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/abnf/lexer.js
/**
* The ABNF lexer (`railroad-abnf-beta`): the token types of v12's Chevrotain lexer for
* `railroad-abnf.langium` (`@mermaid-js/parser@2.0.1`), in its order (parser-method §1, D213):
*
*   railroad-abnf-beta (longer alternative ABNF_RULENAME), `=`, `;` (longer alternative
*   ABNF_COMMENT), `/`, `(`, `)`, `[`, `]`, TITLE, ACC_TITLE, ACC_DESCR, ABNF_RULENAME,
*   ABNF_STRING, ABNF_NUMVAL, ABNF_REPEAT, ABNF_EXACT_REPEAT, ABNF_WHITESPACE (skipped),
*   ABNF_YAML, ABNF_DIRECTIVE, ABNF_SINGLE_LINE_COMMENT, ABNF_COMMENT (hidden).
*
* `;` ends a rule only where nothing follows it on its line: `;` and anything after it, even a
* blank, is the longer ABNF_COMMENT (so `a = "x" ; b = "y" ;` is one rule that never ends,
* D513). A name is `[A-Za-z][A-Za-z0-9-]*` (`_` is an error) and a string `"[^"]*"`, with no
* escapes and no `'`. See `../lexer.ts` for the rest.
*/
/** One-character keywords but `;`, in the grammar's order. */
const PUNCTUATION$2 = {
	[61]: T.Equals,
	[47]: T.Slash,
	[40]: T.LParen,
	[41]: T.RParen,
	[91]: T.LBracket,
	[93]: T.RBracket
};
/** In `[A-Za-z0-9-]`. */
const isNamePart = (c) => isLetter(c) || isDigit(c) || c === 45;
/** `x`, `X`, `d`, `D`, `b` or `B`. */
const isBase = (c) => {
	const lower = c | 32;
	return lower === 120 || lower === 100 || lower === 98;
};
/** Lex the ABNF body `src[from…]`. `view` comes from `sourceView` (default options). */
function lexAbnf(src, from, view) {
	return new AbnfLexer(src, from, view).run();
}
var AbnfLexer = class extends RailroadLexer {
	scan(p, c = this.text.charCodeAt(p)) {
		if (isLetter(c)) {
			const e = this.header("railroad-abnf", p);
			if (e >= 0) return e;
		}
		if (c === 59) {
			const end = this.lineEnd(p + 1);
			return end > p + 1 ? this.match(T.SemiComment, end) : this.match(T.Semi, p + 1);
		}
		const kind = PUNCTUATION$2[c];
		if (kind !== void 0) return this.match(kind, p + 1);
		if (isLetter(c)) {
			const e = this.accessibility(p);
			if (e >= 0) return e;
			let j = p + 1;
			while (j < this.n && isNamePart(this.text.charCodeAt(j))) j++;
			return this.match(T.Id, j);
		}
		if (c === 34) {
			const close = this.text.indexOf("\"", p + 1);
			if (close >= 0) return this.match(T.String, close + 1);
		}
		if (c === 37) {
			const e = this.numVal(p);
			if (e >= 0) return e;
		}
		if (isDigit(c) || c === 42) return this.repeat(p);
		return this.hidden(p, c, true);
	}
	/** ABNF_NUMVAL: `%[xXdDbB][0-9A-Fa-f]+(?:-[0-9A-Fa-f]+|\.[0-9A-Fa-f]+)*`. */
	numVal(p) {
		const { text } = this;
		if (!isBase(text.charCodeAt(p + 1))) return -1;
		let j = this.hex(p + 2);
		if (j === p + 2) return -1;
		for (;;) {
			const c = text.charCodeAt(j);
			if (c !== 45 && c !== 46) break;
			const k = this.hex(j + 1);
			if (k === j + 1) break;
			j = k;
		}
		return this.match(T.NumVal, j);
	}
	/** The end of the run of hex digits from `q`. */
	hex(q) {
		let j = q;
		while (j < this.n && isHex(this.text.charCodeAt(j))) j++;
		return j;
	}
	/** ABNF_REPEAT `[0-9]*\*[0-9]*`, else ABNF_EXACT_REPEAT `[0-9]+`, at a digit or `*`. */
	repeat(p) {
		const { text, n } = this;
		let j = p;
		while (j < n && isDigit(text.charCodeAt(j))) j++;
		if (text.charCodeAt(j) !== 42) return this.match(T.ExactRepeat, j);
		j++;
		while (j < n && isDigit(text.charCodeAt(j))) j++;
		return this.match(T.Repeat, j);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/ebnf/lexer.js
/**
* The EBNF lexer (`railroad-ebnf-beta`): the token types of v12's Chevrotain lexer for
* `railroad-ebnf.langium` (`@mermaid-js/parser@2.0.1`), in its order (parser-method §1, D213):
*
*   railroad-ebnf-beta (longer alternative EBNF_ID), `::=`, `=`, `;`, `|`, `,`, `(` (longer
*   alternative EBNF_ISO_COMMENT), `)`, `[`, `]`, `{`, `}`, `?` (longer alternative
*   EBNF_SPECIAL_SEQUENCE), `*`, `+`, `-` (longer alternative EBNF_YAML), TITLE, ACC_TITLE,
*   ACC_DESCR, EBNF_ID, EBNF_STRING, EBNF_SPECIAL_SEQUENCE, EBNF_WHITESPACE (skipped), EBNF_YAML,
*   EBNF_DIRECTIVE, EBNF_SINGLE_LINE_COMMENT, EBNF_BLOCK_COMMENT, EBNF_ISO_COMMENT (hidden).
*
* Langium gave three punctuation keywords a longer alternative, so `(*…*)` is a comment, `? x ?`
* a special sequence and `---` … `---` a YAML block, each only where it is longer than the one
* character; their own token types come too late in the order to match anywhere else. See
* `../lexer.ts` for the rest.
*/
/** One-character keywords after `::=`, in the grammar's order, but for the three below. */
const PUNCTUATION$1 = {
	[61]: T.Equals,
	[59]: T.Semi,
	[124]: T.Pipe,
	[44]: T.Comma,
	[41]: T.RParen,
	[91]: T.LBracket,
	[93]: T.RBracket,
	[123]: T.LBrace,
	[125]: T.RBrace,
	[42]: T.Star,
	[43]: T.Plus
};
/** Lex the EBNF body `src[from…]`. `view` comes from `sourceView` (default options). */
function lexEbnf(src, from, view) {
	return new EbnfLexer(src, from, view).run();
}
var EbnfLexer = class extends RailroadLexer {
	scan(p, c = this.text.charCodeAt(p)) {
		if (isIdStart(c)) {
			const e = this.header("railroad-ebnf", p);
			if (e >= 0) return e;
		}
		if (c === 58 && this.text.startsWith("::=", p)) return this.match(T.Define, p + 3);
		if (c === 40) {
			const e = this.comment(p, 40, T.IsoComment);
			return e >= 0 ? e : this.match(T.LParen, p + 1);
		}
		if (c === 63) {
			const e = this.special(p);
			return e >= 0 ? e : this.match(T.Question, p + 1);
		}
		if (c === 45) {
			const e = this.yaml(p);
			return e >= 0 ? e : this.match(T.Minus, p + 1);
		}
		const kind = PUNCTUATION$1[c];
		if (kind !== void 0) return this.match(kind, p + 1);
		if (isIdStart(c)) {
			const e = this.accessibility(p);
			if (e >= 0) return e;
			return this.match(T.Id, this.idEnd(p));
		}
		if (RailroadLexer.isQuote(c)) {
			const e = this.string(p, c);
			if (e >= 0) return e;
		}
		const e = this.hidden(p, c, false);
		if (e >= 0) return e;
		return this.comment(p, 47, T.BlockComment);
	}
	/**
	* EBNF_SPECIAL_SEQUENCE: `\?(?=[^?;]*[^?\s;][^?;]*\?)[^?;]*\?`: the `?` at `p` to the next
	* `?`, with no `;` between and something other than `\s` inside. The scan stops at the next
	* `?` or `;`, so the scans from every `?` read the text about once.
	*/
	special(p) {
		const { text, n } = this;
		let filled = false;
		for (let j = p + 1; j < n; j++) {
			const c = text.charCodeAt(j);
			if (c === 59) return -1;
			if (c === 63) return filled ? this.match(T.Special, j + 1) : -1;
			if (!filled && !isSpace(c)) filled = true;
		}
		return -1;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/ir/lexer.js
/**
* The IR lexer (`railroad-beta`): the token types of v12's Chevrotain lexer for
* `railroad.langium` (`@mermaid-js/parser@2.0.1`), in its order (parser-method §1, D213):
*
*   railroad-beta, nonterminal, zeroOrMore, oneOrMore, sequence, optional, terminal, special,
*   choice (each with longer alternative RR_ID), `=`, `;`, `(`, `,`, `)`, TITLE, ACC_TITLE,
*   ACC_DESCR, RR_ID, RR_STRING, RR_WHITESPACE (skipped), RR_YAML, RR_DIRECTIVE,
*   RR_SINGLE_LINE_COMMENT, RR_BLOCK_COMMENT (hidden).
*
* A keyword followed by a name character is a name (`sequenceX`), and a name that is a keyword
* is the keyword (`choice = …` cannot define a rule, D513). See `../lexer.ts` for the rest.
*/
/** The keywords, in the grammar's order. */
const KEYWORDS = [
	["nonterminal", T.KwNonterminal],
	["zeroOrMore", T.KwZeroOrMore],
	["oneOrMore", T.KwOneOrMore],
	["sequence", T.KwSequence],
	["optional", T.KwOptional],
	["terminal", T.KwTerminal],
	["special", T.KwSpecial],
	["choice", T.KwChoice]
];
/** Lex the IR body `src[from…]`. `view` comes from `sourceView` (default options). */
function lexIr(src, from, view) {
	return new IrLexer(src, from, view).run();
}
var IrLexer = class extends RailroadLexer {
	scan(p, c = this.text.charCodeAt(p)) {
		if (isIdStart(c)) {
			const e = this.header("railroad", p);
			if (e >= 0) return e;
			for (const [word, kind] of KEYWORDS) {
				if (!this.text.startsWith(word, p)) continue;
				const id = this.idEnd(p);
				return id > p + word.length ? this.match(T.Id, id) : this.match(kind, p + word.length);
			}
		}
		if (c === 61) return this.match(T.Equals, p + 1);
		if (c === 59) return this.match(T.Semi, p + 1);
		if (c === 40) return this.match(T.LParen, p + 1);
		if (c === 44) return this.match(T.Comma, p + 1);
		if (c === 41) return this.match(T.RParen, p + 1);
		if (isIdStart(c)) {
			const e = this.accessibility(p);
			if (e >= 0) return e;
			return this.match(T.Id, this.idEnd(p));
		}
		if (RailroadLexer.isQuote(c)) {
			const e = this.string(p, c);
			if (e >= 0) return e;
		}
		const e = this.hidden(p, c, true);
		if (e >= 0) return e;
		return this.comment(p, 47, T.BlockComment);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/peg/lexer.js
/**
* The PEG lexer (`railroad-peg-beta`): the token types of v12's Chevrotain lexer for
* `railroad-peg.langium` (`@mermaid-js/parser@2.0.1`), in its order (parser-method §1, D213):
*
*   railroad-peg-beta (longer alternative PEG_ID), `<-`, `;`, `/`, `&`, `!`, `?`, `*`, `+`, `(`,
*   `)`, `.`, TITLE, ACC_TITLE, ACC_DESCR, PEG_ID, PEG_STRING, PEG_WHITESPACE (skipped),
*   PEG_YAML, PEG_DIRECTIVE, PEG_SINGLE_LINE_COMMENT, PEG_LINE_COMMENT (hidden).
*
* `#` starts a comment to the line end, unless it starts a `#name;` entity, which v12 had
* turned into a placeholder no rule takes (`../lexer.ts`). There are no character classes
* (`[a-z]` is an error). See `../lexer.ts` for the rest.
*/
/** One-character keywords after `<-`, in the grammar's order. */
const PUNCTUATION = {
	[59]: T.Semi,
	[47]: T.Slash,
	[38]: T.Amp,
	[33]: T.Bang,
	[63]: T.Question,
	[42]: T.Star,
	[43]: T.Plus,
	[40]: T.LParen,
	[41]: T.RParen,
	[46]: T.Dot
};
/** Lex the PEG body `src[from…]`. `view` comes from `sourceView` (default options). */
function lexPeg(src, from, view) {
	return new PegLexer(src, from, view).run();
}
var PegLexer = class extends RailroadLexer {
	scan(p, c = this.text.charCodeAt(p)) {
		if (isIdStart(c)) {
			const e = this.header("railroad-peg", p);
			if (e >= 0) return e;
		}
		if (c === 60 && this.text.charCodeAt(p + 1) === 45) return this.match(T.Arrow, p + 2);
		const kind = PUNCTUATION[c];
		if (kind !== void 0) return this.match(kind, p + 1);
		if (isIdStart(c)) {
			const e = this.accessibility(p);
			if (e >= 0) return e;
			return this.match(T.Id, this.idEnd(p));
		}
		if (RailroadLexer.isQuote(c)) {
			const e = this.string(p, c);
			if (e >= 0) return e;
		}
		const e = this.hidden(p, c, true);
		if (e >= 0) return e;
		return c === 35 ? this.match(T.HashComment, this.lineEnd(p + 1)) : -1;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/lexers.js
/** Each notation's lexer: `lex(src, from, view)` over the body `src[from…]`. */
const LEXERS = {
	railroad: lexIr,
	railroadEbnf: lexEbnf,
	railroadAbnf: lexAbnf,
	railroadPeg: lexPeg
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/convert.js
/** v12's escapes in IR, EBNF and PEG strings: these three; any other `\c` is `c`. */
const ESCAPES = {
	n: "\n",
	r: "\r",
	t: "	"
};
/**
* v12's `decodeEscapedString`: the text between the quotes of `image`, with `\n`, `\r` and `\t`
* decoded and any other `\c` read as `c`. A `\` that is the last character inside the quotes
* stays.
*/
function decodeEscaped(image) {
	return unquote(image, ESCAPES, true);
}
/** A quoted string's value: decoded in IR, EBNF and PEG; the text between the quotes in ABNF. */
function stringValue(notation, image) {
	return notation === "railroadAbnf" ? image.slice(1, -1) : decodeEscaped(image);
}
/** An EBNF special sequence `? … ?`: the text between the `?`s, trimmed. */
function specialValue(image) {
	return image.slice(1, -1).trim();
}
/** Whether `text` starts and ends with the same quote (`"` alone counts, as in v12). */
function quoted(text) {
	const q = text[0];
	return (q === "\"" || q === "'") && text.endsWith(q);
}
/**
* `title …`: the text after the keyword, trimmed, blank runs as one space; then, when it is
* quoted, without its quotes, decoded in IR, EBNF and PEG (sliced in ABNF).
*/
function titleValue(notation, image) {
	const value = oneLine(image.slice(image.indexOf("title") + 5));
	if (!quoted(value)) return value;
	return stringValue(notation, value);
}
/** ABNF's `parseRepeat`: `n*m` (an empty `n` is 0, an empty `m` unbounded), or exactly `n`. */
function repeatBounds(text) {
	const star = text.indexOf("*");
	if (star < 0) {
		const n = Number.parseInt(text, 10);
		return {
			min: n,
			max: n
		};
	}
	const lo = text.slice(0, star);
	const hi = text.slice(star + 1);
	return {
		min: lo ? Number.parseInt(lo, 10) : 0,
		max: hi ? Number.parseInt(hi, 10) : 1e400
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/detect.js
/**
* Railroad detection (`/^\s*railroad(?:-beta|(?![\w-]|%%\{))/i`,
* `/^\s*railroad-ebnf(?:-beta|(?![\w-]))/i`, `/^\s*railroad-abnf(?:-beta|(?![\w-]))/i`,
* `/^\s*railroad-peg(?:-beta|(?![\w-]))/i`, D946): after the front matter, with directives and
* `%%` comments removed, as core's registry tests a first-party row (`firstPartyDetects`).
* Word/hyphen boundaries keep bare `railroad` from shadowing `railroad-ebnf`/`-abnf`/`-peg` or
* unrelated prefixes like `railroadx`, and excluding `%%{` lets inline directives inside a
* notation header (`railroad%%{init:{}}%%-ebnf-beta`) fall through to directive-stripped matching.
* The tests ignore case and the grammars do not, so `RAILROAD-EBNF` / `RAILROAD-EBNF-BETA` are
* detected and then rejected by the notation's parser (D513).
*/
/** Each notation's canonical header keyword, in v12's detector order (D511, D946). */
const RAILROAD_HEADERS = [
	["railroad", "railroad"],
	["railroadEbnf", "railroad-ebnf"],
	["railroadAbnf", "railroad-abnf"],
	["railroadPeg", "railroad-peg"]
];
const LOWER_Z = 122;
/** Lower case minus upper case, for ASCII letters. */
const CASE_BIT = 32;
const WORD_OR_DASH = /[\w-]/;
/** Whether `text` starts with `word`, ASCII letters in either case (`/i` without `u`). */
function startsWithIgnoringCase(text, word) {
	for (let i = 0; i < word.length; i++) {
		const c = text.charCodeAt(i);
		const h = word.charCodeAt(i);
		if (c !== h && !(h >= 97 && h <= LOWER_Z && c === h - CASE_BIT)) return false;
	}
	return true;
}
/** Whether `text` starts with `bare-beta` (as in v12) or `bare` followed by a non-`[\w-]` boundary (and not `%%{` for `railroad`). */
function matchesHeader(text, bare) {
	if (startsWithIgnoringCase(text, `${bare}-beta`)) return true;
	return startsWithIgnoringCase(text, bare) && !WORD_OR_DASH.test(text.charAt(bare.length)) && !(bare === "railroad" && text.startsWith("%%{", bare.length));
}
/** The notation `src` starts with, or undefined when it is not a railroad diagram. */
function detectRailroad(src, pre = preprocess(src)) {
	const detects = firstPartyDetects(src, diagramStart(src, pre), pre);
	for (const [notation, header] of RAILROAD_HEADERS) if (detects((t) => matchesHeader(t, header))) return notation;
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/tree.js
/** A special made from tokens, which draws as written (D710): PEG's `&X`, `!X` and `.`. */
function literalSpecial(text, range) {
	return {
		...leaf("special", text, range),
		literal: true
	};
}
/** A terminal, nonterminal or special. */
function leaf(type, text, range) {
	return {
		type,
		range,
		text,
		min: 0,
		max: 0,
		children: [],
		height: 1
	};
}
const above = (items) => 1 + items.reduce((h, d) => Math.max(h, d.height), 0);
const span = (items) => ({
	start: items[0]?.range.start ?? 0,
	end: items[items.length - 1]?.range.end ?? 0
});
/** A sequence of `items`, or the one item. */
function sequence(items, range = span(items)) {
	if (items.length === 1 && items[0]) return items[0];
	return {
		type: "sequence",
		range,
		text: "",
		min: 0,
		max: 0,
		children: items,
		height: above(items)
	};
}
/** A choice between `items`, or the one item. */
function choice(items, range = span(items)) {
	if (items.length === 1 && items[0]) return items[0];
	return {
		type: "choice",
		range,
		text: "",
		min: 0,
		max: 0,
		children: items,
		height: above(items)
	};
}
function optional(item, range) {
	return {
		type: "optional",
		range,
		text: "",
		min: 0,
		max: 0,
		children: [item],
		height: item.height + 1
	};
}
function repetition(item, min, max, range) {
	return {
		type: "repetition",
		range,
		text: "",
		min,
		max,
		children: [item],
		height: item.height + 1
	};
}
/** The model node and the AST node of `d`, whose id is `id`; its children's ids extend it. */
function build(d, id) {
	const kids = d.children.map((c, k) => build(c, `${id}/${k}`));
	const ast = {
		id,
		type: d.type,
		range: d.range
	};
	if (kids.length > 0) ast.children = kids.map((k) => k[1]);
	const nodes = kids.map((k) => k[0]);
	const first = nodes[0];
	let node;
	switch (d.type) {
		case "terminal":
			node = {
				type: "terminal",
				astId: id,
				value: d.text
			};
			break;
		case "nonterminal":
			node = {
				type: "nonterminal",
				astId: id,
				name: d.text
			};
			break;
		case "special":
			node = {
				type: "special",
				astId: id,
				text: d.text,
				...d.literal ? { literal: true } : {}
			};
			break;
		case "sequence":
			node = {
				type: "sequence",
				astId: id,
				elements: nodes
			};
			break;
		case "choice":
			node = {
				type: "choice",
				astId: id,
				alternatives: nodes
			};
			break;
		case "optional":
			node = {
				type: "optional",
				astId: id,
				element: first
			};
			break;
		case "repetition": node = {
			type: "repetition",
			astId: id,
			element: first,
			min: d.min,
			max: d.max
		};
	}
	return [node, ast];
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/parser.js
/**
* What the four railroad parsers share (D511, pitfall 6): one class per notation
* (`ir/parser.ts`, `ebnf/parser.ts`, `abnf/parser.ts`, `peg/parser.ts`) extends
* {@link RailroadParser}, which reads the part every v12 grammar has the same:
*
*     entry: HEADER (TITLE | ACC_TITLE | ACC_DESCR)* Rule*
*     Rule:  NAME <define> <definition> ';'
*
* (`railroad{,-ebnf,-abnf,-peg}.langium`), and each subclass reads its notation's definition
* into a {@link Draft} with v12's mappings. Recursive descent over the significant tokens of the
* gated lexers (#608), producing the {@link RailroadModel}, the AST, `rule` symbols, statement
* spans and diagnostics (DESIGN §4.2).
*
* It accepts and rejects what v12's parsers do. Unlike v12 it does not stop at the first error:
* it reports it and resumes at the next rule (R-PARSE-4): after the next `;`, or at a name
* followed by the notation's `=` (a rule whose `;` is missing). A rule that does not parse is
* left out of the model.
*/
/** `rule` symbols' kind (D517). */
const RULE_SYMBOL = "rule";
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
/** What ends an alternative: found where an element should start, the alternative is empty. */
const EMPTY_ENDS = [
	T.Pipe,
	T.Slash,
	T.Semi,
	T.RParen,
	T.RBracket,
	T.RBrace
];
/** What a token before a missing element needs, where it is not an alternative's start. */
const OPERAND = {
	[T.Minus]: "`-` needs an element after it",
	[T.Comma]: "`,` needs an element after it",
	[T.Repeat]: "a repeat needs an element after it",
	[T.ExactRepeat]: "a repeat needs an element after it",
	[T.Amp]: "`&` needs an element after it",
	[T.Bang]: "`!` needs an element after it"
};
/**
* Groups and calls the parser reads inside one another before it stops: a guard for the stack,
* apart from `maxDepth`, since a group that draws nothing (`((a))`) adds no level to the model.
* Node's default stack holds about 1,500 PEG groups (the deepest recursion of the four), so
* this leaves room for smaller stacks (workers, browsers).
*/
const NESTING_GUARD = 500;
/** Each header statement by token kind: its AST type and its keyword, also its probe mode. */
const TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
/**
* Kinds a probe's cursor follows rather than extends: punctuation and strings (right after
* `(` or `"a"` the parser expects what comes next, not more of the same token).
*/
const PROBE_FOLLOWS = kindSet(T.Equals, T.Semi, T.LParen, T.RParen, T.Comma, T.Define, T.Pipe, T.LBracket, T.RBracket, T.LBrace, T.RBrace, T.Question, T.Star, T.Plus, T.Minus, T.Slash, T.Arrow, T.Amp, T.Bang, T.Dot, T.String, T.Special);
/**
* The probe's mode at `o` (R-LANG-7). The lexers have no modes (Langium's have none), so the
* mode names what the offset is in: `title`, `accTitle` or `accDescr` past that keyword,
* `string` inside a string (closed or not), else `INITIAL` (code).
*/
const probeMode = /* @__PURE__ */ textProbeMode({
	texts: TEXTS,
	accDescr: T.AccDescr,
	string: T.String
});
/** The notation's lexer and tables, as the shared rule parser uses them. */
function grammar(notation) {
	return {
		lex: LEXERS[notation],
		trivia: RAILROAD_TRIVIA,
		probeFollows: PROBE_FOLLOWS,
		probeMode
	};
}
/**
* One parse of one notation. Each grammar rule is a method that returns what it read; a rule
* that fails records a diagnostic and throws {@link STOP}, and the rule loop recovers.
*/
var RailroadParser = class extends RuleParser {
	notation;
	options;
	children = [];
	rules = [];
	/** Rules per name so far, for the ids' `@n` and duplicate warnings, and the first's range. */
	named = /* @__PURE__ */ new Map();
	maxDepth;
	/** Groups and calls open around the current token, for {@link NESTING_GUARD}. */
	nest = 0;
	/** Whether the rule being read has its name and `=` read. */
	defined = false;
	/** Whether the next recovery skips the rest of a failed rule whose symbols are kept. */
	skipNames = false;
	/** The last value of each (Langium's assignments: the last one wins, an empty one too). */
	texts = {
		title: "",
		accTitle: "",
		accDescr: ""
	};
	/** The notation's header keyword (`railroad-beta`, …). */
	headerWord;
	constructor(src, notation, options, 
	/**
	* The text's preprocess result when the caller computed it for detection: used in place of
	* computing it again, and its diagnostics reported as if the parser had.
	*/
	computed) {
		super(src, options.preprocessed ?? computed ?? preprocess(src), !options.preprocessed, grammar(notation), options.probe);
		this.notation = notation;
		this.options = options;
		this.headerWord = RAILROAD_HEADERS.find(([n]) => n === notation)?.[1] ?? "railroad";
		this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
	}
	parse() {
		this.statement(() => this.header());
		this.headerStatements();
		this.ruleList();
		return this.finish({
			notation: this.notation,
			rules: Object.freeze(this.rules)
		}, this.texts, this.children, this.options);
	}
	span(from, to) {
		return {
			start: this.range(from).start,
			end: this.range(to).end
		};
	}
	/**
	* Token `j`'s text as a terminal, nonterminal or rule name draws it, which is as written (D710,
	* amending D563): each `#name;` code is its character, as v12 drew it, and an `&name;` the
	* author typed stays as written. `convert` is a string's value conversion.
	*/
	written(j = this.i, convert) {
		const { start, end } = this.range(j);
		return displayText(this.src, start, end, this.view, convert);
	}
	/** Whether token `j` is a name followed by the notation's `=`: the start of a rule. */
	startsRule(j = this.i) {
		return this.kind(j) === T.Id && this.defines.includes(this.kind(j + 1));
	}
	/**
	* `d`, unless its tree is deeper than `maxDepth` levels: then the limit's error, and stop the
	* rule (so each rule that is too deep has its own error).
	*/
	deep(d) {
		if (d.height <= this.maxDepth) return d;
		this.st.diagnostics.error(LIMIT_CODES.maxDepth, `Expressions are nested ${d.height} deep here, over the limit of ${this.maxDepth}. The limit is set by the page or app that renders the diagram.`, d.range);
		throw STOP;
	}
	/**
	* Read a nested expression with `read` (a group's or a call's contents). Only the levels the
	* model draws count towards `maxDepth` ({@link deep}); the groups open are counted against a
	* stack guard (the larger of `maxDepth` and {@link NESTING_GUARD}) before reading, so deep
	* nesting never exhausts the stack.
	*/
	nested(at, read) {
		this.nest++;
		try {
			const guard = Math.max(this.maxDepth, NESTING_GUARD);
			if (this.nest > guard) {
				this.st.diagnostics.error(LIMIT_CODES.maxDepth, `Groups are nested more than ${guard} deep here, more than the parser reads.`, at);
				throw STOP;
			}
			return read();
		} finally {
			this.nest--;
		}
	}
	/**
	* Where an element should start: the current token, unless it starts the next rule, which
	* cut this one short. Then report the missing element where it goes, after the last token.
	*/
	startElement(want) {
		this.tested(want);
		if (this.startsRule() || this.kind() === Kind.EOF) this.fail(want, void 0, this.gap());
	}
	/** Zero-width, right after the last token read. */
	gap() {
		const at = this.range(this.i - 1).end;
		return {
			start: at,
			end: at
		};
	}
	/** A nonterminal's name: a reference to the rule of that name (D517). */
	reference(name, range) {
		this.st.symbol(name, RULE_SYMBOL, range, "ref");
	}
	/**
	* Report what was found where one of `want` was expected, then stop the rule. `where` is the
	* current token, or the gap after the last one where the rule was cut short.
	*/
	fail(want, hint, where = this.range()) {
		if (this.kind() === Kind.Error) this.badCharacters(this.range());
		const d = this.st.diagnostics.unexpected("UNEXPECTED", where, this.expected.names(want), this.found());
		const why = hint ?? this.explain(want);
		if (why) d.message = `${d.message.slice(0, -1)}; ${why}.`;
		throw STOP;
	}
	/**
	* Why the current token cannot go where the parser is, when there is more to say than what
	* it expected: a rule that starts without its `;` before it, a header statement among the
	* rules, a name that starts with `title`. Subclasses add their notation's own.
	*/
	explain(want) {
		const k = this.kind();
		if (want.includes(T.Semi) && this.startsRule()) return "every rule ends with `;`";
		if (k === T.Title && this.kind(this.i + 1) === T.Id && this.range(this.i + 1).start === this.range().end) return `a name that starts with \`title\` reads as a \`title\` line, so \`${this.raw()}${this.raw(this.i + 1)}\` cannot be a name; rename it`;
		if (want.includes(T.String) && want.includes(T.Id)) {
			const before = this.kind(this.i - 1);
			const operand = OPERAND[before];
			if (operand) return operand;
			if (this.defines.includes(before)) return `a rule needs a definition after \`${this.raw(this.i - 1)}\``;
			if (EMPTY_ENDS.includes(k) || this.startsRule()) return "an alternative cannot be empty";
		}
		if (TEXT.includes(k)) return `\`${TEXTS[k]?.word ?? "title"}\` goes on its own line after \`${this.headerWord}\`, before the rules`;
		if (k === T.Header) return `a diagram has one \`${this.headerWord}\`, at its start`;
	}
	/**
	* Text no token rule matched: an unclosed string or comment, an `accDescr {` with no `}`, or
	* stray characters.
	*/
	badCharacters(where) {
		const { st } = this;
		const text = this.raw();
		const q = text[0];
		if (q === "\"" || q === "'" && this.notation !== "railroadAbnf") {
			st.diagnostics.error("UNCLOSED_STRING", `Unclosed string: the \`${q}\` has no closing \`${q}\`. Add \`${q}\` after the text.`, where, { expected: [`\`${q}\``] });
			throw STOP;
		}
		if (this.src.slice(where.start, where.start + 2) === "/*") {
			st.diagnostics.error("UNCLOSED_COMMENT", "Unclosed comment: the `/*` has no closing `*/`.", where, { expected: ["`*/`"] });
			throw STOP;
		}
		const shown = text.length > 24 ? `${text.slice(0, 24)}…` : text;
		st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${this.characterHint(text)}.`, where);
		throw STOP;
	}
	/** What to add after "Unexpected character `…`": `; ` and a hint, or nothing. */
	characterHint(_text) {
		return "";
	}
	/**
	* Skip to where the next rule can start (R-PARSE-4): past the next `;`, or at a name followed
	* by `=` (the rule before it lacks its `;`), or the end.
	*/
	recover() {
		this.probe?.freeze();
		const names = this.skipNames;
		this.skipNames = false;
		for (;;) {
			const k = this.kind();
			if (k === Kind.EOF || this.startsRule()) return;
			if (names) this.skippedName();
			this.i++;
			if (k === T.Semi) return;
		}
	}
	/**
	* A name in the skipped rest of a failed rule ({@link RailroadParseOptions.keepFailedRules}):
	* a name (EBNF, ABNF, PEG) or the string of `nonterminal("…")` (IR) is a reference; an IR name
	* anywhere else is recorded over the character before it too, so the service cannot rename it.
	*/
	skippedName() {
		const k = this.kind();
		const r = this.range();
		if (this.notation !== "railroad") {
			if (k === T.Id) this.reference(this.written(), r);
		} else if (k === T.String) {
			if (this.kind(this.i - 1) === T.LParen && this.kind(this.i - 2) === T.KwNonterminal) this.reference(this.written(this.i, (s) => stringValue("railroad", s)), {
				start: r.start + 1,
				end: Math.max(r.start + 1, r.end - 1)
			});
		} else if (k === T.Id) this.reference(this.written(), {
			start: Math.max(0, r.start - 1),
			end: r.end
		});
	}
	/** The header keyword. One that is misspelt or in the wrong case is reported and skipped. */
	header() {
		this.tested([T.Header]);
		const k = this.kind();
		if (k === T.Header) {
			const range = this.range(this.i++);
			this.st.statement("header", range);
			this.children.push({
				id: "railroad",
				type: "Header",
				range
			});
			return;
		}
		const word = this.headerWord;
		const text = this.raw();
		const found = this.found();
		const where = this.range();
		const lower = text.toLowerCase();
		if (k === Kind.EOF || !this.startsRule() && lower.startsWith(word)) {
			if (k !== Kind.EOF) this.i++;
			let why = `put a blank or a line break after \`${word}\``;
			if (this.isWrongCaseHeader(text, lower, word)) why = `mermaid@12 detects the diagram whatever the case, then its parser reads the keyword in lower case only: write \`${word}\``;
			else if (k === Kind.EOF) why = `a diagram starts with \`${word}\``;
			this.st.diagnostics.error("UNEXPECTED", `Expected \`${word}\`, got ${found}; ${why}.`, where, { expected: [`\`${word}\``] });
			return;
		}
		if (!this.startsRule() && !TEXT.includes(k)) this.i++;
		this.st.diagnostics.error("UNEXPECTED", `Expected \`${word}\`, got ${found}; a diagram starts with \`${word}\`.`, where, { expected: [`\`${word}\``] });
	}
	/** Whether `text` is the header keyword (or its `-beta` alias) written in another case. */
	isWrongCaseHeader(text, lower, word) {
		const beta = `${word}-beta`;
		return text !== word && text !== beta && (lower === word || lower === beta);
	}
	/** `(TITLE | ACC_TITLE | ACC_DESCR)*` after the header. */
	headerStatements() {
		for (;;) {
			this.tested(TEXT);
			const k = this.kind();
			if (!TEXT.includes(k)) return;
			this.text(k);
		}
	}
	/** `(TITLE | ACC_TITLE | ACC_DESCR)`: one header statement. */
	text(k) {
		const j = this.i++;
		const image = this.raw(j);
		const type = TEXTS[k]?.type ?? "Title";
		const range = this.range(j);
		let text;
		if (type === "Title") text = this.texts.title = titleValue(this.notation, image);
		else if (type === "AccTitle") text = this.texts.accTitle = accTitleValue(image);
		else text = this.texts.accDescr = accDescrValue(image);
		const word = TEXTS[k]?.word ?? "title";
		const node = {
			id: this.id(word),
			type,
			range,
			text
		};
		this.children.push(node);
		this.st.statement(word, range);
	}
	/** `Rule*` and the end of the text. */
	ruleList() {
		for (;;) {
			this.tested([T.Id, Kind.EOF]);
			const k = this.kind();
			if (k === Kind.EOF) return;
			const before = this.i;
			this.statement(() => {
				if (k !== T.Id) this.fail([-1, Kind.EOF]);
				this.rule();
			});
			if (this.i === before && this.kind() !== Kind.EOF) this.i++;
		}
	}
	/**
	* `NAME <define> <definition> ';'`. A rule that fails leaves no trace but its diagnostic: no
	* model rule, no AST node and no symbols (its name and references are dropped), unless
	* `keepFailedRules` keeps its symbols for the language service.
	*/
	rule() {
		const symbols = this.st.symbols.length;
		this.defined = false;
		try {
			this.ruleBody();
		} catch (error) {
			if (this.options.keepFailedRules && this.ruleDefined()) this.skipNames = true;
			else this.st.symbols.length = symbols;
			throw error;
		}
	}
	/** Whether the rule being read had its name and `=` read (set as `ruleBody` reads it). */
	ruleDefined() {
		return this.defined;
	}
	ruleBody() {
		const n = this.i++;
		const name = this.written(n);
		const nameRange = this.range(n);
		this.st.symbol(name, RULE_SYMBOL, nameRange, "def");
		this.tested(this.defines);
		if (!this.defines.includes(this.kind())) this.fail(this.defines);
		this.i++;
		this.defined = true;
		const draft = this.definition();
		this.tested([T.Semi]);
		if (this.kind() !== T.Semi && (this.startsRule() || this.kind() === Kind.EOF)) this.fail([T.Semi], void 0, this.gap());
		const semi = this.expect(T.Semi);
		const range = this.span(n, semi);
		this.st.statement("rule", range);
		const seen = this.named.get(name);
		const count = (seen?.count ?? 0) + 1;
		this.named.set(name, {
			count,
			range: seen?.range ?? nameRange
		});
		if (seen) this.st.diagnostics.warning("RAILROAD_DUPLICATE_RULE", `The rule \`${name}\` is already defined: both definitions are drawn.`, nameRange, { related: [{
			message: "First defined here.",
			range: seen.range
		}] });
		const astId = count === 1 ? `rule:${name}` : `rule:${name}@${count}`;
		const [definition, expression] = build(draft, `${astId}/0`);
		this.rules.push(Object.freeze({
			name,
			astId,
			definition,
			range
		}));
		this.children.push({
			id: astId,
			type: "Rule",
			range,
			name,
			nameRange,
			children: [expression]
		});
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/notation.js
const GROUP_CLOSER = {
	[T.LParen]: T.RParen,
	[T.LBracket]: T.RBracket,
	[T.LBrace]: T.RBrace
};
var NotationParser = class extends RailroadParser {
	/**
	* Read a primary expression: `String` terminal, `Id` nonterminal, an optional notation-specific
	* atom (`extra`), or a grouped sub-expression (`(...)`, `[...]`, `{...}`) allowed by `want`.
	*/
	primaryAtom(want, readGroup, extra) {
		this.startElement(want);
		const k = this.kind();
		const j = this.i;
		const range = this.range();
		if (k === T.String) {
			this.i++;
			return leaf("terminal", this.written(j, (s) => stringValue(this.notation, s)), range);
		}
		if (k === T.Id) {
			this.i++;
			const name = this.written(j);
			this.reference(name, range);
			return leaf("nonterminal", name, range);
		}
		const other = extra?.(k, j, range);
		if (other) return other;
		const closer = GROUP_CLOSER[k];
		if (closer === void 0 || !want.includes(k)) this.fail(want);
		this.i++;
		const inner = this.nested(range, readGroup);
		const close = this.expect(closer);
		if (k === T.LParen) return inner;
		const whole = this.span(j, close);
		return this.deep(k === T.LBracket ? optional(inner, whole) : repetition(inner, 0, 1e400, whole));
	}
	/** Wrap `inner` in `?` (`Question`) or `+`/`*` (`Plus`/`Star`). */
	quantified(inner, opKind, range) {
		if (opKind === T.Question) return this.deep(optional(inner, range));
		return this.deep(repetition(inner, opKind === T.Plus ? 1 : 0, 1e400, range));
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/abnf/parser.js
/**
* The ABNF parser (`railroad-abnf-beta`): v12's `railroad-abnf.langium` rules and
* `abnfParser.ts` mapping, over the ABNF lexer's tokens. The shared part (header,
* `title`/`acc*`, rules, recovery) is `../parser.ts`; `grammar/railroad-abnf.ebnf` is the
* normative form:
*
*     Alternation:   Concatenation ('/' Concatenation)*    one alternative is itself
*     Concatenation: Element+                              one element is itself
*     Element:       (REPEAT | EXACT_REPEAT)? Primary
*     Primary:       STRING | NUMVAL | NAME | '(' Alternation ')' | '[' Alternation ']'
*
* A repeat `n*m` is a repetition n…m (an empty `n` is 0, an empty `m` unbounded), `n` alone
* n…n, and 0…1 an optional. Strings keep their text as written (no escapes), and `%x41`
* values are terminals of their text. `;` ends a rule only at the end of its line: with more
* text after it, it starts a comment (D513).
*/
const REPEATS = [T.Repeat, T.ExactRepeat];
const PRIMARY$2 = [
	T.String,
	T.NumVal,
	T.Id,
	T.LParen,
	T.LBracket
];
const ELEMENT = [...REPEATS, ...PRIMARY$2];
const AFTER_ELEMENT = [...ELEMENT, T.Slash];
const EXPECTED$3 = new ExpectedTable([
	["`railroad-abnf` (or `railroad-abnf-beta`)", [T.Header]],
	["a rule such as `name = \"a\" ;`", [-1]],
	["`=`", [T.Equals]],
	["a string in quotes, such as `\"a\"`, a value such as `%x41`, or a rule name", [
		T.String,
		T.NumVal,
		T.Id
	]],
	["a repeat such as `1*` or `2*4`", REPEATS],
	["a group in `( )` or `[ ]`", [T.LParen, T.LBracket]],
	["`/` and another alternative", [T.Slash]],
	["`)`", [T.RParen]],
	["`]`", [T.RBracket]],
	["`;` at the end of the rule", [T.Semi]],
	["the end of the text", [Kind.EOF]]
]);
var AbnfParser = class extends NotationParser {
	defines = [T.Equals];
	expected = EXPECTED$3;
	constructor(src, options, computed) {
		super(src, "railroadAbnf", options, computed);
	}
	definition() {
		return this.alternation();
	}
	/** `Concatenation ('/' Concatenation)*` */
	alternation() {
		const items = [this.concatenation()];
		while (this.kind() === T.Slash) {
			this.i++;
			items.push(this.concatenation());
		}
		return this.deep(choice(items));
	}
	/** `Element+`: the elements run on while the next token can start one. */
	concatenation() {
		const items = [this.element()];
		for (;;) {
			this.tested(AFTER_ELEMENT);
			if (!ELEMENT.includes(this.kind()) || this.startsRule()) break;
			items.push(this.element());
		}
		return this.deep(sequence(items));
	}
	/** `(REPEAT | EXACT_REPEAT)? Primary` */
	element() {
		this.startElement(ELEMENT);
		if (!REPEATS.includes(this.kind())) return this.primary();
		const r = this.i++;
		const inner = this.primary();
		const { min, max } = repeatBounds(this.raw(r));
		const range = this.span(r, this.i - 1);
		if (min === 0 && max === 1) return this.deep(optional(inner, range));
		return this.deep(repetition(inner, min, max, range));
	}
	/** `STRING | NUMVAL | NAME | '(' Alternation ')' | '[' Alternation ']'` */
	primary() {
		return this.primaryAtom(PRIMARY$2, () => this.alternation(), (k, j, range) => {
			if (k !== T.NumVal) return void 0;
			this.i++;
			return leaf("terminal", this.written(j), range);
		});
	}
	explain(want) {
		if (want.includes(T.Semi) && this.commentBefore()) return "in ABNF a `;` followed by more text on its line starts a comment, so end each rule with `;` at the end of its line";
		return super.explain(want);
	}
	/** Whether a `;` comment is the last token before the current one. */
	commentBefore() {
		const at = this.range().start;
		const { full } = this;
		let lo = 0;
		let hi = full.length;
		while (lo < hi) {
			const mid = lo + hi >>> 1;
			if ((full.start[mid] ?? 0) < at) lo = mid + 1;
			else hi = mid;
		}
		return lo > 0 && full.kind[lo - 1] === T.SemiComment;
	}
	characterHint(text) {
		if (text.startsWith("_")) return "; an ABNF rule name has letters, digits and `-` only";
		if (text.startsWith("'")) return "; ABNF strings are written in double quotes";
		if (text.startsWith("<")) return "; ABNF prose values (`<…>`) are not supported";
		return "";
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/ebnf/parser.js
/**
* The EBNF parser (`railroad-ebnf-beta`): v12's `railroad-ebnf.langium` rules and
* `ebnfParser.ts` mapping, over the EBNF lexer's tokens. The shared part (header,
* `title`/`acc*`, rules, recovery) is `../parser.ts`; `grammar/railroad-ebnf.ebnf` is the
* normative form:
*
*     Choice:   Sequence ('|' Sequence)*            a one-alternative choice is its alternative
*     Sequence: Term (','? Term)*                   a one-element sequence is its element
*     Term:     Primary Postfix*                    postfixes apply left to right, and stack
*     Postfix:  '?' | '*' | '+' | '-' Primary       optional, 0…∞, 1…∞, and the exception
*     Primary:  STRING | ID | SPECIAL | '(' Choice ')' | '[' Choice ']' | '\{' Choice '\}'
*
* A group is its contents, `[ ]` an optional, `{ }` a repetition 0…∞, `? … ?` a special
* (trimmed). The exception `A - B` is v12's `sequence[A, terminal('-'), B]`.
*/
const OPENERS = [
	T.LParen,
	T.LBracket,
	T.LBrace
];
const PRIMARY$1 = [
	T.String,
	T.Id,
	T.Special,
	...OPENERS
];
const POSTFIX = [
	T.Question,
	T.Star,
	T.Plus,
	T.Minus
];
const AFTER_TERM = [
	...POSTFIX,
	T.Comma,
	...PRIMARY$1,
	T.Pipe
];
const EXPECTED$2 = new ExpectedTable([
	["`railroad-ebnf` (or `railroad-ebnf-beta`)", [T.Header]],
	["a rule such as `name = \"a\" ;`", [-1]],
	["`=` or `::=`", [T.Equals, T.Define]],
	["a string in quotes, such as `\"a\"`, or a rule name", [T.String, T.Id]],
	["a special sequence such as `? any character ?`", [T.Special]],
	["a group in `( )`, `[ ]` or `{ }`", OPENERS],
	["`?`, `*`, `+` or `-` after an element", POSTFIX],
	["`,` and another element", [T.Comma]],
	["`|` and another alternative", [T.Pipe]],
	["`)`", [T.RParen]],
	["`]`", [T.RBracket]],
	["`}`", [T.RBrace]],
	["`;` at the end of the rule", [T.Semi]],
	["the end of the text", [Kind.EOF]]
]);
var EbnfParser = class extends NotationParser {
	defines = [T.Equals, T.Define];
	expected = EXPECTED$2;
	constructor(src, options, computed) {
		super(src, "railroadEbnf", options, computed);
	}
	definition() {
		return this.choice();
	}
	/** `Sequence ('|' Sequence)*` */
	choice() {
		const items = [this.sequence()];
		while (this.kind() === T.Pipe) {
			this.i++;
			items.push(this.sequence());
		}
		return this.deep(choice(items));
	}
	/** `Term (','? Term)*`: the terms run on while the next token can start one. */
	sequence() {
		const items = [this.term()];
		for (;;) {
			this.tested(AFTER_TERM);
			const k = this.kind();
			if (k === T.Comma) {
				this.i++;
				items.push(this.term());
			} else if (PRIMARY$1.includes(k) && !this.startsRule()) items.push(this.term());
			else break;
		}
		return this.deep(sequence(items));
	}
	/** `Primary Postfix*`, each postfix wrapping what is before it. */
	term() {
		const start = this.range().start;
		let d = this.primary();
		for (;;) {
			this.tested(POSTFIX);
			const k = this.kind();
			if (!POSTFIX.includes(k)) return d;
			const op = this.range(this.i++);
			if (k === T.Minus) {
				const except = this.primary();
				const range = {
					start,
					end: this.range(this.i - 1).end
				};
				d = this.deep(sequence([
					d,
					leaf("terminal", "-", op),
					except
				], range));
			} else d = this.quantified(d, k, {
				start,
				end: op.end
			});
		}
	}
	/** `STRING | ID | SPECIAL | '(' Choice ')' | '[' Choice ']' | '\{' Choice '\}'` */
	primary() {
		return this.primaryAtom(PRIMARY$1, () => this.choice(), (k, j, range) => {
			if (k !== T.Special) return void 0;
			this.i++;
			return leaf("special", specialValue(this.raw(j)), range);
		});
	}
	characterHint(text) {
		if (text.startsWith("#")) return "; EBNF has no `#` comments: write `(* … *)`";
		return "";
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/ir/parser.js
/**
* The IR parser (`railroad-beta`): v12's `railroad.langium` rules and `railroadParser.ts`
* mapping, over the IR lexer's tokens. The shared part (header, `title`/`acc*`, rules,
* recovery) is `../parser.ts`; `grammar/railroad.ebnf` is the normative form:
*
*     Expression: KEYWORD '(' …
*       sequence(e, …)  choice(e, …)       a one-element sequence or choice is its element
*       optional(e)     oneOrMore(e)  zeroOrMore(e)      repetition 1…∞ and 0…∞
*       terminal("…")   nonterminal("…")   special("…")  the string decoded (`\n \r \t`)
*
* The keywords cannot name a rule (`choice = …` is an error, D513); a name that only starts
* with one can (`sequenceX`).
*/
const LISTS = [T.KwSequence, T.KwChoice];
const WRAPS = [
	T.KwOptional,
	T.KwOneOrMore,
	T.KwZeroOrMore
];
const LEAVES = [
	T.KwTerminal,
	T.KwNonterminal,
	T.KwSpecial
];
const EXPRESSION = [
	...LISTS,
	...WRAPS,
	...LEAVES
];
const AFTER_ITEM = [T.Comma, T.RParen];
const LEAF_KIND = {
	[T.KwTerminal]: "terminal",
	[T.KwNonterminal]: "nonterminal",
	[T.KwSpecial]: "special"
};
const KEYWORD = {
	[T.KwSequence]: "sequence",
	[T.KwChoice]: "choice",
	[T.KwOptional]: "optional",
	[T.KwOneOrMore]: "oneOrMore",
	[T.KwZeroOrMore]: "zeroOrMore",
	[T.KwTerminal]: "terminal",
	[T.KwNonterminal]: "nonterminal",
	[T.KwSpecial]: "special"
};
const EXPECTED$1 = new ExpectedTable([
	["`railroad` (or `railroad-beta`)", [T.Header]],
	["a rule such as `name = terminal(\"a\") ;`", [-1]],
	["`=`", [T.Equals]],
	["an expression such as `terminal(\"a\")`, `nonterminal(\"b\")` or `sequence(…)`", EXPRESSION],
	["a string in quotes, such as `\"a\"`", [T.String]],
	["`(`", [T.LParen]],
	["`,` and another expression", [T.Comma]],
	["`)`", [T.RParen]],
	["`;` at the end of the rule", [T.Semi]],
	["the end of the text", [Kind.EOF]]
]);
var IrParser = class extends RailroadParser {
	defines = [T.Equals];
	expected = EXPECTED$1;
	constructor(src, options, computed) {
		super(src, "railroad", options, computed);
	}
	definition() {
		return this.expression();
	}
	/** `RailroadExpression`: one keyword call. */
	expression() {
		this.startElement(EXPRESSION);
		const k = this.kind();
		if (!EXPRESSION.includes(k)) this.fail(EXPRESSION);
		const kw = this.i++;
		this.expect(T.LParen);
		const at = this.range(kw);
		if (LEAVES.includes(k)) {
			const s = this.expect(T.String);
			const close = this.expect(T.RParen);
			const type = LEAF_KIND[k] ?? "terminal";
			const value = (c) => stringValue("railroad", c);
			const text = type === "special" ? value(this.raw(s)) : this.written(s, value);
			if (type === "nonterminal") this.reference(text, inside(this.range(s)));
			return leaf(type, text, this.span(kw, close));
		}
		if (WRAPS.includes(k)) {
			const inner = this.nested(at, () => this.expression());
			const close = this.expect(T.RParen);
			const range = this.span(kw, close);
			if (k === T.KwOptional) return this.deep(optional(inner, range));
			return this.deep(repetition(inner, k === T.KwOneOrMore ? 1 : 0, 1e400, range));
		}
		const items = this.nested(at, () => this.list());
		const close = this.expect(T.RParen);
		const range = this.span(kw, close);
		return this.deep(k === T.KwSequence ? sequence(items, range) : choice(items, range));
	}
	/** `e (',' e)*`: the arguments of `sequence(…)` or `choice(…)`. */
	list() {
		const items = [this.expression()];
		for (;;) {
			this.tested(AFTER_ITEM);
			if (this.kind() !== T.Comma) return items;
			this.i++;
			items.push(this.expression());
		}
	}
	explain(want) {
		const k = this.kind();
		const word = KEYWORD[k];
		if (word && want.includes(-1)) return `\`${word}\` is a keyword in this notation and cannot name a rule; rename the rule`;
		if (k === T.Id && want.some((w) => EXPRESSION.includes(w))) return `a rule is referred to as \`nonterminal("${this.raw()}")\`, and text as \`terminal("…")\``;
		if (k === T.String && want.some((w) => EXPRESSION.includes(w))) return "write text as `terminal(\"…\")`";
		if (k === T.RParen && want.some((w) => EXPRESSION.includes(w))) {
			if (this.kind(this.i - 1) === T.Comma) return "a `,` needs an expression after it";
			return "a call needs an expression between its parentheses";
		}
		return super.explain(want);
	}
};
/** The text between a string's quotes. */
function inside(r) {
	return {
		start: r.start + 1,
		end: Math.max(r.start + 1, r.end - 1)
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/peg/parser.js
/**
* The PEG parser (`railroad-peg-beta`): v12's `railroad-peg.langium` rules and `pegParser.ts`
* mapping, over the PEG lexer's tokens. The shared part (header, `title`/`acc*`, rules,
* recovery) is `../parser.ts`; `grammar/railroad-peg.ebnf` is the normative form:
*
*     OrderedChoice: Sequence ('/' Sequence)*        one alternative is itself
*     Sequence:      Prefix+                         one element is itself
*     Prefix:        ('&' | '!')? Suffix             a predicate is a special, `&X` / `!X`
*     Suffix:        Primary ('?' | '*' | '+')?      optional, 0…∞, 1…∞
*     Primary:       STRING | ID | '(' OrderedChoice ')' | '.'
*
* A predicate's special is labelled with its operand as v12's `nodeToLabel` wrote it: a
* terminal in double quotes, a nonterminal's name, a special's text, anything else `(...)`.
* `.` is the special `.`. At most one prefix and one suffix (`!!x` and `x?*` are errors).
*/
const PRIMARY = [
	T.String,
	T.Id,
	T.LParen,
	T.Dot
];
const PREDICATES = [T.Amp, T.Bang];
const PREFIX = [...PREDICATES, ...PRIMARY];
const AFTER_PREFIX = [...PREFIX, T.Slash];
const SUFFIX = [
	T.Question,
	T.Star,
	T.Plus
];
const EXPECTED = new ExpectedTable([
	["`railroad-peg` (or `railroad-peg-beta`)", [T.Header]],
	["a rule such as `Name <- \"a\" ;`", [-1]],
	["`<-`", [T.Arrow]],
	["a string in quotes, such as `\"a\"`, a rule name or `.`", [
		T.String,
		T.Id,
		T.Dot
	]],
	["a group in `( )`", [T.LParen]],
	["`&` or `!` before an element", PREDICATES],
	["`?`, `*` or `+` after an element", SUFFIX],
	["`/` and another alternative", [T.Slash]],
	["`)`", [T.RParen]],
	["`;` at the end of the rule", [T.Semi]],
	["the end of the text", [Kind.EOF]]
]);
/** v12's `nodeToLabel`: how a predicate's special names its operand. */
function label(d) {
	if (d.type === "terminal") return `"${d.text}"`;
	if (d.type === "nonterminal" || d.type === "special") return d.text;
	return "(...)";
}
var PegParser = class extends NotationParser {
	defines = [T.Arrow];
	expected = EXPECTED;
	constructor(src, options, computed) {
		super(src, "railroadPeg", options, computed);
	}
	definition() {
		return this.orderedChoice();
	}
	/** `Sequence ('/' Sequence)*` */
	orderedChoice() {
		const items = [this.sequence()];
		while (this.kind() === T.Slash) {
			this.i++;
			items.push(this.sequence());
		}
		return this.deep(choice(items));
	}
	/** `Prefix+`: the elements run on while the next token can start one. */
	sequence() {
		const items = [this.prefix()];
		for (;;) {
			this.tested(AFTER_PREFIX);
			if (!PREFIX.includes(this.kind()) || this.startsRule()) break;
			items.push(this.prefix());
		}
		return this.deep(sequence(items));
	}
	/** `('&' | '!')? Suffix`: a predicate drops its operand for a labelled special. */
	prefix() {
		this.startElement(PREFIX);
		const k = this.kind();
		if (!PREDICATES.includes(k)) return this.suffix();
		const op = this.range(this.i++);
		const inner = this.suffix();
		return literalSpecial((k === T.Amp ? "&" : "!") + label(inner), {
			start: op.start,
			end: this.range(this.i - 1).end
		});
	}
	/** `Primary ('?' | '*' | '+')?` */
	suffix() {
		const start = this.range().start;
		const inner = this.primary();
		this.tested(SUFFIX);
		const k = this.kind();
		if (!SUFFIX.includes(k)) return inner;
		return this.quantified(inner, k, {
			start,
			end: this.range(this.i++).end
		});
	}
	/** `STRING | ID | '(' OrderedChoice ')' | '.'` */
	primary() {
		return this.primaryAtom(PRIMARY, () => this.orderedChoice(), (k, _j, range) => {
			if (k !== T.Dot) return void 0;
			this.i++;
			return literalSpecial(".", range);
		});
	}
	explain(want) {
		const k = this.kind();
		if (want.includes(T.String) && PREDICATES.includes(k)) return "an element takes at most one `&` or `!`";
		if (want.includes(T.Semi) && SUFFIX.includes(k)) return "an element takes at most one `?`, `*` or `+`";
		if (k === T.Equals && want.includes(T.Arrow)) return "a PEG rule is written `Name <- … ;`";
		return super.explain(want);
	}
	characterHint(text) {
		if (text.startsWith("[")) return "; PEG character classes (`[a-z]`) are not supported";
		if (text.startsWith("=")) return "; a PEG rule is written `Name <- … ;`";
		return "";
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/parser/parse.js
/**
* `parseRailroad`: reads a railroad diagram in the notation its header names (D511), with that
* notation's parser class (pitfall 6). Never throws: problems are error diagnostics.
*/
const PARSERS = {
	railroad: IrParser,
	railroadEbnf: EbnfParser,
	railroadAbnf: AbnfParser,
	railroadPeg: PegParser
};
/**
* Parse a railroad diagram: in `options.notation`, else the notation the header names
* (`detectRailroad`, case-insensitive as v12's detectors), else IR.
*/
function parseRailroad(src, options = {}) {
	if (options.notation !== void 0) return new PARSERS[options.notation](src, options).parse();
	const pre = options.preprocessed ?? preprocess(src);
	const notation = detectRailroad(src, pre) ?? "railroad";
	return new PARSERS[notation](src, options, pre).parse();
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/render/paint.js
/** The colour keys of each boxed kind; the other kinds draw only track. */
const BOX_PAINT = {
	terminal: {
		fill: "terminalFill",
		stroke: "terminalStroke",
		text: "terminalTextColor"
	},
	nonterminal: {
		fill: "nonTerminalFill",
		stroke: "nonTerminalStroke",
		text: "nonTerminalTextColor"
	},
	special: {
		fill: "specialFill",
		stroke: "specialStroke",
		text: "nonTerminalTextColor"
	}
};
/** What every rule draws: its name, its markers and track. */
const RULE_KEYS = [
	"ruleNameColor",
	"markerFill",
	"lineColor"
];
/** The colour keys `layout` draws with. */
function keysOf(layout) {
	const keys = new Set(layout.rules.length > 0 ? RULE_KEYS : []);
	const stack = layout.rules.map((r) => r.definition);
	for (let e = stack.pop(); e; e = stack.pop()) {
		const box = BOX_PAINT[e.kind];
		if (box) for (const k of [
			box.fill,
			box.stroke,
			box.text
		]) keys.add(k);
		stack.push(...e.children);
	}
	return keys;
}
/**
* The paints a render draws with (D515, D516): the `railroad` config's colour where it sets a
* usable one (`layout.config.colours`), else the theme variable for that key. Only the keys the
* layout draws are read, so a diagram with no special declares no special colours under `auto`;
* all of them before the root is written, so its style declares their aliases.
*/
function paints(theme, layout) {
	const { colours } = layout.config;
	const read = /* @__PURE__ */ new Map();
	for (const key of keysOf(layout)) read.set(key, colours[key] ?? theme.color(RAILROAD_COLOUR_KEYS[key]));
	return { get(key) {
		const p = read.get(key);
		if (p === void 0) throw new Error(`railroad paint ${key} was not read`);
		return p;
	} };
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out railroad diagram. */
function renderRailroad(model, layout, ctx, w) {
	const parts = {
		paint: paints(ctx.theme, layout),
		w
	};
	openRoot(model, layout, ctx, w);
	for (const rule of layout.rules) drawRule(parts, rule);
	w.close();
}
/** One rule: v12's `renderRule` (`railroadRenderer.ts:534-604`). */
function drawRule(parts, rule) {
	const { paint, w } = parts;
	w.open("g", {
		class: "railroad-rule",
		"data-id": rule.ast,
		"data-ast": rule.ast,
		transform: translate(rule.origin.x, rule.origin.y)
	});
	const def = rule.definition;
	w.open("g", { transform: translate(def.x, def.y) });
	drawExpression(parts, def, false);
	w.close();
	w.open("g", { class: "railroad-rule-name-group" });
	drawText(w, rule.label, rule.ast, {
		class: "railroad-rule-name",
		"font-weight": "bold",
		fill: paint.get("ruleNameColor")
	});
	w.close();
	for (const [cls, m] of [["railroad-start", rule.start], ["railroad-end", rule.end]]) {
		w.open("g", { class: cls });
		w.leaf("circle", {
			cx: m.cx,
			cy: m.cy,
			r: m.r,
			fill: paint.get("markerFill")
		});
		w.close();
	}
	drawTrack(parts, rule.leadIn);
	drawTrack(parts, rule.leadOut);
	w.close();
}
/**
* One expression, `g.railroad-<kind>`: translated within its parent, except the definition's,
* whose wrapping `g` carries the offset (v12 `renderRule`). Its children and paths in v12's
* order: each child, then the paths that follow it (`pathsAfter`), then any left.
*/
function drawExpression(parts, e, translated = true) {
	const { paint, w } = parts;
	w.open("g", {
		class: `railroad-${e.kind}`,
		"data-id": e.ast,
		"data-ast": e.ast,
		transform: translated ? translate(e.x, e.y) : void 0
	});
	let next = 0;
	e.children.forEach((c, i) => {
		drawExpression(parts, c);
		for (const end = next + (e.pathsAfter[i] ?? 0); next < end; next++) drawTrack(parts, e.paths[next]);
	});
	for (; next < e.paths.length; next++) drawTrack(parts, e.paths[next]);
	const keys = BOX_PAINT[e.kind];
	if (e.box && e.text && keys) {
		const { box } = e;
		w.leaf("rect", {
			x: box.x,
			y: box.y,
			width: box.width,
			height: box.height,
			rx: box.cornerRadius > 0 ? box.cornerRadius : void 0,
			ry: box.cornerRadius > 0 ? box.cornerRadius : void 0,
			fill: paint.get(keys.fill),
			stroke: paint.get(keys.stroke),
			"stroke-dasharray": box.dash ? box.dash.map(num).join(",") : void 0
		});
		const literal = e.kind === "terminal" && keepsSpaces(e.text.text);
		drawText(w, e.text, e.ast, {
			fill: paint.get(keys.text),
			"xml:space": literal ? "preserve" : void 0
		});
	}
	w.close();
}
/**
* A text on its anchor: a box's centred both ways (v12's CSS), a rule name on its baseline. A
* special that draws formatting (D710) is drawn from its laid-out lines, centred on the anchor.
*/
function drawText(w, t, id, attrs) {
	if (t.label) {
		w.label(t.label, t.x, t.y, {
			...attrs,
			"data-id": id
		});
		return;
	}
	const centred = t.anchor === "middle";
	w.open("text", {
		...attrs,
		"data-id": id,
		x: t.x,
		y: t.y,
		"text-anchor": centred ? "middle" : void 0,
		"dominant-baseline": centred ? "middle" : void 0
	});
	w.text(t.text);
	w.close();
}
/** One `path.railroad-line`: `M`, then `L` and quarter-circle `A` segments. */
function drawTrack({ paint, w }, track) {
	const d = w.path().moveTo(track.start.x, track.start.y);
	for (const s of track.segments) if (s.kind === "line") d.lineTo(s.x, s.y);
	else d.arcTo(s.radius, s.radius, 0, false, s.sweep, s.x, s.y);
	w.leaf("path", {
		class: "railroad-line",
		d: d.done(),
		fill: "none",
		stroke: paint.get("lineColor")
	});
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133); v12's diagram title is not drawn (D218). */
function openRoot(model, layout, ctx, w) {
	const { theme } = ctx;
	const { font, useMaxWidth: maxWidth } = layout.config;
	const { x, y, width, height } = layout.bounds;
	const family = font.family ?? theme.font();
	const size = font.size ?? theme.length("fontSize");
	openSvgRoot(w, ctx, {
		name: "railroad railroad-diagram",
		roleDescription: model.notation,
		viewBox: [
			x,
			y,
			width,
			height
		],
		maxWidth,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": family,
			"font-size": size,
			"stroke-width": layout.config.lengths.strokeWidth
		}
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("railroadTerminalFill rtf color terminalFill railroadTerminalStroke rts color terminalStroke railroadTerminalTextColor rtt color terminalTextColor railroadNonTerminalFill rnf color nonTerminalFill railroadNonTerminalStroke rns color nonTerminalStroke railroadNonTerminalTextColor rnt color nonTerminalTextColor railroadLineColor rrl color lineColor railroadMarkerFill rrm color markerFill railroadSpecialFill rsf color specialFill railroadSpecialStroke rss color specialStroke railroadRuleNameColor rrn color ruleNameColor");
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/theme/table.js
/**
* v12's theme defaults (`styles.ts:125-187`, `buildThemeDefaults`): each railroad colour from a
* shared variable, `a ?? b` read as `a` wherever every v12 theme writes `a` (`titleColor`,
* `secondaryBorderColor`, …). A special's text is drawn in the nonterminal text colour, as v12's
* CSS did.
*
* The terminal fill is v12's `secondBkg ?? secondaryColor` over theme-default's variables,
* which v12 spread first, so a theme without `secondBkg` drew default's `#ffffde` (12.2.0: base,
* neo, redux, redux-color). Core has no `secondBkg`; v12's classic themes all set `clusterBkg`
* to their `secondBkg` (`theme-default.js:196` and the others), so the light rule reads
* `clusterBkg` as the theme wrote it, else `#ffffde` (base). The family entries below give the
* redux family default's literal and every family's dark themes `lighten(mainBkg, 16)`.
*/
const LIGHT = {
	railroadTerminalFill: "inline(clusterBkg, #ffffde)",
	railroadTerminalStroke: "secondaryBorderColor",
	railroadTerminalTextColor: "secondaryTextColor",
	railroadNonTerminalFill: "mainBkg",
	railroadNonTerminalStroke: "primaryBorderColor",
	railroadNonTerminalTextColor: "primaryTextColor",
	railroadLineColor: "lineColor",
	railroadMarkerFill: "lineColor",
	railroadSpecialFill: "tertiaryColor",
	railroadSpecialStroke: "tertiaryBorderColor",
	railroadRuleNameColor: "titleColor"
};
/**
* A family's dark themes: v12's dark, neo-dark, redux-dark and redux-dark-color compute
* `secondBkg` as `lighten(mainBkg, 16)`, so the terminal fill follows `mainBkg` there. Keyed by
* the `dark` trait, not the author's `darkMode`, as v12 keyed it by theme.
*/
const DARK = { rules: { railroadTerminalFill: "lightenHsl(mainBkg, 16%)" } };
// node_modules/.pnpm/@mermaid-js+diagram-railroad@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-railroad/dist/plugin.js
/**
* The railroad diagram plugin (DESIGN §12.1, spec #526): one plugin for v12's four types (D511),
* `railroad` (IR) with `railroadEbnf`, `railroadAbnf` and `railroadPeg` as its aliases, as
* flowchart's (`diagram-flowchart/src/plugin.ts`), all four reading the one `railroad` config
* section. `layoutKind: 'custom'` with its own `RailroadLayout`. `parse` reads the notation its
* header names; `layout` measures and places everything as v12 did; `render` writes the whole
* `<svg>` document. Text output is the lazily loaded `./ascii` entry (manifest key `ascii`,
* #617, D518), which lays out again in cells with options of its own. The registry loads
* it from the package's `mermaid` manifest (#615); `configDefaults` are the generated `railroad`
* section defaults (the lengths and `useMaxWidth`; D515: the colours and fonts have none, so the
* theme's are drawn).
*/
const railroad = {
	id: "railroad",
	aliases: [
		"railroadEbnf",
		"railroadAbnf",
		"railroadPeg"
	],
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: railroadConfigDefaults,
	theme: {
		section: "railroad",
		vars: THEME_VARIABLE_TABLE,
		rules: { light: LIGHT },
		families: {
			classic: { dark: DARK },
			redux: {
				rules: { railroadTerminalFill: "#ffffde" },
				dark: DARK
			},
			indigo: { fallback: "redux" },
			neo: { fallback: "redux" }
		}
	},
	detector: (text) => detectRailroad(text) !== void 0,
	parse: (text, ctx) => parseRailroad(text, {
		preprocessed: ctx.preprocessed,
		maxDepth: (ctx.limits ?? resolveLimits(ctx.config)).maxDepth
	}),
	layout: (model, ctx) => layoutRailroad(model, ctx),
	render: (model, layout, ctx, w) => renderRailroad(model, layout, ctx, w)
};
export { railroad };
