import { n as __name } from "./chunk-Y2CYZVJY-b36c457e.js";
// node_modules/.pnpm/mermaid@12.4.1/node_modules/mermaid/dist/chunks/mermaid.core/chunk-3BJB4PZV.mjs
var wouldCreateContainmentCycle = /* @__PURE__ */ __name((childId, parentId, getParentId) => {
	const visited = /* @__PURE__ */ new Set();
	let currentId = parentId;
	while (currentId !== void 0 && !visited.has(currentId)) {
		if (currentId === childId) return true;
		visited.add(currentId);
		currentId = getParentId(currentId);
	}
	return false;
}, "wouldCreateContainmentCycle");
export { wouldCreateContainmentCycle as t };
