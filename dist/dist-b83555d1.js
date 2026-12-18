import { d as resolveLimits, o as checkDepth, s as checkLimit } from "./limits-ae4e8715.js";
import { a as causeCount, i as plainTitle, n as ishikawaLabels, r as plainLabel, s as sideOf, t as ishikawaLabelSource } from "./label-source-f87071a2.js";
import { r as layoutLabel } from "./markdown-warning-040546e1.js";
import { d as useMaxWidth, i as configNumber } from "./readers-92d20c5a.js";
import { t as growRect } from "./rect-869d5246.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { c as ParseState, n as cook } from "./source-view-4c83cce3.js";
import { t as syncTo } from "./recovery-8ca10c59.js";
import { i as tokenCursor, n as bodySourceView, r as parsePreamble } from "./preamble-b755c718.js";
import { r as STOP } from "./support-37177b07.js";
import { a as parseWarnings, c as tokenRange, r as finishDocument } from "./document-2487827c.js";
import { a as isWord, i as isSpace } from "./word-space-9a1d88ed.js";
import { t as StateLexer } from "./state-lexer-87c41153.js";
import { s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/generated/config-defaults.js
/** Defaults of the `ishikawa` config section. */
const ishikawaConfigDefaults = {
	"useMaxWidth": true,
	"diagramPadding": 20
};
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/config.js
/**
* The defaults for a value that cannot be used: the section's generated defaults
* (`packages/core/schema/config.schema.yaml`, `gen:config`), the one source, which the plugin
* also hands core as its `configDefaults`. The schema gives both keys a default (`config.spec.ts`
* checks they are set), so the generated object has them although its type leaves them optional.
*/
const ISHIKAWA_CONFIG_DEFAULTS = ishikawaConfigDefaults;
/** The layout's options from the resolved `ishikawa` section. */
function ishikawaLayoutConfig(section) {
	const padding = configNumber(section?.diagramPadding);
	return { diagramPadding: padding !== void 0 && padding >= 0 ? padding : ISHIKAWA_CONFIG_DEFAULTS.diagramPadding };
}
/** Whether the root draws at 100 % width with a `max-width` (`ishikawa.useMaxWidth`). */
function ishikawaUseMaxWidth(section) {
	return useMaxWidth(section?.useMaxWidth, "boolean", ISHIKAWA_CONFIG_DEFAULTS.useMaxWidth);
}
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/layout/geometry.js
/** The smallest rectangle holding `points`. */
function pointsBox(points) {
	let x0 = 1e400;
	let y0 = 1e400;
	let x1 = -1e400;
	let y1 = -1e400;
	for (const p of points) {
		x0 = Math.min(x0, p.x);
		y0 = Math.min(y0, p.y);
		x1 = Math.max(x1, p.x);
		y1 = Math.max(y1, p.y);
	}
	return {
		x: x0,
		y: y0,
		width: x1 - x0,
		height: y1 - y0
	};
}
/** The smallest rectangle holding every one of `boxes`; a zero box at the origin for none. */
function boxUnion(boxes) {
	if (boxes.length === 0) return {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	};
	return pointsBox(boxes.flatMap(corners));
}
/** A segment's box. */
const segmentBox = (s) => pointsBox(ends(s));
/** The box of the quadratic from `p0` through control `c` to `p2`, its extremes included. */
function quadBox(p0, c, p2) {
	const points = [p0, p2];
	for (const axis of ["x", "y"]) {
		const den = p0[axis] - 2 * c[axis] + p2[axis];
		if (den === 0) continue;
		const t = (p0[axis] - c[axis]) / den;
		if (t > 0 && t < 1) {
			const at = (a, b, d) => (1 - t) * (1 - t) * a + 2 * t * (1 - t) * b + t * t * d;
			points.push({
				x: at(p0.x, c.x, p2.x),
				y: at(p0.y, c.y, p2.y)
			});
		}
	}
	return pointsBox(points);
}
/** A segment's two ends, start first. */
const ends = (s) => [{
	x: s.x1,
	y: s.y1
}, {
	x: s.x2,
	y: s.y2
}];
/** A rectangle's top-left and bottom-right corners. */
const corners = (r) => [{
	x: r.x,
	y: r.y
}, {
	x: r.x + r.width,
	y: r.y + r.height
}];
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/layout/metrics.js
/**
* The ishikawa layout's px constants (spec #519 §Package and contract, pitfall 13): v12
* `ishikawaRenderer.ts`'s lengths (`:19-26` and its inline literals) and its style sheet's stroke
* widths. No other file in `layout/` writes a length literal
* (`packages/conformance/src/ishikawa-layout-literals.spec.ts`); font sizes come from the theme
* (D493) and the padding from the `ishikawa` config.
*/
const ISHIKAWA_METRICS = {
	spineBase: 250,
	sidePool: 500,
	sideMin: 75,
	slotFactor: 2,
	leafFactor: .2,
	angle: 82 * Math.PI / 180,
	boneStub: 30,
	boneBase: 60,
	bonePerChild: 5,
	firstPairX: -20,
	labelOffset: 11,
	boxPadX: 20,
	boxPadY: 2,
	headMinWidth: 60,
	headMinHeight: 40,
	headPadX: 6,
	headPadY: 40,
	headLines: 2,
	headControl: 2.4,
	headTextNudge: 3,
	headFontSize: 14,
	headWeight: 600,
	labelWeight: 400,
	effectWrap: 110,
	subCauseWrap: 144,
	wrapReferenceSize: 16,
	arrowSize: 6,
	boneStroke: 2,
	subBoneStroke: 1,
	outlineStroke: 2
};
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/layout/side.js
/** The direction of `side` in y: −1 above the spine (y grows down), 1 below. */
const sign = (side) => side === "upper" ? -1 : 1;
/** v12's sub-cause bones: even depths are horizontal, odd depths diagonal. */
const horizontal = (depth) => depth % 2 === 0;
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/layout/layout.js
/** A layout called without `warn` (the parity specs) drops the label warning. */
const ignoreWarning = () => void 0;
const COS = Math.cos(ISHIKAWA_METRICS.angle);
const SIN = Math.sin(ISHIKAWA_METRICS.angle);
/** Lays out an ishikawa diagram in px. */
function layoutIshikawa(model, ctx) {
	return layout(model, ctx, true);
}
function layout(model, ctx, fix) {
	const { diagramPadding: padding } = ishikawaLayoutConfig(ctx.config.ishikawa);
	const family = ctx.theme.value("fontFamily");
	const fontSize = ctx.theme.number("fontSize");
	const fonts = {
		head: {
			family,
			size: ISHIKAWA_METRICS.headFontSize,
			weight: ISHIKAWA_METRICS.headWeight
		},
		label: {
			family,
			size: fontSize,
			weight: ISHIKAWA_METRICS.labelWeight
		}
	};
	const inline = ctx.inline ? { inline: ctx.inline } : {};
	const labels = {
		config: ctx.config,
		warn: ctx.warn ?? ignoreWarning,
		...inline
	};
	const measure = (text, font, maxWidth) => {
		const source = ishikawaLabelSource(text, labels);
		return layoutLabel(source.text, font, maxWidth, ctx.measurer, {
			...inline,
			...source,
			keepWords: true,
			role: "node"
		});
	};
	const { effect, causes } = model;
	if (effect === void 0) return {
		spineY: ISHIKAWA_METRICS.spineBase,
		pairs: [],
		sides: {
			upper: ISHIKAWA_METRICS.spineBase,
			lower: ISHIKAWA_METRICS.spineBase
		},
		fonts,
		padding,
		bounds: growRect(boxUnion([]), padding)
	};
	const sides = sideLengths(causes, fontSize);
	const spineY = Math.max(sides.upper, ISHIKAWA_METRICS.spineBase);
	const headWrap = ISHIKAWA_METRICS.effectWrap * ISHIKAWA_METRICS.headFontSize / ISHIKAWA_METRICS.wrapReferenceSize;
	const head = placeHead(effect.ast, measure(effect.text, fonts.head, headWrap), spineY);
	const subLabels = {
		font: fonts.label,
		wrap: ISHIKAWA_METRICS.subCauseWrap * fontSize / ISHIKAWA_METRICS.wrapReferenceSize,
		measure
	};
	const pairs = [];
	let spineX = causes.length > 0 ? ISHIKAWA_METRICS.firstPairX : 0;
	for (let p = 0; p * 2 < causes.length; p++) {
		const members = [p * 2, p * 2 + 1].flatMap((index) => {
			const cause = causes[index];
			if (cause === void 0) return [];
			const side = sideOf(index);
			const text = measure(cause.text, fonts.label, 1e400);
			const start = {
				x: spineX,
				y: spineY
			};
			return [{
				cause,
				index,
				side,
				...causeBone(cause, side, sides[side], text, start, fix)
			}];
		});
		const over = fix ? overHead(members, head) : 0;
		const laid = members.map((member) => placeCause(shifted(member, -over), subLabels));
		spineX -= over;
		pairs.push({
			x: spineX,
			causes: laid
		});
		let left = 1e400;
		for (const c of laid) {
			left = Math.min(left, c.label.x);
			for (const s of c.subCauses) left = Math.min(left, s.label.x);
		}
		spineX = left;
	}
	const drawing = {
		spine: {
			x1: spineX,
			y1: spineY,
			x2: 0,
			y2: spineY,
			stroke: ISHIKAWA_METRICS.boneStroke
		},
		head,
		pairs
	};
	return {
		spineY,
		...drawing,
		sides,
		fonts,
		padding,
		bounds: growRect(boxUnion(drawnBoxes(drawing)), padding)
	};
}
/**
* Each side's length (v12 `sideStats`): with any descendants, `sidePool` shared by descendant
* count, at least `sideMin`; else `spineBase` each. Then at least `max × slotFactor × fontSize`.
*/
function sideLengths(causes, fontSize) {
	const stats = {
		upper: {
			total: 0,
			max: 0
		},
		lower: {
			total: 0,
			max: 0
		}
	};
	causes.forEach((cause, i) => {
		const side = stats[sideOf(i)];
		const n = causeCount(cause.causes);
		side.total += n;
		side.max = Math.max(side.max, n);
	});
	const total = stats.upper.total + stats.lower.total;
	const share = (n) => total > 0 ? Math.max(ISHIKAWA_METRICS.sideMin, ISHIKAWA_METRICS.sidePool * (n / total)) : ISHIKAWA_METRICS.spineBase;
	const slot = ISHIKAWA_METRICS.slotFactor * fontSize;
	return {
		upper: Math.max(share(stats.upper.total), stats.upper.max * slot),
		lower: Math.max(share(stats.lower.total), stats.lower.max * slot)
	};
}
/** The head at `(0, spineY)` and its label (v12 `drawHead`). */
function placeHead(ast, text, spineY) {
	const width = Math.max(ISHIKAWA_METRICS.headMinWidth, text.width + ISHIKAWA_METRICS.headPadX);
	const height = Math.max(ISHIKAWA_METRICS.headMinHeight, text.height * ISHIKAWA_METRICS.headLines + ISHIKAWA_METRICS.headPadY);
	return {
		ast,
		x: 0,
		y: spineY,
		width,
		height,
		top: {
			x: 0,
			y: spineY - height / 2
		},
		bottom: {
			x: 0,
			y: spineY + height / 2
		},
		control: {
			x: width * ISHIKAWA_METRICS.headControl,
			y: spineY
		},
		stroke: ISHIKAWA_METRICS.outlineStroke,
		label: {
			x: (width - text.width) / 2 + ISHIKAWA_METRICS.headTextNudge,
			y: spineY - text.height / 2,
			width: text.width,
			height: text.height,
			text,
			anchor: {
				x: width / 2 + ISHIKAWA_METRICS.headTextNudge,
				y: spineY
			}
		}
	};
}
/** A label of `kind` placed by its text point `anchor`, as v12's text attributes placed it. */
function placeLabel(text, kind, anchor) {
	const { width, height } = text;
	const extra = Math.max(0, height - text.lineHeight) / 2;
	let x = anchor.x - width;
	let y = anchor.y - height / 2;
	if (kind === "cause") x = anchor.x - width / 2;
	else if (kind === "up") y = anchor.y - extra - text.baseline;
	else if (kind === "down") y = anchor.y - extra;
	return {
		x,
		y,
		width,
		height,
		text,
		anchor
	};
}
/** v12's arrow marker as a triangle: its tip at the bone's start, `arrowSize × stroke` long and wide. */
function arrowOf(s, stroke) {
	const tip = {
		x: s.x1,
		y: s.y1
	};
	const len = Math.hypot(s.x2 - s.x1, s.y2 - s.y1);
	if (len === 0) return {
		tip,
		left: tip,
		right: tip
	};
	const size = ISHIKAWA_METRICS.arrowSize * stroke;
	const ux = (s.x2 - s.x1) / len;
	const uy = (s.y2 - s.y1) / len;
	const base = {
		x: tip.x + ux * size,
		y: tip.y + uy * size
	};
	const px = -uy * size / 2;
	const py = ux * size / 2;
	return {
		tip,
		left: {
			x: base.x + px,
			y: base.y + py
		},
		right: {
			x: base.x - px,
			y: base.y - py
		}
	};
}
function bone(s, depth, side, stroke) {
	return {
		...s,
		depth,
		side,
		stroke,
		arrow: arrowOf(s, stroke)
	};
}
/**
* A cause's bone from `start` and its boxed label. With `fix`, the bone is long enough that the
* box clears the spine (v12 drew a tall label on a short bone across it).
*/
function causeBone(cause, side, length, text, start, fix) {
	const dir = sign(side);
	const v12Len = length * (cause.causes.length > 0 ? 1 : ISHIKAWA_METRICS.leafFactor);
	const clear = (text.height / 2 + ISHIKAWA_METRICS.boxPadY - ISHIKAWA_METRICS.labelOffset) / SIN;
	const lineLen = fix ? Math.max(v12Len, clear) : v12Len;
	const dy = SIN * lineLen * dir;
	const seg = {
		x1: start.x,
		y1: start.y,
		x2: start.x - COS * lineLen,
		y2: start.y + dy
	};
	const label = placeLabel(text, "cause", {
		x: seg.x2,
		y: seg.y2 + ISHIKAWA_METRICS.labelOffset * dir
	});
	return {
		seg,
		dy,
		label,
		box: {
			x: label.x - ISHIKAWA_METRICS.boxPadX,
			y: label.y - ISHIKAWA_METRICS.boxPadY,
			width: label.width + 2 * ISHIKAWA_METRICS.boxPadX,
			height: label.height + 2 * ISHIKAWA_METRICS.boxPadY
		}
	};
}
/**
* How far the pair's cause boxes reach over the head's back on the head's rows; 0 when they
* clear it. v12 started every first pair at `firstPairX` and so drew a short leaf cause's box
* over the head; the pair now starts that much further left (GAPS #582).
*/
function overHead(members, head) {
	let over = 0;
	for (const { box } of members) if (box.y < head.bottom.y && box.y + box.height > head.top.y) over = Math.max(over, box.x + box.width - head.x);
	return over;
}
/** `member` moved `dx` in x. */
function shifted(member, dx) {
	if (dx === 0) return member;
	const { seg, label, box } = member;
	return {
		...member,
		seg: {
			...seg,
			x1: seg.x1 + dx,
			x2: seg.x2 + dx
		},
		label: {
			...label,
			x: label.x + dx,
			anchor: {
				...label.anchor,
				x: label.anchor.x + dx
			}
		},
		box: {
			...box,
			x: box.x + dx
		}
	};
}
/**
* v12 `flattenTree`: one entry per descendant (depth from 2), each sibling list reversed on the
* upper side, and each entry's slot along the cause's bone: even depths pre-order (nearer the
* spine than their children), odd depths post-order (after their children, inside their parent's
* wedge).
*/
function flatten(cause, side) {
	const entries = [];
	const slots = [];
	let next = 0;
	const ordered = (nodes) => side === "upper" ? [...nodes].reverse() : nodes;
	const stack = [{
		nodes: ordered(cause.causes),
		at: 0,
		owner: void 0,
		ownerAst: cause.ast,
		depth: 2
	}];
	while (stack.length > 0) {
		const list = stack[stack.length - 1];
		const child = list.nodes[list.at++];
		if (child === void 0) {
			stack.pop();
			if (horizontal(list.depth) && list.owner !== void 0) slots[list.owner] = next++;
			continue;
		}
		const index = entries.length;
		entries.push({
			cause: child,
			depth: list.depth,
			parent: list.owner,
			parentAst: list.ownerAst
		});
		const flat = horizontal(list.depth);
		if (flat) slots[index] = next++;
		if (child.causes.length > 0) stack.push({
			nodes: ordered(child.causes),
			at: 0,
			owner: index,
			ownerAst: child.ast,
			depth: list.depth + 1
		});
		else if (!flat) slots[index] = next++;
	}
	return {
		entries,
		slots
	};
}
/** A cause's bone, its boxed label, and its sub-causes (v12 `drawBranch`). */
function placeCause(member, labels) {
	const { cause, index, side, seg, dy, label, box } = member;
	const dir = sign(side);
	const { entries, slots } = flatten(cause, side);
	const slotY = (slot) => seg.y1 + dy * ((slot + 1) / (entries.length + 1));
	const causeParent = {
		seg,
		childCount: cause.causes.length,
		placed: 0
	};
	const parents = /* @__PURE__ */ new Map();
	const oddKind = side === "upper" ? "up" : "down";
	const subCauses = entries.map((entry, i) => {
		const slot = slots[i];
		const y = slotY(slot);
		const parent = entry.parent === void 0 ? causeParent : parents.get(entry.parent);
		const from = parent.seg;
		const childCount = entry.cause.causes.length;
		let sub;
		let kind;
		if (horizontal(entry.depth)) {
			const reachY = from.y2 - from.y1;
			const x0 = lerp(from.x1, from.x2, reachY !== 0 ? (y - from.y1) / reachY : .5);
			sub = {
				x1: x0,
				y1: y,
				x2: x0 - (childCount > 0 ? ISHIKAWA_METRICS.boneBase + childCount * ISHIKAWA_METRICS.bonePerChild : ISHIKAWA_METRICS.boneStub),
				y2: y
			};
			kind = "align";
		} else {
			const nth = parent.placed++;
			const x0 = lerp(from.x1, from.x2, (parent.childCount - nth) / (parent.childCount + 1));
			sub = {
				x1: x0,
				y1: from.y1,
				x2: x0 - COS * ((y - from.y1) / (SIN * dir)),
				y2: y
			};
			kind = oddKind;
		}
		if (childCount > 0) parents.set(i, {
			seg: sub,
			childCount,
			placed: 0
		});
		const text = labels.measure(entry.cause.text, labels.font, labels.wrap);
		return {
			ast: entry.cause.ast,
			parent: entry.parentAst,
			depth: entry.depth,
			kind,
			slot,
			bone: bone(sub, entry.depth, side, ISHIKAWA_METRICS.subBoneStroke),
			label: placeLabel(text, kind, {
				x: sub.x2,
				y
			})
		};
	});
	return {
		ast: cause.ast,
		index,
		side,
		bone: bone(seg, 1, side, ISHIKAWA_METRICS.boneStroke),
		label,
		box,
		boxStroke: ISHIKAWA_METRICS.outlineStroke,
		subCauses
	};
}
const lerp = (a, b, t) => a + (b - a) * t;
/** Every box drawn, strokes included: the bounds are their union (D224). */
function drawnBoxes(drawing) {
	const { spine, head, pairs } = drawing;
	const out = [growRect(segmentBox(spine), spine.stroke / 2)];
	out.push(growRect(quadBox(head.bottom, head.control, head.top), head.stroke / 2), head.label);
	const boneBoxes = (b) => [growRect(segmentBox(b), b.stroke / 2), pointsBox([
		b.arrow.tip,
		b.arrow.left,
		b.arrow.right
	])];
	for (const pair of pairs) for (const c of pair.causes) {
		out.push(...boneBoxes(c.bone), growRect(c.box, c.boxStroke / 2), c.label);
		for (const s of c.subCauses) out.push(...boneBoxes(s.bone), s.label);
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/parser/keywords.js
/**
* The ishikawa header keywords: one source for the lexer, the parser's messages and the facet's
* completions and rename check. The detector keeps v12's own pattern (`detect.ts`).
*/
/** The header keywords, lower case, in the order completion offers them. */
const KEYWORDS = ["ishikawa", "ishikawa-beta"];
/** Longest first, as in `ishikawa.jison`: the first literal that matches wins. */
const LONGEST_FIRST = [...KEYWORDS].sort((a, b) => b.length - a.length);
/** ASCII lower case of `c`, for case-insensitive literals. */
const lower = (c) => c >= 65 && c <= 90 ? c + 32 : c;
/**
* The length of the keyword at `text[at]` (`ishikawa-beta` or `ishikawa`, ASCII letters in any
* case, then `\b`, as v12's lexer reads it), or 0. `end` is where the text ends.
*/
function keywordAt(text, at, end = text.length) {
	for (const word of LONGEST_FIRST) {
		const after = at + word.length;
		if (after > end || isWord(text.charCodeAt(after))) continue;
		let same = 0;
		while (same < word.length && lower(text.charCodeAt(at + same)) === word.charCodeAt(same)) same++;
		if (same === word.length) return word.length;
	}
	return 0;
}
/** What to do with a line that starts with the keyword, which mermaid\@12 rejects. */
const KEYWORD_REWORD = "reword the line, as in `The ishikawa way`";
const T = {
	/**
	* `ishikawa-beta` or `ishikawa` (case-insensitive, ASCII letters only, then `\b`), wherever a
	* token starts: on the header line and at a line start inside the document alike.
	*/
	Ishikawa: 16,
	/**
	* `\s*%%.*`: a `%%` comment v12's comment removal left (one after other text on the header
	* line, a bare `%%` line), with the blanks and line breaks before it; `.` stops at a line end.
	*/
	CommentLine: 17,
	/** `[\s]+[\n]`: a blank run through its last line break (a line break not first in it). */
	SpaceLine: 18,
	/** `[\s]+` with no line break: a line's indent, or the blanks after the keyword. */
	SpaceList: 19,
	/** `[^\n]+`: the rest of the line, inline `%%` and U+2028/U+2029 included. */
	Text: 20,
	/** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
	Eof: 21
};
T.Ishikawa, T.CommentLine, T.SpaceLine, T.SpaceList, T.Text, T.Eof, Kind.Newline;
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/parser/lexer.js
/**
* Ishikawa lexer: the rules of v12's `ishikawa.jison` in order (parser-method §1), with the
* source mapping copied from the kanban lexer:
* - it lexes the text v12 lexed, with comments and directives cut out ({@link sourceView}),
*   line breaks as v12 had them (CRLF and CR as LF) and leading blanks trimmed, and maps each
*   token back to its range in the source, which is never rewritten. A token that runs over a
*   removed span is one token whose range covers it;
* - comments and directives are trivia tokens, each with its own range, in source order; so is
*   a dropped `;` that no token took (`Space`).
*
* jison facts it reproduces: there are no start conditions and the first rule in order wins
* (no longest match); the lexer is case-insensitive (ASCII letters only) and both keywords end
* in `\b`, so `ishikawa-betax` is `ishikawa` then the text `-betax`, and a keyword is a token
* wherever a token starts (at a line start inside the document too); `\s*%%.*` comes first, so
* it takes the blanks and line breaks before a `%%` that v12's comment removal left; a regex
* `.` stops at LF, CR, U+2028 and U+2029, `[\n]` and `[^\n]` at LF only; `[\s]+[\n]`
* backtracks to the last line break of a blank run, so `[\n]+` only ever takes one and
* `[\s]+` none. Every character matches some rule: jison never throws here. Every scan is
* linear in the text it consumes (R-PARSE-7).
*/
/** How v12's lexer read its text (see `StateLexerOptions`). */
const OPTIONS = {
	charsPerToken: 8,
	crlf: "fold",
	dropSpace: true
};
/** Lex the ishikawa body `src[from…]`. `view` comes from {@link sourceView}. */
function lex(src, from, view) {
	const tokens = new IshikawaLexer(src, from, view, OPTIONS).run();
	return {
		tokens,
		text: (j) => cook(src, tokens.start[j] ?? 0, tokens.end[j] ?? 0, view)
	};
}
/** One lex. Offsets are into {@link text}, v12's text; {@link emit} maps them to the source. */
var IshikawaLexer = class extends StateLexer {
	/** The next LF at or after the last {@link lineEnd} lookup (-2: not looked up). */
	nextLf = -2;
	run() {
		const { text, n } = this;
		const textEnd = this.len;
		this.trim();
		while (this.p < n) this.step(text.charCodeAt(this.p));
		this.emit(T.Eof, textEnd, textEnd);
		this.trivia(this.src.length + 1);
		return this.w.finish(this.src);
	}
	/** The first LF at or after `q` (the appended one at the latest), as {@link dotEnd} keeps it. */
	lineEnd(q) {
		if (this.nextLf < q) this.nextLf = this.text.indexOf("\n", q);
		return this.nextLf;
	}
	/** The first rule of `ishikawa.jison` that matches at `p`, written as its token. */
	step(c) {
		const { text: input, p } = this;
		const blankEnd = isSpace(c) ? this.spaces(p) : p;
		if (input.charCodeAt(blankEnd) === 37 && input.charCodeAt(blankEnd + 1) === 37) {
			this.emit(T.CommentLine, p, this.dotEnd(blankEnd + 2));
			return;
		}
		const keywordLength = lower(c) === 105 ? keywordAt(input, p, this.n) : 0;
		if (keywordLength > 0) {
			this.emit(T.Ishikawa, p, p + keywordLength);
			return;
		}
		if (blankEnd > p) {
			let lastLf = blankEnd - 1;
			while (lastLf > p && input.charCodeAt(lastLf) !== 10) lastLf--;
			if (lastLf > p) {
				this.emit(T.SpaceLine, p, lastLf + 1);
				return;
			}
			if (c === 10) {
				this.emit(Kind.Newline, p, p + 1);
				return;
			}
			this.emit(T.SpaceList, p, blankEnd);
			return;
		}
		this.emit(T.Text, p, this.lineEnd(p));
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/codes.js
/**
* Every warning code ishikawa raises itself, one definition each (D417, D496). Syntax errors use
* the shared `UNEXPECTED`.
*/
/** Warning: the diagram has no effect (an empty body), so nothing is drawn (D496). */
const ISHIKAWA_EMPTY = "ISHIKAWA_EMPTY";
/**
* Warning: causes indented less than the first cause, read as top-level causes; one per parse,
* each such cause in `related` (D496). With `clampPerCause`, one `info` diagnostic of this code
* at each such cause instead.
*/
const ISHIKAWA_INDENT_CLAMPED = "ISHIKAWA_INDENT_CLAMPED";
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/parser/ast-ids.js
/**
* The ishikawa AST ids (D497), built by the parser and read by the facet's hover: `effect`, and
* `cause:<i>.<j>…` for a cause, its 1-based position in the tree.
*/
/** The effect's AST id. */
const EFFECT_ID = "effect";
const CAUSE = "cause:";
/** The id of the `n`-th (1-based) cause under `parent`, the effect's id or a cause's. */
const causeId = (parent, n) => parent === "effect" ? `${CAUSE}${n}` : `${parent}.${n}`;
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/parser/parser.js
/**
* Ishikawa parser: recursive descent over the {@link lex} tokens (gated against v12's jison
* lexer, #580), producing an {@link IshikawaModel}, the typed AST, symbols, statement spans and
* diagnostics (DESIGN §4.2, spec #519).
*
* The grammar is v12's `ishikawa.jison` (LALR), ported rule for rule; `grammar/ishikawa.ebnf`
* is the normative form:
*
*     start     = [ SPACELINE ( SPACELINE | NL )* ] ISHIKAWA [ NL ] ( statement stop )+
*     stop      = ( NL | EOF | SPACELINE ) ( NL | EOF )*
*     statement = SPACELIST [ TEXT ] | TEXT | SPACELINE
*
* A `stop` takes one blank or comment line (`SPACELINE`) at most, and a blank or comment line is
* a statement where one may start, so they pair up: a line of text after an even number of them
* (an odd number right after the header) is a syntax error, as in v12. The lexer never fails, so
* the only other errors are a line starting with the keyword and a header with nothing after it.
*
* The model is v12's DB (`ishikawaDb.ts`), which never throws: the first line of text is the
* effect (its indent ignored); the first cause's indent is the baseline, each cause's level is
* `max(1, indent − baseline + 1)`, and the open causes are popped while the top one's level is
* at least the new one's. Unlike jison the parser does not stop at the first error: it reports
* it and goes on at the next line (R-PARSE-4), reading a line that only came one blank line too
* early or late as a line, so N errors give N diagnostics.
*
* Symbols (D497): each cause is a `cause` symbol, its own definition with no references.
* Statement spans: `header`, `effect`, and `cause`, each holding the spans of the causes under
* it (for folding). The D496 warnings are made here: `ISHIKAWA_EMPTY` and
* `ISHIKAWA_INDENT_CLAMPED` (with `clampPerCause`, one information diagnostic per clamped
* cause instead).
*
* With `probe` (R-LANG-7, D95, #584) the rules also record what they would accept at that
* offset: the header keyword (after the blank and comment lines before it), what starts a
* statement, the text after an indent, and what ends a statement. The lexer has no start
* conditions, so the probe's mode is `INITIAL` in code.
*/
/** A blank or comment line (jison's `SPACELINE`): before the header, or a statement. */
const BLANK_LINE_KINDS = [T.SpaceLine, T.CommentLine];
const BLANK_LINES = kindSet(...BLANK_LINE_KINDS);
/** What may start a statement: an indent, a line of text, a blank or comment line. */
const STATEMENT_KINDS = [
	T.SpaceList,
	T.Text,
	...BLANK_LINE_KINDS
];
/** What ends a statement: a line break, the end, or a blank or comment line. */
const STOP_KINDS = [
	Kind.Newline,
	T.Eof,
	...BLANK_LINE_KINDS
];
const STOPS = kindSet(...STOP_KINDS);
/** What an error after an indent names: the text or keyword after it, not the blanks. */
const AFTER_INDENT = kindSet(T.Text, T.Ishikawa);
/**
* Kinds a probe's cursor follows rather than extends when the token ends at the offset: an
* indent and a blank line (the cursor is then where a line's text goes).
*/
const PROBE_FOLLOWS = kindSet(T.SpaceList, T.SpaceLine);
const HEADER$1 = KEYWORDS.map((k) => `\`${k}\``);
const LINE = ["a line of text: the effect or a cause"];
const LINE_BREAK = ["a line break"];
const HEADER_HINT = "an Ishikawa diagram starts with `ishikawa` or `ishikawa-beta`";
const KEYWORD_HINT = `a line may not start with the keyword: \`ishikawa\` starts the diagram and comes only once; ${KEYWORD_REWORD}`;
const EMPTY_HEADER_HINT = "end the header line with a line break, then write the effect";
const PAIRS_HINT = "remove a blank or comment line above it, or add one: mermaid@12 reads the blank and comment lines between two lines in pairs (blank lines in a row count as one), and rejects a line here";
const SEPARATOR_HINT = "a comment ends at a line separator (U+2028 or U+2029), and the text after it may not follow on that line; start it on a line of its own";
/** How many clamped causes the render's one `ISHIKAWA_INDENT_CLAMPED` names; `related` has all. */
const CLAMP_NAMED = 10;
/** Author text as a message quotes it: in backticks, at most 24 characters. */
const quote = (text) => text.length > 24 ? `\`${text.slice(0, 24)}…\`` : `\`${text}\``;
/** Parse an ishikawa diagram. Never throws: problems are error diagnostics. */
function parseIshikawa(src, options = {}) {
	return new IshikawaParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method; a rule that fails records a diagnostic and throws
* {@link STOP}, and the statement loop recovers.
*/
var IshikawaParser = class {
	src;
	options;
	pre;
	lexed;
	st = new ParseState();
	c;
	/** Probe mode only (R-LANG-7). */
	probe;
	children = [];
	headerRange;
	effect;
	causes = [];
	/** v12's stack; the effect at the bottom once read. */
	stack = [];
	/** v12's `baseLevel`: the first cause's indent. */
	baseline;
	/** Causes indented less than the baseline (`ISHIKAWA_INDENT_CLAMPED`). */
	clamped = [];
	/** Each cause's depth in the tree (1 for a top-level one), for the depth cap (R-SEC-5). */
	depths = [];
	/** The end of the last line of text read, where the open causes' spans end. */
	lastEnd = 0;
	constructor(src, options) {
		this.src = src;
		this.options = options;
		const { pre, probe } = parsePreamble(src, options, this.st, PROBE_FOLLOWS);
		this.pre = pre;
		this.probe = probe;
		probe?.lexed(probe.offset, probe.offset, "INITIAL");
		this.lexed = lex(src, pre.bodyStart, bodySourceView(src, pre));
		this.c = tokenCursor(this.lexed.tokens, probe);
	}
	parse() {
		this.start();
		this.document();
		const open = this.stack[1];
		if (open?.span) this.st.endStatement(open.span, this.lastEnd);
		this.warnings();
		const { st, pre, src } = this;
		checkDepth(st.diagnostics, this.depths, this.options.maxDepth);
		st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
		const title = pre.frontMatter?.title;
		const model = {
			...this.effect ? { effect: this.effect } : {},
			causes: this.causes,
			...title ? { title } : {},
			warnings: parseWarnings(st)
		};
		return finishDocument(st, model, {
			start: pre.bodyStart,
			end: src.length,
			children: this.children
		}, this.lexed.tokens, this.options, this.probe);
	}
	/** A token's text as v12's parser read it (`Lexed.text`). */
	raw(j = this.c.pos) {
		return this.lexed.text(j);
	}
	/** The source range of token `j` without the blanks at either end. */
	trimmed(j) {
		let { start, end } = tokenRange(this.c.tokens, j);
		const { src } = this;
		while (start < end && /\s/.test(src.charAt(start))) start++;
		while (end > start && /\s/.test(src.charAt(end - 1))) end--;
		return {
			start,
			end
		};
	}
	/** The kind of the token an error message names: the current one, or the one after blanks. */
	namedKind() {
		const { c } = this;
		return c.kind === T.SpaceList && AFTER_INDENT[c.peek()] ? c.peek() : c.kind;
	}
	/**
	* Where an error is and how its message names it: the current token, or the text or keyword
	* after blanks (past any trivia between, as the cursor skips it). The cursor stays.
	*/
	named() {
		const { c } = this;
		const at = c.pos;
		if (c.kind === T.SpaceList && AFTER_INDENT[c.peek()]) c.next();
		const named = {
			range: c.range,
			found: this.found(c.pos)
		};
		c.pos = at;
		return named;
	}
	/** How an error message names token `j`. */
	found(j) {
		const k = this.c.tokens.kind[j] ?? Kind.EOF;
		const r = tokenRange(this.c.tokens, j);
		if (k === Kind.EOF || k === T.Eof || r.start === r.end) return "the end of the text";
		if (k === Kind.Newline) return "a line break";
		if (k === T.CommentLine) return "a comment";
		if (k === T.SpaceLine) return "a blank line";
		const text = this.raw(j).trim();
		return text === "" ? "blanks" : quote(text);
	}
	/** Report what was found where `names` were expected, with a hint. */
	report(names, hint) {
		const { range, found } = this.named();
		this.st.diagnostics.unexpected("UNEXPECTED", range, names, found, void 0, hint);
	}
	/** Report, then stop the statement. */
	fail(names, hint) {
		this.report(names, hint);
		throw STOP;
	}
	/** Skip to the next statement after an error (R-PARSE-4): the next line break, and past it. */
	recover() {
		syncTo(this.c, STOPS);
		this.separator();
	}
	/** `start`: blank and comment lines, then the keyword and an optional line break. */
	start() {
		const { c } = this;
		c.tested(BLANK_LINE_KINDS);
		if (BLANK_LINES[c.kind]) {
			c.next();
			while (BLANK_LINES[c.kind] || c.kind === Kind.Newline) c.next();
		}
		if (!c.at(T.Ishikawa)) {
			this.report(HEADER$1, HEADER_HINT);
			while (c.kind === Kind.Newline || c.kind === T.Eof) c.next();
			return;
		}
		this.headerRange = c.range;
		this.st.statement("header", c.range);
		c.next();
		c.eat(Kind.Newline);
	}
	/** `document`: statements, each followed by a separator, to the end; at least one. */
	document() {
		const { c } = this;
		let first = this.headerRange !== void 0;
		while (first || c.kind !== Kind.EOF) {
			first = false;
			try {
				this.stop(this.statement());
			} catch (error) {
				if (error !== STOP) throw error;
				this.recover();
			}
		}
	}
	/** `statement`: an indent and an optional line of text, a line of text, or a blank line. */
	statement() {
		const { c } = this;
		c.tested(STATEMENT_KINDS);
		const k = c.kind;
		if (k === T.SpaceList) {
			const indent = this.raw(c.next()).length;
			if (!c.at(T.Text)) return "indent";
			this.line(indent);
			return "line";
		}
		if (k === T.Text) {
			this.line(0);
			return "line";
		}
		if (BLANK_LINES[k]) {
			c.next();
			return k === T.CommentLine ? "comment" : "blank";
		}
		if (k === T.Ishikawa) this.fail(LINE, KEYWORD_HINT);
		this.fail(LINE, this.headerRange ? EMPTY_HEADER_HINT : void 0);
	}
	/**
	* `stop` after a statement that read `read`: a line break, the end, or a blank or comment
	* line; then line breaks.
	*/
	stop(read) {
		const { c } = this;
		c.tested(STOP_KINDS);
		if (STOPS[c.kind]) {
			this.separator();
			return;
		}
		if (this.namedKind() === T.Ishikawa) this.fail(LINE, KEYWORD_HINT);
		if (read === "blank" || read === "comment") {
			this.report(LINE_BREAK, read === "comment" ? SEPARATOR_HINT : PAIRS_HINT);
			this.probe?.freeze();
			return;
		}
		this.fail(LINE_BREAK);
	}
	/** The separator at the cursor (one of `stop`'s), then line breaks and the end. */
	separator() {
		const { c } = this;
		if (c.kind === Kind.EOF) return;
		c.next();
		while (c.kind === Kind.Newline || c.kind === T.Eof) c.next();
	}
	/** The line of text at the cursor, indented `indent`: v12's `addNode(indent, text.trim())`. */
	line(indent) {
		const j = this.c.next();
		const text = this.raw(j).trim();
		const range = this.trimmed(j);
		/** Where the causes popped below end: the last line of text before this one. */
		const before = this.lastEnd;
		this.lastEnd = range.end;
		if (!this.effect) {
			this.effect = {
				ast: EFFECT_ID,
				text,
				range
			};
			this.children.push({
				id: EFFECT_ID,
				type: "Effect",
				range,
				text,
				indent
			});
			this.st.statement("effect", range);
			this.stack.push({
				level: 0,
				causes: this.causes,
				ast: EFFECT_ID,
				span: void 0
			});
			return;
		}
		this.baseline ??= indent;
		const level = Math.max(1, indent - this.baseline + 1);
		const { stack, st } = this;
		for (let top = stack[stack.length - 1]; stack.length > 1 && top && top.level >= level;) {
			stack.pop();
			if (top.span) st.endStatement(top.span, before);
			top = stack[stack.length - 1];
		}
		const parent = stack[stack.length - 1];
		const ast = causeId(parent.ast, parent.causes.length + 1);
		const cause = {
			ast,
			text,
			level,
			range,
			causes: []
		};
		parent.causes.push(cause);
		if (indent < this.baseline) this.clamped.push(cause);
		this.children.push({
			id: ast,
			type: "Cause",
			range,
			text,
			indent,
			level
		});
		this.depths.push({
			depth: stack.length,
			range
		});
		checkLimit(st.diagnostics, "maxNodes", this.depths.length, this.options.maxNodes, "causes", range);
		st.symbol(text, "cause", range, "def");
		const span = st.beginStatement("cause", range.start);
		stack.push({
			level,
			causes: cause.causes,
			ast,
			span
		});
	}
	/** The D496 warnings. */
	warnings() {
		const d = this.st.diagnostics;
		const header = this.headerRange;
		if (!this.effect && !d.hasErrors) {
			const at = header ?? {
				start: this.pre.bodyStart,
				end: this.pre.bodyStart
			};
			const keyword = header ? this.src.slice(header.start, header.end) : "ishikawa-beta";
			d.warning(ISHIKAWA_EMPTY, `The diagram has no effect, so nothing is drawn. Write the effect on the line after \`${keyword}\`.`, at);
		}
		const { clamped } = this;
		const first = clamped[0];
		const baseline = this.causes[0];
		if (!first || !baseline) return;
		const shown = (c) => quote(c.text);
		const baselineRelated = {
			message: `First cause (${shown(baseline)}) sets the baseline indentation.`,
			range: baseline.range
		};
		if (this.options.clampPerCause) {
			for (const c of clamped) d.add("info", ISHIKAWA_INDENT_CLAMPED, `Indented less than the first cause (${shown(baseline)}), so read as a top-level cause. Indent it at least as deep as the first cause to nest it.`, c.range, { related: [baselineRelated] });
			return;
		}
		const named = clamped.slice(0, CLAMP_NAMED).map(shown);
		const more = clamped.length - named.length;
		const list = named.join(", ") + (more > 0 ? `, and ${more} more` : "");
		const message = clamped.length === 1 ? `A cause is indented less than the first cause (${shown(baseline)}), so it is read as a top-level cause: ${list}. Indent it at least as deep as the first cause to nest it.` : `${clamped.length} causes are indented less than the first cause (${shown(baseline)}), so they are read as top-level causes: ${list}. Indent them at least as deep as the first cause to nest them.`;
		const related = [...clamped.map((c) => ({
			message: `${shown(c)} is indented less than the first cause, so it is a top-level cause.`,
			range: c.range
		})), baselineRelated];
		d.warning(ISHIKAWA_INDENT_CLAMPED, message, first.range, { related });
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/parser/detect.js
/**
* Ishikawa detection on a raw source, as v12's detector saw the text
* (`/^\s*ishikawa(-beta)?\b/i` after the front matter, with directives and `%%` comments
* removed): `diagramStart` finds where that text starts. Case-insensitive, with a word boundary:
* `ishikawas` is not detected; `ishikawa-betax` is (`ishikawa`, then a boundary before `-`).
*/
/** v12's pattern at the diagram start; no `g` or `y` flag, so it keeps no state between calls. */
const HEADER = /^ishikawa(?:-beta)?\b/i;
/** `ishikawa-beta` and the character `\b` looks at after it. */
const HEADER_SPAN = 14;
function detectIshikawa(src, pre = preprocess(src)) {
	const at = diagramStart(src, pre);
	return HEADER.test(src.slice(at, at + HEADER_SPAN));
}
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out ishikawa diagram. */
function renderIshikawa(model, layout, ctx, w) {
	const scene = {
		w,
		layout,
		paint: paints(ctx.theme)
	};
	openRoot(model, scene, ctx);
	if (layout.head) {
		w.open("g", { class: "ishikawa" });
		if (layout.spine) drawSpine(scene, layout.spine, layout.head);
		drawHead(scene, layout.head);
		for (const pair of layout.pairs) drawPair(scene, pair);
		w.close();
	}
	w.close();
}
/** v12 `ishikawaStyles.ts`'s colours. */
function paints(theme) {
	return {
		line: theme.color("lineColor"),
		fill: theme.color("mainBkg"),
		text: theme.color("textColor")
	};
}
/** The spine, from the last pair's start to the head's back. */
function drawSpine(scene, spine, head) {
	drawLine(scene, spine, "ishikawa-spine", head.ast);
}
/** A spine or bone line as an edge outline (v12's style sheet: no fill). */
function drawLine({ w, paint }, line, cls, id) {
	w.outline("edge", "line", {
		class: cls,
		"data-id": id,
		x1: line.x1,
		y1: line.y1,
		x2: line.x2,
		y2: line.y2,
		fill: "none",
		stroke: paint.line,
		"stroke-width": line.stroke
	});
}
/** `g.ishikawa-head-group`: the head's outline (`M top L bottom Q control top Z`), then its label. */
function drawHead({ w, layout, paint }, head) {
	w.open("g", {
		class: "ishikawa-head-group",
		"data-ast": head.ast
	});
	const { top, bottom, control } = head;
	w.outline("node", "path", {
		class: "ishikawa-head",
		d: w.path().moveTo(top.x, top.y).lineTo(bottom.x, bottom.y).quadTo(control.x, control.y, top.x, top.y).close().done(),
		fill: paint.fill,
		stroke: paint.line,
		"stroke-width": head.stroke
	});
	label(w, head.label, {
		class: "ishikawa-head-label",
		"data-id": head.ast,
		fill: paint.text,
		"font-size": layout.fonts.head.size,
		"font-weight": String(layout.fonts.head.weight)
	});
	w.close();
}
/** `g.ishikawa-pair`: the upper cause, then the lower one. */
function drawPair(scene, pair) {
	scene.w.open("g", { class: "ishikawa-pair" });
	for (const cause of pair.causes) drawCause(scene, cause);
	scene.w.close();
}
/** A cause's bone and arrowhead, its boxed label, then each sub-cause (v12 `drawBranch`). */
function drawCause(scene, cause) {
	const { w, layout, paint } = scene;
	drawBone(scene, cause.bone, "ishikawa-branch", cause.ast);
	w.open("g", {
		class: "ishikawa-label-group",
		"data-ast": cause.ast
	});
	w.outline("node", "rect", {
		class: "ishikawa-label-box",
		x: cause.box.x,
		y: cause.box.y,
		width: cause.box.width,
		height: cause.box.height,
		fill: paint.fill,
		stroke: paint.line,
		"stroke-width": cause.boxStroke
	});
	label(w, cause.label, {
		class: "ishikawa-label cause",
		"data-id": cause.ast,
		fill: paint.text,
		"font-size": layout.fonts.label.size
	});
	w.close();
	for (const sub of cause.subCauses) drawSubCause(scene, sub);
}
/** `g.ishikawa-sub-group`: a sub-cause's bone, arrowhead and end-anchored label. */
function drawSubCause(scene, sub) {
	const { w, layout, paint } = scene;
	w.open("g", {
		class: "ishikawa-sub-group",
		"data-ast": sub.ast
	});
	drawBone(scene, sub.bone, "ishikawa-sub-branch", sub.ast);
	label(w, sub.label, {
		class: `ishikawa-label ${sub.kind}`,
		"data-id": sub.ast,
		fill: paint.text,
		"font-size": layout.fonts.label.size
	}, endAligned(sub.label.text));
	w.close();
}
/** A bone as an edge outline, then its arrowhead: a filled triangle, never an outline (D302). */
function drawBone(scene, bone, cls, ast) {
	const { w, paint } = scene;
	drawLine(scene, bone, cls, ast);
	const { tip, left, right } = bone.arrow;
	if (tip.x === left.x && tip.y === left.y) return;
	w.leaf("path", {
		class: "ishikawa-arrow",
		"data-id": ast,
		d: w.path().moveTo(tip.x, tip.y).lineTo(left.x, left.y).lineTo(right.x, right.y).close().done(),
		fill: paint.line
	});
}
/**
* A sub-cause's lines right-aligned in their box, as v12's end-anchored `tspan`s: each line moved
* right by what it lacks of the widest.
*/
function endAligned(text) {
	return {
		...text,
		left: true,
		indents: text.widths.map((width, i) => (text.indents[i] ?? 0) + text.width - width)
	};
}
/** A placed label, centred in its box, its lines laid out as `box` (default: its own). */
function label(w, p, attrs, box = p.text) {
	w.label(box, p.x + p.width / 2, p.y + p.height / 2, attrs);
}
/** The `<svg>` root with its title (R-A11Y-1, D133, D492). */
function openRoot(model, { w, layout }, ctx) {
	const { theme, config } = ctx;
	const maxWidth = ishikawaUseMaxWidth(config.ishikawa);
	const title = plainTitle(model.title) ?? (layout.head && plainLabel(layout.head.label.text.lines));
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "ishikawa",
		viewBox: layout.bounds,
		maxWidth,
		title,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-ishikawa@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-ishikawa/dist/plugin.js
/**
* The ishikawa plugin (DESIGN §12.1, spec #519): `layoutKind: 'custom'` with its own
* `IshikawaLayout` (D491). `parse` takes the whole source; `layout` measures every label and
* places the fishbone; `render` writes the whole `<svg>` document. Text output is the separate
* `./ascii` entry (#586, D498), which draws the model as an outline. No theme table: it reads
* only shared variables. The registry loads it from the package's `mermaid` manifest (#585);
* `configDefaults` are the generated `ishikawa` section defaults, the one source of every
* ishikawa default (`src/config.ts` falls back to them too).
*/
const ishikawa = {
	id: "ishikawa",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: ishikawaConfigDefaults,
	detector: (text) => detectIshikawa(text),
	parse: (text, ctx) => {
		const { maxNodes, maxDepth } = ctx.limits ?? resolveLimits(ctx.config);
		return parseIshikawa(text, {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxDepth
		});
	},
	labels: ishikawaLabels,
	layout: (model, ctx) => layoutIshikawa(model, ctx),
	render: (model, layout, ctx, w) => renderIshikawa(model, layout, ctx, w)
};
export { ishikawa };
