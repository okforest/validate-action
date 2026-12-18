import { i as isSpace } from "./word-space-9a1d88ed.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/scanner.js
/** First offset at or after `at` whose char code fails `pred` (or `src.length`). */
function scanWhile(src, at, pred) {
	let i = at;
	while (i < src.length && pred(src.charCodeAt(i))) i++;
	return i;
}
/** Offset of the next `\n` or `\r` at or after `at` (or `src.length`). */
function lineEnd(src, at) {
	let i = at;
	while (i < src.length) {
		const c = src.charCodeAt(i);
		if (c === 10 || c === 13) break;
		i++;
	}
	return i;
}
/** Length of the line break at `at`: 2 for `\r\n`, 1 for `\n` or `\r`, else 0. */
function newlineAt(src, at) {
	const c = src.charCodeAt(at);
	if (c === 10) return 1;
	if (c !== 13) return 0;
	return src.charCodeAt(at + 1) === 10 ? 2 : 1;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/diagnostics.js
/** Collects the diagnostics of one parse. Create one per parse. */
var Diagnostics = class {
	list = [];
	add(severity, code, message, range, extra) {
		const d = {
			severity,
			code,
			message,
			range,
			...extra
		};
		this.list.push(d);
		return d;
	}
	error(code, message, range, extra) {
		return this.add("error", code, message, range, extra);
	}
	warning(code, message, range, extra) {
		return this.add("warning", code, message, range, extra);
	}
	/**
	* Error `Expected <names>, got <found>.` with `expected` set to `names`; with a `hint`, the
	* message ends `, got <found>; <hint>.`.
	*/
	unexpected(code, range, names, found, extra, hint) {
		const why = hint ? `; ${hint}` : "";
		return this.error(code, `Expected ${formatExpected(names)}, got ${found}${why}.`, range, {
			...extra,
			expected: names
		});
	}
	get hasErrors() {
		return this.list.some((d) => d.severity === "error");
	}
};
/** `a`, `a or b`, `a, b or c`. */
function formatExpected(names) {
	if (names.length < 2) return names[0] ?? "something else";
	return `${names.slice(0, -1).join(", ")} or ${names[names.length - 1]}`;
}
/** `a`, `a and b`, `a, b and c`. */
function formatList(names) {
	if (names.length < 2) return names.join("");
	return `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;
}
/**
* Normalise a zero-width EOF range (`start === src.length && end === src.length`) so an
* end-of-text diagnostic lands at the end of the last line containing non-whitespace content
* (immediately before its line break) instead of phantom line `N + 1`, column `1` (D947).
* Empty or whitespace-only inputs clamp to `{ start: 0, end: 0 }`. Inputs without a trailing
* line break are already on the last content line and stay unchanged.
*/
function clampEofRange(src, range) {
	if (range.start !== src.length || range.end !== src.length) return range;
	let i = src.length - 1;
	while (i >= 0 && isSpace(src.charCodeAt(i))) i--;
	if (i < 0) return range.start === 0 ? range : {
		start: 0,
		end: 0
	};
	const end = lineEnd(src, i + 1);
	return end === src.length ? range : {
		start: end,
		end
	};
}
function clampRelated(src, related) {
	if (!related) return void 0;
	let next;
	for (let i = 0; i < related.length; i++) {
		const r = related[i];
		const clamped = clampEofRange(src, r.range);
		if (clamped !== r.range) {
			next ??= related.slice(0, i);
			next.push({
				...r,
				range: clamped
			});
		} else if (next) next.push(r);
	}
	return next;
}
/**
* Clamp any zero-width EOF range on `d.range` and `d.related` against `src` (D947).
* Returns `d` unchanged when no range needed clamping.
*/
function clampDiagnosticEof(src, d) {
	const range = clampEofRange(src, d.range);
	const related = clampRelated(src, d.related);
	if (range === d.range && related === void 0) return d;
	return related === void 0 ? {
		...d,
		range
	} : {
		...d,
		range,
		related
	};
}
export { formatList as a, scanWhile as c, formatExpected as i, clampDiagnosticEof as n, lineEnd as o, clampEofRange as r, newlineAt as s, Diagnostics as t };
