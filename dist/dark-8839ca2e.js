import { h as paletteSlots } from "./base-scales-6462cded.js";
import { t as DEFAULT_FONT_FAMILY } from "./fonts-8d24b6d5.js";
import { t as theme$1 } from "./redux-dark-color-583d6a6f.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/dark.js
const INK = "#e8e9f7";
const BORDER = "#8a8ff5";
const theme = {
	...theme$1,
	name: "dark",
	family: "indigo",
	base: {
		...theme$1.base,
		fontFamily: DEFAULT_FONT_FAMILY,
		background: "#13141f",
		primaryTextColor: INK,
		lineColor: INK
	},
	palettes: {
		...theme$1.palettes,
		plotColorArray: ["#7175cf", ...paletteSlots((i) => `borderColorArray${(i + 2) % 12}`)]
	},
	tokens: {
		...theme$1.tokens,
		diamondRadius: 4
	},
	values: {
		...theme$1.values,
		primaryBorderColor: BORDER,
		nodeBorder: BORDER,
		mainBkg: "#23254a",
		textColor: INK,
		nodeTextColor: INK,
		titleColor: INK
	}
};
export { theme as default };
