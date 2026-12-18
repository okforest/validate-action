import { t as DEFAULT_FONT_FAMILY } from "./fonts-8d24b6d5.js";
import { a as hueSources, n as darkenedScale, o as BASE_PLOT, s as BASE_SECONDARY, u as LABEL_SCALE } from "./base-scales-6462cded.js";
import { o as gitLabelRules } from "./scales-59110c49.js";
import { n as REDUX_PADDING, t as NEO_ARROWHEADS } from "./geometry-426c0602.js";
import { n as NEO_GIT_DARK_MODE, r as REDUX_SERIES, t as NEO_GIT } from "./redux-a721981d.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/neo.js
const SOURCES = hueSources(true, "#ececfe", "#e9e9f1", "lightenHsl(adjustHue(#ececfe, 180), 5%)");
const neo = {
	name: "neo",
	dark: false,
	family: "neo",
	base: {
		primaryColor: "#cccccc",
		secondaryColor: "#cccccc",
		tertiaryColor: "#ffffff",
		background: "#ffffff",
		primaryTextColor: "#333333",
		lineColor: "#000000",
		fontFamily: DEFAULT_FONT_FAMILY,
		fontSize: "14px"
	},
	tokens: {
		strokeWidth: 2,
		clusterStrokeWidth: 1,
		radius: 3,
		fontWeight: "normal",
		spacing1: 4,
		spacing2: 8,
		spacing3: 16,
		...NEO_ARROWHEADS,
		...REDUX_PADDING,
		useGradient: true
	},
	rules: { ...gitLabelRules(`invert(${BASE_SECONDARY})`, "#b3b3b3", BASE_SECONDARY) },
	values: {
		dropShadow: "drop-shadow(0 1px 2px rgb(0 0 0 / 0.25))",
		mainBkg: "#ffffff",
		nodeBorder: "#000000",
		primaryBorderColor: "#b3b3b3",
		secondaryBorderColor: "#b3b3b3",
		tertiaryBorderColor: "#e6e6e6",
		tertiaryTextColor: "#000000",
		titleColor: "#000000",
		noteBorderColor: "#e4db95",
		softBorder: "#b3b3b3",
		errorBkgColor: "#ffffff",
		errorTextColor: "#000000",
		gradientStart: "#0042eb",
		gradientStop: "#eb0042"
	},
	palettes: {
		plotColorArray: BASE_PLOT,
		...darkenedScale(SOURCES, 25),
		cScaleLabel: LABEL_SCALE,
		seriesColorArray: REDUX_SERIES,
		...NEO_GIT
	},
	darkModePalettes: {
		...darkenedScale(SOURCES, 75),
		...NEO_GIT_DARK_MODE
	}
};
export { neo as default };
