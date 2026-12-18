import { d as resolveLimits, o as checkDepth, s as checkLimit } from "./limits-ae4e8715.js";
import { u as isMonotoneMeasurer } from "./table-5029bc73.js";
import { a as configRanges, d as useMaxWidth, t as NON_NEGATIVE, u as shownValue } from "./readers-92d20c5a.js";
import { _ as TREEMAP_METRICS, a as blockOf, c as placed, d as readTreemapLabel, f as textWidth, g as MAX_TILE_WEIGHT, h as GOLDEN_RATIO, i as applyClassFont, l as placedBlock, m as truncateWithWidth, n as treemapValueOptions, o as isBoxRun, p as truncateBlock, r as treemapConfigDefaults, s as parseClassFont, t as TREEMAP_DEFAULTS, u as placedWithWidth, v as treemapValueFormat } from "./options-5e16d00a.js";
import { t as RectUnion } from "./bounds-e361c249.js";
import { t as growRect } from "./rect-869d5246.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { a as isWord, i as isSpace, n as isDigit, r as isLetter, t as isBlank } from "./word-space-9a1d88ed.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet, n as TRIVIA } from "./cursor-394d3dd4.js";
import { a as localOffset } from "./source-view-4c83cce3.js";
import { a as lineTokens, i as expectedMessage, n as abortStatement, o as nextLineStart, r as excerpt, s as strayBlankExtra, t as SameLineTracker } from "./line-tokens-5922f9ce.js";
import { c as idEscaper, s as foundText } from "./support-37177b07.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { a as textValue, c as withoutIndent, f as isBreak, i as textStatements, l as RuleLexer, r as textProbeMode, t as TITLE_STATEMENT } from "./rule-text-7fcea05e.js";
import { s as newlineAt } from "./diagnostics-03673152.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { s as openSvgRoot } from "./document-186fb429.js";
import { c as checkColor } from "./style-6f851805.js";
import { n as slotTint, t as slotOutline } from "./tint-2f5b90dd.js";
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/config.js
const TREEMAP_CONFIG_INVALID = "TREEMAP_CONFIG_INVALID";
/** The length keys: each a number of 0 or more (`minimum: 0` in the schema). */
const LENGTHS = [
	"nodeWidth",
	"nodeHeight",
	"padding",
	"diagramPadding"
];
/** The layout's options from the resolved `treemap` section, each checked. */
function treemapLayoutConfig(section, warn) {
	const given = section ?? {};
	const d = TREEMAP_DEFAULTS;
	const out = {
		nodeWidth: d.nodeWidth,
		nodeHeight: d.nodeHeight,
		padding: d.padding,
		diagramPadding: d.diagramPadding
	};
	const invalid = (key, wants, used) => warn({
		code: TREEMAP_CONFIG_INVALID,
		message: `treemap.${key} is ${shownValue(given[key])}, not ${wants}; using the default ${shownValue(used)}`
	});
	const number = configRanges("treemap", TREEMAP_CONFIG_INVALID, given, warn);
	for (const key of LENGTHS) out[key] = number(key, d[key], NON_NEGATIVE);
	return {
		...out,
		...treemapValueOptions(given, invalid)
	};
}
/** v12's `useMaxWidth` (default true): only a falsy value turns it off (`configureSvgSize`). */
function treemapUseMaxWidth(section) {
	return useMaxWidth(section?.useMaxWidth, "truthy");
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/sum.js
/**
* d3-hierarchy 3.1.2's `node.sum(d => d.value ?? 0)` at one node (`hierarchy/sum.js`): the
* node's own value (`+value || 0`) plus its children's, added from the last child to the first
* as d3 adds them, so a total is d3's to the bit. The layout (`layout/tiles.ts`) sums its tiles
* with it and hover (`facet/values.ts`) the model's sections, so hover states the value the
* renderer prints; this module imports nothing, so the language bundle holds no layout code.
* d3-hierarchy: https://github.com/d3/d3-hierarchy, ISC License, Copyright 2010-2021 Mike Bostock.
*/
/** `own` (as d3's `+value || 0`) plus `valueOf` of each child, last child first. */
function d3Sum(own, children, valueOf) {
	let value = +(own ?? 0) || 0;
	if (children) for (let i = children.length - 1; i >= 0; i--) value += valueOf(children[i]);
	return value;
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/layout/tiles.js
/** d3's `hierarchy` over the hidden root, then `sum` and `sort`, then the treemap. */
function tileTreemap(roots, options) {
	const root = hierarchy(roots);
	const depthFirst = eachBefore(root);
	sum(depthFirst);
	for (const t of depthFirst) t.children?.sort((a, b) => b.value - a.value);
	const sorted = eachBefore(root);
	position(sorted, options);
	const leaves = [];
	for (const t of sorted) if (t.children === void 0) leaves.push(t);
	return {
		root,
		branches: branchesOf(root),
		leaves
	};
}
function tile(node, depth, parent) {
	return {
		node,
		depth,
		parent,
		children: void 0,
		value: 0,
		weight: 0,
		x0: 0,
		y0: 0,
		x1: 0,
		y1: 0
	};
}
/** `hierarchy(root)`: a node's children are its model children; an empty list is none. */
function hierarchy(roots) {
	const root = tile(void 0, 0, void 0);
	if (roots.length === 0) return root;
	const stack = [[root, roots]];
	for (let top = stack.pop(); top; top = stack.pop()) {
		const [parent, rows] = top;
		const depth = parent.depth + 1;
		const children = [];
		for (const row of rows) {
			const child = tile(row, depth, parent);
			if (row.children.length > 0) stack.push([child, row.children]);
			children.push(child);
		}
		parent.children = children;
	}
	return root;
}
/** d3's `eachBefore` order: a node, then each child's subtree in order. */
function eachBefore(root) {
	const out = [];
	const stack = [root];
	for (let t = stack.pop(); t; t = stack.pop()) {
		out.push(t);
		const c = t.children;
		if (c) for (let i = c.length - 1; i >= 0; i--) stack.push(c[i]);
	}
	return out;
}
/** Nodes with children in d3's `descendants()` (breadth-first) order. */
function branchesOf(root) {
	if (!root.children) return [];
	const out = [root];
	for (const t of out) for (const child of t.children) if (child.children) out.push(child);
	return out;
}
const tileValue = (t) => t.value;
/** A leaf's own weight: its value when finite and positive, else 0. */
const ownWeight = (v) => Number.isFinite(v) && v > 0 ? v : 0;
/**
* `sum(d => d.value ?? 0)` (`d3Sum`): `+value || 0` plus the children's, after them. The
* weights add up the same way. When their total passes {@link MAX_TILE_WEIGHT}, every leaf weight
* is scaled by one power of two so the total stays below it: the tiling divides weights by
* weights, so that scale changes no rectangle, and below the limit (every value under 1e150)
* nothing is scaled.
*/
function sum(depthFirst) {
	let leaves = 0;
	let largest = 0;
	for (let i = depthFirst.length - 1; i >= 0; i--) {
		const t = depthFirst[i];
		const c = t.children;
		const value = d3Sum(t.node?.value, c, tileValue);
		let weight = 0;
		if (c) for (let j = c.length - 1; j >= 0; j--) weight += c[j].weight;
		else {
			weight = ownWeight(value);
			largest = Math.max(largest, weight);
			leaves++;
		}
		t.value = value;
		t.weight = weight;
	}
	if (depthFirst[0].weight <= MAX_TILE_WEIGHT) return;
	const scale = 2 ** (Math.log2(MAX_TILE_WEIGHT) - Math.ceil(Math.log2(largest)) - Math.ceil(Math.log2(leaves)));
	for (let i = depthFirst.length - 1; i >= 0; i--) {
		const t = depthFirst[i];
		t.weight = t.children ? t.children.reduce((s, child) => s + child.weight, 0) : t.weight * scale;
	}
}
/** v12's paddings: a node with children has a header band and a margin. */
const PAD = TREEMAP_METRICS.sectionPadding;
const PAD_TOP = TREEMAP_METRICS.sectionHeader + TREEMAP_METRICS.sectionPadding;
/** d3's `treemap(root)`: `positionNode` for every node in `eachBefore` order, then rounding. */
function position(depthFirst, options) {
	const root = depthFirst[0];
	root.x0 = root.y0 = 0;
	root.x1 = options.width;
	root.y1 = options.height;
	const inner = options.padding / 2;
	for (const t of depthFirst) {
		const p = t.depth === 0 ? 0 : inner;
		let x0 = t.x0 + p;
		let y0 = t.y0 + p;
		let x1 = t.x1 - p;
		let y1 = t.y1 - p;
		if (x1 < x0) x0 = x1 = (x0 + x1) / 2;
		if (y1 < y0) y0 = y1 = (y0 + y1) / 2;
		t.x0 = x0;
		t.y0 = y0;
		t.x1 = x1;
		t.y1 = y1;
		if (t.children) {
			const area = {
				x0: x0 + (PAD - inner),
				y0: y0 + (PAD_TOP - inner),
				x1: x1 - (PAD - inner),
				y1: y1 - (PAD - inner)
			};
			if (area.x1 < area.x0) area.x0 = area.x1 = (area.x0 + area.x1) / 2;
			if (area.y1 < area.y0) area.y0 = area.y1 = (area.y0 + area.y1) / 2;
			squarify(t, area);
		}
	}
	for (const t of depthFirst) {
		t.x0 = Math.round(t.x0);
		t.y0 = Math.round(t.y0);
		t.x1 = Math.round(t.x1);
		t.y1 = Math.round(t.y1);
	}
}
/** `squarifyRatio(φ, parent, x0, y0, x1, y1)`, over `area`, which it uses up. */
function squarify(parent, area) {
	const nodes = parent.children;
	const n = nodes.length;
	let value = parent.weight;
	let i0 = 0;
	let i1 = 0;
	while (i0 < n) {
		const dx = area.x1 - area.x0;
		const dy = area.y1 - area.y0;
		let sumValue;
		do
			sumValue = nodes[i1++].weight;
		while (!sumValue && i1 < n);
		let minValue = sumValue;
		let maxValue = sumValue;
		const alpha = Math.max(dy / dx, dx / dy) / (value * GOLDEN_RATIO);
		let beta = sumValue * sumValue * alpha;
		let minRatio = Math.max(maxValue / beta, beta / minValue);
		for (; i1 < n; ++i1) {
			const nodeValue = nodes[i1].weight;
			sumValue += nodeValue;
			if (nodeValue < minValue) minValue = nodeValue;
			if (nodeValue > maxValue) maxValue = nodeValue;
			beta = sumValue * sumValue * alpha;
			const newRatio = Math.max(maxValue / beta, beta / minValue);
			if (newRatio > minRatio) {
				sumValue -= nodeValue;
				break;
			}
			minRatio = newRatio;
		}
		const row = {
			nodes,
			i0,
			i1,
			value: sumValue
		};
		if (dx < dy) {
			const end = value ? area.y0 + dy * sumValue / value : area.y1;
			dice(row, {
				...area,
				y1: end
			});
			if (value) area.y0 = end;
		} else {
			const end = value ? area.x0 + dx * sumValue / value : area.x1;
			slice(row, {
				...area,
				x1: end
			});
			if (value) area.x0 = end;
		}
		value -= sumValue;
		i0 = i1;
	}
}
/** `treemapDice`: the row side by side in x. */
function dice(row, span) {
	const k = row.value && (span.x1 - span.x0) / row.value;
	let x = span.x0;
	for (let i = row.i0; i < row.i1; i++) {
		const node = row.nodes[i];
		node.y0 = span.y0;
		node.y1 = span.y1;
		node.x0 = x;
		node.x1 = x += node.weight * k;
	}
}
/** `treemapSlice`: the row stacked in y. */
function slice(row, span) {
	const k = row.value && (span.y1 - span.y0) / row.value;
	let y = span.y0;
	for (let i = row.i0; i < row.i1; i++) {
		const node = row.nodes[i];
		node.x0 = span.x0;
		node.x1 = span.x1;
		node.y0 = y;
		node.y1 = y += node.weight * k;
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/layout/layout.js
/** For a layout run without a `warn` sink (unit tests, the invariants). */
const ignoreWarning = () => void 0;
function classFontOf(frame, name, base) {
	return name !== void 0 && frame.classFonts ? applyClassFont(frame.classFonts.get(name), base) : base;
}
function classFontsOf(model) {
	let map;
	for (const c of model.classes) {
		const parsed = parseClassFont(c.styles);
		if (parsed) (map ??= /* @__PURE__ */ new Map()).set(c.name, parsed);
	}
	return map;
}
function leafFontCache(family) {
	const fonts = new Array(TREEMAP_METRICS.simple.labelSize + 1);
	return (size) => {
		if (!Number.isInteger(size) || size < 0 || size > TREEMAP_METRICS.simple.labelSize) return {
			family,
			size,
			weight: 400
		};
		return fonts[size] ??= {
			family,
			size,
			weight: 400
		};
	};
}
function computeBounds(sections, leaves, title, canvas) {
	const box = new Box();
	for (const s of sections) {
		box.add(growRect(s.box, canvas.strokes.section / 2));
		box.add(s.header);
		if (s.label) box.add(s.label.box);
		if (s.valueText) box.add(s.valueText.box);
	}
	for (const l of leaves) {
		box.add(growRect(l.box, canvas.strokes.leaf / 2));
		if (l.label) box.add(l.label.box);
		if (l.valueText) box.add(l.valueText.box);
	}
	if (sections.length === 0 && leaves.length === 0) box.add({
		x: 0,
		y: 0,
		width: canvas.width,
		height: canvas.height + canvas.band
	});
	if (title) box.add(title.box);
	return growRect(box.rect(), canvas.pad);
}
/** Lays out a treemap in px. */
function layoutTreemap(model, ctx) {
	const config = treemapLayoutConfig(ctx.config.treemap, ctx.warn ?? ignoreWarning);
	const width = config.nodeWidth ? config.nodeWidth * TREEMAP_METRICS.canvasScale : TREEMAP_METRICS.fallbackWidth;
	const height = config.nodeHeight ? config.nodeHeight * TREEMAP_METRICS.canvasScale : TREEMAP_METRICS.fallbackHeight;
	const family = ctx.theme.value("fontFamily");
	const titleFont = {
		family,
		size: ctx.theme.number("treemapTitleFontSize"),
		weight: 400
	};
	const reading = labelContext(ctx);
	const head = readTitle(model.title, titleFont, reading, ctx.measurer);
	const { band } = head;
	const frame = {
		measurer: ctx.measurer,
		family,
		config,
		format: treemapValueFormat(config.valueFormat),
		model,
		classFonts: classFontsOf(model),
		sectionLabelFont: {
			family,
			size: TREEMAP_METRICS.sectionLabelSize,
			weight: 700
		},
		sectionValueFont: {
			family,
			size: TREEMAP_METRICS.sectionValueSize,
			weight: 400
		},
		leafFont: leafFontCache(family),
		labels: reading,
		band,
		titleSize: titleFont.size
	};
	const tree = tileTreemap(model.roots, {
		width,
		height,
		padding: config.padding
	});
	const complex = tree.leaves.length > TREEMAP_METRICS.complexLeaves;
	const fit = complex ? TREEMAP_METRICS.complex : TREEMAP_METRICS.simple;
	const fills = new Ordinal(13, 1);
	const labels = new Ordinal(12);
	for (const t of tree.branches) fills.slot(t.node?.name ?? "");
	for (const t of tree.branches) if (t.node) labels.slot(t.node.name);
	for (const t of tree.leaves) if (t.node) labels.slot(t.node.name);
	const sections = [];
	tree.branches.forEach((t, index) => {
		if (t.node) sections.push(sectionOf(t, index, frame, fills, labels));
	});
	const leaves = [];
	tree.leaves.forEach((t, index) => {
		if (t.node) leaves.push(leafOf(t, index, frame, fit, fills, labels));
	});
	const title = head.text && titleOf(head.text, head.block, width, frame);
	const strokes = {
		section: ctx.theme.number("treemapSectionStrokeWidth"),
		leaf: ctx.theme.number("treemapLeafStrokeWidth")
	};
	const bounds = computeBounds(sections, leaves, title, {
		width,
		height,
		band,
		pad: config.diagramPadding,
		strokes
	});
	return {
		width,
		height,
		titleBand: band,
		padding: config.padding,
		complex,
		sections,
		leaves,
		...title ? { title } : {},
		strokes,
		bounds
	};
}
/** The label handler's context from the layout's: a run without `warn` drops the warning. */
function labelContext(ctx) {
	const warn = ctx.warn ?? ignoreWarning;
	return ctx.inline ? {
		config: ctx.config,
		warn,
		inline: ctx.inline
	} : {
		config: ctx.config,
		warn
	};
}
/**
* The title read by the label rule (#1368), its block when it is not one line of text in one
* style, and the title band: none without a title, wider by the extra lines of a title of
* several lines.
*/
function readTitle(title, font, labels, measurer) {
	if (!title) return { band: 0 };
	const text = readTreemapLabel(title, false, labels, font, measurer);
	if (text.line !== void 0) return {
		text,
		band: TREEMAP_METRICS.titleBand
	};
	const block = blockOf(text, font, measurer);
	return {
		text,
		block,
		band: TREEMAP_METRICS.titleBand + Math.max(0, block.lines.length - 1) * block.lineHeight
	};
}
/**
* Whether a value is printed: under `showValues`, and not when 0 (v12 printed nothing for a
* falsy value, so NaN neither) nor when not finite (D402: a sum that overflows, or a value of
* 309 digits, prints nothing either).
*/
function shows(frame, value) {
	return frame.config.showValues && value !== 0 && Number.isFinite(value);
}
/** d3's rectangle of `t`, moved down by the title band. */
function rectOf(t, band) {
	return {
		x: t.x0,
		y: t.y0 + band,
		width: t.x1 - t.x0,
		height: t.y1 - t.y0
	};
}
/** `inner` lies inside `outer`. */
function inside(inner, outer) {
	return inner.x >= outer.x && inner.y >= outer.y && inner.x + inner.width <= outer.x + outer.width && inner.y + inner.height <= outer.y + outer.height;
}
/**
* A section (`:164-310`): its header label at `(6, 12.5)`, bold 12 px, truncated with `...` to
* the space v12 left it (`w − 12`, or `w − 56` before a value; at least 15); its value
* right-aligned at `w − 10`, 10 px. Either is hidden when it does not fit inside the section.
*/
function sectionOf(t, index, frame, fills, labels) {
	const node = t.node;
	const box = rectOf(t, frame.band);
	const headerY = box.y + TREEMAP_METRICS.sectionHeader / 2;
	const showValue = shows(frame, t.value);
	const labelFont = classFontOf(frame, node.classSelector, frame.sectionLabelFont);
	const space = showValue ? box.width - TREEMAP_METRICS.sectionValueInset - TREEMAP_METRICS.sectionValueEstimate - TREEMAP_METRICS.sectionLabelGap - TREEMAP_METRICS.sectionLabelX : box.width - TREEMAP_METRICS.sectionLabelX - TREEMAP_METRICS.sectionLabelRightPad;
	const label = sectionLabel(node.name, node.markdown === true, frame, labelFont, {
		space: Math.max(TREEMAP_METRICS.sectionLabelMinWidth, space),
		at: {
			x: box.x + TREEMAP_METRICS.sectionLabelX,
			y: headerY,
			anchor: "start",
			baseline: "middle"
		}
	});
	const valueText = showValue ? placed(frame.format(t.value), classFontOf(frame, node.classSelector, frame.sectionValueFont), frame.measurer, {
		x: box.x + box.width - TREEMAP_METRICS.sectionValueInset,
		y: headerY,
		anchor: "end",
		baseline: "middle"
	}) : void 0;
	return {
		index,
		node,
		depth: t.depth,
		value: t.value,
		box,
		header: {
			x: box.x,
			y: box.y,
			width: box.width,
			height: TREEMAP_METRICS.sectionHeader
		},
		colorKey: node.name,
		fill: fills.slot(node.name),
		labelColor: labels.slot(node.name),
		...label && inside(label.box, box) ? { label } : {},
		...valueText && inside(valueText.box, box) ? { valueText } : {}
	};
}
/**
* A section's header label truncated to `space`, or undefined when nothing of it is left. A
* label of several lines or styled runs (#1368) keeps its first line, as the header is one line
* high, with `...` after it when lines were cut off.
*/
function sectionLabel(name, markdown, frame, font, { space, at }) {
	const { measurer } = frame;
	const read = readTreemapLabel(name, markdown, frame.labels, font, measurer);
	if (read.line !== void 0) {
		const cut = truncateWithWidth(measurer, read.line, font, space);
		return cut && cut.text !== "" ? placedWithWidth(cut.text, cut.width, font, at) : void 0;
	}
	const block = truncateBlock(blockOf(read, font, measurer), font, measurer, space, true);
	return block && block.lines.length > 0 ? placedBlock(block, font, at) : void 0;
}
/**
* A leaf (`:312-523`): its label centred, starting at 38 px (16 px past 20 leaves, or the
* class's `font-size`), shrunk 1 px at a time to fit the width, then the height with the value
* under it, hidden below the minimum; its value under it at 0.6 of the label's size, hidden
* when it does not fit.
*/
function leafOf(t, index, frame, fit, fills, labels) {
	const node = t.node;
	const box = rectOf(t, frame.band);
	const colorKey = t.parent?.node?.name ?? "";
	const text = fitLeaf(t, box, frame, fit);
	return {
		index,
		node,
		depth: t.depth,
		value: t.value,
		box,
		colorKey,
		fill: fills.slot(colorKey),
		labelColor: labels.slot(node.name),
		...text
	};
}
/** Value font size for a leaf whose label was fitted to `size`. */
const valueSizeOf = (size, fit) => Math.max(fit.minValueSize, Math.min(fit.valueSize, Math.round(size * TREEMAP_METRICS.valueScale)));
/** Binary search for the largest integer size in `[lo, upper]` with width at most `maxWidth`. */
function searchLineSize(ctx, line, lo, loW, upper) {
	const { measurer } = ctx.frame;
	let bestSize = lo;
	let bestWidth = loW;
	let hi = upper;
	while (bestSize < hi) {
		const mid = bestSize + Math.ceil((hi - bestSize) / 2);
		const w = textWidth(measurer, line, ctx.fontAt(mid));
		if (w <= ctx.availableWidth) {
			bestSize = mid;
			bestWidth = w;
		} else hi = mid - 1;
	}
	return {
		size: bestSize,
		width: bestWidth
	};
}
/** Descending 1px scan for custom measurers that do not guarantee monotone widths. */
function fitNonMonotoneLine(ctx, line) {
	const { measurer } = ctx.frame;
	const { fontAt, availableWidth, availableHeight, fit } = ctx;
	const minSize = fit.minLabelSize;
	let size = ctx.startSize;
	let width = textWidth(measurer, line, fontAt(size));
	while (width > availableWidth && size > minSize) {
		size--;
		width = textWidth(measurer, line, fontAt(size));
	}
	const beforeHeight = size;
	while (size + fit.gap + valueSizeOf(size, fit) > availableHeight && size > minSize) size--;
	if (size !== beforeHeight) width = textWidth(measurer, line, fontAt(size));
	return {
		size,
		width
	};
}
/** Probes around a proportional size estimate to narrow `[minSize, hi]` in 1–2 measurements. */
function probeLineSize(ctx, line, probe, hi) {
	const { measurer } = ctx.frame;
	const { fontAt, availableWidth } = ctx;
	const probeW = textWidth(measurer, line, fontAt(probe));
	if (probeW <= availableWidth) {
		if (probe === hi) return {
			size: probe,
			width: probeW
		};
		const upW = textWidth(measurer, line, fontAt(probe + 1));
		if (upW > availableWidth) return {
			size: probe,
			width: probeW
		};
		return searchLineSize(ctx, line, probe + 1, upW, hi);
	}
	const down = probe - 1;
	if (down < ctx.fit.minLabelSize) return down;
	const downW = textWidth(measurer, line, fontAt(down));
	return downW <= availableWidth ? {
		size: down,
		width: downW
	} : down - 1;
}
/**
* Largest integer font size in `[minSize, startSize]` where `line` fits `availableWidth`,
* or `minSize` if even that overflows. Probes proportionally before binary search.
*/
function fitLineSize(ctx, line, startSize) {
	const { measurer } = ctx.frame;
	const { fontAt, availableWidth } = ctx;
	const minSize = ctx.fit.minLabelSize;
	const hiW = textWidth(measurer, line, fontAt(startSize));
	if (hiW <= availableWidth || startSize <= minSize) return {
		size: startSize,
		width: hiW
	};
	let hi = startSize - 1;
	const est = Math.floor(startSize * availableWidth / hiW);
	if (est > minSize) {
		const probed = probeLineSize(ctx, line, Math.min(hi, est), hi);
		if (typeof probed !== "number") return probed;
		hi = probed;
	}
	const minW = textWidth(measurer, line, fontAt(minSize));
	if (minW > availableWidth) return {
		size: minSize,
		width: minW
	};
	return searchLineSize(ctx, line, minSize, minW, hi);
}
/** Places a leaf's value beneath its label, or returns `{ label }` when it does not fit. */
function withLeafValue(ctx, label, labelHeight, size, centreX) {
	const { tile, box, frame, fit, fontAt, availableWidth } = ctx;
	if (!shows(frame, tile.value)) return { label };
	const vSize = valueSizeOf(size, fit);
	const top = box.height / 2 + labelHeight / 2 + fit.gap;
	if (top + vSize > box.height - TREEMAP_METRICS.leafValueBottomPad || vSize < fit.minValueSize) return { label };
	const valueText = placed(frame.format(tile.value), fontAt(vSize), frame.measurer, {
		x: centreX,
		y: box.y + top,
		anchor: "middle",
		baseline: "hanging"
	});
	return valueText.box.width <= availableWidth ? {
		label,
		valueText
	} : { label };
}
function leafCentre(box) {
	return {
		x: box.x + box.width / 2,
		y: box.y + box.height / 2,
		anchor: "middle",
		baseline: "middle"
	};
}
function placeSingleLine(ctx, line, fitted, centre) {
	const { fit, fontAt, availableWidth, availableHeight } = ctx;
	if (fit === TREEMAP_METRICS.complex) {
		if (fitted.width <= availableWidth) return placedWithWidth(line, fitted.width, fontAt(fitted.size), centre);
		const cut = truncateWithWidth(ctx.frame.measurer, line, fontAt(fitted.size), availableWidth, fitted.width);
		return cut ? placedWithWidth(cut.text, cut.width, fontAt(fitted.size), centre) : void 0;
	}
	if (fitted.width > availableWidth || availableHeight < fitted.size) return void 0;
	return placedWithWidth(line, fitted.width, fontAt(fitted.size), centre);
}
/** Fast path for fitting a single-line plain leaf label (no multi-line/styled block). */
function fitSingleLineLeaf(ctx, line) {
	const { box, fit, availableHeight } = ctx;
	if (ctx.startSize < fit.minLabelSize || fit === TREEMAP_METRICS.complex && availableHeight < fit.minLabelSize) return {};
	let fitted;
	if (isMonotoneMeasurer(ctx.frame.measurer)) {
		let maxSize = Math.max(fit.minLabelSize, Math.min(ctx.startSize, Math.floor(availableHeight - fit.gap - fit.minValueSize)));
		while (maxSize > fit.minLabelSize && maxSize + fit.gap + valueSizeOf(maxSize, fit) > availableHeight) maxSize--;
		fitted = fitLineSize(ctx, line, maxSize);
	} else fitted = fitNonMonotoneLine(ctx, line);
	const centre = leafCentre(box);
	const label = placeSingleLine(ctx, line, fitted, centre);
	if (!label) return {};
	return withLeafValue(ctx, label, fitted.size, fitted.size, centre.x);
}
function placeBlockLabel(ctx, b, size, centre) {
	const { fit, fontAt, availableWidth, availableHeight } = ctx;
	if (fit === TREEMAP_METRICS.complex) {
		if (availableHeight < fit.minLabelSize) return void 0;
		const cut = truncateBlock(b, fontAt(size), ctx.frame.measurer, availableWidth, false);
		const label = cut && cut.lines.length > 0 ? placedBlock(cut, fontAt(size), centre) : void 0;
		return label && (!label.block || label.box.height <= availableHeight) ? label : void 0;
	}
	if (b.width > availableWidth || availableHeight < b.height || b.lines.length === 0) return;
	return placedBlock(b, fontAt(size), centre);
}
/**
* The largest integer size in `[min, start]` that `fits`, or `min` when none does (`min` itself
* is never asked), as stepping down from `start` 1 px at a time finds it when a smaller size
* fits wherever a larger one does. `startFits` is the answer for `start`. `guess` is tried
* first, then its neighbour, so a block that scales with its size takes two questions.
* Without `monotone` nothing says a smaller size fits where a larger one does, so it steps.
*/
function largestFit(min, start, startFits, fits, guess, monotone) {
	if (startFits || start <= min) return start;
	if (!monotone) {
		let size = start - 1;
		while (size > min && !fits(size)) size--;
		return size;
	}
	let lo = min;
	let hi = start - 1;
	const ask = (wanted) => {
		const size = Math.min(hi, Math.max(lo + 1, wanted));
		const ok = fits(size);
		if (ok) lo = size;
		else hi = size - 1;
		return ok;
	};
	if (lo < hi && ask(Math.floor(guess)) && lo < hi) ask(lo + 1);
	else if (lo < hi) ask(hi);
	while (lo < hi) ask(lo + Math.ceil((hi - lo) / 2));
	return lo;
}
/** Whether a laid-out label holds an inline box whose provider does not guarantee monotone sizing. */
const hasNonMonotoneBox = (label) => label.lines.some((line) => line.some((run) => isBoxRun(run) && !run.monotone));
/** Largest integer size in `[min, start]` whose `tall(size)` fits `budget`. */
function fitBlockHeight(min, start, budget, tall, monotone) {
	const high = tall(start);
	return largestFit(min, start, high <= budget, (s) => tall(s) <= budget, start * budget / high, monotone);
}
/** Multi-line or styled leaf label fitting (markdown, HTML tags, inline boxes). */
function fitBlockLeaf(ctx, read) {
	const { box, frame, fit, fontAt, availableWidth, availableHeight } = ctx;
	const blocks = /* @__PURE__ */ new Map();
	const seen = { nonMonotone: false };
	const block = (s) => {
		let b = blocks.get(s);
		if (b === void 0) {
			blocks.set(s, b = blockOf(read, fontAt(s), frame.measurer));
			seen.nonMonotone ||= hasNonMonotoneBox(b);
		}
		return b;
	};
	const min = fit.minLabelSize;
	const hasValue = shows(frame, ctx.tile.value);
	const valueBudget = Math.min(availableHeight, box.height - 2 * TREEMAP_METRICS.leafValueBottomPad);
	const tallLabel = (s) => block(s).height + fit.gap + valueSizeOf(s, fit);
	const tallWithValue = (s) => block(s).height + 2 * (fit.gap + valueSizeOf(s, fit));
	const sizeBy = (monotone, withValue) => {
		const wide = block(ctx.startSize).width;
		const widthSize = largestFit(min, ctx.startSize, wide <= availableWidth, (s) => block(s).width <= availableWidth, ctx.startSize * availableWidth / wide, monotone);
		if (withValue) {
			const valueSize = fitBlockHeight(min, widthSize, valueBudget, tallWithValue, monotone);
			if (tallWithValue(valueSize) <= valueBudget) return valueSize;
		}
		return fitBlockHeight(min, widthSize, availableHeight, tallLabel, monotone);
	};
	const search = isMonotoneMeasurer(frame.measurer) && !hasNonMonotoneBox(block(ctx.startSize));
	const pick = (withValue) => {
		const found = sizeBy(search, withValue);
		return search && seen.nonMonotone ? sizeBy(false, withValue) : found;
	};
	let size = pick(hasValue);
	if (size < min) return {};
	const centre = leafCentre(box);
	let b = block(size);
	let label = placeBlockLabel(ctx, b, size, centre);
	if (!label && hasValue) {
		size = pick(false);
		if (size >= min) {
			b = block(size);
			label = placeBlockLabel(ctx, b, size, centre);
		}
	}
	if (!label) return {};
	return withLeafValue(ctx, label, b.height, size, centre.x);
}
/** v12's leaf label fitting and value placement, or nothing when the label is hidden. */
function fitLeaf(t, box, frame, fit) {
	const availableWidth = box.width - 2 * fit.padding;
	const availableHeight = box.height - 2 * fit.padding;
	if (availableWidth < fit.minBox || availableHeight < fit.minBox) return {};
	const node = t.node;
	const baseFont = frame.leafFont(fit.labelSize);
	const start = classFontOf(frame, node.classSelector, baseFont);
	const fontAt = start !== baseFont && (start.family !== frame.family || start.weight !== 400) ? (size) => ({
		...start,
		size
	}) : frame.leafFont;
	const read = readTreemapLabel(node.name, node.markdown === true, frame.labels, start, frame.measurer);
	const ctx = {
		tile: t,
		box,
		frame,
		fit,
		startSize: Math.trunc(start.size),
		fontAt,
		availableWidth,
		availableHeight
	};
	return read.line !== void 0 ? fitSingleLineLeaf(ctx, read.line) : fitBlockLeaf(ctx, read);
}
/**
* The title (`:126-134`): middle-anchored at `(width / 2, 15)`, at `treemapTitleFontSize`
* (v12's `.treemapTitle` rule, 14 px, D407), which the renderer draws it at.
*/
function titleOf(title, block, width, frame) {
	const font = {
		family: frame.family,
		size: frame.titleSize,
		weight: 400
	};
	const at = {
		x: width / 2,
		y: frame.band / 2,
		anchor: "middle",
		baseline: "middle"
	};
	return block ? placedBlock(block, font, at) : placed(title.line, font, frame.measurer, at);
}
/**
* d3's `scaleOrdinal` with an implicit domain: a key's slot is its first-lookup index mod n.
* The first `reserved` keys keep their own slots and the rest cycle through the slots past
* them, so the fills' slot 0 (`transparent`) stays the hidden root's (D612).
*/
var Ordinal = class {
	n;
	reserved;
	index = /* @__PURE__ */ new Map();
	constructor(n, reserved = 0) {
		this.n = n;
		this.reserved = reserved;
	}
	slot(key) {
		let i = this.index.get(key);
		if (i === void 0) {
			i = this.index.size;
			this.index.set(key, i);
		}
		const r = this.reserved;
		return i < r ? i : r + (i - r) % (this.n - r);
	}
};
/** The union of what is drawn. */
const Box = RectUnion;
const T = {
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
	AccDescr: 16,
	/** `accTitle: …` to `%%` or the line end, with the blanks before it. */
	AccTitle: 17,
	/** `title …` to `%%` or the line end (or `title` alone), with the blanks before it. */
	Title: 18,
	/** `treemap-beta` or `treemap`, with no boundary (`treemapx` is the keyword, then `x`). */
	TreemapKeyword: 19,
	/**
	* `classDef`, blanks or line breaks, a name of two or more `[A-Za-z0-9_]` characters, then
	* optionally blanks or line breaks and the rest of that line up to `;`, and the `;`. With no
	* styles on its line the blanks reach into the next line and take it.
	*/
	ClassDef: 20,
	/** `:::`. */
	StyleSeparator: 21,
	/** `:`. */
	Separator: 22,
	/** `,`. */
	Comma: 23,
	/** A run of blanks (`[ \t]+`), anywhere: v12's hidden WS never matches. */
	Indentation: 24,
	/** A name: `[A-Za-z_][A-Za-z0-9_]*`. */
	Id: 25,
	/** `[0-9_.,]+` (it never starts with `_` or `,`: ID and COMMA take those first). */
	Number: 26,
	/** `"…"` or `'…'`: no escapes, may span lines. */
	String: 27
};
Kind.Comment, Kind.Directive, Kind.Space;
T.AccDescr, T.AccTitle, T.Title, T.TreemapKeyword, T.ClassDef, T.StyleSeparator, T.Separator, T.Comma, T.Indentation, T.Id, T.Number, T.String, Kind.Newline, Kind.Comment, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/parser/lexer.js
/**
* Treemap lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`, built
* from `treemap.langium`, which does not import `common.langium`), in its order (parser-method
* §1, D213):
*
*   ACC_DESCR, ACC_TITLE, TITLE, TREEMAP_KEYWORD, CLASS_DEF, `:::`, `:`, `,`, INDENTATION,
*   WS (skipped, never reached), ML_COMMENT (hidden), NL (skipped), ID2, NUMBER2, STRING2.
*
* Chevrotain facts it reproduces: the first rule in order wins, and no rule has a longer
* alternative, so `treemapx` is the keyword then the name `x` and `titleX` is a title then
* `X`. INDENTATION comes before WS with the same class, so every blank run is an INDENTATION
* token, wherever it is, unless one of the three accessibility rules (which start `[\t ]*`)
* takes it. Line breaks are skipped in v12, so the parser sees rows on one line as rows; here
* they are `Kind.Newline` tokens for the parser's diagnostics (D401). `\s` is JS's (line
* breaks and U+2028/U+2029 too: a `classDef` with no styles takes the next line, and
* `accDescr` reaches a `{` on a later line); `[^\n\r]` stops at LF and CR only. Where no rule
* matches it writes one `Error` token over the characters up to the next offset where one
* does, as Chevrotain skips them.
*
* Like pie's and radar's lexers it lexes the text v12 lexed (pitfall 1): the source view
* ({@link sourceView}) cuts the comment lines, directives and dropped `;` v12 removed, and
* marks the tag quotes it turned into `'`; every token maps back to its range in the source,
* which is never rewritten, and each removed span is a trivia token in source order. v12
* turned CRLF and CR into LF; here a CRLF is one line break and a lone CR is one, as LF would
* be, and a `%%` comment ends at either. Entities need nothing: v12's placeholders lex as the
* `#…;` they replace.
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5). v12's ACC_DESCR is quadratic on
* repeated unclosed `accDescr {` (each rescans to the end for a `}`); here one `}` search
* serves every start before what it found. A failed STRING2 scan means no quote of its kind is
* left, so no later scan of that kind can rescan the same text; NUMBER2 has no backtracking.
*/
const HEADER = "treemap";
const HEADER_BETA = "treemap-beta";
const CLASS_DEF = "classDef";
const LOWER_T = 116;
/** `[a-zA-Z_]`. */
const isIdStart = (c) => isLetter(c) || c === 95;
/** `[0-9_.,]`. */
const isNumberChar = (c) => isDigit(c) || c === 95 || c === 46 || c === 44;
/** The shared terminals' kinds, and about how many characters one token takes. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	charsPerToken: 4
};
/**
* Lex the treemap body `src[from…]`. `view` comes from {@link sourceView} (default options:
* v12's treemap ran every shared rewrite).
*/
function lex(src, from, view) {
	return new TreemapLexer(src, from, view, OPTIONS).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var TreemapLexer = class extends RuleLexer {
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const { text } = this;
		const c = text.charCodeAt(p);
		if (c === 34 || c === 39) return this.string2(p, c);
		if (isBlank(c)) return this.blankOrAccessibility(p);
		if (c === 58 || c === 44) return this.punctuation(p, c);
		if (isBreak(c)) return this.match(Kind.Newline, p + newlineAt(text, p));
		if (isDigit(c) || c === 46) return this.match(T.Number, this.number(p));
		if (c === 37) return text.charCodeAt(p + 1) === 37 ? this.match(Kind.Comment, this.lineEnd(p + 2)) : -1;
		if (isIdStart(c)) return this.keywordOrIdAt(p, c);
		return -1;
	}
	/** Blank run: check accessibility only when followed by `a` or `t`, else INDENTATION. */
	blankOrAccessibility(p) {
		const q = this.blanks(p);
		const qc = this.text.charCodeAt(q);
		if (qc === 97 || qc === LOWER_T) {
			const e = this.accessibilityAt(q);
			if (e >= 0) return e;
		}
		return this.match(T.Indentation, q);
	}
	/** Identifier start: only `a`, `t`, `c` can start accessibility, `treemap`, or `classDef`. */
	keywordOrIdAt(p, c) {
		if (c === 97 || c === LOWER_T) {
			const e = this.accessibilityAt(p);
			if (e >= 0) return e;
			if (c === LOWER_T && this.text.startsWith(HEADER, p)) {
				const beta = this.text.startsWith(HEADER_BETA, p);
				return this.match(T.TreemapKeyword, p + (beta ? HEADER_BETA : HEADER).length);
			}
		} else if (c === 99 && this.text.startsWith(CLASS_DEF, p)) {
			const e = this.classDef(p + 8);
			if (e >= 0) return e;
		}
		return this.match(T.Id, this.id(p));
	}
	/** `:::`, `:` and `,`, in that order. */
	punctuation(p, c) {
		if (c === 44) return this.match(T.Comma, p + 1);
		const { text } = this;
		return text.charCodeAt(p + 1) === 58 && text.charCodeAt(p + 2) === 58 ? this.match(T.StyleSeparator, p + 3) : this.match(T.Separator, p + 1);
	}
	/**
	* After `classDef`: `\s+([a-zA-Z_][a-zA-Z0-9_]+)(?:\s+([^;\r\n]*))?(?:;)?`. Greedy and with
	* nothing to backtrack into: the name takes its whole run, and once `\s+` matched after it
	* `[^;\r\n]*` matches (perhaps empty) from where the run ends, on a later line if the run
	* crossed a line break.
	*/
	classDef(r) {
		const { text } = this;
		const name = this.spaces(r);
		if (name === r || !isIdStart(text.charCodeAt(name)) || !isWord(text.charCodeAt(name + 1))) return -1;
		let e = name + 2;
		while (isWord(text.charCodeAt(e))) e++;
		const styles = this.spaces(e);
		if (styles > e) {
			e = styles;
			while (e < this.n) {
				const c = text.charCodeAt(e);
				if (c === 59 || isBreak(c)) break;
				e++;
			}
		}
		if (text.charCodeAt(e) === 59) e++;
		return this.match(T.ClassDef, e);
	}
	/** ID2: `[a-zA-Z_][a-zA-Z0-9_]*` from `p` (an ID start). */
	id(p) {
		let j = p + 1;
		while (isWord(this.text.charCodeAt(j))) j++;
		return j;
	}
	/** NUMBER2: `[0-9_.,]+` from `p`. */
	number(p) {
		let j = p + 1;
		while (isNumberChar(this.text.charCodeAt(j))) j++;
		return j;
	}
	/**
	* STRING2: `"[^"]*"` or `'[^']*'`. A scan that fails found no quote of its kind to the end,
	* so every later start of that kind fails too, after a scan of its own remaining text.
	*/
	string2(p, quote) {
		const close = this.text.indexOf(quote === 34 ? "\"" : "'", p + 1);
		return close < 0 ? -1 : this.match(T.String, close + 1);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/parser/convert.js
/** A name: the `"…"` or `'…'` string without its first and last character (no escapes). */
function nameValue(image) {
	return image.slice(1, -1);
}
/**
* Whether a name as written (`image`, quotes included) is a markdown string (#1368): backticks
* just inside double quotes, with no backtick between them. Its name keeps the backticks; the
* layout reads the text between them as markdown.
*/
function markdownName(image) {
	const n = image.length;
	return n >= 4 && image.charCodeAt(0) === 34 && image.charCodeAt(1) === 96 && image.charCodeAt(n - 1) === 34 && image.charCodeAt(n - 2) === 96 && image.indexOf("`", 2) === n - 2;
}
/** A value: `parseFloat` with every comma removed (`1,234` is 1234, `.` is `NaN`). */
function numberValue(image) {
	return parseFloat(image.includes(",") ? image.replaceAll(",", "") : image);
}
/**
* Whether v12's conversion reads `image` (a value token, `[0-9_.,]+`) as written: digits, with
* `,` only between groups of three (`1,000`) or at the end (`1,`), and at most one `.` (`1.5`,
* `1.`, `.5`). Else the
* value is `NaN` or `parseFloat` cut it short or the commas joined digits (`1_000` is 1, `1.2.3`
* is 1.2, `1,2,3` is 123): D402's `TREEMAP_INVALID_VALUE`.
*/
function isPlainNumber(image) {
	const n = image.length;
	let i = 0;
	let digits = 0;
	let group = -1;
	for (; i < n; i++) {
		const c = image.charCodeAt(i);
		if (isDigit(c)) {
			digits++;
			if (group >= 0) group++;
			continue;
		}
		if (c !== 44) break;
		if (digits === 0 || (group < 0 ? digits > 3 : group !== 3)) return false;
		group = 0;
	}
	if (group === 0 && i === n) return digits > 0;
	if (group >= 0 && group !== 3) return false;
	if (i < n && image.charCodeAt(i) === 46) {
		i++;
		let decimals = 0;
		while (i < n && isDigit(image.charCodeAt(i))) {
			i++;
			decimals++;
		}
		if (digits + decimals === 0) return false;
	} else if (digits === 0) return false;
	return i === n;
}
/** Read a `classDef` token's text (which the lexer matched with the same expression). */
function classDefParts(image) {
	const n = image.length;
	let i = 8;
	while (i < n && isSpace(image.charCodeAt(i))) i++;
	const nameAt = i;
	while (i < n && isWord(image.charCodeAt(i))) i++;
	const name = image.slice(nameAt, i);
	const gap = i;
	while (i < n && isSpace(image.charCodeAt(i))) i++;
	if (i === gap) return {
		name,
		nameAt
	};
	const from = i;
	while (i < n) {
		const c = image.charCodeAt(i);
		if (c === 59 || c === 10 || c === 13) break;
		i++;
	}
	const styleText = image.slice(from, i);
	return styleText === "" ? {
		name,
		nameAt
	} : {
		name,
		nameAt,
		styleText,
		stylesAt: from
	};
}
/**
* The style properties v12's `isLabelStyle` names. v12 passes it the whole style (`color:red`),
* so only a style that is just one of these names counts as a text style.
*/
const LABEL_STYLES = /* @__PURE__ */ new Set([
	"color",
	"font-size",
	"font-family",
	"font-weight",
	"font-style",
	"text-decoration",
	"text-align",
	"text-transform",
	"line-height",
	"letter-spacing",
	"word-spacing",
	"text-shadow",
	"text-overflow",
	"white-space",
	"word-wrap",
	"word-break",
	"overflow-wrap",
	"hyphens"
]);
/**
* v12 `db.ts` `addClass` on a `classDef`'s styles: `\,` is a comma, `,` and `;` separate
* styles; nothing is trimmed. `styleText` is the text v12's lexer read, before its entity
* placeholders were decoded: the `;` of a `#name;` entity was a placeholder there and separated
* nothing, so the entity is read whole (and decoded to `&name;`, as everywhere).
*/
function splitStyles(styleText) {
	const styles = [];
	let current = "";
	const n = styleText.length;
	for (let i = 0; i < n; i++) {
		const c = styleText.charCodeAt(i);
		if (c === 35) {
			let j = i + 1;
			while (j < n && isWord(styleText.charCodeAt(j))) j++;
			if (j > i + 1 && styleText.charCodeAt(j) === 59) {
				const name = styleText.slice(i + 1, j);
				current += /^\d+$/.test(name) ? `&#${name};` : `&${name};`;
				i = j;
				continue;
			}
		}
		if (c === 92 && styleText.charCodeAt(i + 1) === 44) {
			current += ",";
			i++;
		} else if (c === 44 || c === 59) {
			styles.push(current);
			current = "";
		} else current += styleText[i];
	}
	styles.push(current);
	return {
		styles,
		textStyles: styles.filter((s) => LABEL_STYLES.has(s))
	};
}
/**
* A node's style text as v12 kept it: `#name;` as `&name;` and `#123;` as `&#123;`, whatever the
* name. v12 quirk, kept for parity: a colour before a `;` (`fill:#f9f;`) reads `fill:&f9f;` and
* styles nothing, so this is not the parser kit's `ampEntities`, which leaves a name core cannot
* decode as written (D561).
*/
function v12StyleEntities(text) {
	return text.replace(/#(\w+);/g, (_, name) => /^\d+$/.test(name) ? `&#${name};` : `&${name};`);
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/parser/normalise.js
/** D402: a value v12 read as `NaN`, or not as written (`1_000`, `1,2,3`, `1.2.3`). */
const TREEMAP_INVALID_VALUE = "TREEMAP_INVALID_VALUE";
/** `%`, `/` and `@` percent-encoded, so a name path reads back one way. */
const escapeNameSlow = idEscaper("%/@");
const escapeName = (name) => name.includes("%") || name.includes("/") || name.includes("@") ? escapeNameSlow(name) : name;
/**
* Place the rows in the tree (v12 `buildHierarchy`), setting each row node's `depth` and `id`
* (its name path, `@n` for a repeat). Returns the top rows.
*/
function buildTree(rows) {
	const roots = [];
	const stack = [];
	const paths = /* @__PURE__ */ new Map();
	for (const row of rows) {
		while (stack.length > 0 && (stack[stack.length - 1]?.indent ?? 0) >= row.indent) stack.pop();
		const parent = stack[stack.length - 1];
		const escaped = escapeName(row.name);
		const path = parent ? `${parent.path}/${escaped}` : escaped;
		const prev = paths.get(path);
		const n = prev === void 0 ? 1 : prev + 1;
		paths.set(path, n);
		const astId = n === 1 ? `node:${path}` : `node:${path}@${n}`;
		row.id = astId;
		row.depth = stack.length;
		const node = {
			type: row.type,
			name: row.name,
			depth: stack.length,
			children: [],
			astId
		};
		if (row.markdown) node.markdown = true;
		if (row.type === "Leaf") node.value = row.value;
		if (row.classSelector !== void 0) node.classSelector = row.classSelector;
		(parent ? parent.node.children : roots).push(node);
		if (row.type === "Section") stack.push({
			node,
			indent: row.indent,
			path
		});
	}
	return roots;
}
function freezeInPlace(node) {
	for (const child of node.children) freezeInPlace(child);
	Object.freeze(node.children);
	return Object.freeze(node);
}
/** v12's class map: every `classDef` in source order, a repeat appending to the first. */
function classes(defs, freeze) {
	if (defs.length === 0) return [];
	const byName = /* @__PURE__ */ new Map();
	for (const { node, styles, textStyles } of defs) {
		let c = byName.get(node.name);
		if (!c) {
			c = {
				name: node.name,
				styles: [],
				textStyles: [],
				astId: node.id
			};
			byName.set(node.name, c);
		}
		c.styles.push(...styles);
		c.textStyles.push(...textStyles);
	}
	const out = [...byName.values()];
	if (!freeze) return out;
	return out.map((c) => {
		Object.freeze(c.styles);
		Object.freeze(c.textStyles);
		return Object.freeze(c);
	});
}
const show = (n) => Number.isNaN(n) ? "not a number" : String(n);
/** D402: one warning per parse, at the first such value, the others related. */
function invalidValues(rows, diagnostics) {
	let bad;
	for (const r of rows) if (r.type === "Leaf" && !isPlainNumber(r.valueText)) (bad ??= []).push(r);
	if (!bad) return;
	const [first, ...rest] = bad;
	if (!first) return;
	const listed = bad.slice(0, 5).map((r) => `\`${r.valueText}\` (read as ${show(r.value)})`);
	if (bad.length > 5) listed.push(`${bad.length - 5} more`);
	const related = rest.map((r) => ({
		message: `\`${r.valueText}\` is read as ${show(r.value)}`,
		range: r.valueRange
	}));
	diagnostics.warning(TREEMAP_INVALID_VALUE, `Some values are not plain numbers: ${listed.join(", ")}. Write digits, with \`.\` before the decimals and \`,\` only between groups of three; a value that is not a number takes no area.`, first.valueRange, related.length > 0 ? { related } : void 0);
}
/** The model of a parse. */
function normalise(parts, diagnostics, freeze = true) {
	const built = buildTree(parts.rows);
	const roots = freeze ? Object.freeze(built.map(freezeInPlace)) : built;
	const cls = classes(parts.classDefs, freeze);
	invalidValues(parts.rows, diagnostics);
	const title = parts.title !== "" ? parts.title : parts.frontMatterTitle || void 0;
	return {
		roots,
		classes: freeze ? Object.freeze(cls) : cls,
		accTitle: parts.accTitle,
		accDescr: parts.accDescr,
		...title !== void 0 ? { title } : {},
		...parts.title !== "" && parts.titleAstId !== void 0 ? { titleAstId: parts.titleAstId } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/parser/parser.js
/**
* Treemap parser: recursive descent over the significant {@link lex} tokens (gated against v12's
* Langium lexer, #483), producing a {@link TreemapModel}, the typed AST, symbols, statement
* spans and diagnostics (DESIGN §4.2).
*
* The grammar is v12's `treemap.langium`, ported rule for rule; `grammar/treemap.ebnf` is the
* normative form:
*
*     Treemap: TREEMAP_KEYWORD (TITLE | ACC_TITLE | ACC_DESCR | Row)* EOF
*     Row: INDENTATION? (Item | CLASS_DEF)
*     Item: Leaf | Section
*     Section: STRING2 (":::" ID2)?
*     Leaf: STRING2 INDENTATION? (":" | ",") INDENTATION? NUMBER2 (":::" ID2)?
*
* Line breaks are skipped there (v12's `NL` is a skipped token), so they end nothing: rows on
* one line are rows, and a row may run over lines. The lexer still writes them, and the parser
* reads them only for its messages and warnings (D401): a blank at the end of a line is the
* indent of the next row, a second row on a line gets `TREEMAP_ROWS_ON_ONE_LINE`, a `classDef`
* with no styles that takes the next line gets `TREEMAP_CLASSDEF_NEXT_LINE`. Each syntax trap
* gets a message that names its cause. Unlike v12 the parser does not stop at the first error:
* it reports it, skips to the next token that starts a line, and carries on (R-PARSE-4).
*/
/** D401: a row starts on the line of the row before it (v12 reads it as a row of its own). */
const TREEMAP_ROWS_ON_ONE_LINE = "TREEMAP_ROWS_ON_ONE_LINE";
/** D401: the blank at the end of a line is the indent of the row on the next line. */
const TREEMAP_TRAILING_BLANK = "TREEMAP_TRAILING_BLANK";
/** D401: a `classDef` with no styles on its line takes the next line as its styles. */
const TREEMAP_CLASSDEF_NEXT_LINE = "TREEMAP_CLASSDEF_NEXT_LINE";
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
/** What starts a row after its indent. */
const ITEM = [T.String, T.ClassDef];
/** What may come next in the document: a text statement, a row (its indent first), the end. */
const DOC_NEXT = [
	...TEXT,
	T.Indentation,
	T.String,
	T.ClassDef,
	Kind.EOF
];
/**
* What may follow a blank (probe lists): a row's name or `classDef`, and the text statements,
* whose tokens take the blanks before them when the line goes on as one.
*/
const AFTER_BLANK = [...ITEM, ...TEXT];
/** What may follow a row's name: its blank, the `:` or `,` of a leaf, its class. */
const AFTER_NAME = [
	T.Indentation,
	T.Separator,
	T.Comma,
	T.StyleSeparator
];
const SEPARATORS = [T.Separator, T.Comma];
const BEFORE_VALUE = [T.Indentation, T.Number];
const CLASS = [T.StyleSeparator];
/**
* Kinds a probe's cursor follows rather than extends: punctuation, a blank (the indent or the
* blank before `:`), and a name, which its closing quote ends.
*/
const PROBE_FOLLOWS = kindSet(T.StyleSeparator, T.Separator, T.Comma, T.Indentation, T.String);
/** Each text statement's AST type and keyword. */
const TEXT_STATEMENTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
/**
* The probe's mode at an offset (R-LANG-7). The lexer has no modes (Langium's has none), so the
* mode names what the offset is in: `string` inside a name (closed or not), `title`,
* `accTitle` or `accDescr` past the keyword of that statement, `classDef` past the keyword of
* a `classDef` (its name and styles), else `INITIAL` (code).
*/
const probeMode = /* @__PURE__ */ textProbeMode({
	texts: TEXT_STATEMENTS,
	accDescr: T.AccDescr,
	string: T.String,
	other(src, kind, start, end, o) {
		if (kind !== T.ClassDef) return void 0;
		const closed = src.charCodeAt(end - 1) === 59;
		return o > start + 8 && (o < end || !closed) ? "classDef" : void 0;
	}
});
/**
* The rules read {@link lineTokens}: the significant tokens without the line breaks, each
* saying whether it starts a line.
*/
const GRAMMAR = {
	lex,
	trivia: TRIVIA,
	tokens: lineTokens,
	probeFollows: PROBE_FOLLOWS,
	probeMode
};
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`treemap`", [T.TreemapKeyword]],
	["a name in quotes (`\"Root\"`)", [T.String]],
	["`classDef`", [T.ClassDef]],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["`:` and a value", [T.Separator, T.Comma]],
	["a value such as `42` or `3.5`", [T.Number]],
	["`:::` and a class name", [T.StyleSeparator]],
	["a class name such as `important`", [T.Id]],
	["the end of the text", [Kind.EOF]]
]);
/** Parse a treemap. Never throws: problems are error diagnostics. */
function parseTreemap(src, options = {}) {
	return new TreemapParser(src, options, false).parse();
}
/**
* Lean parse for rendering (DESIGN §4.2): produces the model and diagnostics without building
* the AST, symbols, statement spans or folding ranges.
*/
function parseTreemapLean(src, options = {}) {
	return new TreemapParser(src, options, true).parseLean();
}
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var TreemapParser = class extends RuleParser {
	opts;
	lean;
	/** Where the statement being read started (its first token). */
	from = 0;
	/** Where the statement that failed stopped. */
	failedAt = 0;
	children = [];
	rows = [];
	/** The statement span of each of {@link rows}. */
	rowSpans = [];
	classDefs = [];
	/** Tracks consecutive rows starting on the same line (D401). */
	sameLine;
	/** The last in-text value of each (v12's Langium assignments: the last one wins). */
	texts = {
		title: "",
		accTitle: "",
		accDescr: ""
	};
	titleAstId;
	noHoles;
	constructor(src, opts, lean) {
		const given = opts.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, lean ? void 0 : opts.probe);
		this.opts = opts;
		this.lean = lean;
		this.noHoles = this.view.holes.length === 0;
		this.sameLine = new SameLineTracker(this.t, this.st.diagnostics, TREEMAP_ROWS_ON_ONE_LINE, "row", (j) => this.found(j));
	}
	parse() {
		this.statement(() => this.header());
		this.document();
		const model = this.model(true);
		this.foldSections();
		return this.finishModel(model, this.children, this.opts);
	}
	parseLean() {
		this.statement(() => this.header());
		this.document();
		return {
			lean: true,
			model: this.model(false),
			diagnostics: this.st.diagnostics.list
		};
	}
	/** Whether a line break comes before the token at `j`. */
	startsLine(j = this.i) {
		return this.t.lineStart[j] === 1;
	}
	/**
	* A token's text as v12's lexer read it with its entity placeholders still in: `#name;` not
	* yet read as `&name;` (removed spans dropped, CRLF and CR as LF).
	*/
	v12Text(j) {
		const { start, end } = this.range(j);
		const { view } = this;
		return view.text.slice(localOffset(view, start), localOffset(view, end)).replace(/\r\n?/g, "\n");
	}
	/** How an error message names the token at `j`. */
	found(j = this.i) {
		const k = this.kind(j);
		if (k === T.Indentation) return "a blank";
		return foundText(k, k === Kind.EOF ? "" : this.raw(j));
	}
	/** Record an error at `where` and stop the statement. */
	stop(code, message, where, expected) {
		this.failedAt = this.i;
		abortStatement(this.st.diagnostics, code, message, where, expected ? { expected } : void 0);
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint) {
		const where = this.range();
		const k = this.kind();
		if (k === Kind.Error) this.badCharacters(where);
		if (k === T.Id) this.accessibilityName(where);
		const names = EXPECTED.names(want);
		const why = hint ?? this.explain(want);
		const message = expectedMessage(names, this.found(), why);
		this.stop("UNEXPECTED", message, where, names);
	}
	/** Text no token rule matched: an unclosed string, or stray characters. */
	badCharacters(where) {
		const text = this.raw();
		if (text.startsWith("\"") || text.startsWith("'")) {
			const q = text[0] ?? "\"";
			this.stop("UNCLOSED_STRING", `Unclosed name: the \`${q}\` has no closing \`${q}\`. Add \`${q}\` after the name.`, where, [`\`${q}\``]);
		}
		const shown = excerpt(text);
		let why = "";
		const next = this.src.charAt(where.end);
		if (text === "-" && /[0-9.]/.test(next)) why = "; a treemap has no negative values";
		else if (text.startsWith(";")) why = "; `;` ends only a `classDef`: start a new line for each row";
		else if (text.startsWith("{")) why = "; `{` opens only `accDescr { … }`";
		else if (text.charCodeAt(0) > 127 && this.kind(this.i - 1) === T.StyleSeparator) why = "; a class name is ASCII letters, digits and `_`";
		this.stop("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${why}.`, where);
	}
	/**
	* `accDescr` or `accTitle` read as a name: no `:` after it, or a `{` with no `}` (v12's
	* lexer then has no accessibility token).
	*/
	accessibilityName(where) {
		const word = this.raw();
		if (word !== "accDescr" && word !== "accTitle") return;
		let j = this.i + 1;
		if (this.kind(j) === T.Indentation) j++;
		if (word === "accDescr" && this.kind(j) === Kind.Error && this.raw(j).startsWith("{")) this.stop("UNCLOSED_ACC_DESCR", "Unclosed accessible description: the `accDescr {` has no closing `}`. Write `accDescr { … }` or `accDescr: …`.", where);
		this.stop("UNEXPECTED", `Expected \`:\` after \`${word}\`; write it as \`${word}: …\`${word === "accDescr" ? " or `accDescr { … }`" : ""}.`, where, ["`:`"]);
	}
	/** A hint for the token at the cursor, where one of `want` was expected. */
	explain(want) {
		const k = this.kind();
		const prev = this.kind(this.i - 1);
		const glued = this.glued(this.i - 1);
		if (k === T.StyleSeparator && prev === T.Indentation) return "`:::` and the class name go right after the name or the value, with no blank before them";
		if (k === T.Indentation && prev === T.StyleSeparator) return "the class name goes right after `:::`, with no blank";
		if (k === T.Id && prev === T.Number && glued) return "a value is digits, with `.` before the decimals, and has no exponent or unit";
		if (k === T.Id && prev === T.TreemapKeyword && glued) return `\`${this.raw(this.i - 1)}${this.raw()}\` is not a diagram type: write \`treemap\` or \`treemap-beta\``;
		if (k === T.TreemapKeyword) return "a treemap has one `treemap` header, at its start";
		if (!want.includes(T.String)) return void 0;
		if (k === T.Id) return `a name is written in quotes: \`"${this.raw()}"\``;
		if (k === T.Number) return "a value follows a name and `:`, such as `\"Apples\": 10`";
		if (k === T.Separator || k === T.Comma) return "a leaf is a name, `:` and a value, such as `\"Apples\": 10`";
	}
	/**
	* `classDef` read as a name: its class name is missing or one character long (D401). The
	* error is where the name should be: the token after `classDef` on its line, else the end of
	* that line, so a `classDef ` still being typed has its error after what was typed.
	*/
	classDefName() {
		let j = this.i + 1;
		if (this.kind(j) === T.Indentation && !this.startsLine(j)) j++;
		const names = EXPECTED.names([T.Id]);
		if (this.kind(j) !== Kind.EOF && !this.startsLine(j)) {
			const name = this.kind(j) === T.Id ? this.raw(j) : "";
			const why = name.length === 1 ? `class names need two characters or more, and \`${name}\` has one: rename the class` : "a class name is ASCII letters, digits and `_`, two characters or more";
			this.stop("UNEXPECTED", `Expected a class name after \`classDef\`, got ${this.found(j)}; ${why}.`, this.range(j), names);
		}
		const { src } = this;
		let at = this.range(j - 1).end;
		while (at < src.length && src[at] !== "\n" && src[at] !== "\r") at++;
		const brk = src.startsWith("\r\n", at) ? 2 : Number(at < src.length);
		this.stop("UNEXPECTED", `Expected a class name after \`classDef\`, got the end of the line; \`classDef\` takes a class name of two characters or more, then its styles.`, {
			start: at,
			end: at + brk
		}, names);
	}
	/** Whether the token at `j` ends where the next one starts. */
	glued(j) {
		return j >= 0 && (this.t.end[j] ?? 0) === (this.t.start[j + 1] ?? -1);
	}
	/**
	* After an error, skip to the next token that starts a line (R-PARSE-4): the token that
	* failed (or the indent before it) when it starts one and the statement read something before
	* it, else the first after it.
	*/
	recover() {
		const { from } = this;
		this.probe?.freeze();
		let j = this.failedAt > from ? this.failedAt : from + 1;
		const blank = j - 1;
		if (blank > from && this.kind(blank) === T.Indentation && this.startsLine(blank)) j = blank;
		this.i = nextLineStart(this.t, j);
		this.sameLine.reset();
	}
	/** Run one statement rule; on failure, recover. */
	statement(rule) {
		this.from = this.i;
		super.statement(rule);
	}
	/** `TREEMAP_KEYWORD` */
	header() {
		this.expect(T.TreemapKeyword, "a treemap starts with `treemap` or `treemap-beta`");
		if (this.lean) return;
		const range = this.range(this.i - 1);
		this.st.statement("header", range);
		this.children.push({
			id: "treemap",
			type: "Header",
			range
		});
	}
	/** `(TITLE | ACC_TITLE | ACC_DESCR | Row)* EOF` */
	document() {
		for (;;) {
			if (this.probe) this.tested(DOC_NEXT);
			const k = this.kind();
			if (k === Kind.EOF) return;
			this.statement(() => {
				if (k === T.Title || k === T.AccTitle || k === T.AccDescr) this.text(k);
				else this.row();
			});
		}
	}
	/** `(TITLE | ACC_TITLE | ACC_DESCR)`: the last of each wins. */
	text(k) {
		const j = this.i++;
		const { type, word } = TEXT_STATEMENTS[k] ?? TITLE_STATEMENT;
		const text = this.texts[word] = textValue(type, this.raw(j));
		const id = this.id(word);
		if (type === "Title") this.titleAstId = id;
		if (!this.lean) {
			const range = withoutIndent(this.src, this.range(j));
			this.children.push({
				id,
				type,
				range,
				text
			});
			this.st.statement(word, range);
		}
		this.sameLine.reset();
	}
	/** Blank-run width at token `blank`, avoiding substring slicing when there are no holes. */
	indentWidth(blank) {
		return this.noHoles ? this.t.end[blank] - this.t.start[blank] : this.raw(blank).length;
	}
	/** `Row: INDENTATION? (Item | CLASS_DEF)` */
	row() {
		let indent = 0;
		const blank = this.kind() === T.Indentation ? this.i : -1;
		if (blank >= 0) {
			indent = this.indentWidth(blank);
			this.i++;
			this.tested(AFTER_BLANK);
		}
		const k = this.kind();
		if (k !== T.String && k !== T.ClassDef) {
			if (blank >= 0 && this.startsLine()) this.strayBlank(blank);
			if (k === T.Id && this.raw() === "classDef") this.classDefName();
			this.fail(ITEM);
		}
		this.lineWarnings(blank, this.i);
		if (k === T.ClassDef) this.classDef();
		else this.item(indent);
		this.sameLine.markItem();
	}
	/**
	* A blank run with no row after it on its line (D401's first trap): at the end of a line, or
	* before an inline comment, or on a line of its own. v12 read it as the indent of the next
	* row, and the token after it is no name.
	*/
	strayBlank(blank) {
		const where = this.range(blank);
		const comment = this.src.charCodeAt(where.end) === 37;
		const own = this.startsLine(blank);
		let at = "there is a blank at the end of the line";
		if (own) at = "this line holds only blanks";
		else if (comment) at = "there is a blank before the `%%` comment";
		const end = this.kind() === Kind.EOF;
		const next = end ? "and no row follows it" : `and ${this.kind() === T.Indentation ? "the next row has an indent of its own" : `${this.found()} is not a row`}`;
		this.failedAt = this.i;
		abortStatement(this.st.diagnostics, "STRAY_BLANK", `Unexpected blank: ${at}, which a treemap reads as the indent of the next row, ${next}. Remove ${own ? "the blanks" : "it"}.`, where, strayBlankExtra(EXPECTED.names(ITEM), end, "row", this.range()));
	}
	/**
	* D401's warnings at a row's start: a second row on a line, and an indent that is a blank at
	* the end of the line before.
	*/
	lineWarnings(blank, head) {
		this.sameLine.check(blank, head);
		if (blank >= 0 && !this.startsLine(blank) && this.startsLine(head)) {
			const where = this.range(blank);
			const cause = this.src.charCodeAt(where.end) === 37 ? "the blank before the `%%` comment" : "the blank at the end of the line";
			this.st.diagnostics.warning(TREEMAP_TRAILING_BLANK, `This row is indented by ${cause}: a treemap reads the blanks before a name as its indent, wherever they are. Remove the blank.`, where, { related: [{
				message: "the row it indents",
				range: this.range(head)
			}] });
		}
	}
	/** `Item: Leaf | Section`, after the indent. */
	item(indent) {
		const s = this.i++;
		const nameRange = this.range(s);
		const image = this.raw(s);
		const name = nameValue(image);
		let j = this.i;
		this.tested(AFTER_NAME);
		if (this.kind(j) === T.Indentation) this.tested(SEPARATORS, ++j);
		const leaf = this.kind(j) === T.Separator || this.kind(j) === T.Comma;
		const node = leaf ? this.readLeaf(j, name, nameRange, indent) : {
			id: "",
			type: "Section",
			range: {
				start: nameRange.start,
				end: nameRange.end
			},
			name,
			nameRange,
			indent,
			depth: 0
		};
		if (markdownName(image)) node.markdown = true;
		this.readClassSelector(node);
		this.recordRow(node, leaf, name, nameRange);
	}
	readLeaf(j, name, nameRange, indent) {
		this.i = j + 1;
		this.tested(BEFORE_VALUE);
		if (this.kind() === T.Indentation) this.i++;
		const v = this.expect(T.Number, this.valueHint());
		const valueText = this.raw(v);
		const valueRange = this.range(v);
		return {
			id: "",
			type: "Leaf",
			range: {
				start: nameRange.start,
				end: valueRange.end
			},
			name,
			nameRange,
			indent,
			depth: 0,
			value: numberValue(valueText),
			valueText,
			valueRange
		};
	}
	readClassSelector(node) {
		this.tested(CLASS);
		if (this.kind() !== T.StyleSeparator) return;
		this.i++;
		const c = this.expect(T.Id);
		const classRange = this.range(c);
		node.classSelector = this.raw(c);
		node.classRange = classRange;
		node.range.end = classRange.end;
		if (!this.lean) this.st.symbol(node.classSelector, "class", classRange, "ref");
	}
	recordRow(node, leaf, name, nameRange) {
		this.rows.push(node);
		checkLimit(this.st.diagnostics, "maxNodes", this.rows.length, this.opts.maxNodes, "sections and leaves", node.range);
		if (this.lean) return;
		this.children.push(node);
		this.rowSpans.push(this.st.statement(leaf ? "leaf" : "section", { ...node.range }));
		this.st.symbol(name, "node", nameRange, "def");
	}
	/** The hint where a leaf's value is missing. */
	valueHint() {
		const k = this.kind();
		if (k === Kind.Error && this.raw() === "-") return void 0;
		if (k === T.String || k === Kind.EOF || this.startsLine()) return "a leaf has a value after its `:` or `,`, such as `\"Apples\": 10`";
		if (k === T.Id) return "a value is digits, such as `42` or `3.5`";
	}
	/** `CLASS_DEF`: `classDef name styles;` */
	classDef() {
		const j = this.i++;
		const range = this.range(j);
		const image = this.v12Text(j);
		const parts = classDefParts(image);
		const nameRange = this.classNameRange(range.start, parts.name.length);
		const id = this.id(`classDef:${parts.name}`);
		const node = {
			id,
			type: "ClassDef",
			range,
			name: parts.name,
			nameRange
		};
		if (parts.styleText !== void 0) node.styleText = v12StyleEntities(parts.styleText);
		this.classDefs.push({
			node,
			...splitStyles(parts.styleText ?? "")
		});
		if (!this.lean) {
			this.children.push(node);
			this.st.statement("classDef", range);
			this.st.symbol(parts.name, "class", nameRange, id.includes("@") ? "ref" : "def");
		}
		const gap = image.slice(parts.nameAt + parts.name.length, parts.stylesAt ?? 0);
		if (parts.styleText !== void 0 && /[\n\r]/.test(gap)) {
			const shown = excerpt(node.styleText ?? "");
			this.st.diagnostics.warning(TREEMAP_CLASSDEF_NEXT_LINE, `\`classDef ${parts.name}\` has no styles on its line, so it takes the next line (\`${shown}\`) as its styles. Write the styles after the class name, on its line.`, range);
		}
	}
	/** The source range of a `classDef`'s name: after `classDef`, its blanks and comment lines. */
	classNameRange(start, length) {
		const { src } = this;
		let p = start + 8;
		for (;;) if (isSpace(src.charCodeAt(p))) p++;
		else if (src.startsWith("%%", p)) while (p < src.length && src[p] !== "\n" && src[p] !== "\r") p++;
		else break;
		return {
			start: p,
			end: p + length
		};
	}
	/**
	* Folding (#511): each section's statement span runs to the end of its last row, the rows
	* under it (v12's tree: a section holds the rows after it up to the first one indented no more
	* than it) and whatever is written between them nesting under it. Linear: a section's end is
	* set when it is popped.
	*/
	foldSections() {
		const open = [];
		let last = 0;
		this.rows.forEach((row, n) => {
			while ((open[open.length - 1]?.indent ?? -1) >= row.indent) {
				const top = open.pop();
				if (top) top.span.range.end = last;
			}
			const span = this.rowSpans[n];
			if (span && row.type === "Section") open.push({
				indent: row.indent,
				span
			});
			last = row.range.end;
		});
		for (const o of open) o.span.range.end = last;
		const { statements } = this.st;
		const flat = statements.splice(0);
		const stack = [];
		for (const s of flat) {
			while (stack.length > 0 && s.range.start >= (stack[stack.length - 1]?.range.end ?? 0)) stack.pop();
			const parent = stack[stack.length - 1];
			if (parent) (parent.children ??= []).push(s);
			else statements.push(s);
			if (s.kind === "section") stack.push(s);
		}
	}
	model(freeze) {
		const { diagnostics } = this.st;
		const resolved = normalise({
			rows: this.rows,
			classDefs: this.classDefs,
			title: this.texts.title,
			titleAstId: this.titleAstId,
			accTitle: this.texts.accTitle,
			accDescr: this.texts.accDescr,
			frontMatterTitle: this.pre.frontMatter?.title
		}, diagnostics, freeze);
		checkDepth(this.st.diagnostics, this.rows, this.opts.maxDepth);
		if (diagnostics.list.length > 1) diagnostics.list.sort((x, y) => x.range.start - y.range.start);
		const warnings = diagnostics.list.length > 0 ? diagnostics.list.filter((d) => d.severity === "warning") : [];
		return freeze ? Object.freeze({
			...resolved,
			warnings: Object.freeze(warnings)
		}) : {
			...resolved,
			warnings
		};
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/parser/detect.js
/**
* Treemap detection, as v12's detector saw the text (`/^\s*treemap/`, case-sensitive, no
* boundary): after the front matter, with directives and `%%` comments removed. `treemap-beta`
* is detected, and so are `treemapx` and `treemap-betax`, which the parser then rejects, as in
* v12.
*/
function detectTreemap(src, pre = preprocess(src)) {
	return src.startsWith("treemap", diagramStart(src, pre));
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/model.js
const EMPTY_STYLES = [];
/**
* The styles v12 wrote on a node of class `name` (its `cssCompiledStyles`): the class's
* styles, or none when no `classDef` defines it.
*/
function classStyles(model, name) {
	if (name === void 0 || model.classes.length === 0) return EMPTY_STYLES;
	return model.classes.find((c) => c.name === name)?.styles ?? EMPTY_STYLES;
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/render/paint.js
/** v12's first fill and stroke colour, which the hidden root's `''` takes (D404). */
const TRANSPARENT = checkColor("transparent");
/** `currentColor`, as core's DSL: fallback when a colour cannot be resolved or nothing draws it. */
const CURRENT_COLOR = "currentColor";
const opacity = (o) => o === 1 ? void 0 : o;
/** `<name><slot - 1>` for each coloured fill slot of `items`, read once. */
function perSlot$1(theme, items, name, into = /* @__PURE__ */ new Map()) {
	for (const { fill } of items) if (fill > 0 && !into.has(fill)) into.set(fill, theme.color(`${name}${fill - 1}`));
	return into;
}
const slotOf = (slots) => (slot) => slot === 0 ? TRANSPARENT : slots.get(slot) ?? CURRENT_COLOR;
/**
* `cScale` fills for non-tinted themes: past the end of a short author list, falls back to the
* theme's own `cScale<i>` slot so fill, section stroke and leaf ink agree (#9156).
*/
function plainFill(theme) {
	const scale = theme.palette("cScale");
	const fills = scale.length < 12 ? Array.from({ length: 12 }, (_, i) => scale[i] ?? checkColor(theme.value(`cScale${i}`)) ?? CURRENT_COLOR) : scale;
	return (slot) => slot === 0 ? TRANSPARENT : fills[slot - 1] ?? CURRENT_COLOR;
}
/** A leaf too small for text declares no ink: each one is a contrast rule in the CSS (D898). */
function leafInks(theme, leaves) {
	const inks = /* @__PURE__ */ new Map();
	for (const l of leaves) if ((l.label || l.valueText) && !inks.has(l.fill)) inks.set(l.fill, l.fill === 0 ? theme.color("treemapLeafLabelColor") : theme.color(`cScaleLeafLabel${l.fill - 1}`));
	return inks;
}
/**
* Every paint the treemap uses, read before the root is written so that it declares their
* aliases: only the ones something drawn uses. v12's leaf strokes take the fill scale, not the
* peer scale (`renderer.ts:351-354`); only section strokes read `cScalePeer`.
*/
function paints(theme, layout) {
	const tinted = theme.value("treemapTinted") === "true";
	const peers = perSlot$1(theme, layout.sections, "cScalePeer");
	const plain = tinted ? void 0 : plainFill(theme);
	const rects = plain ? {
		fill: plain,
		leafFill: plain,
		leafStroke: plain
	} : {
		fill: slotOf(perSlot$1(theme, layout.sections, "treemapSectionFill")),
		leafFill: slotOf(perSlot$1(theme, layout.leaves, "treemapLeafFill")),
		leafStroke: slotOf(perSlot$1(theme, layout.leaves, "cScalePeer", peers))
	};
	const labels = tinted ? void 0 : theme.palette("cScaleLabel");
	const ink = tinted && layout.sections.some((s) => s.label !== void 0 || s.valueText !== void 0) ? theme.color("treemapSectionLabelColor") : void 0;
	const inks = leafInks(theme, layout.leaves);
	return {
		...rects,
		peer: slotOf(peers),
		strokes: layout.strokes,
		sectionFillOpacity: opacity(theme.number("treemapSectionFillOpacity")),
		sectionStrokeOpacity: opacity(theme.number("treemapSectionStrokeOpacity")),
		leafFillOpacity: opacity(theme.number("treemapLeafFillOpacity")),
		label: (slot) => ink ?? labels?.[slot] ?? CURRENT_COLOR,
		leafLabel: (slot) => inks.get(slot) ?? CURRENT_COLOR,
		title: layout.title ? theme.color("treemapTitleColor") : CURRENT_COLOR
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/render/render.js
const EMPTY_ATTRS = Object.freeze({});
const EMPTY_CLASS_STYLE = Object.freeze({
	shape: EMPTY_ATTRS,
	text: EMPTY_ATTRS,
	hasShape: false,
	hasText: false,
	fontWeight: void 0,
	fontStyle: void 0
});
/** Writes the whole `<svg>` document for a laid-out treemap. */
function renderTreemap(model, layout, ctx, w) {
	const paint = paints(ctx.theme, layout);
	const styles = classStyleCache(model, ctx);
	openRoot(model, layout, ctx, w);
	if (layout.title) {
		const ast = model.titleAstId;
		text(w, layout.title, {
			class: "treemapTitle",
			"data-id": ast,
			"data-ast": ast,
			fill: paint.title
		});
	}
	if (layout.sections.length + layout.leaves.length > 0) {
		w.open("g", { class: "treemapContainer" });
		for (const s of layout.sections) drawSection(s, paint, styles(s.node.classSelector), w);
		for (const l of layout.leaves) drawLeaf(l, paint, styles(l.node.classSelector), w);
		w.close();
	}
	w.close();
}
/**
* A class's text styles as v12 wrote them on labels (`styles2String`'s label styles): `color`
* as the fill, the font and decoration; not `opacity`, which v12 put on the rect only, nor
* `font-size`, which the layout already fitted from (the drawn size is the layout's).
*/
function compileClassStyle(raw, ctx) {
	if (raw.length === 0) return EMPTY_CLASS_STYLE;
	const checked = checkStyle(raw, ctx.warn);
	const { opacity: _o, "font-size": _s, ...rest } = checked.text;
	const textAttrs = rest;
	return {
		shape: checked.shape,
		text: textAttrs,
		hasShape: Object.keys(checked.shape).length > 0,
		hasText: Object.keys(textAttrs).length > 0,
		fontWeight: checked.text["font-weight"],
		fontStyle: checked.text["font-style"]
	};
}
/** A class's checked styles, once per class and render (so a dropped style warns once). */
function classStyleCache(model, ctx) {
	if (model.classes.length === 0) return () => EMPTY_CLASS_STYLE;
	const cache = /* @__PURE__ */ new Map();
	return (name) => {
		if (name === void 0) return EMPTY_CLASS_STYLE;
		let compiled = cache.get(name);
		if (compiled === void 0) {
			compiled = compileClassStyle(classStyles(model, name), ctx);
			cache.set(name, compiled);
		}
		return compiled;
	};
}
/**
* One line of text at the layout's point, anchor, baseline and size; a label of several lines or
* styled runs (#1368) as core's label writer draws it, centred on its box.
*/
function text(w, t, attrs) {
	if (t.block) {
		const { box } = t;
		w.label(t.block, box.x + box.width / 2, box.y + box.height / 2, {
			...attrs,
			"font-size": t.font.size
		});
		return;
	}
	w.open("text", {
		...attrs,
		x: t.x,
		y: t.y,
		"text-anchor": t.anchor,
		"dominant-baseline": t.baseline,
		"font-size": t.font.size
	});
	w.text(t.text);
	w.close();
}
/** Fast path for a plain single-line text element without class text styles. */
function plainLeafText(w, t, cls, id, fill) {
	w.open("text", {
		class: cls,
		"data-id": id,
		fill,
		x: t.x,
		y: t.y,
		"text-anchor": t.anchor,
		"dominant-baseline": t.baseline,
		"font-size": t.font.size
	});
	w.text(t.text);
	w.close();
}
/** Fast path for a plain single-line section label (bold) or value (italic). */
function plainSectionText(w, t, id, fill, isLabel) {
	w.open("text", {
		class: isLabel ? "treemapSectionLabel" : "treemapSectionValue",
		"data-id": id,
		fill,
		"font-weight": isLabel ? "bold" : void 0,
		"font-style": isLabel ? void 0 : "italic",
		x: t.x,
		y: t.y,
		"text-anchor": t.anchor,
		"dominant-baseline": t.baseline,
		"font-size": t.font.size
	});
	w.text(t.text);
	w.close();
}
function drawSectionTexts(s, id, fill, style, w) {
	if (s.label) {
		if (!style.hasText && !s.label.block) plainSectionText(w, s.label, id, fill, true);
		else text(w, s.label, {
			class: "treemapSectionLabel",
			"data-id": id,
			fill,
			...style.text,
			"font-weight": style.fontWeight ?? "bold"
		});
	}
	if (s.valueText) {
		if (!style.hasText && !s.valueText.block) plainSectionText(w, s.valueText, id, fill, false);
		else text(w, s.valueText, {
			class: "treemapSectionValue",
			"data-id": id,
			fill,
			...style.text,
			"font-style": style.fontStyle ?? "italic"
		});
	}
}
/**
* A section (`renderer.ts:164-310`): the header band (no fill, no stroke), the rect at
* `cScale`/`cScalePeer` of its name with the class's shape styles, the bold label and the
* italic value, both at `cScaleLabel` of its name with the class's text styles.
*/
function drawSection(s, paint, style, w) {
	const id = s.node.astId;
	const { header, box } = s;
	w.open("g", {
		class: "treemapSection",
		"data-id": id,
		"data-ast": id
	});
	w.leaf("rect", {
		class: "treemapSectionHeader",
		"data-id": id,
		x: header.x,
		y: header.y,
		width: header.width,
		height: header.height,
		fill: "none",
		"fill-opacity": TREEMAP_METRICS.headerFillOpacity,
		"stroke-width": TREEMAP_METRICS.headerStroke
	});
	const sectionRect = {
		class: `treemapSection section${s.index}`,
		"data-id": id,
		x: box.x,
		y: box.y,
		width: box.width,
		height: box.height,
		fill: paint.fill(s.fill),
		"fill-opacity": paint.sectionFillOpacity,
		stroke: paint.peer(s.fill),
		"stroke-width": paint.strokes.section,
		"stroke-opacity": paint.sectionStrokeOpacity
	};
	w.leaf("rect", style.hasShape ? {
		...sectionRect,
		...style.shape
	} : sectionRect);
	if (s.label || s.valueText) drawSectionTexts(s, id, paint.label(s.labelColor), style, w);
	w.close();
}
function drawLeafText(t, cls, id, fill, style, w) {
	if (!style.hasText && !t.block) plainLeafText(w, t, cls, id, fill);
	else text(w, t, {
		class: cls,
		"data-id": id,
		fill,
		...style.text
	});
}
/**
* A leaf (`renderer.ts:312-523`): the rect filled and stroked at `cScale` of its parent's name
* (`transparent` at the top, D404) with the class's shape styles, the label and the value in the
* leaf ink of that fill (`treemapLeafLabelColor` at the top, `cScaleLeafLabel<n>` inside a
* section) with the class's text styles. v12 drew them at `cScaleLabel` of the leaf's own name,
* a slot unrelated to the fill's (D898).
*/
function drawLeaf(l, paint, style, w) {
	const id = l.node.astId;
	const cls = l.node.classSelector;
	const { box } = l;
	w.open("g", {
		class: `treemapNode treemapLeafGroup leaf${l.index}${cls ? ` ${cls}` : ""}`,
		"data-id": id,
		"data-ast": id
	});
	const leafRect = {
		class: "treemapLeaf",
		"data-id": id,
		x: box.x,
		y: box.y,
		width: box.width,
		height: box.height,
		fill: paint.leafFill(l.fill),
		"fill-opacity": paint.leafFillOpacity,
		stroke: paint.leafStroke(l.fill),
		"stroke-width": paint.strokes.leaf
	};
	w.leaf("rect", style.hasShape ? {
		...leafRect,
		...style.shape
	} : leafRect);
	if (l.label || l.valueText) {
		const fill = paint.leafLabel(l.fill);
		if (l.label) drawLeafText(l.label, "treemapLabel", id, fill, style, w);
		if (l.valueText) drawLeafText(l.valueText, "treemapValue", id, fill, style, w);
	}
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot(model, layout, ctx, w) {
	const { theme, config } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "treemap",
		viewBox: layout.bounds,
		maxWidth: treemapUseMaxWidth(config.treemap),
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/theme/generated/variables.js
function table(text) {
	const rows = text.split(" ");
	const out = {};
	for (let i = 0; i < rows.length; i += 4) {
		const alias = rows[i + 1];
		const kind = rows[i + 2];
		const nested = rows[i + 3];
		out[rows[i]] = nested === "-" ? {
			alias,
			kind
		} : {
			alias,
			kind,
			nested
		};
	}
	return out;
}
/** The diagram's theme variables, for `DiagramThemeTable.vars`: `THEME_VARIABLES` without `usedBy`. */
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("cScalePeer0 tmp0 color - cScalePeer1 tmp1 color - cScalePeer2 tmp2 color - cScalePeer3 tmp3 color - cScalePeer4 tmp4 color - cScalePeer5 tmp5 color - cScalePeer6 tmp6 color - cScalePeer7 tmp7 color - cScalePeer8 tmp8 color - cScalePeer9 tmp9 color - cScalePeer10 tmp10 color - cScalePeer11 tmp11 color - cScaleLeafLabel0 tmi0 color - cScaleLeafLabel1 tmi1 color - cScaleLeafLabel2 tmi2 color - cScaleLeafLabel3 tmi3 color - cScaleLeafLabel4 tmi4 color - cScaleLeafLabel5 tmi5 color - cScaleLeafLabel6 tmi6 color - cScaleLeafLabel7 tmi7 color - cScaleLeafLabel8 tmi8 color - cScaleLeafLabel9 tmi9 color - cScaleLeafLabel10 tmi10 color - cScaleLeafLabel11 tmi11 color - treemapTitleColor tmc color titleColor treemapTitleFontSize tms length titleFontSize treemapLeafLabelColor tml color leafLabelColor treemapTinted tmt flag - treemapSectionLabelColor tmsl color - treemapSectionStrokeWidth tmsw length - treemapLeafStrokeWidth tmlw length - treemapSectionFillOpacity tmso opacity - treemapSectionStrokeOpacity tmsp opacity - treemapLeafFillOpacity tmlo opacity - treemapSectionFill0 tmf0 color - treemapSectionFill1 tmf1 color - treemapSectionFill2 tmf2 color - treemapSectionFill3 tmf3 color - treemapSectionFill4 tmf4 color - treemapSectionFill5 tmf5 color - treemapSectionFill6 tmf6 color - treemapSectionFill7 tmf7 color - treemapSectionFill8 tmf8 color - treemapSectionFill9 tmf9 color - treemapSectionFill10 tmf10 color - treemapSectionFill11 tmf11 color - treemapLeafFill0 tme0 color - treemapLeafFill1 tme1 color - treemapLeafFill2 tme2 color - treemapLeafFill3 tme3 color - treemapLeafFill4 tme4 color - treemapLeafFill5 tme5 color - treemapLeafFill6 tme6 color - treemapLeafFill7 tme7 color - treemapLeafFill8 tme8 color - treemapLeafFill9 tme9 color - treemapLeafFill10 tme10 color - treemapLeafFill11 tme11 color -");
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/theme/table.js
/** `<name><i>` = `rule(i)` for every slot. */
const perSlot = (name, rule) => Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`${name}${i}`, rule(i)]));
/** `cScalePeer<i>` = `step(cScale<i>, 10%)` for every slot. */
const peers = (step) => perSlot("cScalePeer", (i) => `${step}(cScale${i}, 10%)`);
/**
* The share of a section's colour in what a leaf inside it is drawn on: the section's rect at
* `sectionFillOpacity` over the page, then the leaf's rect in the same colour at
* `leafFillOpacity`: `1 - (1 - 0.6) × (1 - 0.3)`.
*/
const LEAF_FILL_SHARE = Math.round((1 - (1 - TREEMAP_METRICS.sectionFillOpacity) * (1 - TREEMAP_METRICS.leafFillOpacity)) * 100);
/**
* `cScaleLeafLabel<i>` (D898): the author's `treemapLeafLabelColor` when set, else
* `scaleLabelColor` unless it misses AA on the drawn fill and black or white reads better.
*/
const leafLabels = () => perSlot("cScaleLeafLabel", (i) => {
	const on = `mix(background, cScale${i}, ${LEAF_FILL_SHARE}%)`;
	return `ifSet(treemapLeafLabelColor, contrast(${on}, scaleLabelColor, contrast(${on}, #000000, #ffffff)))`;
});
/**
* v12 `styles.ts`'s `titleFontSize` default, and v12's rects (`renderer.ts`): translucent fills
* in the `cScale` colour, a section stroked in its peer and a leaf in its fill.
*/
const SIZES = { tokens: {
	treemapTitleFontSize: 14,
	treemapTinted: false,
	treemapSectionStrokeWidth: TREEMAP_METRICS.sectionStroke,
	treemapLeafStrokeWidth: TREEMAP_METRICS.leafStroke,
	treemapSectionFillOpacity: TREEMAP_METRICS.sectionFillOpacity,
	treemapSectionStrokeOpacity: TREEMAP_METRICS.sectionStrokeOpacity,
	treemapLeafFillOpacity: TREEMAP_METRICS.leafFillOpacity
} };
/** A leaf's fill (D909): its slot's outline colour mixed into the page at `weight` percent. */
const leafFills = (weight) => perSlot("treemapLeafFill", (i) => `mix(background, ifSet(cScale${i}, ${slotOutline(i)}), ${weight}%)`);
/** The theme's ink (D909), or an author's `scaleLabelColor`, which sets the labels elsewhere. */
const INK = "ifSet(scaleLabelColor, textColor)";
/**
* D909 "tint and outline": opaque rects outlined at 1.5 px in the slot's outline colour, a
* section on the slot's pale fill and a leaf on a stronger tint of it, all text in `textColor`
* (section labels through `treemapSectionLabelColor`, which only this entry writes).
* An author's `cScale<i>`, which paints slot `i` elsewhere, still does.
*/
const TINTED = {
	fallback: "redux",
	tokens: {
		treemapTinted: true,
		treemapSectionStrokeWidth: 1.5,
		treemapLeafStrokeWidth: 1.5,
		treemapSectionFillOpacity: 1,
		treemapSectionStrokeOpacity: 1,
		treemapLeafFillOpacity: 1
	},
	rules: {
		...perSlot("cScalePeer", (i) => `ifSet(cScale${i}, ${slotOutline(i)})`),
		...perSlot("treemapSectionFill", (i) => `ifSet(cScale${i}, ${slotTint(i, 12)})`),
		...leafFills(26),
		treemapLeafLabelColor: INK,
		treemapSectionLabelColor: INK,
		...perSlot("cScaleLeafLabel", () => "treemapLeafLabelColor")
	},
	dark: { rules: leafFills(34) }
};
/**
* The treemap's theme table (`DiagramPlugin.theme`, D322, D331, D335, spec #428): the variables
* of `vocabulary.ts` under the `treemap` section.
*
* - D406: `cScalePeer<i>` is khroma's `darken(cScale<i>, 10)` (`darkenHsl`) in light themes and
*   `lighten(cScale<i>, 10)` under a dark theme or `darkMode`, keyed by the `dark` trait, as
*   v12's base, neutral, dark and the redux and neo themes derived it. v12 default and forest
*   (`darken(…, 25)`, two slots from other colours) take the same rule (D541): T5 lists them.
* - D407: `treemapTitleColor` follows `titleColor`; `treemapTitleFontSize` is 14 px.
*
* - D898: `treemapLeafLabelColor`, the ink of leaf labels and values on the page, follows
*   `scaleLabelColor`. A leaf inside a section is drawn on that section's colour, so its ink is
*   `cScaleLeafLabel<i>`: the same ink where it reaches 4.5:1 on that fill, else black or white.
*
* - D909: the `indigo` family draws "tint and outline" (`treemapTinted`): see `TINTED`. Every
*   other family keeps v12's rects, whose widths and opacities are the tokens' base values.
*
* It names no theme (D331), and reads only `cScale`, `bkgColorArray` and `borderColorArray`
* slots, `background`, `titleColor`, `textColor` and `scaleLabelColor`.
*/
const theme = {
	section: "treemap",
	vars: THEME_VARIABLE_TABLE,
	rules: {
		light: {
			...peers("darkenHsl"),
			treemapTitleColor: "titleColor",
			treemapLeafLabelColor: "scaleLabelColor",
			...leafLabels(),
			...perSlot("treemapSectionFill", (i) => `cScale${i}`),
			...perSlot("treemapLeafFill", (i) => `cScale${i}`),
			treemapSectionLabelColor: "scaleLabelColor"
		},
		dark: peers("lightenHsl")
	},
	families: {
		classic: SIZES,
		redux: SIZES,
		indigo: TINTED,
		neo: { fallback: "redux" }
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-treemap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treemap/dist/plugin.js
/**
* The treemap plugin (DESIGN §12.1, spec #428): `layoutKind: 'custom'` with its own
* `TreemapLayout`. `parse` takes the whole source; `layout` tiles, fits and measures everything
* on v12's canvas; `render` writes the whole `<svg>` document. Text output loads separately (D931).
*
* `theme` is treemap's own table (`theme/table.ts`, D322, D331, D406, D407). Treemap labels follow
* the common label handler (#1368) and lay out through core's `layoutLabel`, so whole-label and
* inline providers (HTML labels, math, icons) apply when registered. The registry loads it from
* the package's `mermaid` manifest (#514); `configDefaults` are the `treemap` section's generated
* defaults.
*/
const treemap = {
	id: "treemap",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: treemapConfigDefaults,
	detector: (text) => detectTreemap(text),
	parse: (text, ctx) => {
		const { maxNodes, maxDepth } = ctx.limits ?? resolveLimits(ctx.config);
		const opts = {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxDepth
		};
		return ctx.lean ? parseTreemapLean(text, opts) : parseTreemap(text, opts);
	},
	layout: (model, ctx) => layoutTreemap(model, ctx),
	render: (model, layout, ctx, w) => renderTreemap(model, layout, ctx, w),
	theme
};
export { treemap };
