import { n as __name } from "./chunk-Y2CYZVJY-b36c457e.js";
import { t as select } from "./d3-selection-9fe54822.js";
// node_modules/.pnpm/mermaid@12.4.1/node_modules/mermaid/dist/chunks/mermaid.core/chunk-XXDRQBXY.mjs
var getDiagramElement = /* @__PURE__ */ __name((id, securityLevel) => {
	let sandboxElement;
	if (securityLevel === "sandbox") sandboxElement = select("#i" + id);
	return (securityLevel === "sandbox" ? select(sandboxElement.nodes()[0].contentDocument.body) : select("body")).select(`[id="${id}"]`);
}, "getDiagramElement");
export { getDiagramElement as t };
