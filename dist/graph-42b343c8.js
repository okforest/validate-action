import { L as opposite, S as writeLabel, r as cellRect } from "./diagram-37dcaef0.js";
import { t as drawBox } from "./draw-8016fe06.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/ascii/graph.js
/**
* What the text renderers of the graph diagrams (flowchart, agentflow, ER) share (DESIGN §6.3,
* D76): group frames with their titles, edge labels, a label centred in its box, and whether a
* line ends on a group's frame. How a label is written is the diagram's (a parameter).
*/
/** {@link writeLabel} with a list item's marker as the glyph set has it (ASCII has no `•`). */
const listWriter = (glyphs) => (canvas, label, x, y, width) => writeLabel(canvas, label, x, y, width, glyphs.name === "ascii" ? "-" : void 0);
function groupTitleRect(title, label) {
	return cellRect({
		...title,
		width: label.width,
		height: Math.max(label.height, 1)
	});
}
const CONNECTOR = Object.freeze({ role: "connector" });
/** A marker reached from inside a frame points back into that frame. */
function drawMarkers(canvas, glyphs, ends, layout, gaps, glyph) {
	clearGaps(canvas, glyphs, gaps);
	const framed = (end) => onFrame(layout, end);
	for (const end of ends) {
		const head = glyph(glyphs, framed(end) ? {
			...end,
			into: opposite(end.into)
		} : end);
		if (!head) continue;
		canvas.set(end.cell.x, end.cell.y, head, 1, end.owner ?? CONNECTOR);
	}
	return framed;
}
/**
* Draws each group's frame, in the order given (outermost first), its title on the top border.
* Returns the cell either side of each title, for {@link clearGaps}: `gapsOf` says which cells
* those are, the ones beside the title's block when absent.
*/
function drawFrames(canvas, glyphs, groups, layout, write, gapsOf = blockGaps) {
	const gaps = [];
	for (const g of groups) {
		const box = layout.groups.get(g.id);
		if (!box) continue;
		drawBox(canvas, glyphs, cellRect(box));
		if (g.label.width === 0) continue;
		const at = groupTitleRect(box.title, g.label);
		write(canvas, g.label, at.x, at.y, at.width, g.style);
		gaps.push(...gapsOf(g.label, at));
	}
	return gaps;
}
/** The cell either side of a title's whole block. */
function blockGaps(_label, at) {
	return [{
		x: at.x - 1,
		y: at.y
	}, {
		x: at.x + at.width,
		y: at.y
	}];
}
/** A space either side of a title, where the border is still plain (`┌─ one ───┐`). */
function clearGaps(canvas, glyphs, gaps) {
	for (const { x, y } of gaps) if (canvas.get(x, y) === glyphs.solid.h) canvas.clear(x, y);
}
/** Writes each edge's label where the layout put it, over a blank patch a cell wider each side. */
function drawEdgeLabels(canvas, edges, layout, write) {
	for (const e of edges) {
		const at = layout.edges.get(e.id)?.label;
		if (!at || e.label.width === 0) continue;
		const r = cellRect({
			...at,
			width: e.label.width,
			height: Math.max(e.label.height, 1)
		});
		for (let y = r.y; y < r.y + r.height; y++) for (let x = r.x - 1; x <= r.x + r.width; x++) canvas.clear(x, y);
		write(canvas, e.label, r.x, r.y, r.width, e.style);
	}
}
/** Writes a label inside the border of box `r`; a box grown past its label keeps it centred (D140). */
function writeBoxLabel(canvas, label, r, write, style) {
	const top = r.y + Math.floor((r.height - label.lines.length) / 2);
	write(canvas, label, r.x + 1, top, r.width - 2, style);
}
/**
* Whether a line's end is on the frame of the group it ends at: an edge between a group and its
* own member. The line already joins the border there, so there is no tee to add, and it
* reaches the frame from inside the group, so a marker there points the other way.
*/
function onFrame(layout, end) {
	const g = layout.groups.get(end.at);
	if (!g) return false;
	const r = cellRect(g);
	const { x, y } = end.cell;
	const inX = x >= r.x && x < r.x + r.width;
	const inY = y >= r.y && y < r.y + r.height;
	return inX && (y === r.y || y === r.y + r.height - 1) || inY && (x === r.x || x === r.x + r.width - 1);
}
export { groupTitleRect as a, writeBoxLabel as c, drawMarkers as i, drawEdgeLabels as n, listWriter as o, drawFrames as r, onFrame as s, clearGaps as t };
