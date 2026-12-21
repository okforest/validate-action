import { CONTRAST_LABELS, DARK_HUE_SOURCES, gitLabelRules } from "./scales-59110c49.js";
import { REDUX_DARK_BASE, REDUX_DARK_GIT, REDUX_DARK_GIT_DARK_MODE, REDUX_DARK_SERIES, REDUX_DARK_TOKENS, REDUX_DARK_VALUES } from "./redux-dark-values-1526c68f.js";
import { BASE_PLOT, darkenedScale } from "./base-scales-6462cded.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/redux-dark.js
const theme = {
	name: "redux-dark",
	dark: true,
	family: "redux",
	base: REDUX_DARK_BASE,
	tokens: REDUX_DARK_TOKENS,
	rules: { ...gitLabelRules("invert(lightenHsl(#1f2020, 16%))", "#cccccc") },
	values: REDUX_DARK_VALUES,
	palettes: {
		plotColorArray: BASE_PLOT,
		...darkenedScale(DARK_HUE_SOURCES, 25),
		cScaleLabel: CONTRAST_LABELS,
		seriesColorArray: REDUX_DARK_SERIES,
		...REDUX_DARK_GIT
	},
	darkModePalettes: {
		...darkenedScale(DARK_HUE_SOURCES, 75),
		...REDUX_DARK_GIT_DARK_MODE
	}
};
export { theme as default };
