// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/theme/tint.js
/**
* "Tint and outline" (D909): the paint of an item that takes a palette slot in a theme whose
* per-item colour is a pale fill behind a strong outline. A diagram's theme table writes these
* rules in its family entry; a renderer never computes them.
*/
/**
* The rule for the fill of palette slot `n`: the theme's own pale fill (`bkgColorArray`) where
* it carries one, else the slot's outline colour mixed into the page at `weight` percent, which
* is what a dark theme with no pale fills shows.
*/
const slotTint = (n, weight = 16) => `slot(bkgColorArray, ${n}, mix(background, borderColorArray${n}, ${weight}%))`;
/**
* The rule for the outline of palette slot `n`: the theme's slot (a palette entry is written as
* a literal), else, in a theme of the family with no per-item colours, the node border.
*/
const slotOutline = (n) => `slot(borderColorArray, ${n}, nodeBorder)`;
export { slotTint as n, slotOutline as t };
