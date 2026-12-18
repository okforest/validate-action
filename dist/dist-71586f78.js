import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { a as SANKEY_VALUE_TRAILING_TEXT, i as SANKEY_INVALID_VALUE, n as sankeyConfigDefaults, r as SANKEY_CYCLE, t as sankeyLayoutConfig } from "./config-5060e6b1.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { n as TokenWriter, t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { a as localOffset, c as ParseState, i as firstHole, t as SourceOffsets } from "./source-view-4c83cce3.js";
import { i as tokenCursor, n as bodySourceView, r as parsePreamble } from "./preamble-b755c718.js";
import { c as idEscaper, r as STOP, s as foundText } from "./support-37177b07.js";
import { a as parseWarnings, c as tokenRange, r as finishDocument } from "./document-2487827c.js";
import { a as isWord, i as isSpace, n as isDigit } from "./word-space-9a1d88ed.js";
import { t as dropAt } from "./drop-b898a77e.js";
import { T as styleText } from "./style-6f851805.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/layout/d3-sankey.js
/** d3-array 2's `sum`: skips 0 and NaN. */
function sum(values, valueof) {
	let s = 0;
	for (const d of values) {
		const v = +valueof(d);
		if (v) s += v;
	}
	return s;
}
/** d3-array 2's `min` over numbers: skips NaN; `undefined` when nothing is left. */
function min(values, valueof) {
	let m;
	for (const d of values) {
		const v = valueof(d);
		if (v >= v && (m === void 0 || m > v)) m = v;
	}
	return m;
}
/** d3-array 2's `max` over numbers: skips NaN; `undefined` when nothing is left. */
function max(values, valueof) {
	let m;
	for (const d of values) {
		const v = valueof(d);
		if (v >= v && (m === void 0 || m < v)) m = v;
	}
	return m;
}
const value = (d) => d.value;
/** `align.js`. */
const ALIGN = {
	left: (node) => node.depth,
	right: (node, n) => n - 1 - node.height,
	justify: (node, n) => node.sourceLinks.length ? node.depth : n - 1,
	center: (node) => {
		if (node.targetLinks.length) return node.depth;
		if (node.sourceLinks.length) return min(node.sourceLinks, (l) => l.target.depth) - 1;
		return 0;
	}
};
function ascendingBreadth(a, b) {
	return a.y0 - b.y0;
}
function ascendingSourceBreadth(a, b) {
	return ascendingBreadth(a.source, b.source) || a.index - b.index;
}
function ascendingTargetBreadth(a, b) {
	return ascendingBreadth(a.target, b.target) || a.index - b.index;
}
/** The power of two that brings the largest flow into [1, 2) (1 when every flow is 0). */
function flowScale(flows) {
	let top = 0;
	for (const f of flows) if (f > top) top = f;
	if (!(top > 0) || !Number.isFinite(top)) return 1;
	return 2 ** -Math.min(1023, Math.max(-1022, Math.floor(Math.log2(top))));
}
/** computeNodeLinks (L126-147), with the scaled flows. */
function buildGraph(nodeCount, links, scale) {
	const nodes = [];
	for (let i = 0; i < nodeCount; i++) nodes.push({
		index: i,
		sourceLinks: [],
		targetLinks: [],
		value: 0,
		depth: 0,
		height: 0,
		layer: 0,
		x0: 0,
		x1: 0,
		y0: 0,
		y1: 0
	});
	return {
		nodes,
		links: links.map((l, index) => {
			const source = nodes[l.source];
			const target = nodes[l.target];
			const link = {
				index,
				source,
				target,
				value: l.flow * scale,
				width: 0,
				y0: 0,
				y1: 0
			};
			source.sourceLinks.push(link);
			target.targetLinks.push(link);
			return link;
		})
	};
}
/**
* computeNodeDepths (L157-173) and computeNodeHeights (L175-191): `set` each node's length of
* the longest path to it along `next`. d3 sweeps the whole node set once per step of the
* longest path (quadratic on a long chain); a node ends with the last step that reaches it,
* which is that longest path's length, so one pass in topological order gives the same values
* in linear time. A cycle leaves nodes unvisited: `circular link`, as d3 threw.
*/
function longestPaths(nodes, set, next) {
	const after = nodes.map(next);
	const waiting = nodes.map(() => 0);
	for (const targets of after) for (const t of targets) waiting[t.index]++;
	const x = nodes.map(() => 0);
	const queue = nodes.filter((n) => waiting[n.index] === 0);
	for (const node of queue) for (const t of after[node.index]) {
		x[t.index] = Math.max(x[t.index], x[node.index] + 1);
		if (--waiting[t.index] === 0) queue.push(t);
	}
	if (queue.length < nodes.length) throw new Error("circular link");
	for (const node of nodes) set(node, x[node.index]);
}
/** computeNodeLayers (L193-209). */
function computeNodeLayers(nodes, o) {
	const align = ALIGN[o.align];
	const layers = max(nodes, (d) => d.depth) + 1;
	const kx = layers > 1 ? (o.x1 - o.x0 - o.nodeWidth) / (layers - 1) : 0;
	const columns = Array.from({ length: layers }, () => []);
	for (const node of nodes) {
		const i = Math.max(0, Math.min(layers - 1, Math.floor(align(node, layers))));
		node.layer = i;
		node.x0 = o.x0 + i * kx;
		node.x1 = node.x0 + o.nodeWidth;
		columns[i].push(node);
	}
	return columns;
}
/** reorderLinks (L331-338). */
function reorderLinks(column) {
	for (const { sourceLinks, targetLinks } of column) {
		sourceLinks.sort(ascendingTargetBreadth);
		targetLinks.sort(ascendingSourceBreadth);
	}
}
/** reorderNodeLinks (L320-329). */
function reorderNodeLinks({ sourceLinks, targetLinks }) {
	for (const link of targetLinks) link.source.sourceLinks.sort(ascendingTargetBreadth);
	for (const link of sourceLinks) link.target.targetLinks.sort(ascendingSourceBreadth);
}
/** initializeNodeBreadths (L211-231). */
function initializeNodeBreadths(columns, b) {
	const { py, y0, y1 } = b;
	const least = min(columns, (c) => (y1 - y0 - (c.length - 1) * py) / sum(c, value));
	const ky = least !== void 0 && least < 1e400 ? least : 0;
	for (const column of columns) {
		let y = y0;
		for (const node of column) {
			node.y0 = y;
			node.y1 = y + node.value * ky;
			y = node.y1 + py;
			for (const link of node.sourceLinks) link.width = link.value * ky;
		}
		y = (y1 - y + py) / (column.length + 1);
		for (let i = 0; i < column.length; ++i) {
			const node = column[i];
			node.y0 += y * (i + 1);
			node.y1 += y * (i + 1);
		}
		reorderLinks(column);
	}
}
/** targetTop (L341-352): the `target.y0` that makes the link from `source` ideal. */
function targetTop(source, target, py) {
	let y = source.y0 - (source.sourceLinks.length - 1) * py / 2;
	for (const { target: node, width } of source.sourceLinks) {
		if (node === target) break;
		y += width + py;
	}
	for (const { source: node, width } of target.targetLinks) {
		if (node === source) break;
		y -= width;
	}
	return y;
}
/** sourceTop (L355-366): the `source.y0` that makes the link to `target` ideal. */
function sourceTop(source, target, py) {
	let y = target.y0 - (target.targetLinks.length - 1) * py / 2;
	for (const { source: node, width } of target.targetLinks) {
		if (node === source) break;
		y += width + py;
	}
	for (const { target: node, width } of source.sourceLinks) {
		if (node === target) break;
		y -= width;
	}
	return y;
}
/** resolveCollisionsTopToBottom (L301-308): push overlapping nodes down. */
function topToBottom(column, top, from, alpha, b) {
	let y = top;
	for (let i = from; i < column.length; ++i) {
		const node = column[i];
		const d = (y - node.y0) * alpha;
		if (d > b.collision) {
			node.y0 += d;
			node.y1 += d;
		}
		y = node.y1 + b.py;
	}
}
/** resolveCollisionsBottomToTop (L311-318): push overlapping nodes up. */
function bottomToTop(column, bottom, from, alpha, b) {
	let y = bottom;
	for (let i = from; i >= 0; --i) {
		const node = column[i];
		const d = (node.y1 - y) * alpha;
		if (d > b.collision) {
			node.y0 -= d;
			node.y1 -= d;
		}
		y = node.y0 - b.py;
	}
}
/** resolveCollisions (L291-298), after the column is sorted by `y0` (no `nodeSort`). */
function resolveCollisions(column, alpha, b) {
	column.sort(ascendingBreadth);
	const i = column.length >> 1;
	const subject = column[i];
	bottomToTop(column, subject.y0 - b.py, i - 1, alpha, b);
	topToBottom(column, subject.y1 + b.py, i + 1, alpha, b);
	bottomToTop(column, b.y1, column.length - 1, alpha, b);
	topToBottom(column, b.y0, 0, alpha, b);
}
/** Moves `node` `alpha` of the way to the weighted ideal `y / w`, if it has a weight. */
function relax(node, y, w, alpha) {
	if (!(w > 0)) return;
	const d = (y / w - node.y0) * alpha;
	node.y0 += d;
	node.y1 += d;
	reorderNodeLinks(node);
}
/** relaxLeftToRight (L246-266): each node toward its incoming links. */
function relaxLeftToRight(columns, alpha, beta, b) {
	for (let i = 1, n = columns.length; i < n; ++i) {
		const column = columns[i];
		for (const target of column) {
			let y = 0;
			let w = 0;
			for (const { source, value: flow } of target.targetLinks) {
				const v = flow * (target.layer - source.layer);
				y += targetTop(source, target, b.py) * v;
				w += v;
			}
			relax(target, y, w, alpha);
		}
		resolveCollisions(column, beta, b);
	}
}
/** relaxRightToLeft (L269-289): each node toward its outgoing links. */
function relaxRightToLeft(columns, alpha, beta, b) {
	for (let i = columns.length - 2; i >= 0; --i) {
		const column = columns[i];
		for (const source of column) {
			let y = 0;
			let w = 0;
			for (const { target, value: flow } of source.sourceLinks) {
				const v = flow * (target.layer - source.layer);
				y += sourceTop(source, target, b.py) * v;
				w += v;
			}
			relax(source, y, w, alpha);
		}
		resolveCollisions(column, beta, b);
	}
}
/** computeLinkBreadths (L39-52). */
function computeLinkBreadths(nodes) {
	for (const node of nodes) {
		let ys = node.y0;
		let yt = ys;
		for (const link of node.sourceLinks) {
			link.y0 = ys + link.width / 2;
			ys += link.width;
		}
		for (const link of node.targetLinks) {
			link.y1 = yt + link.width / 2;
			yt += link.width;
		}
	}
}
/**
* Lays out `nodeCount` nodes (by index) and `links` between them (by node index, with the
* flow to draw), as d3-sankey 0.12.3's `sankey()` does (L66-75).
*/
function d3Sankey(nodeCount, links, options) {
	const scale = flowScale(links.map((l) => l.flow));
	const graph = buildGraph(nodeCount, links, scale);
	const { nodes } = graph;
	if (nodes.length === 0) return {
		...graph,
		scale,
		padding: options.nodePadding
	};
	for (const node of nodes) node.value = Math.max(sum(node.sourceLinks, value), sum(node.targetLinks, value));
	longestPaths(nodes, (node, x) => node.depth = x, (node) => node.sourceLinks.map((l) => l.target));
	longestPaths(nodes, (node, x) => node.height = x, (node) => node.targetLinks.map((l) => l.source));
	const columns = computeNodeLayers(nodes, options);
	const { y0, y1, nodePadding: dy, iterations } = options;
	const py = Math.min(dy, (y1 - y0) / (max(columns, (c) => c.length) - 1));
	const b = {
		py: Number.isNaN(py) ? dy : py,
		y0,
		y1,
		collision: options.collision
	};
	initializeNodeBreadths(columns, b);
	for (let i = 0; i < iterations; ++i) {
		const alpha = Math.pow(options.decay, i);
		const beta = Math.max(1 - alpha, (i + 1) / iterations);
		relaxRightToLeft(columns, alpha, beta, b);
		relaxLeftToRight(columns, alpha, beta, b);
	}
	computeLinkBreadths(nodes);
	return {
		...graph,
		scale,
		padding: b.py
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/layout/metrics.js
/**
* The sankey layout's px constants (spec #427 §Layout, pitfall 13): v12 `sankeyRenderer.ts`'s
* fixed lengths and d3-sankey 0.12.3's tuning constants. No other file in `layout/` writes a
* length literal (`packages/conformance/src/sankey-layout-literals.spec.ts`); every other
* length comes from the `sankey` config, whose defaults are the schema's (`config.ts`).
*/
const SANKEY_METRICS = {
	valuePadding: 15,
	labelGap: 6,
	fontSize: 14,
	labelShiftEm: .35,
	outlineWidth: 4,
	outlineJoin: "round",
	minLinkWidth: 1,
	linkOpacity: .5
};
/** d3-sankey 0.12.3's tuning (`sankey.js`): v12 sets none of these, so d3's defaults hold. */
const D3_SANKEY = {
	/** Relaxation passes (`iterations`, L64). */
	iterations: 6,
	/** Each pass moves a node `alpha = decay^i` of the way to its ideal place (L238). */
	decay: .99,
	/** A collision pushes a node only when it overlaps by more than this, in px (L305, L315). */
	collision: 1e-6
};
/**
* d3 `schemeTableau10` (d3-scale-chromatic 3.1.0): v12's `scaleOrdinal` gives each node not
* named in `nodeColors` the next slot, in node order, mod 10 (D152: a package constant).
*/
const TABLEAU10 = [
	"#4e79a7",
	"#f28e2c",
	"#e15759",
	"#76b7b2",
	"#59a14f",
	"#edc949",
	"#af7aa1",
	"#ff9da7",
	"#9c755f",
	"#bab0ab"
];
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/layout/layout.js
const ignoreWarning = () => void 0;
const ROUND = 100;
/** v12's `getText` (`:174-179`) after the name, on its last line (D395): plain text. */
function valueText(value, config) {
	if (!config.showValues) return "";
	return ` ${config.prefix}${Math.round(value * ROUND) / ROUND}${config.suffix}`;
}
const RE_MARKUP_CHAR = /[&<*_`\\~$]/g;
const asText = (text) => text.replace(RE_MARKUP_CHAR, (c) => `&#${c.charCodeAt(0)};`);
/**
* A node's label by the label rule (#1368): the name read by core's handler, which gives the
* render its warning for markdown it draws as written (a quoted markdown string, or any name
* under `markdownAlwaysOn`, is markdown; any other name plain, with tags and a written `\n`
* drawn), then the value as plain text, laid out on unbounded lines as v12 drew them.
*/
function nodeLabel(node, value, font, ctx, reader) {
	const written = node.markdown ? node.id.slice(1, -1) : node.id;
	const source = readLabel(written, { markdown: node.markdown }, reader);
	const inline = ctx.inline ? { inline: ctx.inline } : {};
	return layoutLabel(source.text + asText(value), font, 1e400, ctx.measurer, {
		...source,
		...inline
	});
}
/** The text of a label that is one line of one unstyled run, which is drawn as v12 drew it. */
function oneLine(label) {
	const line = label.lines.length === 1 ? label.lines[0] : void 0;
	const run = line?.length === 1 ? line[0] : void 0;
	if (!run || run.kind || run.bold || run.italic || run.underline || run.strike || run.attrs) return void 0;
	return run.text;
}
/** The layer of the first node with the strictly largest value, else 0 (`:44-57`). */
function centralLayer(nodes) {
	let top = 0;
	let layer = 0;
	for (const node of nodes) if (node.value > top) {
		top = node.value;
		layer = node.layer;
	}
	return layer;
}
/** The smallest box holding every one of `boxes`; all 0 when there is none. */
function union(boxes) {
	if (boxes.length === 0) return {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	};
	let left = 1e400;
	let top = 1e400;
	let right = -1e400;
	let bottom = -1e400;
	for (const b of boxes) {
		left = Math.min(left, b.x);
		top = Math.min(top, b.y);
		right = Math.max(right, b.x + b.width);
		bottom = Math.max(bottom, b.y + b.height);
	}
	return {
		x: left,
		y: top,
		width: right - left,
		height: bottom - top
	};
}
/** Lays out a sankey diagram in px. */
function layoutSankey(model, ctx) {
	const config = sankeyLayoutConfig(ctx.config.sankey, ctx.warn);
	const m = SANKEY_METRICS;
	const font = {
		family: ctx.theme.value("fontFamily"),
		size: m.fontSize,
		weight: 400
	};
	const indexOf = new Map(model.nodes.map((n, i) => [n.id, i]));
	const links = model.links.map((l) => ({
		source: indexOf.get(l.source),
		target: indexOf.get(l.target),
		flow: l.flow
	}));
	const padding = config.nodePadding + (config.showValues ? m.valuePadding : 0);
	const graph = d3Sankey(model.nodes.length, links, {
		nodeWidth: config.nodeWidth,
		nodePadding: padding,
		align: config.nodeAlignment,
		x0: 0,
		y0: 0,
		x1: config.width,
		y1: config.height,
		...D3_SANKEY
	});
	const reader = {
		config: ctx.config,
		warn: ctx.warn ?? ignoreWarning,
		inline: ctx.inline
	};
	const texts = graph.nodes.map((node, i) => nodeLabel(model.nodes[i], valueText(node.value / graph.scale, config), font, ctx, reader));
	const { ascent, descent } = ctx.measurer.metrics(font);
	const central = centralLayer(graph.nodes);
	const dy = config.showValues ? 0 : m.labelShiftEm * m.fontSize;
	let slots = 0;
	const nodes = graph.nodes.map((node, i) => {
		const source = model.nodes[i];
		const named = config.nodeColors.get(source.id);
		const left = config.labelStyle === "outlined" ? node.layer < central : !(node.x0 < config.width / 2);
		const x = left ? node.x0 - m.labelGap : node.x1 + m.labelGap;
		const y = (node.y1 + node.y0) / 2;
		const text = texts[i];
		const { width } = text;
		const box = text.lines.length > 1 ? {
			y: y - text.height / 2,
			height: text.height
		} : {
			y: y + dy - ascent,
			height: ascent + descent
		};
		const line = oneLine(text);
		const label = {
			text,
			...line === void 0 ? {} : { line },
			x,
			y,
			dy,
			anchor: left ? "end" : "start",
			box: {
				x: left ? x - width : x,
				width,
				...box
			}
		};
		return {
			index: i,
			id: source.id,
			ast: source.ast,
			x0: node.x0,
			x1: node.x1,
			y0: node.y0,
			y1: node.y1,
			value: node.value / graph.scale,
			layer: node.layer,
			fill: named ?? TABLEAU10[slots++ % TABLEAU10.length],
			label
		};
	});
	const out = graph.links.map((link, i) => {
		const l = links[i];
		const x0 = link.source.x1;
		const x1 = link.target.x0;
		const mx = (x0 + x1) / 2;
		return {
			index: i,
			ast: model.links[i].ast,
			source: l.source,
			target: l.target,
			flow: l.flow,
			width: link.width,
			strokeWidth: Math.max(m.minLinkWidth, link.width),
			y0: link.y0,
			y1: link.y1,
			path: {
				from: {
					x: x0,
					y: link.y0
				},
				c1: {
					x: mx,
					y: link.y0
				},
				c2: {
					x: mx,
					y: link.y1
				},
				to: {
					x: x1,
					y: link.y1
				}
			},
			sourceFill: nodes[l.source].fill,
			targetFill: nodes[l.target].fill
		};
	});
	const halo = config.labelStyle === "outlined" ? m.outlineWidth / 2 : 0;
	const boxes = [];
	for (const n of nodes) {
		boxes.push({
			x: n.x0,
			y: n.y0,
			width: n.x1 - n.x0,
			height: n.y1 - n.y0
		});
		const b = n.label.box;
		boxes.push({
			x: b.x - halo,
			y: b.y - halo,
			width: b.width + 2 * halo,
			height: b.height + 2 * halo
		});
	}
	for (const l of out) {
		const { from, to } = l.path;
		const half = l.strokeWidth / 2;
		const top = Math.min(from.y, to.y) - half;
		boxes.push({
			x: Math.min(from.x, to.x),
			y: top,
			width: Math.abs(to.x - from.x),
			height: Math.max(from.y, to.y) + half - top
		});
	}
	return {
		width: config.width,
		height: config.height,
		padding: graph.padding,
		nodes,
		links: out,
		labelStyle: config.labelStyle,
		linkColor: config.linkColor,
		useMaxWidth: config.useMaxWidth,
		font,
		bounds: union(boxes)
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/parser/tokens.js
/**
* Sankey token kinds. They mirror the terminals of v12's `sankey.jison`, so the lexer can be
* checked token by token against it (parser-method §1). Kinds are plain numbers (TS enums are
* banned).
*/
const SankeyKind = {
	/**
	* `sankey-beta` or `sankey` (ASCII case-insensitive, word-bounded), wherever a token starts
	* before the first one: in INITIAL only.
	*/
	Sankey: 16,
	/** `,` outside a quoted field. */
	Comma: 17,
	/** The `"` opening a quoted field. */
	OpenQuote: 18,
	/** The `"` closing a quoted field: one not followed by another `"`. */
	CloseQuote: 19,
	/**
	* `[\x20-\x21\x23-\x2B\x2D-\x7E]+` (`{TEXTDATA}`): a field outside quotes, blanks included,
	* up to a `,`, `"`, line break, or a character outside printable ASCII.
	*/
	Text: 20,
	/**
	* The inside of a quoted field: `{TEXTDATA}`, `,`, line breaks and `""` pairs (kept as
	* written; v12's grammar action undoubled them). Zero-width when the text ends inside the
	* quotes, where jison returned one empty `ESCAPED_TEXT` before `$end`.
	*/
	EscapedText: 21,
	/** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, outside quotes. */
	Eof: 22
};
SankeyKind.Sankey, SankeyKind.Comma, SankeyKind.OpenQuote, SankeyKind.CloseQuote, SankeyKind.Text, SankeyKind.EscapedText, SankeyKind.Eof, Kind.Newline, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/parser/lexer.js
/**
* Sankey lexer: a state machine mirroring the start conditions and rule order of v12's
* `sankey.jison` (parser-method §1).
*
* It lexes the text v12's lexer received (pitfall 1), built from the source without
* rewriting it, and maps each token back to its source range:
* - core's source view cuts out comments and directives, marks the `"` that `cleanupText`
*   turned into `'` (inside `<tag a="x">`) and drops the `;` that `encodeEntities` took off a
*   `style…:…#…;` line; CRLF and lone CR are LF;
* - `encodeEntities` turned each `#name;` / `#123;` into a placeholder that starts with a
*   non-ASCII character: here one character outside printable ASCII stands for the entity;
* - `prepareTextForParsing` (sankey's own wrapper around the parser) trimmed blanks and line
*   breaks off both ends of the whole text and collapsed each run of line breaks into one; a
*   collapsed run is one `Kind.Newline` (or part of an `EscapedText`) whose range covers it.
*
* Comments and directives are trivia tokens, each with its own range, in source order; so is a
* dropped `;` that no token took (`Space`).
*
* jison facts it reproduces: the first rule in order wins, even an empty match; the lexer is
* case-insensitive (ASCII letters only) and both keywords end in `\b`; `sankey-beta` is tried
* before `sankey`, and neither outside INITIAL; at the end of the text jison tries the rules
* once more on the empty input: `<<EOF>>` outside quotes, an empty `ESCAPED_TEXT` inside them.
*
* jison never threw: on a character outside printable ASCII (other than a line break)
* `{TEXTDATA}*` and `ESCAPED_TEXT` matched the empty string without consuming it, forever.
* v13 writes one `Kind.Error` over each run of such characters and goes on in the same state.
* Every scan is linear in the text it consumes (R-PARSE-7).
*/
const STATE = {
	INITIAL: 0,
	CSV: 1,
	ESCAPED_TEXT: 2
};
/** Start condition names by number, for the probe's lexer mode (R-LANG-7). */
const STATE_NAMES = Object.entries(STATE).sort((a, b) => a[1] - b[1]).map(([name]) => name);
/** Stands for an entity placeholder in v12's text: a character no rule consumes. */
const ENTITY$1 = "¶";
/** ASCII lower case of `c`, for case-insensitive literals. */
const lower = (c) => c >= 65 && c <= 90 ? c + 32 : c;
/** `{TEXTDATA}`: printable ASCII but `"` and `,`. */
const isTextData = (c) => c >= 32 && c <= 126 && c !== 34 && c !== 44;
/** A character no rule consumes in any state: outside printable ASCII, and not a line break. */
const isStall = (c) => (c < 32 || c > 126) && c !== 10;
/**
* Lex the sankey body `src[from…]`. `view` comes from `sourceView` with core's default
* options (every rewrite v12 ran for sankey). With a `probe`, the start condition at the
* probe's offset is recorded as its mode.
*/
function lex(src, from, view, probe) {
	return new SankeyLexer(src, from, view).run(probe);
}
/**
* The text v12's lexer received for the view text from `from` on: CRs as LFs, quotes and
* entities rewritten ({@link rewrite}), then {@link prepare}.
*/
function v12Text(from, view) {
	return prepare(rewrite(from, view));
}
/** v12's rewrites before sankey's own: CRs as LFs, tag quotes as `'`, entities. */
function rewrite(from, view) {
	const raw = view.text;
	const begin = localOffset(view, from);
	const offsets = view.runs ? new SourceOffsets(view.runs, begin) : void 0;
	const at = (q) => offsets ? offsets.source(q) : q;
	const size = raw.length - begin;
	const start = new Uint32Array(size);
	const end = new Uint32Array(size);
	const parts = [];
	/** Where the raw text not yet copied starts. */
	let copied = begin;
	let n = 0;
	/** `ch` in place of `raw[q, next)`. */
	const replace = (q, next, ch) => {
		parts.push(raw.slice(copied, q), ch);
		copied = next;
	};
	for (let q = begin; q < raw.length; q++) {
		const c = raw.charCodeAt(q);
		const a = at(q);
		start[n] = a;
		end[n] = a + 1;
		n++;
		if (c === 13) {
			const crlf = raw.charCodeAt(q + 1) === 10 && at(q + 1) === a + 1;
			end[n - 1] = a + (crlf ? 2 : 1);
			replace(q, crlf ? q + 2 : q + 1, "\n");
			if (crlf) q++;
		} else if (c === 34 && ((view.mask?.[a] ?? 0) & 1) !== 0) replace(q, q + 1, "'");
		else if (c === 35) {
			const entity = entityEnd(raw, q);
			if (entity === q) continue;
			end[n - 1] = at(entity) + 1;
			replace(q, entity + 1, ENTITY$1);
			q = entity;
		}
	}
	parts.push(raw.slice(copied));
	return {
		text: parts.join(""),
		start: start.subarray(0, n),
		end: end.subarray(0, n)
	};
}
/** The offset of the `;` ending an entity (`#\w+;`) at `q`, else `q`. */
function entityEnd(raw, q) {
	let j = q + 1;
	while (j < raw.length && isWord(raw.charCodeAt(j))) j++;
	return j > q + 1 && raw.charCodeAt(j) === 59 ? j : q;
}
/**
* `prepareTextForParsing`: trim `\s` off both ends, and collapse each run of line breaks into
* its first, whose source range then covers the run. The ranges are compacted in place.
*/
function prepare({ text, start, end }) {
	let lo = 0;
	let hi = text.length;
	while (lo < hi && isSpace(text.charCodeAt(lo))) lo++;
	while (hi > lo && isSpace(text.charCodeAt(hi - 1))) hi--;
	const parts = [];
	/** Where the text not yet copied starts. */
	let copied = lo;
	let m = 0;
	for (let i = lo; i < hi; i++) {
		if (i > lo && text.charCodeAt(i) === 10 && text.charCodeAt(i - 1) === 10) {
			end[m - 1] = end[i] ?? 0;
			if (copied < i) parts.push(text.slice(copied, i));
			copied = i + 1;
			continue;
		}
		start[m] = start[i] ?? 0;
		end[m] = end[i] ?? 0;
		m++;
	}
	parts.push(text.slice(copied, hi));
	return {
		text: parts.join(""),
		start: start.subarray(0, m),
		end: end.subarray(0, m)
	};
}
/** One lex. Offsets are into v12's text; {@link emit} maps them to the source. */
var SankeyLexer = class {
	src;
	v12;
	text;
	len;
	holes;
	/** The next removed span to write as trivia. */
	hole;
	/** The end of the last token's source range (dropped `;` before it belong to a token). */
	covered = 0;
	writer;
	/** The v12-text range of each token written; `-1` for trivia. */
	vStart = [];
	vEnd = [];
	stack = [];
	state = STATE.INITIAL;
	p = 0;
	constructor(src, from, view) {
		this.src = src;
		this.holes = view.holes;
		this.hole = firstHole(view, from);
		this.v12 = v12Text(from, view);
		this.text = this.v12.text;
		this.len = this.text.length;
		this.writer = new TokenWriter((this.len / 5 | 0) + 8);
	}
	run(probe) {
		if (probe !== void 0) this.probed(probe);
		while (this.p < this.len) this.step(this.text.charCodeAt(this.p));
		this.emit(this.state === STATE.ESCAPED_TEXT ? SankeyKind.EscapedText : SankeyKind.Eof, this.len, this.len);
		this.trivia(this.src.length + 1);
		const tokens = this.writer.finish(this.src);
		const { vStart, vEnd, text, src } = this;
		return {
			tokens,
			text: (j) => {
				const a = vStart[j] ?? -1;
				if (a >= 0 && tokens.kind[j] !== Kind.Error) return text.slice(a, vEnd[j]);
				return src.slice(tokens.start[j], tokens.end[j]);
			}
		};
	}
	/**
	* Lex up to the probe's offset, telling the probe each step's state, then stop: past the
	* offset the probe has its mode, and the plain loop lexes the rest.
	*/
	probed(probe) {
		const o = probe.offset;
		while (this.p < this.len) {
			const before = this.source(this.p);
			const state = this.state;
			this.step(this.text.charCodeAt(this.p));
			const after = this.source(this.p);
			probe.lexed(before, after, STATE_NAMES[state] ?? "");
			if (before >= o || after > o) return;
		}
		probe.lexed(this.src.length, this.src.length, STATE_NAMES[this.state] ?? "");
	}
	/** Write a trivia token (it has no v12 text). */
	push(kind, a, b) {
		this.writer.push(kind, a, b);
		this.vStart.push(-1);
		this.vEnd.push(-1);
	}
	/**
	* Write the removed spans that start before `at` (a source offset) as trivia. A dropped `;`
	* that no token's range took is a `Space` token of its own.
	*/
	trivia(at) {
		const hs = this.holes;
		for (let h = hs[this.hole]; h && h.start < at; h = hs[++this.hole]) if (h.kind === "comment") this.push(Kind.Comment, h.start, h.end);
		else if (h.kind === "directive") this.push(Kind.Directive, h.start, h.end);
		else if (h.start >= this.covered) this.push(Kind.Space, h.start, h.end);
	}
	/** The source offset of v12-text offset `s`; the end of the last character from `len` on. */
	source(s) {
		if (s < this.len) return this.v12.start[s] ?? 0;
		return this.len > 0 ? this.v12.end[this.len - 1] ?? 0 : this.src.length;
	}
	/** Write the token `text[s, end)` with its source range, and move to `end`. */
	emit(kind, s, end) {
		const a = this.source(s);
		let b = end > s ? this.v12.end[end - 1] ?? a : a;
		if (this.holes.length > 0) {
			this.trivia(a);
			if (b > a) b = dropAt(this.holes, this.hole, b);
		}
		this.writer.push(kind, a, b);
		this.vStart.push(s);
		this.vEnd.push(end);
		if (b > this.covered) this.covered = b;
		this.p = end;
	}
	/** Whether the case-insensitive literal `word` (lower case) is at `q`, then `\b`. */
	keyword(word, q) {
		const { text } = this;
		if (q + word.length > this.len) return false;
		for (let k = 0; k < word.length; k++) if (lower(text.charCodeAt(q + k)) !== word.charCodeAt(k)) return false;
		return !isWord(text.charCodeAt(q + word.length));
	}
	/** The end of the run from `q` of characters that `test` takes. */
	span(q, test) {
		let j = q;
		while (j < this.len && test(this.text.charCodeAt(j))) j++;
		return j;
	}
	/** The end of `ESCAPED_TEXT` from `q`: `({TEXTDATA}|,|LF|"")*`. */
	escaped(q) {
		const { text } = this;
		let j = q;
		while (j < this.len) {
			const c = text.charCodeAt(j);
			if (c === 34) {
				if (text.charCodeAt(j + 1) !== 34) break;
				j += 2;
			} else if (isTextData(c) || c === 44 || c === 10) j++;
			else break;
		}
		return j;
	}
	step(c) {
		const { p } = this;
		if (this.state === STATE.ESCAPED_TEXT) {
			if (c === 34 && this.text.charCodeAt(p + 1) !== 34) {
				this.emit(SankeyKind.CloseQuote, p, p + 1);
				this.state = this.stack.pop() ?? STATE.INITIAL;
				return;
			}
			const e = this.escaped(p);
			if (e > p) this.emit(SankeyKind.EscapedText, p, e);
			else this.emit(Kind.Error, p, this.span(p, isStall));
			return;
		}
		if (this.state === STATE.INITIAL) {
			let word = this.keyword("sankey-beta", p) ? 11 : 0;
			if (word === 0 && this.keyword("sankey", p)) word = 6;
			if (word > 0) {
				this.emit(SankeyKind.Sankey, p, p + word);
				this.stack.push(this.state);
				this.state = STATE.CSV;
				return;
			}
		}
		if (c === 10) this.emit(Kind.Newline, p, p + 1);
		else if (c === 44) this.emit(SankeyKind.Comma, p, p + 1);
		else if (c === 34) {
			this.emit(SankeyKind.OpenQuote, p, p + 1);
			this.stack.push(this.state);
			this.state = STATE.ESCAPED_TEXT;
		} else {
			const e = this.span(p, isTextData);
			if (e > p) this.emit(SankeyKind.Text, p, e);
			else this.emit(Kind.Error, p, this.span(p, isStall));
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/parser/cycles.js
/**
* Cycles among a sankey's links (D393), which d3-sankey cannot lay out: the groups of nodes
* that reach each other (Tarjan's strongly connected components, iterative so a long chain
* cannot overflow the stack), each with the first link, in row order, that lies on a cycle
* inside it. Linear in nodes plus links.
*/
/** Out-links per node in row order: `out[head[v]…head[v + 1])` are node `v`'s link indexes. */
function adjacency(nodeCount, links) {
	const head = new Int32Array(nodeCount + 1);
	for (const l of links) head[l.from + 1] = (head[l.from + 1] ?? 0) + 1;
	for (let v = 0; v < nodeCount; v++) head[v + 1] = (head[v + 1] ?? 0) + (head[v] ?? 0);
	const out = new Int32Array(links.length);
	const fill = head.slice(0, nodeCount);
	links.forEach((l, k) => {
		const at = fill[l.from] ?? 0;
		out[at] = k;
		fill[l.from] = at + 1;
	});
	return {
		head,
		out
	};
}
/** The strongly connected component of each node, numbered from 0, and their count. */
function components(nodeCount, links) {
	const { head, out } = adjacency(nodeCount, links);
	const index = new Int32Array(nodeCount).fill(-1);
	const low = new Int32Array(nodeCount);
	const component = new Int32Array(nodeCount).fill(-1);
	const onStack = new Uint8Array(nodeCount);
	const stack = [];
	const path = [];
	const edge = [];
	let counter = 0;
	let count = 0;
	const visit = (v) => {
		index[v] = low[v] = counter++;
		stack.push(v);
		onStack[v] = 1;
		path.push(v);
		edge.push(head[v] ?? 0);
	};
	/** `v` is done: fold its low link into its parent's; close its component if it roots one. */
	const finish = (v) => {
		const parent = path[path.length - 1];
		if (parent !== void 0) low[parent] = Math.min(low[parent] ?? 0, low[v] ?? 0);
		if (low[v] !== index[v]) return;
		let w;
		do {
			w = stack.pop() ?? v;
			onStack[w] = 0;
			component[w] = count;
		} while (w !== v);
		count++;
	};
	for (let root = 0; root < nodeCount; root++) {
		if (index[root] !== -1) continue;
		visit(root);
		while (path.length > 0) {
			const v = path[path.length - 1] ?? 0;
			const e = edge[edge.length - 1] ?? 0;
			if (e < (head[v + 1] ?? 0)) {
				edge[edge.length - 1] = e + 1;
				const w = links[out[e] ?? 0]?.to ?? 0;
				if (index[w] === -1) visit(w);
				else if (onStack[w]) low[v] = Math.min(low[v] ?? 0, index[w] ?? 0);
				continue;
			}
			path.pop();
			edge.pop();
			finish(v);
		}
	}
	return {
		component,
		count
	};
}
/** Each cycle's first link in row order, as indexes into `links`, in row order. */
function cycleLinks(nodeCount, links) {
	const { component, count } = components(nodeCount, links);
	const first = new Int32Array(count).fill(-1);
	links.forEach((l, k) => {
		const c = component[l.from] ?? -1;
		if (c >= 0 && c === component[l.to] && first[c] === -1) first[c] = k;
	});
	return [...first].filter((k) => k >= 0).sort((a, b) => a - b);
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/parser/ids.js
/**
* Sankey AST ids (D397, DESIGN §4.2): `node:<name>` for a node's first occurrence and
* `link:<source>-><target>` for a row, with `@2`, `@3`, … for later rows between the same two
* nodes (pitfall 9). Names are escaped with the rules of core's `AstIds` (copied: core does not
* export its escape): `%`, `>`, `@` and `#` are percent-encoded, so the `->` between the two
* names and the `@` before a count are the only ones in an id, and two rows get the same id
* only when they link the same two names.
*/
/** A name with `%`, `>`, `@` and `#` percent-encoded (core `ast.ts` `esc`, copied). */
const escapeName = /* @__PURE__ */ idEscaper();
/** `node:<name>`. */
const nodeAstId = (name) => `node:${escapeName(name)}`;
/** Hands out the link ids of one parse, counting rows per source and target. */
var LinkIds = class {
	/** Rows so far by source index, then target index. */
	seen = [];
	/**
	* `link:<source>-><target>`, then `@2`, `@3`, … Rows are counted by the nodes' indexes
	* (`from`, `to`), which name the nodes one to one, so no id string is hashed.
	*/
	next(source, target, from, to) {
		const row = this.seen[from] ??= /* @__PURE__ */ new Map();
		const n = (row.get(to) ?? 0) + 1;
		row.set(to, n);
		const id = `link:${escapeName(source)}->${escapeName(target)}`;
		return n === 1 ? id : `${id}@${n}`;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/parser/names.js
/**
* A node name as v12's record action read its field: trimmed, and `""` read as `"` (only a
* quoted field holds `""`, so a bare one reads as itself trimmed). The parser, the facet's name
* syntax and its completion share it.
*/
function fieldName(raw) {
	const trimmed = raw.trim();
	return trimmed.includes("\"\"") ? trimmed.replaceAll("\"\"", "\"") : trimmed;
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/parser/values.js
/**
* Sankey values as v12 read them: `parseFloat` of the trimmed value field (`sankey.jison`'s
* record action), and what D394 does with them.
*/
const UPPER_E = 69;
const isSign = (c) => c === 43 || c === 45;
/** The end of the run of digits from `i`. */
function digitsEnd(s, i) {
	let j = i;
	while (isDigit(s.charCodeAt(j))) j++;
	return j;
}
/**
* The length of the prefix of `s` that `parseFloat` reads (its `StrDecimalLiteral`): an
* optional sign, then `Infinity` or digits with an optional fraction and exponent. 0 when it
* reads none (the value is NaN). `s` is trimmed, so there are no blanks before the number.
*/
function numberEnd(s) {
	const from = isSign(s.charCodeAt(0)) ? 1 : 0;
	if (s.startsWith("Infinity", from)) return from + 8;
	let i = digitsEnd(s, from);
	let digits = i - from;
	if (s.charCodeAt(i) === 46) {
		const j = digitsEnd(s, i + 1);
		digits += j - i - 1;
		if (digits > 0) i = j;
	}
	if (digits === 0) return 0;
	const e = s.charCodeAt(i);
	if (e !== 101 && e !== UPPER_E) return i;
	const at = isSign(s.charCodeAt(i + 1)) ? i + 2 : i + 1;
	const end = digitsEnd(s, at);
	return end > at ? end : i;
}
/** Reads a (trimmed) value field as v12 did. */
function readValue(text) {
	const value = parseFloat(text);
	const end = numberEnd(text);
	return end === 0 || end === text.length ? { value } : {
		value,
		rest: text.slice(end).trimStart()
	};
}
/** The `SANKEY_VALUE_TRAILING_TEXT` message (and the hover's) for a value with `rest`. */
const trailingTextMessage = (text, { value, rest = "" }) => `Only the number at the start of the value "${text}" is read (${String(value)}): the text "${rest}" after it is ignored.`;
/**
* Whether the layout draws `value` as it is (D394): a finite number of 0 or more. NaN and
* negative values count as 0; so does an infinite one, with which d3-sankey would draw that
* node and its links with NaN.
*/
const drawable = (value) => value >= 0 && value !== 1e400;
/** Why the layout does not draw `value` as it is, for messages; undefined when it does. */
function invalidity(value) {
	if (Number.isNaN(value)) return "is not a number";
	if (value === 1e400) return "is not a finite number";
	if (value < 0) return "is negative";
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/parser/parser.js
/**
* Sankey parser: recursive descent over the {@link lex} tokens (gated against v12's jison
* lexer, #494), producing a {@link SankeyModel}, the typed AST, statement spans and diagnostics
* (DESIGN §4.3). For the language facet (T6): each name is a `node` symbol, the first its
* definition (D398); the body is the one statement span, from `sankey` to its last row (its
* fold: rows have no span, so a row with a line break in a quoted name folds nothing, as the
* spec's "no folding beyond the body"); with a probe (R-LANG-7, D95) the parser records what it
* would accept at the probed token: the header, the start of a field, a comma, a line break.
*
* The grammar is v12's `sankey.jison` (LALR), ported rule for rule; `grammar/sankey.ebnf` is
* the normative form:
*
*     start  = SANKEY NEWLINE record ( NEWLINE record )* [ EOF ]
*     record = field COMMA field COMMA field
*     field  = DQUOTE ESCAPED_TEXT DQUOTE | NON_ESCAPED_TEXT
*
* The record action is v12's: each name is its field trimmed, `""` read as `"`; the value is
* `parseFloat` of the trimmed value field. Then, as decided for v13:
*
* - a cycle (a self-link included) is an error (D393), one per group of nodes that reach each
*   other, at the first link on it; v12 threw `circular link` at render;
* - a value that is NaN, negative or infinite counts as 0 (D394), with one warning listing
*   every such row; a value with text after its number gets a warning of its own.
*
* Unlike jison the parser does not stop at the first syntax error: it reports it, skips to
* the next line and carries on (R-PARSE-4). A row with an error adds nothing to the model.
*/
/** What may start a field. */
const FIELD_START = [SankeyKind.Text, SankeyKind.OpenQuote];
/**
* Kinds a probe's cursor follows rather than extends when the token ends at the offset: a
* comma (the next field comes after it) and the quotes.
*/
const PROBE_FOLLOWS = kindSet(SankeyKind.Comma, SankeyKind.OpenQuote, SankeyKind.CloseQuote);
/** Tokens that end no row: what the body's span does not run to. */
const NOT_IN_BODY = kindSet(Kind.Newline, Kind.Comment, Kind.Directive, Kind.Space, SankeyKind.Eof, Kind.EOF);
const HEADER = ["`sankey`"];
const ROW = ["a row such as `Coal,Electricity,12.5`"];
/** What is expected where each field starts. */
const EXPECTED = {
	source: ROW,
	target: ["a target name"],
	value: ["a value such as `12.5`"]
};
const COMMA = ["a comma"];
const LINE_BREAK = ["a line break"];
const QUOTED_TEXT = ["the text of the quoted field"];
const CLOSE_QUOTE = ["the closing `\"`"];
const HEADER_HINT = "a sankey diagram starts with `sankey` on a line of its own";
const ROWS_HINT = "rows such as `Coal,Electricity,12.5` follow `sankey`, one per line";
const HEADER_BLANKS_HINT = "remove the blanks after `sankey`";
const THREE_FIELDS_HINT = "a row has three fields: source, target and value";
const ONE_HEADER_HINT = "`sankey` comes only once, on the first line";
const NO_TITLE_HINT = "sankey has no `title`, `accTitle` or `accDescr` statements: set `title` in the front matter";
const BLANK_LINE_HINT = "a line of blanks may not come between rows: remove the blanks, or the line";
const AFTER_QUOTE_HINT = "only a comma or a line break may follow the closing `\"` of a quoted field";
const QUOTE_HINT = "a `\"` may only start a field; inside a quoted field write it as `\"\"`";
const EMPTY_FIELD_HINT = "a field may not be empty";
const EMPTY_QUOTES_HINT = "a quoted field may not be empty";
const ASCII_HINT = "sankey text takes printable ASCII characters only";
const ENTITY_HINT = "sankey text takes printable ASCII characters only, and no `#…;` entities";
/** An entity as v12 encoded it: `#name;` or `#123;`. */
const ENTITY = /^#\w+;/;
/** The keywords of other diagrams' title statements, as a field's first word. */
const TITLE_WORD = /^(?:title|acctitle|accdescr)\b/i;
/**
* A quoted field's name that makes it a quoted markdown string (#1368): one pair of backticks
* around text with no backtick, as core's label handler reads `"`…`"`.
*/
const RE_IN_BACKTICKS = /^`[^`]*`$/;
/** The sankey header keyword, as a field. */
const KEYWORD = /^sankey(?:-beta)?$/i;
/** Parse a sankey diagram. Never throws: problems are error diagnostics. */
function parseSankey(src, options = {}) {
	return new SankeyParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method; a rule that fails records a diagnostic and throws
* {@link STOP}, and the row loop recovers.
*/
var SankeyParser = class {
	src;
	options;
	pre;
	lexed;
	st = new ParseState();
	c;
	probe;
	/** The body's span, from `sankey` to the end of its last row. */
	body;
	ids = new LinkIds();
	nodes = [];
	byName = /* @__PURE__ */ new Map();
	links = [];
	children = [];
	/** `sankey` was read; a missing one was reported once, so a later one is the header. */
	headerSeen = false;
	constructor(src, options) {
		this.src = src;
		this.options = options;
		const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS);
		this.pre = pre;
		this.probe = probe;
		this.lexed = lex(src, pre.bodyStart, bodySourceView(src, pre), probe);
		this.c = tokenCursor(this.lexed.tokens, probe);
	}
	parse() {
		this.start();
		this.rows();
		this.endBody();
		this.cycles();
		this.values();
		const { st, pre, src } = this;
		st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
		const title = pre.frontMatter?.title;
		const model = {
			nodes: this.nodes,
			links: this.links.map(({ source, target, value, flow, ast, range }) => ({
				source,
				target,
				value,
				flow,
				ast,
				range
			})),
			...title !== void 0 ? { title } : {},
			warnings: parseWarnings(st)
		};
		return finishDocument(st, model, {
			start: pre.bodyStart,
			end: src.length,
			children: this.children
		}, this.c.tokens, this.options, this.probe);
	}
	/** A token's text as v12's lexer matched it (`Lexed.text`). */
	raw(j) {
		return this.lexed.text(j);
	}
	range(j) {
		return tokenRange(this.c.tokens, j);
	}
	/**
	* `[from, to)` of token `j`'s v12 text `text`, when the source there reads as `text`; else
	* the token's range (a comment or directive cut out of it, a CRLF, a collapsed run).
	*/
	exact(j, text, from, to) {
		const r = this.range(j);
		if (this.src.slice(r.start, r.end) !== text) return r;
		return {
			start: r.start + from,
			end: r.start + to
		};
	}
	/** Whether the row ends at the cursor: a line break or the end of the text. */
	atRowEnd() {
		const k = this.c.kind;
		return k === Kind.Newline || k === SankeyKind.Eof || k === Kind.EOF;
	}
	/** How an error message names the token at the cursor. */
	found() {
		const { c } = this;
		const k = c.kind;
		if (k === Kind.EOF || k === SankeyKind.Eof) return "the end of the text";
		if (k === Kind.Newline) return "a line break";
		if (k === Kind.Error) return foundCharacters(this.src.slice(c.start, c.end));
		const raw = this.raw(c.pos);
		if (raw.trim() === "") return raw === "" ? "the end of the text" : "blanks";
		return foundText(k, raw);
	}
	/** The hint for the token at the cursor, else `fallback`. */
	hint(fallback) {
		const { c } = this;
		if (c.kind === Kind.Error) return ENTITY.test(this.src.slice(c.start, c.end)) ? ENTITY_HINT : ASCII_HINT;
		if (c.kind === SankeyKind.OpenQuote) return QUOTE_HINT;
		return fallback;
	}
	/**
	* Report what was found where `names` were expected, then stop the row. The range and what
	* the message names are the token at the cursor, unless `at` is given with what it is.
	*/
	fail(names, hint, at) {
		const { c } = this;
		const here = c.kind === Kind.EOF || c.kind === SankeyKind.Eof ? {
			start: c.start,
			end: c.start
		} : c.range;
		this.st.diagnostics.unexpected("UNEXPECTED", at?.range ?? here, names, at?.found ?? this.found(), void 0, this.hint(hint));
		throw STOP;
	}
	/** Skip to the next line after an error (R-PARSE-4), and past its line break. */
	recover() {
		const { c } = this;
		c.recovering();
		while (c.kind !== Kind.EOF && c.kind !== Kind.Newline) c.next();
		c.eat(Kind.Newline);
	}
	/** Run one rule; on failure, skip to the next line. */
	guarded(rule) {
		try {
			rule();
		} catch (error) {
			if (error !== STOP) throw error;
			this.recover();
		}
	}
	unclosed(open) {
		const at = this.range(open);
		this.st.diagnostics.error("UNCLOSED_STRING", "Unclosed quote: the `\"` has no closing `\"`. Add `\"` after the field's text.", at);
		throw STOP;
	}
	/** `SANKEY NEWLINE`. Without it the rows are still read, and a later `sankey` is taken as it. */
	start() {
		this.guarded(() => {
			if (!this.c.at(SankeyKind.Sankey)) this.fail(HEADER, HEADER_HINT);
			this.header();
		});
	}
	header() {
		const { c } = this;
		this.headerSeen = true;
		this.body = this.st.beginStatement("sankey", c.start);
		c.next();
		if (c.eat(Kind.Newline)) return;
		const blanks = c.kind === SankeyKind.Text && this.raw(c.pos).trim() === "";
		this.fail(LINE_BREAK, blanks ? HEADER_BLANKS_HINT : ROWS_HINT);
	}
	/** `record { NEWLINE record } [ EOF ]`. */
	rows() {
		const { c } = this;
		while (c.kind !== Kind.EOF) {
			if (c.kind === SankeyKind.Eof && this.children.length > 0) {
				c.next();
				continue;
			}
			if (!this.headerSeen && c.kind === SankeyKind.Sankey) {
				this.guarded(() => this.header());
				continue;
			}
			this.guarded(this.line);
		}
		if (this.probe) this.probeEnd();
	}
	/**
	* After the last token, at the probed end of the text (v12 trimmed the blanks and line
	* breaks there): past a line break a row may start, and after a comma a field.
	*/
	probeEnd() {
		const { c } = this;
		let j = c.pos - 1;
		while (j >= 0 && NOT_IN_BODY[c.tokens.kind[j] ?? 0] === 1) j--;
		const after = j >= 0 ? c.tokens.end[j] ?? 0 : 0;
		if (/[\n\r]/.test(this.src.slice(after, c.start))) c.tested(FIELD_START);
		else if (c.tokens.kind[j] === SankeyKind.Comma) c.tested(FIELD_START);
	}
	/** Close the body's span at the end of the last token of a row. */
	endBody() {
		const { body, c } = this;
		if (!body) return;
		const t = c.tokens;
		let j = t.length - 1;
		while (j >= 0 && NOT_IN_BODY[t.kind[j] ?? 0] === 1) j--;
		this.st.endStatement(body, Math.max(body.range.start, t.end[j] ?? 0));
	}
	/** A row and the line break after it (one closure per parse, not per row). */
	line = () => {
		const { c } = this;
		this.row();
		if (c.at(Kind.Newline)) c.next();
		else if (c.kind !== SankeyKind.Eof && c.kind !== Kind.EOF) this.fail(LINE_BREAK, this.afterValueHint());
	};
	/** `field COMMA field COMMA field`. */
	row() {
		const source = this.field("source");
		this.comma(source);
		const target = this.field("target");
		this.comma(target);
		const value = this.field("value");
		this.addLink(source, target, value);
	}
	/** The `,` after a source or target field. */
	comma(after) {
		const { c } = this;
		if (c.eat(SankeyKind.Comma)) return;
		let hint;
		if (after.quoted && c.kind === SankeyKind.Text) hint = AFTER_QUOTE_HINT;
		else if (this.atRowEnd()) {
			if (!after.quoted && after.raw.trim() === "") this.fail(ROW, BLANK_LINE_HINT, {
				range: after.whole,
				found: "a line of blanks"
			});
			if (KEYWORD.test(after.text)) hint = ONE_HEADER_HINT;
			else if (TITLE_WORD.test(after.text)) hint = NO_TITLE_HINT;
			else hint = THREE_FIELDS_HINT;
		}
		this.fail(COMMA, hint);
	}
	/** The hint after a complete row that does not end there. */
	afterValueHint() {
		const k = this.c.kind;
		if (k === SankeyKind.Comma) return THREE_FIELDS_HINT;
		if (k === SankeyKind.Text) return AFTER_QUOTE_HINT;
	}
	/**
	* `DQUOTE ESCAPED_TEXT DQUOTE | NON_ESCAPED_TEXT`, read as v12's record action did: trimmed,
	* and for a name `""` as `"`.
	*/
	field(role) {
		const { c } = this;
		if (c.at(SankeyKind.Text)) {
			const j = c.next();
			const raw = this.raw(j);
			const from = raw.length - raw.trimStart().length;
			const range = this.exact(j, raw, from, from + raw.trim().length);
			return this.read(role, j, false, range, this.range(j));
		}
		if (!c.at(SankeyKind.OpenQuote)) {
			let hint;
			if (c.kind === SankeyKind.Comma) hint = EMPTY_FIELD_HINT;
			else if (role !== "source" && this.atRowEnd()) hint = THREE_FIELDS_HINT;
			this.fail(EXPECTED[role], hint);
		}
		const open = c.next();
		if (c.at(SankeyKind.CloseQuote)) this.fail(QUOTED_TEXT, EMPTY_QUOTES_HINT);
		if (!c.at(SankeyKind.EscapedText)) this.fail(QUOTED_TEXT);
		const j = c.next();
		if (c.at(SankeyKind.CloseQuote)) {
			const whole = {
				start: this.range(open).start,
				end: this.range(c.next()).end
			};
			return this.read(role, j, true, whole, whole);
		}
		if (c.kind === SankeyKind.EscapedText || c.kind === Kind.EOF) this.unclosed(open);
		this.fail(CLOSE_QUOTE);
	}
	/** Field `j` as read: its text trimmed, and for a name `""` as `"`. */
	read(role, j, quoted, range, whole) {
		const raw = this.raw(j);
		return {
			raw,
			text: role === "value" ? raw.trim() : fieldName(raw),
			quoted,
			range,
			whole
		};
	}
	/**
	* v12's `findOrCreateNode`: the node's index, added at its first occurrence. Each occurrence
	* is a `node` symbol (D398), the first its definition.
	*/
	node(field, into) {
		const name = field.text;
		const known = this.byName.get(name);
		this.st.symbol(name, "node", field.range, known === void 0 ? "def" : "ref");
		if (known !== void 0) return known;
		const ast = nodeAstId(name);
		this.byName.set(name, this.nodes.length);
		this.nodes.push({
			id: name,
			ast,
			range: field.range,
			...field.quoted && RE_IN_BACKTICKS.test(name) ? { markdown: true } : {}
		});
		checkLimit(this.st.diagnostics, "maxNodes", this.nodes.length, this.options.maxNodes ?? 1e400, "nodes", field.range);
		into.push({
			id: ast,
			type: "Node",
			range: field.range,
			name
		});
		return this.nodes.length - 1;
	}
	/** v12's record action: both nodes, then the link with `parseFloat` of the value. */
	addLink(source, target, value) {
		const firsts = [];
		const from = this.node(source, firsts);
		const to = this.node(target, firsts);
		const read = readValue(value.text);
		const number = read.value;
		const range = {
			start: source.range.start,
			end: value.range.end
		};
		const ast = this.ids.next(source.text, target.text, from, to);
		this.links.push({
			source: source.text,
			target: target.text,
			value: number,
			flow: drawable(number) ? number : 0,
			ast,
			range,
			from,
			to,
			valueField: value
		});
		checkLimit(this.st.diagnostics, "maxEdges", this.links.length, this.options.maxEdges ?? 1e400, "links", range);
		const link = {
			id: ast,
			type: "Link",
			range,
			source: field(source),
			target: field(target),
			value: field(value)
		};
		if (firsts.length > 0) link.children = firsts;
		this.children.push(link);
		this.trailingText(value, read);
	}
	/** `1;`, `1 2`: v12's `parseFloat` read the number and dropped the rest (D394). */
	trailingText(value, read) {
		if (read.rest === void 0) return;
		this.st.diagnostics.warning(SANKEY_VALUE_TRAILING_TEXT, trailingTextMessage(value.text, read), this.restRange(value, read.rest));
	}
	/** The source range of a value's last `rest.length` characters, else the whole field. */
	restRange(value, rest) {
		const r = value.range;
		const inSource = this.src.slice(r.start, r.end);
		const at = value.quoted ? inSource.indexOf(value.text) : 0;
		if (at < 0 || inSource.slice(at, at + value.text.length) !== value.text) return r;
		const end = r.start + at + value.text.length;
		return {
			start: end - rest.length,
			end
		};
	}
	/** D393: one error per group of nodes on a cycle, at its first link in row order. */
	cycles() {
		for (const k of cycleLinks(this.nodes.length, this.links)) {
			const link = this.links[k];
			if (!link) continue;
			this.st.diagnostics.error(SANKEY_CYCLE, `Sankey diagrams cannot have circular links, and "${link.source}" is part of one.`, link.range);
		}
	}
	/**
	* D394: one warning for every value that is NaN, negative or infinite, at the first, listing
	* each row in `related` and, for the render warning, its link's AST id in `astIds`.
	*/
	values() {
		const bad = this.links.filter((l) => !drawable(l.value));
		const first = bad[0];
		if (!first) return;
		const message = bad.length === 1 ? `${upper(describe(first))} ${invalidity(first.value) ?? ""}, so the link counts as 0.` : `${bad.length} links have a value that is not a finite number of 0 or more (the first is ${describe(first)}), so each counts as 0.`;
		const warning = {
			severity: "warning",
			code: SANKEY_INVALID_VALUE,
			message,
			range: first.valueField.range,
			related: bad.map((l) => ({
				message: `${upper(describe(l))} ${invalidity(l.value) ?? ""}: it counts as 0.`,
				range: l.valueField.range
			})),
			astIds: bad.map((l) => l.ast)
		};
		this.st.diagnostics.list.push(warning);
	}
};
/** A field as the AST keeps it. */
const field = ({ text, quoted, range }) => ({
	text,
	quoted,
	range
});
const upper = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const describe = (l) => `the value "${l.valueField.text}" of the link from "${l.source}" to "${l.target}"`;
/** The characters of a run no rule reads, for messages. */
function foundCharacters(run) {
	const entity = ENTITY.exec(run);
	if (entity) return `\`${entity[0]}\``;
	const ch = String.fromCodePoint(run.codePointAt(0) ?? 0);
	if (ch === "	") return "a tab";
	if (/\s/.test(ch)) return "a blank other than a space";
	if (/\p{Cc}|\p{Cf}/u.test(ch)) return "a control character";
	return `\`${ch}\``;
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/render/paint.js
/** The theme paints, read before the root is written so that its style declares their aliases. */
function paints(theme, labelStyle) {
	return {
		text: theme.color("textColor"),
		...labelStyle === "outlined" ? { halo: theme.color("mainBkg") } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/render/render.js
/** v12's inline `style="mix-blend-mode: multiply"` on every `g.link` (D392). */
const BLEND = styleText({ "mix-blend-mode": "multiply" });
/** Writes the whole `<svg>` document for a laid-out sankey diagram. */
function renderSankey(model, layout, ctx, w) {
	const scene = {
		w,
		layout,
		paint: paints(ctx.theme, layout.labelStyle)
	};
	openRoot(model, scene, ctx);
	drawNodes(scene);
	drawLabels(scene);
	drawLinks(scene);
	w.close();
}
/**
* The `<svg>` root. Sankey has no `accTitle`/`accDescr` syntax, so the front-matter title is
* the accessible name (D396), as a `<title>`; it is never drawn. The font family is the
* theme's: the layout measured the labels in it.
*/
function openRoot(model, { w, layout }, ctx) {
	const { theme } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "sankey",
		viewBox: layout.bounds,
		maxWidth: layout.useMaxWidth,
		title: model.title,
		attrs: { "font-family": font }
	});
}
/** v12 L154–172: one `g.node` per node at its corner, holding its rect. */
function drawNodes({ w, layout }) {
	w.open("g", { class: "nodes" });
	for (const n of layout.nodes) {
		w.open("g", {
			class: "node",
			"data-id": n.ast,
			"data-ast": n.ast,
			transform: translate(n.x0, n.y0)
		});
		w.leaf("rect", {
			width: n.x1 - n.x0,
			height: n.y1 - n.y0,
			fill: n.fill
		});
		w.close();
	}
	w.close();
}
/**
* v12 L206–225: `g.node-labels` at 14 px in `textColor` (v12's root `fill`), one `text` per
* node (`legacy`), or every `sankey-label-bg` then every `sankey-label-fg` (`outlined`). v12's
* halo was the background text's own stroke painted under its fill (`paint-order: stroke`);
* here the background text is stroked and the foreground text drawn over it, the same picture.
*/
function drawLabels({ w, layout, paint }) {
	const metrics = SANKEY_METRICS;
	w.open("g", {
		class: "node-labels",
		"font-size": layout.font.size,
		fill: paint.text
	});
	if (paint.halo) {
		const halo = {
			class: "sankey-label-bg",
			stroke: paint.halo,
			"stroke-width": metrics.outlineWidth,
			"stroke-linejoin": metrics.outlineJoin
		};
		for (const n of layout.nodes) drawLabel(w, n.ast, n.label, halo);
		for (const n of layout.nodes) drawLabel(w, n.ast, n.label, { class: "sankey-label-fg" });
	} else for (const n of layout.nodes) drawLabel(w, n.ast, n.label, {});
	w.close();
}
/**
* A label (D395, #1368). One line of one unstyled run is v12's `text` at the label's anchor,
* `dy` below the node's centre. Any other label (tags, a markdown string, line breaks) is the
* writer's block of lines and runs, aligned left inside the label's box.
*/
function drawLabel(w, ast, label, attrs) {
	if (label.line === void 0) {
		const { box, text } = label;
		w.label({
			...text,
			left: true
		}, box.x + box.width / 2, box.y + text.height / 2, {
			...attrs,
			"data-id": ast
		});
		return;
	}
	w.open("text", {
		...attrs,
		"data-id": ast,
		x: label.x,
		y: label.y,
		dy: label.dy,
		"text-anchor": label.anchor
	});
	w.text(label.line);
	w.close();
}
/** v12 L228–279: `g.links` holding one blended `g.link` per link, each with its path. */
function drawLinks(scene) {
	const { w, layout } = scene;
	w.open("g", {
		class: "links",
		fill: "none",
		"stroke-opacity": SANKEY_METRICS.linkOpacity
	});
	for (const link of layout.links) {
		w.open("g", {
			class: "link",
			"data-id": link.ast,
			"data-ast": link.ast,
			style: BLEND
		});
		const { from, c1, c2, to } = link.path;
		w.leaf("path", {
			d: w.path().moveTo(from.x, from.y).curveTo(c1.x, c1.y, c2.x, c2.y, to.x, to.y).done(),
			stroke: linkStroke(scene, link),
			"stroke-width": link.strokeWidth
		});
		w.close();
	}
	w.close();
}
/**
* A link's stroke by `linkColor`: its source's or target's fill, one colour for all, or a
* user-space gradient from the source's colour at `source.x1` to the target's at `target.x0`
* (D391). The colours are the layout's, so every link has one.
*/
function linkStroke({ w, layout }, link) {
	const from = link.sourceFill;
	const to = link.targetFill;
	switch (layout.linkColor) {
		case "source": return from;
		case "target": return to;
		case "gradient": return w.linearGradient({
			x1: link.path.from.x,
			x2: link.path.to.x,
			from,
			to
		});
		default: return layout.linkColor;
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-sankey@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-sankey/dist/plugin.js
/**
* v12's detector (`sankeyDetector.ts`, `/^\s*sankey(-beta)?/`): case-sensitive, no word
* boundary, on the text the pipeline hands `detector` (front matter, directives and `%%`
* comments already removed). `detectSankey` (`parser/detect.ts`) is the same test on a raw
* source, for callers that hold the text before preprocessing (conformance, editors).
*/
const DETECT = /^\s*sankey/;
/**
* The sankey plugin (DESIGN §12.1, spec #427): `layoutKind: 'custom'` with its own
* `SankeyLayout`. `parse` takes the whole source and the integrator's node and link limits
* (R-SEC-5); `layout` runs d3-sankey 0.12.3's layout (re-implemented) and measures the labels;
* `render` writes the whole `<svg>` document. Text output loads separately (D931). Labels are plain text (D395), so
* there is no `labels` hook, and sankey adds no theme variables (D152), so there is no `theme`
* table (as info's). The registry loads it from the package's `mermaid` manifest (#503);
* `configDefaults` are the `sankey` section's generated defaults.
*/
const sankey = {
	id: "sankey",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: sankeyConfigDefaults,
	detector: (text) => DETECT.test(text),
	parse: (text, ctx) => {
		const { maxNodes, maxEdges } = ctx.limits ?? resolveLimits(ctx.config);
		return parseSankey(text, {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxEdges
		});
	},
	layout: (model, ctx) => layoutSankey(model, ctx),
	render: (model, layout, ctx, w) => renderSankey(model, layout, ctx, w)
};
export { sankey };
