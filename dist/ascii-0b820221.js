import { n as hasAuthoredDiagramOption, t as asciiOptions } from "./options-6d24d0e6.js";
import { r as checkCellWork } from "./canvas-031b2f54.js";
import { N as runCellWidths, f as glyphSetOf, u as droppedFeatures } from "./diagram-37dcaef0.js";
import { n as cellWidth } from "./measurer-004ea04d.js";
import { l as Style } from "./table-5029bc73.js";
import { _ as parseColor } from "./url-policy-bb5e2aa0.js";
import { t as sankeyLayoutConfig } from "./config-5060e6b1.js";
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/ascii/network.js
const keyName = (key) => (key.kind === "node" ? "N" : "L") + String(key.index + 1);
function keyed(key, compact, legend) {
	const name = keyName(key);
	if (!(key.kind === "link" && key.text.includes("\n")) && (!compact || name.length >= cellWidth(key.text))) return key.text;
	legend.push(key);
	return name;
}
/** Lay out one rail per node, in the existing layout's layer order. Model indices own keys. */
function network(layout, values, compact) {
	const legend = [];
	const labels = layout.nodes.map((n) => {
		const text = n.label.text.lines.map((line) => line.map((run) => run.text).join("")).join("\n");
		return keyed({
			kind: "node",
			index: n.index,
			text
		}, compact, legend).split("\n");
	});
	const quantities = values.map((text, index) => keyed({
		kind: "link",
		index,
		text
	}, compact, legend));
	const widths = labels.map((lines) => lines.reduce((w, line) => Math.max(w, cellWidth(line)), 1));
	const pitches = widths.map((width) => width + 1);
	for (const link of layout.links) pitches[link.source] = Math.max(pitches[link.source], 5 + cellWidth(quantities[link.index]));
	let x = 0;
	let width = 0;
	const byIndex = [];
	const stations = [...layout.nodes].sort((a, b) => a.layer - b.layer || a.index - b.index).map((n) => {
		const lines = labels[n.index];
		const station = {
			x,
			lines,
			lastLink: -1
		};
		byIndex[n.index] = station;
		width = x + widths[n.index];
		x += pitches[n.index];
		return station;
	});
	for (const link of layout.links) {
		byIndex[link.source].lastLink = link.index;
		byIndex[link.target].lastLink = link.index;
	}
	const headingRows = labels.reduce((height, lines) => Math.max(height, lines.length), 0);
	return {
		stations,
		byIndex,
		quantities,
		legend,
		width,
		headingRows
	};
}
/** Check the rail grid and the separately sized legend rows before drawing or marking cells. */
function checkNetworkWork(net, links, max) {
	let work = net.width * (net.headingRows + links) + (net.legend.length ? 1 : 0);
	checkCellWork(work, max);
	for (const key of net.legend) {
		const indent = keyName(key).length + 2;
		for (const line of key.text.split("\n")) {
			work += indent + cellWidth(line);
			checkCellWork(work, max);
		}
	}
}
function headings({ stations, headingRows: height }) {
	return Array.from({ length: height }, (_, i) => {
		let line = "";
		let end = 0;
		for (const s of stations) {
			const label = s.lines[i - height + s.lines.length];
			if (!label) continue;
			line += " ".repeat(s.x - end) + label;
			end = s.x + cellWidth(label);
		}
		return line.trimEnd();
	});
}
/** Only the two endpoints join a rail. A crossing keeps both paths continuous. */
function flowRow(net, link, glyph) {
	const { h, v, bl, br } = glyph.solid;
	const crossing = glyph.name === "unicode" ? "╪" : "x";
	const from = net.byIndex[link.source];
	const to = net.byIndex[link.target];
	const quantity = net.quantities[link.index];
	const target = to.lastLink === link.index ? br : glyph.tee.left;
	const source = (from.lastLink === link.index ? bl : glyph.tee.right) + h + quantity;
	let end = 0;
	let row = "";
	for (const s of net.stations) {
		if (s.lastLink < link.index) continue;
		const gap = s.x - end;
		end = s.x + 1;
		if (s === from) {
			row += " ".repeat(gap) + source;
			end += 1 + cellWidth(quantity);
			continue;
		}
		if (s === to) {
			row += h.repeat(gap - 1) + glyph.head.right + target;
			continue;
		}
		const onLink = from.x < s.x && s.x < to.x;
		row += onLink ? h.repeat(gap) + crossing : " ".repeat(gap) + v;
	}
	return row;
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/ascii/styles.js
function literal(value) {
	return value && parseColor(value) ? value : void 0;
}
function ink(link, mode) {
	if (mode === "source") return literal(link.sourceFill);
	if (mode === "target") return literal(link.targetFill);
	if (mode === "gradient") return void 0;
	return literal(mode);
}
function droppedNodeStyle(node, config, styled) {
	const color = config.nodeColors.get(node.id);
	return config.labelStyle === "outlined" || color !== void 0 && (!styled || !literal(color));
}
/** A built-in gradient is implicit. An explicit one is a style the glyphs cannot show. */
function hasLinkStyle(layout, ctx) {
	return layout.linkColor !== "gradient" || ctx.config.sankey?.linkColor === "gradient" && hasAuthoredDiagramOption(ctx.config, "linkColor");
}
function warnDropped(layout, config, ctx) {
	const dropped = droppedFeatures({
		style: "node and link colors or label outlines",
		emphasis: "label formatting"
	}, {});
	const styled = ctx.styleCells !== void 0;
	const represented = styled ? Style.Bold | Style.Italic : 0;
	for (const n of layout.nodes) {
		if (droppedNodeStyle(n, config, styled)) dropped.add("style", n.ast);
		if (n.label.text.lines.some((line) => line.some((run) => (run.style & ~represented) !== 0))) dropped.add("emphasis", n.ast);
	}
	if (hasLinkStyle(layout, ctx)) {
		for (const link of layout.links) if (!(styled && ink(link, layout.linkColor))) dropped.add("style", link.ast);
	}
	for (const warning of dropped.warnings(ctx.ast)) ctx.warn(warning);
}
function markLabel(node, owner, x, y, mark) {
	for (const [i, runs] of node.label.text.lines.entries()) {
		let col = x;
		const widths = runCellWidths(runs);
		for (const [j, run] of runs.entries()) {
			const width = widths[j];
			const bold = (run.style & Style.Bold) !== 0;
			const italic = (run.style & Style.Italic) !== 0;
			const style = bold || italic ? {
				...owner.style,
				...bold && { bold },
				...italic && { italic }
			} : owner.style;
			mark(col, y + i, width, {
				...owner,
				...style && { style }
			});
			col += width;
		}
	}
}
function labelOwner(node, config) {
	const background = literal(config.nodeColors.get(node.id));
	return {
		role: "label",
		series: node.index,
		...background && { style: { background } }
	};
}
function linkOwner(link, mode) {
	const color = ink(link, mode);
	return {
		role: "label",
		series: link.index,
		...color && { style: { foreground: color } }
	};
}
/** Mark the cells at their layout coordinates, including each line of a keyed label. */
function styleNetwork(net, layout, config, height, mark) {
	const keyedNodes = new Set(net.legend.filter((k) => k.kind === "node").map((k) => k.index));
	const links = layout.links.map((link) => linkOwner(link, layout.linkColor));
	const owners = layout.nodes.map((n) => labelOwner(n, config));
	for (const node of layout.nodes) {
		const s = net.byIndex[node.index];
		if (keyedNodes.has(node.index)) mark(s.x, height - 1, cellWidth(s.lines[0]), owners[node.index]);
		else markLabel(node, owners[node.index], s.x, height - s.lines.length, mark);
	}
	for (const link of layout.links) {
		const y = height + link.index;
		const from = net.byIndex[link.source].x;
		const to = net.byIndex[link.target].x;
		const owner = links[link.index];
		mark(from + 1, y, to - from - 1, {
			...owner,
			role: "connector"
		});
		mark(from + 2, y, cellWidth(net.quantities[link.index]), owner);
		net.byIndex.forEach((s, i) => {
			if (s.lastLink >= link.index && (s.x <= from || s.x >= to)) mark(s.x, y, 1, {
				...owners[i],
				role: "fill"
			});
		});
	}
	let y = height + layout.links.length + 1;
	for (const key of net.legend) {
		const owner = key.kind === "node" ? owners[key.index] : links[key.index];
		const x = keyName(key).length + 2;
		mark(0, y, x - 2, owner);
		if (key.kind === "node") markLabel(layout.nodes[key.index], owner, x, y, mark);
		else key.text.split("\n").forEach((line, i) => mark(x, y + i, cellWidth(line), owner));
		y += key.text.split("\n").length;
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/ascii.js
/** Draw links from the source rail to the target rail. Parallel rows keep separate ports. */
function ascii(_model, layout, ctx) {
	const config = sankeyLayoutConfig(ctx.config.sankey);
	const unitLength = config.prefix.length + config.suffix.length;
	checkCellWork(unitLength * layout.links.length, ctx.limits.maxLayoutWork);
	const values = layout.links.map((link) => `${config.prefix}${link.flow}${config.suffix}`);
	const { maxWidth } = asciiOptions(ctx.config);
	let net = network(layout, values, false);
	if (maxWidth !== void 0 && net.width > maxWidth) net = network(layout, values, true);
	checkNetworkWork(net, layout.links.length, ctx.limits.maxLayoutWork);
	warnDropped(layout, config, ctx);
	const glyph = glyphSetOf(ctx.config);
	const lines = headings(net);
	if (ctx.styleCells) styleNetwork(net, layout, config, lines.length, ctx.styleCells);
	for (const link of layout.links) lines.push(flowRow(net, link, glyph));
	if (net.legend.length) lines.push("");
	for (const entry of net.legend) {
		const prefix = keyName(entry) + "  ";
		entry.text.split("\n").forEach((part, i) => lines.push(((i === 0 ? prefix : " ".repeat(prefix.length)) + part).trimEnd()));
	}
	return lines.join("\n");
}
export { ascii };
