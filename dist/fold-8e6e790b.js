import { d as isYamlMap, i as parseYaml } from "./frontmatter-cbd7b7ed.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/fold.js
/**
* Folding (ADR-15, #670, D796): the data of an `id@{ view: collapsed }` statement, which state
* diagrams use to fold a `mermaid` block and JSON diagrams to fold a subtree (#1527). Each type
* reports a statement that does not pass in its own words.
*/
/**
* The view `data`, the `@{ … }` of a statement as written, names when it is closed and holds
* exactly `view: <one of views>`; else `undefined`.
*/
function foldView(data, views) {
	if (!data.startsWith("@{") || !data.endsWith("}")) return void 0;
	const { value, diagnostics } = parseYaml(data.slice(1));
	if (diagnostics.some((d) => d.severity === "error") || !isYamlMap(value) || Object.keys(value).length !== 1) return void 0;
	return views.find((v) => v === value.view);
}
/** Whether `data` is closed and holds exactly `view: collapsed`. */
function isCollapsedView(data) {
	return foldView(data, ["collapsed"]) !== void 0;
}
export { isCollapsedView as n, foldView as t };
