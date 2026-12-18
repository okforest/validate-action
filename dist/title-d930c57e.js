// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/title.js
/** Whether the group's title sits in its bottom padding. */
function titleLow(g) {
	return g.titlePosition?.startsWith("bottom") === true;
}
/** How the title is aligned: -1 at the left, 1 at the right, 0 centred or as the engine does. */
function titleAlign(g) {
	if (g.titlePosition?.endsWith("left")) return -1;
	return g.titlePosition?.endsWith("right") ? 1 : 0;
}
/**
* The centre of a group's title in the frame `x0…x1`, `y0…y1`: `drop` in from the border of the
* title's side, and for a title at the left or right, `inset` in from that border.
*/
function titlePoint(g, [x0, y0, x1, y1], drop, inset) {
	const side = titleAlign(g);
	const reach = (x1 - x0) / 2 - inset - (g.title?.width ?? 0) / 2;
	return {
		x: (x0 + x1) / 2 + side * reach,
		y: titleLow(g) ? y1 - drop : y0 + drop
	};
}
export { titleLow as n, titlePoint as r, titleAlign as t };
