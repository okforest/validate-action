import { t as DEFAULT_FONT_FAMILY } from "./fonts-8d24b6d5.js";
import { d as SERIES_TINTS, g as series, h as paletteSlots, i as gitSources } from "./base-scales-6462cded.js";
import { n as CLASSIC_PADDING, t as CLASSIC_ARROWHEADS } from "./classic-geometry-f4132db8.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/classic.js
/**
* v12 `theme-default.js` derives its git palettes in the constructor, from its own colours, and
* steps them again when it calculates without recomputing them (D267): fixed lists that ignore
* the base colours, `labelTextColor` and the author's `git<n>` (drawn as given). These are the
* constructor's values, darkened by 25.
*/
const DEFAULT_GIT = gitSources("#ececff", "#ffffde", "adjustHue(#ececff, -160)").map((c) => `darkenHsl(${c}, 25%)`);
const theme = {
	name: "classic",
	dark: false,
	family: "classic",
	base: {
		primaryColor: "#ececff",
		secondaryColor: "#ffffde",
		tertiaryColor: "#f9ffec",
		background: "#ffffff",
		primaryTextColor: "#131300",
		lineColor: "#333333",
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
	values: {
		mainBkg: "#ececff",
		guideLineColor: "#333333",
		border1: "#9370db",
		primaryBorderColor: "#c7c7f1",
		secondaryBorderColor: "#eeeebc",
		tertiaryBorderColor: "#e3f1c7",
		secondaryTextColor: "#000021",
		tertiaryTextColor: "#060013",
		noteBkgColor: "#fff5ad",
		errorBkgColor: "#552222",
		errorTextColor: "#552222",
		headingTextColor: "black",
		nestedBkg: "#f0f0f0",
		scaleLabelColor: "#000000",
		mutedBkg: "#f4f4f4",
		mutedBorder: "#666666",
		lineTextColor: "#ffffff",
		textColor: "#333333",
		nodeBorder: "#9370db",
		clusterBkg: "#ffffde",
		clusterBorder: "#aaaa33",
		titleColor: "#333333",
		border2: "#aaaa33",
		noteTextColor: "#000000",
		noteBorderColor: "#aaaa33",
		canvasBkg: "#ffffff",
		canvasLineColor: "#333333",
		canvasTextColor: "#131300",
		canvasItemBkg: "#ececff",
		canvasItemBkg3: "#f9ffec",
		canvasNodeBkg: "#ececff"
	},
	rules: {
		rowBkg: "lightenHsl(primaryColor, 75%)",
		rowAltBkg: "lightenHsl(primaryColor, 1%)",
		badgeTextColor: "#000021",
		badgeBkg: "#ffffde",
		calloutTextColor: "#131300",
		calloutBkg: "#ececff",
		calloutBorder: "ifSet(primaryBorderColor, #c7c7f1)"
	},
	palettes: {
		plotColorArray: series("#ECECFF #8493A6 #FFC3A0 #DCDDE1 #B8E994 #D1A36F #C3CDE6 #FFB6C1 #496078 #F8F3E3"),
		seriesColorArray: series("#ececff #ffffde #b9ff20 #b9b9ff #ffff45 #d9ff86 #ff86ff #20ffff #ff2020 #ff20ff #20ff8f #ff5353 " + SERIES_TINTS),
		cScale: [
			"#8686ff",
			"#ffff78",
			"#d7ff86",
			"#c286ff",
			"#ff86ff",
			"#ff86c2",
			"#ff8686",
			"#ffc286",
			"#c2ff86",
			"#86ffc2",
			"#86ffff",
			"#86c2ff"
		],
		cScaleInv: [
			"#ffffb9",
			"#ababff",
			"#d0b9ff",
			"#dcffb9",
			"#b9ffb9",
			"#b9ffdc",
			"#b9ffff",
			"#b9dcff",
			"#dcb9ff",
			"#ffb9dc",
			"#ffb9b9",
			"#ffdcb9"
		],
		cScaleLabel: paletteSlots((i) => i === 0 || i === 3 ? "#ffffff" : "#000000"),
		git: DEFAULT_GIT.map((c) => `darkenHsl(${c}, 25%)`),
		gitInv: DEFAULT_GIT.map((c, i) => i ? `invert(${c})` : `darkenHsl(invert(${c}), 25%)`),
		gitBranchLabel: paletteSlots((i) => i === 0 || i === 3 ? "white" : "black", 8)
	},
	darkModePalettes: { git: DEFAULT_GIT.map((c) => `lightenHsl(${c}, 25%)`) }
};
export { theme as default };
