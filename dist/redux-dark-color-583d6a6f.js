import { f as TAILWIND_300, g as series, h as paletteSlots, l as INVERTED_SCALE, o as BASE_PLOT, p as TAILWIND_400 } from "./base-scales-6462cded.js";
import { o as gitLabelRules } from "./scales-59110c49.js";
import { a as REDUX_DARK_TOKENS, n as REDUX_DARK_GIT, o as REDUX_DARK_VALUES, r as REDUX_DARK_GIT_DARK_MODE, t as REDUX_DARK_BASE } from "./redux-dark-values-1526c68f.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/redux-dark-color.js
const theme = {
	name: "redux-dark-color",
	dark: true,
	family: "redux",
	base: REDUX_DARK_BASE,
	tokens: REDUX_DARK_TOKENS,
	rules: { ...gitLabelRules("invert(lightenHsl(#1f2020, 16%))", "#cccccc") },
	values: {
		...REDUX_DARK_VALUES,
		seriesTextColor: "#28253d"
	},
	palettes: {
		plotColorArray: BASE_PLOT,
		borderColorArray: TAILWIND_400,
		bkgColorArray: [],
		cScale: TAILWIND_300,
		cScaleInv: INVERTED_SCALE,
		cScaleLabel: paletteSlots((i) => `darkenHsl(cScale${i}, 75%)`),
		seriesColorArray: [...paletteSlots((i) => `cScale${i}`), ...series("#701a75 #134e4a #7c2d12 #581c87 #14532d #4c1d95 #7f1d1d #713f12")],
		...REDUX_DARK_GIT
	},
	darkModePalettes: REDUX_DARK_GIT_DARK_MODE
};
export { theme as t };
