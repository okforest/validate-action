import { r as layered } from "./layered-31339e28.js";
import { r as withConfigPins } from "./pin-f6f7004f.js";
import { t as withPlacementKeys } from "./placement-key-dc66b864.js";
import { n as fromPx, r as pxProfile } from "./units-eeef7aa2.js";
import { n as titleGroup, t as groupTitlePositions } from "./group-title-position-93e64bdd.js";
import { n as groupPadding, r as labelledEdge, t as graphSpacing } from "./graph-f78233c7.js";
import { u as styleCache } from "./document-186fb429.js";
import { r as textStyle } from "./graph-22b6df3f.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { r as configLengths } from "./readers-92d20c5a.js";
import { n as parseGenericTypes, t as REFERENCES } from "./generic-types-c23dfb65.js";
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/generated/config-defaults.js
/** Defaults of the `er` config section. */
const erConfigDefaults = {
	"useMaxWidth": true,
	"theme": "default",
	"markdownAlwaysOn": true,
	"titleTopMargin": 25,
	"diagramPadding": 20,
	"layoutDirection": "TB",
	"minEntityWidth": 100,
	"minEntityHeight": 75,
	"entityPadding": 15,
	"wrappingWidth": 120,
	"nodeSpacing": 140,
	"rankSpacing": 80,
	"stroke": "gray",
	"fill": "honeydew",
	"fontSize": 12
};
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/layout/ends.js
/** The px geometry of the ends, as drawn. */
const PX_END = Object.freeze({
	/** Half the span of a bar and of a crow's foot at the outline. */
	half: 9,
	/** The first bar, from the outline; a second (only one) is `bar2` out. */
	bar: 9,
	bar2: 15,
	/** The bar behind a crow's foot. */
	barMany: 24,
	/** Where the crow's foot meets the line. */
	toe: 18,
	/** The zero circle's radius, and its centre behind a bar (zero or one). */
	circleR: 6,
	circleOne: 21,
	/**
	* The furthest built-in `erZeroOrMoreCircleOffset` (classic 30, neo 28). Layout room is
	* theme-independent (D154), so it is sized for this one, not the theme's.
	*/
	circleManyMax: 30
});
/** The size of an end in `units`. */
function endSize(units) {
	if (units.grid !== void 0) return {
		reach: 2,
		span: units.grid
	};
	const e = PX_END;
	return {
		reach: Math.max(e.barMany, e.circleOne + e.circleR, e.circleManyMax + e.circleR),
		span: 2 * e.half
	};
}
/**
* The engine metrics for an ER graph. In px every end has a mark, wider than the engine's
* arrowhead: a self-loop reaches past both of its ends by `loopGap` before it turns (its label
* sits `loopGap` further out), and edge ends along one side are a mark's span plus `minPitch`
* apart when the side has room. The cell profile is unchanged: its ends fit its own metrics.
*/
function erMetrics(units) {
	const m = units.engine;
	if (units.grid !== void 0) return m;
	const end = endSize(units);
	return {
		...m,
		loop: Math.max(m.loop, end.reach + m.loopGap),
		portPitch: Math.max(m.portPitch, end.span + m.minPitch)
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/layout/name-wrap.js
/**
* The width the name of an entity with no attributes wraps at: `er.wrappingWidth` in px. In
* cells only a value the author set converts; the default (120 px) gives the cell profile's own
* wrap width, and a value equal to the default counts as not set (D124).
*/
function nameWrap(units, length) {
	const fallback = erConfigDefaults.wrappingWidth;
	const px = length("wrappingWidth") ?? fallback;
	if (units.grid === void 0) return px ?? 1e400;
	return px === void 0 || px === fallback ? units.builder.wrapWidth : fromPx(units, px, "x");
}
/**
* A px size key as the builder reads it; `undefined` takes the unit profile's own value. The
* resolved config already carries the section defaults, so a value equal to the generated
* default counts as not set (D124).
*
* In cells only a value the author set converts (D118). In px every value counts, except that
* a `nodeSpacing` that is not set is {@link V12_NODE_GAP} (D921).
*/
function sizeKey(units, length, key) {
	const px = length(key);
	const unset = px === void 0 || px === erConfigDefaults[key];
	if (units.grid !== void 0) return unset ? void 0 : px;
	return unset && key === "nodeSpacing" ? 40 : px;
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/layout/prepare.js
/**
* An attribute type as the label layout reads it: {@link genericType}'s text with each
* generic's brackets as `&lt;` and `&gt;`, as v12's `erBox` wrote them, so `List~Data~` draws
* `List<Data>` whatever the generic's name (D619, #945).
*/
const typeLabel = (input) => parseGenericTypes(input, REFERENCES);
/** A label the parser marked as a markdown string (`"`…`"`), given without its backticks. */
const MARKDOWN_STRING = { markdown: true };
/** The smallest rank gap in cells that holds both ends of a line with line cells between. */
const ENDS_GAP = 6;
/**
* D116: `er.entityPadding` (px) pads every table cell, across and down, in place of the
* layout's node padding. Text output keeps the cell profile's 1-cell padding.
*/
function cellPad(units, length) {
	const px = units.grid === void 0 ? length("entityPadding") : void 0;
	if (px === void 0) return units.builder.nodePad;
	return {
		x: fromPx(units, px, "x"),
		y: fromPx(units, px, "y")
	};
}
/**
* Measures the model and builds the graph the layout engine gets. Every length comes from the
* unit profile: px config values through `fromPx`, the builder's own lengths from
* `units.builder`.
*/
function prepareEr(model, ctx) {
	const units = ctx.units ?? pxProfile;
	const { measurer, theme } = ctx;
	const font = {
		family: theme.value("fontFamily"),
		size: theme.number("fontSize"),
		weight: 400
	};
	const length = configLengths("er", "ER_CONFIG_IGNORED", ctx.config.er ?? {}, units.grid === void 0 ? {
		...erConfigDefaults,
		nodeSpacing: 40
	} : erConfigDefaults, (w) => ctx.warn(w));
	const m = {
		font,
		pad: cellPad(units, length),
		rule: units.id === "cell" ? 1 : 0,
		nameWrap: nameWrap(units, length),
		label: (text, f, max, bits = 0, how = {}) => {
			const source = how.markdown ? readLabel(text.slice(1, -1), MARKDOWN_STRING, ctx) : readLabel(text, void 0, ctx);
			return layoutLabel(source.text, f, max, measurer, {
				...source,
				style: bits,
				inline: ctx.inline,
				keepWords: how.keepWords ?? false,
				role: how.role ?? "node"
			});
		},
		styleOf: styleCache(new Map(model.classes.map((c) => [c.name, c.styles])), (w) => ctx.warn(w))
	};
	const minWidth = sizeKey(units, length, "minEntityWidth");
	const nest = nesting(model);
	const entities = model.entities.map((e, order) => entityView(e, order, nest.parentOf.get(e.id), m, minWidth === void 0 ? 0 : fromPx(units, minWidth, "x")));
	const groups = model.subgraphs.map((sg) => {
		const style = m.styleOf(sg.classes, sg.styles);
		const [f, bits] = textStyle(style, m.font);
		const parent = nest.parentOf.get(sg.id);
		return {
			id: sg.id,
			subgraph: sg,
			label: m.label(sg.title, f, 1e400, bits, {
				markdown: sg.titleMarkdown,
				role: "group"
			}),
			style,
			...parent !== void 0 ? { parent } : {},
			depth: nest.depthOf(sg.id)
		};
	});
	groups.sort((a, b) => a.depth - b.depth);
	const edgeWrap = units.builder.edgeWrap;
	const edges = [];
	for (const r of model.relationships) {
		const source = nest.endOf(r.from.name);
		const target = nest.endOf(r.to.name);
		if (source === void 0 || target === void 0) continue;
		edges.push({
			id: r.id,
			relationship: r,
			source,
			target,
			label: m.label(r.label, m.font, edgeWrap, 0, {
				markdown: r.labelMarkdown,
				role: "edge"
			})
		});
	}
	const subgraphName = new Map(model.subgraphs.map((sg) => [sg.id, sg.name]));
	return {
		graph: withPlacementKeys(withConfigPins(layoutGraph(model, {
			entities,
			groups,
			edges
		}, ctx, length), ctx.config, (w) => ctx.warn(w), (id) => [`n:${id}`]), ctx.config, (id) => id.startsWith("n:") ? id.slice(2) : subgraphName.get(id)),
		entities,
		edges,
		groups,
		pad: m.pad
	};
}
/**
* Group membership as v12's `getData` sets `parentId`: every member named in a subgraph sits in
* it, and a reopened subgraph id names each subgraph with it. A link that would make a group
* its own ancestor is dropped.
*/
function nesting(model) {
	const entityId = /* @__PURE__ */ new Map();
	for (const e of model.entities) entityId.set(e.name, e.id);
	const subgraphIds = /* @__PURE__ */ new Map();
	for (const sg of model.subgraphs) {
		let ids = subgraphIds.get(sg.name);
		if (!ids) subgraphIds.set(sg.name, ids = []);
		ids.push(sg.id);
	}
	const parentOf = /* @__PURE__ */ new Map();
	const above = (id, of) => {
		const seen = /* @__PURE__ */ new Set();
		for (let p = of; p !== void 0 && !seen.has(p); p = parentOf.get(p)) {
			if (p === id) return true;
			seen.add(p);
		}
		return false;
	};
	for (const sg of model.subgraphs) for (const member of sg.members) {
		const e = entityId.get(member);
		if (e !== void 0) {
			if (!parentOf.has(e)) parentOf.set(e, sg.id);
			continue;
		}
		for (const id of subgraphIds.get(member) ?? []) if (!parentOf.has(id) && !above(id, sg.id)) parentOf.set(id, sg.id);
	}
	const depths = /* @__PURE__ */ new Map();
	const depthOf = (id) => {
		let d = depths.get(id);
		if (d === void 0) {
			const p = parentOf.get(id);
			d = p === void 0 ? 0 : depthOf(p) + 1;
			depths.set(id, d);
		}
		return d;
	};
	return {
		parentOf,
		depthOf,
		endOf: (name) => entityId.get(name) ?? subgraphIds.get(name)?.at(-1)
	};
}
/** Lays a run of sizes out after one rule each, from `start`. */
function bands(sizes, start, rule) {
	const out = [];
	let at = start;
	for (const size of sizes) {
		if (size > 0) at += rule;
		out.push({
			at,
			size
		});
		at += size;
	}
	return out;
}
/**
* v12 `erBox`: each column as wide as its widest cell plus padding, shared by every row; a name
* wider than the columns spreads the difference over the columns in use. With no attributes,
* the name in a padded box, at least `minWidth` wide, wrapped at `m.nameWrap` (v12 `drawRect`).
*/
function entityView(entity, order, parent, m, minWidth) {
	const classes = ["default", ...entity.classes];
	const style = m.styleOf(classes, entity.styles);
	const [f, bits] = textStyle(style, m.font);
	const wrap = entity.attributes.length === 0 ? m.nameWrap : 1e400;
	const label = entity.alias ? m.label(entity.alias, f, wrap, bits, {
		markdown: entity.aliasMarkdown,
		keepWords: true
	}) : m.label(entity.name, f, wrap, bits, {
		markdown: entity.nameMarkdown,
		keepWords: true
	});
	const { pad, rule } = m;
	const base = {
		id: entity.id,
		entity,
		label,
		style,
		classes,
		...parent !== void 0 ? { parent } : {},
		order,
		rule
	};
	const headerHeight = label.height + 2 * pad.y;
	if (entity.attributes.length === 0) return {
		...base,
		width: Math.max(label.width + 2 * (pad.x + rule), minWidth),
		height: headerHeight + 2 * rule,
		header: {
			at: rule,
			size: headerHeight
		},
		columns: [],
		rows: []
	};
	const cells = entity.attributes.map((a) => [
		m.label(typeLabel(a.type), f, 1e400, bits),
		m.label(a.name, f, 1e400, bits),
		m.label(a.keys.join(","), f, 1e400, bits),
		m.label(a.comment, f, 1e400, bits, { markdown: a.commentMarkdown })
	]);
	const widths = [
		0,
		1,
		2,
		3
	].map((c) => {
		let w = 0;
		for (const row of cells) w = Math.max(w, row[c].width);
		return c < 2 || w > 0 ? w + 2 * pad.x : 0;
	});
	const used = widths.filter((w) => w > 0).length;
	const inner = widths.reduce((a, b) => a + b, 0) + (used - 1) * rule;
	const spare = label.width + 2 * pad.x - inner;
	if (spare > 0) {
		const share = rule > 0 ? Math.floor(spare / used) : spare / used;
		let left = spare;
		let last = 0;
		for (let c = 0; c < widths.length; c++) {
			if (widths[c] === 0) continue;
			widths[c] += share;
			left -= share;
			last = c;
		}
		widths[last] += left;
	}
	const width = widths.reduce((a, b) => a + b, 0) + (used + 1) * rule;
	const header = {
		at: rule,
		size: headerHeight
	};
	const columns = bands(widths, 0, rule);
	let y = header.at + header.size + rule;
	const rows = entity.attributes.map((attribute, i) => {
		const row = cells[i];
		let h = 0;
		for (const c of row) h = Math.max(h, c.height);
		const band = {
			at: y,
			size: h + 2 * pad.y
		};
		y += band.size;
		return {
			attribute,
			band,
			cells: row
		};
	});
	return {
		...base,
		width,
		height: y + rule,
		header,
		columns,
		rows
	};
}
/** The graph the layout engine gets, every length from the unit profile. */
function layoutGraph(model, { entities, groups, edges }, ctx, length) {
	const units = ctx.units ?? pxProfile;
	const b = units.builder;
	const fromConfig = (px, fallback, axis, min) => {
		return px === void 0 ? fallback : fromPx(units, px, axis, min);
	};
	const endRoom = units.grid === void 0 ? 0 : ENDS_GAP;
	const spacing = graphSpacing(units, model.direction, (key) => sizeKey(units, length, key), endRoom);
	const titleAt = units.grid === void 0 ? groupTitlePositions(ctx.config, {
		type: "er",
		bottom: true
	}, (w) => ctx.warn(w)) : () => void 0;
	const graph = {
		direction: model.direction,
		nodes: entities.map((e) => {
			const node = {
				id: e.id,
				width: e.width,
				height: e.height,
				shape: "erBox"
			};
			if (e.parent !== void 0) node.parent = e.parent;
			return node;
		}),
		groups: groups.map((g) => {
			const padding = groupPadding(b, g.label.height > 0);
			const group = titleGroup({
				id: g.id,
				padding
			}, g.label, titleAt);
			if (g.parent !== void 0) group.parent = g.parent;
			if (g.subgraph.direction) group.direction = g.subgraph.direction;
			return group;
		}),
		edges: edges.map((e) => ({
			...labelledEdge(b, e.id, e.source, e.target, e.label),
			heads: {
				source: true,
				target: true
			}
		})),
		...spacing,
		diagramPadding: units.grid === void 0 ? fromConfig(length("diagramPadding"), b.diagramPadding, "x", 0) : b.diagramPadding,
		routing: "stepped",
		headRoom: b.headRoom,
		metrics: erMetrics(units)
	};
	if (units.grid !== void 0) graph.grid = units.grid;
	return graph;
}
// node_modules/.pnpm/@mermaid-js+diagram-er@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-er/dist/layout/layout.js
/** Measures the model and lays it out with `ctx.layout` (default `layered`). */
function layoutEr(model, ctx) {
	const prepared = prepareEr(model, ctx);
	return {
		...(ctx.layout ?? layered)(prepared.graph),
		er: prepared
	};
}
export { erConfigDefaults as a, PX_END as i, prepareEr as n, typeLabel as r, layoutEr as t };
