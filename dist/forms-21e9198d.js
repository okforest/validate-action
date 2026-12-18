// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/ascii/forms.js
const rounded = () => ({ form: "rounded" });
/** The same mark at the middle of each side. */
const sideMarks = (mark) => ({
	top: mark,
	right: mark,
	bottom: mark,
	left: mark
});
const FORMS = /* @__PURE__ */ new Map([
	["rect", () => ({})],
	["rounded", rounded],
	["stadium", rounded],
	["circle", rounded],
	["ellipse", rounded],
	["diam", (g) => ({ marks: sideMarks(g.name === "unicode" ? "◇" : "*") })],
	["hex", () => ({ marks: {
		left: "<",
		right: ">"
	} })],
	["fr-rect", () => ({ form: "double-side" })],
	["cyl", () => ({ form: "caps" })],
	["collapsedGroup", () => ({ marker: "+" })]
]);
/** The box options a shape is drawn with, or undefined when it has no text form of its own. */
function boxForm(shape, glyphs) {
	return FORMS.get(shape)?.(glyphs);
}
export { boxForm as t };
