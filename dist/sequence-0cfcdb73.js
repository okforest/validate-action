import { i as armOf, o as glyphFor } from "./draw-8016fe06.js";
import { c as drawLineCells, s as dirOf } from "./diagram-37dcaef0.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/ascii/sequence.js
const openHead = (d) => d === 3 ? "(" : ")";
/** Draws a run of cells as one line; a one-cell run is a horizontal stroke. */
function drawRun(canvas, glyphs, cells, dotted) {
	const last = cells.length - 1;
	const [intoSource, intoTarget] = last > 0 ? [dirOf(cells[1], cells[0]), dirOf(cells[last - 1], cells[last])] : [3, 1];
	drawLineCells(canvas, glyphs, cells, intoSource, intoTarget, { dotted: dotted ? glyphs.dotted : void 0 });
}
/** A one-armed stub merged into the line glyph at a cell: a lifeline becomes a tee. */
function stub(canvas, glyphs, x, y, d) {
	if (canvas.get(x, y) === " ") return;
	canvas.draw(x, y, glyphFor(armOf(d, 1), glyphs));
}
const row = (x1, x2, y) => {
	const out = [];
	const step = x2 >= x1 ? 1 : -1;
	for (let x = x1; x !== x2 + step; x += step) out.push({
		x,
		y
	});
	return out;
};
const column = (x, y1, y2) => {
	const out = [];
	for (let y = y1; y <= y2; y++) out.push({
		x,
		y
	});
	return out;
};
/** Clears a rectangle's cells to spaces (what a filled SVG shape hides). */
function clear(canvas, r) {
	for (let y = r.y; y < r.y + r.height; y++) for (let x = r.x; x < r.x + r.width; x++) canvas.clear(x, y);
}
export { row as a, openHead as i, column as n, stub as o, drawRun as r, clear as t };
