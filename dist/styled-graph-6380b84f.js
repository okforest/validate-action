import { r as drawText } from "./draw-8016fe06.js";
import { t as addsEmphasis } from "./graph-22b6df3f.js";
import { C as boxOwnership, D as losesEmphasis, E as labelOwnership, _ as styled, j as partiallyStyled, r as cellRect, y as textOf } from "./diagram-37dcaef0.js";
import { r as drawFrames } from "./graph-42b343c8.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/ascii/styled-graph.js
/** Report formatting lost on one flowchart or agentflow node, group or edge (D82). */
function graphStyleDrops(view, id, edge, styledOutput, add) {
	if (styledOutput ? partiallyStyled(view.style, edge) : styled(view.style)) add("style", id);
	if (losesEmphasis(view.label, true) || !styledOutput && addsEmphasis(view.label, view.style)) add("emphasis", id);
}
/** Centre each measured line independently as ER and requirement labels do. */
const writeCentred = (canvas, label, x, y, width) => {
	label.lines.forEach((_, i) => drawText(canvas, x + Math.floor((width - (label.widths[i] ?? 0)) / 2), y + i, textOf(label, i)));
};
/** Keep label ownership aligned with the writer's centering and list policy. */
function styledWriter(write, centerLines = false) {
	return (canvas, label, x, y, width, style) => {
		write(canvas, label, x, y, width);
		labelOwnership(canvas, label, x, y, width, {
			style,
			centerLines
		});
	};
}
/** Paint each group's own fill, frame and label before drawing its children. */
function styledFrames(canvas, glyphs, groups, layout, write, gapsOf) {
	return groups.flatMap((group) => {
		const box = layout.groups.get(group.id);
		if (box) boxOwnership(canvas, group.style, cellRect(box));
		return drawFrames(canvas, glyphs, [group], layout, write, gapsOf);
	});
}
/** Statement IDs responsible for a partial style drop, including nested groups. */
function styleStatementIds(targets, edge, ast) {
	const names = new Set(targets.map((v) => v.id));
	const classes = new Set(targets.flatMap((v) => v.classes));
	const ids = [];
	function visit(node) {
		const statement = node;
		const refs = statement.refs ?? (statement.name ? [statement.name] : []);
		if (node.type === "ClassDef" && (statement.classNames?.map((n) => n.text) ?? refs).some((n) => classes.has(n)) || ["Class", "Style"].includes(node.type) && (statement.targets?.map((n) => "text" in n ? n.text : n.name) ?? refs).some((n) => names.has(n)) || node.type === "LinkStyle" && edge) ids.push(node.id);
		node.children?.forEach(visit);
	}
	if (ast) visit(ast);
	return ids;
}
export { writeCentred as a, styledWriter as i, styleStatementIds as n, styledFrames as r, graphStyleDrops as t };
