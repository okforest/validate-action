// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/rect.js
/**
* Rectangle helpers the custom layouts share. They are in core, not in a shared subpath of their
* own, because a new shared chunk would make every importer larger (D678).
*/
/** `r` grown by `by` on every side: a stroke's outer half, or a padding band. */
function growRect(r, by) {
	return {
		x: r.x - by,
		y: r.y - by,
		width: r.width + 2 * by,
		height: r.height + 2 * by
	};
}
export { growRect as t };
