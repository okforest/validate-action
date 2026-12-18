import { a as isWord, i as isSpace, n as isDigit } from "./word-space-9a1d88ed.js";
import { a as localOffset, s as sourceView, t as SourceOffsets } from "./source-view-4c83cce3.js";
import { n as decodePlaceholders } from "./support-4e1e1558.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/v12-text.js
/**
* The text a v12 jison lexer saw, from the shared v12 source view (D114, `sourceView` in the
* parser kit): comments and directives cut, tag quotes converted, dropped `;` cut. The diagrams
* that run jison's rules as they are lex that text, so three more of v12's steps are applied
* here, on a copy that keeps every character's source range: CR and CRLF read as LF, leading
* blanks trimmed (`cleanupComments`), and `#name;` / `#123;` replaced by v12's entity
* placeholders (`encodeEntities`). Then the `\n` v12 appended. Every step is a linear scan
* (R-PARSE-7).
*/
const PLACEHOLDER_OPEN = "ﬂ°";
const PLACEHOLDER_OPEN_DIGITS = "ﬂ°°";
const PLACEHOLDER_CLOSE = "¶ß";
/** Characters with their source ranges, appended in order. */
var Builder = class {
	parts = [];
	starts;
	ends;
	n = 0;
	constructor(capacity) {
		this.starts = new Uint32Array(capacity + 1);
		this.ends = new Uint32Array(capacity + 1);
	}
	push(ch, start, end) {
		if (this.n === this.starts.length) this.grow();
		this.parts.push(ch);
		this.starts[this.n] = start;
		this.ends[this.n] = end;
		this.n++;
	}
	/** Copy `c[i]`. */
	keep(c, i) {
		this.push(c.text[i] ?? "", c.starts[i] ?? 0, c.ends[i] ?? 0);
	}
	done() {
		return {
			text: this.parts.join(""),
			starts: this.starts.subarray(0, this.n),
			ends: this.ends.subarray(0, this.n)
		};
	}
	grow() {
		const starts = new Uint32Array(this.starts.length * 2);
		starts.set(this.starts);
		this.starts = starts;
		const ends = new Uint32Array(this.ends.length * 2);
		ends.set(this.ends);
		this.ends = ends;
	}
};
/**
* v12's text for the body `src[from…]`, given the directive ranges v12 removed (those core's
* preprocess found, unless the diagram reads them as v12's regex did).
*
* @param spread - How an entity placeholder maps to the `#` or `;` it stands for. False: its
* first character takes that character's range and the rest are zero-width at its end, so a
* token that splits the placeholder (after a lexical error) never shares a range with the token
* before it. True: every character of it takes the range (a lexer whose rules never split one).
*/
function v12Text(src, from, directives, spread = false) {
	const view = sourceView(src, from, directives);
	const holes = view.holes.filter((h) => h.kind !== "drop" && h.start >= from);
	if (view.holes.length === 0 && view.mask === void 0 && isPlain(src, from)) {
		const text = src.slice(from) + "\n";
		return {
			text,
			length: text.length - 1,
			starts: void 0,
			ends: void 0,
			from,
			holes
		};
	}
	const out = withEntities(trimmed(view, from), spread);
	return {
		text: out.text + "\n",
		length: out.text.length,
		starts: appendEnd(out.starts, src.length),
		ends: appendEnd(out.ends, src.length),
		from: 0,
		holes
	};
}
/** No step changes `src[from…]`: no CR, no entity, no leading blank. */
function isPlain(src, from) {
	return !src.includes("\r", from) && !src.includes("#", from) && !isSpace(src.charCodeAt(from));
}
/** The source offset of the view's `text[i]`. */
function sourceAt(offsets, i) {
	return offsets ? offsets.source(i) : i;
}
/** Steps 1 and 2 on the view's text from the source offset `from`, tag quotes converted. */
function trimmed(view, from) {
	const { text, mask } = view;
	const offsets = view.runs ? new SourceOffsets(view.runs) : void 0;
	const b = new Builder(text.length);
	let i = localOffset(view, from);
	while (i < text.length && isSpace(text.charCodeAt(i))) i++;
	while (i < text.length) {
		const s = sourceAt(offsets, i);
		if (text.charCodeAt(i) === 13) {
			const width = text.charCodeAt(i + 1) === 10 && sourceAt(offsets, i + 1) === s + 1 ? 2 : 1;
			b.push("\n", s, s + width);
			i += width;
			continue;
		}
		b.push(((mask?.[s] ?? 0) & 1) !== 0 ? "'" : text[i] ?? "", s, s + 1);
		i++;
	}
	return b.done();
}
function appendEnd(a, end) {
	const c = new Uint32Array(a.length + 1);
	c.set(a);
	c[a.length] = end;
	return c;
}
/** A placeholder for the source character `[start, end)` (`#` or `;`); see {@link v12Text}. */
function placeholder(b, chars, start, end, spread) {
	for (let k = 0; k < chars.length; k++) b.push(chars[k] ?? "", spread || k === 0 ? start : end, end);
}
/** Step 3's placeholders: `#name;` → `ﬂ°name¶ß`, `#123;` → `ﬂ°°123¶ß`. */
function withEntities(c, spread) {
	const t = c.text;
	if (!t.includes("#")) return c;
	const b = new Builder(t.length + 8);
	for (let i = 0; i < t.length; i++) {
		const j = t.charCodeAt(i) === 35 ? entityEnd(t, i) : -1;
		if (j < 0) {
			b.keep(c, i);
			continue;
		}
		placeholder(b, allDigits(t, i + 1, j) ? PLACEHOLDER_OPEN_DIGITS : PLACEHOLDER_OPEN, c.starts[i] ?? 0, c.ends[i] ?? 0, spread);
		for (let k = i + 1; k < j; k++) b.keep(c, k);
		placeholder(b, PLACEHOLDER_CLOSE, c.starts[j] ?? 0, c.ends[j] ?? 0, spread);
		i = j;
	}
	return b.done();
}
/** The offset of the `;` that ends the entity `#\w+;` whose `#` is at `i`, or -1. */
function entityEnd(t, i) {
	let j = i + 1;
	while (j < t.length && isWord(t.charCodeAt(j))) j++;
	return j > i + 1 && t.charCodeAt(j) === 59 ? j : -1;
}
/** `t[s, e)` is digits only. */
function allDigits(t, s, e) {
	for (let k = s; k < e; k++) if (!isDigit(t.charCodeAt(k))) return false;
	return true;
}
/**
* The text of token `i` as v12's lexer read it, with its entity placeholders (less the `\n` v12
* appended), or the source text of a trivia token.
*/
function tokenText(l, i) {
	const s = l.textStart[i] ?? -1;
	if (s < 0) return l.tokens.source.slice(l.tokens.start[i] ?? 0, l.tokens.end[i] ?? 0);
	return l.v12.text.slice(s, Math.min(l.textEnd[i] ?? s, l.v12.length));
}
/** The text of token `i` as v12's parser read it: {@link tokenText}, placeholders decoded. */
const tokenValue = (l, i) => decodePlaceholders(tokenText(l, i));
export { tokenValue as n, v12Text as r, tokenText as t };
