import { r as layered } from "./layered-31339e28.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { i as copyPlacement, r as withConfigPins, t as layoutNode } from "./pin-f6f7004f.js";
import { n as fromPx, r as pxProfile } from "./units-eeef7aa2.js";
import { i as sideways, n as groupPadding, r as labelledEdge, t as graphSpacing } from "./graph-f78233c7.js";
import { u as styleCache } from "./document-186fb429.js";
import { i as curveRouting, r as curveResolver } from "./route-d0ce65aa.js";
import { r as textStyle } from "./graph-22b6df3f.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { r as flowTables } from "./flow-tables-f11307db.js";
import { r as configLengths$1 } from "./readers-92d20c5a.js";
import { c as hexagon, d as linedDocument, g as rounded, i as diamond, n as collapsedGroup, s as framedRect, u as leanRight } from "./basic-8d984aad.js";
import { _ as flat, n as WAVE, z as themePads } from "./kit-c3af29a6.js";
import { n as titleGroup, t as groupTitlePositions } from "./group-title-position-93e64bdd.js";
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/layout/ends.js
/** Where the ray `o + k d` (k ≥ 0) first meets the closed polygon `poly`, if it does. */
function firstHit(o, d, poly) {
	let best = 1e400;
	for (let i = 0; i < poly.length; i++) {
		const a = poly[i];
		const b = poly[(i + 1) % poly.length];
		const ex = b.x - a.x;
		const ey = b.y - a.y;
		const den = d.x * ey - d.y * ex;
		if (den === 0) continue;
		const ax = a.x - o.x;
		const ay = a.y - o.y;
		const k = (ax * ey - ay * ex) / den;
		const s = (ax * d.y - ay * d.x) / den;
		if (k >= 0 && s >= 0 && s <= 1 && k < best) best = k;
	}
	return best === 1e400 ? void 0 : {
		x: o.x + best * d.x,
		y: o.y + best * d.y
	};
}
/** The point of segment `ab` nearest to `p`. */
function nearestOnSegment(p, a, b) {
	const ex = b.x - a.x;
	const ey = b.y - a.y;
	const len = ex * ex + ey * ey;
	const t = len === 0 ? 0 : Math.max(0, Math.min(1, ((p.x - a.x) * ex + (p.y - a.y) * ey) / len));
	return {
		x: a.x + t * ex,
		y: a.y + t * ey
	};
}
/** The point of the closed polygon `poly`'s boundary nearest to `p`. */
function nearestOnOutline(p, poly) {
	let best = p;
	let dist = 1e400;
	for (let i = 0; i < poly.length; i++) {
		const q = nearestOnSegment(p, poly[i], poly[(i + 1) % poly.length]);
		const d = Math.hypot(q.x - p.x, q.y - p.y);
		if (d < dist) {
			dist = d;
			best = q;
		}
	}
	return best;
}
/** A `w` × `h` rectangle's outline in its own frame: a flow's frame. */
const frameOutline = (w, h) => [
	{
		x: -w / 2,
		y: -h / 2
	},
	{
		x: w / 2,
		y: -h / 2
	},
	{
		x: w / 2,
		y: h / 2
	},
	{
		x: -w / 2,
		y: h / 2
	}
];
/**
* `p` (a route end on `end.box`, `next` the route's next point other than `p`, if any) moved
* onto `end.outline` (in the shape's own frame, centred on the box): from a side (within
* `onSide`) straight in; from inside the box along the route to where it leaves the outline.
* Any other point is left where it is.
*/
function endOnOutline(p, next, { box, outline }, onSide) {
	const local = {
		x: p.x - box.x,
		y: p.y - box.y
	};
	const hw = box.width / 2;
	const hh = box.height / 2;
	let at;
	if (Math.abs(Math.abs(local.y) - hh) < onSide && Math.abs(local.x) <= hw + onSide) {
		const dy = local.y < 0 ? 1 : -1;
		at = firstHit({
			x: local.x,
			y: -dy * (hh + onSide)
		}, {
			x: 0,
			y: dy
		}, outline);
	} else if (Math.abs(Math.abs(local.x) - hw) < onSide && Math.abs(local.y) <= hh + onSide) {
		const dx = local.x < 0 ? 1 : -1;
		at = firstHit({
			x: -dx * (hw + onSide),
			y: local.y
		}, {
			x: dx,
			y: 0
		}, outline);
	} else if (Math.abs(local.x) < hw && Math.abs(local.y) < hh) {
		const d = next ? {
			x: next.x - p.x,
			y: next.y - p.y
		} : {
			x: 0,
			y: 0
		};
		const len = Math.hypot(d.x, d.y);
		if (len > 0) at = firstHit(local, {
			x: d.x / len,
			y: d.y / len
		}, outline);
	} else return p;
	at ??= nearestOnOutline(local, outline);
	return {
		...p,
		x: at.x + box.x,
		y: at.y + box.y
	};
}
/** Whether box `inner` lies within box `outer`. */
function within(inner, outer) {
	return Math.abs(inner.x - outer.x) + inner.width / 2 <= outer.width / 2 && Math.abs(inner.y - outer.y) + inner.height / 2 <= outer.height / 2;
}
/**
* The route of an edge between `member` and the frame `frame` that holds it (an engine routes it
* from centre to centre, inside the frame): straight out of the member through the side nearest
* the frame's border, to that border. From the member to the frame; the caller turns it for an
* edge the other way.
*/
function memberToFrame(member, frame, onSide) {
	const m = member.box;
	const gaps = [
		[m.y - m.height / 2 - (frame.y - frame.height / 2), {
			x: 0,
			y: -1
		}],
		[frame.x + frame.width / 2 - (m.x + m.width / 2), {
			x: 1,
			y: 0
		}],
		[frame.y + frame.height / 2 - (m.y + m.height / 2), {
			x: 0,
			y: 1
		}],
		[m.x - m.width / 2 - (frame.x - frame.width / 2), {
			x: -1,
			y: 0
		}]
	];
	let [gap, d] = gaps[0];
	for (const [g, dir] of gaps) if (g < gap) [gap, d] = [g, dir];
	const axis = d.x === 0 ? "v" : "h";
	const start = endOnOutline({
		x: m.x + d.x * m.width / 2,
		y: m.y + d.y * m.height / 2,
		axis
	}, void 0, member, onSide);
	const end = {
		x: d.x === 0 ? start.x : frame.x + d.x * frame.width / 2,
		y: d.y === 0 ? start.y : frame.y + d.y * frame.height / 2,
		axis
	};
	return [{
		...start,
		axis
	}, end];
}
const T = {
	AccTitle: 16,
	AccTitleValue: 17,
	AccDescr: 18,
	AccDescrValue: 19,
	AccDescrMultilineValue: 20,
	ShapeData: 21,
	CallbackName: 22,
	CallbackArgs: 23,
	MdStr: 24,
	Str: 25,
	Style: 26,
	Default: 27,
	LinkStyle: 28,
	Interpolate: 29,
	ClassDef: 30,
	Class: 31,
	Href: 32,
	Click: 33,
	/** The `agentflow` header keyword, or its alias `agentflow-beta` (jison `GRAPH`). */
	Graph: 34,
	Flow: 35,
	Connector: 36,
	Global: 37,
	End: 38,
	LinkTarget: 39,
	NoDir: 40,
	Dir: 41,
	DirectionTB: 42,
	DirectionBT: 43,
	DirectionRL: 44,
	DirectionLR: 45,
	DirectionTD: 46,
	LinkId: 47,
	Num: 48,
	Brkt: 49,
	StyleSeparator: 50,
	Colon: 51,
	Amp: 52,
	Semi: 53,
	Comma: 54,
	Mult: 55,
	Link: 56,
	StartLink: 57,
	EdgeText: 58,
	EllipseEnd: 59,
	Text: 60,
	EllipseStart: 61,
	StadiumEnd: 62,
	StadiumStart: 63,
	SubroutineEnd: 64,
	SubroutineStart: 65,
	VertexWithPropsStart: 66,
	TagEnd: 67,
	CylinderEnd: 68,
	CylinderStart: 69,
	DoubleCircleEnd: 70,
	DoubleCircleStart: 71,
	TrapEnd: 72,
	InvTrapEnd: 73,
	TrapStart: 74,
	InvTrapStart: 75,
	TagStart: 76,
	Up: 77,
	Sep: 78,
	Down: 79,
	/**
	* A `%%` comment outside labels (jison `COMMENT`, `[ \t]*"%%"(?!\{)[^\n]*`), blanks before
	* it included. v12 kept comments in the text it lexed and its grammar reads them, so this
	* is a significant token, not `Kind.Comment` trivia. A `%%` comment inside a label, which
	* jison skips, is `Kind.Comment`.
	*/
	Comment: 80,
	NodeString: 81,
	Minus: 82,
	UnicodeText: 83,
	Pipe: 84,
	PE: 85,
	PS: 86,
	SQE: 87,
	SQS: 88,
	DiamondStop: 89,
	DiamondStart: 90,
	/** One blank (jison `SPACE` is `\s`, one character a token); line breaks use `Kind.Newline`. */
	Space: 91,
	/** jison's `EOF` token: the end of the text, reached in the initial state. A separator. */
	Eof: 92,
	/** The `}` closing shape data (jison drops it). */
	ShapeDataEnd: 93,
	/**
	* The `click` keyword of a click statement (jison returns no token for it: its `CLICK` is
	* the node id after it). The parser skips it as trivia.
	*/
	ClickKeyword: 94
};
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/tables.js
const LAYOUT_DIRS = {
	TB: "TB",
	TD: "TB",
	BT: "BT",
	LR: "LR",
	RL: "RL"
};
/**
* The direction a model direction (the diagram's or a flow's, as v12 kept it) is drawn in: `TD`
* is `TB`; v12's `BR` is none (the diagram draws `TB`, a flow its parent's). The one reading.
*/
const layoutDir = (dir) => dir !== void 0 && Object.hasOwn(LAYOUT_DIRS, dir) ? LAYOUT_DIRS[dir] : void 0;
/**
* The family's tables for agentflow: a `%%` comment is a statement end (jison's `separator`),
* and recovery resumes at one.
*/
const TABLES = /* @__PURE__ */ flowTables(T, {
	keywords: [
		T.Flow,
		T.Global,
		T.Connector
	],
	separators: [T.Comment],
	names: {
		separator: "a line break, `;` or a comment",
		header: "`agentflow` (or its alias `agentflow-beta`)",
		statement: "a statement such as `flow`, `connector`, `style` or `classDef`",
		data: "metadata"
	},
	hints: { [T.Connector]: "write it as `connector <id>`, `connector <id>[title]` or `connector <id>@{ … }`, on its own line" },
	linkHint: "agentflow links are written `-->`, `--x` or `-.-`"
});
TABLES.READ_PAST;
const { LINE_END } = TABLES;
const AFTER_FLOW_ID = [
	T.SQS,
	T.ShapeData,
	...LINE_END
];
const AFTER_TITLE = [T.ShapeData, ...LINE_END];
const CONNECTOR_SPACE = [T.Space];
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/layout/config-length.js
/**
* Config lengths, read by the shared reader (`@mermaid-js/shared/config/readers`, #821): a
* number, or a whole numeric string as its number (`"20"`, `" 2.5 "`, as v12 took them), from 0
* up to 10000. Unset reads as the default. Anything else that is set (`"20px"`, `-5`, `true`)
* reads as the default too, with one `AGENTFLOW_CONFIG_INVALID` warning per key, however often
* it is read. Agentflow adds a default for every key and the default alone (`fallback`).
*/
/** A config length the layout can't honour (pitfall 22): it draws with the default instead. */
const AGENTFLOW_CONFIG_INVALID = "AGENTFLOW_CONFIG_INVALID";
/**
* Reads lengths from one config object (`path` names it in warnings, e.g. `agentflow`), with
* `defaults` for the keys it may read (a section's generated defaults, whose other keys are not
* lengths, or a table of lengths). A key not in `defaults` is a type error. A key whose default
* is no number draws 0, and its warning says "using the default"; every length agentflow reads
* has a number default.
*/
function configLengths(section, defaults, path, warn) {
	const values = section !== null && typeof section === "object" ? section : {};
	const fallback = (key) => {
		const d = defaults[key];
		return typeof d === "number" ? d : 0;
	};
	const read = configLengths$1(path, AGENTFLOW_CONFIG_INVALID, values, defaults, warn);
	return Object.assign((key) => read(key) ?? fallback(key), { fallback });
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/generated/config-defaults.js
/** Defaults of the `agentflow` config section. */
const agentflowConfigDefaults = {
	"useMaxWidth": true,
	"theme": "default",
	"titleTopMargin": 25,
	"diagramPadding": 8,
	"nodeSpacing": 50,
	"rankSpacing": 50,
	"wrappingWidth": 120,
	"minNodeWidth": 120
};
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/layout/curve.js
/** The curve an agentflow edge is drawn with when no `linkStyle`, `agentflow.curve` or `curve` sets one. */
const AGENTFLOW_CURVE = "rounded";
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/layout/metrics.js
/**
* Agentflow's own lengths (pitfall 13): the one table the layout reads, so no other file under
* `layout/` writes a length. The builder's shared lengths (group padding, title room, edge label
* wrap, spacing floors) come from the unit profile, the shapes' theme padding from the theme
* (D152), node padding from `flowchart.padding` (D466), and the shapes' own sizes and ratios
* from `@mermaid-js/shared/shapes/*`. The `agentflow` section's length defaults are the generated
* `config-defaults.ts` (the plugin's `configDefaults`).
*
* The px values are v12's (`fa796a943`: `agentflowDb.getData`, `collapsedGroup.ts`).
*/
/** The `flowchart` length agentflow reads (D466), with v12's schema default. */
const FLOWCHART_LENGTH_DEFAULTS = Object.freeze({ padding: 15 });
/** `flowchart.subGraphTitleMargin`'s sides (D466), with v12's schema default. */
const TITLE_MARGIN_DEFAULTS = Object.freeze({
	top: 0,
	bottom: 0
});
/**
* The px metrics, the only set: text output (D320, #551) draws every shape as a text-form box
* sized from the cell profile (`prepare.ts`), so it reads none of these.
*/
const AGENTFLOW_METRICS = Object.freeze({
	flowRadius: 10,
	card: Object.freeze({
		pad: 8,
		row: 20,
		inset: 8,
		dot: 2.5,
		dotGap: 10
	}),
	curveSteps: 8,
	onSide: .5,
	slantSpan: .75
});
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/layout/shapes.js
/** A `W` × `H` box with corners of radius `r`, clockwise from the top left corner's arc. */
function roundedBox(W, H, r, steps) {
	const x = W / 2;
	const y = H / 2;
	if (r <= 0) return [
		{
			x: -x,
			y: -y
		},
		{
			x,
			y: -y
		},
		{
			x,
			y
		},
		{
			x: -x,
			y
		}
	];
	const out = [];
	const corners = [
		[
			-x + r,
			-y + r,
			Math.PI
		],
		[
			x - r,
			-y + r,
			-Math.PI / 2
		],
		[
			x - r,
			y - r,
			0
		],
		[
			-x + r,
			y - r,
			Math.PI / 2
		]
	];
	for (const [cx, cy, start] of corners) for (let i = 0; i <= steps; i++) {
		const a = start + i / steps * (Math.PI / 2);
		out.push({
			x: cx + r * Math.cos(a),
			y: cy + r * Math.sin(a)
		});
	}
	return out;
}
/**
* A straight-sided shape: its outline is the shared shape's polygon, or the outline it draws
* where a theme rounds its corners (the decision diamond, D909).
*/
const polygon = (shape) => ({
	shape,
	outline: (W, H, { pads }) => {
		const flat = shape.outline?.(W, H, pads)[0] ?? shape.points(W, H, pads);
		const out = [];
		for (let i = 0; i + 1 < flat.length; i += 2) out.push({
			x: flat[i],
			y: flat[i + 1]
		});
		return out;
	}
});
const SHAPES = {
	rounded: {
		shape: rounded,
		radius: (W, H, { pads: p }) => Math.min(p.r, W / 2, H / 2),
		outline: (W, H, g) => roundedBox(W, H, cornerRadius("rounded", W, H, g), AGENTFLOW_METRICS.curveSteps)
	},
	"fr-rect": {
		shape: framedRect,
		outline: (W, H) => roundedBox(W, H, 0, 0)
	},
	"lean-r": {
		...polygon(leanRight),
		span: (W, H, sideways) => sideways ? H * AGENTFLOW_METRICS.slantSpan : leanRight.span?.(W, H, false) ?? 0
	},
	diam: polygon(diamond),
	"lin-doc": {
		shape: linedDocument,
		span: flat,
		outline: (W, H) => {
			const x = W / 2;
			const base = H / 2 - WAVE.depth;
			const k = 2 * WAVE.control;
			const n = 2 * AGENTFLOW_METRICS.curveSteps;
			const out = [{
				x: -x,
				y: -H / 2
			}, {
				x,
				y: -H / 2
			}];
			for (let i = 0; i <= n; i++) {
				const t = i / n;
				out.push({
					x: x * (1 - t),
					y: base - k * t * (1 - t)
				});
			}
			for (let i = 1; i <= n; i++) {
				const t = i / n;
				out.push({
					x: -x * t,
					y: base + k * t * (1 - t)
				});
			}
			return out;
		}
	},
	hex: polygon(hexagon),
	collapsedGroup: {
		shape: collapsedGroup,
		radius: (W, H) => Math.min(AGENTFLOW_METRICS.flowRadius, W / 2, H / 2),
		outline: (W, H, g) => roundedBox(W, H, cornerRadius("collapsedGroup", W, H, g), AGENTFLOW_METRICS.curveSteps)
	}
};
/** The shared shape `shape` is sized as, whose drawer and `plain` flag the renderer reads. */
const sharedShape = (shape) => SHAPES[shape].shape;
const shapeSize = (shape, tw, th, g) => SHAPES[shape].shape.size(tw, th, g.pads);
const shapeSpan = (shape, W, H, sideways) => Math.max(0, (SHAPES[shape].span ?? SHAPES[shape].shape.span)?.(W, H, sideways) ?? 0);
/** The corner radius of a rounded shape's outline (the task box and the card), else 0. */
const cornerRadius = (shape, W, H, g) => SHAPES[shape].radius?.(W, H, g) ?? 0;
/** The shape's outline in its own frame: a closed polygon, centre at 0, y down. */
const shapeOutline = (shape, W, H, g) => SHAPES[shape].outline(W, H, g);
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/layout/prepare.js
/**
* AgentflowModel → LayoutGraph: v12's `getData` rules (`fa796a943` `agentflowDb.ts`), over the
* nesting the model already resolved (`parent`, `collapsedInto`, the containment cycle cut,
* D461). A collapsed flow is a card node standing in for everything inside it; an edge into it
* ends at the card, an edge whose two distinct ends fold into one card is dropped, and an
* authored self-loop is kept. Flows are groups with their own direction (`flowchart.inheritDir`
* applied by the parser, D466) and `algorithm` for the engine (D174). Every label is measured
* before layout (DESIGN §6.1), each length from the unit profile, the theme, config or the
* metrics table (pitfall 13). Written from a copy of v13 flowchart's builder (D446).
*
* Changed from flowchart's builder: flows and collapsed cards instead of subgraphs, agentflow's
* config section and shapes, as above.
*/
/** v12 `destructEdgeType`: an open link has no head; a cross or point head at the end. */
const arrowsOf = (type) => type === "arrow_open" ? ["none", "none"] : ["none", type === "arrow_cross" ? "arrow_cross" : "arrow_point"];
/** Measures the model and builds the graph the layout engine gets. */
function prepareAgentflow(model, ctx) {
	const { theme, measurer, inline } = ctx;
	const units = ctx.units ?? pxProfile;
	const warn = (w) => ctx.warn(w);
	const agentflowLength = configLengths(ctx.config.agentflow, agentflowConfigDefaults, "agentflow", warn);
	const flowchart = ctx.config.flowchart;
	const flowchartLength = configLengths(flowchart, FLOWCHART_LENGTH_DEFAULTS, "flowchart", warn);
	const titleMarginLength = configLengths(flowchart?.subGraphTitleMargin, TITLE_MARGIN_DEFAULTS, "flowchart.subGraphTitleMargin", warn);
	const font = {
		family: theme.value("fontFamily"),
		size: theme.number("fontSize"),
		weight: 400
	};
	const curveOf = curveResolver(ctx.config.curve, AGENTFLOW_CURVE, (w) => ctx.warn(w));
	const curve = curveOf(model.defaultInterpolate, ctx.config.agentflow?.curve);
	const m = {
		ctx,
		units,
		agentflowLength,
		cells: units.id === "cell",
		font,
		geometry: { pads: themePads(theme, flowchartLength("padding")) },
		curve,
		curveOf,
		wrap: fromPx(units, agentflowLength("wrappingWidth"), "x") || units.builder.wrapWidth,
		minWidth: fromPx(units, agentflowLength("minNodeWidth"), "x"),
		edgeWrap: units.builder.edgeWrap,
		label: (text, markdown, f, max, bits = 0, { role = "node", minWidth } = {}) => {
			const source = readLabel(text, { markdown }, ctx);
			return layoutLabel(source.text, f, max, measurer, {
				...source,
				style: bits,
				inline,
				keepWords: units.id !== "cell",
				role,
				minWidth
			});
		},
		styleOf: styleCache(new Map(model.classes.map((c) => [c.id, c.styles])), (w) => ctx.warn(w))
	};
	const rootDir = layoutDir(model.direction) ?? "TB";
	const { views, groups, nodes, flowDir } = nodeViews(model, rootDir, m);
	const edges = edgeViews(model, views, groups, m);
	const titleMargin = {
		top: titleMarginLength("top"),
		bottom: titleMarginLength("bottom")
	};
	const graph = withConfigPins(layoutGraph(model, rootDir, {
		groups,
		nodes,
		edges,
		flowDir,
		titleMargin
	}, m), ctx.config, (w) => ctx.warn(w));
	const titleTopMargin = model.title?.trim() ? agentflowLength("titleTopMargin") : agentflowLength.fallback("titleTopMargin");
	return {
		graph,
		groups,
		nodes,
		edges,
		views,
		geometry: m.geometry,
		titleMargin,
		titleTopMargin
	};
}
/** One view per drawn flow, vertex and connector, measured; frames sorted outermost first. */
function nodeViews(model, rootDir, m) {
	const views = /* @__PURE__ */ new Map();
	const groupById = /* @__PURE__ */ new Map();
	const nodes = [];
	const empty = m.label("", false, m.font, 0);
	for (const flow of model.flows) {
		if (flow.collapsedInto !== void 0) continue;
		const style = m.styleOf(flow.classes, flow.styles);
		if (flow.collapsed) {
			const view = {
				id: flow.id,
				ast: flow.ast,
				shape: "collapsedGroup",
				label: empty,
				w: 0,
				h: 0,
				dy: 0,
				style,
				classes: flow.classes,
				flow
			};
			views.set(flow.id, view);
			nodes.push(view);
		} else groupById.set(flow.id, {
			id: flow.id,
			ast: flow.ast,
			flow,
			label: empty,
			style,
			classes: flow.classes,
			depth: 0
		});
	}
	for (const v of model.vertices) {
		if (v.collapsedInto !== void 0 || views.has(v.id) || groupById.has(v.id)) continue;
		const view = {
			id: v.id,
			ast: v.ast,
			shape: v.shape,
			label: empty,
			w: 0,
			h: 0,
			dy: 0,
			style: m.styleOf([
				"default",
				"node",
				...v.classes
			], v.styles),
			classes: v.classes,
			vertex: v
		};
		views.set(v.id, view);
		nodes.push(view);
	}
	const parentOf = (p) => p !== void 0 && groupById.has(p) ? p : void 0;
	for (const view of nodes) {
		const parent = parentOf(view.flow?.parent ?? view.vertex?.parent);
		if (parent !== void 0) view.parent = parent;
	}
	for (const g of groupById.values()) {
		const parent = parentOf(g.flow.parent);
		if (parent !== void 0) g.parent = parent;
	}
	const upward = (base, step) => {
		const memo = /* @__PURE__ */ new Map();
		return (id) => {
			const chain = [];
			let value = base;
			for (let at = id; at !== void 0; at = chain[chain.length - 1].parent) {
				const seen = memo.get(at);
				if (seen !== void 0) {
					value = seen;
					break;
				}
				chain.push(groupById.get(at));
			}
			for (let i = chain.length - 1; i >= 0; i--) {
				value = step(chain[i], value);
				memo.set(chain[i].id, value);
			}
			return value;
		};
	};
	const flowDir = upward(rootDir, (g, above) => layoutDir(g.flow.dir) ?? above);
	const depthOf = upward(0, (_g, above) => above + 1);
	for (const view of nodes) measureNode(view, m);
	const groups = [...groupById.values()];
	for (const g of groups) {
		g.depth = depthOf(g.id) - 1;
		const [f, bits] = textStyle(g.style, m.font);
		g.label = m.label(g.flow.title, g.flow.labelType === "markdown", f, 1e400, bits, { role: "group" });
	}
	groups.sort((a, b) => a.depth - b.depth);
	return {
		views,
		groups,
		nodes,
		flowDir
	};
}
function measureNode(view, m) {
	const [f, bits] = textStyle(view.style, m.font);
	const text = view.vertex?.text ?? view.flow?.title ?? "";
	const markdown = (view.vertex?.labelType ?? view.flow?.labelType) === "markdown";
	const keep = view.shape === "collapsedGroup";
	const least = m.cells || keep || m.minWidth <= 0 ? void 0 : m.minWidth;
	view.label = m.label(text, markdown, f, m.wrap, bits, { minWidth: least });
	const lw = view.label.width;
	if (m.cells) {
		const pad = m.units.builder.nodePad;
		view.w = lw + 2 * (pad.x + 1);
		view.h = Math.max(view.label.lines.length, 1) + 2 * (pad.y + 1);
		view.dy = 0;
		return;
	}
	const s = shapeSize(view.shape, lw > 0 && !keep ? Math.max(lw, m.minWidth) : lw, view.label.height, m.geometry);
	view.w = s.w;
	view.h = s.h;
	view.dy = s.dy;
}
/**
* One view per drawn edge (v12's rules): an end hidden in a collapsed flow is redirected to it;
* an edge whose two distinct ends fold into one card is dropped, an authored `x --> x` is kept;
* an edge with an end that is drawn nowhere (the reserved `connectors` id) is left out.
*/
function edgeViews(model, views, groups, m) {
	const into = /* @__PURE__ */ new Map();
	for (const v of model.vertices) if (v.collapsedInto !== void 0) into.set(v.id, v.collapsedInto);
	for (const f of model.flows) if (f.collapsedInto !== void 0) into.set(f.id, f.collapsedInto);
	const drawn = /* @__PURE__ */ new Set([...views.keys(), ...groups.map((g) => g.id)]);
	const edges = [];
	const ids = /* @__PURE__ */ new Set();
	for (const e of model.edges) {
		const source = into.get(e.start) ?? e.start;
		const target = into.get(e.end) ?? e.end;
		if (!drawn.has(source) || !drawn.has(target)) continue;
		if (source === target && e.start !== e.end) continue;
		let id = e.id;
		for (let n = 2; ids.has(id); n++) id = `${e.id}#${n}`;
		ids.add(id);
		const [start, end] = arrowsOf(e.type);
		const style = m.styleOf(e.classes, [...model.defaultStyle ?? [], ...e.style ?? []]);
		const [f, bits] = textStyle(style, m.font);
		edges.push({
			edge: e,
			id,
			source,
			target,
			label: m.label(e.text, e.labelType === "markdown", f, m.edgeWrap, bits, { role: "edge" }),
			style,
			start,
			end,
			curve: e.interpolate !== void 0 ? m.curveOf(e.interpolate) : m.curve
		});
	}
	return edges;
}
/** The graph the layout engine gets. */
function layoutGraph(model, rootDir, { groups, nodes, edges, flowDir, titleMargin }, m) {
	const { units, agentflowLength } = m;
	const b = units.builder;
	const spacing = graphSpacing(units, rootDir, agentflowLength);
	const titleAt = m.cells ? () => void 0 : groupTitlePositions(m.ctx.config, {
		type: "agentflow",
		bottom: false
	}, (w) => m.ctx.warn(w));
	const titleRoom = m.cells ? 0 : fromPx(units, titleMargin.top + titleMargin.bottom, "y");
	const graph = {
		direction: rootDir,
		nodes: nodes.map((n) => layoutNode(n, m.cells ? void 0 : shapeSpan(n.shape, n.w, n.h, sideways(flowDir(n.parent))), m.cells ? void 0 : n.vertex?.pin, n.vertex?.metadata)),
		groups: groups.map((g) => {
			const padding = groupPadding(b, g.label.height > 0, titleRoom);
			const group = titleGroup({
				id: g.id,
				padding
			}, g.label, titleAt);
			if (g.parent !== void 0) group.parent = g.parent;
			copyPlacement(group, g.flow.metadata);
			const d = layoutDir(g.flow.dir);
			if (d) group.direction = d;
			const algorithm = g.flow.metadata?.algorithm;
			if (typeof algorithm === "string") group.algorithm = algorithm;
			return group;
		}),
		edges: edges.map((e) => labelledEdge(b, e.id, e.source, e.target, e.label, e.edge.length ?? 1)),
		...spacing,
		diagramPadding: m.cells ? b.diagramPadding : fromPx(units, agentflowLength("diagramPadding"), "x", 0),
		routing: units.grid === void 0 ? curveRouting(m.curve) : "stepped",
		headRoom: b.headRoom,
		metrics: units.engine
	};
	if (units.grid !== void 0) graph.grid = units.grid;
	return graph;
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/layout/layout.js
/** Measures the model and lays it out with `ctx.layout` (default `layered`). */
function layoutAgentflow(model, ctx) {
	const prepared = prepareAgentflow(model, ctx);
	const laid = (ctx.layout ?? layered)(prepared.graph);
	if (prepared.graph.grid !== void 0) return {
		...laid,
		agentflow: prepared
	};
	return {
		...laid,
		edges: endsOnOutlines(prepared, laid),
		agentflow: prepared
	};
}
/** The route's first point other than the one at `from`, walking by `step`, if any. */
function nextDistinctPoint(points, from, step) {
	const p = points[from];
	for (let i = from + step; i >= 0 && i < points.length; i += step) {
		const q = points[i];
		if (q.x !== p.x || q.y !== p.y) return q;
	}
}
/** The engine's routes with each end on the outline of the node or frame it meets. */
function endsOnOutlines(prepared, laid) {
	const ends = /* @__PURE__ */ new Map();
	const endOf = (id) => {
		if (ends.has(id)) return ends.get(id);
		const view = prepared.views.get(id);
		const node = laid.nodes.get(id);
		const group = laid.groups.get(id);
		let end;
		if (view && node) {
			const drawn = grownBox({
				width: view.w,
				height: view.h
			}, node);
			end = {
				box: node,
				outline: shapeOutline(view.shape, drawn.width, drawn.height, prepared.geometry),
				frame: false
			};
		} else if (group) end = {
			box: group,
			outline: frameOutline(group.width, group.height),
			frame: true
		};
		ends.set(id, end);
		return end;
	};
	const onSide = AGENTFLOW_METRICS.onSide;
	const edges = /* @__PURE__ */ new Map();
	for (const e of prepared.edges) {
		const route = laid.edges.get(e.id);
		if (!route) continue;
		const source = endOf(e.source);
		const target = endOf(e.target);
		if (route.points.length < 2 || !source || !target) {
			edges.set(e.id, route);
			continue;
		}
		let points;
		if (e.source !== e.target && target.frame && within(source.box, target.box)) points = memberToFrame(source, target.box, onSide);
		else if (e.source !== e.target && source.frame && within(target.box, source.box)) points = memberToFrame(target, source.box, onSide).reverse();
		else {
			points = [...route.points];
			const last = points.length - 1;
			points[0] = endOnOutline(points[0], nextDistinctPoint(points, 0, 1), source, onSide);
			points[last] = endOnOutline(points[last], nextDistinctPoint(points, last, -1), target, onSide);
		}
		edges.set(e.id, {
			...route,
			points
		});
	}
	for (const [id, route] of laid.edges) if (!edges.has(id)) edges.set(id, route);
	return edges;
}
export { TITLE_MARGIN_DEFAULTS as a, AFTER_TITLE as c, T as d, AGENTFLOW_METRICS as i, CONNECTOR_SPACE as l, cornerRadius as n, agentflowConfigDefaults as o, sharedShape as r, AFTER_FLOW_ID as s, layoutAgentflow as t, TABLES as u };
