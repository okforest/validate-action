// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/ascii/measurer.js
const ZERO = /^[\p{M}\p{Cc}\p{Cf}]+$/u;
const EMOJI = /\p{Emoji_Presentation}|\p{Regional_Indicator}|️/u;
const WIDE = /^[ᄀ-ᅟ〈〉⺀-〾ぁ-㏿㐀-䶿一-鿿ꀀ-꓏ꥠ-꥿가-힣豈-﫿︐-︙︰-﹯＀-｠￠-￦\u{16FE0}-\u{16FE4}\u{17000}-\u{18CFF}\u{1B000}-\u{1B2FF}\u{1F200}-\u{1F2FF}\u{20000}-\u{3FFFD}]/u;
let segmenter;
/** Width in cells of one grapheme cluster. */
function graphemeWidth(cluster) {
	if (ZERO.test(cluster)) return 0;
	return EMOJI.test(cluster) || WIDE.test(cluster) ? 2 : 1;
}
const SIMPLE = /^[\x20-\x7e─-╿…]*$/;
/** `text` split into grapheme clusters with their widths. */
function graphemes(text) {
	if (SIMPLE.test(text)) return Array.from(text, (c) => ({
		text: c,
		width: 1
	}));
	segmenter ??= new Intl.Segmenter("en", { granularity: "grapheme" });
	const out = [];
	for (const { segment } of segmenter.segment(text)) out.push({
		text: segment,
		width: graphemeWidth(segment)
	});
	return out;
}
/** Width of one line of text in cells. */
function cellWidth(text) {
	let width = 0;
	for (const g of graphemes(text)) width += g.width;
	return width;
}
const METRICS = {
	ascent: 1,
	descent: 0,
	lineHeight: 1
};
/** Measures in cells, ignoring the font: each label line is one row. */
const cellMeasurer = {
	id: "cell",
	width: (text) => cellWidth(text),
	metrics: () => METRICS
};
export { cellWidth as n, graphemes as r, cellMeasurer as t };
