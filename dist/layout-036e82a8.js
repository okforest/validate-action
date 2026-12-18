import { r as layered } from "./layered-31339e28.js";
import { n as fromPx, r as pxProfile } from "./units-eeef7aa2.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { n as rectPolygon, t as endsOnSymbols } from "./symbol-end-92748fe5.js";
import { I as roundedPolygon, h as ellipsePolygon } from "./kit-c3af29a6.js";
import { r as withConfigPins, t as layoutNode } from "./pin-f6f7004f.js";
import { i as sideways, r as labelledEdge, t as graphSpacing } from "./graph-f78233c7.js";
import { u as styleCache } from "./document-186fb429.js";
import { r as textStyle } from "./graph-22b6df3f.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { r as configLengths } from "./readers-92d20c5a.js";
import { i as curveRouting, r as curveResolver } from "./route-d0ce65aa.js";
import { c as foldedTypeText, n as embedTextSize, o as foldedCells, r as framedSize, s as foldedSize } from "./framed-db4ef567.js";
import { n as titleGroup, t as groupTitlePositions } from "./group-title-position-93e64bdd.js";
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/layout/symbol-ends.js
const circle = (v) => [ellipsePolygon(0, 0, v.w / 2, v.w / 2)];
const diamond = (v, choiceRadius) => {
	const sharp = [
		0,
		-v.w / 2,
		v.w / 2,
		0,
		0,
		v.w / 2,
		-v.w / 2,
		0
	];
	return [choiceRadius > 0 ? roundedPolygon(sharp, choiceRadius) : sharp];
};
const bar = (v) => rectPolygon(v.w, v.h);
/** The outline `drawShape` draws for each pseudo-state, about its centre. */
const OUTLINES = {
	start: circle,
	end: circle,
	choice: diamond,
	fork: bar,
	join: bar
};
/**
* The model with every edge end on a grown pseudo-state, or on a choice with rounded tips,
* taken to the symbol's outline.
* `choiceRadius` is the theme's `stateChoiceRadius`: the choice diamond's rounded tips.
*/
function endsOnPseudoStates(model, views, ends, choiceRadius = 0) {
	return endsOnSymbols(model, ends, (id, box) => {
		const view = views.get(id);
		const frame = view && grownBox({
			width: view.w,
			height: view.h
		}, box);
		if (!frame) return void 0;
		const rounded = view.shape === "choice" && choiceRadius > 0;
		return frame.dx !== 0 || frame.dy !== 0 || rounded ? OUTLINES[view.shape]?.(view, choiceRadius) : void 0;
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/layout/curve.js
/** The curve a state transition is drawn with when neither `state.curve` nor `curve` is set. */
const STATE_CURVE = "rounded";
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/generated/config-defaults.js
/** Defaults of the `state` config section. */
const stateConfigDefaults = {
	"useMaxWidth": true,
	"theme": "default",
	"layout": "layered",
	"markdownAlwaysOn": true,
	"wrappingWidth": 120,
	"minNodeWidth": 120,
	"titleTopMargin": 25,
	"dividerMargin": 10,
	"sizeUnit": 5,
	"padding": 8,
	"textHeight": 10,
	"titleShift": -15,
	"noteMargin": 10,
	"forkWidth": 70,
	"forkHeight": 7,
	"miniPadding": 2,
	"fontSizeFactor": 5.02,
	"fontSize": 24,
	"labelHeight": 16,
	"edgeLengthFactor": "20",
	"compositTitleSize": 35,
	"radius": 5
};
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/layout/metrics.js
const PX = Object.freeze({
	statePad: Object.freeze({
		x: 8,
		y: 8
	}),
	descGap: 8,
	pseudo: 14,
	choice: 28,
	bar: Object.freeze({
		long: 70,
		short: 10
	}),
	notePad: Object.freeze({
		x: 15,
		y: 15
	})
});
const CELL = Object.freeze({
	statePad: Object.freeze({
		x: 1,
		y: 0
	}),
	descGap: 1,
	pseudo: 3,
	choice: 3,
	bar: Object.freeze({
		long: 9,
		short: 1
	}),
	notePad: Object.freeze({
		x: 1,
		y: 0
	})
});
function stateMetrics(units) {
	return units.id === "cell" ? CELL : PX;
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/layout/prepare.js
/** Description `i` of `s`, marked when it was written as `state "`…`" as X` (#1368). */
const description = (s, i) => s.markdown?.includes(i) ? {
	text: s.descriptions[i],
	markdown: true
} : { text: s.descriptions[i] ?? "" };
/**
* The rows of a state with several descriptions, every one after the first, as one label: a
* markdown string when it is one line written as one.
*/
const rowsText = (s) => s.descriptions.length === 2 ? description(s, 1) : { text: s.descriptions.slice(1).join("\n") };
/** The text a state is labelled with: its one description, else its id. */
const labelText = (s) => s.descriptions.length === 1 ? description(s, 0) : { text: s.id };
/**
* Measures the model and builds the graph the layout engine gets. A transition to a composite
* ends at its group; a note sits in its state's scope, on the asked side along the flow (the
* engine has no same-rank constraint, so in a TB drawing `right of` puts it below the state and
* `left of` above).
*/
function prepareState(model, ctx) {
	const units = ctx.units ?? pxProfile;
	const b = units.builder;
	const cfg = ctx.config.state ?? {};
	const length = configLengths("state", "STATE_CONFIG_IGNORED", cfg, stateConfigDefaults, (w) => ctx.warn(w));
	const measure = (written, style, max, role = "node", minWidth) => {
		const { text, markdown } = typeof written === "string" ? { text: written } : written;
		const label = markdown ? text.trim().slice(1, -1) : text;
		const source = readLabel(label, { markdown: markdown === true }, ctx);
		const [f, bits] = textStyle(style, m.font);
		return layoutLabel(source.text, f, max, ctx.measurer, {
			...source,
			style: bits,
			inline: ctx.inline,
			keepWords: units.id !== "cell",
			role,
			minWidth
		});
	};
	const m = {
		units,
		sm: stateMetrics(units),
		cells: units.id === "cell",
		titleAt: units.id === "cell" ? () => void 0 : groupTitlePositions(ctx.config, {
			type: "state",
			bottom: false
		}, (w) => ctx.warn(w)),
		font: {
			family: ctx.theme.value("fontFamily"),
			size: ctx.theme.number("fontSize"),
			weight: 400
		},
		wrap: fromPx(units, length("wrappingWidth") ?? stateConfigDefaults.wrappingWidth, "x"),
		minWidth: fromPx(units, length("minNodeWidth") ?? stateConfigDefaults.minNodeWidth, "x"),
		label: measure,
		styleOf: styleCache(new Map(model.classes.map((c) => [c.id, c.styles])), (w) => ctx.warn(w)),
		embed: ctx.embed,
		embedText: ctx.embedText,
		typeLabel: (type) => layoutLabel(foldedTypeText(type), {
			...m.font,
			size: 10
		}, 1e400, ctx.measurer),
		foldedType: ctx.foldedType
	};
	const { regionsOf, groupAst, groupDir, parentOf, flowOf, depthOf, notes, transitions } = scopes(model);
	const views = /* @__PURE__ */ new Map();
	const nodes = [];
	const groups = [];
	const empty = m.label("", m.styleOf([]), 0);
	for (const s of model.states) {
		const style = m.styleOf(s.classes, s.styles);
		if (s.kind === "composite") {
			const view = {
				id: s.id,
				ast: s.ast,
				region: false,
				label: m.label(labelText(s), style, 1e400, "group"),
				parent: parentOf(s.id),
				depth: depthOf(s.id),
				flow: flowOf(s.id),
				style,
				state: s
			};
			groups.push(view);
			views.set(s.id, view);
			for (const r of regionsOf.get(s.id) ?? []) {
				const rv = {
					id: r,
					ast: groupAst.get(r),
					region: true,
					label: empty,
					parent: s.id,
					depth: depthOf(r),
					flow: flowOf(r),
					style
				};
				groups.push(rv);
				views.set(r, rv);
			}
			continue;
		}
		const parent = parentOf(s.id);
		const view = measureState(s, style, parent, flowOf(parent), m);
		nodes.push(view);
		views.set(s.id, view);
	}
	for (const { note } of notes) {
		const parent = parentOf(note.ast);
		const style = m.styleOf([]);
		const label = m.label(note.text, style, b.wrapWidth);
		const view = {
			id: note.ast,
			ast: note.ast,
			shape: "note",
			label,
			...boxOf(label, m.sm.notePad, m),
			parent,
			flow: flowOf(parent),
			style,
			note
		};
		nodes.push(view);
		views.set(view.id, view);
	}
	groups.sort((g, h) => g.depth - h.depth);
	const edges = [...transitions.map((t) => ({
		id: t.id,
		ast: t.ast,
		source: t.from,
		target: t.to,
		label: m.label(t.label, m.styleOf([]), b.edgeWrap, "edge"),
		note: false,
		transition: t
	})), ...notes.map((n) => ({
		id: n.id,
		ast: n.note.ast,
		source: n.from,
		target: n.to,
		label: empty,
		note: true
	}))];
	const curve = curveResolver(ctx.config.curve, STATE_CURVE, (w) => ctx.warn(w))(cfg.curve);
	return {
		graph: withConfigPins(layoutGraph(model, {
			nodes,
			groups,
			edges,
			curve
		}, regionsOf, groupDir, m, length), ctx.config, (w) => ctx.warn(w)),
		curve,
		nodes,
		groups,
		edges,
		views,
		regions: regionsOf
	};
}
/** Group membership, the drawn edges' ends, and the direction each scope is laid out in. */
function scopes(model) {
	const regionsOf = /* @__PURE__ */ new Map();
	const groupParent = /* @__PURE__ */ new Map();
	const groupDir = /* @__PURE__ */ new Map();
	const groupAst = /* @__PURE__ */ new Map();
	for (const s of model.states) {
		if (s.kind !== "composite") continue;
		groupParent.set(s.id, s.parent);
		groupDir.set(s.id, s.dir ?? "TB");
		groupAst.set(s.id, s.ast);
	}
	for (const r of model.regions) {
		if (!groupParent.has(r.parent)) continue;
		groupParent.set(r.id, r.parent);
		groupDir.set(r.id, r.dir);
		groupAst.set(r.id, r.ast);
		let list = regionsOf.get(r.parent);
		if (!list) regionsOf.set(r.parent, list = []);
		list.push(r.id);
	}
	const inGroup = (p) => p !== void 0 && groupParent.has(p) ? p : void 0;
	const nodeParent = /* @__PURE__ */ new Map();
	for (const s of model.states) if (s.kind !== "composite") nodeParent.set(s.id, inGroup(s.parent));
	const parentOf = (id) => groupParent.has(id) ? inGroup(groupParent.get(id)) : nodeParent.get(id);
	const known = (id) => groupParent.has(id) || nodeParent.has(id);
	const notes = [];
	for (const n of model.notes) {
		if (!known(n.target)) continue;
		nodeParent.set(n.ast, parentOf(n.target));
		const [from, to] = n.side === "left" ? [n.ast, n.target] : [n.target, n.ast];
		notes.push({
			note: n,
			id: `${from}-${to}`,
			from,
			to
		});
	}
	const transitions = model.transitions.filter((t) => known(t.from) && known(t.to));
	const ancestors = (id) => {
		const out = /* @__PURE__ */ new Set();
		for (let p = parentOf(id); p !== void 0 && !out.has(p); p = parentOf(p)) out.add(p);
		return out;
	};
	const crossed = /* @__PURE__ */ new Set();
	for (const [s, t] of [...transitions.map((e) => [e.from, e.to]), ...notes.map((e) => [e.from, e.to])]) {
		if (s === t) continue;
		const a = ancestors(s);
		const c = ancestors(t);
		for (const g of a) if (!c.has(g)) crossed.add(g);
		for (const g of c) if (!a.has(g)) crossed.add(g);
	}
	const flowMemo = /* @__PURE__ */ new Map();
	const flowOf = (scope) => {
		const hit = flowMemo.get(scope);
		if (hit) return hit;
		let d = model.direction;
		if (scope !== void 0) {
			const own = groupDir.get(scope);
			d = own && !crossed.has(scope) ? own : flowOf(parentOf(scope));
		}
		flowMemo.set(scope, d);
		return d;
	};
	const depthOf = (id) => ancestors(id).size;
	return {
		regionsOf,
		groupAst,
		groupDir,
		parentOf,
		flowOf,
		depthOf,
		notes,
		transitions
	};
}
/** A text box: the label and its padding (in cells, a border cell on each side too). */
function boxOf(label, pad, m, minWidth = 0) {
	if (m.cells) return {
		w: label.width + 2 * (pad.x + 1),
		h: label.lines.length + 2 * (pad.y + 1)
	};
	return {
		w: Math.max(label.width, minWidth) + 2 * pad.x,
		h: label.height + 2 * pad.y
	};
}
/** A folded block (#670): its title (or its id) and its inner type, in the folded shape. */
function folded(base, s, style, m) {
	const label = m.label(s.title || s.id, style, 1e400);
	const type = m.foldedType?.(s.id) ?? "";
	const fold = {
		type,
		label: m.typeLabel(type)
	};
	const pad = m.units.builder.nodePad;
	const { width: w, height: h } = m.cells ? foldedCells({
		width: label.width,
		rows: label.lines.length
	}, fold.label, pad) : foldedSize(label, fold.label, type.length);
	return {
		...base,
		shape: "embed",
		block: "folded",
		label,
		fold,
		w,
		h
	};
}
/**
* The width a plain state's box is widened to around its label, `undefined` for none (in cells,
* or with no minimum). A whole-label provider is told it, so content sized against the label (an
* HTML image at `width: 100%`) fills it, as in v12 (D930).
*/
const widenedTo = (m) => m.cells || m.minWidth <= 0 ? void 0 : m.minWidth;
function measureEmbed(base, s, style, m) {
	if (s.folded) return folded(base, s, style, m);
	const label = m.label(s.title ?? "", style, 1e400);
	if (m.cells) {
		const inner = m.embedText?.(s.id);
		const box = embedTextSize(inner ?? {
			text: "",
			columns: 0,
			rows: 0
		}, {
			width: label.width,
			rows: label.lines.length
		}, m.units.builder.nodePad);
		return {
			...base,
			shape: "embed",
			block: "embed",
			label,
			...box,
			...inner && { embedText: inner }
		};
	}
	const embed = m.embed?.(s.id) ?? null;
	const { width: w, height: h } = framedSize(embed, label);
	return {
		...base,
		shape: "embed",
		block: "embed",
		label,
		embed,
		w,
		h
	};
}
function measureState(s, style, parent, flow, m) {
	const base = {
		id: s.id,
		ast: s.ast,
		parent,
		flow,
		style,
		state: s
	};
	const { sm } = m;
	if (m.cells && (s.kind === "choice" || s.kind === "fork" || s.kind === "join")) {
		const label = m.label(`${s.kind} ${s.id}`, style, m.wrap);
		return {
			...base,
			shape: s.kind,
			label,
			...boxOf(label, sm.statePad, m, 0)
		};
	}
	switch (s.kind) {
		case "start":
		case "end": return {
			...base,
			shape: s.kind,
			label: m.label("", style, 0),
			w: sm.pseudo,
			h: sm.pseudo
		};
		case "choice": return {
			...base,
			shape: "choice",
			label: m.label("", style, 0),
			w: sm.choice,
			h: sm.choice
		};
		case "fork":
		case "join": {
			const [w, h] = sideways(flow) ? [sm.bar.short, sm.bar.long] : [sm.bar.long, sm.bar.short];
			return {
				...base,
				shape: s.kind,
				label: m.label("", style, 0),
				w,
				h
			};
		}
		case "embed": return measureEmbed(base, s, style, m);
	}
	if (s.descriptions.length > 1) {
		const label = m.label(description(s, 0), style, 1e400);
		const rows = m.label(rowsText(s), style, 1e400);
		const box = boxOf(label.width > rows.width ? label : rows, sm.statePad, m, m.cells ? 0 : m.minWidth);
		const h = (m.cells ? label.lines.length + rows.lines.length : label.height + rows.height) + sm.descGap + (m.cells ? 2 * (sm.statePad.y + 1) : 2 * sm.statePad.y);
		return {
			...base,
			shape: "described",
			label,
			rows,
			w: box.w,
			h
		};
	}
	const least = widenedTo(m);
	const label = m.label(labelText(s), style, m.wrap, "node", least);
	return {
		...base,
		shape: "state",
		label,
		...boxOf(label, sm.statePad, m, least)
	};
}
/** The graph the layout engine gets, every length from the unit profile. */
function layoutGraph(model, { nodes, groups, edges, curve }, regionsOf, groupDir, m, length) {
	const { units } = m;
	const b = units.builder;
	const spacing = graphSpacing(units, model.direction, length);
	const mixed = /* @__PURE__ */ new Set();
	for (const x of [...nodes, ...groups.filter((g) => !g.region)]) if (x.parent !== void 0 && regionsOf.has(x.parent)) mixed.add(x.parent);
	const order = /* @__PURE__ */ new Map();
	for (const st of model.states) {
		order.set(st.id, order.size);
		for (const r of regionsOf.get(st.id) ?? []) order.set(r, order.size);
	}
	const graph = {
		direction: model.direction,
		nodes: nodes.map((n) => {
			const node = layoutNode(n, n.shape === "start" || n.shape === "end" || n.shape === "choice" ? 0 : void 0);
			const at = order.get(n.id);
			if (at !== void 0) node.order = at;
			return node;
		}),
		groups: groups.map((g) => {
			const padding = groupPadding(g, regionsOf, mixed, b, units.grid !== void 0);
			const group = titleGroup({
				id: g.id,
				padding
			}, g.label, m.titleAt);
			if (g.parent !== void 0) group.parent = g.parent;
			const at = order.get(g.id);
			if (at !== void 0) group.order = at;
			const d = groupDir.get(g.id);
			if (d) group.direction = d;
			return group;
		}),
		edges: edges.map((e) => labelledEdge(b, e.id, e.source, e.target, e.label)),
		...spacing,
		diagramPadding: b.diagramPadding,
		routing: units.grid === void 0 ? curveRouting(curve) : "stepped",
		headRoom: b.headRoom,
		metrics: units.engine
	};
	if (units.grid !== void 0) graph.grid = units.grid;
	return graph;
}
/**
* A composite's padding holds its title; one split into regions leaves the rest of its padding
* to the regions, so the region frames tile it and the dividers run border to border. A region
* has no title. A composite that also holds plain children (`mixed`: an earlier opening put
* states in it directly) keeps its padding, so those children do not touch its border.
*
* Above a titled composite's content is its title strip (D732): the title `titlePad / 2` below
* the frame's top (`layoutState` seats it there), the strip line `titlePad / 4` below the title,
* then `groupPad` to the first child, as on the other three sides. Regions start at the strip
* line and bring their own `groupPad`. On the grid the title is on the border row and no strip
* is drawn, so the padding there is `titlePad` alone.
*/
function groupPadding(g, regionsOf, mixed, b, grid) {
	const split = !g.region && regionsOf.has(g.id) && !mixed.has(g.id);
	const half = b.titlePad / 2;
	const strip = grid ? b.titlePad : half + half / 2 + (split ? 0 : b.groupPad);
	const top = g.label.height > 0 ? strip : b.groupPad;
	if (split) return {
		top,
		right: 0,
		bottom: 0,
		left: 0
	};
	return {
		top,
		right: b.groupPad,
		bottom: b.groupPad,
		left: b.groupPad
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-state@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-state/dist/layout/layout.js
/** Measures the model and lays it out with `ctx.layout` (default `layered`). */
function layoutState(model, ctx) {
	const prepared = prepareState(model, ctx);
	const nodes = new Map(prepared.nodes.map((n) => [n.id, n]));
	const ends = new Map(prepared.edges.map((e) => [e.id, e]));
	const placed = (ctx.layout ?? layered)(prepared.graph);
	const laid = ctx.units?.grid === void 0 ? endsOnPseudoStates(placed, nodes, ends, ctx.theme.number("stateChoiceRadius")) : placed;
	const groups = new Map(laid.groups);
	const units = ctx.units ?? pxProfile;
	if (units.grid === void 0) seatTitles(prepared, groups, units.builder);
	const dividers = stretchRegions(prepared, groups);
	return {
		...laid,
		groups,
		dividers,
		state: prepared
	};
}
/**
* The layout with whatever a `postLayout` hook dropped derived again: the views from the model
* (their warnings went out once already, in `layoutState`, so this pass drops them) and the
* dividers from the hook's own groups, the region frames stretched as `layoutState` does.
*/
function completeLayout(model, layout, ctx) {
	if (layout.state && layout.dividers) return layout;
	const state = layout.state ?? prepareState(model, {
		...ctx,
		warn: () => void 0
	});
	if (layout.dividers) return {
		...layout,
		dividers: layout.dividers,
		state
	};
	const groups = new Map(layout.groups);
	const dividers = stretchRegions(state, groups);
	return {
		...layout,
		groups,
		dividers,
		state
	};
}
/**
* Seats each composite's title `titlePad / 2` below its frame's top, and at least `groupPad` in
* from its left and right borders. The engine centres the title in the room above the content,
* which also holds the gap below the title strip (D732, `groupPadding`), so it would sit low in
* its strip; and a composite split into `--` regions has zero side padding so its regions tile
* border to border, which would otherwise leave a side title flush on the frame. On the grid the
* title stays on the border row.
*/
function seatTitles(prepared, groups, { titlePad, groupPad }) {
	for (const g of prepared.graph.groups) {
		const box = groups.get(g.id);
		if (!g.title || !box) continue;
		const y = box.y - box.height / 2 + titlePad / 2 + g.title.height / 2;
		const reach = Math.max(0, box.width / 2 - groupPad - g.title.width / 2);
		const x = Math.max(box.x - reach, Math.min(box.x + reach, box.title.x));
		groups.set(g.id, {
			...box,
			title: {
				x,
				y
			}
		});
	}
}
const EPS = 1e-6;
const spanOf = (g, axis) => axis === "x" ? {
	lo: g.x - g.width / 2,
	hi: g.x + g.width / 2
} : {
	lo: g.y - g.height / 2,
	hi: g.y + g.height / 2
};
/** True when the regions' spans on `axis` are pairwise disjoint. */
function apart(boxes, axis) {
	const spans = boxes.map((g) => spanOf(g, axis)).sort((a, b) => a.lo - b.lo);
	for (let i = 1; i < spans.length; i++) if (spans[i].lo < spans[i - 1].hi - EPS) return false;
	return true;
}
/**
* Stretches each composite's region frames to its inner extent along the axis they share, and
* returns the dividers. The regions sit apart across the composite's flow (or, when a
* transition between two of them made the engine stack them, D113, along it); a composite
* whose regions overlap both ways is left as laid out, with no dividers.
*/
function stretchRegions(prepared, groups) {
	const dividers = [];
	const padding = new Map(prepared.graph.groups.map((g) => [g.id, {
		...g.padding,
		top: g.padding.top + (g.title?.height ?? 0)
	}]));
	for (const [comp, ids] of prepared.regions) {
		const outer = groups.get(comp);
		const boxes = ids.map((id) => groups.get(id));
		if (!outer || boxes.some((b) => !b)) continue;
		const pad = padding.get(comp);
		const inner = {
			x: {
				lo: outer.x - outer.width / 2 + pad.left,
				hi: outer.x + outer.width / 2 - pad.right
			},
			y: {
				lo: outer.y - outer.height / 2 + pad.top,
				hi: outer.y + outer.height / 2 - pad.bottom
			}
		};
		const regions = boxes;
		const view = prepared.views.get(comp);
		const prefer = view && (view.flow === "LR" || view.flow === "RL") ? ["y", "x"] : ["x", "y"];
		const across = regions.length === 1 ? void 0 : prefer.find((a) => apart(regions, a));
		if (regions.length > 1 && !across) continue;
		const stretch = across ? [across === "x" ? "y" : "x"] : ["x", "y"];
		ids.forEach((id, i) => {
			const r = { ...regions[i] };
			for (const axis of stretch) {
				const { lo, hi } = inner[axis];
				if (axis === "x") {
					r.x = (lo + hi) / 2;
					r.width = hi - lo;
				} else {
					r.y = (lo + hi) / 2;
					r.height = hi - lo;
				}
			}
			groups.set(id, r);
		});
		if (!across) continue;
		const along = across === "x" ? "y" : "x";
		const sorted = ids.map((id) => spanOf(groups.get(id), across)).sort((a, b) => a.lo - b.lo);
		for (let i = 1; i < sorted.length; i++) {
			const at = (sorted[i - 1].hi + sorted[i].lo) / 2;
			const { lo, hi } = inner[along];
			dividers.push(across === "x" ? {
				composite: comp,
				x1: at,
				y1: lo,
				x2: at,
				y2: hi
			} : {
				composite: comp,
				x1: lo,
				y1: at,
				x2: hi,
				y2: at
			});
		}
	}
	return dividers;
}
export { stateConfigDefaults as i, layoutState as n, stateMetrics as r, completeLayout as t };
