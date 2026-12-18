// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/word-space.js
/**
* The shared predicates preprocessing needs before a diagram is loaded. Keeping them separate
* lets the lexer tables, including the Unicode letter ranges, load with the parsers (R-PERF-8).
*/
/** Whitespace as regex `\s` sees it. */
function isSpace(c) {
	if (c < 128) return c === 32 || c >= 9 && c <= 13;
	return c === 160 || c === 5760 || c >= 8192 && c <= 8202 || c === 8232 || c === 8233 || c === 8239 || c === 8287 || c === 12288 || c === 65279;
}
function isDigit(c) {
	return c >= 48 && c <= 57;
}
/** ASCII letter. */
function isLetter(c) {
	return c >= 65 && c <= 90 || c >= 97 && c <= 122;
}
/** A character of regex `\w`. */
function isWord(c) {
	return isLetter(c) || isDigit(c) || c === 95;
}
/** Space or tab. */
function isBlank(c) {
	return c === 32 || c === 9;
}
export { isWord as a, isSpace as i, isDigit as n, isLetter as r, isBlank as t };
