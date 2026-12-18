import { t as asciiOptions } from "./options-6d24d0e6.js";
import { t as cellMeasurer } from "./measurer-004ea04d.js";
import { t as cellProfile } from "./units-eeef7aa2.js";
import { a as layoutKanban, i as kanbanLayoutInput, n as kanbanBoardOrder, r as priorityWarning, t as ticketUrl } from "./links-25a83f1b.js";
import { i as armOf, o as glyphFor, r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { O as losesLabelStyle, d as finish, f as glyphSetOf, k as markRuns, u as droppedFeatures } from "./diagram-37dcaef0.js";
import { a as cls } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/ascii/draw.js
/** The tag a priority puts on a card's top border in the `ascii` charset, in brackets. */
const PRIORITY_TAGS = {
	"Very High": "!!",
	High: "!",
	Low: "-",
	"Very Low": "--"
};
const HEAVY = /* @__PURE__ */ new Set(["Very High", "High"]);
/** A box's corner and a border's rule are a cell each; so is the space beside a border title. */
const CORNER = 1;
const RULE = 1;
const BESIDE = 1;
/**
* Every layout value in cells is a whole cell or a half (`W / 2` for an odd `W`) from the
* bounds' corner, so `floor` is exact; the slack keeps a sum that comes out a hair under a whole
* cell in floating point on that cell rather than the one before.
*/
const SLACK = 1e-9;
/** Layout units to a text cell, counted from the bounds' corner. */
const at = (v, origin) => Math.floor(v - origin + SLACK);
function cellRect(r, layout) {
	const x = at(r.x, layout.bounds.x);
	const y = at(r.y, layout.bounds.y);
	return {
		x,
		y,
		width: at(r.x + r.width, layout.bounds.x) - x,
		height: at(r.y + r.height, layout.bounds.y) - y
	};
}
/**
* Writes a label's lines from its box's top-left cell, as `align` says. A list (bullets) stays a
* left-aligned block at its indents whatever `align` is.
*/
function writeLabel(canvas, label, x, y, glyphs, align) {
	const { text } = label;
	text.lines.forEach((runs, i) => {
		let line = runs.map((r) => r.text).join("");
		if (glyphs.name === "ascii" && text.left) line = line.replace(/^(\s*)[•◦]/, "$1-");
		const width = text.widths[i] ?? 0;
		let lineX = x + (text.indents[i] ?? 0);
		if (!text.left && align === "right") lineX = x + text.width - width;
		else if (!text.left && typeof align === "object") lineX = x + Math.floor((align.centre - width) / 2);
		drawText(canvas, lineX, y + i, line);
		const owners = canvas.ownership;
		if (owners) markRuns(owners.mark.bind(owners), lineX, y + i, runs);
	});
}
/** A card's left edge in its priority's stroke, corners included, and its `ascii` tag. */
function priorityEdge(canvas, glyphs, r, priority) {
	const heavy = HEAVY.has(priority);
	const bottom = r.y + r.height - 1;
	const side = heavy ? glyphs.thick.v : glyphs.dotted.v;
	for (let j = r.y + 1; j < bottom; j++) canvas.set(r.x, j, side);
	if (heavy && glyphs.name === "unicode") {
		canvas.set(r.x, r.y, glyphFor(armOf(2, 2) | armOf(1, 1), glyphs));
		canvas.set(r.x, bottom, glyphFor(armOf(0, 2) | armOf(1, 1), glyphs));
	}
	if (glyphs.name !== "ascii") return;
	const tag = `[${PRIORITY_TAGS[priority]}]`;
	const room = r.width - 2;
	if (room >= tag.length + 2) drawText(canvas, r.x + CORNER + RULE, r.y, tag);
	else if (room >= tag.length) drawText(canvas, r.x + CORNER, r.y, tag);
}
/**
* Draws a cell layout: `\n` line ends, no trailing spaces, the empty margin around the drawing
* trimmed. An empty board is the empty string.
*/
function drawKanban(layout, glyphs, styleCells) {
	const canvas = new Canvas(0, 0, styleCells);
	const ox = layout.bounds.x;
	const oy = layout.bounds.y;
	for (const column of layout.columns) drawBox(canvas, glyphs, cellRect(column, layout));
	for (const card of layout.cards) {
		const r = cellRect(card, layout);
		drawBox(canvas, glyphs, r);
		if (card.bar) priorityEdge(canvas, glyphs, r, card.bar.priority);
	}
	for (const column of layout.columns) {
		const { title } = column;
		if (!title) continue;
		const r = cellRect(column, layout);
		const y = at(title.y, oy);
		const first = title.text.widths[0] ?? 0;
		const x = title.text.left ? at(title.x, ox) : r.x + Math.floor((r.width - first) / 2);
		if (y === r.y) {
			canvas.set(x - BESIDE, y, " ");
			canvas.set(x + first, y, " ");
		}
		if (title.text.left) writeLabel(canvas, title, x, y, glyphs, "left");
		else writeLabel(canvas, title, r.x, y, glyphs, { centre: r.width });
	}
	for (const card of layout.cards) for (const [label, align] of [
		[card.title, "left"],
		[card.ticket, "left"],
		[card.assignee, "right"]
	]) if (label) writeLabel(canvas, label, at(label.x, ox), at(label.y, oy), glyphs, align);
	return finish(canvas, void 0);
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/ascii/warnings.js
const WHAT = {
	style: "classes (:::)",
	emphasis: "support for some inline label styles",
	link: "ticket links (kanban.ticketBaseUrl)",
	icon: "icons (::icon() and @{ icon })",
	accessibility: "accTitle and accDescr"
};
const STATEMENTS = { accessibility: ["AccTitle", "AccDescr"] };
/**
* The warnings for one drawing: the items the SVG gives a class, those whose text is bold or
* italic, the cards whose ticket the SVG links, and a title or description the SVG writes. The
* link check runs as in SVG, but its `URL_REFUSED` is not repeated: text draws no link either
* way.
*/
function asciiWarnings(model, layout, ctx, ast, styledOutput = false) {
	const acc = model.accTitle.trim() !== "" || model.accDescr.trim() !== "";
	const dropped = droppedFeatures(WHAT, acc ? STATEMENTS : {});
	if (acc) dropped.add("accessibility");
	const drawnAs = /* @__PURE__ */ new Map();
	for (const c of layout.columns) drawnAs.set(c.ast, { labels: [c.title] });
	for (const c of layout.cards) drawnAs.set(c.ast, {
		labels: [
			c.title,
			c.ticket,
			c.assignee
		],
		...c.ticket ? { ticket: c.ticket } : {}
	});
	const refused = [];
	const linkCtx = {
		...ctx,
		warn: (w) => void refused.push(w)
	};
	for (const item of kanbanBoardOrder(model)) {
		const drawn = drawnAs.get(item.ast);
		if (!drawn) continue;
		if (cls(item.classes) !== "") dropped.add("style", item.ast);
		if (drawn.labels.some((l) => losesLabelStyle(l?.text, styledOutput))) dropped.add("emphasis", item.ast);
		if (drawn.ticket && ticketUrl(item.ticket, linkCtx)) dropped.add("link", item.ast);
		if (item.icon !== void 0 && item.icon.trim() !== "") dropped.add("icon", item.ast);
	}
	return dropped.warnings(ast);
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/ascii.js
/**
* Lays a board out in cells: the cell measurer and the cell profile (`ascii.padding`), whatever
* `ctx` carries.
*/
function layoutAscii(model, ctx) {
	const { padding } = asciiOptions(ctx.config);
	return layoutKanban(kanbanLayoutInput(model), {
		...ctx,
		measurer: cellMeasurer,
		units: cellProfile(padding)
	});
}
/**
* The kanban `ascii` hook (DESIGN §12.1): the board as text, `\n` line ends, no trailing spaces.
* Warns as the SVG renderer does for a priority it does not draw (`KANBAN_PRIORITY`, D375), and
* once per feature kind it drops (D82). A layout not in cells is redone with `layoutAscii`.
*/
function ascii(model, layout, ctx) {
	const laid = layout.units === "cell" ? layout : layoutAscii(model, ctx);
	const glyphs = glyphSetOf(ctx.config);
	const items = new Map(model.items.map((item) => [item.ast, item]));
	const priority = priorityWarning(laid.cards.flatMap((c) => items.get(c.ast) ?? []));
	if (priority) ctx.warn(priority);
	for (const w of asciiWarnings(model, laid, ctx, ctx.ast, Boolean(ctx.styleCells))) ctx.warn(w);
	return drawKanban(laid, glyphs, ctx.styleCells);
}
export { ascii };
