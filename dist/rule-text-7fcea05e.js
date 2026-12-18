import { c as scanWhile, o as lineEnd, s as newlineAt } from "./diagnostics-03673152.js";
import { a as isWord, i as isSpace, n as isDigit, t as isBlank } from "./word-space-9a1d88ed.js";
import { n as TokenWriter, t as Kind } from "./tokens-6abe55eb.js";
import { a as isLineEnd, n as codePointEnd } from "./chars-7c544850.js";
import { a as localOffset, i as firstHole, t as SourceOffsets } from "./source-view-4c83cce3.js";
import { n as tagQuotes, t as dropAt } from "./drop-b898a77e.js";
import { n as accTitleValue, o as titleValue, t as accDescrValue } from "./common-values-dd46cd35.js";
/** Not in `[^\n\r]`. */
const isBreak = (c) => c === 10 || c === 13;
/**
* Langium's ID, `[\w]([-\w]*\w)?`, from `p` (a `\w`) in `text[0, n)`: the end of the `[-\w]`
* run without its trailing dashes.
*/
function idEnd(text, n, p) {
	let j = p + 1;
	let end = j;
	while (j < n) {
		const c = text.charCodeAt(j);
		if (isWord(c)) end = ++j;
		else if (c === 45) j++;
		else break;
	}
	return end;
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var RuleLexer = class {
	src;
	kinds;
	verbatim;
	/** The text v12 lexed (tag quotes as `'`), plus the line break v12 appended (unless verbatim). */
	text;
	/** Length of {@link text} without the appended line break. */
	len;
	n;
	offsets;
	holes;
	/** The next removed span to write as trivia. */
	hole;
	w;
	p;
	/** The kind of the last match of {@link scan}. */
	kind = -1;
	/**
	* Whether anything other than blanks, line breaks, and {@link RuleLexerOptions.trivia} has
	* been scanned yet (unmatched characters count). Lexers whose bare header keyword is also a
	* valid identifier in the body check this so the bare keyword is only lexed as the header at
	* the start (D902, D946).
	*/
	seenToken = false;
	/** The digit run `[digitsFrom, digitsTo)` last scanned. */
	digitsFrom = -1;
	digitsTo = -1;
	/** A `"` (`[0]`) or `'` (`[1]`) string starting before this fails (see {@link string}). */
	stringFails0 = -1;
	stringFails1 = -1;
	/** Where the last `}` search started and what it found (-1: none). */
	braceFrom = -1;
	braceAt = -2;
	/** A YAML block whose body starts at or after this has no closing line. */
	yamlFails = 1e400;
	/** A directive whose body starts at or after this has no closing `}%%`. */
	directiveFails = 1e400;
	/**
	* @param verbatim - Lex the view's text as given, as Chevrotain lexes a text handed to it
	*   directly: no line break appended and no leading blanks trimmed.
	*/
	constructor(src, from, view, kinds, verbatim = false) {
		this.src = src;
		this.kinds = kinds;
		this.verbatim = verbatim;
		const text = view.mask ? tagQuotes(view) : view.text;
		this.text = verbatim ? text : text + "\n";
		this.len = text.length;
		this.n = this.text.length;
		this.offsets = view.runs && new SourceOffsets(view.runs);
		this.holes = view.holes;
		this.hole = firstHole(view, from);
		this.p = localOffset(view, from);
		this.w = new TokenWriter(((this.len - this.p) / kinds.charsPerToken | 0) + 8);
	}
	/** Lex to the end: the tokens, without finishing the writer. */
	lexAll() {
		const { text, n } = this;
		if (!this.verbatim && this.kinds.trim !== false) while (this.p < this.len && isSpace(text.charCodeAt(this.p))) this.p++;
		let error = -1;
		while (this.p < n) {
			const p = this.p;
			const end = this.scan(p);
			if (end < 0) {
				this.seenToken = true;
				if (error < 0) error = p;
				this.p = codePointEnd(text, p);
				continue;
			}
			if (error >= 0) {
				this.emit(Kind.Error, error, p);
				error = -1;
			}
			this.recordMatch(p, end);
			this.p = end;
		}
		this.trivia(this.src.length + 1);
	}
	run() {
		this.lexAll();
		return this.w.finish(this.src);
	}
	match(kind, end) {
		this.kind = kind;
		return end;
	}
	recordMatch(p, end) {
		const k = this.kind;
		if (k !== -1) this.emit(k, p, end);
		if (!this.isLeadingTrivia(k)) this.seenToken = true;
	}
	isLeadingTrivia(k) {
		return k === -1 || k === Kind.Newline || this.kinds.trivia?.[k] === 1;
	}
	/** `word(?:(?=%%)|(?!\S))` after a word that ends at `q`. */
	boundary(q) {
		const c = this.text.charCodeAt(q);
		return q >= this.n || isSpace(c) || c === 37 && this.text.charCodeAt(q + 1) === 37;
	}
	/**
	* The first of `words` that starts at `p`, unless an ID (`id`'s kind, see {@link idEnd})
	* matches longer there (Chevrotain's `LONGER_ALT`): then the ID. -1 when none starts there.
	*/
	keywordOrId(p, words, id) {
		for (const [word, kind] of words) {
			if (!this.text.startsWith(word, p)) continue;
			const q = p + word.length;
			const end = idEnd(this.text, this.n, p);
			return end > q ? this.match(id, end) : this.match(kind, q);
		}
		return -1;
	}
	/** `word(?:(?=%%)|(?!\S))`. */
	keyword(word, p, kind) {
		if (!this.text.startsWith(word, p)) return -1;
		const q = p + word.length;
		return this.boundary(q) ? this.match(kind, q) : -1;
	}
	/**
	* ACC_DESCR, ACC_TITLE and TITLE, which all start `[\t ]*` and a keyword. The blank run is
	* scanned once for the three (and WHITESPACE takes it when none follows).
	*/
	accessibility(p) {
		return this.accessibilityAt(isBlank(this.text.charCodeAt(p)) ? this.blanks(p) : p);
	}
	/** ACC_DESCR, ACC_TITLE and TITLE from their keyword at `q`. */
	accessibilityAt(q) {
		const { text } = this;
		if (text.startsWith("accDescr", q)) {
			const e = this.accDescr(q + 8);
			if (e >= 0) return this.match(this.kinds.accDescr, e);
		}
		if (text.startsWith("accTitle", q)) {
			const r = this.blanks(q + 8);
			if (text.charCodeAt(r) === 58) return this.match(this.kinds.accTitle, this.lineTail(r + 1));
		}
		if (text.startsWith("title", q)) {
			const r = q + 5;
			return this.match(this.kinds.title, isBlank(text.charCodeAt(r)) ? this.lineTail(r + 1) : r);
		}
		return -1;
	}
	/** After `accDescr`: `[\t ]*:` and a line tail, or `\s*{[^}]*}`. */
	accDescr(r) {
		const { text } = this;
		const colon = this.blanks(r);
		if (text.charCodeAt(colon) === 58) return this.lineTail(colon + 1);
		const b = this.spaces(r);
		if (text.charCodeAt(b) !== 123) return -1;
		const close = this.brace(b + 1);
		return close < 0 ? -1 : close + 1;
	}
	/**
	* STRING: `"([^"\\]|\\.)*"` or the same with `'`. A scan fails at the end of the text or at
	* a `\` before a line end. Every quote of its kind it passed was escaped, so the scan from
	* one of them reads the same characters from there on and fails at the same place: a
	* start before a failure of its kind fails at once.
	*/
	string(p, quote) {
		const dq = quote === 34;
		if (p < (dq ? this.stringFails0 : this.stringFails1)) return -1;
		const { text, n } = this;
		let j = p + 1;
		while (j < n) {
			const c = text.charCodeAt(j);
			if (c === quote) return this.match(this.kinds.string ?? -1, j + 1);
			if (c === 92) {
				if (j + 1 >= n || isLineEnd(text.charCodeAt(j + 1))) break;
				j += 2;
			} else j++;
		}
		if (dq) this.stringFails0 = j;
		else this.stringFails1 = j;
		return -1;
	}
	/**
	* YAML: `---[\t ]*\r?\n(?:[\S\s]*?\r?\n)?---(?:\r?\n|(?!\S))`: a closing `---` that ends at a
	* line break, a blank or the end. The optional group is tried first, so the first closing line
	* after a line break in the body wins; only without one does a `---` at the body's start close
	* it (`---\n---\n…\n---` is one block to the last line).
	*/
	yaml(p) {
		const { text, n } = this;
		if (!text.startsWith("---", p)) return -1;
		const b = this.blanks(p + 3);
		const nl = this.newline(b);
		if (nl === 0) return -1;
		const body = b + nl;
		if (body >= this.yamlFails) return -1;
		const kind = this.kinds.yaml ?? -1;
		for (let k = body + 1; k < n; k++) {
			if (!isBreak(text.charCodeAt(k - 1)) || !text.startsWith("---", k)) continue;
			const e = this.closer(k + 3);
			if (e >= 0) return this.match(kind, e);
		}
		const e = text.startsWith("---", body) ? this.closer(body + 3) : -1;
		if (e >= 0) return this.match(kind, e);
		this.yamlFails = body;
		return -1;
	}
	/** DIRECTIVE: `%%{[\S\s]*?}%%(?:\r?\n|(?!\S))` (the `[\t ]*` before it is WHITESPACE's). */
	directive(p) {
		const { text } = this;
		if (text.charCodeAt(p + 2) !== 123) return -1;
		const body = p + 3;
		if (body >= this.directiveFails) return -1;
		for (let k = text.indexOf("}%%", body); k !== -1; k = text.indexOf("}%%", k + 1)) {
			const e = this.closer(k + 3);
			if (e >= 0) return this.match(Kind.Directive, e);
		}
		this.directiveFails = body;
		return -1;
	}
	/** DIRECTIVE at the `%%` at `p`, else SINGLE_LINE_COMMENT to the line's end. */
	directiveOrComment(p) {
		const e = this.directive(p);
		return e >= 0 ? e : this.match(Kind.Comment, this.lineEnd(p + 2));
	}
	/** `(?:\r?\n|(?!\S))` at `q`: its end, or -1. */
	closer(q) {
		const nl = this.newline(q);
		if (nl > 0) return q + nl;
		return q >= this.n || isSpace(this.text.charCodeAt(q)) ? q : -1;
	}
	/**
	* The length of the line break at `q` (`\r?\n` or a lone CR, which v12 read as LF), or 0.
	* A lexer whose v12 counted a CR that ends the source as a break of its own overrides this
	* with {@link newlineInSource}.
	*/
	newline(q) {
		return newlineAt(this.text, q);
	}
	/**
	* {@link newline} where a CR that ends the source is one break on its own, not a CRLF with
	* the appended line break.
	*/
	newlineInSource(q) {
		const nl = newlineAt(this.text, q);
		return nl === 2 && q + 1 === this.len ? 1 : nl;
	}
	/** The end of the run of `[\t ]` from `q`. */
	blanks(q) {
		return scanWhile(this.text, q, isBlank);
	}
	/** The end of the run of `\s` from `q`. */
	spaces(q) {
		return scanWhile(this.text, q, isSpace);
	}
	/** The end of the run of `[0-9]` from `q`, a run scanned once. */
	digits(q) {
		if (q >= this.digitsFrom && q < this.digitsTo) return this.digitsTo;
		let j = q;
		while (j < this.n && isDigit(this.text.charCodeAt(j))) j++;
		this.digitsFrom = q;
		this.digitsTo = j;
		return j;
	}
	/** The end of the run of `[^\n\r]` from `q`. */
	lineEnd(q) {
		return lineEnd(this.text, q);
	}
	/** `[^\n\r]*?(?=%%)|[^\n\r]*` from `q`: the first `%%` on the line, else the line end. */
	lineTail(q) {
		const { text, n } = this;
		let j = q;
		while (j < n) {
			const c = text.charCodeAt(j);
			if (isBreak(c) || c === 37 && text.charCodeAt(j + 1) === 37) break;
			j++;
		}
		return j;
	}
	/** The first `}` at or after `q`, or -1; one search serves every start before what it found. */
	brace(q) {
		const at = this.braceAt;
		if (at !== -2 && q >= this.braceFrom && (at === -1 || q <= at)) return at;
		this.braceFrom = q;
		this.braceAt = this.text.indexOf("}", q);
		return this.braceAt;
	}
	/** Source offset of `text[i]`; the end of the source from the appended line break on. */
	source(i) {
		if (i >= this.len) return this.src.length;
		return this.offsets ? this.offsets.source(i) : i;
	}
	/** Write the removed spans that start before `at` (a source offset) as trivia. */
	trivia(at) {
		const hs = this.holes;
		for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) if (h.kind === "comment") this.w.push(Kind.Comment, h.start, h.end);
		else if (h.kind === "directive") this.w.push(Kind.Directive, h.start, h.end);
	}
	/** Write the token `text[s, e)` with its source range. */
	emit(kind, s, e) {
		const a = this.source(s);
		const last = Math.min(e, this.len);
		let b = last > s ? this.source(last - 1) + 1 : a;
		if (this.holes.length > 0) {
			this.trivia(a);
			if (b > a) b = dropAt(this.holes, this.hole, b);
		}
		this.w.push(kind, a, b);
	}
};
/**
* Scanner for the `common.langium` rules (`NEWLINE`, `WHITESPACE`, optional `YAML`, and
* `DIRECTIVE` / `SINGLE_LINE_COMMENT`) shared by `RuleLexer` subclasses.
*/
function commonTrivia(text, match, directiveOrComment, yaml) {
	return (p, c) => {
		if (c === 10 || c === 13) return match(Kind.Newline, p + newlineAt(text, p));
		if (isBlank(c)) return match(-1, scanWhile(text, p, isBlank));
		if (yaml && c === 45) return yaml(p);
		if (c === 37 && text.charCodeAt(p + 1) === 37) return directiveOrComment(p);
		return -1;
	};
}
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/rule-text.js
/**
* What the langium-family parsers share around `title`, `accTitle` and `accDescr` (the
* `TitleAndAccessibilities` rule of v12's `common.langium`): the table of the three statements
* by token kind, their values, the probe's mode inside one, and the diagnostics for one that
* the lexer could not read. Plain functions over a diagram's own token kinds.
*/
/** `title`, the statement read where the kind is none of the three. */
const TITLE_STATEMENT = /* @__PURE__ */ Object.freeze({
	type: "Title",
	word: "title"
});
/** The {@link TextStatements} of a diagram whose three token kinds are these. */
function textStatements(title, accTitle, accDescr) {
	return {
		[title]: TITLE_STATEMENT,
		[accTitle]: {
			type: "AccTitle",
			word: "accTitle"
		},
		[accDescr]: {
			type: "AccDescr",
			word: "accDescr"
		}
	};
}
/** The value of a text statement's token (`image`: its text as v12's lexer read it). */
function textValue(type, image) {
	if (type === "Title") return titleValue(image);
	return type === "AccTitle" ? accTitleValue(image) : accDescrValue(image);
}
/** `range` without the blanks it starts with (a text statement's token takes its indent). */
function withoutIndent(src, range) {
	let { start } = range;
	while (start < range.end && isBlank(src.charCodeAt(start))) start++;
	return {
		start,
		end: range.end
	};
}
/**
* A grammar's `probeMode` (R-LANG-7). The lexer has no modes (Langium's has none), so the mode
* names what the offset `o` is in: `title`, `accTitle` or `accDescr` past the keyword of that
* statement, `string` inside a string (closed or not), else `INITIAL` (code).
*/
function textProbeMode(modes) {
	return (src, tokens, o) => {
		for (let j = 0; j < tokens.length; j++) {
			const start = tokens.start[j] ?? 0;
			const end = tokens.end[j] ?? 0;
			if (start >= o) break;
			const mode = tokenAtOffset(modes, src, tokens.kind[j] ?? Kind.EOF, start, end, o);
			if (mode !== void 0) return mode;
		}
		return "INITIAL";
	};
}
function tokenAtOffset(modes, src, kind, start, end, o) {
	if (end < o) return modes.unclosedOnLine && isUnclosedQuoteOnLine(src, kind, start, o) ? "string" : void 0;
	return tokenProbeMode(modes, src, {
		kind,
		start,
		end
	}, o);
}
function isUnclosedQuoteOnLine(src, kind, start, o) {
	const c = src.charCodeAt(start);
	return kind === Kind.Error && (c === 34 || c === 39) && !/[\n\r]/.test(src.slice(start, o));
}
/** The mode the offset `o` is in by the token `t` that holds it; undefined when `t` says none. */
function tokenProbeMode(modes, src, t, o) {
	if (modes.string !== void 0 && inString(src, modes.string, t, o)) return "string";
	const own = modes.other?.(src, t.kind, t.start, t.end, o);
	if (own !== void 0) return own;
	const word = modes.texts[t.kind]?.word;
	if (!word) return void 0;
	return inTextValue(src, word, t, o, t.kind === modes.accDescr) ? word : void 0;
}
/** Whether `o` is inside the string `t` (of kind `string`), closed or not. */
function inString(src, string, t, o) {
	if (t.kind === string && o < t.end) return true;
	const c = src.charCodeAt(t.start);
	return t.kind === Kind.Error && (c === 34 || c === 39);
}
/**
* Whether `o` is past the keyword `word` of the text statement `t`. A block `accDescr { … }`
* (`mayBlock`) ends at its `}`; the other values run to the line end.
*/
function inTextValue(src, word, t, o, mayBlock) {
	let k = t.start;
	while (isBlank(src.charCodeAt(k))) k++;
	k += word.length;
	if (o <= k) return false;
	return o < t.end || !(mayBlock && /^\s*\{/.test(src.slice(k, t.end)));
}
/**
* Report `text`, which no token rule matched, when it starts with a quote: a label with no
* closing quote. Whether it did.
*
* @param noun - What the message calls the quoted text (`label`, or gitGraph's `text`).
*/
function unclosedLabel(diagnostics, text, where, noun = "label") {
	if (!text.startsWith("\"") && !text.startsWith("'")) return false;
	const q = text[0] ?? "\"";
	diagnostics.error("UNCLOSED_STRING", `Unclosed ${noun}: the \`${q}\` has no closing \`${q}\`. Add \`${q}\` after the ${noun}.`, where, { expected: [`\`${q}\``] });
	return true;
}
/**
* Report `text`, which no token rule matched, when it starts with `accDescr` or `accTitle`:
* an `accDescr {` with no `}`, or either keyword without its `:`. Whether it did.
*/
function unreadAccessibility(diagnostics, text, where) {
	const word = /^[\t ]*(accDescr|accTitle)/.exec(text)?.[1];
	if (word === "accDescr") {
		diagnostics.error("UNCLOSED_ACC_DESCR", "Unclosed accessible description: the `accDescr {` has no closing `}`, and `accDescr` without `{` takes a `:`. Write `accDescr: …` or `accDescr { … }`.", where);
		return true;
	}
	if (word === "accTitle") {
		diagnostics.error("UNEXPECTED_CHARACTER", "Expected `:` after `accTitle`; write it as `accTitle: …`.", where, { expected: ["`:`"] });
		return true;
	}
	return false;
}
/**
* Report `accDescr` or `accTitle` read as a name (`word`): no `:` after it, or (`block`) a
* `{` with no `}`, where v12's lexer has no accessibility token.
*/
function accessibilityAsName(diagnostics, word, block, where) {
	if (word === "accDescr" && block) {
		diagnostics.error("UNCLOSED_ACC_DESCR", "Unclosed accessible description: the `accDescr {` has no closing `}`. Write `accDescr { … }` or `accDescr: …`.", where);
		return;
	}
	diagnostics.error("UNEXPECTED", `Expected \`:\` after \`${word}\`; write it as \`${word}: …\`${word === "accDescr" ? " or `accDescr { … }`" : ""}.`, where, { expected: ["`:`"] });
}
export { textValue as a, withoutIndent as c, idEnd as d, isBreak as f, textStatements as i, RuleLexer as l, accessibilityAsName as n, unclosedLabel as o, textProbeMode as r, unreadAccessibility as s, TITLE_STATEMENT as t, commonTrivia as u };
