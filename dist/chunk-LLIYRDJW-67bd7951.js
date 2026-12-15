import { b as getConfig2 } from "./chunk-QDWOWVBQ-4afa03c0.js";
import { n as __name } from "./chunk-Y2CYZVJY-b36c457e.js";
import { t as select } from "./d3-selection-9fe54822.js";
// node_modules/.pnpm/mermaid@12.4.1/node_modules/mermaid/dist/chunks/mermaid.core/chunk-LLIYRDJW.mjs
var selectSvgElement = /* @__PURE__ */ __name((id) => {
	const { securityLevel } = getConfig2();
	let root = select("body");
	if (securityLevel === "sandbox") {
		const doc = select(`#i${id}`).node()?.contentDocument ?? document;
		root = select(doc.body);
	}
	return root.select(`#${id}`);
}, "selectSvgElement");
export { selectSvgElement as t };
