import { l as checkCssColor } from "./style-6f851805.js";
import { u as shownValue } from "./readers-92d20c5a.js";
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/codes.js
/**
* Every diagnostic and warning code sankey raises itself, one definition each. Shared codes
* (`UNEXPECTED`, `UNCLOSED_STRING`) are core's.
*/
/**
* A link on a cycle, a self-link included (D393): an error at parse, where v12's d3-sankey
* threw `circular link` at render. One per group of nodes that reach each other.
*/
const SANKEY_CYCLE = "SANKEY_CYCLE";
/**
* Values that are not a number, negative, or infinite (D394): each such link counts as 0. One
* warning per parse, listing every such row (`related`, and `astIds` for the render warning).
*/
const SANKEY_INVALID_VALUE = "SANKEY_INVALID_VALUE";
/** A value with text after its number (`1;`, `1 2`): v12's `parseFloat` read the number (D394). */
const SANKEY_VALUE_TRAILING_TEXT = "SANKEY_VALUE_TRAILING_TEXT";
/**
* A `sankey` option the layout cannot use (a length that is negative or not a number, an
* unknown alignment or label style, a value of the wrong type): the default is used. One
* warning per key per render (#503).
*/
const SANKEY_CONFIG_INVALID = "SANKEY_CONFIG_INVALID";
/**
* A `linkColor` or `nodeColors` value that fails core's colour check (spec #427 §Integration):
* dropped, and the default drawn. One warning per render, naming every dropped value (#503).
*/
const SANKEY_COLOR_INVALID = "SANKEY_COLOR_INVALID";
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/generated/config-defaults.js
/** Defaults of the `sankey` config section. */
const sankeyConfigDefaults = {
	"useMaxWidth": true,
	"width": 600,
	"height": 400,
	"linkColor": "gradient",
	"nodeAlignment": "justify",
	"showValues": true,
	"prefix": "",
	"suffix": "",
	"nodeWidth": 10,
	"nodePadding": 12,
	"labelStyle": "legacy"
};
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/config.js
/** The schema gives every key read here a default (`mermaid/src/sankey.spec.ts` pins it). */
const DEFAULTS = sankeyConfigDefaults;
/** Every value of the schema's enums: the compiler flags one missing here. */
const ALIGNMENTS = Object.keys({
	left: true,
	right: true,
	center: true,
	justify: true
});
const LABEL_STYLES = Object.keys({
	legacy: true,
	outlined: true
});
const MODES = /* @__PURE__ */ new Set([
	"gradient",
	"source",
	"target"
]);
/**
* `linkColor` as drawn: a mode, or else one colour for every link when it passes the colour
* check. Undefined when it is neither.
*/
function linkPaint(given) {
	if (typeof given !== "string") return void 0;
	return MODES.has(given) ? given : checkCssColor(given);
}
/** A finite number of 0 or more, or a string that reads as one; else undefined. */
const length = (value) => {
	let n = NaN;
	if (typeof value === "number") n = value;
	else if (typeof value === "string" && value.trim() !== "") n = Number(value);
	return Number.isFinite(n) && n >= 0 ? n : void 0;
};
const oneOf = (values) => (value) => typeof value === "string" && values.includes(value) ? value : void 0;
const ofType = (type) => (value) => typeof value === type ? value : void 0;
const LENGTH = [length, "a number of 0 or more"];
/** Each key the layout reads: how it is read, and how a warning says what it wants. */
const READERS = {
	width: LENGTH,
	height: LENGTH,
	nodeWidth: LENGTH,
	nodePadding: LENGTH,
	nodeAlignment: [oneOf(ALIGNMENTS), `one of ${ALIGNMENTS.join(", ")}`],
	showValues: [ofType("boolean"), "true or false"],
	prefix: [ofType("string"), "a string"],
	suffix: [ofType("string"), "a string"],
	labelStyle: [oneOf(LABEL_STYLES), `one of ${LABEL_STYLES.join(", ")}`],
	useMaxWidth: [ofType("boolean"), "true or false"]
};
/**
* `nodeColors`' entries that pass the colour check, and the entries dropped; undefined when
* `nodeColors` is not an object at all.
*/
function readNodeColors(given) {
	const colours = /* @__PURE__ */ new Map();
	const dropped = [];
	if (given === void 0) return {
		colours,
		dropped
	};
	if (given === null || typeof given !== "object" || Array.isArray(given)) return void 0;
	for (const [id, value] of Object.entries(given)) {
		const colour = typeof value === "string" ? checkCssColor(value) : void 0;
		if (colour) colours.set(id, colour);
		else dropped.push([`nodeColors.${id}`, shownValue(value)]);
	}
	return {
		colours,
		dropped
	};
}
/** One `SANKEY_CONFIG_INVALID`: `key` is `value`, not what it `wants`; `using` instead. */
const invalid = (key, value, wants, using) => ({
	code: SANKEY_CONFIG_INVALID,
	message: `sankey.${key} is ${shownValue(value)}, not ${wants}; using ${using}`,
	path: `sankey.${key}`
});
/**
* The layout's and the renderer's options from the resolved `sankey` section, each checked. With
* `warn`, each key that falls back warns once, and every dropped colour (`linkColor` and each
* `nodeColors` entry) is named in one `SANKEY_COLOR_INVALID`.
*/
function sankeyLayoutConfig(section, warn) {
	const s = section ?? {};
	const out = {};
	for (const key of Object.keys(READERS)) {
		const [read, wants] = READERS[key];
		const value = s[key];
		const got = value === void 0 ? void 0 : read(value);
		out[key] = got ?? DEFAULTS[key];
		if (value !== void 0 && got === void 0) warn?.(invalid(key, value, wants, `the default ${shownValue(DEFAULTS[key])}`));
	}
	const dropped = [];
	const linkColor = s.linkColor === void 0 ? void 0 : linkPaint(s.linkColor);
	if (s.linkColor !== void 0 && linkColor === void 0) dropped.push(["linkColor", shownValue(s.linkColor)]);
	const read = readNodeColors(s.nodeColors);
	if (read) dropped.push(...read.dropped);
	else warn?.(invalid("nodeColors", s.nodeColors, "an object of node colours", "none"));
	if (dropped.length > 0) warn?.({
		code: SANKEY_COLOR_INVALID,
		message: `Not a colour, so the default is drawn instead: ${dropped.map(([key, value]) => `sankey.${key} ${value}`).join(", ")}`,
		path: `sankey.${dropped[0][0]}`
	});
	return {
		...out,
		nodeColors: read?.colours ?? /* @__PURE__ */ new Map(),
		linkColor: linkColor ?? DEFAULTS.linkColor
	};
}
export { SANKEY_VALUE_TRAILING_TEXT as a, SANKEY_INVALID_VALUE as i, sankeyConfigDefaults as n, SANKEY_CYCLE as r, sankeyLayoutConfig as t };
