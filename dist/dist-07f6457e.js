import { n as layoutForUnits, t as cellLayout } from "./cell-layout-b898d53a.js";
import { a as indexPath, c as numberProblem, d as JSON_METRICS, i as prepareJson, l as readString, n as edgeId, o as keyPath, r as layoutJson, s as readPath, t as aliasEdgeId, u as jsonConfigDefaults } from "./layout-8d831821.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { n as firstPartyDetects } from "./detect-text-cb46c649.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { n as TokenWriter, t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet, r as TokenCursor, t as ProbeCursor } from "./cursor-394d3dd4.js";
import { c as ParseState } from "./source-view-4c83cce3.js";
import { t as STOP } from "./stop-7c8ac959.js";
import { r as parsePreamble } from "./preamble-b755c718.js";
import { n as codePointEnd } from "./chars-7c544850.js";
import { n as isDigit, r as isLetter, t as isBlank } from "./word-space-9a1d88ed.js";
import { c as scanWhile, o as lineEnd, s as newlineAt, t as Diagnostics } from "./diagnostics-03673152.js";
import { l as AstIds } from "./support-37177b07.js";
import { n as accTitleValue, t as accDescrValue } from "./common-values-dd46cd35.js";
import { t as foldView } from "./fold-8e6e790b.js";
import { a as isSeqItem, c as splitKey, l as stripComment, o as isSpaceOrBreak, r as YamlReader, s as leading, u as trimBlanks } from "./frontmatter-cbd7b7ed.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { s as openSvgRoot } from "./document-186fb429.js";
import { o as routePath } from "./route-d0ce65aa.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/json-fold.js
/**
* `@mermaid-js/core/parser-kit/json-fold`: path, string and YAML-statement helpers shared by
* the JSON/YAML diagram lexer and fold-statement rewriters (#1527, #1528). A subpath of its own,
* not in the parser-kit barrel, so it loads only with callers that import it.
*/
const DOLLAR = 36;
/** A character of a JSON/YAML diagram keyword or name: letters, digits, `-`, `_`. */
const isJsonWordChar = (c) => isLetter(c) || isDigit(c) || c === 45 || c === 95;
/** A character a fold path may hold outside a quoted key: `fruits[2].nutrients`, `$`. */
const isPathChar = (c) => isLetter(c) || isDigit(c) || c === 95 || c === DOLLAR || c === 46 || c === 91 || c === 93;
/** The end of the double-quoted string that opens at `i`: after its closing quote, or line end. */
function quotedStringEnd(src, i) {
	const stop = lineEnd(src, i);
	let j = i + 1;
	while (j < stop) {
		const c = src.charCodeAt(j);
		if (c === 34) return j + 1;
		j += c === 92 ? 2 : 1;
	}
	return stop;
}
/**
* Where the path at `i` ends when `@{` follows it right away, the start of a fold (#1527); `-1`
* when no fold starts at `i`. A quoted key may hold anything but a line break.
*/
function foldPathEnd(src, i) {
	let j = i;
	while (j < src.length) {
		const c = src.charCodeAt(j);
		if (c === 34) j = quotedStringEnd(src, j);
		else if (isPathChar(c)) j++;
		else break;
	}
	return j > i && src.charCodeAt(j) === 64 && src.charCodeAt(j + 1) === 123 ? j : -1;
}
/** Whether `word` is a JSON-style statement keyword that may appear before a YAML body. */
const isStatementWord = (word) => word === "direction" || word === "classDef" || word === "class" || word === "style";
/** Whether the remainder after a statement keyword begins an operand (not a YAML key/comment). */
function hasKeywordOperand(src, end) {
	if (end === src.length || newlineAt(src, end) > 0 || src.startsWith("%%", end)) return true;
	if (!isBlank(src.charCodeAt(end))) return false;
	const ch = src.charCodeAt(scanWhile(src, end, isBlank));
	return ch !== 58 && ch !== 35;
}
/** Whether `word` ending at `end` starts a JSON-style keyword statement before a YAML body. */
function isYamlKeywordStatement(src, word, end) {
	return isStatementWord(word) && hasKeywordOperand(src, end);
}
const T = {
	/** The `json` or `json-beta` header. */
	Header: 16,
	/** `{`. */
	LBrace: 17,
	/** `}`. */
	RBrace: 18,
	/** `[`. */
	LBracket: 19,
	/** `]`. */
	RBracket: 20,
	/** `:`, between a key and its value. */
	Colon: 21,
	/** `,`, between members or items. */
	Comma: 22,
	/** A `"…"` string, quotes included: a key or a value. */
	String: 23,
	/** A number, as written. */
	Number: 24,
	/** `true`. */
	True: 25,
	/** `false`. */
	False: 26,
	/** `null`. */
	Null: 27,
	/** `direction`, before `TB`, `BT`, `LR` or `RL` (#1524). */
	Direction: 28,
	/** `TB`, `BT`, `LR` or `RL`: the value of a `direction` statement. */
	DirectionValue: 29,
	/** `classDef`, before class names and styles (#1525). */
	ClassDef: 30,
	/** `class`, before paths and a class name. */
	Class: 31,
	/** `style`, before a path and styles. */
	Style: 32,
	/** The names a `classDef` defines, `hot` or `hot,cold`: one token. */
	ClassNames: 33,
	/** The paths a `class` statement names, `fruits[1],address.city`: one token. */
	Paths: 34,
	/** The path a `style` statement names. */
	Path: 35,
	/** The class a `class` statement applies. */
	ClassName: 36,
	/** The styles of a `classDef` or `style`: the rest of the line, `fill:#f96,stroke:#333`. */
	Styles: 37,
	/** The path before `@{` in a fold, `fruits[2].nutrients@{ view: collapsed }` (#1527). */
	FoldPath: 38,
	/** The `@{ … }` of a fold, to its `}` or the end of the line. */
	FoldData: 39,
	/** `accTitle: …`, to a `%%` comment or the end of the line: one token. */
	AccTitle: 40,
	/** `accDescr: …`, or `accDescr { … }` over several lines: one token. */
	AccDescr: 41
};
/** Trivia for the JSON parser: `%%` comments and directives outside the JSON value. */
const JSON_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space);
/**
* YAML diagram token kinds (`grammar/yaml.ebnf`, #1633): shares the header and pre-body
* statement kinds with {@link T}, plus the YAML body token kinds starting past {@link T}.
*/
const YamlKind = {
	/** The `yaml` or `yaml-beta` header. */
	Header: T.Header,
	LBrace: T.LBrace,
	RBrace: T.RBrace,
	LBracket: T.LBracket,
	RBracket: T.RBracket,
	Colon: T.Colon,
	Comma: T.Comma,
	String: T.String,
	Number: T.Number,
	True: T.True,
	False: T.False,
	Null: T.Null,
	Direction: T.Direction,
	DirectionValue: T.DirectionValue,
	ClassDef: T.ClassDef,
	Class: T.Class,
	Style: T.Style,
	ClassNames: T.ClassNames,
	Paths: T.Paths,
	Path: T.Path,
	ClassName: T.ClassName,
	Styles: T.Styles,
	FoldPath: T.FoldPath,
	FoldData: T.FoldData,
	AccTitle: T.AccTitle,
	AccDescr: T.AccDescr,
	/** `---` or `...` document marker at the start of a YAML body line. */
	DocMarker: 42,
	/** `# …` comment in the YAML body. */
	YamlComment: 43,
	/** `-` opening a block sequence item. */
	SeqDash: 44,
	/** Plain mapping key before `:`. */
	YamlKey: 45,
	/** `|` or `>` block scalar header, with optional chomping/indent indicators. */
	BlockHeader: 46,
	/** `&name` anchor on a YAML node. */
	Anchor: 47,
	/** `*name` alias referencing an anchored node. */
	Alias: 48,
	/** An unquoted plain scalar string in the YAML body. */
	PlainScalar: 49
};
/** Trivia for the YAML parser: `%%` comments/directives before body and `#` comments in body. */
const YAML_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, YamlKind.YamlComment);
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/lexer.js
/**
* JSON diagram lexer (spec #1519, D793): the token rules of `grammar/json.ebnf`, in its two
* modes. Outside the JSON value (`INITIAL`) a line break is a token, blanks are skipped, and a
* `%%` comment or a `%%{…}%%` directive is trivia. Inside `{…}` or `[…]` (`body`) all white
* space is skipped, as RFC 8259 reads it, and a `%%` is no token: JSON has no comments.
*
* It lexes the source as written. Nothing is rewritten before it, so a `%%` or a `#` inside a
* string stays the string's text. The lexer is loose where the parser is exact: a string runs
* to its closing quote or the end of its line, a number is a run of number characters and a
* name a run of letters. The parser checks each against RFC 8259 and reports the first
* problem at its line and column.
*/
const UPPER_E = 69;
/** The names a word can be, by its text. */
const WORDS = {
	json: T.Header,
	"json-beta": T.Header,
	true: T.True,
	false: T.False,
	null: T.Null,
	direction: T.Direction,
	TB: T.DirectionValue,
	TD: T.DirectionValue,
	BT: T.DirectionValue,
	LR: T.DirectionValue,
	RL: T.DirectionValue,
	classDef: T.ClassDef,
	class: T.Class,
	style: T.Style,
	accTitle: T.AccTitle,
	accDescr: T.AccDescr
};
/** The mode each statement keyword starts. */
const STATEMENT_MODE = {
	[T.ClassDef]: "classDef",
	[T.Class]: "class",
	[T.Style]: "style"
};
const STATEMENT_STEP = {
	classDef: {
		kind: T.ClassNames,
		next: "styles",
		scan: "word"
	},
	class: {
		kind: T.Paths,
		next: "className",
		scan: "path"
	},
	style: {
		kind: T.Path,
		next: "styles",
		scan: "path"
	},
	className: {
		kind: T.ClassName,
		scan: "word"
	}
};
function wordFits(kind, depth, statementOnly) {
	if (kind === void 0) return false;
	if (statementOnly && kind === T.Header) return false;
	return depth === 0 || VALUE_WORDS.has(kind);
}
function stylesEnd(src, i) {
	let end = commentOrLineEnd(src, i);
	while (end > i && isBlank(src.charCodeAt(end - 1))) end--;
	return end;
}
/** The first `c` in `src[i…stop)`, or `stop`. */
function indexBefore(src, c, i, stop) {
	let j = i;
	while (j < stop && src.charCodeAt(j) !== c) j++;
	return j;
}
/** Where a `%%` comment starts on the line of `i`, from `i`; or the end of the line. */
function commentOrLineEnd(src, i) {
	const stop = lineEnd(src, i);
	let j = indexBefore(src, 37, i, stop);
	while (j < stop && src.charCodeAt(j + 1) !== 37) j = indexBefore(src, 37, j + 1, stop);
	return j;
}
/**
* Where the `accTitle` or `accDescr` statement whose keyword ends at `i` ends: `: …` runs to a
* `%%` comment or the end of the line, `accDescr { … }` to its `}` (over line breaks), or the
* end of the text when it is not closed. -1 when neither form follows the keyword.
*/
function accessibilityEnd(src, i, kind) {
	const j = scanWhile(src, i, isBlank);
	const c = src.charCodeAt(j);
	if (c === 58) return commentOrLineEnd(src, j + 1);
	if (c !== 123 || kind !== T.AccDescr) return -1;
	const close = indexBefore(src, 125, j, src.length);
	return close < src.length ? close + 1 : close;
}
/** The kinds a word may be inside the JSON value: the rest are statement words, outside it. */
const VALUE_WORDS = /* @__PURE__ */ new Set([
	T.True,
	T.False,
	T.Null
]);
const PUNCTUATION = {
	"{": T.LBrace,
	"}": T.RBrace,
	"[": T.LBracket,
	"]": T.RBracket,
	":": T.Colon,
	",": T.Comma
};
/** White space as RFC 8259 defines it: nothing else separates the tokens of a JSON value. */
const isJsonSpace = (c) => c === 32 || c === 9 || c === 10 || c === 13;
/** A character of a number, valid or not: digits, a sign, the point and the exponent mark. */
const isNumberChar = (c) => isDigit(c) || c === 45 || c === 43 || c === 46 || c === UPPER_E || c === 101;
/** Whether `c` ends a name or a path: a blank or a line break. */
const isGap$1 = (c) => isBlank(c) || c === 10 || c === 13;
/** The end of the name at `i`: the next blank or line break. */
const wordEnd = (src, i) => scanWhile(src, i, (c) => !isGap$1(c));
/** The end of the path at `i`: the next blank or line break outside a quoted key. */
function pathEnd(src, i) {
	let j = i;
	while (j < src.length) {
		const c = src.charCodeAt(j);
		if (isGap$1(c)) break;
		j = c === 34 ? quotedStringEnd(src, j) : j + 1;
	}
	return j;
}
/** One lex. `kind` and `end` hold the token the last {@link JsonLexer.scan} read. */
var JsonLexer = class {
	src;
	statementOnly;
	/** The kind of the token read; undefined for skipped white space. */
	kind;
	end = 0;
	/** How many `{` and `[` are open: the mode is `body` while any is. */
	depth = 0;
	/** Inside a `classDef`, `class` or `style` line: what comes next. Ends at the line break. */
	statement;
	directiveEnd;
	constructor(src, directives, statementOnly = false) {
		this.src = src;
		this.statementOnly = statementOnly;
		this.directiveEnd = new Map(directives.map((d) => [d.start, d.end]));
	}
	/** Current probe mode for the outer scanner. */
	mode(fallback = this.depth > 0 ? "body" : "INITIAL") {
		return this.statement ?? fallback;
	}
	directiveAt(i) {
		return this.directiveEnd.get(i);
	}
	take(kind, end) {
		this.kind = kind;
		this.end = end;
	}
	/** Read the token at `i`. */
	scan(i) {
		const { src } = this;
		const c = src.charCodeAt(i);
		if (this.statement) return this.statementToken(i, c);
		const inside = this.depth > 0;
		const space = inside ? isJsonSpace : isBlank;
		if (space(c)) this.take(void 0, scanWhile(src, i, space));
		else if (inside || !(this.outside(i, c) || this.foldPath(i))) this.value(i, c);
	}
	/** A path before `@{` (#1527): the fold's data comes next. */
	foldPath(i) {
		const end = foldPathEnd(this.src, i);
		if (end < 0) return false;
		this.statement = "fold";
		this.take(T.FoldPath, end);
		return true;
	}
	/**
	* A token of a `classDef`, `class` or `style` line. Names and paths run to the next blank (a
	* blank inside a quoted key is the key's), the styles to the end of the line or a `%%`, which
	* starts a comment as after `direction`; the parser checks each.
	*/
	statementToken(i, c) {
		const { src } = this;
		const nl = newlineAt(src, i);
		if (nl > 0) {
			this.statement = void 0;
			return this.take(Kind.Newline, i + nl);
		}
		if (isBlank(c)) return this.take(void 0, scanWhile(src, i, isBlank));
		if (c === 37 && src.charCodeAt(i + 1) === 37) return this.take(Kind.Comment, lineEnd(src, i));
		if (this.statement === "direction") return this.directionToken(i);
		if (this.statement === "fold" || this.statement === "foldEnd") return this.foldToken(i);
		if (this.statement === "styles") return this.take(T.Styles, stylesEnd(src, i));
		const step = STATEMENT_STEP[this.statement ?? "className"];
		this.statement = step.next;
		this.take(step.kind, step.scan === "path" ? pathEnd(src, i) : wordEnd(src, i));
	}
	/** The value token of a `direction` statement (`TB`, `TD`, `BT`, `LR` or `RL`). */
	directionToken(i) {
		const end = wordEnd(this.src, i);
		const kind = WORDS[this.src.slice(i, end)];
		this.take(kind === T.DirectionValue ? T.DirectionValue : Kind.Error, end);
	}
	/**
	* A fold's `@{ … }` (#1527), to its `}` or, when it is not closed there, the end of the line;
	* after it nothing but a comment or the line break, so anything else is an `Error` token.
	*/
	foldToken(i) {
		const { src } = this;
		if (this.statement === "foldEnd") return this.take(Kind.Error, wordEnd(src, i));
		this.statement = "foldEnd";
		const stop = lineEnd(src, i);
		const close = indexBefore(src, 125, i, stop);
		this.take(T.FoldData, close < stop ? close + 1 : stop);
	}
	/** A token only the text outside the JSON value has: a line break, a comment, a directive. */
	outside(i, c) {
		const { src } = this;
		const nl = newlineAt(src, i);
		if (nl > 0) {
			this.take(Kind.Newline, i + nl);
			return true;
		}
		if (c !== 37 || src.charCodeAt(i + 1) !== 37) return false;
		const directive = this.directiveEnd.get(i);
		if (directive === void 0) this.take(Kind.Comment, lineEnd(src, i));
		else this.take(Kind.Directive, directive);
		return true;
	}
	/** A token of the JSON value, or of the header; one unknown character is an `Error` token. */
	value(i, c) {
		const { src } = this;
		const punctuation = PUNCTUATION[src.charAt(i)];
		if (c === 34) this.take(T.String, quotedStringEnd(src, i));
		else if (punctuation !== void 0) this.punctuation(punctuation, i);
		else if (isDigit(c) || c === 45) this.take(T.Number, scanWhile(src, i, isNumberChar));
		else if (isLetter(c)) this.word(i);
		else this.take(Kind.Error, codePointEnd(src, i));
	}
	punctuation(kind, i) {
		if (!this.statementOnly) {
			if (kind === T.LBrace || kind === T.LBracket) this.depth++;
			else if ((kind === T.RBrace || kind === T.RBracket) && this.depth > 0) this.depth--;
		}
		this.take(kind, i + 1);
	}
	word(i) {
		const end = scanWhile(this.src, i, isJsonWordChar);
		const kind = WORDS[this.src.slice(i, end)];
		if (!wordFits(kind, this.depth, this.statementOnly)) return this.take(Kind.Error, end);
		if (kind === T.AccTitle || kind === T.AccDescr) return this.accessibility(kind, end);
		this.take(kind, end);
		this.statement = this.statementOnly && kind === T.Direction ? "direction" : STATEMENT_MODE[kind];
	}
	/**
	* `accTitle: …`, `accDescr: …` or `accDescr { … }`, one token; the keyword alone, with
	* neither form after it, is an `Error` token.
	*/
	accessibility(kind, end) {
		const stop = accessibilityEnd(this.src, end, kind);
		this.take(stop < 0 ? Kind.Error : kind, stop < 0 ? end : stop);
	}
};
/** The mode a probe reports inside a token that is text: no keyword is offered there. */
const TEXT_MODES = {
	[T.String]: "string",
	[T.AccTitle]: "accessibility",
	[T.AccDescr]: "accessibility"
};
/**
* Lex `src[from…]`. `directives` are the preprocess layer's directive ranges: one that starts
* outside the JSON value is one trivia token. With a probe, the lexer reports its mode for each
* step: `INITIAL`, `body`, `string` inside a string, or `accessibility` inside an `accTitle`
* or `accDescr` statement.
*/
function lex(src, from, directives, probe) {
	const w = new TokenWriter();
	const lexer = new JsonLexer(src, directives);
	let i = from;
	while (i < src.length) {
		const outer = lexer.mode();
		lexer.scan(i);
		const { kind, end } = lexer;
		if (kind !== void 0) w.push(kind, i, end);
		probe?.lexed(i, end, TEXT_MODES[kind ?? -1] ?? outer);
		i = end;
	}
	probe?.lexed(i, i, lexer.mode());
	return w.finish(src);
}
/** Whether the non-blank text at `i` begins a JSON-style statement line before a YAML body. */
function isYamlStatementStart(src, i) {
	if (foldPathEnd(src, i) >= 0) return true;
	const end = scanWhile(src, i, isJsonWordChar);
	const word = src.slice(i, end);
	if (word === "accTitle" || word === "accDescr") {
		const ch = src.charCodeAt(scanWhile(src, end, isBlank));
		return ch === 58 || word === "accDescr" && ch === 123;
	}
	return isYamlKeywordStatement(src, word, end);
}
function skipLinePrefix(src, from, lexer, w, probe) {
	let i = from;
	let hasDirective = false;
	while (i < src.length) {
		if (isBlank(src.charCodeAt(i))) {
			const end = scanWhile(src, i, isBlank);
			probe?.lexed(i, end, "statements");
			i = end;
			continue;
		}
		const dir = src.startsWith("%%", i) ? lexer.directiveAt(i) : void 0;
		if (dir === void 0) break;
		w.push(Kind.Directive, i, dir);
		probe?.lexed(i, dir, "statements");
		i = dir;
		hasDirective = true;
	}
	return {
		pos: i,
		hasDirective
	};
}
function scanToLineEnd(src, from, lexer, w, probe) {
	let i = from;
	while (i < src.length) {
		const outer = lexer.mode("statements");
		lexer.scan(i);
		if (lexer.kind !== void 0) w.push(lexer.kind, i, lexer.end);
		probe?.lexed(i, lexer.end, TEXT_MODES[lexer.kind ?? -1] ?? outer);
		i = lexer.end;
		if (lexer.kind === Kind.Newline) break;
	}
	return i;
}
function scanYamlStatementLines(src, from, lexer, w, probe) {
	let lineStart = from;
	while (lineStart < src.length) {
		const { pos, hasDirective } = skipLinePrefix(src, lineStart, lexer, w, probe);
		if (pos >= src.length) return src.length;
		const nl = newlineAt(src, pos);
		if (nl > 0) {
			w.push(Kind.Newline, pos, pos + nl);
			probe?.lexed(pos, pos + nl, "statements");
			lineStart = pos + nl;
			continue;
		}
		if (!src.startsWith("%%", pos) && !isYamlStatementStart(src, pos)) return hasDirective ? pos : lineStart;
		lineStart = scanToLineEnd(src, pos, lexer, w, probe);
	}
	return src.length;
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/yaml-lexer.js
/**
* YAML diagram lexer (`grammar/yaml.ebnf`, #1633): lexes the header and pre-body statements via
* {@link JsonLexer} / {@link scanYamlStatementLines}, then lexes the YAML body (`yamlBody`,
* `yamlValue`, `yamlFlow`) using the exact same rules as `grammar/yaml.ebnf` so semantic tokens
* and the generated TextMate, Monarch and Lezer highlighters agree.
*/
const RE_NUM = "(?:[-+]?(?:0x[0-9a-fA-F]+|0o[0-7]+|0b[01]+|(?:[0-9]+\\.[0-9]*|\\.[0-9]+)(?:[eE][-+]?[0-9]+)?|(?:0|[1-9][0-9]*)(?:[eE][-+]?[0-9]+)?|\\.(?:inf|Inf|INF))|\\.(?:nan|NaN|NAN))";
const BODY_STOP = "(?=[\\t ]+#|[\\t ]*(?:[\\r\\n]|$))";
const FLOW_STOP = "(?=[\\t ]+#|[\\t ]*(?:[,\\]}]|[\\r\\n]|$))";
const RE_STRING = /"(?:[^"\\\r\n]|\\.)*"|'(?:[^'\r\n]|'')*'/y;
const RE_ANCHOR = /&[^\t \r\n,[\]{}]+/y;
const RE_ALIAS = /\*[^\t \r\n,[\]{}]+/y;
const RE_SPACES = /[\t ]+/y;
const RE_NEWLINE = /\r\n|\n|\r/y;
const RE_COMMENT_BOL = /[\t ]*#[^\r\n]*/y;
const RE_COMMENT_INLINE = /[\t ]+#[^\r\n]*/y;
const RE_DOC_MARKER = /[\t ]*(?:---|\.\.\.)(?=[\t \r\n]|$)/y;
const RE_BLOCK_HEADER = /[|>][-+0-9]*(?=[\t ]+#|[\t ]*(?:[\r\n]|$))/y;
const RE_HEADER$1 = /yaml(?:-beta)?(?![\w-])/y;
const RE_TRUE_BODY = new RegExp(`(?:true|True|TRUE)${BODY_STOP}`, "y");
const RE_FALSE_BODY = new RegExp(`(?:false|False|FALSE)${BODY_STOP}`, "y");
const RE_NULL_BODY = new RegExp(`(?:null|Null|NULL|~)${BODY_STOP}`, "y");
const RE_NUM_BODY = new RegExp(`${RE_NUM}${BODY_STOP}`, "y");
const RE_TRUE_FLOW = new RegExp(`(?:true|True|TRUE)${FLOW_STOP}`, "y");
const RE_FALSE_FLOW = new RegExp(`(?:false|False|FALSE)${FLOW_STOP}`, "y");
const RE_NULL_FLOW = new RegExp(`(?:null|Null|NULL|~)${FLOW_STOP}`, "y");
const RE_NUM_FLOW = new RegExp(`${RE_NUM}${FLOW_STOP}`, "y");
const FORBIDDEN_START = /* @__PURE__ */ new Set([
	"#",
	":",
	",",
	"'",
	"\"",
	"[",
	"]",
	"{",
	"}",
	"&",
	"*",
	"!",
	"|",
	">",
	"?",
	"%",
	"@",
	"`"
]);
const COMMA = 44;
const LBRACKET = 91;
const RBRACKET = 93;
const RBRACE = 125;
const isGap = (c) => isBlank(c) || c === 10 || c === 13;
const isFlowDelimiter = (c) => c === COMMA || c === LBRACKET || c === RBRACKET || c === 123 || c === RBRACE;
const isStop = (src, pos, flow) => pos >= src.length || isGap(src.charCodeAt(pos)) || flow && isFlowDelimiter(src.charCodeAt(pos));
function canStartPlain(src, i, flow, allowColon) {
	const ch = src[i];
	if (!ch || isGap(src.charCodeAt(i))) return false;
	if (ch === "-") return !isStop(src, i + 1, flow);
	if (ch === ":") return allowColon && !isStop(src, i + 1, flow);
	return !FORBIDDEN_START.has(ch);
}
function keyColonMatch(src, j, flow, last) {
	if (flow || j + 1 === src.length || isGap(src.charCodeAt(j + 1))) return last;
}
const isLineOrFlowBreak = (c, flow) => c === 10 || c === 13 || flow && isFlowDelimiter(c);
function keyBlankEnd(src, j) {
	const next = scanWhile(src, j, isBlank);
	return src.charCodeAt(next) === 35 ? -1 : next;
}
function matchYamlKey(src, i, flow) {
	if (!canStartPlain(src, i, flow, false)) return -1;
	let j = i + 1;
	let last = j;
	while (j < src.length && !isLineOrFlowBreak(src.charCodeAt(j), flow)) {
		const c = src.charCodeAt(j);
		if (c === 58 && keyColonMatch(src, j, flow, last) !== void 0) return last;
		if (isBlank(c)) {
			j = keyBlankEnd(src, j);
			if (j < 0) return -1;
		} else {
			j++;
			last = j;
		}
	}
	return -1;
}
function plainStopsAtBlank(src, j, flow) {
	const k = scanWhile(src, j, isBlank);
	const nc = src.charCodeAt(k);
	if (k >= src.length || nc === 10 || nc === 13 || nc === 35) return -1;
	return flow && isFlowDelimiter(nc) ? -1 : k;
}
function isPlainBreak(src, j, flow) {
	const c = src.charCodeAt(j);
	if (c === 10 || c === 13) return true;
	if (!flow) return false;
	return isFlowDelimiter(c) || c === 58 && isStop(src, j + 1, true);
}
function matchPlainScalar(src, i, flow) {
	if (!canStartPlain(src, i, flow, true)) return -1;
	let j = i + 1;
	let last = j;
	while (j < src.length && !isPlainBreak(src, j, flow)) {
		if (!isBlank(src.charCodeAt(j))) {
			j++;
			last = j;
			continue;
		}
		const k = plainStopsAtBlank(src, j, flow);
		if (k < 0) break;
		j = k;
	}
	return last;
}
function reMatcher(re, kind, extra) {
	const { bolOnly, ...rest } = extra ?? {};
	return (src, i, bol) => {
		if (bolOnly && !bol) return void 0;
		re.lastIndex = i;
		const m = re.exec(src);
		if (!m) return void 0;
		return {
			end: i + m[0].length,
			...kind !== void 0 ? { kind } : {},
			...rest
		};
	};
}
const charMatcher = (ch, kind, extra) => {
	return (src, i) => src[i] === ch ? {
		kind,
		end: i + 1,
		...extra
	} : void 0;
};
const keyMatcher = (flow) => (src, i) => {
	const end = matchYamlKey(src, i, flow);
	return end > i ? {
		kind: YamlKind.YamlKey,
		end
	} : void 0;
};
const plainMatcher = (flow) => (src, i) => {
	const end = matchPlainScalar(src, i, flow);
	return end > i ? {
		kind: YamlKind.PlainScalar,
		end
	} : void 0;
};
const matchFlowOpenBrace = charMatcher("{", YamlKind.LBrace, { push: "yamlFlow" });
const matchFlowOpenBracket = charMatcher("[", YamlKind.LBracket, { push: "yamlFlow" });
const matchCommentBol = reMatcher(RE_COMMENT_BOL, YamlKind.YamlComment, {
	bolOnly: true,
	trimLead: true
});
const matchCommentInline = reMatcher(RE_COMMENT_INLINE, YamlKind.YamlComment, { trimLead: true });
const matchSpaces = reMatcher(RE_SPACES);
const matchNewlineStay = reMatcher(RE_NEWLINE, Kind.Newline);
const matchString = reMatcher(RE_STRING, YamlKind.String);
const matchAnchor = reMatcher(RE_ANCHOR, YamlKind.Anchor);
const matchAlias = reMatcher(RE_ALIAS, YamlKind.Alias);
const matchBlockHeader = reMatcher(RE_BLOCK_HEADER, YamlKind.BlockHeader);
const SCALAR_BODY_MATCHERS = [
	reMatcher(RE_TRUE_BODY, YamlKind.True),
	reMatcher(RE_FALSE_BODY, YamlKind.False),
	reMatcher(RE_NULL_BODY, YamlKind.Null),
	reMatcher(RE_NUM_BODY, YamlKind.Number),
	plainMatcher(false)
];
const SCALAR_FLOW_MATCHERS = [
	reMatcher(RE_TRUE_FLOW, YamlKind.True),
	reMatcher(RE_FALSE_FLOW, YamlKind.False),
	reMatcher(RE_NULL_FLOW, YamlKind.Null),
	reMatcher(RE_NUM_FLOW, YamlKind.Number),
	plainMatcher(true)
];
const MODE_MATCHERS = {
	yamlBody: [
		reMatcher(RE_DOC_MARKER, YamlKind.DocMarker, {
			bolOnly: true,
			trimLead: true
		}),
		matchCommentBol,
		matchCommentInline,
		matchSpaces,
		matchNewlineStay,
		matchFlowOpenBrace,
		matchFlowOpenBracket,
		(src, i) => src[i] === "-" && isStop(src, i + 1, false) ? {
			kind: YamlKind.SeqDash,
			end: i + 1
		} : void 0,
		matchString,
		(src, i) => src[i] === ":" && isStop(src, i + 1, false) ? {
			kind: YamlKind.Colon,
			end: i + 1,
			push: "yamlValue"
		} : void 0,
		keyMatcher(false),
		matchBlockHeader,
		matchAnchor,
		matchAlias,
		...SCALAR_BODY_MATCHERS
	],
	yamlValue: [
		matchCommentInline,
		matchSpaces,
		reMatcher(RE_NEWLINE, Kind.Newline, { pop: true }),
		matchFlowOpenBrace,
		matchFlowOpenBracket,
		matchBlockHeader,
		matchAnchor,
		matchAlias,
		matchString,
		...SCALAR_BODY_MATCHERS
	],
	yamlFlow: [
		matchCommentBol,
		matchCommentInline,
		matchSpaces,
		matchNewlineStay,
		matchFlowOpenBrace,
		charMatcher("}", YamlKind.RBrace, { pop: true }),
		matchFlowOpenBracket,
		charMatcher("]", YamlKind.RBracket, { pop: true }),
		charMatcher(",", YamlKind.Comma),
		charMatcher(":", YamlKind.Colon),
		matchAnchor,
		matchAlias,
		matchString,
		keyMatcher(true),
		...SCALAR_FLOW_MATCHERS
	]
};
function leadingBlanks(s) {
	let n = 0;
	while (n < s.length && isBlank(s.charCodeAt(n))) n++;
	return n;
}
function atLineStart(src, pos) {
	let k = pos - 1;
	while (k >= 0 && (src.charCodeAt(k) === 32 || src.charCodeAt(k) === 9)) k--;
	const c = k >= 0 ? src.charCodeAt(k) : -1;
	return c < 0 || c === 10 || c === 13;
}
function runMatchers(src, i, matchers) {
	const bol = atLineStart(src, i);
	for (const m of matchers) {
		const hit = m(src, i, bol);
		if (hit) return hit;
	}
}
function scanPreambleTrivia(src, i, dirEnd, w, probe) {
	const c = src.charCodeAt(i);
	if (isBlank(c)) {
		const end = scanWhile(src, i, isBlank);
		probe?.lexed(i, end, "INITIAL");
		return end;
	}
	const nl = newlineAt(src, i);
	if (nl > 0) {
		w.push(Kind.Newline, i, i + nl);
		probe?.lexed(i, i + nl, "INITIAL");
		return i + nl;
	}
	if (!src.startsWith("%%", i)) return void 0;
	const d = dirEnd.get(i);
	const end = d ?? scanWhile(src, i, (ch) => ch !== 10 && ch !== 13);
	w.push(d !== void 0 ? Kind.Directive : Kind.Comment, i, end);
	probe?.lexed(i, end, "INITIAL");
	return end;
}
function scanPreambleToHeader(src, from, directives, w, probe, fallbackHeader) {
	const dirEnd = new Map(directives.map((d) => [d.start, d.end]));
	const stmtLexer = new JsonLexer(src, directives, true);
	let i = from;
	while (i < src.length) {
		const skipped = scanPreambleTrivia(src, i, dirEnd, w, probe);
		if (skipped !== void 0) {
			i = skipped;
			continue;
		}
		RE_HEADER$1.lastIndex = i;
		const m = RE_HEADER$1.exec(src);
		if (m) {
			const end = i + m[0].length;
			w.push(YamlKind.Header, i, end);
			probe?.lexed(i, end, "INITIAL");
			return scanToLineEnd(src, end, stmtLexer, w, probe);
		}
		if (fallbackHeader && i === fallbackHeader.range.start) {
			w.push(YamlKind.Header, fallbackHeader.range.start, fallbackHeader.range.end);
			probe?.lexed(fallbackHeader.range.start, fallbackHeader.range.end, "INITIAL");
			return scanToLineEnd(src, fallbackHeader.range.end, stmtLexer, w, probe);
		}
		const end = codePointEnd(src, i);
		w.push(Kind.Error, i, end);
		probe?.lexed(i, end, "INITIAL");
		i = end;
	}
	return i;
}
function probeModeFor(rule, i, atBodyStart, mode, plainWordEnd) {
	if (rule.kind === YamlKind.String) return "string";
	if (rule.kind === YamlKind.YamlComment) return "comment";
	if (mode === "yamlBody" && (atBodyStart && rule.kind === YamlKind.PlainScalar || i === plainWordEnd && rule.kind === Kind.Newline)) return "statements";
	return mode;
}
function updateModeStack(stack, hit) {
	if (hit.pop && stack.length > 1) stack.pop();
	if (hit.push) stack.push(hit.push);
}
function stepYamlBody(st, i, atBodyStart, plainWordEnd) {
	const { src, stack, w, probe } = st;
	const mode = stack[stack.length - 1];
	const hit = runMatchers(src, i, MODE_MATCHERS[mode]);
	if (!hit) {
		const end = codePointEnd(src, i);
		w.push(Kind.Error, i, end);
		probe?.lexed(i, end, mode);
		return {
			next: end,
			atBodyStart: false,
			plainWordEnd: -1
		};
	}
	const { end } = hit;
	const lead = hit.trimLead ? leadingBlanks(src.slice(i, end)) : 0;
	if (hit.kind !== void 0) w.push(hit.kind, i + lead, end);
	probe?.lexed(i, end, probeModeFor(hit, i, atBodyStart, mode, plainWordEnd));
	updateModeStack(stack, hit);
	const atLeadingPlain = atBodyStart && mode === "yamlBody" && hit.kind === YamlKind.PlainScalar;
	return {
		next: end,
		atBodyStart: atBodyStart && hit.kind === void 0,
		plainWordEnd: atLeadingPlain ? end : -1
	};
}
function lexYamlBody(src, bodyStart, w, probe) {
	const stack = ["yamlBody"];
	const st = {
		src,
		stack,
		w,
		probe
	};
	let i = bodyStart;
	let atBodyStart = true;
	let plainWordEnd = -1;
	while (i < src.length) {
		const step = stepYamlBody(st, i, atBodyStart, plainWordEnd);
		i = step.next;
		atBodyStart = step.atBodyStart;
		plainWordEnd = step.plainWordEnd;
	}
	return i === bodyStart || plainWordEnd === src.length ? "statements" : stack[stack.length - 1];
}
/**
* Lex a YAML diagram from `from` (after front matter): header, pre-body statements, and the
* YAML body up to EOF.
*/
function lexYaml(src, from, directives, probe, fallbackHeader) {
	const w = new TokenWriter();
	const afterHeader = scanPreambleToHeader(src, from, directives, w, probe, fallbackHeader);
	const bodyStart = scanYamlStatementLines(src, afterHeader, new JsonLexer(src, directives, true), w, probe);
	const finalMode = lexYamlBody(src, bodyStart, w, probe);
	probe?.lexed(src.length, src.length, afterHeader >= src.length ? "INITIAL" : finalMode);
	return {
		tokens: w.finish(src),
		bodyStart
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/codes.js
/** The JSON diagram's diagnostic codes (spec #1519, D793). */
/** The JSON document is not valid RFC 8259 JSON: an error, whose range is the first problem. */
const JSON_PARSE = "JSON_PARSE";
/** An object has a key twice: a warning at the later key; both rows are kept (D793). */
const JSON_DUPLICATE_KEY = "JSON_DUPLICATE_KEY";
/** A `class` or `style` path names no value: a warning, and the path is ignored (#1525). */
const JSON_PATH_UNKNOWN = "JSON_PATH_UNKNOWN";
/** `$@{ view: collapsed }`: the root has no row to show a fold, so it cannot fold (D831). */
const JSON_FOLD_ROOT = "JSON_FOLD_ROOT";
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/styles.js
/** The value of each path, the first value of a path winning. */
function valuesByPath(root) {
	const out = /* @__PURE__ */ new Map();
	const visit = (value) => {
		if (!out.has(value.path)) out.set(value.path, value);
		if (value.type === "object") {
			const seen = /* @__PURE__ */ new Set();
			for (const m of value.members) {
				if (seen.has(m.key)) continue;
				seen.add(m.key);
				visit(m.value);
			}
		} else if (value.type === "array") for (const item of value.items) visit(item);
	};
	if (root) visit(root);
	return out;
}
var StyleStatements = class {
	defs = /* @__PURE__ */ new Map();
	named = [];
	folds = [];
	/** `classDef names styles`. */
	define(names, styles) {
		for (const name of names) {
			const list = this.defs.get(name);
			if (list) list.push(...styles);
			else this.defs.set(name, [...styles]);
		}
	}
	/** One path of a `class` or `style` statement. */
	name(named) {
		this.named.push(named);
	}
	/** The path of a `path@{ view: collapsed }` statement (#1527). */
	fold(named) {
		this.folds.push(named);
	}
	/** The model's `classDefs`, `styled`, `folded` and `expanded`, once the value is read. */
	resolve(root, diagnostics) {
		const values = valuesByPath(root);
		const warn = (n, message, code = JSON_PATH_UNKNOWN) => void diagnostics?.warning(code, message, n.range);
		const views = viewsOf(this.folds, values, warn);
		const asts = (view) => [...views].filter(([, v]) => v === view).map(([ast]) => ast);
		return {
			classDefs: [...this.defs].map(([name, styles]) => ({
				name,
				styles
			})),
			styled: styledOf(this.named, values, warn),
			folded: asts("collapsed"),
			expanded: asts("expanded")
		};
	}
};
const unknownPath = (n, what) => `No ${what} has the path \`${n.text}\`, so the statement leaves it out.`;
/** What the `class` and `style` paths give each value, in the order a value is first named. */
function styledOf(named, values, warn) {
	const styled = /* @__PURE__ */ new Map();
	for (const n of named) {
		const ast = values.get(n.path)?.ast;
		if (ast === void 0) {
			warn(n, unknownPath(n, "value"));
			continue;
		}
		let entry = styled.get(ast);
		if (!entry) styled.set(ast, entry = {
			ast,
			classes: [],
			styles: []
		});
		if (n.className !== void 0) entry.classes.push(n.className);
		if (n.styles) entry.styles.push(...n.styles);
	}
	return [...styled.values()];
}
/**
* The view of each folded or opened value. The last statement for a value wins (D831); a map
* keeps the order a value is first named. Only a non-empty object or array folds (D796, D838).
*/
function viewsOf(folds, values, warn) {
	const views = /* @__PURE__ */ new Map();
	for (const n of folds) {
		const value = values.get(n.path);
		if (n.view === "collapsed" && n.path === "$") warn(n, "The root cannot be folded: it has no row to show the fold, so the statement is ignored.", JSON_FOLD_ROOT);
		else if (value?.type !== "object" && value?.type !== "array") warn(n, unknownPath(n, "object or array"));
		else if ((value.type === "object" ? value.members : value.items).length === 0) warn(n, `The value at \`${n.text}\` is empty: it has nothing to fold, so the statement is ignored.`);
		else views.set(value.ast, n.view);
	}
	return views;
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/statements.js
const LINE_END = [Kind.Newline, Kind.EOF];
const STYLE_STATEMENTS = [
	T.ClassDef,
	T.Class,
	T.Style
];
const STATEMENT_START = [
	T.Direction,
	...STYLE_STATEMENTS,
	T.FoldPath,
	T.AccTitle,
	T.AccDescr,
	...LINE_END
];
const DIRECTION_VALUE = [T.DirectionValue];
/** A class name: what `classDef` defines and `class` applies. */
const CLASS_NAME = /^[A-Za-z_][\w-]*$/;
/** What an error message calls each kind when it is found where it does not belong. */
const FOUND = {
	[T.Header]: "the header",
	[T.LBrace]: "`{`",
	[T.RBrace]: "`}`",
	[T.LBracket]: "`[`",
	[T.RBracket]: "`]`",
	[T.Colon]: "`:`",
	[T.Comma]: "`,`",
	[T.String]: "a string",
	[T.Number]: "a number",
	[T.True]: "`true`",
	[T.False]: "`false`",
	[T.Null]: "`null`",
	[T.Direction]: "`direction`",
	[T.DirectionValue]: "a direction",
	[T.ClassDef]: "`classDef`",
	[T.Class]: "`class`",
	[T.Style]: "`style`",
	[T.ClassNames]: "a class name",
	[T.Paths]: "a path",
	[T.Path]: "a path",
	[T.ClassName]: "a class name",
	[T.Styles]: "styles",
	[T.FoldPath]: "a path",
	[T.FoldData]: "`@{ … }`",
	[T.AccTitle]: "`accTitle`",
	[T.AccDescr]: "`accDescr`",
	[Kind.Newline]: "a line break",
	[Kind.EOF]: "the end of the text"
};
/**
* Shared statement parser for `json` and `yaml` diagrams: `direction`, `classDef`, `class`,
* `style`, `<path>@{ view: … }`, `accTitle` and `accDescr`, plus error reporting and model
* assembly via {@link StyleStatements}.
*/
var StatementParser = class {
	c;
	st;
	children;
	errorPrefix;
	diagramLabel;
	ids = new AstIds();
	styles = new StyleStatements();
	direction = "LR";
	accTitle = "";
	accDescr = "";
	lastEnd = 0;
	constructor(c, st, children, errorPrefix, diagramLabel) {
		this.c = c;
		this.st = st;
		this.children = children;
		this.errorPrefix = errorPrefix;
		this.diagramLabel = diagramLabel;
	}
	/** How an error message names the token at the cursor. */
	found() {
		const { c } = this;
		if (c.kind !== Kind.Error) return FOUND[c.kind] ?? "this text";
		const text = c.text;
		return `\`${text.length > 24 ? `${text.slice(0, 24)}…` : text}\``;
	}
	/**
	* Report the first problem and stop the parse. Its range gives the line and the column, which
	* the pipeline's error and an editor show (`MermaidError.line`, `.column`).
	*/
	fail(message, range = this.c.range) {
		this.st.diagnostics.error(JSON_PARSE, `${this.errorPrefix}: ${message}.`, range);
		throw STOP;
	}
	expected(what, hint = "") {
		return this.fail(`expected ${what}, got ${this.found()}${hint}`);
	}
	/** A problem inside the token at the cursor. */
	problem(p) {
		const start = this.c.start + p.at;
		return this.fail(p.message, {
			start,
			end: start + p.length
		});
	}
	/** Line breaks, with `start` tested before each line. */
	blankLines(start) {
		const { c } = this;
		c.tested(start);
		while (c.eat(Kind.Newline)) c.tested(start);
	}
	/** The line break or the end of the text after a statement or the value. */
	lineEnd(statement, onValueTrailing) {
		const { c } = this;
		c.tested(LINE_END);
		if (c.at(Kind.Newline) || c.at(Kind.EOF)) return;
		if (!statement && onValueTrailing) onValueTrailing();
		this.expected("the end of the line after the statement");
	}
	/** Parse all statements before a YAML body (up to `Kind.EOF` or `stopAt` where the body starts). */
	parseBeforeBody(stopAt = 1e400) {
		const { c } = this;
		for (;;) {
			this.blankLines(STATEMENT_START);
			if (c.at(Kind.EOF) || c.start >= stopAt) return;
			if (!this.statement()) this.expected("a statement");
			this.lineEnd(true);
			if (!c.eat(Kind.Newline)) return;
		}
	}
	/** The statement at the cursor, if one starts there; says whether one did. */
	statement() {
		const { c } = this;
		if (c.at(T.Direction)) this.directionStatement();
		else if (STYLE_STATEMENTS.includes(c.kind)) this.styleStatement();
		else if (c.at(T.FoldPath)) this.foldStatement();
		else if (c.at(T.AccTitle) || c.at(T.AccDescr)) this.accessibilityStatement();
		else return false;
		return true;
	}
	/**
	* Resolve collected styles and folds against `root` (skipping path warnings when parsing failed)
	* and build the shared `JsonModel`.
	*/
	model(root, title) {
		const { classDefs, styled, folded, expanded } = this.styles.resolve(root, root === void 0 ? void 0 : this.st.diagnostics);
		return {
			...root === void 0 ? {} : { root },
			...title === void 0 ? {} : { title },
			direction: this.direction,
			classDefs,
			styled,
			folded,
			expanded,
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			warnings: this.st.diagnostics.list.filter((d) => d.severity === "warning")
		};
	}
	/**
	* `ACC_TITLE` or `ACC_DESCR`: `accTitle: …`, `accDescr: …` or `accDescr { … }`, the SVG's
	* `<title>` and `<desc>`. The last one of each wins. An `accDescr {` with no `}` ran to the
	* end of the text: an error.
	*/
	accessibilityStatement() {
		const { c } = this;
		const title = c.at(T.AccTitle);
		const kind = title ? "accTitle" : "accDescr";
		const image = c.text;
		const range = c.range;
		if (!title && !image.endsWith("}") && /^accDescr[\t ]*\{/.test(image)) this.fail("the `accDescr {` has no closing `}`", {
			start: range.start,
			end: range.start + kind.length
		});
		const text = title ? accTitleValue(image) : accDescrValue(image);
		c.next();
		const node = {
			id: this.ids.statement(kind),
			type: title ? "AccTitle" : "AccDescr",
			range,
			text
		};
		this.children.push(node);
		this.st.statement(kind, range);
		if (title) this.accTitle = text;
		else this.accDescr = text;
	}
	/** `DIRECTION DIRECTION_VALUE`: the last one wins; `TD` is `TB` (D846). */
	directionStatement() {
		const { c } = this;
		const start = c.start;
		c.next();
		c.tested(DIRECTION_VALUE);
		if (!c.at(T.DirectionValue)) this.expected("`TB`, `TD`, `BT`, `LR` or `RL` after `direction`");
		const direction = c.text === "TD" ? "TB" : c.text;
		const range = {
			start,
			end: c.end
		};
		c.next();
		const node = {
			id: this.ids.statement("direction"),
			type: "Direction",
			range,
			direction
		};
		this.children.push(node);
		this.st.statement("direction", range);
		this.direction = direction;
	}
	/**
	* `FOLD_PATH FOLD_DATA` (#1527, D796): `path@{ view: collapsed }`, the syntax of folded blocks.
	* What the path names is resolved once the value is read.
	*/
	foldStatement() {
		const { c } = this;
		const text = c.text;
		const pathRange = c.range;
		const path = readPath(text);
		if (typeof path !== "string") this.problem(path);
		c.next();
		c.tested([T.FoldData]);
		const view = foldView(c.text, ["collapsed", "expanded"]);
		if (view === void 0) this.fail(`\`@{ … }\` in a ${this.diagramLabel} diagram takes only \`view: collapsed\` or \`view: expanded\`, which fold or open a subtree`);
		const range = {
			start: pathRange.start,
			end: c.end
		};
		c.next();
		this.styles.fold({
			path,
			text,
			range: pathRange,
			view
		});
		const node = {
			id: this.ids.statement("fold"),
			type: "Fold",
			range,
			path
		};
		this.children.push(node);
		this.st.statement("fold", range);
	}
	/**
	* `CLASS_DEF CLASS_NAMES STYLES`, `CLASS PATHS CLASS_NAME` or `STYLE PATH STYLES` (#1525):
	* what it names is resolved once the value is read.
	*/
	styleStatement() {
		const { c } = this;
		const kind = c.kind;
		const start = c.start;
		c.next();
		if (kind === T.ClassDef) {
			const names = this.classNames(T.ClassNames);
			const styles = this.styleList();
			this.styles.define(names, styles);
			this.endStyleStatement("ClassDef", "classDef", start, {
				classes: names,
				declarations: styles
			});
			return;
		}
		const paths = this.paths(kind === T.Class ? T.Paths : T.Path);
		const targets = paths.map((p) => p.path);
		if (kind === T.Class) {
			const [className] = this.classNames(T.ClassName);
			for (const p of paths) this.styles.name({
				...p,
				className
			});
			this.endStyleStatement("Class", "class", start, {
				targets,
				classes: [className]
			});
		} else {
			const styles = this.styleList();
			for (const p of paths) this.styles.name({
				...p,
				styles
			});
			this.endStyleStatement("Style", "style", start, {
				targets,
				declarations: styles
			});
		}
	}
	endStyleStatement(type, kind, start, styleSource) {
		const range = {
			start,
			end: this.lastEnd
		};
		this.children.push({
			id: this.ids.statement(kind),
			type,
			range,
			styleSource
		});
		this.st.statement(kind, range);
	}
	/** The class names of the token `kind` at the cursor, which it consumes: `hot` or `hot,cold`. */
	classNames(kind) {
		const { c } = this;
		c.tested([kind]);
		if (!c.at(kind)) this.expected("a class name");
		const names = kind === T.ClassName ? [c.text] : c.text.split(",");
		for (const name of names) if (!CLASS_NAME.test(name)) this.fail(`\`${name}\` is not a class name; a class name is letters, digits, \`_\` and \`-\`, starting with a letter or \`_\``);
		this.lastEnd = c.end;
		c.next();
		return names;
	}
	/**
	* The paths of the token `kind` at the cursor, which it consumes: a `class` takes a list, a
	* `style` one path.
	*/
	paths(kind) {
		const { c } = this;
		c.tested([kind]);
		if (!c.at(kind)) this.expected("a path");
		const token = c.text;
		const out = [];
		let from = 0;
		while (from <= token.length) {
			const end = kind === T.Paths ? listEnd(token, from) : token.length;
			if (kind === T.Path && listEnd(token, from) < token.length) this.fail("`style` names one path; use `class` and a `classDef` for several");
			const text = token.slice(from, end);
			const path = readPath(text);
			if (typeof path !== "string") this.problem({
				...path,
				at: path.at + from
			});
			const start = c.start + from;
			out.push({
				path,
				text,
				range: {
					start,
					end: start + text.length
				}
			});
			from = end + 1;
		}
		this.lastEnd = c.end;
		c.next();
		return out;
	}
	/** The styles at the cursor, split at each comma, which it consumes. */
	styleList() {
		const { c } = this;
		c.tested([T.Styles]);
		if (!c.at(T.Styles)) this.expected("the styles, such as `fill:#f96,stroke:#333`");
		const styles = c.text.split(",").map((s) => s.trim());
		this.lastEnd = c.end;
		c.next();
		return styles;
	}
};
/** Where the path that starts at `from` of a `class` list ends: at a comma outside a quoted key. */
function listEnd(token, from) {
	let quoted = false;
	for (let j = from; j < token.length; j++) {
		const ch = token[j];
		if (quoted && ch === "\\") j++;
		else if (ch === "\"") quoted = !quoted;
		else if (ch === "," && !quoted) return j;
	}
	return token.length;
}
/** What may start a value. */
const VALUE_START = [
	T.LBrace,
	T.LBracket,
	T.String,
	T.Number,
	T.True,
	T.False,
	T.Null
];
const HEAD = [T.Header, Kind.Newline];
const LINE_START = [...VALUE_START, ...STATEMENT_START];
/** Kinds a probe's cursor follows rather than extends when the token ends at the offset. */
const PROBE_FOLLOWS$1 = kindSet(T.LBrace, T.RBrace, T.LBracket, T.RBracket, T.Colon, T.Comma);
const A_VALUE = "a value: a string, a number, an object, an array, `true`, `false` or `null`";
const NO_TRAILING_COMMA = "; JSON allows no comma after the last entry";
const ONE_VALUE = "a JSON diagram holds one JSON value after its header";
/** Parse a JSON diagram. Never throws: problems are error diagnostics. */
function parseJson(src, options = {}) {
	return new JsonParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records the `JSON_PARSE` diagnostic and throws {@link STOP}.
*/
var JsonParser = class {
	src;
	options;
	pre;
	st = new ParseState();
	c;
	probe;
	children = [];
	stmt;
	constructor(src, options) {
		this.src = src;
		this.options = options;
		const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS$1);
		this.pre = pre;
		const tokens = lex(src, pre.bodyStart, pre.directives.map((d) => d.range), probe);
		this.c = probe ? new ProbeCursor(tokens, probe, JSON_TRIVIA) : new TokenCursor(tokens, JSON_TRIVIA);
		this.probe = probe;
		this.stmt = new StatementParser(this.c, this.st, this.children, "Invalid JSON", "JSON");
	}
	parse() {
		const { st, pre, src, c, children } = this;
		let root;
		try {
			const header = this.header();
			children.push({
				id: "header",
				type: "Header",
				range: header
			});
			st.statement("header", header);
			const read = this.document();
			root = read.value;
			if (read.value.type !== "object" && read.value.type !== "array") st.statement("value", read.node.range);
		} catch (error) {
			if (error !== STOP) throw error;
			c.recovering();
		}
		const model = this.stmt.model(root, pre.frontMatter?.title);
		const range = {
			start: pre.bodyStart,
			end: src.length
		};
		return st.result(model, {
			id: "doc",
			type: "Document",
			range,
			children
		}, c.tokens, this.options, this.probe);
	}
	/** `{ NEWLINE } Header`, then a line break or the end of the text. */
	header() {
		const { c, stmt } = this;
		c.tested(HEAD);
		while (c.eat(Kind.Newline)) c.tested(HEAD);
		if (!c.at(T.Header)) stmt.expected("`json` or `json-beta`");
		const range = c.range;
		c.next();
		c.tested(LINE_END);
		if (!c.at(Kind.Newline) && !c.at(Kind.EOF)) stmt.fail(`the header stands alone on its line; start the JSON document on the next line, not with ${stmt.found()} here`);
		return range;
	}
	/**
	* The lines after the header, each a statement or the value, then `EOF`. Blank lines may
	* stand between them. Returns the value; a diagram without one is an error (D838).
	*/
	document() {
		const { c, stmt } = this;
		let read;
		for (;;) {
			stmt.blankLines(read ? STATEMENT_START : LINE_START);
			if (c.at(Kind.EOF)) return read ?? stmt.expected("a JSON value");
			const statement = stmt.statement();
			if (!statement) read = this.rootValue(read);
			stmt.lineEnd(statement, () => this.afterValue());
		}
	}
	/** The value of the document; `read`, when set, is one already read before it. */
	rootValue(read) {
		if (read) this.afterValue();
		const value = this.value({
			path: "$",
			ast: "$",
			depth: 0
		});
		this.children.push(value.node);
		return value;
	}
	afterValue() {
		return this.stmt.fail(`unexpected ${this.stmt.found()} after the JSON value; ${ONE_VALUE}`);
	}
	value(place) {
		const { c, stmt } = this;
		c.tested(VALUE_START);
		const { path, ast } = place;
		const range = c.range;
		switch (c.kind) {
			case T.LBrace: return this.object(place);
			case T.LBracket: return this.array(place);
			case T.String: return {
				value: {
					type: "string",
					value: this.string(),
					path,
					ast,
					range
				},
				node: {
					id: ast,
					type: "String",
					range
				}
			};
			case T.Number: {
				const text = c.text;
				const problem = numberProblem(text);
				if (problem) stmt.problem(problem);
				c.next();
				return {
					value: {
						type: "number",
						text,
						path,
						ast,
						range
					},
					node: {
						id: ast,
						type: "Number",
						range
					}
				};
			}
			case T.True:
			case T.False: {
				const value = c.kind === T.True;
				c.next();
				return {
					value: {
						type: "boolean",
						value,
						path,
						ast,
						range
					},
					node: {
						id: ast,
						type: "Boolean",
						range
					}
				};
			}
			case T.Null:
				c.next();
				return {
					value: {
						type: "null",
						path,
						ast,
						range
					},
					node: {
						id: ast,
						type: "Null",
						range
					}
				};
			default: return stmt.expected(A_VALUE);
		}
	}
	/** The text of the string at the cursor, which it consumes. */
	string() {
		const text = readString(this.c.text);
		if (typeof text !== "string") this.stmt.problem(text);
		this.c.next();
		return text;
	}
	/**
	* The opener of an object or array: checks the depth, opens the statement span the value
	* folds by and consumes the opener.
	*/
	open(place, kind) {
		if (place.depth >= 256) this.stmt.fail(`the value is nested deeper than 256 levels`);
		const span = this.st.beginStatement(kind, this.c.start);
		this.c.next();
		return span;
	}
	/** The closer at the cursor: closes `span` and consumes it. Returns the value's range. */
	close(span) {
		const range = {
			start: span.range.start,
			end: this.c.end
		};
		this.st.endStatement(span, range.end);
		this.c.next();
		return range;
	}
	/** `LBRACE [ Member { COMMA Member } ] RBRACE`. */
	object(place) {
		const { c, stmt } = this;
		const span = this.open(place, "object");
		const members = [];
		const children = [];
		/** How often each key has been read: a later one takes `@n` on its AST id. */
		const seen = /* @__PURE__ */ new Map();
		if (!c.at(T.RBrace)) {
			do {
				const read = this.member(place, seen, members.length === 0);
				members.push(read.member);
				children.push(read.node);
			} while (c.eat(T.Comma));
			if (!c.at(T.RBrace)) stmt.expected("`,` or `}`");
		}
		const range = this.close(span);
		const { path, ast } = place;
		return {
			value: {
				type: "object",
				members,
				path,
				ast,
				range
			},
			node: {
				id: ast,
				type: "Object",
				range,
				children
			}
		};
	}
	/** `STRING COLON value`: a key of the object at `place` and its value. */
	member(place, seen, first) {
		const { c, stmt } = this;
		if (!c.at(T.String)) stmt.expected(first ? "a key in double quotes or `}`" : "a key in double quotes", c.at(T.RBrace) ? NO_TRAILING_COMMA : "");
		const keyRange = c.range;
		const key = this.string();
		if (!c.eat(T.Colon)) stmt.expected("`:` after the key");
		const n = (seen.get(key) ?? 0) + 1;
		seen.set(key, n);
		if (n > 1) this.st.diagnostics.warning(JSON_DUPLICATE_KEY, `The key "${key}" is used more than once; every row is drawn.`, keyRange);
		const path = keyPath(place.path, key);
		const id = keyPath(place.ast, key);
		const ast = n === 1 ? id : `${id}@${n}`;
		const read = this.value({
			path,
			ast,
			depth: place.depth + 1
		});
		return {
			member: {
				key,
				keyRange,
				value: read.value
			},
			node: {
				id: `key:${ast}`,
				type: "Member",
				range: {
					start: keyRange.start,
					end: read.node.range.end
				},
				keyRange,
				children: [read.node]
			}
		};
	}
	/** `LBRACKET [ value { COMMA value } ] RBRACKET`. */
	array(place) {
		const { c, stmt } = this;
		const span = this.open(place, "array");
		const items = [];
		const children = [];
		c.tested(VALUE_START);
		if (!c.at(T.RBracket)) {
			do {
				if (c.at(T.RBracket)) stmt.expected("a value", NO_TRAILING_COMMA);
				const path = indexPath(place.path, items.length);
				const ast = indexPath(place.ast, items.length);
				const read = this.value({
					path,
					ast,
					depth: place.depth + 1
				});
				items.push(read.value);
				children.push(read.node);
			} while (c.eat(T.Comma));
			if (!c.at(T.RBracket)) stmt.expected("`,` or `]`");
		}
		const range = this.close(span);
		const { path, ast } = place;
		return {
			value: {
				type: "array",
				items,
				path,
				ast,
				range
			},
			node: {
				id: ast,
				type: "Array",
				range,
				children
			}
		};
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/detect.js
/**
* JSON and YAML diagram detection (D793, D868): `json`/`json-beta` or `yaml`/`yaml-beta`, as a
* whole word, where the diagram starts: after the front matter, with directives and `%%`
* comments removed. A JSON or YAML document with no header is not detected.
*/
const JSON_HEADER = /^\s*json(?:-beta)?(?![\w-])/;
const YAML_HEADER = /^\s*yaml(?:-beta)?(?![\w-])/;
function detects(pattern, src, pre) {
	return firstPartyDetects(src, diagramStart(src, pre), pre)((text) => pattern.test(text));
}
function detectJson(src, pre = preprocess(src)) {
	return detects(JSON_HEADER, src, pre);
}
function detectYaml(src, pre = preprocess(src)) {
	return detects(YAML_HEADER, src, pre);
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/yaml-build.js
function buildScalar(node, src, { path, ast }) {
	const { range, value } = node;
	if (value === null) return {
		value: {
			type: "null",
			path,
			ast,
			range
		},
		node: {
			id: ast,
			type: "Null",
			range
		}
	};
	if (typeof value === "boolean") return {
		value: {
			type: "boolean",
			value,
			path,
			ast,
			range
		},
		node: {
			id: ast,
			type: "Boolean",
			range
		}
	};
	if (typeof value === "number") return {
		value: {
			type: "number",
			text: src.slice(range.start, range.end).trim() || String(value),
			path,
			ast,
			range
		},
		node: {
			id: ast,
			type: "Number",
			range
		}
	};
	return {
		value: {
			type: "string",
			value,
			...node.style === "literal" ? { multiline: true } : {},
			path,
			ast,
			range
		},
		node: {
			id: ast,
			type: "String",
			range
		}
	};
}
function buildSeq(node, src, place, st, builtNodes) {
	builtNodes.set(node, place.ast);
	const span = st.beginStatement("array", node.range.start);
	const items = [];
	const children = [];
	for (const [i, item] of node.items.entries()) {
		const built = buildNode(item, src, {
			path: indexPath(place.path, i),
			ast: indexPath(place.ast, i)
		}, st, builtNodes);
		items.push(built.value);
		children.push(built.node);
	}
	st.endStatement(span, node.range.end);
	return {
		value: {
			type: "array",
			items,
			path: place.path,
			ast: place.ast,
			range: node.range
		},
		node: {
			id: place.ast,
			type: "Array",
			range: node.range,
			children
		}
	};
}
function buildMap(node, src, place, st, builtNodes) {
	builtNodes.set(node, place.ast);
	const span = st.beginStatement("object", node.range.start);
	const members = [];
	const children = [];
	const seen = /* @__PURE__ */ new Map();
	for (const pair of node.pairs) {
		if (!pair.value) continue;
		const n = (seen.get(pair.key) ?? 0) + 1;
		seen.set(pair.key, n);
		if (n > 1) st.diagnostics.warning(JSON_DUPLICATE_KEY, `The key "${pair.key}" is used more than once; every row is drawn.`, pair.keyRange);
		const path = keyPath(place.path, pair.key);
		const id = keyPath(place.ast, pair.key);
		const ast = n === 1 ? id : `${id}@${n}`;
		const child = buildNode(pair.value, src, {
			path,
			ast
		}, st, builtNodes);
		members.push({
			key: pair.key,
			keyRange: pair.keyRange,
			value: child.value
		});
		children.push({
			id: `key:${ast}`,
			type: "Member",
			range: {
				start: pair.keyRange.start,
				end: child.node.range.end
			},
			keyRange: pair.keyRange,
			children: [child.node]
		});
	}
	st.endStatement(span, node.range.end);
	return {
		value: {
			type: "object",
			members,
			path: place.path,
			ast: place.ast,
			range: node.range
		},
		node: {
			id: place.ast,
			type: "Object",
			range: node.range,
			children
		}
	};
}
function buildAlias(node, src, place, st, builtNodes) {
	if (node.target.kind === "scalar") {
		const targetAst = builtNodes.get(node.target) ?? place.ast;
		const scalar = buildScalar(node.target, src, {
			path: place.path,
			ast: targetAst
		}).value;
		return {
			value: {
				type: "alias",
				name: node.name,
				target: targetAst,
				scalar,
				path: place.path,
				ast: place.ast,
				range: node.range
			},
			node: {
				id: place.ast,
				type: "Alias",
				range: node.range
			}
		};
	}
	const target = builtNodes.get(node.target);
	if (target === void 0) return buildNode(node.target, src, place, st, builtNodes);
	return {
		value: {
			type: "alias",
			name: node.name,
			target,
			path: place.path,
			ast: place.ast,
			range: node.range
		},
		node: {
			id: place.ast,
			type: "Alias",
			range: node.range
		}
	};
}
/** Build a diagram-json model value and AST node from a YAML reader node. */
function buildNode(node, src, place, st, builtNodes) {
	if (node.kind === "alias") return buildAlias(node, src, place, st, builtNodes);
	if (node.kind === "scalar") {
		builtNodes.set(node, place.ast);
		return buildScalar(node, src, place);
	}
	if (node.kind === "seq") return buildSeq(node, src, place, st, builtNodes);
	return buildMap(node, src, place, st, builtNodes);
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/yaml-reader/nodes.js
function joinKey(v, seen) {
	if (typeof v !== "object" || v === null) return String(v);
	if (!Array.isArray(v)) return "[object Object]";
	if (seen.has(v)) return "";
	seen.add(v);
	return v.map((item) => joinKey(item, seen)).join(",");
}
/** Convert any YAML mapping key value to string, bounded on cyclic and DAG sequences. */
function keyString(v) {
	return typeof v === "object" && v !== null ? joinKey(v, /* @__PURE__ */ new Set()) : String(v);
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/yaml-reader/reader.js
/**
* YAML-diagram document reader extending core's {@link YamlReader} with optional `&anchor` and
* `*alias` resolution (`tree: true, anchors: true`, D871). Imports only `@mermaid-js/core/parser-kit`
* and `@mermaid-js/core/preprocess` (R-LANG-8).
*/
const RE_FLOW_IND = /[,[\]{}]/;
const DUP_ANCHOR = "duplication of an anchor property";
const ALIAS_PROPS = "alias node should not have any properties";
function refNameEnd(s, pos, limit) {
	let end = pos + 1;
	while (end < limit && !isSpaceOrBreak(s[end]) && !RE_FLOW_IND.test(s[end] ?? "")) end++;
	return end;
}
/**
* {@link YamlReader} subclass for tree mode, optionally keeping duplicate mapping keys in source
* order with a warning diagnostic (`duplicateKeys: true`) instead of failing.
*/
var DuplicateYamlReader = class extends YamlReader {
	duplicateKeys;
	dupStarts = /* @__PURE__ */ new Set();
	constructor(src, start, end, indent, diagnostics, duplicateKeys = false) {
		super(src, start, end, indent, diagnostics, true);
		this.duplicateKeys = duplicateKeys;
	}
	onDup(key, start, end, fatal) {
		if (!this.duplicateKeys) return super.onDup(key, start, end, fatal);
		if (!this.dupStarts.has(start)) {
			this.dupStarts.add(start);
			this.diagnostics.warning("YAML_DUPLICATE_KEY", `Duplicate mapping key \`${key}\`.`, {
				start,
				end
			});
		}
		return true;
	}
	readTree() {
		this.dupStarts.clear();
		return super.readTree();
	}
};
/**
* {@link DuplicateYamlReader} subclass supporting `&anchor` definitions (on mappings, sequences,
* and scalars), `*alias` references (including cycles and serialization-order redefinition), and
* tag (`!`) diagnostics in tree mode.
*/
var AnchorYamlReader = class extends DuplicateYamlReader {
	anchors = /* @__PURE__ */ new Map();
	pending;
	constructor(src, start, end, indent, diagnostics, duplicateKeys = false) {
		super(src, start, end, indent, diagnostics, duplicateKeys);
	}
	consumePending() {
		const pending = this.pending;
		this.pending = void 0;
		return pending;
	}
	readRef(pos, limit, kind) {
		const end = refNameEnd(this.src, pos, limit);
		if (end === pos + 1) this.fail(`name of an ${kind} node must contain at least one character`, pos);
		this.printable(pos + 1, end);
		return [this.src.slice(pos + 1, end), end];
	}
	takeAnchor(pos, limit) {
		if (this.pending) this.fail(DUP_ANCHOR, pos);
		const [name, end] = this.readRef(pos, limit, "anchor");
		return [{
			name,
			end
		}, end];
	}
	saveAnchor(name, value, node) {
		if (node.kind === "alias") return;
		node.anchor = name;
		this.anchors.set(name, {
			value,
			node
		});
	}
	emptyScalarAnchor(anchor) {
		super.leaf(null, anchor.end, anchor.end, "plain");
		this.saveAnchor(anchor.name, null, this.node);
		return null;
	}
	resolveAlias(pos, limit) {
		if (this.pending) this.fail(ALIAS_PROPS, pos);
		const [name, end] = this.readRef(pos, limit, "alias");
		const entry = this.anchors.get(name);
		if (!entry) this.fail(`unidentified alias \`${name}\``, pos, end);
		const alias = {
			kind: "alias",
			name,
			target: entry.node,
			range: {
				start: pos,
				end
			}
		};
		this.node = alias;
		return [entry.value, end];
	}
	fail(message, start, end, code) {
		this.pending = void 0;
		return super.fail(message, start, end, code);
	}
	onTag(at) {
		this.fail("tags (`!`) are not supported", at);
	}
	keyName(key) {
		return keyString(key);
	}
	flowAt(from) {
		if (this.src[from] !== "&") return from;
		return this.skip(refNameEnd(this.src, from, this.end), this.end);
	}
	bind(value, node) {
		const pending = this.consumePending();
		if (pending) this.saveAnchor(pending.name, value, node);
		return node;
	}
	leaf(value, start, end, style) {
		super.leaf(value, start, end, style);
		const pending = this.consumePending();
		if (pending && this.node) this.saveAnchor(pending.name, value, this.node);
	}
	flow(pos, limit, stops, depth) {
		const at = this.skip(pos, limit);
		const ch = this.src[at];
		if (at >= limit) return super.flow(at, limit, stops, depth);
		if (ch === "*") return this.resolveAlias(at, limit);
		if (ch !== "&") return super.flow(at, limit, stops, depth);
		return this.flowAnchored(at, limit, stops, depth);
	}
	flowAnchored(at, limit, stops, depth) {
		const [anchor, end] = this.takeAnchor(at, limit);
		const cur = this.skip(end, limit);
		const ch = cur < limit ? this.src[cur] : void 0;
		if (ch === "&") this.fail(DUP_ANCHOR, cur);
		if (ch === "*") this.fail(ALIAS_PROPS, cur);
		if (ch === void 0 || stops.includes(ch)) return [this.emptyScalarAnchor(anchor), cur];
		this.pending = anchor;
		return super.flow(cur, limit, stops, depth);
	}
	inlineValue(rest, at, indent, depth, afterKey = false) {
		if (rest.startsWith("&")) return this.inlineAnchored(rest, at, indent, depth, afterKey);
		if (rest.startsWith("*")) return this.inlineAlias(at);
		return super.inlineValue(rest, at, indent, depth, afterKey);
	}
	inlineAlias(at) {
		const [value, end] = this.resolveAlias(at, this.end);
		return this.endFlow(value, end);
	}
	inlineAnchored(_rest, at, indent, depth, afterKey) {
		const lineEndPos = (this.at[this.i - 1] ?? 0) + (this.lines[this.i - 1] ?? "").length;
		const [anchor, end] = this.takeAnchor(at, lineEndPos);
		const after = this.src.slice(end, lineEndPos);
		const nextAt = end + leading(after);
		const nextRest = trimBlanks(after);
		if (nextRest.startsWith("&")) this.fail(DUP_ANCHOR, nextAt);
		if (trimBlanks(stripComment(nextRest)) === "") return this.anchorBlockOrEmpty(anchor, indent, depth, afterKey);
		this.pending = anchor;
		if (nextRest.startsWith("*")) return this.inlineAlias(nextAt);
		return super.inlineValue(nextRest, nextAt, indent, depth, afterKey);
	}
	anchorBlockOrEmpty(anchor, indent, depth, afterKey) {
		this.skipBlank();
		const next = this.i < this.lines.length ? this.indent() : -1;
		const seq = afterKey && next >= 0 && isSeqItem((this.lines[this.i] ?? "").slice(next));
		if (next > indent || seq && next === indent) {
			this.pending = anchor;
			return this.block(seq ? indent : indent + 1, depth);
		}
		return this.emptyScalarAnchor(anchor);
	}
	block(minIndent, depth) {
		this.skipBlank();
		const out = this.lessIndented(minIndent, depth);
		if (out !== void 0) return out;
		const indent = this.indent(depth === 0);
		const line = (this.lines[this.i] ?? "").slice(indent);
		if (splitKey(line) === null && !isSeqItem(line) && line.startsWith("&")) return this.blockAnchorLine(indent, depth, (this.at[this.i] ?? 0) + indent);
		return super.block(minIndent, depth);
	}
	lessIndented(minIndent, depth) {
		if (this.i < this.lines.length && this.indent(depth === 0) >= minIndent) return void 0;
		const pending = this.consumePending();
		return pending ? this.emptyScalarAnchor(pending) : super.block(minIndent, depth);
	}
	blockAnchorLine(indent, depth, lineAt) {
		const lineEndPos = (this.at[this.i] ?? 0) + (this.lines[this.i] ?? "").length;
		const [anchor, end] = this.takeAnchor(lineAt, lineEndPos);
		if (trimBlanks(stripComment(this.src.slice(end, lineEndPos))) === "") {
			this.i++;
			this.pending = anchor;
			return this.block(indent, depth);
		}
		return super.block(indent, depth);
	}
	readTree() {
		this.anchors.clear();
		this.pending = void 0;
		return super.readTree();
	}
};
function parseYamlDocument(src, options = {}) {
	const start = options.start ?? 0;
	const end = options.end ?? src.length;
	const indent = options.indent ?? "";
	const diagnostics = new Diagnostics();
	const tree = options.tree === true;
	const duplicateKeys = tree && options.duplicateKeys === true;
	let reader;
	if (tree && options.anchors === true) reader = new AnchorYamlReader(src, start, end, indent, diagnostics, duplicateKeys);
	else if (duplicateKeys) reader = new DuplicateYamlReader(src, start, end, indent, diagnostics, true);
	else reader = new YamlReader(src, start, end, indent, diagnostics, tree);
	return reader.run();
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/parser/yaml.js
const PROBE_FOLLOWS = /* @__PURE__ */ kindSet(T.LBrace, T.RBrace, T.LBracket, T.RBracket, T.Colon, T.Comma, YamlKind.SeqDash, YamlKind.DocMarker);
const HEADER_START = [T.Header, Kind.Newline];
const YAML_SYNTAX = "YAML_SYNTAX";
const EMPTY_BODY = "Invalid YAML: expected a YAML value, got the end of the text.";
const RE_DOC_START = /^---(?:\s|$)/;
const RE_DOC_END = /^\.\.\.(?:\s|$)/;
const RE_STANDALONE_START = /^---(?:\s+(?:#.*)?)?$/;
const RE_STANDALONE_END = /^\.\.\.(?:\s+(?:#.*)?)?$/;
const RE_HEADER = /^yaml(?:-beta)?$/;
const NO_TAG = "Invalid YAML: tags (`!`) are not supported.";
const NO_COMPLEX_KEY = "Invalid YAML: complex (`?`) mapping keys are not supported.";
const SECOND_DOC = "Invalid YAML: a YAML diagram holds a single document.";
const INLINE_DOC_START = "Invalid YAML: start the YAML document on the next line after `---`.";
const INLINE_DOC_END = "Invalid YAML: unexpected content after `...`.";
function makeError(code, message, range) {
	return {
		severity: "error",
		code,
		message,
		range
	};
}
function skipDirectives(pos, directiveEnd) {
	let cur = pos;
	while (directiveEnd.has(cur)) cur = directiveEnd.get(cur);
	return cur;
}
function readHeaderWord(src, start, directiveEnd) {
	let pos = start;
	let end = start;
	let word = "";
	while (pos < src.length) {
		const next = skipDirectives(pos, directiveEnd);
		if (next !== pos) {
			pos = next;
			continue;
		}
		const c = src.charCodeAt(pos);
		if (isBlank(c) || newlineAt(src, pos) > 0 || src.startsWith("%%", pos)) break;
		word += src[pos];
		pos++;
		end = pos;
	}
	return {
		word,
		end,
		pos
	};
}
function skipHeaderBlanks(src, from, directiveEnd) {
	let tail = from;
	while (tail < src.length) {
		const next = skipDirectives(tail, directiveEnd);
		if (next !== tail) {
			tail = next;
			continue;
		}
		if (!isBlank(src.charCodeAt(tail))) break;
		tail++;
	}
	return tail;
}
function headerError(word, start, end, tail, eol, hasTrailing) {
	if (!RE_HEADER.test(word)) return makeError(YAML_SYNTAX, "Invalid YAML: expected `yaml` or `yaml-beta`.", {
		start,
		end
	});
	if (!hasTrailing) return void 0;
	return makeError(YAML_SYNTAX, "Invalid YAML: the header stands alone on its line; start the YAML document on the next line.", {
		start: tail,
		end: eol
	});
}
function scanHeader(src, pre) {
	const start = diagramStart(src, pre);
	const directiveEnd = new Map(pre.directives.map((d) => [d.range.start, d.range.end]));
	const { word, end, pos } = readHeaderWord(src, start, directiveEnd);
	const tail = skipHeaderBlanks(src, pos, directiveEnd);
	const hasTrailing = tail < src.length && newlineAt(src, tail) === 0 && !src.startsWith("%%", tail);
	const eol = src.startsWith("%%", tail) || hasTrailing ? lineEnd(src, tail) : tail;
	const nl = newlineAt(src, eol);
	const bodyStart = nl > 0 ? eol + nl : src.length;
	const error = headerError(word, start, end, tail, eol, hasTrailing);
	return {
		range: {
			start,
			end
		},
		bodyStart,
		...error ? { error } : {}
	};
}
function collectLines(src, from) {
	const out = [];
	let pos = from;
	while (pos < src.length) {
		const end = lineEnd(src, pos);
		out.push({
			start: pos,
			end,
			text: src.slice(pos, end)
		});
		const nl = newlineAt(src, end);
		if (nl === 0) break;
		pos = end + nl;
	}
	return out;
}
function nextContentLine(lines, from) {
	for (let i = from; i < lines.length; i++) {
		const t = lines[i].text.trim();
		if (t !== "" && !t.startsWith("#")) return i;
	}
	return -1;
}
function leadingSpaces(text) {
	let n = 0;
	while (text[n] === " ") n++;
	return text.slice(0, n);
}
function firstNonSpace(text) {
	let n = 0;
	while (n < text.length && (text[n] === " " || text[n] === "	")) n++;
	return n;
}
const unindent = (text, indent) => indent !== "" && text.startsWith(indent) ? text.slice(indent.length) : text;
function inlineMarkerError(line, at, message) {
	const after = at + 3 + firstNonSpace(line.text.slice(at + 3 - line.start));
	return makeError(YAML_SYNTAX, message, {
		start: after,
		end: line.end
	});
}
function afterDocEndError(lines, from) {
	const after = nextContentLine(lines, from);
	if (after < 0) return void 0;
	const nextAt = lines[after].start + firstNonSpace(lines[after].text);
	return makeError(YAML_SYNTAX, SECOND_DOC, {
		start: nextAt,
		end: lines[after].end
	});
}
function checkDocEndLine(lines, i, contentIdx, indent, text) {
	const line = lines[i];
	if (!RE_STANDALONE_END.test(text)) {
		const at = line.start + indent.length;
		return {
			kind: "stop",
			end: line.start,
			error: inlineMarkerError(line, at, INLINE_DOC_END)
		};
	}
	const after = afterDocEndError(lines, i + 1);
	if (i === contentIdx && !after) return { kind: "empty" };
	return {
		kind: "stop",
		end: line.start,
		...after ? { error: after } : {}
	};
}
function checkMarker(lines, i, contentIdx, indent) {
	const line = lines[i];
	const text = unindent(line.text, indent);
	const at = line.start + indent.length;
	if (RE_DOC_START.test(text)) return {
		kind: "error",
		error: makeError(YAML_SYNTAX, SECOND_DOC, {
			start: at,
			end: at + 3
		})
	};
	return RE_DOC_END.test(text) ? checkDocEndLine(lines, i, contentIdx, indent, text) : void 0;
}
function checkBodyLine(lines, i, contentIdx, indent, markerIndent) {
	const line = lines[i];
	const trimmed = line.text.trim();
	if (trimmed === "" || trimmed.startsWith("#")) return void 0;
	if (indent !== "" && !line.text.startsWith(indent)) {
		if (markerIndent.length < indent.length && line.text.startsWith(markerIndent)) {
			const marker = checkMarker(lines, i, contentIdx, markerIndent);
			if (marker) return marker;
		}
		const at = line.start + firstNonSpace(line.text);
		return {
			kind: "error",
			error: makeError(YAML_SYNTAX, "Invalid YAML: bad indentation of a mapping entry.", {
				start: at,
				end: at + 1
			})
		};
	}
	return checkMarker(lines, i, contentIdx, indent);
}
function scanBodyMarkers(lines, contentIdx, indent, markerIndent, srcLength) {
	let error;
	for (let i = contentIdx; i < lines.length; i++) {
		const step = checkBodyLine(lines, i, contentIdx, indent, markerIndent);
		if (!step) continue;
		if (step.kind === "empty") return void 0;
		if (step.kind === "stop") {
			error ??= step.error;
			return {
				end: step.end,
				...error ? { error } : {}
			};
		}
		error ??= step.error;
	}
	return {
		end: srcLength,
		...error ? { error } : {}
	};
}
function inspectFirstLine(lines, firstIdx, indent) {
	const firstLine = lines[firstIdx];
	const firstText = unindent(firstLine.text, indent);
	const firstAt = firstLine.start + indent.length;
	if (RE_STANDALONE_START.test(firstText)) {
		const contentIdx = nextContentLine(lines, firstIdx + 1);
		return contentIdx < 0 ? { kind: "empty" } : {
			kind: "ok",
			contentIdx
		};
	}
	if (RE_DOC_START.test(firstText)) return {
		kind: "error",
		contentIdx: firstIdx,
		error: inlineMarkerError(firstLine, firstAt, INLINE_DOC_START)
	};
	if (RE_STANDALONE_END.test(firstText)) {
		const error = afterDocEndError(lines, firstIdx + 1);
		return error ? {
			kind: "error",
			contentIdx: firstIdx,
			error
		} : { kind: "empty" };
	}
	if (RE_DOC_END.test(firstText)) return {
		kind: "error",
		contentIdx: firstIdx,
		error: inlineMarkerError(firstLine, firstAt, INLINE_DOC_END)
	};
	return {
		kind: "ok",
		contentIdx: firstIdx
	};
}
function prepareBody(src, bodyStart) {
	const lines = collectLines(src, bodyStart);
	const firstIdx = nextContentLine(lines, 0);
	if (firstIdx < 0) return void 0;
	const markerIndent = leadingSpaces(lines[firstIdx].text);
	const first = inspectFirstLine(lines, firstIdx, markerIndent);
	if (first.kind === "empty") return void 0;
	if (first.kind === "error") {
		const start = lines[firstIdx].start;
		return {
			lines,
			firstIdx,
			contentIdx: first.contentIdx,
			start,
			end: start,
			indent: markerIndent,
			error: first.error
		};
	}
	const indent = leadingSpaces(lines[first.contentIdx].text);
	const scanned = scanBodyMarkers(lines, first.contentIdx, indent, markerIndent, src.length);
	if (!scanned) return void 0;
	return {
		lines,
		firstIdx,
		contentIdx: first.contentIdx,
		start: lines[first.contentIdx].start,
		end: scanned.end,
		indent,
		...scanned.error ? { error: scanned.error } : {}
	};
}
function isComplexQuestion(src, range) {
	const raw = src.slice(range.start, range.end);
	if (!raw.startsWith("?")) return false;
	return raw.length === 1 ? src[range.end] !== ":" : /\s/.test(raw[1]);
}
function findSeqComplexKey(node, src) {
	for (const item of node.items) {
		const hit = findAstComplexKey(item, src);
		if (hit) return hit;
	}
}
function findMapComplexKey(node, src) {
	for (const pair of node.pairs) {
		if (isComplexQuestion(src, pair.keyRange)) return makeError(YAML_SYNTAX, NO_COMPLEX_KEY, {
			start: pair.keyRange.start,
			end: pair.keyRange.start + 1
		});
		const hit = pair.value ? findAstComplexKey(pair.value, src) : void 0;
		if (hit) return hit;
	}
}
function findAstComplexKey(node, src) {
	if (node.kind === "alias") return void 0;
	if (node.kind === "scalar") {
		if (node.style !== "plain" || !isComplexQuestion(src, node.range)) return void 0;
		return makeError(YAML_SYNTAX, NO_COMPLEX_KEY, {
			start: node.range.start,
			end: node.range.start + 1
		});
	}
	return node.kind === "seq" ? findSeqComplexKey(node, src) : findMapComplexKey(node, src);
}
function quotedEscapeStep(text, i, q) {
	if (q === "\"" && text[i] === "\\") return 2;
	if (q === "'" && text[i] === "'" && text[i + 1] === "'") return 2;
	return 0;
}
function colonAfterQuotedKey(text, from) {
	const q = text[from];
	let i = from + 1;
	while (i < text.length) {
		const step = quotedEscapeStep(text, i, q);
		if (step > 0) {
			i += step;
			continue;
		}
		if (text[i++] === q) break;
	}
	while (i < text.length && isBlank(text.charCodeAt(i))) i++;
	return text[i] === ":" ? i : void 0;
}
function colonAfterPlainKey(text, from) {
	let i = from;
	while (i < text.length) {
		const c = text[i];
		if (c === ":" && (i + 1 >= text.length || isBlank(text.charCodeAt(i + 1)))) return i;
		if (c === "#" && (i === from || isBlank(text.charCodeAt(i - 1)))) return void 0;
		i++;
	}
}
function valueStartAfterColon(text, from) {
	const colon = text[from] === "\"" || text[from] === "'" ? colonAfterQuotedKey(text, from) : colonAfterPlainKey(text, from);
	if (colon === void 0) return void 0;
	let i = colon + 1;
	if (i < text.length && !isBlank(text.charCodeAt(i))) return void 0;
	while (i < text.length && isBlank(text.charCodeAt(i))) i++;
	return i < text.length ? i : void 0;
}
function indicatorOnLine(line, indent) {
	const text = unindent(line.text, indent);
	const base = line.start + (line.text.length - text.length);
	let k = firstNonSpace(text);
	while (text[k] === "-" && (k + 1 === text.length || isBlank(text.charCodeAt(k + 1)))) {
		k++;
		while (k < text.length && isBlank(text.charCodeAt(k))) k++;
	}
	const check = (at) => {
		const c = text[at];
		if (c === "?" && (at + 1 === text.length || isBlank(text.charCodeAt(at + 1)) || text[at + 1] === "#")) return makeError(YAML_SYNTAX, NO_COMPLEX_KEY, {
			start: base + at,
			end: base + at + 1
		});
		if (c === "!") return makeError(YAML_SYNTAX, NO_TAG, {
			start: base + at,
			end: base + at + 1
		});
	};
	const direct = check(k);
	if (direct) return direct;
	const val = valueStartAfterColon(text, k);
	return val === void 0 ? void 0 : check(val);
}
function findErrorLineIndex(slice, pos) {
	let errIdx = -1;
	for (let i = slice.contentIdx; i < slice.lines.length; i++) if (slice.lines[i].start <= pos) errIdx = i;
	else break;
	return errIdx;
}
function matchesCandidate(hit, isErrLine, lineIndent, errIndent) {
	return hit !== void 0 && (isErrLine || lineIndent < errIndent || hit.message === NO_COMPLEX_KEY);
}
function stopsBackScan(isErrLine, lineIndent, errIndent, trimmed) {
	return !isErrLine && (lineIndent < errIndent || /^-\s/.test(trimmed));
}
function checkIndicatorCandidate(line, indent, isErrLine, errIndent) {
	const text = unindent(line.text, indent);
	const trimmed = text.trim();
	if (trimmed === "" || trimmed.startsWith("#")) return "skip";
	const lineIndent = leadingSpaces(text).length;
	if (!isErrLine && lineIndent > errIndent) return "skip";
	const hit = indicatorOnLine(line, indent);
	if (matchesCandidate(hit, isErrLine, lineIndent, errIndent)) return hit;
	return stopsBackScan(isErrLine, lineIndent, errIndent, trimmed) ? "stop" : "skip";
}
function indicatorBeforeError(slice, err) {
	if (!err.message.includes("bad indentation of a mapping entry") && !err.message.includes("tags, anchors")) return;
	const errIdx = findErrorLineIndex(slice, err.range.start);
	if (errIdx < 0) return void 0;
	const errIndent = leadingSpaces(unindent(slice.lines[errIdx].text, slice.indent)).length;
	for (let i = errIdx; i >= slice.contentIdx; i--) {
		const out = checkIndicatorCandidate(slice.lines[i], slice.indent, i === errIdx, errIndent);
		if (out === "skip") continue;
		if (out === "stop") break;
		return out;
	}
}
function earliest(candidates) {
	let best;
	for (const d of candidates) {
		if (!d) continue;
		if (!best || d.range.start < best.range.start) best = d;
	}
	return best;
}
function pickYamlBodyError(src, slice, yaml) {
	const yamlErr = earliest(yaml.diagnostics.filter((d) => d.severity === "error"));
	const snapped = yamlErr ? indicatorBeforeError(slice, yamlErr) : void 0;
	const astQuestion = yaml.root ? findAstComplexKey(yaml.root, src) : void 0;
	return earliest([
		slice.error,
		snapped ?? yamlErr,
		astQuestion
	]);
}
function pushYamlDiagnostics(src, slice, yaml, st) {
	const error = pickYamlBodyError(src, slice, yaml);
	if (error) {
		st.diagnostics.list.push(error);
		return error;
	}
	for (const d of yaml.diagnostics) if (d.code !== "YAML_DUPLICATE_KEY") st.diagnostics.list.push(d);
}
function parseYamlBody(src, bodyStart, st, children, recover = false) {
	const slice = prepareBody(src, bodyStart);
	if (!slice) {
		st.diagnostics.error(JSON_PARSE, EMPTY_BODY, {
			start: src.length,
			end: src.length
		});
		return;
	}
	const yaml = parseYamlDocument(src, {
		start: slice.start,
		end: slice.end,
		indent: slice.indent,
		tree: true,
		anchors: true,
		duplicateKeys: true
	});
	const error = pushYamlDiagnostics(src, slice, yaml, st);
	if (error && !recover) return void 0;
	if (!yaml.root) {
		if (!error) st.diagnostics.error(JSON_PARSE, EMPTY_BODY, {
			start: src.length,
			end: src.length
		});
		return;
	}
	const built = buildNode(yaml.root, src, {
		path: "$",
		ast: "$"
	}, st, /* @__PURE__ */ new Map());
	st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
	children.push(built.node);
	if (built.value.type !== "object" && built.value.type !== "array") st.statement("value", built.node.range);
	return built.value;
}
function makeYamlCursor(tokens, probe) {
	return probe ? new ProbeCursor(tokens, probe, YAML_TRIVIA) : new TokenCursor(tokens, YAML_TRIVIA);
}
/** Parse statements before the body and then the YAML body itself. */
function parseStatementsAndBody({ src, st, children }, header, pre, options, probe) {
	const { tokens, bodyStart } = lexYaml(src, pre.bodyStart, pre.directives.map((d) => d.range), probe, header.error ? void 0 : header);
	const c = makeYamlCursor(tokens, probe);
	const stmt = new StatementParser(c, st, children, "Invalid YAML", "YAML");
	if (header.error) {
		st.diagnostics.list.push(header.error);
		c.recovering();
		return {
			model: stmt.model(void 0, pre.frontMatter?.title),
			tokens
		};
	}
	let root;
	try {
		c.tested(HEADER_START);
		while (c.eat(Kind.Newline)) c.tested(HEADER_START);
		if (c.at(T.Header)) c.next();
		stmt.lineEnd(true);
		if (c.eat(Kind.Newline)) stmt.parseBeforeBody(bodyStart);
		root = parseYamlBody(src, bodyStart, st, children, options.recover);
		c.recovering();
	} catch (error) {
		if (error !== STOP) throw error;
		c.recovering();
	}
	return {
		model: stmt.model(root, pre.frontMatter?.title),
		tokens
	};
}
/** Parse a YAML diagram into the JSON diagram's model and AST. */
function parseYamlDiagram(src, options = {}) {
	const st = new ParseState();
	const { pre, probe } = parsePreamble(src, options, st, PROBE_FOLLOWS);
	const header = scanHeader(src, pre);
	const children = [{
		id: "header",
		type: "Header",
		range: header.range
	}];
	st.statement("header", header.range);
	const { model, tokens } = parseStatementsAndBody({
		src,
		st,
		children
	}, header, pre, options, probe);
	return st.result(model, {
		id: "doc",
		type: "Document",
		range: {
			start: pre.bodyStart,
			end: src.length
		},
		children
	}, tokens, options, probe);
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/render/render.js
/** Dash pattern for YAML alias edges (D870), checked once via core's style checker. */
const ALIAS_DASH = checkStyle(["stroke-dasharray:6,4"]).shape["stroke-dasharray"];
/** The theme variable that colours each kind of value. */
const VALUE_COLOR = {
	string: "jsonStringColor",
	number: "jsonNumberColor",
	boolean: "jsonBooleanColor",
	null: "jsonNullColor",
	summary: "jsonSummaryColor",
	empty: "jsonSummaryColor",
	alias: "jsonSummaryColor"
};
/**
* The colour of each depth in use from the family `name` (`jsonBorder<n>`), which reads
* `palette` (D795). A depth past the palette's last colour starts again at its first, and so
* does one past the family's last variable. With an empty palette every depth reads the first
* variable, which is then the theme's one fallback colour.
*/
function byDepth(theme, name, palette, depths) {
	const slots = Math.min(theme.palette(palette).length || 1, 12);
	const colors = /* @__PURE__ */ new Map();
	for (const depth of depths) {
		const slot = depth % slots;
		if (!colors.has(slot)) colors.set(slot, theme.color(`${name}${slot}`));
	}
	return (depth) => colors.get(depth % slots);
}
/**
* Every theme variable the body uses, looked up before the root is written, so the root
* `style` declares exactly the aliases used (`theme.rootStyle()`).
*/
const rowConnects = (row) => row.children !== void 0 || row.aliases !== void 0;
function paints(theme, boxes) {
	const values = /* @__PURE__ */ new Map();
	const depths = /* @__PURE__ */ new Set();
	const headed = /* @__PURE__ */ new Set();
	let joined = false;
	let indexed = false;
	let folded = false;
	for (const { box } of boxes) {
		depths.add(box.depth);
		if (box.header !== void 0) headed.add(box.depth);
		folded ||= box.stub === true;
		for (const row of box.rows) {
			if (!values.has(row.kind)) values.set(row.kind, theme.color(VALUE_COLOR[row.kind]));
			joined ||= rowConnects(row);
			folded ||= row.folded === true;
			indexed ||= row.index === true;
		}
	}
	if (indexed && !values.has("summary")) values.set("summary", theme.color(VALUE_COLOR.summary));
	return {
		font: theme.font(),
		fontSize: theme.length("fontSize"),
		fill: theme.color("jsonBoxBkg"),
		border: byDepth(theme, "jsonBorder", "borderColorArray", depths),
		borderWidth: theme.length("strokeWidth"),
		inset: theme.number("strokeWidth") / 2,
		radius: theme.number("radius"),
		shadow: theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow"),
		headerFill: byDepth(theme, "jsonHeaderBkg", "bkgColorArray", headed),
		headerText: theme.color("jsonHeaderTextColor"),
		edge: joined ? theme.color("jsonEdgeColor") : void 0,
		collapsed: folded ? theme.color("jsonCollapsedColor") : void 0,
		separator: theme.color("jsonRowSeparator"),
		swatchBorder: boxes.some((b) => b.rows.some((r) => r.swatch)) ? theme.color("jsonSwatchBorder") : void 0,
		key: theme.color("jsonKeyColor"),
		value: (kind) => values.get(kind)
	};
}
/** Writes the whole `<svg>` document for a laid-out JSON diagram. */
function renderJson(model, layout, ctx, w) {
	const { boxes } = layout.json ?? prepareJson(model, ctx);
	const paint = paints(ctx.theme, boxes);
	openSvgRoot(w, ctx, {
		name: "json",
		viewBox: layout,
		maxWidth: ctx.config.json?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": paint.font,
			"font-size": paint.fontSize
		}
	});
	if (paint.edge) drawEdges(w, layout, boxes, paint.edge);
	if (boxes.length > 0) {
		w.open("g", { class: "json-boxes" });
		for (const box of boxes) drawBox(w, layout, box, paint);
		w.close();
	}
	w.close();
}
/** The edges, in the order of the boxes they reach: straight legs with square corners. */
function drawEdges(w, layout, boxes, stroke) {
	w.open("g", { class: "json-edges" });
	for (const { id } of boxes) drawEdge(w, layout, edgeId(id), "json-edge", stroke);
	for (const box of boxes) for (const { row } of box.rows) for (const target of row.aliases ?? []) drawEdge(w, layout, aliasEdgeId(row.ast, target), "json-edge json-alias", stroke, ALIAS_DASH);
	w.close();
}
function drawEdge(w, layout, id, cls, stroke, dash) {
	const route = layout.edges.get(id);
	if (!route || route.points.length < 2) return;
	w.outline("edge", "path", {
		class: cls,
		d: routePath(w, route.points, route.curve ?? "step", 0, 0, route.radius).d,
		fill: "none",
		stroke,
		"stroke-width": JSON_METRICS.edge,
		"stroke-dasharray": dash,
		"stroke-linejoin": "round"
	});
}
function drawBox(w, layout, view, paint) {
	const placed = layout.nodes.get(view.id);
	if (!placed) return;
	const { box, width, height } = view;
	const shape = view.style?.shape;
	const border = shape?.stroke ?? paint.border(box.depth);
	w.open("g", {
		class: "json-box",
		"data-id": box.path,
		"data-ast": box.ast,
		transform: translate(placed.x - width / 2, placed.y - height / 2)
	});
	w.outline("node", "rect", {
		class: "json-box-outline",
		x: 0,
		y: 0,
		width,
		height,
		rx: paint.radius,
		ry: paint.radius,
		fill: paint.fill,
		stroke: border,
		"stroke-width": paint.borderWidth,
		filter: paint.shadow,
		...shape
	});
	if (view.header) drawHeader(w, view, border, paint);
	if (box.stub) drawCollapsed(w, width, headerMiddle(view), paint.collapsed);
	for (const [i, row] of view.rows.entries()) {
		w.open("g", {
			class: "json-row",
			"data-id": row.row.path,
			"data-ast": row.row.ast
		});
		drawRow(w, view, i, paint);
		drawPort(w, layout, view, i, border, paint);
		w.close();
	}
	w.close();
}
function portEdgeId(row, layout) {
	const child = row.children?.find((id) => layout.nodes.has(id));
	if (child !== void 0) return edgeId(child);
	const alias = row.aliases?.find((id) => layout.nodes.has(id));
	return alias !== void 0 ? aliasEdgeId(row.ast, alias) : void 0;
}
/** The end of row `i`: its port, or its collapsed marker when it is folded (#1527). */
function drawPort(w, layout, view, i, border, paint) {
	const row = view.rows[i];
	const cy = row.y + row.height / 2;
	if (row.row.folded) return drawCollapsed(w, view.width, cy, paint.collapsed);
	const eid = portEdgeId(row.row, layout);
	if (eid === void 0) return;
	w.outline("mark", "circle", {
		class: "json-port",
		cx: layout.edges.get(eid)?.ports.source === "left" ? 0 : view.width,
		cy,
		r: JSON_METRICS.portRadius,
		fill: paint.fill,
		stroke: border,
		"stroke-width": JSON_METRICS.portRing
	});
}
/** The collapsed marker (D795, D796): three dots in a row, ending the box's padding from its right. */
function drawCollapsed(w, width, cy, fill) {
	const r = JSON_METRICS.dot / 2;
	const last = width - JSON_METRICS.padX - r;
	w.open("g", { class: "json-collapsed" });
	for (let k = 2; k >= 0; k--) w.outline("mark", "circle", {
		class: "json-collapsed-dot",
		cx: last - k * (JSON_METRICS.dot + JSON_METRICS.dotGap),
		cy,
		r,
		fill
	});
	w.close();
}
/**
* A band across the box from `top` to `bottom`, inside the outline: round at the top or the
* bottom, by the radius `r` gives, where it meets the outline's round corners.
*/
function band(w, left, right, top, bottom, r) {
	const { top: rTop, bottom: rBottom } = r;
	const p = w.path().moveTo(left, bottom - rBottom).lineTo(left, top + rTop);
	if (rTop > 0) p.arcTo(rTop, rTop, 0, false, true, left + rTop, top);
	p.lineTo(right - rTop, top);
	if (rTop > 0) p.arcTo(rTop, rTop, 0, false, true, right, top + rTop);
	p.lineTo(right, bottom - rBottom);
	if (rBottom > 0) {
		p.arcTo(rBottom, rBottom, 0, false, true, right - rBottom, bottom);
		p.lineTo(left + rBottom, bottom);
		p.arcTo(rBottom, rBottom, 0, false, true, left, bottom - rBottom);
	}
	return p.close();
}
/** The radius of a band's corners inside the outline, at most half its height. */
const bandRadius = (view, paint, height) => Math.max(0, Math.min(paint.radius - paint.inset, height, view.width / 2 - paint.inset));
/** The middle of a stub's header, where its marker is. */
const headerMiddle = (view) => view.headerHeight / 2;
/** The header: its fill, inside the outline and round where the outline is, its rule and its text. */
function drawHeader(w, view, border, paint) {
	const { width, headerHeight: bottom } = view;
	const { inset } = paint;
	const right = width - inset;
	const r = bandRadius(view, paint, bottom - inset);
	w.outline("part", "path", {
		class: "json-header-bkg",
		d: band(w, inset, right, inset, bottom, {
			top: r,
			bottom: view.box.stub ? r : 0
		}).done(),
		fill: paint.headerFill(view.box.depth)
	});
	if (!view.box.stub) rule(w, "json-header-rule", inset, right, bottom, { stroke: border });
	text(w, view.header, view.keyX, bottom / 2, {
		class: "json-header",
		fill: paint.headerText,
		"font-weight": "bold",
		...view.style?.text
	});
}
/**
* The band of the row `i` that a class or style names (#1525): its fill and stroke, over the
* rule above it and under its text. It stays inside the outline and clear of the rules above
* and below, so its whole stroke shows, and is round where it meets the outline's corners.
*/
function drawBand(w, view, i, paint) {
	const row = view.rows[i];
	const shape = row.style.shape;
	const { inset } = paint;
	const half = (parseFloat(String(shape["stroke-width"] ?? JSON_METRICS.rule)) || JSON_METRICS.rule) / 2;
	const first = i === 0 && !view.header;
	const last = i === view.rows.length - 1;
	const top = row.y + (first ? inset : JSON_METRICS.rule / 2) + half;
	const bottom = row.y + row.height - (last ? inset : JSON_METRICS.rule / 2) - half;
	const r = Math.max(0, bandRadius(view, paint, row.height / 2) - half);
	w.outline("part", "path", {
		class: "json-row-bkg",
		d: band(w, inset + half, view.width - inset - half, top, bottom, {
			top: first ? r : 0,
			bottom: last ? r : 0
		}).done(),
		fill: "none",
		stroke: "none",
		"stroke-width": JSON_METRICS.rule,
		...shape
	});
}
/** A horizontal rule across the box at `y`. */
function rule(w, cls, x1, x2, y, attrs) {
	w.outline("divider", "path", {
		class: cls,
		d: w.path().moveTo(x1, y).lineTo(x2, y).done(),
		fill: "none",
		"stroke-width": JSON_METRICS.rule,
		...attrs
	});
}
const rowValueClass = (row) => row.alias && row.kind !== "alias" ? `json-value json-${row.kind} json-alias` : `json-value json-${row.kind}`;
/** A row's rule, key and value, inside its group. */
function drawRow(w, view, i, paint) {
	const row = view.rows[i];
	const { kind, index } = row.row;
	if (i > 0) rule(w, "json-row-separator", paint.inset, view.width - paint.inset, row.y, { stroke: paint.separator });
	if (row.style && Object.keys(row.style.shape).length > 0) drawBand(w, view, i, paint);
	const y = row.y + row.height / 2;
	const styled = (row.style ?? view.style)?.text;
	if (row.key) text(w, row.key, view.keyX, y, {
		class: index ? "json-key json-index" : "json-key",
		fill: index ? paint.value("summary") : paint.key,
		...styled
	});
	if (row.swatch) w.outline("mark", "rect", {
		class: "json-swatch",
		x: view.valueX,
		y: y - JSON_METRICS.swatch / 2,
		width: JSON_METRICS.swatch,
		height: JSON_METRICS.swatch,
		rx: JSON_METRICS.swatchRadius,
		ry: JSON_METRICS.swatchRadius,
		fill: row.swatch,
		stroke: paint.swatchBorder,
		"stroke-width": JSON_METRICS.rule
	});
	text(w, row.value, view.valueX + row.offset, y, {
		class: rowValueClass(row.row),
		fill: paint.value(kind),
		"font-style": kind === "null" ? "italic" : void 0,
		...styled
	});
}
/** Blanks an SVG reader would drop or merge: at either end, or two in a row. */
const KEPT_BLANKS = /^ | $| {2}/;
/**
* One line of text, starting at `x` and centred on `y`. An empty one draws nothing. Blanks at
* its ends and runs of blanks are data, so they are kept as written.
*/
function text(w, label, x, y, attrs) {
	const contents = label.lines.map((l) => l[0]?.text ?? "");
	if (contents.every((c) => c === "")) return;
	w.label(label, x + label.width / 2, y, {
		...attrs,
		"xml:space": contents.some((c) => KEPT_BLANKS.test(c)) ? "preserve" : void 0
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/theme/generated/variables.js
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
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/theme/table.js
const theme = {
	vars: /* @__PURE__ */ table("jsonHeaderBkg0 jh0 color - jsonHeaderBkg1 jh1 color - jsonHeaderBkg2 jh2 color - jsonHeaderBkg3 jh3 color - jsonHeaderBkg4 jh4 color - jsonHeaderBkg5 jh5 color - jsonHeaderBkg6 jh6 color - jsonHeaderBkg7 jh7 color - jsonHeaderBkg8 jh8 color - jsonHeaderBkg9 jh9 color - jsonHeaderBkg10 jh10 color - jsonHeaderBkg11 jh11 color - jsonBorder0 jb0 color - jsonBorder1 jb1 color - jsonBorder2 jb2 color - jsonBorder3 jb3 color - jsonBorder4 jb4 color - jsonBorder5 jb5 color - jsonBorder6 jb6 color - jsonBorder7 jb7 color - jsonBorder8 jb8 color - jsonBorder9 jb9 color - jsonBorder10 jb10 color - jsonBorder11 jb11 color - jsonHeaderTextColor jhc color - jsonBoxBkg jbb color - jsonRowSeparator jrs color - jsonKeyColor jkc color - jsonStringColor jsc color - jsonNumberColor jnc color - jsonBooleanColor jtc color - jsonNullColor jzc color - jsonSummaryColor jmc color - jsonSwatchBorder jsb color - jsonEdgeColor jec color - jsonCollapsedColor jcc color -"),
	rules: {
		light: {
			jsonHeaderBkg0: "slot(bkgColorArray, 0, clusterBkg)",
			jsonHeaderBkg1: "slot(bkgColorArray, 1, clusterBkg)",
			jsonHeaderBkg2: "slot(bkgColorArray, 2, clusterBkg)",
			jsonHeaderBkg3: "slot(bkgColorArray, 3, clusterBkg)",
			jsonHeaderBkg4: "slot(bkgColorArray, 4, clusterBkg)",
			jsonHeaderBkg5: "slot(bkgColorArray, 5, clusterBkg)",
			jsonHeaderBkg6: "slot(bkgColorArray, 6, clusterBkg)",
			jsonHeaderBkg7: "slot(bkgColorArray, 7, clusterBkg)",
			jsonHeaderBkg8: "slot(bkgColorArray, 8, clusterBkg)",
			jsonHeaderBkg9: "slot(bkgColorArray, 9, clusterBkg)",
			jsonHeaderBkg10: "slot(bkgColorArray, 10, clusterBkg)",
			jsonHeaderBkg11: "slot(bkgColorArray, 11, clusterBkg)",
			jsonBorder0: "slot(borderColorArray, 0, primaryBorderColor)",
			jsonBorder1: "slot(borderColorArray, 1, primaryBorderColor)",
			jsonBorder2: "slot(borderColorArray, 2, primaryBorderColor)",
			jsonBorder3: "slot(borderColorArray, 3, primaryBorderColor)",
			jsonBorder4: "slot(borderColorArray, 4, primaryBorderColor)",
			jsonBorder5: "slot(borderColorArray, 5, primaryBorderColor)",
			jsonBorder6: "slot(borderColorArray, 6, primaryBorderColor)",
			jsonBorder7: "slot(borderColorArray, 7, primaryBorderColor)",
			jsonBorder8: "slot(borderColorArray, 8, primaryBorderColor)",
			jsonBorder9: "slot(borderColorArray, 9, primaryBorderColor)",
			jsonBorder10: "slot(borderColorArray, 10, primaryBorderColor)",
			jsonBorder11: "slot(borderColorArray, 11, primaryBorderColor)",
			jsonHeaderTextColor: "primaryTextColor",
			jsonBoxBkg: "mainBkg",
			jsonRowSeparator: "mix(jsonBoxBkg, primaryBorderColor, 12%)",
			jsonKeyColor: "contrast(jsonBoxBkg, #4b48c9, textColor)",
			jsonStringColor: "primaryTextColor",
			jsonNumberColor: "contrast(jsonBoxBkg, #b4530a, textColor)",
			jsonBooleanColor: "contrast(jsonBoxBkg, #0b7a5c, textColor)",
			jsonNullColor: "contrast(jsonBoxBkg, #6b6880, textColor)",
			jsonSummaryColor: "contrast(jsonBoxBkg, #5c5a72, textColor)",
			jsonSwatchBorder: "primaryBorderColor",
			jsonEdgeColor: "lineColor",
			jsonCollapsedColor: "contrast(jsonBoxBkg, clusterBorder, jsonSummaryColor)"
		},
		dark: {
			jsonKeyColor: "contrast(jsonBoxBkg, #a5b4fc, textColor)",
			jsonNumberColor: "contrast(jsonBoxBkg, #fdba74, textColor)",
			jsonBooleanColor: "contrast(jsonBoxBkg, #5eead4, textColor)",
			jsonNullColor: "contrast(jsonBoxBkg, #a8a5be, textColor)",
			jsonSummaryColor: "contrast(jsonBoxBkg, #b4b2c6, textColor)"
		}
	},
	families: { indigo: { rules: { jsonBoxBkg: "background" } } }
};
// node_modules/.pnpm/@mermaid-js+diagram-json@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-json/dist/plugin.js
/**
* The JSON diagram plugin (DESIGN §12.1, spec #1519, D793; spec #1626, D868): a graph type,
* laid out with `ctx.layout` (core's `layered` unless `layout` names another engine) and drawn
* through the `SvgWriter`. `theme` is the diagram's own table (`theme/table.ts`, D795), and
* `configDefaults` are the `json` section's generated defaults. The registry loads it from the
* package's `mermaid` manifest for both `json`/`json-beta` and `yaml`/`yaml-beta`.
*/
const json = {
	id: "json",
	aliases: ["yaml"],
	formats: ["svg", "ascii"],
	[cellLayout]: () => import("./ascii-6cf47552.js").then((entry) => entry.layoutCells),
	layoutKind: "graph",
	configDefaults: jsonConfigDefaults,
	detector: (text) => detectJson(text) || detectYaml(text),
	parse: (text, ctx) => {
		const options = { preprocessed: ctx.preprocessed };
		return detectYaml(text, ctx.preprocessed) ? parseYamlDiagram(text, options) : parseJson(text, options);
	},
	layout: (model, ctx) => layoutForUnits(model, ctx, layoutJson),
	render: (model, layout, ctx, w) => renderJson(model, layout, ctx, w),
	theme
};
export { json };
