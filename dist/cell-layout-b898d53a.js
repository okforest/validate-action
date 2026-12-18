// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/pipeline/cell-layout.js
const cellLayout = "@mermaid-js/core/cell-layout";
/** The layout part is present only on this text render's context. */
function layoutForUnits(model, ctx, ordinary) {
	return (ctx.units["@mermaid-js/core/cell-layout"] ?? ordinary)(model, ctx);
}
export { layoutForUnits as n, cellLayout as t };
