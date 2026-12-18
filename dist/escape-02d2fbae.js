// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/escape.js
/** Escaping and number formatting. */
const INVALID_XML = "\\x00-\\x08\\x0b\\x0c\\x0e-\\x1f\\x7f\\ud800-\\udfff\\ufffe\\uffff";
/** Characters that `esc()` drops. A validator must reject them, so what was checked is what is written. */
const RE_INVALID_XML = new RegExp(`[${INVALID_XML}]`, "u");
const RE_NEEDS_ESC = new RegExp(`[&<>"${INVALID_XML}]`, "u");
const RE_NEEDS_ESC_ATTR = new RegExp(`[&<>"\\t\\n\\r${INVALID_XML}]`, "u");
const RE_ESC = new RegExp(`[&<>"]|[${INVALID_XML}]+`, "gu");
const RE_ESC_ATTR = new RegExp(`[&<>"\\t\\n\\r]|[${INVALID_XML}]+`, "gu");
const ESC = {
	"&": "&amp;",
	"<": "&lt;",
	">": "&gt;",
	"\"": "&quot;",
	"	": "&#9;",
	"\n": "&#10;",
	"\r": "&#13;"
};
function escapeFast(text, re) {
	let out = "";
	let from = 0;
	for (let i = 0; i < text.length; i++) {
		const c = text.charCodeAt(i);
		if (c > 62 && c < 127) continue;
		if (c < 32 || c >= 127) return text.replace(re, (m) => ESC[m] ?? "");
		const e = ESC[text[i]];
		if (e !== void 0) {
			out += text.slice(from, i) + e;
			from = i + 1;
		}
	}
	return out + text.slice(from);
}
/** Escapes text for XML text and double-quoted attribute values, dropping invalid characters. */
const esc = (text) => RE_NEEDS_ESC.test(text) ? escapeFast(text, RE_ESC) : text;
/**
* `esc()` for a double-quoted attribute value. Tab, LF and CR are written as character
* references too, since an XML reader turns them into spaces (attribute-value normalisation).
*/
const escAttr = (value) => RE_NEEDS_ESC_ATTR.test(value) ? escapeFast(value, RE_ESC_ATTR) : value;
const FRACTION = [];
for (let i = 0; i < 100; i++) FRACTION.push(i === 0 ? "" : "." + String(i).padStart(2, "0").replace(/0$/, ""));
/** Formats a finite number to at most two decimals, without trailing zeros. */
function num(value) {
	if ((value | 0) === value) return String(value);
	if (!Number.isFinite(value)) throw new RangeError(`Cannot write the number ${value} into SVG`);
	const n = Math.round(value * 100);
	if (n === 0) return "0";
	const m = n < 0 ? -n : n;
	if (m < 1e11) {
		const q = Math.floor(m / 100);
		return (n < 0 ? "-" : "") + q + FRACTION[m - q * 100];
	}
	return String(n / 100);
}
export { num as i, esc as n, escAttr as r, RE_INVALID_XML as t };
