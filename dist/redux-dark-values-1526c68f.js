import { n as REDUX_FONT_FAMILY } from "./fonts-8d24b6d5.js";
import { g as series, i as gitSources, r as gitPalettes } from "./base-scales-6462cded.js";
import { n as DARK_HUE_SOURCES } from "./scales-59110c49.js";
import { n as REDUX_PADDING, t as NEO_ARROWHEADS } from "./geometry-426c0602.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/redux-dark-values.js
const REDUX_DARK_BASE = {
	primaryColor: "#1f2020",
	secondaryColor: "#474949",
	tertiaryColor: "#201f1f",
	background: "#333333",
	primaryTextColor: "#e0dfdf",
	lineColor: "#cccccc",
	fontFamily: REDUX_FONT_FAMILY,
	fontSize: "14px"
};
const REDUX_DARK_TOKENS = {
	strokeWidth: 2,
	clusterStrokeWidth: 1,
	radius: 12,
	fontWeight: 600,
	spacing1: 4,
	spacing2: 8,
	spacing3: 16,
	...NEO_ARROWHEADS,
	...REDUX_PADDING,
	useGradient: false
};
const REDUX_DARK_VALUES = {
	frameBorder: "#bdbccc",
	dropShadow: "drop-shadow(4px 4px 0 rgb(255 255 255 / 0.06))",
	primaryBorderColor: "#cccccc",
	secondaryBorderColor: "#2f2f2f",
	tertiaryBorderColor: "#060606",
	secondaryTextColor: "#b9b7b7",
	tertiaryTextColor: "#dfe0e0",
	textColor: "#cccccc",
	mainBkg: "#111113",
	nodeBorder: "#ffffff",
	nodeTextColor: "#e0dfdf",
	clusterBkg: "#1e1a2e",
	clusterBorder: "#bdbccc",
	titleColor: "#dfe0e0",
	border1: "#cccccc",
	border2: "#ffffff40",
	noteBkgColor: "#fef9c3",
	noteTextColor: "#28253d",
	noteBorderColor: "#facc15",
	errorBkgColor: "#201f1f",
	errorTextColor: "#dfe0e0",
	gradientStart: "#0042eb",
	gradientStop: "#eb0042"
};
/**
* The series palette (D332) of v12 `theme-redux-dark.js` and `theme-neo-dark.js`: base's formulas.
* Entry 4 derives from the hex secondary colour, where v12 darkened its unrounded HSL one, which
* lands one step off (D333(a): v12's #2e3030). Then the tints, v12's resolved values.
*/
const REDUX_DARK_SERIES = series("primaryColor secondaryColor tertiaryColor darkenHsl(primaryColor,10%) darkenHsl(secondaryColor,10%) darkenHsl(tertiaryColor,10%) #060606 #060606 #201f20 #000000 #000000 #060606 #1f2020 #474949 #1f1f20 #474749 #1f201f #474947 #201f20 #494749");
/**
* v12 `theme-redux-dark.js` and `theme-redux-dark-color.js` derive `git0`–`git7` from
* `primaryColor` and their own secondary and tertiary steps, darkened by 25 (lightened under
* `darkMode`, with black branch labels), as `theme-base.js` does (D267).
*/
const GIT_SOURCES = gitSources(...DARK_HUE_SOURCES.slice(0, 3));
const REDUX_DARK_GIT = gitPalettes(GIT_SOURCES);
const REDUX_DARK_GIT_DARK_MODE = gitPalettes(GIT_SOURCES, "lightenHsl", "black");
export { REDUX_DARK_TOKENS as a, REDUX_DARK_SERIES as i, REDUX_DARK_GIT as n, REDUX_DARK_VALUES as o, REDUX_DARK_GIT_DARK_MODE as r, REDUX_DARK_BASE as t };
