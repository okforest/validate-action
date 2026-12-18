import { t as Canvas } from "./canvas-031b2f54.js";
import { c as sideOf, r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as repairRoutes } from "./repair-fd1a3822.js";
import { C as boxOwnership, E as labelOwnership, I as INTO, O as losesLabelStyle, b as trimmed, c as drawLineCells, d as finish, f as glyphSetOf, h as prepareTextTitle, i as cellsOf, l as drawRule, n as asciiRoute, r as cellRect, u as droppedFeatures, v as tee, y as textOf } from "./diagram-37dcaef0.js";
import { c as writeBoxLabel, n as drawEdgeLabels, o as listWriter, r as drawFrames, t as clearGaps } from "./graph-42b343c8.js";
import { n as prepare, t as styleCache } from "./styles-4a1c6aab.js";
import { t as styleSources } from "./style-sources-f767b1e0.js";
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/ascii/warnings.js
function nodeDrops(node, dropped, styled) {
	if (node.link || node.tooltip || node.haveCallback) dropped.add("link", node.ast);
	for (const member of [...node.attributes, ...node.methods]) if (member.classifier === "$" || !styled && member.classifier === "*") dropped.add("emphasis", member.ast);
}
function boxLabelDrops(box, styled, add) {
	if ([box.name, box.annotation].some((row) => losesLabelStyle(row?.label, styled))) add(box.ast);
	for (const compartment of box.compartments) for (const row of compartment.rows) if (losesLabelStyle(row.label, styled)) add(row.ast);
}
function labelDrops(view, styled, add) {
	for (const box of view.boxes) boxLabelDrops(box, styled, add);
	for (const n of [
		...view.notes,
		...view.groups,
		...view.interfaces
	]) if (losesLabelStyle(n.label, styled)) add(n.ast);
	for (const edge of view.edges) if ([
		edge.label,
		edge.startLabel,
		edge.endLabel
	].some((label) => losesLabelStyle(label, styled))) add(edge.ast);
}
function warningsOf(model, view, ctx, styleOf) {
	const styled = Boolean(ctx.styleCells);
	const dropped = droppedFeatures({
		style: "colours and styles",
		link: "links, callbacks and tooltips",
		accessibility: "accessibility metadata",
		emphasis: "support for some inline label styles"
	}, {
		style: styled ? [] : [
			"Style",
			"ClassDef",
			"CssClass"
		],
		link: ["Click"],
		accessibility: ["AccTitle", "AccDescr"]
	});
	const sources = styled ? styleSources(ctx.ast, "append") : void 0;
	for (const node of model.classes) {
		const checked = styleOf(node);
		if (sources) for (const id of sources(node.ast, node.id, node.classes, checked)) dropped.add("style", id);
		else if (node.styles.length || node.classes.some((c) => c !== "default")) dropped.add("style", node.ast);
		nodeDrops(node, dropped, styled);
	}
	labelDrops(view, styled, (id) => dropped.add("emphasis", id));
	return dropped.warnings(ctx.ast);
}
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/ascii/edges.js
function endGlyph(type, glyphs, into) {
	const unicode = glyphs.name === "unicode";
	switch (type) {
		case "aggregation": return unicode ? "◇" : "O";
		case "composition": return unicode ? "◆" : "*";
		case "extension": return unicode ? sideOf({
			up: "△",
			down: "▽",
			left: "◁",
			right: "▷"
		}, into) : "T";
		case "dependency": return sideOf(glyphs.head, into);
		case "lollipop": return unicode ? "○" : "o";
		case "none": return;
	}
}
function markerKey(edges, glyphs) {
	const descriptions = /* @__PURE__ */ new Set();
	for (const edge of edges) for (const marker of [edge.startMarker, edge.endMarker]) {
		const symbol = endGlyph(marker, glyphs, INTO.left);
		const stroke = edge.line === "solid" ? glyphs.solid.h : glyphs.dotted.h;
		if (marker === "none") continue;
		const name = {
			aggregation: "aggregation (whole)",
			composition: "composition (owner)",
			lollipop: "lollipop interface",
			extension: edge.line === "solid" ? "inheritance" : "realization",
			dependency: edge.line === "solid" ? "association" : "dependency"
		}[marker];
		descriptions.add(`${stroke}${symbol} ${name}`);
	}
	return [...descriptions];
}
function trackCrossings(cells, edge, occupied, crossings) {
	for (const cell of cells) {
		const index = `${cell.x},${cell.y}`;
		const previous = occupied.get(index);
		if (previous && previous !== edge) {
			const crossing = crossings.get(index) ?? {
				...cell,
				edges: /* @__PURE__ */ new Set([previous])
			};
			crossing.edges.add(edge);
			crossings.set(index, crossing);
		} else occupied.set(index, edge);
	}
}
function drawEdges(canvas, glyphs, edges, layout, routes) {
	const occupied = /* @__PURE__ */ new Map();
	const crossings = /* @__PURE__ */ new Map();
	const ends = [];
	for (const edge of edges) {
		const placed = layout.edges.get(edge.layoutId);
		const cells = cellsOf(routes.get(edge.layoutId) ?? []);
		if (!placed || cells.length === 0) continue;
		trackCrossings(cells, edge, occupied, crossings);
		const source = INTO[placed.ports.source];
		const target = INTO[placed.ports.target];
		drawLineCells(canvas, glyphs, cells, source, target, { dotted: edge.line === "dashed" ? glyphs.dotted : void 0 });
		ends.push({
			cell: cells[0],
			into: source,
			marker: edge.startMarker
		}, {
			cell: cells.at(-1),
			into: target,
			marker: edge.endMarker
		});
	}
	const symbol = glyphs.name === "unicode" ? "×" : "x";
	for (const { x, y } of crossings.values()) canvas.set(x, y, symbol);
	return {
		ends,
		crossings: [...crossings.values()]
	};
}
function endpoints(canvas, glyphs, ends) {
	for (const end of ends) {
		if (end.marker !== "lollipop") tee(canvas, glyphs.tee, glyphs.name === "unicode", end);
		const mark = endGlyph(end.marker, glyphs, end.into);
		if (mark) canvas.set(end.cell.x, end.cell.y, mark);
	}
}
function endLabel(canvas, write, label, at) {
	if (!label || !at) return;
	const r = cellRect({
		...at,
		width: label.width,
		height: label.height
	});
	write(canvas, label, r.x, r.y, r.width);
}
/** Label independent paths sharing a cell by their final row and column (both one-based). */
function crossingKey(crossings, glyphs, left, top) {
	const symbol = glyphs.name === "unicode" ? "×" : "x";
	return crossings.flatMap(({ x, y, edges }) => [...edges].map((e) => {
		const label = e.relation?.label;
		const names = e.source.slice(2) + " to " + e.target.slice(2);
		return `${symbol} (${y - top + 1},${x - left + 1}) ${names}${label ? " (" + label + ")" : ""}`;
	}));
}
// node_modules/.pnpm/@mermaid-js+diagram-class@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-class/dist/ascii.js
function drawClass(canvas, glyphs, box, r, style) {
	boxOwnership(canvas, style, r);
	drawBox(canvas, glyphs, r);
	const write = listWriter(glyphs);
	const row = (item) => {
		const y = r.y + Math.round(item.y);
		if (item.anchor === "middle") {
			write(canvas, item.label, r.x + 1, y, r.width - 2);
			labelOwnership(canvas, item.label, r.x + 1, y, r.width - 2, {
				style,
				base: item.style
			});
		} else {
			item.label.lines.forEach((_, i) => drawText(canvas, r.x + item.x, y + i, textOf(item.label, i)));
			labelOwnership(canvas, item.label, r.x + item.x, y, r.width, {
				style,
				leftAligned: true
			});
		}
	};
	if (box.annotation) row(box.annotation);
	row(box.name);
	for (const part of box.compartments) {
		drawRule(canvas, glyphs, r, r.y + Math.round(part.top));
		for (const member of part.rows) row(member);
	}
}
function drawNodes(canvas, glyphs, view, layout, write, styleOf) {
	for (const node of [
		...view.boxes,
		...view.notes,
		...view.interfaces
	]) {
		const box = layout.nodes.get(node.layoutId);
		if (!box) continue;
		const r = cellRect(box);
		if (node.kind === "class") drawClass(canvas, glyphs, node, r, styleOf?.(node.node));
		else {
			if (node.kind === "note") {
				boxOwnership(canvas, void 0, r);
				drawBox(canvas, glyphs, r, { form: "rounded" });
			}
			writeBoxLabel(canvas, node.label, r, write);
		}
	}
}
/** Draw the routed cell graph and its measured class compartments (D931). */
function ascii(model, layout, ctx) {
	const view = layout.class ?? prepare(model, ctx);
	const glyphs = glyphSetOf(ctx.config);
	const canvas = new Canvas(0, 0, ctx.styleCells, ctx.limits.maxLayoutWork);
	const owners = canvas.ownership;
	const styleOf = styleCache(model, ctx);
	const plainWrite = listWriter(glyphs);
	const write = owners ? (target, label, x, y, width) => {
		plainWrite(target, label, x, y, width);
		labelOwnership(target, label, x, y, width);
	} : plainWrite;
	const frames = view.groups.map((g) => ({
		id: g.layoutId,
		label: g.label
	}));
	const gaps = drawFrames(canvas, glyphs, frames, layout, write);
	const { routes, unresolved } = repairRoutes(view.graph, layout);
	if (owners) owners.owner = { role: "connector" };
	const { ends, crossings } = drawEdges(canvas, glyphs, view.edges, layout, routes);
	clearGaps(canvas, glyphs, gaps);
	const labels = view.edges.flatMap((e) => e.label ? [{
		id: e.layoutId,
		label: e.label
	}] : []);
	drawEdgeLabels(canvas, labels, layout, write);
	drawNodes(canvas, glyphs, view, layout, write, owners ? styleOf : void 0);
	if (owners) owners.owner = { role: "connector" };
	endpoints(canvas, glyphs, ends);
	for (const e of view.edges) {
		const placed = layout.edges.get(e.layoutId);
		endLabel(canvas, write, e.startLabel, placed?.startLabel);
		endLabel(canvas, write, e.endLabel, placed?.endLabel);
	}
	const title = prepareTextTitle(ctx.title, ctx, warningsOf(model, view, ctx, styleOf));
	const warning = asciiRoute(unresolved, "relationships");
	if (warning) ctx.warn(warning);
	const drawing = finish(canvas, title, ctx.config.ascii?.maxWidth, ctx);
	const key = markerKey(view.edges, glyphs);
	if (crossings.length) {
		const body = trimmed(canvas);
		const heading = drawing.split("\n").length - body.text.split("\n").length;
		key.push(...crossingKey(crossings, glyphs, body.left, body.top - heading));
	}
	if (ctx.styleCells && key.length) {
		const start = drawing.split("\n").length + 1;
		key.forEach((entry, i) => {
			const symbol = entry.indexOf(" ");
			ctx.styleCells(0, start + i, symbol, { role: "connector" });
			ctx.styleCells(symbol + 1, start + i, 1e400, { role: "label" });
		});
	}
	return key.length ? [
		drawing,
		"",
		...key
	].join("\n") : drawing;
}
export { ascii };
