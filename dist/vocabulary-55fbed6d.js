// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/vocabulary.js
/**
* Palettes (D151, D152, D258, D267): lists of colours a theme carries as data. `themeVariables`
* replaces a whole list (an array of colours, or a comma-separated string), and v12's numbered
* names (`cScale0`–`cScale11`, `cScaleInv<n>`, `cScaleLabel<n>`, `git0`–`git7`, `gitInv<n>`,
* `gitBranchLabel<n>`) replace one entry of the palette they name. Palettes are read as literal
* colours, not CSS variables.
*/
const PALETTE_VARIABLES = [
	"borderColorArray",
	"bkgColorArray",
	"cScale",
	"cScaleInv",
	"cScaleLabel",
	"seriesColorArray",
	"plotColorArray",
	"git",
	"gitInv",
	"gitBranchLabel"
];
/**
* A rule's read of one palette entry: any palette's name and a slot number with no leading zero
* (`bkgColorArray2`, `seriesColorArray19`, D332). Group 1 is the palette, group 2 the slot.
*/
const PALETTE_SLOT = new RegExp(`^(${PALETTE_VARIABLES.join("|")})(0|[1-9]\\d?)$`);
export { PALETTE_VARIABLES as n, PALETTE_SLOT as t };
