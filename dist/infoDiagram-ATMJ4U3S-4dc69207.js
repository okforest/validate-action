import { t as selectSvgElement } from "./chunk-LLIYRDJW-67bd7951.js";
import { c as configureSvgSize } from "./chunk-QDWOWVBQ-4afa03c0.js";
import { n as log } from "./d3-selection-9fe54822.js";
import { n as __name } from "./chunk-Y2CYZVJY-b36c457e.js";
import { n as parse } from "./mermaid-parser.core-7b991795.js";
// node_modules/.pnpm/mermaid@12.4.1/node_modules/mermaid/dist/chunks/mermaid.core/infoDiagram-ATMJ4U3S.mjs
var parser = { parse: /* @__PURE__ */ __name(async (input) => {
	const ast = await parse("info", input);
	log.debug(ast);
}, "parse") };
var DEFAULT_INFO_DB = { version: "12.4.1" };
var diagram = {
	parser,
	db: { getVersion: /* @__PURE__ */ __name(() => DEFAULT_INFO_DB.version, "getVersion") },
	renderer: { draw: /* @__PURE__ */ __name((text, id, version) => {
		log.debug("rendering info diagram\n" + text);
		const svg = selectSvgElement(id);
		configureSvgSize(svg, 100, 400, true);
		svg.append("g").append("text").attr("x", 100).attr("y", 40).attr("class", "version").attr("font-size", 32).style("text-anchor", "middle").text(`v${version}`);
	}, "draw") }
};
export { diagram };
