import { t as Diagnostics } from "./diagnostics-03673152.js";
import { a as isWord, i as isSpace } from "./word-space-9a1d88ed.js";
import { n as scanFrontMatter } from "./frontmatter-cbd7b7ed.js";
const UNSAFE_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
const DIRECTIVE_KINDS = /* @__PURE__ */ new Map([
	["init", "init"],
	["initialize", "init"],
	["wrap", "wrap"]
]);
function isJsonSpace(c) {
	return c === 32 || c === 9 || c === 10 || c === 13;
}
/** Find and read every directive in `src` from `from` on, adding each to `out`. */
function scanDirectives(src, from, diagnostics, out) {
	let close = 0;
	let at = src.indexOf("%%{", from);
	while (at !== -1) {
		if (close >= 0 && close < at + 3) close = src.indexOf("}%%", at + 3);
		const directive = read(src, at, close, diagnostics);
		if (directive) out.push(directive);
		at = src.indexOf("%%{", directive ? directive.range.end : at + 3);
	}
}
/** The offset after the whitespace (regex `\s*`) at `i`. */
function spaces(src, i) {
	while (isSpace(src.charCodeAt(i))) i++;
	return i;
}
/** The offset after the word characters (regex `\w*`) at `i`. */
function wordEnd(src, i) {
	while (isWord(src.charCodeAt(i))) i++;
	return i;
}
/**
* Read the directive opened at `open`, if it has a name: v12's `directiveRegex` needs a word
* after `%%{` and blanks, and anything else stays text. A `}%%` is neither blank nor a word, so
* no run below passes one.
*
* `close` is the offset of the directive's `}%%`, or -1 when nothing closes it. Then it ends
* where v12's regex ended it: after the word that follows the name, or else at a line or
* paragraph separator (U+2028, U+2029: the only line ends `.` stops at, once v12's `cleanupText`
* has made every other one `\n`) or the end of the text, and in both cases after the whitespace
* behind that.
*/
function read(src, open, close, diagnostics) {
	const nameStart = spaces(src, open + 3);
	const nameEnd = wordEnd(src, nameStart);
	if (nameEnd === nameStart) return void 0;
	let a = spaces(src, nameEnd);
	if (src.charCodeAt(a) === 58) a = spaces(src, a + 1);
	let b = close;
	let end = close + 3;
	if (close < 0) {
		diagnostics.warning("UNCLOSED_DIRECTIVE", "This directive is never closed, so it takes the text after it. Add `}%%`.", {
			start: open,
			end: open + 3
		});
		b = wordEnd(src, a);
		if (b === a) while (b < src.length && src.charCodeAt(b) >>> 1 !== 4116) b++;
		end = spaces(src, b);
	}
	const name = src.slice(nameStart, nameEnd);
	const directive = {
		kind: DIRECTIVE_KINDS.get(name) ?? "other",
		name,
		range: {
			start: open,
			end
		}
	};
	while (b > a && isSpace(src.charCodeAt(b - 1))) b--;
	if (b <= a) return directive;
	directive.argsRange = {
		start: a,
		end: b
	};
	if (wordEnd(src, a) === b) {
		directive.args = src.slice(a, b);
		return directive;
	}
	try {
		directive.args = new JsonReader(src, b, name, diagnostics).parse(a);
	} catch (err) {
		if (!(err instanceof JsonError)) throw err;
		if (close >= 0) diagnostics.warning(err.code, err.message, {
			start: err.at,
			end: err.at + 1
		});
	}
	return directive;
}
var JsonError = class {
	code;
	message;
	at;
	constructor(code, message, at) {
		this.code = code;
		this.message = message;
		this.at = at;
	}
};
const ESCAPES = {
	"\"": "\"",
	"'": "\"",
	"\\": "\\",
	"/": "/",
	b: "\b",
	f: "\f",
	n: "\n",
	r: "\r",
	t: "	"
};
/**
* Strict JSON, with one v12 quirk kept: `'` and `"` are the same quote character, so a string
* may open and close with either. Duplicate keys keep the last value, as `JSON.parse` does.
*/
var JsonReader = class {
	src;
	end;
	name;
	diagnostics;
	unsafe = [];
	constructor(src, end, name, diagnostics) {
		this.src = src;
		this.end = end;
		this.name = name;
		this.diagnostics = diagnostics;
	}
	parse(a) {
		const [value, next] = this.value(a, 1);
		if (next < this.end) this.fail("unexpected text after the value", this.skip(next));
		for (const [key, at] of this.unsafe) this.diagnostics.warning("DIRECTIVE_UNSAFE_KEY", `The key \`${key}\` is not allowed and was ignored.`, {
			start: at,
			end: at + key.length + 2
		});
		return value;
	}
	fail(detail, at, code = "INVALID_DIRECTIVE") {
		throw new JsonError(code, `The \`${this.name}\` directive is not valid JSON: ${detail}.`, at);
	}
	got(at) {
		return at >= this.end ? "the end of the directive" : `\`${this.src[at] ?? ""}\``;
	}
	skip(at) {
		while (at < this.end && isJsonSpace(this.src.charCodeAt(at))) at++;
		return at;
	}
	isQuote(at) {
		const c = this.src.charCodeAt(at);
		return at < this.end && (c === 34 || c === 39);
	}
	value(at, depth) {
		at = this.skip(at);
		const s = this.src;
		const c = s[at];
		if (at < this.end && (c === "{" || c === "[")) {
			if (depth > 64) this.fail(`nesting is deeper than 64 levels`, at, "DIRECTIVE_TOO_DEEP");
			return c === "{" ? this.object(at, depth) : this.array(at, depth);
		}
		if (this.isQuote(at)) return this.string(at);
		for (const [word, value] of [
			["true", true],
			["false", false],
			["null", null]
		]) if (s.startsWith(word, at) && at + word.length <= this.end) return [value, at + word.length];
		if (c === "-" || c !== void 0 && c >= "0" && c <= "9") return this.number(at);
		return this.fail(`expected a value, got ${this.got(at)}`, at);
	}
	object(open, depth) {
		const out = {};
		let at = this.skip(open + 1);
		if (this.src[at] === "}" && at < this.end) return [out, at + 1];
		for (;;) {
			at = this.skip(at);
			if (!this.isQuote(at)) this.fail(`expected a string key, got ${this.got(at)}`, at);
			const keyAt = at;
			let key;
			[key, at] = this.string(at);
			at = this.skip(at);
			if (this.src[at] !== ":" || at >= this.end) this.fail(`expected \`:\`, got ${this.got(at)}`, at);
			let value;
			[value, at] = this.value(at + 1, depth + 1);
			if (UNSAFE_KEYS.has(key)) this.unsafe.push([key, keyAt]);
			else out[key] = value;
			at = this.skip(at);
			const c = at < this.end ? this.src[at] : void 0;
			if (c === "}") return [out, at + 1];
			if (c !== ",") this.fail(`expected \`,\` or \`}\`, got ${this.got(at)}`, at);
			at++;
		}
	}
	array(open, depth) {
		const out = [];
		let at = this.skip(open + 1);
		if (this.src[at] === "]" && at < this.end) return [out, at + 1];
		for (;;) {
			let value;
			[value, at] = this.value(at, depth + 1);
			out.push(value);
			at = this.skip(at);
			const c = at < this.end ? this.src[at] : void 0;
			if (c === "]") return [out, at + 1];
			if (c !== ",") this.fail(`expected \`,\` or \`]\`, got ${this.got(at)}`, at);
			at++;
		}
	}
	string(open) {
		const s = this.src;
		let out = "";
		let at = open + 1;
		let run = at;
		for (;;) {
			if (at >= this.end) this.fail("the string is never closed", open);
			const c = s.charCodeAt(at);
			if (c === 34 || c === 39) return [out + s.slice(run, at), at + 1];
			if (c === 10 || c === 13) this.fail("line breaks in strings must be written as `\\n`", at);
			if (c < 32) this.fail("control characters in strings must be escaped", at);
			if (c !== 92) {
				at++;
				continue;
			}
			out += s.slice(run, at);
			const e = s[at + 1] ?? "";
			if (e === "u") {
				const hex = s.slice(at + 2, at + 6);
				if (at + 6 > this.end || !/^[0-9a-fA-F]{4}$/.test(hex)) this.fail("`\\u` needs four hex digits", at);
				out += String.fromCharCode(parseInt(hex, 16));
				at += 6;
			} else if (e in ESCAPES && at + 1 < this.end) {
				out += ESCAPES[e];
				at += 2;
			} else this.fail("unknown escape sequence", at);
			run = at;
		}
	}
	number(start) {
		const s = this.src;
		const digits = (at) => {
			while (at < this.end && s.charCodeAt(at) >= 48 && s.charCodeAt(at) <= 57) at++;
			return at;
		};
		let at = start;
		if (s[at] === "-") at++;
		const intStart = at;
		if (s[at] === "0") at++;
		else at = digits(at);
		if (at === intStart || at > this.end) this.fail("expected a digit", at);
		if (s[at] === "." && at < this.end) {
			const frac = digits(at + 1);
			if (frac === at + 1) this.fail("expected a digit", frac);
			at = frac;
		}
		if ((s[at] === "e" || s[at] === "E") && at < this.end) {
			at++;
			if ((s[at] === "+" || s[at] === "-") && at < this.end) at++;
			const exp = digits(at);
			if (exp === at) this.fail("expected a digit", at);
			at = exp;
		}
		return [Number(s.slice(start, at)), at];
	}
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/preprocess/preprocess.js
/**
* Preprocess (DESIGN §4.1, D67, R-COMPAT-6): find the front matter and the `%%{…}%%`
* directives and read them, without rewriting the source. There is no SourceMap: the body,
* the front matter, the directives and every diagnostic are ranges into the original text.
* `%%` comments, CRLF and entities are left to the lexers and label parsers.
*/
/** Preprocess one diagram source. Linear in its length; never throws on any input. */
function preprocess(src) {
	const diagnostics = new Diagnostics();
	const { bodyStart, fenceStart, frontMatter } = scanFrontMatter(src, diagnostics);
	const directives = [];
	src.slice(0, fenceStart).replace(/^\s*%%\{.*/gm, (line, at) => {
		scanDirectives(src.slice(0, at + line.length), at, diagnostics, directives);
		return line;
	});
	scanDirectives(src, bodyStart, diagnostics, directives);
	const result = {
		bodyStart,
		directives,
		diagnostics: diagnostics.list
	};
	if (frontMatter) result.frontMatter = frontMatter;
	return result;
}
export { preprocess as t };
