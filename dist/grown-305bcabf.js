// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/layout/grown.js
/** How much larger than measured a box must be to count as grown, so that rounding is not. */
const EPSILON = .01;
/**
* The size the node is drawn at in `box`, a layout's box for a node `measured` in size. A box
* that is no larger than measured on an axis leaves that axis alone.
*/
function grownBox(measured, box) {
	const width = box && box.width > measured.width + EPSILON ? box.width : measured.width;
	const height = box && box.height > measured.height + EPSILON ? box.height : measured.height;
	return {
		width,
		height,
		dx: (width - measured.width) / 2,
		dy: (height - measured.height) / 2
	};
}
export { grownBox as t };
