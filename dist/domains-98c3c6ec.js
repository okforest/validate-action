// node_modules/.pnpm/@mermaid-js+diagram-cynefin@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-cynefin/dist/domains.js
/** A domain's drawn name: `complex` → `Complex` (v12 :178). */
function domainTitle(name) {
	return name.charAt(0).toUpperCase() + name.slice(1);
}
const DOMAIN_META = {
	complex: {
		model: "Probe → Sense → Respond",
		practice: "Emergent Practices"
	},
	complicated: {
		model: "Sense → Analyse → Respond",
		practice: "Good Practices"
	},
	clear: {
		model: "Sense → Categorise → Respond",
		practice: "Best Practices"
	},
	chaotic: {
		model: "Act → Sense → Respond",
		practice: "Novel Practices"
	},
	confusion: {
		model: "",
		practice: "Disorder"
	}
};
export { domainTitle as n, DOMAIN_META as t };
