import { n as fromPx } from "./units-eeef7aa2.js";
import { t as growRect } from "./rect-869d5246.js";
import { n as unionRects } from "./bounds-e361c249.js";
import { d as checkUrl, r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { n as NUMERIC } from "./readers-92d20c5a.js";
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/codes.js
/**
* Every diagnostic and warning code kanban raises itself, one definition each. Shared codes
* (`UNEXPECTED`, `UNCLOSED_*`, `SHAPE_DATA`, `NODE_LIMIT`, `URL_REFUSED`) are core's.
*/
/** A card or column indented less than the first column (v12's `getSection` threw). */
const KANBAN_ITEM_WITHOUT_COLUMN = "KANBAN_ITEM_WITHOUT_COLUMN";
/** An `::icon(…)` or `:::class` line before any item (v12's DB threw). */
const KANBAN_DECORATION_BEFORE_ITEM = "KANBAN_DECORATION_BEFORE_ITEM";
/** `@{ … }` data that is empty or `null` (v12's `addNode` threw). */
const KANBAN_DATA_EMPTY = "KANBAN_DATA_EMPTY";
/** A `shape` v12 refused: not a lower-case string, or one with `_`. */
const KANBAN_SHAPE = "KANBAN_SHAPE";
/** A `kanban` config value the layout can't honour (pitfall 22): it lays out with another. */
const KANBAN_CONFIG_IGNORED = "KANBAN_CONFIG_IGNORED";
/** A card priority none of the five v12 knows (D375): one warning per render. */
const KANBAN_PRIORITY = "KANBAN_PRIORITY";
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/priority.js
/**
* Kanban's priority vocabulary (D375), one definition for the parser's consumers: the four
* values v12 draws a bar for, most urgent first, and `Medium`, which v12 accepts and draws
* none for. Matched exactly (case-sensitive).
*/
/** The priorities a card draws a bar for, most urgent first. */
const BAR_PRIORITIES = [
	"Very High",
	"High",
	"Low",
	"Very Low"
];
/** The priority v12 accepts without a bar. */
const NO_BAR_PRIORITY = "Medium";
const BAR = new Set(BAR_PRIORITIES);
const KNOWN = /* @__PURE__ */ new Set([...BAR_PRIORITIES, NO_BAR_PRIORITY]);
/** Whether a card with priority `p` draws a bar. */
const isBarPriority = (p) => BAR.has(p);
/** Whether `p` is one of the five priorities v12 knows (no `KANBAN_PRIORITY` for it). */
const isKnownPriority = (p) => KNOWN.has(p);
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/layout/extent.js
/** Every drawn part's box, outlines included. */
function drawnRects(layout) {
	const halfStroke = layout.stroke / 2;
	const out = [];
	for (const column of layout.columns) {
		out.push(growRect(column, layout.columnStroke / 2));
		if (column.icon) out.push(column.icon);
		if (column.title) out.push(column.title);
	}
	for (const card of layout.cards) {
		out.push(growRect(card, halfStroke));
		if (card.icon) out.push(card.icon);
		for (const label of [
			card.title,
			card.ticket,
			card.assignee
		]) if (label) out.push(label);
		if (card.bar) out.push({
			x: card.bar.x - card.bar.width / 2,
			y: card.bar.y1,
			width: card.bar.width,
			height: card.bar.y2 - card.bar.y1
		});
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/generated/config-defaults.js
/** Defaults of the `kanban` config section. */
const kanbanConfigDefaults = {
	"useMaxWidth": true,
	"markdownAlwaysOn": true,
	"padding": 8,
	"sectionWidth": 200,
	"ticketBaseUrl": ""
};
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/layout/metrics.js
/**
* The generated `kanban` section defaults, with every key set: the schema gives each of
* `sectionWidth` and `padding` a `default`, so the generated object has both.
*/
const SCHEMA_DEFAULTS = kanbanConfigDefaults;
const KANBAN_METRICS = {
	sectionWidth: SCHEMA_DEFAULTS.sectionWidth,
	padding: SCHEMA_DEFAULTS.padding,
	titleInset: 20,
	columnGap: 5,
	titleRow: 25,
	cardInset: 15,
	cardGap: 5,
	wrapInset: 35,
	minWrap: 1,
	labelInset: 10,
	iconGap: 6,
	cardPadY: 10,
	stackEnd: 30,
	stackMin: 50,
	radius: 5,
	barInsetX: 2,
	barInsetY: 2,
	barWidth: 4,
	stroke: 1
};
/** The axis each length is converted along (`fromPx`). */
const METRIC_AXIS = {
	sectionWidth: "x",
	padding: "x",
	titleInset: "x",
	columnGap: "x",
	titleRow: "y",
	cardInset: "x",
	cardGap: "y",
	wrapInset: "x",
	minWrap: "x",
	labelInset: "x",
	iconGap: "x",
	cardPadY: "y",
	stackEnd: "y",
	stackMin: "y",
	radius: "x",
	barInsetX: "x",
	barInsetY: "y",
	barWidth: "x",
	stroke: "x"
};
/** The keys of `KanbanLengths`, the ones a px table converts. */
const LENGTH_KEYS = Object.keys(KANBAN_METRICS).filter((k) => k !== "sectionWidth" && k !== "padding");
/**
* The lengths in cells, for the text output (#466): v12's px values scaled to cells would put
* labels on the borders, so cells have their own (as sequence's cell column, D108). A border
* takes a cell: a column is `┌─ title ─┐` (the title on its top border, a rule and a space
* either side), its cards one cell in from its sides and stacked with no row between, each
* card's text one space in from its border, and nothing between the last card and the column's
* bottom border. `sectionWidth` and `padding` are the config's px values, converted.
*/
const KANBAN_CELL_METRICS = {
	titleInset: 6,
	columnGap: 1,
	titleRow: 1,
	cardInset: 4,
	cardGap: 0,
	wrapInset: 8,
	minWrap: 1,
	labelInset: 2,
	iconGap: 0,
	cardPadY: 1,
	stackEnd: 2,
	stackMin: 3,
	radius: 0,
	barInsetX: 0,
	barInsetY: 0,
	barWidth: 1,
	stroke: 0
};
const PX_META_ROW = {
	grow: .5,
	lift: .25
};
/** In cells the row is a row of its own, under the title and inside the card's border. */
const CELL_META_ROW = {
	grow: 1,
	lift: 0
};
/**
* A ticket and an assignee that do not fit side by side go on rows of their own, the ticket's
* above the assignee's, in every profile (D647; v12 drew them over each other). The two rows are
* rows of their own as in cells: the card grows by both in full and the title stays
* `cardPadY` below its top, so the card holds them.
*/
const STACKED_META_ROW = {
	grow: 1,
	lift: 0
};
/** The text output's (`units.id === 'cell'`). */
const CELL_UNITS = {
	lengths: KANBAN_CELL_METRICS,
	meta: CELL_META_ROW
};
/**
* The largest length `kanban` config may set, in px. Far past any real board, and low enough
* that the sums of the layout stay finite.
*/
const MAX_LENGTH = 1e4;
/**
* The least `W`, px: the width at which card labels still wrap at `minWrap` (and so cards,
* `W − cardInset` wide, are wider than 0).
*/
const MIN_SECTION_WIDTH = KANBAN_METRICS.wrapInset + KANBAN_METRICS.minWrap;
/**
* `kanban.sectionWidth` and `kanban.padding`, px. A number, or a whole numeric string as v12
* takes it, from 0 to `MAX_LENGTH`; a `sectionWidth` of 0 is the default with no warning, as
* v12's `sectionWidth || 200`. A `sectionWidth` above 0 and below `MIN_SECTION_WIDTH` is raised
* to it, and anything else is the default, each with one `KANBAN_CONFIG_IGNORED`.
*/
function configLengths(config = {}, warn) {
	const ignored = (key, why, using) => warn?.({
		code: KANBAN_CONFIG_IGNORED,
		message: `Ignored kanban.${key}: ${why}; using ${using}`,
		path: `kanban.${key}`
	});
	const read = (key) => {
		const value = config[key];
		const fallback = KANBAN_METRICS[key];
		const n = typeof value === "string" && NUMERIC.test(value) ? Number(value) : value;
		if (typeof n === "number" && Number.isFinite(n) && n >= 0 && n <= 1e4) {
			if (key !== "sectionWidth") return n;
			if (n === 0) return fallback;
			if (n >= MIN_SECTION_WIDTH) return n;
			ignored(key, `a column narrower than ${MIN_SECTION_WIDTH} px leaves its cards no width`, MIN_SECTION_WIDTH);
			return MIN_SECTION_WIDTH;
		}
		if (value !== void 0) ignored(key, `it is not a number from 0 to ${MAX_LENGTH}`, fallback);
		return fallback;
	};
	return {
		sectionWidth: read("sectionWidth"),
		padding: read("padding")
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/layout/layout.js
/** The lengths and ticket row of a profile: cells have their own (#466); px converts the table. */
function unitsOf(units) {
	if (units.id === "cell") return CELL_UNITS;
	const lengths = {};
	for (const key of LENGTH_KEYS) lengths[key] = fromPx(units, KANBAN_METRICS[key], METRIC_AXIS[key]);
	lengths.minWrap = fromPx(units, KANBAN_METRICS.minWrap, "x", KANBAN_METRICS.minWrap);
	return {
		lengths,
		meta: PX_META_ROW
	};
}
/**
* `W` in the render's units: the config's, at least what leaves card labels `minWrap` to wrap
* at. In px that least is `MIN_SECTION_WIDTH`, which `configLengths` already raised to; in
* cells it is wider than 36 px converts to, so a raise there is its own `KANBAN_CONFIG_IGNORED`
* in place of `configLengths`' one (pitfall 22: one warning per render, naming what is drawn).
*/
function sectionWidthOf(ctx, lengths, asked, warnings) {
	const width = fromPx(ctx.units, asked, "x");
	const least = lengths.wrapInset + lengths.minWrap;
	if (width >= least) return width;
	const path = "kanban.sectionWidth";
	const at = warnings.findIndex((w) => w.path === path);
	const px = least * ctx.units.pxPerUnit.x;
	const warning = {
		code: KANBAN_CONFIG_IGNORED,
		message: `Ignored kanban.sectionWidth: a column narrower than ${least} ${ctx.units.id === "cell" ? "cells" : "px"} (${px} px) leaves its cards no width; using ${least}`,
		path
	};
	if (at < 0) warnings.unshift(warning);
	else warnings[at] = warning;
	return least;
}
function envOf(ctx) {
	const warnings = [];
	const config = configLengths(ctx.config.kanban ?? {}, (w) => warnings.push(w));
	const convert = (px, axis) => fromPx(ctx.units, px, axis);
	const { lengths, meta } = unitsOf(ctx.units);
	const sectionWidth = sectionWidthOf(ctx, lengths, config.sectionWidth, warnings);
	for (const w of warnings) ctx.warn(w);
	const font = {
		family: ctx.theme.value("fontFamily"),
		size: ctx.theme.number("fontSize"),
		weight: 400
	};
	const measure = (text, wrap, markdown, role) => {
		if (text === void 0) return void 0;
		const source = readLabel(text, { markdown }, ctx);
		const label = layoutLabel(source.text, font, wrap, ctx.measurer, {
			...source,
			...ctx.inline ? { inline: ctx.inline } : {},
			...role ? { role } : {}
		});
		return label.lines.length === 0 ? void 0 : label;
	};
	const probe = measure("M", sectionWidth - lengths.titleInset);
	const line = heightOf(probe);
	return {
		lengths,
		meta,
		sectionWidth,
		padding: convert(config.padding, "x"),
		font,
		drawIcons: ctx.units.id !== "cell",
		iconSize: line,
		iconMinTitle: probe?.width ?? lengths.minWrap,
		titleRoom: Math.max(0, lengths.titleRow - line),
		measure
	};
}
const placed = (text, x, y) => ({
	x,
	y,
	width: text.width,
	height: text.height,
	text
});
const heightOf = (label) => label?.height ?? 0;
/**
* Measures an item's title together with its icon slot (D816). When `room` holds a one-line
* square icon, `iconGap` and at least one probe character of title, the icon sits beside the
* title and the title wraps in the remaining width; in a very narrow box it stacks above the
* title and shrinks to fit `room` so neither overflows.
*/
function measureHeader(env, source, room, role) {
	if (!env.drawIcons || source.icon === void 0) {
		const title = env.measure(source.title, room, source.markdown, role);
		return {
			...title ? { title } : {},
			height: heightOf(title)
		};
	}
	const { iconGap } = env.lengths;
	const slot = env.iconSize + iconGap;
	const beside = room >= slot + env.iconMinTitle;
	const size = beside ? env.iconSize : Math.min(env.iconSize, room);
	const title = env.measure(source.title, beside ? room - slot : room, source.markdown, role);
	let height = size;
	if (title) height = beside ? Math.max(title.height, size) : size + iconGap + title.height;
	return {
		...title ? { title } : {},
		icon: {
			size,
			reference: source.icon,
			beside
		},
		height
	};
}
/** Places a measured header left-aligned at `anchor` or centred on `anchor`, starting at `y`. */
function placeHeader(header, anchor, y, iconGap, align) {
	const start = (width) => align === "centre" ? anchor - width / 2 : anchor;
	if (!header.icon) return header.title ? { title: placed(header.title, start(header.title.width), y) } : {};
	const { size, reference, beside } = header.icon;
	if (!header.title) return { icon: {
		x: start(size),
		y,
		width: size,
		height: size,
		reference
	} };
	if (beside) {
		const iconX = start(size + iconGap + header.title.width);
		return {
			icon: {
				x: iconX,
				y,
				width: size,
				height: size,
				reference
			},
			title: placed(header.title, iconX + size + iconGap, y)
		};
	}
	return {
		icon: {
			x: start(size),
			y,
			width: size,
			height: size,
			reference
		},
		title: placed(header.title, start(header.title.width), y + size + iconGap)
	};
}
/** One card, its top at `top`, centred on `centre`. */
function cardOf$1(env, source, column, index, centre, top) {
	const { lengths } = env;
	const wrap = env.sectionWidth - lengths.wrapInset;
	const header = measureHeader(env, source, wrap, "node");
	const ticket = env.measure(source.ticket, wrap, void 0, "node");
	const assignee = env.measure(source.assigned, wrap, void 0, "node");
	const width = env.sectionWidth - lengths.cardInset;
	const left = centre - width / 2;
	const stacked = ticket !== void 0 && assignee !== void 0 && ticket.width + assignee.width >= width - 2 * lengths.labelInset;
	const meta = stacked ? STACKED_META_ROW : env.meta;
	const metaRow = stacked ? heightOf(ticket) + heightOf(assignee) : Math.max(heightOf(ticket), heightOf(assignee));
	const height = header.height + 2 * lengths.cardPadY + metaRow * meta.grow;
	const titleTop = top + lengths.cardPadY - metaRow * meta.lift;
	const metaTop = titleTop + header.height;
	const bar = source.priority !== void 0 && isBarPriority(source.priority) ? {
		x: left + lengths.barInsetX,
		y1: top + lengths.barInsetY,
		y2: top + height - lengths.barInsetY,
		width: lengths.barWidth,
		priority: source.priority
	} : void 0;
	return {
		ast: source.ast,
		column,
		index,
		x: left,
		y: top,
		width,
		height,
		...placeHeader(header, left + lengths.labelInset, titleTop, lengths.iconGap, "left"),
		...ticket ? { ticket: placed(ticket, left + lengths.labelInset, metaTop) } : {},
		...assignee ? { assignee: placed(assignee, left + width - lengths.labelInset - assignee.width, stacked ? metaTop + heightOf(ticket) : metaTop) } : {},
		...bar ? { bar } : {}
	};
}
function layoutKanban(input, ctx) {
	const env = envOf(ctx);
	const { lengths, sectionWidth: W } = env;
	const top = -1.5 * W;
	const headers = input.columns.map((c) => measureHeader(env, c, W - lengths.titleInset, "group"));
	const titleRow = Math.max(lengths.titleRow, ...headers.map((h) => h.height + env.titleRoom));
	const columns = [];
	const cards = [];
	let ordinal = 0;
	input.columns.forEach((source, k) => {
		ordinal++;
		const left = W / 2 + k * (W + lengths.columnGap);
		const centre = left + W / 2;
		const stackTop = top + titleRow;
		let y = stackTop;
		source.cards.forEach((card, i) => {
			const laid = cardOf$1(env, card, k, i, centre, y);
			cards.push(laid);
			y += laid.height + lengths.cardGap;
		});
		columns.push({
			ast: source.ast,
			ordinal,
			x: left,
			y: top,
			width: W,
			height: Math.max(y - stackTop + lengths.stackEnd, lengths.stackMin) + titleRow - lengths.titleRow,
			...placeHeader(headers[k], centre, top, lengths.iconGap, "centre")
		});
	});
	const stroke = lengths.stroke;
	const columnStroke = ctx.units.id === "cell" ? stroke : ctx.theme.number("kanbanColumnStrokeWidth");
	return {
		units: ctx.units.id,
		font: env.font,
		sectionWidth: W,
		titleRow,
		radius: lengths.radius,
		stroke,
		columnStroke,
		columns,
		cards,
		bounds: growRect(unionRects(drawnRects({
			columns,
			cards,
			stroke,
			columnStroke
		})), env.padding)
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/layout/adapter.js
/** The item's label, and its mark when it was written as a markdown string (D712). */
const labelOf = (item) => item.markdown ? {
	title: item.label,
	markdown: true
} : { title: item.label };
/** The item's trimmed icon reference, omitted when absent or blank (D816). */
const iconOf = (item) => {
	const icon = item.icon?.trim();
	return icon ? { icon } : {};
};
function cardOf(item) {
	return {
		ast: item.ast,
		...labelOf(item),
		...iconOf(item),
		...item.ticket === void 0 ? {} : { ticket: item.ticket },
		...item.assigned === void 0 ? {} : { assigned: item.assigned },
		...item.priority !== void 0 && item.priorityKind !== "other" ? { priority: item.priority } : {}
	};
}
function kanbanLayoutInput(model) {
	const columns = [];
	for (const column of model.columns) {
		const item = model.items[column.item];
		if (!item) continue;
		const cards = [];
		for (const k of column.cards) {
			const card = model.items[k];
			if (card) cards.push(cardOf(card));
		}
		columns.push({
			ast: item.ast,
			...labelOf(item),
			...iconOf(item),
			cards
		});
	}
	return { columns };
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/render/priority.js
/** The characters of a value the warning shows (a non-string priority can be a long list). */
const SHOWN = 60;
/**
* One `KANBAN_PRIORITY` per render (D375, as D226) naming each card priority that is none of
* `Very High`, `High`, `Medium`, `Low` and `Very Low`, once, in board order. A value that is not
* a YAML string (`priorityKind: 'other'`) is never one of them and is named as written.
* A column's priority is not drawn and not checked (D376).
*/
function priorityWarning(cards) {
	const values = /* @__PURE__ */ new Map();
	for (const card of cards) {
		const p = card.priority;
		if (p === void 0 || card.priorityKind !== "other" && isKnownPriority(p)) continue;
		let ids = values.get(p);
		if (!ids) values.set(p, ids = []);
		ids.push(card.ast);
	}
	if (values.size === 0) return void 0;
	const names = [...values.keys()].map((v) => JSON.stringify(v.slice(0, SHOWN))).join(", ");
	return {
		code: KANBAN_PRIORITY,
		message: `Kanban priority ${names} is not drawn: use Very High, High, Medium, Low or Very Low (case-sensitive).`,
		astIds: [...values.values()].flat()
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/model.js
/**
* The items in board order: each column, then its cards (D855), as v12's `getData()` listed
* them for columns with distinct ids.
*/
function kanbanBoardOrder(model) {
	const out = [];
	for (const column of model.columns) for (const k of [column.item, ...column.cards]) {
		const item = model.items[k];
		if (item) out.push(item);
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/render/links.js
/** Ticket links (D377): the URL a card's ticket links to, checked before it is drawn. */
/** The placeholder v12 replaces in `kanban.ticketBaseUrl`. */
const PLACEHOLDER = "#TICKET#";
/**
* The tags a plain label draws as formatting (D710), and `<br>`, written as core's label layout
* reads a tag: any case, attributes allowed. A ticket links by its text without them (D712).
*/
const RE_DRAWN_TAG = /<\/?(?:b|strong|i|em|u|ins|s|strike|del|sub|sup|br)(?:\s[^<>]*)?\/?>/gi;
/**
* The link of a card's ticket: `kanban.ticketBaseUrl` with its first `#TICKET#` replaced by the
* ticket (a function replacer, so `$&` and the other `$` patterns in a ticket are literal; not
* percent-encoded, as in v12), passed through `checkUrl`. The ticket's drawn tags are left out,
* so `<b>T-1</b>` links to `…T-1` (D712; v12 put them in the URL as written); everything else
* goes in as written. Undefined without a ticket or a base URL, or when the URL is refused
* (`checkUrl` then adds `URL_REFUSED`).
*/
function ticketUrl(ticket, ctx) {
	const base = ctx.config.kanban?.ticketBaseUrl;
	const text = ticket?.replace(RE_DRAWN_TAG, "");
	if (!text || typeof base !== "string" || base === "") return void 0;
	return checkUrl(base.replace(PLACEHOLDER, () => text), ctx);
}
export { layoutKanban as a, KANBAN_DECORATION_BEFORE_ITEM as c, kanbanLayoutInput as i, KANBAN_ITEM_WITHOUT_COLUMN as l, kanbanBoardOrder as n, kanbanConfigDefaults as o, priorityWarning as r, KANBAN_DATA_EMPTY as s, ticketUrl as t, KANBAN_SHAPE as u };
