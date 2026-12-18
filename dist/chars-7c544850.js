import "./char-codes-9925d725.js";
import { n as isDigit } from "./word-space-9a1d88ed.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/chars.js
/**
* Character classes on UTF-16 code units, as lexers read them with `charCodeAt`. Past the
* end of a string the code is NaN, which is in no class.
*/
/**
* Build a per-lexer ASCII class table: `Uint8Array(128)` where each entry is the OR of the
* flags (bit values 1, 2, 4, …, 128) of the classes that contain that character.
*
* ```ts
* const ID = 1, OP = 2;
* const T = charTable([ID, 'abcdefghijklmnopqrstuvwxyz_'], [OP, '-=.>']);
* if (hasClass(T, src.charCodeAt(i), ID)) …
* ```
*/
function charTable(...classes) {
	const table = /* @__PURE__ */ new Uint8Array(128);
	for (const [flag, chars] of classes) for (let i = 0; i < chars.length; i++) {
		const c = chars.charCodeAt(i);
		if (c > 127) throw new RangeError(`charTable: non-ASCII character ${chars[i]}`);
		table[c] = (table[c] ?? 0) | flag;
	}
	return table;
}
/** True when `code` is ASCII and has any of the bits in `flags` set in `table`. */
function hasClass(table, code, flags) {
	return code < 128 && ((table[code] ?? 0) & flags) !== 0;
}
/** A line terminator: what regex `.` does not match. */
function isLineEnd(c) {
	return c === 10 || c === 13 || c === 8232 || c === 8233;
}
function isHex(c) {
	return isDigit(c) || c >= 65 && c <= 70 || c >= 97 && c <= 102;
}
/** Decoded once at load; read-only afterwards. Pairs `[start, end]`, inclusive, sorted. */
const LETTERS = /* @__PURE__ */ unpack("4q 0 b 0 5 0 6 m 2 u 2 cp 5 b f 4 8 0 2 0 3m 4 2 1 3 3 9 0 2 2 2 0 2 j 2 2a 2 3u 9 4d a 11 3 0 8 12 21 q 6 2 1a 16 10 1 2 2q 2 0 g 1 8 1 b 2 3 0 h 0 2 t u 2g c 0 p w a 1 5 0 6 l 5 0 a 0 4 0 o o 20 0 2 a 2g 1h 4 0 j 0 8 9 g 6 2 6 6 7 3 1 3 l 2 6 2 0 4 3 4 0 h 0 e 1 2 2 f 1 k 5 5 1 3 l 2 6 2 1 2 1 2 1 w 3 2 0 k 2 h 8 2 2 2 l 2 6 2 1 2 4 4 0 j 0 g 1 10 7 3 1 3 l 2 6 2 1 2 4 4 0 v 1 2 2 g 0 i 0 2 5 4 2 2 3 4 1 2 0 2 1 4 1 4 2 4 b n 0 1h 7 2 2 2 m 2 9 2 4 4 0 r 1 7 1 10 7 2 2 2 m 2 9 2 4 4 0 x 0 2 1 g 1 j 7 2 2 2 14 3 0 h 0 i 1 p 5 6 h 4 n 2 8 2 0 3 6 1n 1b 2 1 d 6 1n 1 2 0 3 1 2 0 3 0 7 3 2 6 2 2 2 0 2 0 3 1 2 3 2 1 a 0 3 4 2 0 m 3 x 0 1s 7 2 z s 4 38 16 l 0 h 5 5 3 4 0 4 1 8 2 5 c d 0 i 11 2 0 6 0 3 16 2 98 2 3 3 6 2 0 2 3 3 14 2 3 3 w 2 3 3 6 2 0 2 3 3 e 2 1k 2 3 3 1u 12 f h 2c d h7 3 g 2 p 6 22 m c 2 3 f h f h f c 2 2 g 1f 10 0 5 0 1w 2f 9 14 2 0 6 1x b s 1g t 3 4 c 17 m 6 1l m a 1g 2b 0 2m 1a i 6 1k t e 1 b 17 r z 16 2 b z 30 3 2 3 4 1 a 5b 1t 7p 3 5 3 11 3 5 3 7 2 0 2 0 2 0 2 u 3 1g 2 6 2 0 4 2 2 6 4 3 3 5 5 c 6 2 2 6 39 0 e 0 h c 2u 0 5 0 3 9 2 0 4 4 7 0 2 0 2 0 2 3 2 a 3 3 6 4 5 0 1h 1 22k 1a 2 1a 2 3o 7 3 4 1 d 11 2 0 6 0 3 1j 8 0 h m a 6 2 6 2 6 2 6 2 6 2 6 2 6 2 6 29 0 d2 1 17 4 6 1 5 2d 7 2 2 2h 2 3 6 14 4 2l i q 1i f e9 52t 23 g5o 1g wc 1w 19 3 7g 4 f b 1 l 1a h o 9 1x 1e 8 3 2u 3 3 2 3 d a 26 9 2 2 2 3 2 m u 1f f 1d 1r 5 4 0 f r b m q s 8 1a t 0 1d 14 o 2 2 7 l m 4 0 6 1b 2 0 4 1 3 4 3 0 2 0 p 2 3 a 8 2 d 5 3 5 3 5 a 6 2 6 42 y u 8mb d m 5 1c 6it a5 3 2x 13 6 d 4 6 0 2 9 2 c 2 4 2 0 2 1 2 1 2 2z y a2 j 1r 3 1h 15 b 39 4 2 3q 11 p 7 p c 2g 4 5 3 5 3 5 3 2");
function unpack(packed) {
	const parts = packed.split(" ");
	const out = new Uint16Array(parts.length);
	let prev = 0;
	for (let i = 0; i < parts.length; i += 2) {
		const start = prev + parseInt(parts[i] ?? "", 36);
		prev = start + parseInt(parts[i + 1] ?? "", 36);
		out[i] = start;
		out[i + 1] = prev;
	}
	return out;
}
/** A non-ASCII letter that v12 flow.jison accepts in ids and text (`UNICODE_TEXT`). */
function isUnicodeLetter(c) {
	if (!(c >= 170 && c <= 65500)) return false;
	let lo = 0;
	let hi = (LETTERS.length >> 1) - 1;
	while (lo <= hi) {
		const mid = lo + hi >> 1;
		if (c < (LETTERS[mid * 2] ?? 0)) hi = mid - 1;
		else if (c > (LETTERS[mid * 2 + 1] ?? 0)) lo = mid + 1;
		else return true;
	}
	return false;
}
/**
* The end of the code point at `text[i]`: `i + 2` on a surrogate pair, else `i + 1`. A lexer
* that skips one bad character ends its error token here, so the token, and the diagnostic
* on it, never splits an astral character (an emoji) in half.
*/
function codePointEnd(text, i) {
	const hi = text.charCodeAt(i);
	if (hi < 55296 || hi > 56319) return i + 1;
	const lo = text.charCodeAt(i + 1);
	return lo >= 56320 && lo <= 57343 ? i + 2 : i + 1;
}
export { isLineEnd as a, isHex as i, codePointEnd as n, isUnicodeLetter as o, hasClass as r, charTable as t };
