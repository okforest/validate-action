import { t as DEFAULT_FONT_FAMILY } from "./fonts-8d24b6d5.js";
import { a as hueSources, d as SERIES_TINTS, g as series, h as paletteSlots, i as gitSources, n as darkenedScale, r as gitPalettes } from "./base-scales-6462cded.js";
import { o as gitLabelRules, r as classicGitLabels } from "./scales-59110c49.js";
import { n as CLASSIC_PADDING, t as CLASSIC_ARROWHEADS } from "./classic-geometry-f4132db8.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/forest.js
const GIT = gitSources("primaryColor", "secondaryColor", "ifSet(tertiaryColor, lightenHsl(#cde498, 10%))");
const theme = {
	name: "forest",
	dark: false,
	family: "classic",
	base: {
		primaryColor: "#cde498",
		secondaryColor: "#cdffb2",
		tertiaryColor: "#e1efc0",
		background: "#ffffff",
		primaryTextColor: "#321b67",
		lineColor: "#000000",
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
	rules: {
		rowAltBkg: "lightenHsl(mainBkg, 20%)",
		...gitLabelRules("#32004d", "#abb594")
	},
	values: {
		mainBkg: "#cde498",
		guideLineColor: "#000000",
		border1: "#13540c",
		primaryBorderColor: "#abb594",
		secondaryBorderColor: "#b4e599",
		tertiaryBorderColor: "#c3cab2",
		secondaryTextColor: "#32004d",
		tertiaryTextColor: "#321b67",
		noteBkgColor: "#fff5ad",
		errorBkgColor: "#552222",
		errorTextColor: "#552222",
		nestedBkg: "#f0f0f0",
		softBorder: "#a6cf47",
		frameBorder: "#326932",
		scaleLabelColor: "#000000",
		linkInkColor: "#333333",
		mutedBkg: "#f4f4f4",
		mutedBorder: "#666666",
		lineTextColor: "#ffffff",
		textColor: "#000000",
		nodeBorder: "#13540c",
		clusterBkg: "#cdffb2",
		clusterBorder: "#6eaa49",
		titleColor: "#333333",
		border2: "#6eaa49",
		noteTextColor: "#000000",
		noteBorderColor: "#6eaa49"
	},
	palettes: {
		plotColorArray: series("#CDE498 #FF6B6B #A0D2DB #D7BDE2 #F0F0F0 #FFC3A0 #7FD8BE #FF9A8B #FAF3E0 #FFF176"),
		...darkenedScale(hueSources(false, "primaryColor", "secondaryColor", "ifSet(tertiaryColor, lightenHsl(#cde498, 10%))"), 10, (c) => `adjustHue(${c}, 180)`),
		cScaleLabel: paletteSlots(() => "scaleLabelColor"),
		seriesColorArray: series("primaryColor secondaryColor tertiaryColor darkenHsl(primaryColor,30%) darkenHsl(secondaryColor,30%) darkenHsl(adjustHue(tertiaryColor,40),40%) darkenHsl(adjustHue(primaryColor,60),10%) darkenHsl(adjustHue(primaryColor,-60),10%) adjustHue(primaryColor,120) darkenHsl(adjustHue(primaryColor,60),50%) darkenHsl(adjustHue(primaryColor,-60),50%) darkenHsl(adjustHue(primaryColor,120),50%) " + SERIES_TINTS),
		...gitPalettes(GIT),
		gitBranchLabel: classicGitLabels("scaleLabelColor")
	},
	darkModePalettes: {
		...gitPalettes(GIT, "lightenHsl"),
		gitBranchLabel: classicGitLabels("scaleLabelColor")
	}
};
export { theme as default };
