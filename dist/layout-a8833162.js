import { r as pxProfile } from "./units-eeef7aa2.js";
import { a as OUTWARD, i as grow, n as endLabels, o as hits, s as rectOf } from "./layered-31339e28.js";
import { r as withConfigPins } from "./pin-f6f7004f.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { r as configLengths } from "./readers-92d20c5a.js";
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/codes.js
/**
* Architecture's diagnostic codes (#599), in one place for the parser and, later, the layout and
* the renderer. Each error carries v12's DB message word for word (`architectureDb.ts`), except
* {@link ARCHITECTURE_GROUP_EDGE_END}, which takes the reference implementation's (D504). Each is
* exported from the package entry.
*/
/** v12: `The service id [a] is already in use by another node` (services, junctions, groups). */
const ARCHITECTURE_DUPLICATE_ID = "ARCHITECTURE_DUPLICATE_ID";
/** v12: `The service [a] cannot be placed within itself`. */
const ARCHITECTURE_SELF_PARENT = "ARCHITECTURE_SELF_PARENT";
/** v12: `The service [a]'s parent does not exist. Please make sure …`. */
const ARCHITECTURE_UNKNOWN_PARENT = "ARCHITECTURE_UNKNOWN_PARENT";
/** v12: `The service [a]'s parent is not a group`. */
const ARCHITECTURE_PARENT_NOT_GROUP = "ARCHITECTURE_PARENT_NOT_GROUP";
/** v12: `The left-hand id [a] does not yet exist. Please create …` (or `right-hand`). */
const ARCHITECTURE_UNKNOWN_ID = "ARCHITECTURE_UNKNOWN_ID";
/**
* D504: an edge end that names a group, with the reference implementation's message
* (`The left-hand id [g] is a group.` and how to fix it), where v12 threw a `TypeError`.
*/
const ARCHITECTURE_GROUP_EDGE_END = "ARCHITECTURE_GROUP_EDGE_END";
/** v12: `The left-hand id [a] is modified to traverse the group boundary, but …`. */
const ARCHITECTURE_GROUP_EDGE_SAME_GROUP = "ARCHITECTURE_GROUP_EDGE_SAME_GROUP";
/** v12: `align row references [x], which is not a service or junction`. */
const ARCHITECTURE_ALIGN_MEMBER = "ARCHITECTURE_ALIGN_MEMBER";
/** v12: `align row lists [x] more than once`. */
const ARCHITECTURE_ALIGN_REPEAT = "ARCHITECTURE_ALIGN_REPEAT";
/**
* v12: `An align directive requires at least two members; got 1`. The grammar asks for two, so
* only a caller of the DB checks ({@link ArchitectureRegistry}) can meet it.
*/
const ARCHITECTURE_ALIGN_SHORT = "ARCHITECTURE_ALIGN_SHORT";
/**
* D504 (warning): `{group}` on an edge end whose service or junction is in no group. Ignored,
* where v12 still moved the end; one warning per render, every further place in `related`.
*/
const ARCHITECTURE_GROUP_EDGE_UNGROUPED = "ARCHITECTURE_GROUP_EDGE_UNGROUPED";
/**
* Warning (#607, pitfall 22): `architecture.iconSize` or `architecture.padding` is not a number
* from 0 up to 10000 (0 is taken for either); the layout uses v12's default (80, 40).
*/
const ARCHITECTURE_CONFIG_IGNORED = "ARCHITECTURE_CONFIG_IGNORED";
/**
* Warning (#1222, D763): the `architecture` section sets a key v13 reads nowhere: one of the six
* fcose settings (`randomize`, `nodeSeparation`, `idealEdgeLengthMultiplier`, `edgeElasticity`,
* `numIter`, `seed`, D328), `fontSize` (D507) or `useWidth`. None has a default, so a key the
* section holds is one the author set, at whatever value. One per render, naming every set key.
*/
const ARCHITECTURE_SETTINGS_IGNORED = "ARCHITECTURE_SETTINGS_IGNORED";
/**
* Warning (#614, GAPS T3): an arrowhead (`iconSize / 6`) longer than the end segment it sits on,
* on any edge: `compass`'s gap between nodes is fixed, so a large `architecture.iconSize` would
* run a head past its segment. Each head is capped to its own end segment (to half of it on a
* straight line with a head at both ends, so the two do not overlap); one warning per render,
* counting the edges. Never raised at the default sizes (60 px against 27).
*/
const ARCHITECTURE_ARROW_SHRUNK = "ARCHITECTURE_ARROW_SHRUNK";
/**
* Warning (#614 review): the layout engine routed no line for an edge (an engine other than
* `compass` may drop one). The edge keeps its `path.edge` with its `data-ast` and no line, so
* every AST node still has its element (D508); one warning per render, naming each.
*/
const ARCHITECTURE_EDGE_NOT_DRAWN = "ARCHITECTURE_EDGE_NOT_DRAWN";
/**
* Warning (#673, D560): `layout` (or `architecture.layout`) names `layered` or `dagre`, which lay
* the diagram out down the flow: they do not place services on the sides their edges name (the
* sides only set where lines attach, D503), and ignore `{group}` edge ends and `align`. The
* diagram is drawn by that engine all the same. One per render, naming only what the diagram
* uses, with the config `path`.
*/
const ARCHITECTURE_PLACEMENT_IGNORED = "ARCHITECTURE_PLACEMENT_IGNORED";
/** How many names a warning lists, and how long each may be, before it says "and n more". */
const WARNING_NAMES = {
	listed: 8,
	longest: 60
};
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/layout/engine.js
/** The plugin's `layoutEngine` (D284): `compass` unless a config layer names another. */
const architectureLayoutEngine = { default: "compass" };
/**
* Whether `name` is an engine that reads `LayoutEdge.sides` itself: the diagram's own `compass`,
* `swimlane`, and ELK, which maps the sides to fixed ports (D503).
*/
const readsSides = (name) => name === "compass" || name === "swimlane" || name === "elk" || name.startsWith("elk.");
/**
* Whether a flow engine draws: one that places nodes by its own rules and reads no side, so its
* model goes through `honourSides`. That is every engine but the ones `readsSides` names, a
* layout plugin's included, and only when the name found a layout: a name that found none is
* drawn by `compass` (`ctx.layoutFound`, D792). While a registered layout is not loaded and
* `layered` draws in its place, the name counts as found, and `layered` is a flow engine too. A context that does not say whether
* the name was found (one `mermaid` did not make) has `layered` and its v12 name `dagre`, which
* are part of core.
*/
function flowEngine(ctx) {
	const name = ctx.config.layout;
	if (typeof name !== "string" || readsSides(name)) return false;
	return ctx.layoutFound ?? (name === "layered" || name === "dagre");
}
/** What `graph` asks of placement that a flow engine leaves out, as clauses of the warning. */
function ignoredBy(graph) {
	const clauses = [];
	if (graph.edges.some((e) => e.border?.source === true || e.border?.target === true)) clauses.push("`{group}` on an edge end (the line meets the service, not the group border)");
	if ((graph.align?.length ?? 0) > 0) clauses.push("`align` rows and columns");
	return clauses;
}
/**
* One {@link ARCHITECTURE_PLACEMENT_IGNORED} warning when a flow engine draws ({@link flowEngine})
* and `graph` has an edge or an `align`: what that engine does not honour. `path` is
* `architecture.layout` when the section set it.
*/
function warnPlacementIgnored(graph, ctx) {
	const name = ctx.config.layout;
	if (!flowEngine(ctx)) return;
	const layout = `Layout "${String(name)}"`;
	const parts = graph.edges.length === 0 ? [] : [`${layout} does not place services on the sides their edges name (L, R, T, B); the sides only set where lines attach.`];
	const also = ignoredBy(graph);
	if (also.length > 0) parts.push(`${parts.length > 0 ? "It also" : layout} ignores ${also.join(" and ")}.`);
	if (parts.length === 0) return;
	const scoped = ctx.config.architecture?.layout;
	ctx.warn({
		code: ARCHITECTURE_PLACEMENT_IGNORED,
		message: parts.join(" "),
		path: scoped === name ? "architecture.layout" : "layout"
	});
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/layered/sides.js
const segment = (p, q) => ({
	x0: Math.min(p.x, q.x),
	y0: Math.min(p.y, q.y),
	x1: Math.max(p.x, q.x),
	y1: Math.max(p.y, q.y)
});
const grown = (r, d) => ({
	x0: r.x0 - d,
	y0: r.y0 - d,
	x1: r.x1 + d,
	y1: r.y1 + d
});
function cost(path, walls, pad) {
	let n = 0;
	let d = [];
	for (let i = 1; i < path.length; i++) {
		const [p, q] = [path[i - 1], path[i]];
		const e = [Math.sign(q.x - p.x), Math.sign(q.y - p.y)];
		if (!e[0] && !e[1]) continue;
		if (d.length) n += e[0] === -d[0] && e[1] === -d[1] ? 9 : +(e[0] !== d[0] || e[1] !== d[1]);
		d = e;
		n += Math.abs(q.x - p.x + q.y - p.y) * 1e-6;
		const a = e[0] ? "h" : "v";
		const r = segment(p, q);
		for (const w of walls) if ((w.a ?? a) === a && hits(r, w)) n += 9;
		else if (!w.a && hits(r, grown(w, pad))) n += .5;
	}
	return n;
}
function link(seq, to, after, walls, boxes, gap) {
	const a = seq.at(-1);
	let best = [];
	let low = 1e400;
	let lanes = boxes;
	const ends = [
		...seq.slice(-2),
		to,
		...after
	];
	for (let pass = 0; pass < 2 && low >= 9; pass++) {
		const fence = grown([...ends.map((p) => segment(p, p)), ...lanes].reduce((u, r) => ({
			x0: Math.min(u.x0, r.x0),
			y0: Math.min(u.y0, r.y0),
			x1: Math.max(u.x1, r.x1),
			y1: Math.max(u.y1, r.y1)
		})), 2 * gap);
		const near = walls.filter((w) => hits(fence, w));
		for (const k of ["x", "y"]) {
			const lines = [
				to[k],
				a[k],
				(a[k] + to[k]) / 2
			];
			for (const b of lanes) lines.push(b[`${k}0`] - gap, b[`${k}1`] + gap);
			for (const v of lines) {
				const c = [{
					...a,
					[k]: v
				}, {
					...to,
					[k]: v
				}];
				const n = cost([
					...seq.slice(-2),
					...c,
					to,
					...after
				], near, gap / 2);
				if (n < low) [low, best] = [n, c];
			}
		}
		const path = [
			a,
			...best,
			to
		];
		lanes = near.filter((w) => path.some((q, i) => i > 0 && hits(segment(path[i - 1], q), w)));
	}
	return best.filter((c) => c.x !== to.x || c.y !== to.y);
}
function place(e, which, model, anchor) {
	const placed = model.edges.get(e.id);
	const r = which === "source" ? placed.points[0] : placed.points.at(-1);
	const named = e.ports?.[which] ? void 0 : e.sides?.[which];
	const side = named ?? placed.ports[which];
	const b = model.nodes.get(e[which]) ?? model.groups.get(e[which]);
	const { axis, sign } = OUTWARD[side];
	const p = {
		x: r.x,
		y: r.y
	};
	if (named) {
		p.x = b.x;
		p.y = b.y;
		p[axis] += sign * (axis === "x" ? b.width : b.height) / 2;
		if (axis === "x" && anchor !== void 0) p.y = b.y - b.height / 2 + anchor;
	}
	return [
		p,
		side,
		b
	];
}
function labelOn(seq, w, size, walls, gap) {
	let label = w;
	let near = 1e400;
	for (let i = 2; i < seq.length - 1; i++) {
		const [p, q] = [seq[i - 1], seq[i]];
		const r = segment(p, q);
		const k = p.y === q.y ? "y" : "x";
		if (p.x === q.x && k === "y") continue;
		for (const c of [{
			x: Math.min(Math.max(w.x, r.x0), r.x1),
			y: Math.min(Math.max(w.y, r.y0), r.y1)
		}, {
			x: (p.x + q.x) / 2,
			y: (p.y + q.y) / 2
		}]) for (const s of [-.5, .5]) {
			const at = {
				...c,
				[k]: c[k] + s * ((k === "x" ? size.width : size.height) + 2 * gap)
			};
			const d = Math.hypot(at.x - w.x, at.y - w.y) + 1e6 * walls.filter((n) => hits(rectOf(at, size), n)).length;
			if (d < near) [near, label] = [d, at];
		}
	}
	return label;
}
function route(e, [[ps, sSide, sb, sx = 0], [pt, tSide, tb, tx = 0]], model, nodes, M, head) {
	const stub = (p, side, length) => {
		const { axis, sign } = OUTWARD[side];
		return {
			...p,
			[axis]: p[axis] + sign * (M.corner + length)
		};
	};
	const qs = stub(ps, sSide, sx + (e.startMarker?.length ?? 0));
	const qt = stub(pt, tSide, tx + head + (e.endMarker?.length ?? 0));
	const placed = model.edges.get(e.id);
	const seq = [ps, qs];
	const ends = [rectOf(sb, sb), rectOf(tb, tb)];
	seq.push(...link(seq, qt, [pt], [...nodes, ...ends], ends, M.corner), qt, pt);
	const points = [];
	for (const p of seq) {
		const [q, r] = [points.at(-1), points.at(-2)];
		if (q?.x === p.x && q.y === p.y) continue;
		if (r && q && (r.x === q.x && q.x === p.x || r.y === q.y && q.y === p.y)) points.pop();
		const flat = points.length ? points.at(-1).y === p.y : OUTWARD[sSide].axis === "x";
		points.push({
			x: p.x,
			y: p.y,
			axis: flat ? "h" : "v"
		});
	}
	return [{
		...placed,
		points,
		ports: {
			source: sSide,
			target: tSide
		}
	}, seq];
}
function spread(sides, M) {
	const way = /* @__PURE__ */ new Map();
	for (const list of sides.values()) for (const u of list) {
		const [[, side, b], [o]] = u;
		const { axis, sign } = OUTWARD[side];
		const k = axis === "x" ? "y" : "x";
		way.set(u, Math.atan2(o[k] - b[k], sign * (o[axis] - b[axis])));
	}
	for (const list of sides.values()) {
		const [[[p, side, b]]] = list;
		const k = OUTWARD[side].axis === "x" ? "y" : "x";
		const n = list.length - 1;
		if (!n) continue;
		const len = k === "x" ? b.width : b.height;
		const room = Math.max(len - 2 * M.corner, len * n / (n + 2));
		const pitch = Math.min(M.portPitch, room / n);
		const lo = b[k] - room / 2 + n * pitch / 2;
		const mid = Math.min(Math.max(p[k], lo), lo + room - n * pitch);
		list.sort((u, v) => way.get(u) - way.get(v));
		list.forEach((u, i) => {
			u[0][0][k] = mid + (i - n / 2) * pitch;
			u[0][3] = pitch * (way.get(u) > 0 ? n - i : i);
		});
	}
}
function toDraw(graph, model) {
	const index = new Map([...graph.nodes, ...graph.groups].map((n, i) => [n.id, i]));
	const at = (id) => index.get(id);
	const parent = (id) => (graph.nodes[at(id)] ?? graph.groups[at(id) - graph.nodes.length])?.parent;
	const within = (inner, outer) => {
		let p = parent(inner);
		for (let n = 0; p !== void 0 && p !== outer && n < graph.groups.length; n++) p = parent(p);
		return p === outer;
	};
	const todo = [];
	const sides = /* @__PURE__ */ new Map();
	const add = (id, end, far) => sides.set(id + end[1], [...sides.get(id + end[1]) ?? [], [end, far]]);
	for (const e of graph.edges) {
		const named = {
			source: e.ports?.source ? void 0 : e.sides?.source,
			target: e.ports?.target ? void 0 : e.sides?.target
		};
		if (!(named.source ?? named.target) || within(e.source, e.target) || within(e.target, e.source)) continue;
		const s = place(e, "source", model, graph.nodes[at(e.source)]?.anchorY);
		const t = place(e, "target", model, graph.nodes[at(e.target)]?.anchorY);
		const { ports } = model.edges.get(e.id);
		if (e.source === e.target && (s[1] === t[1] || s[1] === ports.source && t[1] === ports.target)) continue;
		todo.push([
			e,
			s,
			t
		]);
		if (named.source) add(e.source, s, t);
		if (named.target) add(e.target, t, s);
	}
	return [todo, sides];
}
const through = (pts, n) => pts.some((q, i) => i && hits(segment(pts[i - 1], q), n));
function groupWalls(graph, model) {
	return graph.groups.flatMap((g) => {
		const b = model.groups.get(g.id);
		const { x0, y0, x1, y1 } = rectOf(b, b);
		const sides = [
			{
				x0,
				y0,
				x1,
				y1: y0
			},
			{
				x0,
				y0: y1,
				x1,
				y1
			},
			{
				x0,
				y0,
				x1: x0,
				y1
			},
			{
				x0: x1,
				y0,
				x1,
				y1
			}
		];
		return g.title ? [rectOf(b.title, g.title), ...sides] : sides;
	});
}
/**
* Draws the edges of `model`, `layered`'s layout of `graph`, that name a side (D503, D718) again,
* in place, and returns it: a stub out of each side (`corner`, plus the start marker at the source
* and the arrowhead's room and end marker at the target), then right angles from stub to stub,
* each route a wall to the ones after it. Grows the drawing where they reach into its margin
* (`diagramPadding`). On the grid (D140) it changes nothing.
*/
function honourSides(graph, model) {
	const M = graph.metrics ?? pxProfile.engine;
	const [todo, sides] = toDraw(graph, model);
	if (graph.grid || !todo.length) return model;
	spread(sides, M);
	const nodes = Array.from(model.nodes.values(), (b) => rectOf(b, b));
	const walls = [...nodes];
	const drawn = [];
	const labels = [];
	for (const [e, s, t] of todo) {
		const was = model.edges.get(e.id);
		const redrawn = route(e, [s, t], model, walls, M, graph.headRoom ?? 0);
		const [placed, seq] = s[1] === was.ports.source && t[1] === was.ports.target && nodes.some((n) => through(redrawn[0].points, n) && !through(was.points, n)) ? [was] : redrawn;
		model.edges.set(e.id, placed);
		const pts = placed.points;
		drawn.push(...pts);
		if (e.label) labels.push([
			e.label,
			placed,
			seq
		]);
		for (let i = 1; i < pts.length; i++) walls.push({
			...grown(segment(pts[i - 1], pts[i]), M.portPitch / 2),
			a: pts[i].axis
		});
	}
	walls.push(...groupWalls(graph, model));
	for (const [size, r, seq] of labels) {
		if (!r.label) continue;
		if (seq) r.label = labelOn(seq, r.label, size, walls, M.portPitch / 2);
		const b = rectOf(r.label, size);
		walls.push(b);
		drawn.push({
			x: b.x0,
			y: b.y0
		}, {
			x: b.x1,
			y: b.y1
		});
	}
	return endLabels(graph, grow(model, drawn, graph.diagramPadding ?? 0), 0);
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/label.js
/**
* A label or text icon as the model holds it, read by core's label handler (#1368). The model
* holds a markdown string as v12's DB held it, in its backticks without the quotes, and the
* parser marks it (`titleMarkdown`, `iconTextMarkdown`): the backticks are taken off here. Bare
* backticks are not marked, so they are drawn as written.
*/
const readArchitectureLabel = (text, markdown, ctx) => readLabel(markdown ? text.slice(1, -1) : text, { markdown }, ctx);
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/generated/config-defaults.js
/** Defaults of the `architecture` config section. */
const architectureConfigDefaults = {
	"useMaxWidth": true,
	"markdownAlwaysOn": true,
	"padding": 40,
	"iconSize": 80
};
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/layout/metrics.js
/**
* The architecture metrics table (spec #525 "Package and contract", pitfall 13): every length
* v12 drew an architecture diagram with, in px, as its `svgDraw.ts` and schema wrote them. It is
* the only file in `layout/` that holds a length literal; the builder and the renderer take
* their lengths from {@link architectureSizes}, which scales them by the document's
* `architecture.iconSize` and `architecture.padding` as v12 did, and hangs a service label from
* the theme's font as v12 did (D762).
*/
/** v12's constants: two schema defaults, and the ratios and offsets `svgDraw.ts` applies to them. */
const ARCHITECTURE_METRICS = {
	/** Schema default of `architecture.iconSize` (generated): a service's icon and a junction's box are this square. */
	iconSize: architectureConfigDefaults.iconSize,
	/** Schema default of `architecture.padding` (generated): room inside a group's border, and round the drawing. */
	padding: architectureConfigDefaults.padding,
	/** An arrowhead is `iconSize / arrowDivisor` (`svgDraw.ts:34`). */
	arrowDivisor: 6,
	/** A service label wraps at `iconSize × labelWidthRatio` (`svgDraw.ts:294`). */
	labelWidthRatio: 1.5,
	/** A group's icon is `padding × groupIconRatio` square (`svgDraw.ts:200`). */
	groupIconRatio: .75,
	/** A group's label starts this far after its icon, or after its corner (`svgDraw.ts:263`). */
	groupLabelGap: 4,
	/** A group border's `stroke-dasharray` (`architectureStyles.ts`). */
	groupDash: 8,
	/** The weight labels are measured and drawn at (v12's `createText`, no bold but markdown's). */
	fontWeight: 400,
	/** How far an arrowhead's tip runs past the edge's end, into the node (`ArchitectureDirectionArrowShift`). */
	arrowTip: 2,
	/** The corner radius of a service drawn with neither icon nor text (`svgDraw.ts:347`). */
	serviceCorner: 5,
	/** A text icon's margin inside its square (`.node-icon-text > div { margin: 1px }`). */
	iconTextMargin: 1,
	/** A label beside a vertical edge wraps at the edge's length over this (`svgDraw.ts:135`). */
	verticalLabelWrap: 1.5,
	/** A label beside a vertical edge is turned this many degrees (`svgDraw.ts:162`). */
	verticalLabelTurn: -90,
	/** A label in a bend is turned this many degrees, signed by the bend (`svgDraw.ts:171`). */
	bendLabelTurn: 45
};
/** The lengths v12 drew with for labels in `font`, `iconSize` and `padding` (px). */
function architectureSizes(font, iconSize = ARCHITECTURE_METRICS.iconSize, padding = ARCHITECTURE_METRICS.padding) {
	const M = ARCHITECTURE_METRICS;
	const labelGap = font.fontSize - font.lineHeight / 2;
	return {
		iconSize,
		padding,
		arrow: iconSize / M.arrowDivisor,
		labelWidth: iconSize * M.labelWidthRatio,
		anchorY: iconSize / 2,
		labelGap,
		labelAt: {
			x: iconSize / 2,
			y: iconSize + labelGap
		},
		groupIcon: padding * M.groupIconRatio,
		groupLabelGap: M.groupLabelGap,
		groupDash: M.groupDash,
		arrowTip: M.arrowTip,
		serviceCorner: Math.min(M.serviceCorner, iconSize / 2),
		iconTextMargin: M.iconTextMargin
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/layout/prepare.js
/**
* ArchitectureModel → LayoutGraph (spec #525 T3, D326, D501): measures every label first with
* the injected measurer in the font it is drawn in (pitfall 16), sizes services, junctions and
* groups as v12 drew them, and hands `compass` the sides, `{group}` flags and `align` hints.
* Every length comes from the metrics table (`metrics.ts`, pitfall 13).
*
* - A service is its `iconSize` icon with its label beneath, wrapped at `iconSize × 1.5`: as
*   wide as the wider of the two, `iconSize` + `labelGap` + the label's height high (the label
*   hangs as in v12, D762), and its `left`/`right` ends meet the icon's centre line (`anchorY`,
*   D501).
* - A junction is v12's invisible `iconSize` square, with no label.
* - A group has `padding` on every side and a title band: its icon, then 4 px and its label.
* - An edge names both its sides, its `{group}` ends (`border`) and its label's size; the
*   label is measured unwrapped, since v12 wrapped it to the drawn edge (D507: the renderer
*   places it).
* - Every `align` statement is one `align` hint, in source order.
* - A section that sets a key v13 reads nowhere (the six fcose settings, `fontSize`, `useWidth`)
*   earns one `ARCHITECTURE_SETTINGS_IGNORED` naming each (D763).
*
* The lists are read in the model's order (v12's insertion order), so the graph, and with it
* the layout, is the same on every run.
*/
const SIDE = {
	L: "left",
	R: "right",
	T: "top",
	B: "bottom"
};
/**
* The document's `iconSize` and `padding` (0 up to 10000, as the other ports read lengths; else
* the section's generated default, v12's, with one `ARCHITECTURE_CONFIG_IGNORED` per key), and
* the lengths v12 drew with them and with labels in `font`. Read once per layout: renderers take
* `ArchitecturePrepared.sizes`.
*/
function sizesOf(ctx, font) {
	const D = architectureConfigDefaults;
	const length = configLengths("architecture", ARCHITECTURE_CONFIG_IGNORED, ctx.config.architecture ?? {}, D, ctx.warn);
	return architectureSizes({
		fontSize: font.size,
		lineHeight: ctx.measurer.metrics(font).lineHeight
	}, length("iconSize") ?? D.iconSize, length("padding") ?? D.padding);
}
/** v12's fcose settings (D328), in the order a warning names them. */
const FCOSE_KEYS = [
	"randomize",
	"nodeSeparation",
	"idealEdgeLengthMultiplier",
	"edgeElasticity",
	"numIter",
	"seed"
];
/** The keys v13 reads nowhere (D328, D507), in the order a warning names them. */
const IGNORED_KEYS = [
	...FCOSE_KEYS,
	"fontSize",
	"useWidth"
];
/**
* One {@link ARCHITECTURE_SETTINGS_IGNORED} naming every key of {@link IGNORED_KEYS} the section
* holds as its own (D763): none has a default, so each is one the author set, at any value.
*/
function warnIgnoredSettings(ctx) {
	const section = ctx.config.architecture ?? {};
	const set = IGNORED_KEYS.filter((k) => Object.hasOwn(section, k) && section[k] !== void 0);
	if (set.length === 0) return;
	const path = (k) => `architecture.${k}`;
	const fcose = set.filter((k) => FCOSE_KEYS.includes(k));
	const notes = [
		fcose.length > 0 ? `v13 has no fcose layout, so ${fcose.join(", ")} ${fcose.length === 1 ? "does" : "do"} nothing.` : void 0,
		set.includes("fontSize") ? "For fontSize, use themeVariables.fontSize." : void 0,
		set.includes("useWidth") ? "useWidth was never read, in v12 either." : void 0
	];
	ctx.warn({
		code: ARCHITECTURE_SETTINGS_IGNORED,
		message: [`Ignored ${set.map(path).join(", ")}.`, ...notes.filter((n) => n !== void 0)].join(" "),
		path: path(set[0])
	});
}
/**
* A group's title band: its icon, then the label `groupLabelGap` past the icon or past the corner
* (v12 `svgDraw.ts:263`), as high as the taller; absent with neither.
*/
function titleOf(icon, label, sizes) {
	if (!icon && !label) return void 0;
	const w = icon ? sizes.groupIcon : 0;
	return {
		width: w + (label ? sizes.groupLabelGap + label.width : 0),
		height: Math.max(w, label?.height ?? 0)
	};
}
/** Measures the model and builds the graph `compass` (or the engine `layout` names) gets. */
function prepareArchitecture(model, ctx) {
	const font = {
		family: ctx.theme.value("fontFamily"),
		size: ctx.theme.number("fontSize"),
		weight: ARCHITECTURE_METRICS.fontWeight
	};
	const sizes = sizesOf(ctx, font);
	warnIgnoredSettings(ctx);
	const { iconSize, padding, anchorY, labelGap } = sizes;
	const measure = ({ title: text, titleMarkdown }, maxWidth, role) => {
		if (text === void 0 || text.trim() === "") return void 0;
		const source = readArchitectureLabel(text, titleMarkdown, ctx);
		return layoutLabel(source.text, font, maxWidth, ctx.measurer, {
			...source,
			inline: ctx.inline,
			role
		});
	};
	const nodes = [];
	const layoutNodes = [];
	for (const [index, s] of model.services.entries()) {
		const label = measure(s, sizes.labelWidth, "node");
		const width = Math.max(iconSize, label?.width ?? 0);
		const height = iconSize + (label ? labelGap + label.height : 0);
		nodes.push({
			id: s.id,
			kind: "service",
			index,
			...label ? { label } : {}
		});
		layoutNodes.push({
			id: s.id,
			width,
			height,
			anchorY,
			shape: "service",
			...s.in === void 0 ? {} : { parent: s.in }
		});
	}
	for (const [index, j] of model.junctions.entries()) {
		nodes.push({
			id: j.id,
			kind: "junction",
			index
		});
		layoutNodes.push({
			id: j.id,
			width: iconSize,
			height: iconSize,
			anchorY,
			shape: "junction",
			...j.in === void 0 ? {} : { parent: j.in }
		});
	}
	const groups = [];
	const layoutGroups = [];
	for (const [index, g] of model.groups.entries()) {
		const label = measure(g, 1e400, "group");
		const title = titleOf(g.icon !== void 0, label, sizes);
		groups.push({
			id: g.id,
			index,
			...label ? { label } : {},
			...title ? { title } : {}
		});
		layoutGroups.push({
			id: g.id,
			...g.in === void 0 ? {} : { parent: g.in },
			padding: {
				top: padding,
				right: padding,
				bottom: padding,
				left: padding
			},
			...title ? { title } : {}
		});
	}
	const edges = [];
	const layoutEdges = [];
	for (const [index, e] of model.edges.entries()) {
		const label = measure(e, 1e400, "edge");
		edges.push({
			id: e.astId,
			index,
			...label ? { label } : {}
		});
		layoutEdges.push({
			id: e.astId,
			source: e.lhsId,
			target: e.rhsId,
			minLen: 1,
			sides: {
				source: SIDE[e.lhsDir],
				target: SIDE[e.rhsDir]
			},
			...e.lhsGroup || e.rhsGroup ? { border: {
				source: e.lhsGroup,
				target: e.rhsGroup
			} } : {},
			...label ? { label: {
				width: label.width,
				height: label.height
			} } : {}
		});
	}
	const align = model.alignments.map((a) => ({
		axis: a.direction,
		members: a.members
	}));
	const graph = {
		direction: "TB",
		nodes: layoutNodes,
		edges: layoutEdges,
		groups: layoutGroups,
		spacing: pxProfile.builder.spacing,
		diagramPadding: padding,
		...align.length > 0 ? { align } : {}
	};
	return {
		graph: withConfigPins(graph, ctx.config, (w) => ctx.warn(w)),
		sizes,
		font,
		nodes,
		groups,
		edges
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/layout/layout.js
/** An edge between a right and a left side, with a label. */
const level = (e) => e.label !== void 0 && (e.sides?.source === "right" && e.sides.target === "left" || e.sides?.source === "left" && e.sides.target === "right");
function withoutLabel(e) {
	const { label: _, ...rest } = e;
	return rest;
}
/** The graph the engine lays out, as above, and its layout. */
function laidOut(graph, ctx) {
	if (flowEngine(ctx)) return {
		graph,
		layout: honourSides(graph, ctx.layout(graph))
	};
	if (!graph.edges.some(level)) return {
		graph,
		layout: ctx.layout(graph)
	};
	const bare = {
		...graph,
		edges: graph.edges.map((e) => level(e) ? withoutLabel(e) : e)
	};
	const trial = ctx.layout(bare);
	const straight = (e) => {
		const pts = trial.edges.get(e.id)?.points;
		return pts?.length === 2 && Math.abs(pts[0].y - pts[1].y) < .5;
	};
	if (graph.edges.every((e) => !level(e) || straight(e))) return {
		graph: bare,
		layout: trial
	};
	const some = {
		...graph,
		edges: graph.edges.map((e) => level(e) && straight(e) ? withoutLabel(e) : e)
	};
	return {
		graph: some,
		layout: ctx.layout(some)
	};
}
/** Measures `model` and lays it out with `ctx.layout`, saying what that engine leaves out. */
function layoutArchitecture(model, ctx) {
	const prepared = prepareArchitecture(model, ctx);
	warnPlacementIgnored(prepared.graph, ctx);
	const { graph, layout } = laidOut(prepared.graph, ctx);
	return {
		...layout,
		architecture: {
			...prepared,
			graph
		}
	};
}
export { ARCHITECTURE_SELF_PARENT as _, readArchitectureLabel as a, WARNING_NAMES as b, ARCHITECTURE_ALIGN_REPEAT as c, ARCHITECTURE_DUPLICATE_ID as d, ARCHITECTURE_EDGE_NOT_DRAWN as f, ARCHITECTURE_PARENT_NOT_GROUP as g, ARCHITECTURE_GROUP_EDGE_UNGROUPED as h, architectureConfigDefaults as i, ARCHITECTURE_ALIGN_SHORT as l, ARCHITECTURE_GROUP_EDGE_SAME_GROUP as m, prepareArchitecture as n, architectureLayoutEngine as o, ARCHITECTURE_GROUP_EDGE_END as p, ARCHITECTURE_METRICS as r, ARCHITECTURE_ALIGN_MEMBER as s, layoutArchitecture as t, ARCHITECTURE_ARROW_SHRUNK as u, ARCHITECTURE_UNKNOWN_ID as v, ARCHITECTURE_UNKNOWN_PARENT as y };
