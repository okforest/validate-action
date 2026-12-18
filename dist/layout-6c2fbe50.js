import { r as layered } from "./layered-31339e28.js";
import { r as LimitError } from "./limits-ae4e8715.js";
import { r as withConfigPins } from "./pin-f6f7004f.js";
import { t as withPlacementKeys } from "./placement-key-dc66b864.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { i as curveRouting, n as curveKind, r as curveResolver } from "./route-d0ce65aa.js";
import { r as textStyle } from "./graph-22b6df3f.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { l as Style } from "./table-5029bc73.js";
import { t as tagsOnly } from "./tags-only-d8b2ef21.js";
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/limits.js
/**
* The style-copy cap's error (D433, R-SEC-5), shaped as gantt's step limit (D542): the parse stops
* copying styles at `MAX_STYLE_COPIES` and records the overflow in the model; the layout calls
* {@link checkStyleCopies} first, so the render ends in the pipeline's `LIMIT` error with the
* limit, its value and the count found. The cap is fixed (the reference implementation's limit),
* not the integrator's `maxLayoutWork`, whose name it reports.
*/
/** Throw the cap's `LimitError` when the parse passed it; else nothing. */
function checkStyleCopies(model) {
	const over = model.styleCopies;
	if (!over) return;
	throw new LimitError("maxLayoutWork", over.max, over.found, `The requirement diagram's \`style\`, \`class\` and \`classDef\` statements copy more than ${over.max} styles and classes onto its boxes (${over.found} when it stopped): each name in a \`class\` or \`style\` list copies every style of every class named. Shorten the repeated name lists, or the \`classDef\` style lists they apply.`);
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/layout/curve.js
/** The curve a relation is drawn with when neither `requirement.curve` nor `curve` sets one. */
const REQUIREMENT_CURVE = "rounded";
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/layout/metrics.js
/**
* The requirement diagram's px metrics table (spec #520, pitfall 13): every length the layout
* and the renderer use. No other file in `layout/` holds a length literal
* (`packages/conformance/src/requirement-layout-literals.spec.ts`).
*
* The values are v12's: the box from `requirementBox.ts` (padding 20, gap 20, body at
* `x + padding / 2`), the stroke from `handDrawnShapeStyles.ts` (`userNodeOverrides` 1.3), the
* dash from `requirementDb.ts` (`stroke-dasharray: 10,7`), the classic markers from
* `markers.js:869-934` (a 20 × 20 open chevron, refX 20; a circle cx 10 r 9 with a plus,
* refX 0), and the spacing, title margin and viewBox padding from `requirementRenderer.ts`
* (`state.nodeSpacing ?? 50`, `state.rankSpacing ?? 50`, `state.titleTopMargin ?? 25`,
* `setupViewPortForSVG(svg, 8, …)`).
*/
const REQUIREMENT_METRICS = Object.freeze({
	/**
	* Added to the widest line for the box's width, half on each side, and to the text's height
	* for its height (v12 `bbox + padding`).
	*/
	padding: 20,
	/** Between the name and the first body line; the divider sits in it. */
	gap: 20,
	/** Body lines start this far in from the box's left side (v12 `x + padding / 2`). */
	bodyInset: 10,
	/** The divider's stroke width (v12 `.divider { stroke-width: 1 }`). */
	divider: 1,
	/**
	* How far the divider's right end is lifted under the gradient, so its box has a height and
	* an objectBoundingBox gradient paints it (D185; v12 neo drew a 0.001-tall polygon, the
	* writer rounds to 0.01, as class's).
	*/
	dividerLift: .01,
	/** The box outline's stroke width. */
	stroke: 1.3,
	/** The dash of every relation but `contains`. */
	dash: Object.freeze([10, 7]),
	/** The classic open chevron at the target: tip on the outline, `length` back, `width` across. */
	chevron: Object.freeze({
		length: 20,
		width: 20
	}),
	/** The classic `contains` circle at the source: its centre `cx` out from the outline. */
	circle: Object.freeze({
		cx: 10,
		r: 9
	}),
	/** The classic marker strokes' width (butt caps, as v12's paths). */
	markerStroke: 1,
	/**
	* The most a theme's marker stroke (`relationStrokeWidth`) and chevron scale
	* (`relationArrowScale`) are taken at, so the room they give stays bounded.
	*/
	maxMarkerStroke: 8,
	maxArrowScale: 2,
	/** Between boxes in a rank, and between ranks (requirement has no spacing keys). */
	spacing: Object.freeze({
		node: 50,
		rank: 50
	}),
	/** Above the front-matter title (`state.titleTopMargin ?? 25`). */
	titleMargin: 25,
	/** Around the drawing (`setupViewPortForSVG(svg, 8, …)`). */
	viewBoxPadding: 8,
	/** A font size a style sets is taken below this, in px (ER's cap). */
	maxFontSize: 1e3
});
const M = REQUIREMENT_METRICS;
/**
* The requirement diagram's cell lengths for text output (#588, D438), beside the cell profile's
* own (`cellProfile`): what the text form draws that the profile has no length for.
*/
const REQUIREMENT_CELL_METRICS = Object.freeze({
	/** A body line's value is cut to this many cells, the last an ellipsis (D438). */
	value: 40,
	/**
	* Cells the `contains` mark takes across a vertical line (`(+)` in the `ascii` charset), so
	* ends along one side stay that far apart plus a free cell.
	*/
	containsWidth: 3,
	/**
	* The least rank gap: the `contains` mark along a horizontal line (3), a line cell, the
	* arrowhead and a line cell between them and the label (as ER's six).
	*/
	rank: 6
});
Object.freeze({
	stroke: M.markerStroke,
	arrowScale: 1
});
const within = (v, max, fallback) => Number.isFinite(v) && v >= 0 ? Math.min(v, max) : fallback;
/**
* The marker geometry a theme gives (`relationStrokeWidth`, `relationArrowScale`), each
* taken at no more than its cap; a chevron scale of 0 draws v12's.
*/
function markerGeometry(theme) {
	const scale = theme.number("relationArrowScale");
	return {
		stroke: within(theme.number("relationStrokeWidth"), M.maxMarkerStroke, M.markerStroke),
		arrowScale: scale > 0 ? within(scale, M.maxArrowScale, 1) : 1
	};
}
/**
* The drawn extent of a marker, stroke included. The chevron is two butt-capped strokes from
* the tip on the outline to `(length, ±width/2)`, all scaled by `arrowScale` (its stroke too),
* each `leg` long: each cap sticks out half the stroke square to its leg, so the chevron reaches
* `stroke/2 · (width/2) / leg` past its back and is `stroke · length / leg` wider across
* (20.22 × 20.89 at v12 classic's 1px; its tip pokes the same 0.22 into the box). The `contains`
* circle reaches its centre plus its radius and half the stroke; its plus lies inside it, and it
* is never scaled (v12 neo drew it at r 9).
*/
function markerExtent(marker, g) {
	if (marker === "contains") {
		const r = M.circle.r + g.stroke / 2;
		return {
			length: M.circle.cx + r,
			width: 2 * r
		};
	}
	const k = g.arrowScale;
	const length = M.chevron.length * k;
	const width = M.chevron.width * k;
	const stroke = g.stroke * k;
	const leg = Math.hypot(length, width / 2);
	return {
		length: length + stroke / 2 * (width / 2) / leg,
		width: width + stroke * length / leg
	};
}
/**
* The room a marker takes out from its box along the line, and across it: the larger drawn
* extent of the two markers under the render's geometry, rounded up (spec #520: "marker room
* comes from the family tokens"). Classic themes give 21 × 21, redux and neo 20 × 20 (the r 9
* circle with its 2px stroke); a wider `strokeWidth` widens the room with the strokes, up to
* the cap.
*/
function markerRoom(g) {
	const a = markerExtent("arrow", g);
	const c = markerExtent("contains", g);
	const up = (v) => Math.ceil(Math.round(v * 1e9) / 1e9);
	return {
		length: up(Math.max(a.length, c.length)),
		width: up(Math.max(a.width, c.width))
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/layout/prepare.js
/** A curve name's kind, for the text output's check that the curve it drops is not square (pitfall 22). */
const requirementCurve = curveKind;
/** `<<text>>`, as v12 wrote it (entities, decoded by the label layout). */
const angled = (text) => `&lt;&lt;${text}&gt;&gt;`;
/**
* v12's head and body lines, in order: an empty field draws nothing. A markdown string
* (`RequirementBox.markdown`) is given without its backticks, marked.
*/
function linesOf(of) {
	const [kind, fields] = of.is === "requirement" ? [of.box.kind, [
		[
			"id",
			"ID",
			of.box.requirementId,
			"requirementId"
		],
		[
			"text",
			"Text",
			of.box.text,
			"text"
		],
		[
			"risk",
			"Risk",
			of.box.risk
		],
		[
			"verification",
			"Verification",
			of.box.verifyMethod
		]
	]] : ["Element", [[
		"type",
		"Type",
		of.box.type,
		"type"
	], [
		"docRef",
		"Doc Ref",
		of.box.docRef,
		"docRef"
	]]];
	const marked = of.box.markdown ?? [];
	const written = (text, field) => field !== void 0 && marked.includes(field) ? [text.slice(1, -1), true] : [text, false];
	const body = fields.filter(([, , v]) => v !== "").map(([part, key, v, field]) => {
		const [text, markdown] = written(v, field);
		return [
			part,
			`${key}: ${text}`,
			markdown
		];
	});
	return {
		kind: angled(kind),
		name: written(of.box.name, "name"),
		body
	};
}
/**
* v12's `requirementBox`: `<<Kind>>` and the bold name centred, then, after `gap` and the
* divider, the body lines `bodyInset` in; as wide as the widest line plus `padding`, as tall as
* the lines (and the gap, with a body) plus `padding`. v12 put the text `padding` less half the
* first line's height below the top (8 px at 24 px lines, the rest below) and the divider the
* two head lines and `gap` down from the top; both are kept, the text never above the top. Each
* line has its own line box (v12 centred each on its offset, so a taller line overlapped the
* one above).
*/
function boxView(of, { font, measure, styleOf }) {
	const { box } = of;
	const style = styleOf(box.styles);
	const [f, bits] = textStyle(style, font);
	const content = linesOf(of);
	const head = [["kind", measure(content.kind, f, bits)], ["name", measure(content.name[0], f, bits | Style.Bold, content.name[1])]];
	const body = content.body.map(([part, text, markdown]) => [part, measure(text, f, bits, markdown)]);
	let widest = 0;
	for (const [, l] of [...head, ...body]) widest = Math.max(widest, l.width);
	const width = widest + REQUIREMENT_METRICS.padding;
	const top = Math.max(0, REQUIREMENT_METRICS.padding - head[0][1].height / 2);
	const lines = [];
	let y = top;
	for (const [part, label] of head) {
		lines.push({
			part,
			label,
			x: (width - label.width) / 2,
			y,
			align: "center"
		});
		y += label.height;
	}
	const nameBottom = y;
	if (body.length > 0) y += REQUIREMENT_METRICS.gap;
	for (const [part, label] of body) {
		lines.push({
			part,
			label,
			x: REQUIREMENT_METRICS.bodyInset,
			y,
			align: "start"
		});
		y += label.height;
	}
	return {
		...of,
		id: box.ast,
		style,
		classes: box.classes,
		slot: box.slot,
		width,
		height: y - top + REQUIREMENT_METRICS.padding,
		lines,
		...body.length > 0 ? { divider: nameBottom + REQUIREMENT_METRICS.gap - top } : {}
	};
}
/**
* The text form of a box (#588, D438): ER's box with a divider. The kind and the name centred,
* the divider row, then the body lines `nodePad.x` in from the side, each value cut to
* `C.value` cells; `nodePad.y` blank rows above and below each band. `x` and `y` count cells
* from the box's top left, its border included.
*/
function cellBoxView(of, { font, measure, styleOf }, units) {
	const { box } = of;
	const pad = units.builder.nodePad;
	const style = styleOf(box.styles);
	const content = linesOf(of);
	const head = [["kind", measure(content.kind, font, 0)], ["name", measure(content.name[0], font, 0, content.name[1])]];
	const body = content.body.map(([part, text, markdown]) => {
		const label = measure(text, font, 0, markdown);
		const key = text.indexOf(": ") + 2;
		return [
			part,
			label,
			label.lines.map((_, i) => (i === 0 ? key : 0) + REQUIREMENT_CELL_METRICS.value)
		];
	});
	let widest = 0;
	for (const [, l] of head) widest = Math.max(widest, l.width);
	for (const [, l, cuts] of body) cuts.forEach((c, i) => widest = Math.max(widest, Math.min(l.widths[i] ?? 0, c)));
	const border = 1;
	const width = widest + 2 * (pad.x + border);
	const lines = [];
	let y = border + pad.y;
	for (const [part, label] of head) {
		const x = border + pad.x + Math.floor((widest - label.width) / 2);
		lines.push({
			part,
			label,
			x,
			y,
			align: "center"
		});
		y += label.lines.length;
	}
	y += pad.y;
	const divider = y;
	if (body.length > 0) y += border + pad.y;
	for (const [part, label, cuts] of body) {
		lines.push({
			part,
			label,
			x: border + pad.x,
			y,
			align: "start",
			cuts
		});
		y += label.lines.length;
	}
	if (body.length > 0) y += pad.y;
	return {
		...of,
		id: box.ast,
		style,
		classes: box.classes,
		slot: box.slot,
		width,
		height: y + border,
		lines,
		...body.length > 0 ? { divider } : {}
	};
}
/** The engine metrics: self-loops and edge ends along a side sized for the markers. */
function requirementMetrics(room) {
	const m = pxProfile.engine;
	return {
		...m,
		loop: Math.max(m.loop, room.length + m.loopGap),
		portPitch: Math.max(m.portPitch, room.width + m.minPitch)
	};
}
/**
* The graph's boxes and relation lines, each label grown by the profile's `labelPatch`; with
* `room`, each line keeps it for its marker at the marked end.
*/
function nodesAndEdges(boxes, relations, patch, room) {
	const marker = (e) => {
		if (room === void 0) return {};
		return e.markerAt === "source" ? { startMarker: { ...room } } : { endMarker: { ...room } };
	};
	return {
		nodes: boxes.map((v) => ({
			id: v.id,
			width: v.width,
			height: v.height,
			shape: "requirementBox"
		})),
		edges: relations.map((e) => ({
			id: e.id,
			source: e.source,
			target: e.target,
			minLen: 1,
			label: {
				width: e.label.width + patch.x,
				height: e.label.height + patch.y
			},
			...marker(e),
			...e.markerAt === "source" ? { heads: {
				source: true,
				target: false
			} } : {}
		}))
	};
}
/** The graph in px: v12's spacing and padding, the curve's routing, room for the markers. */
function pxGraph(model, boxes, relations, curve, room) {
	const b = pxProfile.builder;
	return {
		direction: model.direction,
		...nodesAndEdges(boxes, relations, b.labelPatch, room),
		groups: [],
		spacing: {
			node: REQUIREMENT_METRICS.spacing.node,
			rank: REQUIREMENT_METRICS.spacing.rank,
			edge: b.spacing.edge
		},
		diagramPadding: REQUIREMENT_METRICS.viewBoxPadding,
		routing: curveRouting(curve),
		headRoom: room.length,
		metrics: requirementMetrics(room)
	};
}
/**
* The graph in cells (#588): the cell profile's spacing, with a rank gap that holds both ends'
* marks and a line cell beside the label (`C.rank`); with the ranks running down, ends along a
* side far enough apart for the `contains` mark across a line, and self-loops reaching out far
* enough for it along theirs; stepped routes on the grid. The marks take no head room of
* their own: the rank gap holds them, as ER's ends.
*/
function cellGraph(model, boxes, relations, units) {
	const b = units.builder;
	const m = units.engine;
	const across = model.direction === "LR" || model.direction === "RL";
	return {
		direction: model.direction,
		...nodesAndEdges(boxes, relations, b.labelPatch),
		groups: [],
		spacing: {
			node: b.spacing.node,
			rank: Math.max(b.spacing.rank, REQUIREMENT_CELL_METRICS.rank),
			edge: b.spacing.edge
		},
		diagramPadding: b.diagramPadding,
		routing: "stepped",
		headRoom: b.headRoom,
		metrics: {
			...m,
			loop: Math.max(m.loop, REQUIREMENT_CELL_METRICS.containsWidth + m.loopGap),
			...across ? {} : { portPitch: Math.max(m.portPitch, REQUIREMENT_CELL_METRICS.containsWidth + m.minPitch) }
		},
		grid: units.grid
	};
}
/** Measures the model and builds the graph the layout engine gets. */
function prepareRequirement(model, ctx) {
	const { measurer, theme } = ctx;
	const font = {
		family: theme.value("fontFamily"),
		size: theme.number("fontSize"),
		weight: 400
	};
	const measure = (text, f, bits, written, role = "node") => {
		const source = written === void 0 ? {
			text,
			markup: "plain"
		} : readLabel(text, { markdown: written }, ctx);
		return layoutLabel(source.text, f, 1e400, measurer, {
			...source,
			style: bits,
			inline: ctx.inline,
			role
		});
	};
	const styles = /* @__PURE__ */ new Map();
	const styleOf = (decls) => {
		const key = decls.join(";");
		let style = styles.get(key);
		if (!style) styles.set(key, style = checkStyle(decls, (w) => ctx.warn(w)));
		return style;
	};
	const env = {
		font,
		measure,
		styleOf
	};
	const cells = ctx.units?.grid === void 0 ? void 0 : ctx.units;
	const view = (of) => cells ? cellBoxView(of, env, cells) : boxView(of, env);
	const boxes = [...model.requirements.map((box) => view({
		is: "requirement",
		box
	})), ...model.elements.map((box) => view({
		is: "element",
		box
	}))];
	const relations = [];
	model.relations.forEach((r, n) => {
		if (r.from === void 0 || r.to === void 0) return;
		const contains = r.kind === "contains";
		relations.push({
			id: r.ast,
			dataId: `${r.src}-${r.dst}-${n}`,
			relation: r,
			source: r.from,
			target: r.to,
			label: measure(angled(r.kind), font, 0, void 0, "edge"),
			marker: contains ? "contains" : "arrow",
			markerAt: contains ? "source" : "target",
			dashed: !contains
		});
	});
	const curve = curveResolver(ctx.config.curve, REQUIREMENT_CURVE, (w) => ctx.warn(w))(ctx.config.requirement?.curve);
	let graph;
	let markers;
	if (cells) graph = cellGraph(model, boxes, relations, cells);
	else {
		markers = markerGeometry(theme);
		graph = pxGraph(model, boxes, relations, curve, markerRoom(markers));
	}
	const title = model.title?.trim();
	const inline = cells ? void 0 : tagsOnly(ctx.inline);
	return {
		graph: withPlacementKeys(withConfigPins(graph, ctx.config, (w) => ctx.warn(w), (id) => [`requirement:${id}`, `element:${id}`]), ctx.config, (id) => id.slice(id.indexOf(":") + 1)),
		boxes,
		relations,
		curve,
		...markers ? { markers } : {},
		...title ? { title: layoutLabel(title, font, 1e400, measurer, { inline }) } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-requirement@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-requirement/dist/layout/layout.js
/**
* Measures the model and lays it out with `ctx.layout` (default `layered`). A model past the
* style-copy cap ends here, before any measuring, in the cap's `LimitError` (D433), as gantt's
* step limit does.
*/
function layoutRequirement(model, ctx) {
	checkStyleCopies(model);
	const prepared = prepareRequirement(model, ctx);
	return {
		...(ctx.layout ?? layered)(prepared.graph),
		requirement: prepared
	};
}
export { requirementCurve as a, prepareRequirement as i, angled as n, REQUIREMENT_METRICS as o, linesOf as r, layoutRequirement as t };
