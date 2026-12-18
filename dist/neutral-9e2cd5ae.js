import { t as DEFAULT_FONT_FAMILY } from "./fonts-8d24b6d5.js";
import { d as SERIES_TINTS, g as series, h as paletteSlots, l as INVERTED_SCALE } from "./base-scales-6462cded.js";
import { a as fixedGit, i as darkModeLabels, o as gitLabelRules } from "./scales-59110c49.js";
import { n as CLASSIC_PADDING, t as CLASSIC_ARROWHEADS } from "./classic-geometry-f4132db8.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/neutral.js
const theme = {
	name: "neutral",
	dark: false,
	family: "classic",
	base: {
		primaryColor: "#eeeeee",
		secondaryColor: "#fcfcfc",
		tertiaryColor: "#eeeeee",
		background: "#ffffff",
		primaryTextColor: "#111111",
		lineColor: "#666666",
		fontFamily: DEFAULT_FONT_FAMILY,
		fontSize: "16px"
	},
	tokens: {
		strokeWidth: 1,
		clusterStrokeWidth: 1,
		radius: 5,
		fontWeight: "normal",
		spacing1: 4,
		spacing2: 8,
		spacing3: 16,
		...CLASSIC_ARROWHEADS,
		...CLASSIC_PADDING,
		useGradient: false
	},
	rules: gitLabelRules("#030303", "#d4d4d4"),
	values: {
		mainBkg: "#eeeeee",
		guideLineColor: "#666666",
		border1: "#999999",
		primaryBorderColor: "#d4d4d4",
		secondaryBorderColor: "#e3e3e3",
		tertiaryBorderColor: "#d4d4d4",
		secondaryTextColor: "#030303",
		tertiaryTextColor: "#111111",
		errorBkgColor: "#552222",
		errorTextColor: "#552222",
		headingTextColor: "#333333",
		nestedBkg: "#f4f4f4",
		softBorder: "#d4d4d4",
		scaleLabelColor: "#333333",
		linkInkColor: "#333333",
		mutedBkg: "#f4f4f4",
		mutedBorder: "#666666",
		lineTextColor: "#ffffff",
		textColor: "#000000",
		nodeBorder: "#999999",
		clusterBkg: "#fcfcfc",
		clusterBorder: "#707070",
		titleColor: "#333333",
		border2: "#707070",
		noteBkgColor: "#666666",
		noteTextColor: "#ffffff",
		noteBorderColor: "#999999",
		rowBkg: "#ffffff",
		rowAltBkg: "#f4f4f4"
	},
	palettes: {
		plotColorArray: series("#EEE #6BB8E4 #8ACB88 #C7ACD6 #E8DCC2 #FFB2A8 #FFF380 #7E8D91 #FFD8B1 #FAF3E0"),
		cScale: [
			"#555555",
			"#f4f4f4",
			"#555555",
			"#bbbbbb",
			"#777777",
			"#999999",
			"#dddddd",
			"#ffffff",
			"#dddddd",
			"#bbbbbb",
			"#999999",
			"#777777"
		],
		cScaleInv: INVERTED_SCALE,
		seriesColorArray: [...paletteSlots((i) => `cScale${(i + 1) % 12}`), ...series(SERIES_TINTS)],
		cScaleLabel: paletteSlots((i) => i === 0 || i === 2 ? "cScale1" : "scaleLabelColor"),
		...fixedGit(["darkenHsl(cScale1, 25%)", ...[
			2,
			3,
			4,
			5,
			6,
			7,
			8
		].map((n) => `cScale${n}`)]),
		gitBranchLabel: paletteSlots((i) => i === 1 || i === 3 ? "white" : "#333333", 8)
	},
	darkModePalettes: { cScaleLabel: darkModeLabels({
		0: "cScale1",
		2: "cScale1"
	}) }
};
export { theme as default };
