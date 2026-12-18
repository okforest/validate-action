import { n as TRIVIA } from "./cursor-394d3dd4.js";
import { t as Kind } from "./tokens-6abe55eb.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/view.js
/**
* Index-addressed access to a token stream's significant tokens, for parsers that look back
* (`i - 1`) or ahead (`i + 2`) as well as forward. {@link TokenCursor} is the forward-only form.
*/
/**
* The tokens of `stream` whose kind is not in `trivia`, in order. A stream with no trivia is
* returned as it is, without copying.
*/
function significantTokens(stream, trivia = TRIVIA) {
	let count = 0;
	for (let j = 0; j < stream.length; j++) if (trivia[stream.kind[j] ?? Kind.EOF] === 1) count++;
	if (count === 0) return stream;
	const n = stream.length - count;
	const kind = new Uint16Array(n);
	const start = new Uint32Array(n);
	const end = new Uint32Array(n);
	let o = 0;
	for (let j = 0; j < stream.length; j++) {
		const k = stream.kind[j] ?? Kind.EOF;
		if (trivia[k] === 1) continue;
		kind[o] = k;
		start[o] = stream.start[j] ?? 0;
		end[o] = stream.end[j] ?? 0;
		o++;
	}
	return {
		kind,
		start,
		end,
		length: n
	};
}
/**
* Statement-boundary recovery over a view (R-PARSE-4): the index of the first token at or after
* `i` whose kind is in `boundaries`, or the view's length when none is.
*/
function skipTo(view, i, boundaries) {
	let j = i;
	while (j < view.length && boundaries[view.kind[j] ?? Kind.EOF] !== 1) j++;
	return j;
}
export { skipTo as n, significantTokens as t };
