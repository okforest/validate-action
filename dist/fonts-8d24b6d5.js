// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/fonts.js
/**
* The default font stack of every built-in theme except the four redux themes, and of the
* `fontFamily` config (D895, amended by D929): fonts with Arial's advances, Arimo first,
* measured with one table.
*/
const DEFAULT_FONT_FAMILY = "Arimo, Arial, \"Liberation Sans\", Helvetica, sans-serif";
/**
* The font stack of the four redux themes (D929, mermaid-js/mermaid#9230, amends D895): Recursive,
* as in v12, then the default stack. A browser measures the font it draws with; in Node the
* measurer takes the first family with a table, so without `mermaid/fonts/recursive.json` in
* `fontTables` it measures with the Arimo table, and the site brings the font.
*/
const REDUX_FONT_FAMILY = `"Recursive Variable", Recursive, ${DEFAULT_FONT_FAMILY}`;
/** `text` without its trailing semicolons. A scan, as `/;+$/` retries a run from each position. */
function trimSemicolons(text) {
	let end = text.length;
	while (text[end - 1] === ";") end--;
	return text.slice(0, end);
}
const clean = (stack) => stack === void 0 ? "" : trimSemicolons(stack.trim()).trim();
/**
* The font family to draw and measure with. The `--mermaid-fontFamily` CSS variable comes
* first, because the SVG draws with it when the page sets it; then the `fontFamily` config;
* then the default stack (D895).
*/
function resolveFontFamily(fontFamily, cssVariable) {
	return clean(cssVariable) || clean(fontFamily) || "Arimo, Arial, \"Liberation Sans\", Helvetica, sans-serif";
}
/** Lower-case family names of a CSS font-family stack, without quotes. */
function familyNames(stack) {
	return stack.split(",").map((name) => trimSemicolons(name.trim()).replace(/^(['"])(.*)\1$/, "$2").trim().toLowerCase()).filter((name) => name !== "");
}
export { resolveFontFamily as i, REDUX_FONT_FAMILY as n, familyNames as r, DEFAULT_FONT_FAMILY as t };
