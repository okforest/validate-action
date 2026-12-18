import { t as Canvas } from "./canvas-031b2f54.js";
import { A as ownerFor, C as boxOwnership, E as labelOwnership, I as INTO, L as opposite, O as losesLabelStyle, _ as styled, c as drawLineCells, d as finish, f as glyphSetOf, h as prepareTextTitle, i as cellsOf, j as partiallyStyled, l as drawRule, n as asciiRoute, r as cellRect, u as droppedFeatures, v as tee } from "./diagram-37dcaef0.js";
import { t as repairRoutes } from "./repair-fd1a3822.js";
import { c as sideOf, n as drawFrame, t as drawBox } from "./draw-8016fe06.js";
import { c as writeBoxLabel, n as drawEdgeLabels, o as listWriter, r as drawFrames, s as onFrame, t as clearGaps } from "./graph-42b343c8.js";
import { t as completeLayout } from "./layout-036e82a8.js";
import { n as drawFolded, t as drawBlock } from "./embed-12a5cad1.js";
import { a as drawOwnedText } from "./labels-8494037e.js";
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/ascii/nodes.js
function labelWriter(state, glyphs, styled) {
	const write = listWriter(glyphs);
	if (!styled) return write;
	const styles = new Map([...state.groups, ...state.nodes].flatMap((n) => [[n.label, n.style], ..."rows" in n && n.rows ? [[n.rows, n.style]] : []]));
	return (canvas, label, x, y, width, style = styles.get(label)) => {
		write(canvas, label, x, y, width, style);
		labelOwnership(canvas, label, x, y, width, { style });
	};
}
function drawNode(c, g, n, r, write) {
	if (n.block === "folded") return drawFolded(c, g, n, r, write);
	if (n.embedText) return drawBlock(c, g, n, r, write);
	if (n.shape === "note") drawFrame(c, g.dotted, r);
	else drawBox(c, g, r);
	if (n.shape === "start" || n.shape === "end") {
		const symbol = n.shape === "start" ? ["●", "*"] : ["◎", "@"];
		drawOwnedText(c, r.x + Math.floor(r.width / 2), r.y + Math.floor(r.height / 2), symbol[g.name === "ascii" ? 1 : 0], ownerFor("label", n.style));
		return;
	}
	if (n.rows) {
		const y = r.y + Math.floor((r.height - n.label.lines.length - 1 - n.rows.lines.length) / 2);
		write(c, n.label, r.x + 1, y, r.width - 2);
		const divider = y + n.label.lines.length;
		drawRule(c, g, r, divider);
		write(c, n.rows, r.x + 1, divider + 1, r.width - 2);
		return;
	}
	writeBoxLabel(c, n.label, r, write);
}
function drawNodes(canvas, glyphs, views, layout, write) {
	for (const n of views.nodes) {
		const box = layout.nodes.get(n.id);
		if (!box) continue;
		const rect = cellRect(box);
		boxOwnership(canvas, n.style, rect);
		drawNode(canvas, glyphs, n, rect, write);
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/ascii/warnings.js
const newDropped = (styledRows) => droppedFeatures({
	style: "state styles",
	emphasis: "label formatting",
	link: "click actions and tooltips",
	accessibility: "accTitle and accDescr"
}, {
	accessibility: ["AccTitle", "AccDescr"],
	style: styledRows ? [] : [
		"ClassDef",
		"Style",
		"Class"
	]
});
function losesLabel(view, styledRows) {
	return losesLabelStyle(view.label, styledRows) || "rows" in view && losesLabelStyle(view.rows, styledRows);
}
function recordViews(state, styledRows, dropped) {
	const names = /* @__PURE__ */ new Set();
	const classes = /* @__PURE__ */ new Set();
	const views = [...state.groups, ...state.nodes].filter((v) => !("region" in v && v.region));
	const applied = new Set(views.flatMap((v) => v.state?.classes ?? []));
	for (const view of views) {
		if (styledRows ? partiallyStyled(view.style, false) : styled(view.style)) {
			dropped.add("style", view.ast);
			names.add(view.id);
			for (const cls of view.state?.classes ?? []) classes.add(cls);
		}
		if (losesLabel(view, styledRows)) dropped.add("emphasis", view.ast);
	}
	return {
		classes,
		names,
		applied
	};
}
function declarations(root, { classes, names, applied }, dropped) {
	function visit(ast) {
		const refs = ast.refs ?? [];
		if (ast.type === "ClassDef" && refs.some((name) => !applied.has(name))) dropped.add("style", ast.id);
		const ids = ast.type === "ClassDef" ? classes : names;
		if ([
			"ClassDef",
			"Class",
			"Style"
		].includes(ast.type) && refs.some((id) => ids.has(id))) dropped.add("style", ast.id);
		ast.children?.forEach(visit);
	}
	visit(root);
}
function warningsOf(model, state, ctx) {
	const styledRows = Boolean(ctx.styleCells);
	const dropped = newDropped(styledRows);
	const ids = recordViews(state, styledRows, dropped);
	for (const edge of state.edges) if (losesLabelStyle(edge.label, styledRows)) dropped.add("emphasis", edge.ast);
	for (const link of model.links) dropped.add("link", link.ast);
	if (ctx.ast && styledRows) declarations(ctx.ast, ids, dropped);
	return dropped.warnings(ctx.ast);
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/ascii.js
function dividers({ canvas, glyphs, layout }) {
	for (const d of layout.dividers) {
		const group = layout.groups.get(d.composite);
		if (!group) continue;
		const box = cellRect(group);
		if (d.x1 === d.x2) {
			const first = Math.max(box.y + 1, Math.round(d.y1));
			const last = Math.min(box.y + box.height - 2, Math.round(d.y2));
			for (let y = first; y <= last; y++) canvas.draw(Math.round(d.x1), y, glyphs.dotted.v);
		} else {
			const first = Math.max(box.x + 1, Math.round(d.x1));
			const last = Math.min(box.x + box.width - 2, Math.round(d.x2));
			for (let x = first; x <= last; x++) canvas.draw(x, Math.round(d.y1), glyphs.dotted.h);
		}
	}
}
function frameGroups({ canvas, glyphs, layout, write }) {
	const { state } = layout;
	const gaps = [];
	for (const group of state.groups) {
		if (group.region) continue;
		const box = layout.groups.get(group.id);
		if (box) boxOwnership(canvas, group.style, cellRect(box));
		gaps.push(...drawFrames(canvas, glyphs, [group], layout, write));
	}
	return gaps;
}
/** A transition leaving a composite through its title needs an uninterrupted border port.
* Seat that title on the first padding row and let the repair router reserve its new cells. */
function clearTitlePorts(layout) {
	const groups = new Map(layout.groups);
	const titles = new Map(layout.state.groups.map((g) => [g.id, g.label]));
	for (const e of layout.state.edges) {
		const group = groups.get(e.source);
		const edge = layout.edges.get(e.id);
		const port = edge?.points[0];
		const label = titles.get(e.source);
		if (!group || !label || !port || edge.ports.source !== "top") continue;
		const rect = cellRect({
			...group.title,
			width: label.width,
			height: label.height
		});
		if (rect.y === Math.round(port.y) + 1 && port.x >= rect.x && port.x < rect.x + rect.width) groups.set(e.source, {
			...group,
			title: {
				x: group.title.x,
				y: group.title.y + 1
			}
		});
	}
	return {
		...layout,
		groups
	};
}
function repair(layout, ctx) {
	const { state } = layout;
	const frames = new Map(layout.groups);
	for (const ids of state.regions.values()) for (const id of ids) frames.delete(id);
	const { routes, unresolved } = repairRoutes(state.graph, {
		...layout,
		groups: frames
	});
	const warning = asciiRoute(unresolved, "state transitions");
	if (warning) ctx.warn(warning);
	return routes;
}
function transitions({ canvas, glyphs, layout }, routes) {
	const { state } = layout;
	const owners = canvas.ownership;
	const ends = [];
	if (owners) owners.owner = { role: "connector" };
	for (const e of state.edges) {
		const placed = layout.edges.get(e.id);
		const cells = cellsOf(routes.get(e.id) ?? []);
		if (!placed || !cells.length) continue;
		const start = {
			at: e.source,
			cell: cells[0],
			into: INTO[placed.ports.source]
		};
		const end = {
			at: e.target,
			cell: cells[cells.length - 1],
			into: INTO[placed.ports.target]
		};
		drawLineCells(canvas, glyphs, cells, start.into, end.into, e.note ? { dotted: glyphs.dotted } : {});
		ends.push(start);
		if (e.note) ends.push(end);
		else canvas.set(end.cell.x, end.cell.y, sideOf(glyphs.head, onFrame(layout, end) ? opposite(end.into) : end.into));
	}
	return ends;
}
function ascii(model, incoming, ctx) {
	const layout = clearTitlePorts(completeLayout(model, incoming, ctx));
	const { state } = layout;
	const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
	const owners = canvas.ownership;
	const glyphs = glyphSetOf(ctx.config);
	const write = labelWriter(state, glyphs, !!owners);
	const drawing = {
		canvas,
		glyphs,
		layout,
		write
	};
	const gaps = frameGroups(drawing);
	if (owners) owners.owner = { role: "border" };
	dividers(drawing);
	const ends = transitions(drawing, repair(layout, ctx));
	clearGaps(canvas, glyphs, gaps);
	drawEdgeLabels(canvas, state.edges, layout, write);
	drawNodes(canvas, glyphs, state, layout, write);
	if (owners) owners.owner = { role: "connector" };
	for (const end of ends) if (!onFrame(layout, end)) tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
	const title = prepareTextTitle(model.title, ctx, warningsOf(model, state, ctx));
	return finish(canvas, title, ctx.config.ascii?.maxWidth, ctx);
}
export { ascii };
