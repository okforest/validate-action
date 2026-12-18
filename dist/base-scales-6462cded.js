// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/palettes.js
/**
* The redux colour palettes, from v12 `theme-redux-color.js` and `theme-redux-dark-color.js`
* (D151). Plain data, shared by the two colour themes; with the series palette helper (D332).
*/
/**
* A theme's `seriesColorArray` (D332), a shared input that names no diagram: entries 0–11 are its
* series colours and 12–19 its series tints (paler fills, darker in a dark theme). A diagram reads
* a slot as the theme wrote the entry, CSS included, so an entry that is a rule over the base
* colours follows them as the rule does. The values are v12 12.2.0's, which
* the oracle specs check (`packages/conformance/src/{pie,journey}/theme.spec.ts`).
*
* `entries` is the entries space-separated (a list costs the always-loaded core more), so an
* entry that is a rule is written without spaces.
*/
const series = (entries) => entries.split(" ");
/** `borderColorArray`: Tailwind-400, one per subgraph slot (fuchsia..rose). */
const TAILWIND_400 = /* @__PURE__ */ series("#e879f9 #2dd4bf #fb923c #22d3ee #4ade80 #a78bfa #f87171 #facc15 #818cf8 #a3e635 #38bdf8 #fb7185");
/** `bkgColorArray` of `redux-color`: Tailwind-50 in the same hue order. */
const TAILWIND_50 = /* @__PURE__ */ series("#fdf4ff #f0fdfa #fff7ed #ecfeff #f0fdf4 #f5f3ff #fef2f2 #fefce8 #eef2ff #f7fee7 #f0f9ff #fff1f2");
/** `cScale0`–`cScale11`: v12's fixed Tailwind-300 set (purple in slot 3, not cyan). */
const TAILWIND_300 = /* @__PURE__ */ series("#f4a8ff #46ecd5 #ffb86a #dab2ff #7bf1a8 #c4b4ff #ffa2a2 #ffdf20 #a3b3ff #bbf451 #74d4ff #ffa1ad");
/**
* The series tints, slots 12–19 (`fillType0`–`fillType7`): the primary and secondary colours and
* their ±64° and 128° turns, which every v12 classic theme recomputes from the base colours, so
* each follows an override of its base colour (D656).
*/
const SERIES_TINTS = "primaryColor secondaryColor adjustHue(primaryColor,64) adjustHue(secondaryColor,64) adjustHue(primaryColor,-64) adjustHue(secondaryColor,-64) adjustHue(primaryColor,128) adjustHue(secondaryColor,128)";
/**
* The series entries a theme leaves out (D332): v12 `theme-base.js`'s pie and journey colours,
* derived from the base colours. Slots 0–11 are its `pie1`–`pie12` (the three base colours, khroma
* `darken` by 10, then hue turns of `primaryColor`), 12–19 its `fillType0`–`fillType7`
* (`SERIES_TINTS`). So a theme with only base colours and a family draws every series diagram, its
* seed pair being `primaryColor` and `secondaryColor`. Every built-in theme writes all twenty
* entries itself.
*/
const BASE_SERIES = /* @__PURE__ */ series("primaryColor secondaryColor tertiaryColor darkenHsl(primaryColor,10%) darkenHsl(secondaryColor,10%) darkenHsl(tertiaryColor,10%) darkenHsl(adjustHue(primaryColor,60),10%) darkenHsl(adjustHue(primaryColor,-60),10%) adjustHue(primaryColor,120) darkenHsl(adjustHue(primaryColor,60),20%) darkenHsl(adjustHue(primaryColor,-60),20%) darkenHsl(adjustHue(primaryColor,120),10%) primaryColor secondaryColor adjustHue(primaryColor,64) adjustHue(secondaryColor,64) adjustHue(primaryColor,-64) adjustHue(secondaryColor,-64) adjustHue(primaryColor,128) adjustHue(secondaryColor,128)");
/**
* The chart series palette `plotColorArray` (D381), a shared input that names no diagram: v12
* theme-base's ten chart colours, as written. `base`, the redux themes and `neo` carry it as v12
* does, and a theme that leaves the palette out reads it (D545).
*/
const BASE_PLOT = /* @__PURE__ */ series("#FFF4DD #FFD8B1 #FFA07A #ECEFF1 #D6DBDF #C3E0A8 #FFB6A4 #FFD74D #738FA7 #FFFFF0");
/** One palette entry per slot (12, v12's `THEME_COLOR_LIMIT`, D258; 8 for the git palettes). */
const paletteSlots = (entry, length = 12) => Array.from({ length }, (_, i) => entry(i));
/**
* v12 `theme-base.js`'s `secondaryColor`, a hue turn of `primaryColor` unless the author sets it:
* what the shared rules (`LIGHT_RULES`) derive the commit labels from (the text is its inverse),
* as `neo` and the light redux themes do.
*/
const BASE_SECONDARY = "ifSet(secondaryColor, adjustHue(primaryColor, -120))";
/** `cScaleInv` as v12 derives it from a fixed `cScale`: `invert(cScale<n>)`. */
const INVERTED_SCALE = /* @__PURE__ */ paletteSlots((i) => `invert(cScale${i})`);
/**
* `cScaleLabel` as most v12 themes derive it: v12's `scaleLabelColor`, a shared label ink, not
* a sequence variable (D334).
*/
const LABEL_SCALE = /* @__PURE__ */ paletteSlots(() => "scaleLabelColor");
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/base-scales.js
/**
* Base scale and git palette builders shared between the fallback derivation (`baseScalesFor`,
* read by `palette-source.ts` in core) and the lazily loaded theme specs (`scales.ts`). Kept
* separate from `scales.ts` so the lazy-theme-only rules stay out of the always-loaded core chunk.
*/
/** v12's hue steps from the primary colour for slots 3–11 (khroma `adjust(…, { h })`). */
const HUE_STEPS = [
	30,
	60,
	90,
	120,
	150,
	210,
	270,
	300,
	330
];
/**
* The colours v12 starts its `cScale` from: the primary, secondary and tertiary colours, then
* the primary turned by each hue step. With `lightSlot8` slot 8 is also lightened by 150
* (`adjust(…, { h: 210, l: 150 })`, base and the neo and redux themes), which keeps its hue.
* Each argument is a rule.
*/
function hueSources(lightSlot8, primary = "primaryColor", secondary = "secondaryColor", tertiary = "tertiaryColor") {
	return [
		primary,
		secondary,
		tertiary,
		...HUE_STEPS.map((h) => h === 210 && lightSlot8 ? `lightenHsl(adjustHue(${primary}, ${h}), 100%)` : `adjustHue(${primary}, ${h})`)
	];
}
/**
* v12's derived `cScale` and `cScaleInv` (`theme-base.js` and the themes that copy it): each
* source darkened by `step` points of HSL lightness, and its inverse (`invert`, or `inverse`).
* v12 darkens an author's `cScale<n>` too before it derives the inverse, then draws the
* author's colour as given; `ifSet` keeps both.
*/
function darkenedScale(sources, step, inverse = (c) => `invert(${c})`) {
	return {
		cScale: sources.map((c) => `darkenHsl(${c}, ${step}%)`),
		cScaleInv: sources.map((c, i) => inverse(`darkenHsl(ifSet(cScale${i}, ${c}), ${step}%)`))
	};
}
/**
* The colours v12 starts its `git0`–`git7` from (D267): the primary, secondary and tertiary
* colours, then the primary turned by −30, −60, −90, 60 and 120 degrees. Each argument is a rule.
*/
const gitSources = (p, s, t) => [
	p,
	s,
	t,
	...[
		-30,
		-60,
		-90,
		60,
		120
	].map((h) => `adjustHue(${p}, ${h})`)
];
/**
* v12's `git`, `gitInv` and `gitBranchLabel` (`theme-base.js` and the themes that copy it): each
* source darkened by 25 points of HSL lightness (`lightenHsl` under `darkMode`), the inverse of
* that step, and one label rule in every slot (v12's `labelTextColor`, the label ink
* `scaleLabelColor`, D334). v12 steps an author's `git<n>` too before it inverts
* it, then draws the author's colour as given; `ifSet` keeps both.
*/
const gitPalettes = (sources, step = "darkenHsl", label = "scaleLabelColor") => ({
	git: sources.map((c) => `${step}(${c}, 25%)`),
	gitInv: sources.map((c, i) => `invert(${step}(ifSet(git${i}, ${c}), 25%))`),
	gitBranchLabel: sources.map(() => label)
});
let baseScales;
/**
* The `cScale`, `cScaleInv`, `cScaleLabel`, `git`, `gitInv` and `gitBranchLabel` a theme spec
* leaves out, as v12 `theme-base.js` derives them, over the theme's own base colours: hue steps
* darkened by 25 (75 under `darkMode`), git darkened by 25 (lightened under `darkMode`, with
* black branch labels). So a theme with only base colours and a family draws every palette
* reader, as `BASE_SERIES` does for the series (D332). Keyed by `darkMode` (the author's, as
* `darkModePalettes` are), never by a theme's name (D331). Every built-in theme writes all six
* itself. Built on the first read, so a page whose themes write them never builds the rules.
*/
function baseScalesFor(darkMode) {
	if (!baseScales) {
		const hues = hueSources(true);
		const git = gitSources("primaryColor", "secondaryColor", "tertiaryColor");
		baseScales = [{
			...darkenedScale(hues, 25),
			cScaleLabel: LABEL_SCALE,
			...gitPalettes(git)
		}, {
			...darkenedScale(hues, 75),
			cScaleLabel: LABEL_SCALE,
			...gitPalettes(git, "lightenHsl", "black")
		}];
	}
	return baseScales[darkMode ? 1 : 0];
}
export { hueSources as a, BASE_SERIES as c, SERIES_TINTS as d, TAILWIND_300 as f, series as g, paletteSlots as h, gitSources as i, INVERTED_SCALE as l, TAILWIND_50 as m, darkenedScale as n, BASE_PLOT as o, TAILWIND_400 as p, gitPalettes as r, BASE_SECONDARY as s, baseScalesFor as t, LABEL_SCALE as u };
