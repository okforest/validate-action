import "./char-codes-9925d725.js";
import { i as isSpace } from "./word-space-9a1d88ed.js";
import { o as lineEnd, s as newlineAt, t as Diagnostics } from "./diagnostics-03673152.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/preprocess/frontmatter-config.js
/**
* The front matter most diagrams carry, read without the YAML reader: `config:` alone on the
* first line, then one or more `  key: value` lines, two spaces in, a word for the key and a
* plain word for the value. Anything else (comments, quotes, typed words, numbers, nesting,
* duplicate or prototype keys, tabs, other indents) is left to the full reader, which gives the
* same value for every document this accepts (`frontmatter-config.spec.ts`).
*/
const RE_ENTRY = /^ {2}([A-Za-z][A-Za-z0-9]*): +([A-Za-z][A-Za-z0-9_-]*) *$/;
const RE_TYPED = /^(?:null|Null|NULL|true|True|TRUE|false|False|FALSE)$/;
const UNSAFE = /^(?:constructor|prototype)$/;
/** The document `src[start, end)` as the YAML reader reads it, when it has the simple form. */
function simpleConfig(src, start, end) {
	let at = lineEnd(src, start);
	if (at >= end || src.slice(start, at) !== "config:") return void 0;
	const config = {};
	do {
		at += newlineAt(src, at);
		const to = lineEnd(src, at);
		const m = to <= end ? RE_ENTRY.exec(src.slice(at, to)) : null;
		if (!m) return void 0;
		const [, key, value] = m;
		if (RE_TYPED.test(value) || UNSAFE.test(key) || Object.hasOwn(config, key)) return void 0;
		config[key] = value;
		at = to;
	} while (at < end);
	return { config };
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/preprocess/yaml-nodes.js
/** Thrown inside the reader and turned into a diagnostic. Not an Error: no stack trace. */
var YamlError = class {
	code;
	message;
	start;
	end;
	constructor(code, message, start, end) {
		this.code = code;
		this.message = message;
		this.start = start;
		this.end = end;
	}
};
/** A YAML mapping (not null, an array or a scalar). */
function isYamlMap(value) {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}
/** The reader's start of a flow mapping (`map`) or sequence; `tree` keeps its nodes too. */
function flowCollection(map, tree) {
	return {
		map: {},
		list: [],
		pairs: tree && map ? [] : void 0,
		items: tree && !map ? [] : void 0
	};
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/preprocess/yaml-text.js
/**
* Text helpers of the YAML reader (`yaml.ts`): pure functions over one line or one scalar's
* text, with no reader state.
*/
const RE_KEY_START = /[ \t\n\r#:,[\]{}&*!|>'"%@`]/;
function isSpaceOrBreak(ch) {
	return ch === " " || ch === "	" || ch === "\n" || ch === "\r";
}
function isSeqItem(line) {
	return line === "-" || line.startsWith("- ");
}
/** `\r\n` and `\r` read as `\n` inside scalar text (offsets are not taken from it). */
function lf(text) {
	return text.includes("\r") ? text.replace(/\r\n?/g, "\n") : text;
}
function splitKey(line) {
	const first = line[0];
	let end;
	let colon;
	if (first === "\"" || first === "'") {
		end = quotedEnd(line, 0, line.length);
		if (end < 0) return null;
		colon = end;
		while (isSpaceOrBreak(line[colon])) colon++;
		if (line[colon] !== ":") return null;
	} else {
		if (first === void 0) return null;
		const indicator = first === "-" || first === "?" || first === ":";
		if (!indicator && RE_KEY_START.test(first)) return null;
		if (indicator && (line.length < 2 || isSpaceOrBreak(line[1]) || line[1] === ":" || line[1] === "#")) return null;
		colon = 1;
		while (colon < line.length) {
			const c = line[colon];
			if (c === ":" && (colon + 1 >= line.length || isSpaceOrBreak(line[colon + 1]))) break;
			if (c === "#" && isSpaceOrBreak(line[colon - 1])) return null;
			colon++;
		}
		if (line[colon] !== ":") return null;
		end = colon;
		while (isSpaceOrBreak(line[end - 1])) end--;
	}
	let length = colon + 1;
	if (length < line.length && !isSpaceOrBreak(line[length])) return null;
	while (isSpaceOrBreak(line[length])) length++;
	return {
		key: line.slice(0, end),
		length
	};
}
const HEX_ESCAPE_LENGTH = {
	x: 2,
	u: 4,
	U: 8
};
const ESCAPES = {
	"0": "\0",
	a: "\x07",
	b: "\b",
	t: "	",
	n: "\n",
	v: "\v",
	f: "\f",
	r: "\r",
	e: "\x1B",
	" ": " ",
	"\"": "\"",
	"/": "/",
	"\\": "\\",
	N: "",
	_: "\xA0",
	L: "\u2028",
	P: "\u2029"
};
function fold(raw) {
	const text = lf(raw);
	if (!text.includes("\n")) return text;
	const lines = text.split("\n");
	const last = lines.length - 1;
	for (let i = 0; i <= last; i++) {
		const line = lines[i] ?? "";
		const from = i > 0 ? leading(line) : 0;
		const to = i < last ? trimBack(line, line.length, from) : line.length;
		lines[i] = line.slice(from, to);
	}
	return lines.join("\n").replace(/\n+/g, (m) => m.length === 1 ? " " : "\n".repeat(m.length - 1));
}
function stripComment(s) {
	let quote = "";
	for (let i = 0; i < s.length; i++) {
		const c = s[i];
		if (quote) {
			if (c === "\\" && quote === "\"") i++;
			else if (c === quote) quote = "";
		} else if (c === "\"" || c === "'") quote = c;
		else if (c === "#" && (i === 0 || isSpaceOrBreak(s[i - 1]))) return s.slice(0, i);
	}
	return s;
}
/**
* Offset of a `:` that is followed by a blank or ends `s` (js-yaml reads a mapping entry
* there), or -1. With `value`, `s` starts a value, and a quoted or flow start is not plain.
*/
function mappingIndicator(s, value) {
	const first = s[0];
	if (value && (first === "\"" || first === "'" || first === "{" || first === "[")) return -1;
	for (let i = 0; i < s.length; i++) if (s[i] === ":" && (i + 1 === s.length || isSpaceOrBreak(s[i + 1]))) return i;
	return -1;
}
/**
* The first character in `[start, end)` that js-yaml's PATTERN_NON_PRINTABLE refuses (C0/C1
* controls but tab, LF, CR and NEL; U+FFFE/U+FFFF; unpaired surrogates), or -1. A loop over
* the range only: a regex would scan on to the end of the whole source on every call.
*/
function nonPrintable(src, start, end) {
	for (let i = start; i < end; i++) {
		const c = src.charCodeAt(i);
		if (c < 32) {
			if (c !== 9 && c !== 10 && c !== 13) return i;
		} else if (c >= 127 && c <= 159) {
			if (c !== 133) return i;
		} else if (c === 65534 || c === 65535) return i;
		else if (c >= 55296 && c <= 56319) {
			const next = i + 1 < end ? src.charCodeAt(i + 1) : 0;
			if (next < 56320 || next > 57343) return i;
			i++;
		} else if (c >= 56320 && c <= 57343) return i;
	}
	return -1;
}
function leading(s) {
	let k = 0;
	while (isSpaceOrBreak(s[k])) k++;
	return k;
}
/**
* `s` without the YAML blanks around it. `String#trim` would also drop U+00A0, U+3000 and other
* Unicode spaces, which js-yaml reads as text.
*/
function trimBlanks(s) {
	const from = leading(s);
	return s.slice(from, trimBack(s, s.length, from));
}
/**
* The offset after the quoted value opening at `at` in `s` (`"…"` with `\\` escapes, `'…'`
* with `''` for a quote), or -1 when it is not closed before `limit`.
*/
function quotedEnd(s, at, limit) {
	const q = s[at];
	for (let i = at + 1; i < limit; i++) if (q === "\"" && s[i] === "\\") i++;
	else if (s[i] === q && q === "'" && s[i + 1] === q) i++;
	else if (s[i] === q) return i + 1;
	return -1;
}
/**
* Tree mode, inside a flow collection of `s`: from `pos`, the offset of the next `,` or closing
* bracket outside nested collections, quoted values and comments (or `limit`). A quote that is
* never closed is read as a plain character. `start` is where the YAML text starts.
*/
function flowResync(s, pos, limit, start) {
	let depth = 0;
	for (; pos < limit; pos++) {
		const c = s[pos];
		if (c === "\"" || c === "'") {
			const end = quotedEnd(s, pos, limit);
			if (end !== -1) pos = end - 1;
		} else if (c === "#" && (pos === start || isSpaceOrBreak(s[pos - 1]))) pos = Math.min(lineEnd(s, pos), limit) - 1;
		else if (c === "{" || c === "[") depth++;
		else if (c === "}" || c === "]") {
			if (depth === 0) return pos;
			depth--;
		} else if (c === "," && depth === 0) return pos;
	}
	return limit;
}
/** `end` moved back over the blanks before it in `s`, not before `floor`. */
function trimBack(s, end = s.length, floor = 0) {
	while (end > floor && isSpaceOrBreak(s[end - 1])) end--;
	return end;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/preprocess/yaml-scalar.js
/**
* Plain-scalar numbers and double-quoted unescaping for the YAML subset (yaml.ts). Pure: errors
* go to the caller's `fail`, which throws.
*/
const RE_INT = /^[-+]?(?:0|[1-9][0-9]*)$/;
const RE_HEX = /^[-+]?0x[0-9a-fA-F]+$/;
const RE_OCT = /^[-+]?0o[0-7]+$/;
const RE_BIN = /^[-+]?0b[01]+$/;
const RE_FLOAT = /^[-+]?(?:[0-9][0-9]*(?:\.[0-9]*)?|\.[0-9]+)(?:[eE][-+]?[0-9]+)?$/;
const RE_INF = /^[-+]?\.(?:inf|Inf|INF)$/;
const RE_NAN = /^\.(?:nan|NaN|NAN)$/;
/** The number a plain scalar spells (YAML 1.2 core schema ints, floats, .inf, .nan), if any. */
function plainNumber(s) {
	if (RE_INT.test(s) || RE_FLOAT.test(s)) return Number(s);
	if (RE_HEX.test(s) || RE_OCT.test(s) || RE_BIN.test(s)) {
		const neg = s.startsWith("-");
		const v = Number(neg || s.startsWith("+") ? s.slice(1) : s);
		return neg ? -v : v;
	}
	if (RE_INF.test(s)) return s.startsWith("-") ? -1e400 : 1e400;
	if (RE_NAN.test(s)) return NaN;
}
/** The value of a double-quoted scalar's body: folded, with escapes resolved. */
function unescapeDouble(body, fail) {
	if (!body.includes("\\")) return fold(body);
	let out = "";
	const s = fold(lf(body).replace(/\\\n[ \t]*/g, ""));
	for (let i = 0; i < s.length; i++) {
		const ch = s[i] ?? "";
		if (ch !== "\\") {
			out += ch;
			continue;
		}
		const e = s[++i] ?? "";
		if (e === "x" || e === "u" || e === "U") {
			const len = HEX_ESCAPE_LENGTH[e];
			const hex = s.slice(i + 1, i + 1 + len);
			const code = /^[0-9a-fA-F]+$/.test(hex) && hex.length === len ? parseInt(hex, 16) : NaN;
			if (!(code <= 1114111)) fail("invalid escape sequence in a double quoted value");
			out += String.fromCodePoint(code);
			i += len;
		} else if (e in ESCAPES) out += ESCAPES[e];
		else fail("unknown escape sequence in a double quoted value");
	}
	return out;
}
/** Keys that could reach an object prototype through a later merge. They are dropped. */
const UNSAFE_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
const RE_FLOW_KEY_END = /[ \t\n\r,[\]{}]/;
const RE_FLOW_INDICATOR = /[,[\]{}]/;
const RE_LEADING_BLANK = /^[ \t]/;
const RE_BLOCK_HEADER = /^[|>][-+0-9]*[ \t]*(?:#.*)?$/s;
const RE_INDENT_DIGIT = /[1-9]/;
const END_EXPECTED = "end of the stream or a document separator is expected";
const RE_ANCHOR_ONLY = /^&[^ \t\n\r]+$/;
const NO_ANCHORS = "tags, anchors and aliases (`!`, `&`, `*`) are not supported";
/** One read of one YAML range. Lines keep their offsets into the original source. */
var YamlReader = class {
	src;
	start;
	end;
	diagnostics;
	tree;
	/** Line text, with the fence indent removed. */
	lines = [];
	/** Offset of `lines[i][0]` in the source. */
	at = [];
	/** Offset where the raw line `i` starts (before the indent is removed). */
	raw = [];
	i = 0;
	/** Tree mode: the node of the value read last, taken by the collection that holds it. */
	node;
	/** Tree mode: lines that already have an error (one error per line). */
	errorLines = /* @__PURE__ */ new Set();
	/** Tree mode: reading a root flow document, which an unclosed collection runs to the end of. */
	rootFlow = false;
	constructor(src, start, end, indent, diagnostics, tree = false) {
		this.src = src;
		this.start = start;
		this.end = end;
		this.diagnostics = diagnostics;
		this.tree = tree;
		let pos = start;
		for (;;) {
			let e = lineEnd(src, pos);
			if (e > end) e = end;
			let text = src.slice(pos, e);
			let off = pos;
			if (indent && text.startsWith(indent)) {
				text = text.slice(indent.length);
				off += indent.length;
			}
			this.lines.push(text);
			this.at.push(off);
			this.raw.push(pos);
			if (e >= end) break;
			pos = e + (newlineAt(src, e) || 1);
		}
	}
	/** Tree mode: record a scalar node for the value just read. */
	leaf(value, start, end, style) {
		this.node = {
			kind: "scalar",
			value,
			style,
			range: {
				start,
				end
			}
		};
	}
	/** Tree mode: the node of the value just read (an empty `null` at `at` if there is none). */
	take(at) {
		const node = this.node ?? {
			kind: "scalar",
			value: null,
			style: "plain",
			range: {
				start: at,
				end: at
			}
		};
		this.node = void 0;
		return node;
	}
	fail(message, start, end = start + 1, code = "YAML_SYNTAX") {
		throw new YamlError(code, message, start, Math.max(end, start));
	}
	/** The range of line `i` without its indent. */
	lineRange(i) {
		const text = this.lines[i] ?? "";
		const at = this.at[i] ?? this.end;
		return [at + leading(text), at + text.length];
	}
	skipBlank() {
		while (this.i < this.lines.length) {
			const line = this.lines[this.i] ?? "";
			const t = trimBlanks(line);
			if (t && !t.startsWith("#") && (t !== "---" || !line.startsWith("-"))) break;
			this.i++;
		}
	}
	/**
	* The indent of line `i`. A tab in it is an error, but for the `root` line of a document that
	* is one scalar: js-yaml reads no block collection or block scalar after a tab, and still
	* reads the scalar (#1604). The indent is then all the blanks before it.
	*/
	indent(root = false) {
		const line = this.lines[this.i] ?? "";
		let k = 0;
		while (line[k] === " ") k++;
		if (line[k] === "	") {
			const lead = leading(line);
			const text = line.slice(lead);
			if (root && !isSeqItem(text) && splitKey(text) === null && !RE_BLOCK_HEADER.test(text)) return lead;
			this.fail("tabs are not allowed for indentation", (this.at[this.i] ?? 0) + k);
		}
		return k;
	}
	/** Tree mode: report `err` unless its line already has an error. Returns its line. */
	report(err) {
		let lo = 0;
		let hi = this.raw.length - 1;
		while (lo < hi) {
			const mid = lo + hi + 1 >> 1;
			if ((this.raw[mid] ?? 0) <= err.start) lo = mid;
			else hi = mid - 1;
		}
		if (!this.errorLines.has(lo)) {
			this.errorLines.add(lo);
			this.diagnostics.error(err.code, `Invalid YAML: ${err.message}.`, {
				start: err.start,
				end: err.end
			});
		}
		return lo;
	}
	/**
	* Tree mode: after an error in an entry of a collection at `indent`, go on at the first line
	* from `from` that can start the next entry: skip the rest of the entry (lines indented
	* deeper), blank and comment lines, and lines that only close a flow collection.
	*/
	resync(from, indent) {
		this.i = from;
		while (this.i < this.lines.length) {
			const line = this.lines[this.i] ?? "";
			const lead = leading(line);
			const c = line[lead];
			if (c && c !== "#" && c !== "}" && c !== "]" && lead <= indent) break;
			this.i++;
		}
	}
	/** Index of the line that contains `offset`. */
	lineOf(offset, from) {
		let i = from;
		while (i + 1 < this.raw.length && (this.raw[i + 1] ?? 1e400) <= offset) i++;
		return i;
	}
	/**
	* Store `value` under `key`, refusing duplicate keys and dropping prototype keys. Returns
	* whether it was stored.
	*/
	assign(target, key, value, start, end) {
		if (UNSAFE_KEYS.has(key)) {
			this.diagnostics.warning("YAML_UNSAFE_KEY", `The key \`${key}\` is not allowed and was ignored.`, {
				start,
				end
			});
			return false;
		}
		if (Object.hasOwn(target, key)) return this.onDup(key, start, end, true);
		target[key] = value;
		return true;
	}
	onDup(key, start, end, fatal) {
		const msg = `duplicated mapping key \`${key}\``;
		if (fatal) this.fail(msg, start, end);
		this.report(new YamlError("YAML_SYNTAX", msg, start, end));
		return false;
	}
	onTag(at) {
		this.fail(NO_ANCHORS, at);
	}
	keyName(key) {
		return String(key);
	}
	flowAt(from) {
		return from;
	}
	bind(_value, node) {
		return node;
	}
	depth(depth, at) {
		if (depth > 64) this.fail(`nesting is deeper than 64 levels`, at, at + 1, "YAML_TOO_DEEP");
	}
	/** A plain scalar starting at `at`. */
	scalar(raw, at) {
		const s = trimBlanks(raw);
		if (s === "" || s === "~" || s === "null" || s === "Null" || s === "NULL") return null;
		if (s === "true" || s === "True" || s === "TRUE") return true;
		if (s === "false" || s === "False" || s === "FALSE") return false;
		const c = s[0] ?? "";
		if (c === "!" || c === "&" || c === "*") this.onTag(at);
		if (c === "@" || c === "`") this.fail(`\`${c}\` is reserved and cannot start a plain value`, at);
		if (c !== "-" && c !== "+" && c !== "." && (c < "0" || c > "9")) return s;
		return plainNumber(s) ?? s;
	}
	unquoteDouble(body, at) {
		return unescapeDouble(body, (message) => this.fail(message, at));
	}
	/**
	* Characters that cannot start a plain value in a block (js-yaml readPlainScalar). A lone
	* `-` or `?` after `key:` is an indicator too; after `- ` or at the root a lone `?` is an
	* explicit key in js-yaml, which this subset leaves alone.
	*/
	plainStart(text, at, afterKey) {
		const c = text[0];
		if (c === "|" || c === ">") this.fail("a line break is expected", at);
		if (c && "]{},%".includes(c)) this.fail("bad indentation of a mapping entry", at);
		if ((c === "-" || c === "?") && (isSpaceOrBreak(text[1]) || (c === "-" || afterKey) && text.length === 1)) this.fail("bad indentation of a mapping entry", at);
	}
	/** js-yaml: plain and block scalar text must be printable (comments are not checked). */
	printable(start, end) {
		const bad = nonPrintable(this.src, start, end);
		if (bad >= 0) this.fail("the stream contains non-printable characters", bad);
	}
	/** js-yaml: quoted text may hold any character but C0 controls other than tab. */
	printableQuoted(start, end) {
		for (let i = start; i < end; i++) {
			const c = this.src.charCodeAt(i);
			if (c < 32 && c !== 9 && c !== 10 && c !== 13) this.fail("expected valid JSON character", i);
		}
	}
	skip(pos, limit) {
		const s = this.src;
		while (pos < limit) {
			const c = s[pos];
			if (isSpaceOrBreak(c)) pos++;
			else if (c === "#" && (pos === this.start || isSpaceOrBreak(s[pos - 1]))) pos = Math.min(lineEnd(s, pos), limit);
			else break;
		}
		return pos;
	}
	entryStart(pos, separated) {
		if (!separated) this.fail("missed comma between flow collection entries", pos);
		if (this.src[pos] === ",") this.fail("expected the node content, but found ','", pos);
	}
	/**
	* One entry of a flow collection at `pos` (a `key: value` pair of a mapping, or an item),
	* stored in `out`; `separated` when a `,` (or the opening bracket) comes before it. Returns
	* the offset after it. `out.key` holds the key once it is read.
	*/
	flowEntry(isMap, out, pos, limit, depth, separated) {
		const s = this.src;
		out.key = void 0;
		this.entryStart(pos, separated);
		if (!isMap) {
			let value;
			[value, pos] = this.flow(pos, limit, ",]", depth + 1);
			out.list.push(value);
			if (out.items) out.items.push(this.take(pos));
			return pos;
		}
		const keyAt = pos;
		let key;
		[key, pos] = this.flow(pos, limit, ":,}", depth + 1);
		const keyEnd = pos;
		const keyRange = this.node?.range;
		this.node = void 0;
		const name = this.keyName(key);
		if (keyRange) out.key = {
			key: name,
			keyRange
		};
		pos = this.skip(pos, limit);
		let value = null;
		if (s[pos] === ":") [value, pos] = this.flow(pos + 1, limit, ",}", depth + 1);
		if (this.assign(out.map, name, value, keyAt, keyEnd) && out.pairs && keyRange) out.pairs.push({
			key: name,
			keyRange,
			value: this.take(keyRange.end)
		});
		return pos;
	}
	/** Tree mode: open a collection node at `start` before its entries are read. */
	openCol(value, pairs, items, start, flow) {
		if (!pairs && !items) return void 0;
		const range = {
			start,
			end: start
		};
		return this.node = this.bind(value, pairs ? {
			kind: "map",
			flow,
			pairs,
			range
		} : {
			kind: "seq",
			flow,
			items: items ?? [],
			range
		});
	}
	endNode(node, end) {
		if (!node) return;
		node.range.end = end;
		this.node = node;
	}
	/**
	* Tree mode, in a root flow document (#169): a flow collection at `open` that reads on after
	* an error in one of its entries. The entry's error is reported, a key it read stays without a
	* value (as in a block mapping), and the read goes on at the next `,` or closing bracket
	* outside nested collections and quotes. A collection that is never closed ends at the end of
	* the text, or at a closing bracket of an outer collection, with one error at its opener.
	* Every error position moves forward, so the read stays linear (R-PARSE-7).
	*/
	flowRecovering(open, limit, depth) {
		const s = this.src;
		const ch = s[open];
		const close = ch === "{" ? "}" : "]";
		const out = flowCollection(ch === "{", true);
		const value = ch === "{" ? out.map : out.list;
		const node = this.openCol(value, out.pairs, out.items, open, true);
		const unclosed = () => {
			const message = `this \`${ch}\` is never closed with \`${close}\``;
			this.report(new YamlError("YAML_SYNTAX", message, open, open + 1));
		};
		let pos = open + 1;
		let last = pos;
		let separated = true;
		for (;;) {
			pos = this.skip(pos, limit);
			if (pos >= limit) {
				unclosed();
				this.endNode(node, last);
				return [value, limit];
			}
			if (s[pos] === close) {
				this.endNode(node, pos + 1);
				return [value, pos + 1];
			}
			const entryAt = pos;
			try {
				pos = this.flowEntry(ch === "{", out, pos, limit, depth, separated);
				last = pos;
				pos = this.skip(pos, limit);
			} catch (err) {
				if (!(err instanceof YamlError)) throw err;
				this.report(err);
				this.node = void 0;
				const key = out.key;
				if (out.pairs && key && !UNSAFE_KEYS.has(key.key)) out.pairs.push(key);
				pos = flowResync(s, Math.max(entryAt, err.start), limit, this.start);
				last = Math.max(last, trimBack(s, pos, entryAt));
				if (pos < limit && s[pos] !== "," && s[pos] !== close) {
					unclosed();
					this.endNode(node, last);
					return [value, pos];
				}
			}
			separated = s[pos] === ",";
			if (separated) pos++;
		}
	}
	flow(pos, limit, stops, depth) {
		const s = this.src;
		pos = this.skip(pos, limit);
		const ch = s[pos];
		const open = pos;
		if (pos < limit && (ch === "{" || ch === "[")) {
			this.depth(depth + 1, pos);
			if (this.rootFlow) return this.flowRecovering(pos, limit, depth);
			const close = ch === "{" ? "}" : "]";
			const out = flowCollection(ch === "{", this.tree);
			const value = ch === "{" ? out.map : out.list;
			const node = this.openCol(value, out.pairs, out.items, open, true);
			pos++;
			let separated = true;
			for (;;) {
				pos = this.skip(pos, limit);
				if (pos >= limit) this.fail(`this \`${ch}\` is never closed with \`${close}\``, open);
				if (s[pos] === close) {
					this.endNode(node, pos + 1);
					return [value, pos + 1];
				}
				pos = this.flowEntry(ch === "{", out, pos, limit, depth, separated);
				pos = this.skip(pos, limit);
				separated = s[pos] === ",";
				if (separated) pos++;
			}
		}
		if (ch === "\"" || ch === "'") {
			const next = quotedEnd(s, pos, limit);
			const dbl = ch === "\"";
			const kind = dbl ? "double" : "single";
			if (next < 0) this.fail(`this ${kind} quoted value is never closed`, open);
			const raw = s.slice(pos + 1, next - 1);
			this.printableQuoted(pos + 1, next - 1);
			const value = dbl ? this.unquoteDouble(raw, open) : fold(raw).replace(/''/g, "'");
			if (this.tree) this.leaf(value, open, next, kind);
			return [value, next];
		}
		let end = pos;
		const inFlow = stops !== "";
		if (inFlow && (ch === ">" || ch === "|" || ch === "%")) this.fail(`\`${ch}\` cannot start a plain value inside \`{…}\` or \`[…]\``, pos);
		if (inFlow && (ch === "-" || ch === "?")) {
			const next = s[pos + 1];
			if (pos + 1 >= limit || RE_FLOW_INDICATOR.test(next ?? "") || ch === "-" && isSpaceOrBreak(next)) this.fail("missed comma between flow collection entries", pos);
		}
		while (end < limit) {
			const c = s[end] ?? "";
			if ((stops.includes(c) || inFlow && (c === ":" && stops.includes("}") || RE_FLOW_INDICATOR.test(c))) && (c !== ":" || end + 1 >= limit || RE_FLOW_KEY_END.test(s[end + 1] ?? ""))) break;
			if (c === "#" && end > pos && isSpaceOrBreak(s[end - 1])) {
				this.printable(pos, end);
				const value = this.scalar(fold(trimBlanks(s.slice(pos, end))), pos);
				if (this.tree) this.plainLeaf(value, pos, end);
				return [value, Math.min(lineEnd(s, end), limit)];
			}
			end++;
		}
		this.printable(pos, end);
		const value = this.scalar(fold(trimBlanks(s.slice(pos, end))), pos);
		if (this.tree) this.plainLeaf(value, pos, end);
		return [value, end];
	}
	/** Tree mode: a plain flow scalar in `[start, end)`, without the blanks around it. */
	plainLeaf(value, start, end) {
		this.leaf(value, start, trimBack(this.src, end, start), "plain");
	}
	blockScalar(header, parentIndent) {
		const folded = header.startsWith(">");
		let chomp = "";
		if (header.includes("-")) chomp = "-";
		else if (header.includes("+")) chomp = "+";
		const explicit = RE_INDENT_DIGIT.exec(header);
		let indent = explicit ? parentIndent + Number(explicit[0]) : -1;
		const out = [];
		while (this.i < this.lines.length) {
			const line = this.lines[this.i] ?? "";
			if (trimBlanks(line) === "") {
				out.push("");
				this.i++;
				continue;
			}
			const k = leading(line);
			if (indent === -1) {
				if (k <= parentIndent) break;
				indent = k;
			}
			if (k < indent) break;
			const lineAt = this.at[this.i] ?? 0;
			this.printable(lineAt, lineAt + line.length);
			out.push(line.slice(indent));
			this.i++;
		}
		let trailing = 0;
		while (out.at(-1) === "") {
			out.pop();
			trailing++;
		}
		let text;
		if (folded) {
			text = "";
			for (let i = 0; i < out.length; i++) {
				const cur = out[i] ?? "";
				if (i > 0) {
					const prev = out[i - 1] ?? "";
					if (cur === "") text += "\n";
					else if (prev !== "") text += RE_LEADING_BLANK.test(prev) || RE_LEADING_BLANK.test(cur) ? "\n" : " ";
				}
				text += cur;
			}
		} else text = out.join("\n");
		if (out.length === 0) return chomp === "+" ? "\n".repeat(trailing) : "";
		if (chomp === "-") return text;
		if (chomp === "+") return text + "\n".repeat(trailing + 1);
		return text + "\n";
	}
	/**
	* Whether `text`, the plain value on line `this.i - 1`, is an anchor over a nested block
	* mapping (`k: &a` above `  x: 1`). `scalar` would reject the anchor, but the mapping's first
	* line is read as the value's continuation and fails first, on its indentation (#774).
	*/
	anchorsMapping(text, indent) {
		if (!RE_ANCHOR_ONLY.test(text)) return false;
		let j = this.i;
		while (j < this.lines.length && trimBlanks(this.lines[j] ?? "") === "") j++;
		const line = this.lines[j] ?? "";
		return leading(line) > indent && splitKey(trimBlanks(line)) !== null;
	}
	/** The value starting at offset `at` (`afterKey`: it follows `key:`); line `this.i - 1` holds it. */
	inlineValue(rest, at, indent, depth, afterKey = false) {
		const first = rest[0];
		if ((first === "|" || first === ">") && RE_BLOCK_HEADER.test(rest)) {
			const header = this.i - 1;
			const value = this.blockScalar(rest, indent);
			if (this.tree) {
				let last = this.i - 1;
				while (last > header && trimBlanks(this.lines[last] ?? "") === "") last--;
				const lastText = last > header ? this.lines[last] ?? "" : stripComment(rest);
				const end = (last > header ? this.at[last] ?? 0 : at) + trimBack(lastText);
				this.leaf(value, at, end, first === "|" ? "literal" : "folded");
			}
			return value;
		}
		if (first === "{" || first === "[" || first === "\"" || first === "'") {
			const [value, end] = this.flow(at, this.end, "", depth);
			return this.endFlow(value, end);
		}
		const body = stripComment(rest);
		let text = trimBlanks(body);
		let textEnd = at + text.length;
		this.printable(at, textEnd);
		if (this.anchorsMapping(text, indent)) this.fail(NO_ANCHORS, at);
		this.plainStart(text, at, afterKey);
		const indicator = mappingIndicator(text, true);
		if (indicator >= 0) this.fail("bad indentation of a mapping entry", at + indicator);
		let commented = body.length < rest.length;
		let broken = false;
		const tabs = indent < 0 && !(this.lines[this.i - 1] ?? "").startsWith(" ");
		while (this.i < this.lines.length) {
			const line = this.lines[this.i] ?? "";
			if (trimBlanks(line) === "") {
				let j = this.i;
				while (j < this.lines.length && trimBlanks(this.lines[j] ?? "") === "") j++;
				if (j >= this.lines.length || leading(this.lines[j] ?? "") <= indent) break;
				text += "\n".repeat(j - this.i);
				broken = true;
				this.i = j;
				continue;
			}
			if (leading(line) <= indent) break;
			const from = this.lineRange(this.i)[0];
			if (line[leading(line)] === "#") {
				commented = true;
				this.i++;
				continue;
			}
			if (!tabs && line.startsWith("	")) this.fail("tab characters must not be used in indentation", from - 1);
			if (commented) this.fail("bad indentation of a mapping entry", from);
			const lineBody = stripComment(line);
			const more = trimBlanks(lineBody);
			if (lineBody.length < line.length) commented = true;
			const colon = mappingIndicator(more, false);
			if (colon >= 0) {
				const where = splitKey(more) !== null ? from : from + colon;
				this.fail("bad indentation of a mapping entry", where);
			}
			this.printable(from, from + more.length);
			text += (broken ? "" : " ") + more;
			broken = false;
			textEnd = from + more.length;
			this.i++;
		}
		let cut = text.length;
		while (cut > 0 && text.charCodeAt(cut - 1) === 10) cut--;
		text = text.slice(0, cut);
		const value = this.scalar(text, at);
		if (this.tree) this.leaf(value, at, textEnd, "plain");
		return value;
	}
	endFlow(value, end) {
		const line = this.lineOf(end, this.i - 1);
		const tailEnd = Math.min(lineEnd(this.src, end), this.end);
		const tail = stripComment(this.src.slice(end, tailEnd));
		if (trimBlanks(tail) !== "") {
			const from = end + leading(tail);
			this.fail("unexpected content after a value", from, end + trimBack(tail));
		}
		this.i = line + 1;
		return value;
	}
	block(minIndent, depth) {
		this.node = void 0;
		this.skipBlank();
		if (this.i >= this.lines.length) return null;
		const indent = this.indent(depth === 0);
		if (indent < minIndent) return null;
		const lineAt = (this.at[this.i] ?? 0) + indent;
		this.depth(depth + 1, lineAt);
		const raw = this.lines[this.i] ?? "";
		const line = raw.slice(indent);
		if (isSeqItem(line)) {
			const out = [];
			const items = this.tree ? [] : void 0;
			let seqEnd = lineAt + 1;
			const seqNode = this.openCol(out, void 0, items, lineAt, false);
			while (this.i < this.lines.length) {
				this.skipBlank();
				if (this.i >= this.lines.length) break;
				const itemLine = this.i;
				try {
					if (this.indent() !== indent) break;
					const cur = (this.lines[this.i] ?? "").slice(indent);
					if (!isSeqItem(cur)) break;
					const rest = cur.slice(1);
					const pad = leading(rest) + 1;
					const restAt = (this.at[this.i] ?? 0) + indent + pad;
					const body = trimBlanks(stripComment(rest));
					if (body === "") {
						this.i++;
						out.push(this.block(indent + 1, depth + 1));
					} else if (splitKey(body) !== null || isSeqItem(body)) {
						this.lines[this.i] = " ".repeat(indent + pad) + rest.slice(pad - 1);
						out.push(this.block(indent + pad, depth + 1));
					} else {
						this.i++;
						out.push(this.inlineValue(trimBlanks(rest), restAt, indent, depth + 1));
					}
					if (items) {
						const node = this.take(restAt - pad + 1);
						items.push(node);
						seqEnd = Math.max(seqEnd, restAt - pad + 1, node.range.end);
					}
				} catch (err) {
					if (!this.tree || !(err instanceof YamlError)) throw err;
					const bad = this.report(err);
					this.resync(Math.max(this.i, bad + 1, itemLine + 1), indent);
				}
			}
			this.endNode(seqNode, seqEnd);
			return out;
		}
		if (splitKey(line) === null) {
			this.i++;
			const min = Math.max(minIndent, raw.slice(0, indent).indexOf("	"));
			return this.inlineValue(trimBlanks(line), lineAt, min - 1, depth);
		}
		const out = {};
		const pairs = this.tree ? [] : void 0;
		let mapEnd = lineAt;
		const mapNode = this.openCol(out, pairs, void 0, lineAt, false);
		while (this.i < this.lines.length) {
			this.skipBlank();
			if (this.i >= this.lines.length) break;
			const entryLine = this.i;
			let keyAt = -1;
			let keyEnd = -1;
			let key;
			try {
				const k = this.indent();
				if (k < indent) break;
				if (k > indent) this.fail("bad indentation of a mapping entry", ...this.lineRange(this.i));
				const cur = (this.lines[this.i] ?? "").slice(indent);
				const km = splitKey(cur);
				if (!km) this.fail("can not read a block mapping entry", ...this.lineRange(this.i));
				keyAt = (this.at[this.i] ?? 0) + indent;
				keyEnd = keyAt + km.key.length;
				key = this.keyName(this.flow(keyAt, keyEnd, "", depth)[0]);
				const rest = cur.slice(km.length);
				const restAt = keyAt + km.length;
				this.i++;
				this.node = void 0;
				let value = null;
				if (trimBlanks(stripComment(rest)) === "") {
					this.skipBlank();
					if (this.i < this.lines.length) {
						const next = this.indent();
						const seq = isSeqItem((this.lines[this.i] ?? "").slice(next));
						if (next > indent || seq && next === indent) value = this.block(seq ? indent : indent + 1, depth + 1);
					}
				} else value = this.inlineValue(trimBlanks(rest), restAt, indent, depth + 1, true);
				const node = pairs ? this.take(restAt) : void 0;
				if (this.assign(out, key, value, keyAt, keyEnd) && pairs && node) pairs.push({
					key,
					keyRange: {
						start: keyAt,
						end: keyEnd
					},
					value: node
				});
				if (node) mapEnd = Math.max(mapEnd, keyEnd + 1, node.range.end);
			} catch (err) {
				if (!pairs || !(err instanceof YamlError)) throw err;
				const bad = this.report(err);
				if (key !== void 0 && !UNSAFE_KEYS.has(key)) pairs.push({
					key,
					keyRange: {
						start: keyAt,
						end: keyEnd
					}
				});
				mapEnd = Math.max(mapEnd, this.lineRange(entryLine)[1]);
				this.resync(Math.max(this.i, bad + 1, entryLine + 1), indent);
			}
		}
		this.endNode(mapNode, mapEnd);
		return out;
	}
	read() {
		let from = this.skip(this.start, this.end);
		const l = this.lineOf(from, 0);
		if (from === this.at[l] && trimBlanks(this.lines[l] ?? "") === "---") from = this.skip(from + 3, this.end);
		const flowAt = this.flowAt(from);
		const ch = this.src[flowAt];
		if (flowAt < this.end && (ch === "{" || ch === "[")) {
			const errors = this.diagnostics.list.length;
			this.rootFlow = this.tree;
			const [value, end] = this.flow(from, this.end, "", 0);
			this.rootFlow = false;
			const rest = this.skip(end, this.end);
			if (rest >= this.end) return value;
			if (this.tree && this.diagnostics.list.length > errors) {
				const [, to] = this.lineRange(this.lineOf(rest, 0));
				this.report(new YamlError("YAML_SYNTAX", END_EXPECTED, rest, to));
				return value;
			}
		}
		if (this.tree) return this.readTree();
		const value = this.block(0, 0);
		this.skipBlank();
		if (this.i < this.lines.length && trimBlanks(this.lines[this.i] ?? "") !== "...") this.fail(END_EXPECTED, ...this.lineRange(this.i));
		return value;
	}
	/**
	* Tree mode: the root block, and after it ends early (a less indented line, or a mapping
	* after a sequence), each further block from the line where the last one stopped, with one
	* error for that line. The root is the first block that is a mapping (else the first block);
	* later mappings add their entries to it, and other later blocks are read only for their
	* errors.
	*/
	readTree() {
		let first;
		let map;
		let root;
		for (;;) {
			this.skipBlank();
			if (this.i >= this.lines.length || trimBlanks(this.lines[this.i] ?? "") === "...") break;
			const from = this.i;
			if (first) {
				const [at, to] = this.lineRange(from);
				this.report(new YamlError("YAML_SYNTAX", END_EXPECTED, at, Math.max(to, at)));
			}
			let value;
			try {
				value = this.block(0, 0);
			} catch (err) {
				if (!(err instanceof YamlError)) throw err;
				this.i = Math.max(this.i, this.report(err) + 1, from + 1);
				continue;
			}
			if (this.i === from) this.i++;
			const node = this.node;
			first ??= [value, node];
			if (node?.kind !== "map") continue;
			const entries = value;
			if (root && map) for (const pair of node.pairs) this.merge(map, root, pair, entries);
			else [root, map] = [node, entries];
		}
		this.node = root ?? first?.[1];
		return map ?? first?.[0] ?? null;
	}
	/** Tree mode: add `pair` of a later root mapping (values in `from`) to the root. */
	merge(map, root, pair, from) {
		root.range.end = Math.max(root.range.end, pair.value?.range.end ?? pair.keyRange.end);
		if (Object.hasOwn(map, pair.key)) {
			const { start, end } = pair.keyRange;
			root.pairs.push(this.onDup(pair.key, start, end, false) ? pair : {
				key: pair.key,
				keyRange: pair.keyRange
			});
			return;
		}
		if (pair.value && Object.hasOwn(from, pair.key)) map[pair.key] = from[pair.key] ?? null;
		root.pairs.push(pair);
	}
	/** Run the read, converting thrown parse errors into diagnostics. */
	run() {
		try {
			for (let i = this.start; i < this.end; i++) {
				if (this.src.charCodeAt(i) !== 0) continue;
				const message = "null byte is not allowed in input";
				if (this.tree) this.report(new YamlError("YAML_SYNTAX", message, i, i + 1));
				else this.fail(message, i);
			}
			const value = this.read();
			if (!this.tree) return {
				value,
				diagnostics: this.diagnostics.list
			};
			const list = [...this.diagnostics.list].sort((a, b) => a.range.start - b.range.start);
			return {
				value,
				root: this.node ?? null,
				diagnostics: list
			};
		} catch (err) {
			if (!(err instanceof YamlError)) throw err;
			this.diagnostics.error(err.code, `Invalid YAML: ${err.message}.`, {
				start: err.start,
				end: err.end
			});
			if (!this.tree) return {
				value: null,
				diagnostics: this.diagnostics.list
			};
			return {
				value: null,
				root: null,
				diagnostics: this.diagnostics.list
			};
		}
	}
};
function parseYaml(src, options = {}) {
	return new YamlReader(src, options.start ?? 0, options.end ?? src.length, options.indent ?? "", new Diagnostics(), options.tree === true).run();
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/preprocess/frontmatter.js
/**
* The shared front-matter parser (DESIGN §4.1). A line scanner finds the opening `---` on the
* first line that is not blank, a `%%` comment or a whole directive (D704), and the closing `---`
* at the same indent; the YAML between them is read in place. An indented opener with no such
* closer, but a `---` at column 0 after it, starts a block that is skipped unread (D864). A `---`
* after the opening one with only blank lines before it closes the block only when no other fence
* follows it (D894, D940).
* Nothing is rewritten and every range is an offset into the original source. A byte order mark as the first character is
* skipped, not read as the fence's indent (D642).
*/
/** End of the run of horizontal whitespace (`\s` without line breaks) starting at `at`. */
function hspace(src, at) {
	let i = at;
	while (i < src.length) {
		const c = src.charCodeAt(i);
		if (c === 10 || c === 13 || !isSpace(c)) break;
		i++;
	}
	return i;
}
/** Offset after the line break at `at` (or `at` itself at the end of the source). */
function nextLine(src, at) {
	return at + newlineAt(src, at);
}
/** True when the line `[start, end)` is `indent---` plus trailing horizontal whitespace. */
function isFence(src, start, end, indent = "") {
	const dash = start + indent.length;
	return src.startsWith(indent, start) && src.startsWith("---", dash) && hspace(src, dash + 3) === end;
}
/**
* When the line at `start` is blank, a `%%` comment, or one directive closed on the same line
* with nothing after it, the offset of the next line; otherwise -1. A line that ends the
* source is never skipped: no fence can follow it.
*/
function skippableLine(src, start) {
	const first = hspace(src, start);
	const end = lineEnd(src, first);
	if (end >= src.length) return -1;
	if (end > first) {
		if (!src.startsWith("%%", first)) return -1;
		if (src.charCodeAt(first + 2) === 123) {
			const close = src.indexOf("}%%", first + 3);
			if (close === -1 || close >= end || hspace(src, close + 3) !== end) return -1;
		}
	}
	return nextLine(src, end);
}
/** Find, read and interpret the front matter at the start of `src`. */
function scanFrontMatter(src, diagnostics) {
	let lineStart = src.charCodeAt(0) === 65279 ? 1 : 0;
	for (let next; (next = skippableLine(src, lineStart)) !== -1;) lineStart = next;
	const dash = hspace(src, lineStart);
	const openEnd = lineEnd(src, dash);
	if (!isFence(src, dash, openEnd)) return {
		bodyStart: 0,
		fenceStart: 0
	};
	const indent = src.slice(lineStart, dash);
	const opener = {
		start: dash,
		end: dash + 3
	};
	const yamlStart = nextLine(src, openEnd);
	let first = yamlStart;
	let closer = -1;
	let unindented = -1;
	for (let at = yamlStart, end; at < src.length && closer <= first; at = nextLine(src, end)) {
		end = lineEnd(src, at);
		if (isFence(src, at, end, indent)) closer = at;
		else if (at === first && trimBack(src, end, at) === at) first = nextLine(src, end);
		else if (unindented === -1 && indent && isFence(src, at, end)) unindented = at;
	}
	if (closer !== -1) {
		const bodyStart = nextLine(src, lineEnd(src, closer));
		return {
			bodyStart,
			fenceStart: lineStart,
			frontMatter: interpret(src, {
				start: lineStart,
				end: bodyStart
			}, yamlStart, closer, indent, diagnostics)
		};
	}
	if (unindented !== -1) {
		diagnostics.warning("FRONT_MATTER_IGNORED", "The front matter was not read: its closing `---` needs the indent of the opening one.", opener);
		return {
			bodyStart: nextLine(src, lineEnd(src, unindented)),
			fenceStart: lineStart
		};
	}
	diagnostics.error("UNCLOSED_FRONT_MATTER", `The front matter is never closed. Add a line with ${indent ? "the same indent and " : ""}\`---\` after it.`, {
		start: src.length,
		end: src.length
	}, { related: [{
		message: "The front matter starts here.",
		range: opener
	}] });
	return {
		bodyStart: src.length,
		fenceStart: lineStart
	};
}
/**
* Offset just after a closed front-matter block whose opening `---` is at `at`, or -1.
*
* v12's `detectType` runs `matchFrontMatter` once more on the text left after the first block
* (comments, directives and leading space already gone). A second block closed at column 0 is
* stripped for detection; its keys are not read. A stray or unclosed `---` does not match, so
* detection still rejects it. The closer is the first `---` line at column 0, and a line break
* has to follow it, as v12's regex requires.
*/
function closedFrontMatterEnd(src, at) {
	const openEnd = lineEnd(src, at);
	if (!isFence(src, at, openEnd)) return -1;
	for (let line = nextLine(src, openEnd), end; line > openEnd && line < src.length; line = nextLine(src, end)) {
		end = lineEnd(src, line);
		if (isFence(src, line, end)) {
			const after = nextLine(src, end);
			return after === end ? -1 : after;
		}
	}
	return -1;
}
function interpret(src, range, yamlStart, yamlEnd, indent, diagnostics) {
	let end = yamlEnd;
	if (end > yamlStart && src.charCodeAt(end - 1) === 10) end--;
	if (end > yamlStart && src.charCodeAt(end - 1) === 13) end--;
	const yamlRange = {
		start: yamlStart,
		end
	};
	let value = indent ? void 0 : simpleConfig(src, yamlStart, end);
	if (!value) {
		const yaml = parseYaml(src, {
			start: yamlStart,
			end,
			indent
		});
		diagnostics.list.push(...yaml.diagnostics);
		value = yaml.value;
	}
	const fm = {
		range,
		yamlRange,
		data: null
	};
	if (value === null) return fm;
	if (!isYamlMap(value)) {
		diagnostics.warning("FRONT_MATTER_NOT_A_MAPPING", "The front matter should be a YAML mapping such as `title: …`; it was ignored.", yamlRange);
		return fm;
	}
	fm.data = value;
	const { title, config, displayMode } = value;
	if (title) fm.title = String(title);
	if (isYamlMap(config)) fm.config = config;
	else if (config !== void 0 && config !== null) diagnostics.warning("FRONT_MATTER_CONFIG", "The front matter `config` should be a mapping of config keys; it was ignored.", yamlRange);
	if (displayMode) {
		const cfg = fm.config ??= {};
		const gantt = cfg.gantt ??= {};
		if (isYamlMap(gantt)) gantt.displayMode = String(displayMode);
	}
	return fm;
}
export { isSeqItem as a, splitKey as c, isYamlMap as d, parseYaml as i, stripComment as l, scanFrontMatter as n, isSpaceOrBreak as o, YamlReader as r, leading as s, closedFrontMatterEnd as t, trimBlanks as u };
