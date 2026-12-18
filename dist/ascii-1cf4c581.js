import { t as Canvas } from "./canvas-031b2f54.js";
import { r as drawText } from "./draw-8016fe06.js";
// node_modules/.pnpm/@mermaid-js+diagram-info@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-info/dist/ascii.js
/** The info diagram's `ascii` hook (DESIGN §12.1): `v<version>`, no trailing spaces. */
function ascii(_model, layout, ctx) {
	const canvas = new Canvas(0, 0, ctx.styleCells);
	drawText(canvas, 0, 0, layout.text);
	canvas.ownership?.finish(0, 0, []);
	return canvas.toString();
}
export { ascii };
