import { t as readLabel } from "./markdown-warning-040546e1.js";
import { l as rawConfigNumber, u as shownValue } from "./readers-92d20c5a.js";
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/generated/config-defaults.js
/** Defaults of the `packet` config section. */
const packetConfigDefaults = {
	"useMaxWidth": true,
	"rowHeight": 32,
	"bitWidth": 32,
	"bitsPerRow": 32,
	"showBits": true,
	"bitOrder": "ascending",
	"paddingX": 5,
	"paddingY": 5
};
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/config.js
/** Every `PacketConfig` key: leaving one out fails to type-check. */
const KEYS = {
	rowHeight: true,
	bitWidth: true,
	bitsPerRow: true,
	showBits: true,
	bitOrder: true,
	paddingX: true,
	paddingY: true
};
const { useMaxWidth: _onlyTheRendererReadsIt, ...schemaDefaults } = packetConfigDefaults;
/**
* Whether the schema gives every key a default. The generated `PacketDiagramConfig` makes every
* key optional, so this is checked when the module loads; the config spec pins it.
*/
function hasEveryDefault(d) {
	return Object.keys(KEYS).every((k) => Reflect.get(d, k) !== void 0);
}
if (!hasEveryDefault(schemaDefaults)) throw new Error("config.schema.yaml gives a PacketDiagramConfig key no default");
/**
* `PacketDiagramConfig`'s defaults (`pnpm gen:config` from `core/schema/config.schema.yaml`, the
* plugin's `configDefaults`), less `useMaxWidth`, which only the renderer reads.
*/
const PACKET_CONFIG_DEFAULTS = Object.freeze(schemaDefaults);
/** Each length key: its smallest value, whether it must be whole, and how a message says so. */
const LENGTHS = [
	[
		"rowHeight",
		1,
		false,
		"a number of 1 or more"
	],
	[
		"bitWidth",
		1,
		false,
		"a number of 1 or more"
	],
	[
		"bitsPerRow",
		1,
		true,
		"a whole number of 1 or more"
	],
	[
		"paddingX",
		0,
		false,
		"a number of 0 or more"
	],
	[
		"paddingY",
		0,
		false,
		"a number of 0 or more"
	]
];
/** The packet options from the resolved `packet` config section, each checked. */
function packetConfig(section) {
	const given = section ?? {};
	const out = { ...PACKET_CONFIG_DEFAULTS };
	const problems = [];
	for (const [key, min, whole, wants] of LENGTHS) {
		const value = given[key];
		if (value === void 0) continue;
		const n = rawConfigNumber(value);
		if (Number.isFinite(n) && n >= min && (!whole || Number.isInteger(n))) {
			out[key] = n;
			continue;
		}
		const used = PACKET_CONFIG_DEFAULTS[key];
		problems.push({
			key,
			message: `packet.${key} is ${shownValue(value)}, not ${wants}; using the default ${used}.`
		});
	}
	if (given.showBits !== void 0) out.showBits = Boolean(given.showBits);
	if (given.bitOrder !== void 0) out.bitOrder = given.bitOrder === "descending" ? "descending" : "ascending";
	return {
		config: Object.freeze(out),
		problems
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/label-source.js
/**
* How a field label or the title is read (#1368), in SVG and in text alike. A field the parser
* marked as a markdown string is read as markdown without its backticks. The title keeps its
* quotes, so the handler finds a markdown string in it itself. A plain label with an emphasis
* pair gives the render its `MARKDOWN_NOT_READ` warning.
*/
function packetLabelSource(label, ctx) {
	if (typeof label === "string") return readLabel(label, {}, ctx);
	const markdown = label.markdown === true;
	return readLabel(markdown ? label.label.slice(1, -1) : label.label, { markdown }, ctx);
}
export { packetConfig as n, packetConfigDefaults as r, packetLabelSource as t };
