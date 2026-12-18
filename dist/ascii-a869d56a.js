import { t as asciiOptions } from "./options-6d24d0e6.js";
import { n as cellWidth } from "./measurer-004ea04d.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { x as warnTextAccessibility } from "./diagram-37dcaef0.js";
import { t as TextColours } from "./labels-8494037e.js";
import { i as scaledBar, n as ChartGrid, t as ChartEmphasis } from "./chart-2d7c9dec.js";
import { n as relativeRadius } from "./curve-631bdca9.js";
// node_modules/.pnpm/@mermaid-js+diagram-radar@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-radar/dist/ascii.js
function labelCells(label) {
	return label.lines.reduce((max, runs, i) => {
		const text = runs.map((r) => r.text).join("");
		return Math.max(max, (label.indents[i] ?? 0) + cellWidth(text));
	}, 0);
}
const columnWidth = (c, capacity) => Math.max(c.headerWidth, c.digits + 1 + capacity);
/** Choose the longest common bar that fits beside the widest printed header lines. */
function barCapacity(columns, axisWidth, maxWidth) {
	if (maxWidth === void 0) return 10;
	for (let capacity = 10; capacity > 1; capacity--) if (columns.reduce((total, c) => total + 2 + columnWidth(c, capacity), axisWidth) <= maxWidth) return capacity;
	return 1;
}
function columnsOf(model, layout, ctx, colours) {
	const legend = new Map(layout.legend.map((row) => [row.index, row.label.text]));
	return layout.curves.map((drawn) => {
		const curve = model.curves[drawn.index];
		let label = legend.get(drawn.index);
		if (!label) {
			const raw = curve.markdown ? curve.label.slice(1, -1) : curve.label;
			const source = readLabel(raw, { markdown: curve.markdown }, ctx);
			label = layoutLabel(source.text, layout.fonts.legend, 1e400, ctx.measurer, {
				...source,
				...ctx.inline && { inline: ctx.inline }
			});
		}
		const digits = curve.entries.reduce((max, e) => Math.max(max, cellWidth(String(e.value))), 0);
		return {
			index: drawn.index,
			label,
			headerWidth: labelCells(label),
			digits,
			color: colours.theme(`cScale${drawn.slot}`, curve.astId)
		};
	});
}
function ascii(model, layout, ctx) {
	warnTextAccessibility(model, ctx);
	const grid = new ChartGrid(ctx.styleCells, ctx.limits.maxLayoutWork);
	const { maxWidth, charset } = asciiOptions(ctx.config);
	const colours = new TextColours(ctx);
	const columns = columnsOf(model, layout, ctx, colours);
	const emphasis = new ChartEmphasis(ctx);
	emphasis.check(model.titleAstId, layout.title?.text);
	for (const c of columns) emphasis.check(model.curves[c.index].astId, c.label);
	for (const spoke of layout.spokes) emphasis.check(spoke.ast, spoke.label.text);
	emphasis.finish();
	const axisWidth = layout.spokes.reduce((w, s) => Math.max(w, labelCells(s.label.text)), 4);
	const capacity = barCapacity(columns, axisWidth, maxWidth);
	const textInk = (ast) => colours.theme("textColor", ast);
	const top = layout.title ? grid.label(0, 0, layout.title.text, void 0, textInk(model.titleAstId)) : 0;
	if (!layout.spokes.length && !columns.length) {
		colours.finish();
		return grid.toString();
	}
	grid.write(0, top, "Axis", "axis");
	const left = [];
	let x = axisWidth + 2;
	let y = top + 1;
	for (const c of columns) {
		left.push(x);
		y = Math.max(y, grid.label(x, top, c.label, c.index, textInk(model.curves[c.index].astId)));
		x += columnWidth(c, capacity) + 2;
	}
	for (const spoke of layout.spokes) {
		const ink = textInk(spoke.ast);
		const next = grid.label(0, y, spoke.label.text, void 0, ink);
		columns.forEach((c, i) => {
			const value = model.curves[c.index].entries[spoke.index].value;
			const share = relativeRadius(value, layout.min, layout.max, 1);
			const col = left[i];
			grid.write(col, y, String(value), "label", c.index, ink ? { foreground: ink } : void 0);
			grid.write(col + c.digits + 1, y, scaledBar(share, capacity, charset), "series", c.index, c.color ? { foreground: c.color } : void 0);
		});
		y = Math.max(y + 1, next);
	}
	colours.finish();
	return grid.toString();
}
export { ascii };
