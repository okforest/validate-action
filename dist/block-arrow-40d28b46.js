import { n as labelSource, t as readLabel } from "./markdown-warning-040546e1.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { u as styleCache } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-block@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-block/dist/styles.js
/** Resolve class definitions, then the block's own declarations, once per render. */
function blockStyles(model, warn) {
	const emptyStyle = checkStyle([]);
	const hasClassDefs = model.classDefs.length > 0;
	let cached;
	return (block) => {
		if (block.styles.length === 0 && (!hasClassDefs || block.classes.length === 0)) return;
		if (!cached) {
			const defs = /* @__PURE__ */ new Map();
			for (const c of model.classDefs) defs.set(c.id, c.styles);
			cached = styleCache(defs, warn);
		}
		const style = cached(block.classes, block.styles);
		return style === emptyStyle ? void 0 : style;
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-block@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-block/dist/labels.js
const ignore = () => void 0;
const MD_OPT = Object.freeze({ markdown: true });
const PLAIN_OPT = Object.freeze({ markdown: false });
const hasWarn = (ctx) => ctx.warn !== void 0;
/**
* A block's or an edge's label as the label handler reads it (#1368, #1401): a markdown string
* the parser marked is markdown, any other label plain, unless `markdownAlwaysOn` makes every
* label markdown. A plain label that holds emphasis marks gives the render its one
* `MARKDOWN_NOT_READ` warning. Without a render context (a text grid drawn on its own) the label
* is read in the default mode, with no warning.
*/
function blockLabelSource(item, ctx) {
	const options = item.markdown === true ? MD_OPT : PLAIN_OPT;
	if (!ctx) return labelSource(item.label, options);
	if (hasWarn(ctx)) return readLabel(item.label, options, ctx);
	const { config, inline } = ctx;
	return readLabel(item.label, options, inline ? {
		config,
		warn: ignore,
		inline
	} : {
		config,
		warn: ignore
	});
}
/**
* The label texts the diagram draws, as written (`DiagramPlugin.labels`): each block's but a
* space's (a composite's only when it has one) and each labelled edge's, so an extension looks
* for its markup (math's `$$`) in labels only, not in `style` or `classDef` text.
*/
function blockLabels(model) {
	const out = [];
	const stack = [...model.blocks].reverse();
	while (stack.length > 0) {
		const b = stack.pop();
		if (b.type !== "space" && b.label !== "") out.push(b.label);
		for (let i = b.children.length - 1; i >= 0; i--) stack.push(b.children[i]);
	}
	for (const e of model.edges) if (e.label !== "") out.push(e.label);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-block@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-block/dist/layout/grid.js
/**
* v12's block grid (`fa796a943:…/block/layout.ts`), linear in blocks and depth: sizes, then
* centres, of a tree of blocks whose leaves are already measured. Pure: it reads the tree and
* `padding`, and writes each node's `w`, `h`, `x` and `y` (v12's `block.size`).
*
* **Sizes.** v12's `setBlockSizes(block, siblingWidth, siblingHeight)` sizes a container from its
* children's sizes: each non-space child's width per column (`w / span`) and height, their
* largest `maxW × maxH`; every child set to its cell, `span · maxW + (span − 1) · padding` by
* `maxH`; the container `xSize · (maxW + padding) + padding` by
* `ySize · (maxH + padding) + padding` (`xSize` is `columns` when set and below the total span, else the child count;
* `ySize = ⌈total span / xSize⌉`); then stretched independently where it is narrower than
* `siblingWidth` (children widened evenly), shorter than `siblingHeight` (children heightened
* evenly below any label band, #1194), or narrower than its own width (children widened). It
* calls itself on every child twice, once with no sibling size before the cells are set and once
* with `maxW × maxH` after, so a block at depth d is sized 2^d times, and the repeats are not
* idempotent (a spanning child grows by `padding · (span − 1) / span` each time). The grid
* replays those calls, but sizes a block with children at most `maxSizings` times, which keeps
* it linear and v12's numbers wherever composites nest at most log2(`maxSizings`) deep
* (GAPS #555).
*
* **Centres.** v12's `layoutBlocks`, unchanged: children packed left to right by width from the
* container's left edge (`−padding` when its centre is at 0, v12's falsy test), wrapping by
* `columns`, with per-row heights; a block wider than the rest of its row keeps its width and
* the next one starts a row.
*
* D444: a labelled composite has a band of `band` px above its grid; the grid's heights and
* centres are below it. With no band the numbers are v12's.
*/
/** v12 `calculateBlockPosition`: the column and row of grid position `position`. */
function gridPosition(columns, position) {
	if (columns <= 0) return {
		px: position,
		py: 0
	};
	if (columns === 1) return {
		px: 0,
		py: position
	};
	return {
		px: position % columns,
		py: Math.floor(position / columns)
	};
}
/**
* The grid position after a child of `span` columns at `position` (v12's `columnsFilled`): with
* `columns`, a child wider than the rest of its row takes only the rest, so the next one starts
* a row.
*/
function gridAdvance(columns, position, span) {
	return position + (columns > 0 ? Math.min(span, columns - position % columns) : span);
}
/** v12 `getMaxChildSize`: the widest width per column and the tallest height. */
function maxChildSize(node) {
	let mW = 0;
	let mH = 0;
	for (const child of node.children) {
		if (child.space) continue;
		const perColumn = child.w / child.span;
		if (perColumn > mW) mW = perColumn;
		if (child.h > mH) mH = child.h;
	}
	return {
		mW,
		mH
	};
}
/** v12's cells: each child `span · maxW + (span − 1) · padding` by `maxH`. */
function setCells(node, mW, mH, padding) {
	for (const child of node.children) {
		child.w = mW * child.span + padding * (child.span - 1);
		child.h = mH;
	}
}
const ZERO_SIBLING = Object.freeze({
	mW: 0,
	mH: 0
});
/** Distributes `target` width evenly across `count` columns of `kids`. */
function stretchWidth(kids, target, count, padding) {
	const cw = (target - count * padding - padding) / count;
	for (const child of kids) child.w = cw;
}
/** Distributes `target` height below `band` evenly across `rows` of `kids` (D817, #1194). */
function stretchHeight(kids, target, rows, band, padding) {
	const ch = Math.max(0, (target - band - rows * padding - padding) / rows);
	for (const child of kids) child.h = ch;
}
/**
* The end of v12's `setBlockSizes` on a container: its own size from `maxW × maxH`, stretched
* independently to `siblingWidth` when narrower and to `siblingHeight` when shorter (D817, #1194,
* children evened out along each stretched axis), then to its own width before the call when
* narrower still (the children widened).
*/
function finish(node, max, sibling, padding) {
	const { mW, mH } = max;
	const { mW: sw, mH: sh } = sibling;
	const columns = node.columns ?? -1;
	const kids = node.children;
	let numItems = 0;
	for (const child of kids) numItems += child.span;
	const xSize = columns > 0 && columns < numItems ? columns : kids.length;
	const ySize = Math.ceil(numItems / xSize);
	let width = xSize * (mW + padding) + padding;
	let height = ySize * (mH + padding) + padding + node.band;
	if (width < sw) {
		width = sw;
		stretchWidth(kids, sw, xSize, padding);
	}
	if (height < sh) {
		height = sh;
		stretchHeight(kids, sh, ySize, node.band, padding);
	}
	const minW = node.w || 0;
	if (width < minW) {
		width = minW;
		const num = columns > 0 ? Math.min(kids.length, columns) : kids.length;
		stretchWidth(kids, width, num, padding);
	}
	node.w = width;
	node.h = height;
}
/**
* Sizes every block of the tree under `root`: v12's `setBlockSizes(root)`, call for call, with
* an explicit stack, except that a block with children is sized at most `maxSizings` times.
* v12 sizes a block at depth d (the root's children at 1) 2^d times, so the two agree wherever
* composites nest at most log2(`maxSizings`) deep; past that, a block keeps what its first
* `maxSizings` sizings gave it. Each sizing costs its children, so the whole is linear in
* blocks and depth. A leaf's calls (the size given by its sibling when it has none) are never
* skipped.
*/
function sizeGrid(root, padding, maxSizings) {
	let sizings;
	const stack = [];
	const call = (node, sibling) => {
		const hasKids = node.children.length > 0;
		if (hasKids) {
			if (node !== root) {
				sizings ??= /* @__PURE__ */ new Map();
				const done = sizings.get(node) ?? 0;
				if (done >= maxSizings) return;
				sizings.set(node, done + 1);
			} else if (maxSizings <= 0) return;
		}
		if (!node.w) {
			node.w = sibling.mW;
			node.h = sibling.mH;
		}
		if (hasKids) stack.push({
			node,
			sibling,
			next: 0,
			second: false,
			max: ZERO_SIBLING
		});
	};
	root.w = 0;
	call(root, ZERO_SIBLING);
	while (stack.length > 0) {
		const top = stack[stack.length - 1];
		const kids = top.node.children;
		if (top.next < kids.length) call(kids[top.next++], top.second ? top.max : ZERO_SIBLING);
		else if (!top.second) {
			top.max = maxChildSize(top.node);
			setCells(top.node, top.max.mW, top.max.mH, padding);
			top.second = true;
			top.next = 0;
		} else {
			stack.pop();
			finish(top.node, top.max, top.sibling, padding);
		}
	}
}
function gridRow(columns, pos) {
	if (columns <= 0) return 0;
	return columns === 1 ? pos : Math.floor(pos / columns);
}
function computeRowLayout(kids, columns, padding) {
	const rowHeights = [];
	let pos = 0;
	for (const child of kids) {
		const py = gridRow(columns, pos);
		if (child.h > (rowHeights[py] ?? 0)) rowHeights[py] = child.h;
		pos = gridAdvance(columns, pos, child.span);
	}
	const rowOffsets = [];
	let offset = 0;
	for (let row = 0; row < rowHeights.length; row++) {
		if (rowHeights[row] === void 0) continue;
		rowOffsets[row] = offset;
		offset += rowHeights[row] + padding;
	}
	return {
		rowHeights,
		rowOffsets
	};
}
/** Places one container's direct children from its sized grid. */
function placeContainer(node, padding) {
	const kids = node.children;
	const columns = node.columns ?? -1;
	const { rowHeights, rowOffsets } = computeRowLayout(kids, columns, padding);
	const leftX = node.x ? node.x + (-node.w / 2 || 0) : -padding;
	const topY = node.y - node.h / 2 + node.band;
	let startX = leftX;
	let rowPos = 0;
	let pos = 0;
	for (const child of kids) {
		const py = gridRow(columns, pos);
		if (py !== rowPos) {
			rowPos = py;
			startX = leftX;
		}
		child.x = startX + padding + child.w / 2;
		startX = child.x + child.w / 2;
		const rowHeight = rowHeights[py] ?? child.h;
		child.y = topY + (rowOffsets[py] ?? 0) + rowHeight / 2 + padding;
		pos = gridAdvance(columns, pos, child.span);
	}
}
/** v12 `layoutBlocks(root)`: every block's centre, from the sizes, top down. */
function placeGrid(root, padding) {
	root.x = 0;
	root.y = 0;
	if (root.children.length === 0) return;
	const stack = [root];
	while (stack.length > 0) {
		const node = stack.pop();
		placeContainer(node, padding);
		const kids = node.children;
		for (let i = kids.length - 1; i >= 0; i--) {
			const child = kids[i];
			if (child.children.length > 0) stack.push(child);
		}
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-block@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-block/dist/model.js
/**
* Whether `block` is drawn as a composite, a frame around its children: its type, by v12's
* merge rule (a later type other than `na` wins, GAPS #554), never whether it holds children.
* A composite a later mention turns into a leaf type (`block:a … end` then `a(("x"))`) keeps
* its children but is drawn as that leaf. The layout, the SVG renderer, the text grid and the
* hover all read this.
*/
const isComposite = (block) => block.type === "composite";
// node_modules/.pnpm/@mermaid-js+diagram-block@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-block/dist/shapes/block-arrow.js
const DIRECTION_ORDER = [
	"right",
	"left",
	"up",
	"down"
];
const POINT_KEY = "point";
/**
* The sides `directions` point to, each once (`x` is `right` and `left`, `y` is `up` and
* `down`); any other text points nowhere. The SVG polygon and the text box's arrowheads read it.
*/
const arrowSides = (directions) => {
	const uniqueDirections = /* @__PURE__ */ new Set();
	for (const direction of directions) switch (direction) {
		case "x":
			uniqueDirections.add("right");
			uniqueDirections.add("left");
			break;
		case "y":
			uniqueDirections.add("up");
			uniqueDirections.add("down");
			break;
		case "right":
		case "left":
		case "up":
		case "down": uniqueDirections.add(direction);
	}
	return uniqueDirections;
};
const getDirectionKey = (directions) => DIRECTION_ORDER.filter((direction) => directions.has(direction)).join("|") || POINT_KEY;
const arrowPointFactories = /* @__PURE__ */ new Map([
	["right|left|up|down", ({ height, midpoint, padding, width }) => [
		{
			x: 0,
			y: 0
		},
		{
			x: midpoint,
			y: 0
		},
		{
			x: width / 2,
			y: 2 * padding
		},
		{
			x: width - midpoint,
			y: 0
		},
		{
			x: width,
			y: 0
		},
		{
			x: width,
			y: -height / 3
		},
		{
			x: width + 2 * padding,
			y: -height / 2
		},
		{
			x: width,
			y: -2 * height / 3
		},
		{
			x: width,
			y: -height
		},
		{
			x: width - midpoint,
			y: -height
		},
		{
			x: width / 2,
			y: -height - 2 * padding
		},
		{
			x: midpoint,
			y: -height
		},
		{
			x: 0,
			y: -height
		},
		{
			x: 0,
			y: -2 * height / 3
		},
		{
			x: -2 * padding,
			y: -height / 2
		},
		{
			x: 0,
			y: -height / 3
		}
	]],
	["right|left|up", ({ height, midpoint, width }) => [
		{
			x: midpoint,
			y: 0
		},
		{
			x: width - midpoint,
			y: 0
		},
		{
			x: width,
			y: -height / 2
		},
		{
			x: width - midpoint,
			y: -height
		},
		{
			x: midpoint,
			y: -height
		},
		{
			x: 0,
			y: -height / 2
		}
	]],
	["right|left|down", ({ height, midpoint, width }) => [
		{
			x: 0,
			y: 0
		},
		{
			x: midpoint,
			y: -height
		},
		{
			x: width - midpoint,
			y: -height
		},
		{
			x: width,
			y: 0
		}
	]],
	["right|up|down", ({ height, midpoint, width }) => [
		{
			x: 0,
			y: 0
		},
		{
			x: width,
			y: -midpoint
		},
		{
			x: width,
			y: -height + midpoint
		},
		{
			x: 0,
			y: -height
		}
	]],
	["left|up|down", ({ height, midpoint, width }) => [
		{
			x: width,
			y: 0
		},
		{
			x: 0,
			y: -midpoint
		},
		{
			x: 0,
			y: -height + midpoint
		},
		{
			x: width,
			y: -height
		}
	]],
	["right|left", ({ height, midpoint, padding, width }) => [
		{
			x: midpoint,
			y: 0
		},
		{
			x: midpoint,
			y: -padding
		},
		{
			x: width - midpoint,
			y: -padding
		},
		{
			x: width - midpoint,
			y: 0
		},
		{
			x: width,
			y: -height / 2
		},
		{
			x: width - midpoint,
			y: -height
		},
		{
			x: width - midpoint,
			y: -height + padding
		},
		{
			x: midpoint,
			y: -height + padding
		},
		{
			x: midpoint,
			y: -height
		},
		{
			x: 0,
			y: -height / 2
		}
	]],
	["up|down", ({ height, midpoint, padding, width }) => [
		{
			x: width / 2,
			y: 0
		},
		{
			x: 0,
			y: -padding
		},
		{
			x: midpoint,
			y: -padding
		},
		{
			x: midpoint,
			y: -height + padding
		},
		{
			x: 0,
			y: -height + padding
		},
		{
			x: width / 2,
			y: -height
		},
		{
			x: width,
			y: -height + padding
		},
		{
			x: width - midpoint,
			y: -height + padding
		},
		{
			x: width - midpoint,
			y: -padding
		},
		{
			x: width,
			y: -padding
		}
	]],
	["right|up", ({ height, midpoint, width }) => [
		{
			x: 0,
			y: 0
		},
		{
			x: width,
			y: -midpoint
		},
		{
			x: 0,
			y: -height
		}
	]],
	["right|down", ({ height, width }) => [
		{
			x: 0,
			y: 0
		},
		{
			x: width,
			y: 0
		},
		{
			x: 0,
			y: -height
		}
	]],
	["left|up", ({ height, midpoint, width }) => [
		{
			x: width,
			y: 0
		},
		{
			x: 0,
			y: -midpoint
		},
		{
			x: width,
			y: -height
		}
	]],
	["left|down", ({ height, width }) => [
		{
			x: width,
			y: 0
		},
		{
			x: 0,
			y: 0
		},
		{
			x: width,
			y: -height
		}
	]],
	["right", ({ height, midpoint, padding, width }) => [
		{
			x: midpoint,
			y: -padding
		},
		{
			x: midpoint,
			y: -padding
		},
		{
			x: width - midpoint,
			y: -padding
		},
		{
			x: width - midpoint,
			y: 0
		},
		{
			x: width,
			y: -height / 2
		},
		{
			x: width - midpoint,
			y: -height
		},
		{
			x: width - midpoint,
			y: -height + padding
		},
		{
			x: midpoint,
			y: -height + padding
		},
		{
			x: midpoint,
			y: -height + padding
		}
	]],
	["left", ({ height, midpoint, padding, width }) => [
		{
			x: midpoint,
			y: 0
		},
		{
			x: midpoint,
			y: -padding
		},
		{
			x: width - midpoint,
			y: -padding
		},
		{
			x: width - midpoint,
			y: -height + padding
		},
		{
			x: midpoint,
			y: -height + padding
		},
		{
			x: midpoint,
			y: -height
		},
		{
			x: 0,
			y: -height / 2
		}
	]],
	["up", ({ height, midpoint, padding, width }) => [
		{
			x: midpoint,
			y: -padding
		},
		{
			x: midpoint,
			y: -height + padding
		},
		{
			x: 0,
			y: -height + padding
		},
		{
			x: width / 2,
			y: -height
		},
		{
			x: width,
			y: -height + padding
		},
		{
			x: width - midpoint,
			y: -height + padding
		},
		{
			x: width - midpoint,
			y: -padding
		}
	]],
	["down", ({ height, midpoint, padding, width }) => [
		{
			x: width / 2,
			y: 0
		},
		{
			x: 0,
			y: -padding
		},
		{
			x: midpoint,
			y: -padding
		},
		{
			x: midpoint,
			y: -height + padding
		},
		{
			x: width - midpoint,
			y: -height + padding
		},
		{
			x: width - midpoint,
			y: -padding
		},
		{
			x: width,
			y: -padding
		}
	]],
	[POINT_KEY, () => [{
		x: 0,
		y: 0
	}]]
]);
/**
* v12's arrow metrics about a label box: half the node padding as the arrow's `padding`, the
* label's height plus twice the node padding as its height, the midpoint half that, and by
* default the label's width plus the height and the node padding as its width (`getArrowPoints`
* and `block_arrow` derived the same numbers each their own way).
*/
function arrowMetrics(bbox, nodePadding, totalWidth) {
	const padding = nodePadding / 2;
	const height = bbox.height + 4 * padding;
	const midpoint = height / 2;
	return {
		height,
		midpoint,
		padding,
		width: totalWidth ?? bbox.width + 2 * midpoint + 2 * padding
	};
}
/**
* v12 `getArrowPoints`: the polygon for `directions` around a label box `bbox`, in v12's frame,
* `totalWidth` wide (by default the natural width).
*/
const getArrowPoints = (duplicatedDirections, bbox, node, totalWidth) => {
	const key = getDirectionKey(arrowSides(duplicatedDirections));
	return (arrowPointFactories.get(key) ?? arrowPointFactories.get(POINT_KEY))(arrowMetrics(bbox, node.padding ?? 0, totalWidth));
};
const ZERO_REACH = Object.freeze({
	x: 0,
	y: 0
});
/** Whether `directions` covers all four sides (the only arrow shape that reaches past its body). */
function isFourWay(directions) {
	let right = false;
	let left = false;
	let up = false;
	let down = false;
	for (const direction of directions) switch (direction) {
		case "x":
			right = true;
			left = true;
			break;
		case "y":
			up = true;
			down = true;
			break;
		case "right":
			right = true;
			break;
		case "left":
			left = true;
			break;
		case "up":
			up = true;
			break;
		case "down": down = true;
	}
	return right && left && up && down;
}
/**
* How far the polygon for `directions` reaches past its body (the box `arrowMetrics` gives) on
* each side, across and down. Only the four-way arrow reaches out (its heads, `2 · padding`);
* every other polygon fits its body, and reaches 0.
*/
function blockArrowReach(directions, _label, padding) {
	if (!isFourWay(directions) || !(padding > 0)) return ZERO_REACH;
	return {
		x: padding,
		y: padding
	};
}
/**
* v12 `block_arrow`'s natural size about a label box, with the block padding: the drawn
* polygon's bounds, as v12 sized the block from its bbox (#1193). The body grows by the
* polygon's reach on both sides, so the polygon stays centred.
*/
function blockArrowSize(label, padding, directions) {
	const { width, height } = arrowMetrics(label, padding);
	const reach = blockArrowReach(directions, label, padding);
	return {
		w: width + 2 * reach.x,
		h: height + 2 * reach.y
	};
}
/** The arrow's polygon about the block's centre. */
function blockArrowPolygon({ directions, label, padding, width }) {
	const { height } = arrowMetrics(label, padding, width);
	return getArrowPoints(directions, label, { padding }, width).map((p) => ({
		x: p.x - width / 2,
		y: p.y + height / 2
	}));
}
export { isComposite as a, placeGrid as c, blockLabels as d, blockStyles as f, blockArrowSize as i, sizeGrid as l, blockArrowPolygon as n, gridAdvance as o, blockArrowReach as r, gridPosition as s, arrowSides as t, blockLabelSource as u };
