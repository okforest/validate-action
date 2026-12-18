// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/tags-only.js
/**
* `inline` for a label that draws no inline boxes, images or links, such as a title: it finds no
* span, disables inline images and links, and keeps the render's whole-label provider (D695) and
* warnings.
*/
const tagsOnly = (inline) => inline && {
	...inline,
	extract: () => void 0,
	image: void 0,
	link: void 0
};
export { tagsOnly as t };
