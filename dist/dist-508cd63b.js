import { d as resolveLimits } from "./limits-ae4e8715.js";
import { a as treeViewUseMaxWidth, d as highlighted, i as treeViewOptions, n as isBuiltinIcon, o as treeViewConfigDefaults, r as resolveIcon, s as parseTreeView } from "./icons-9c4dda61.js";
import { t as RectUnion } from "./bounds-e361c249.js";
import { t as decodeEntities } from "./entities-03bb0fcb.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { l as Style } from "./table-5029bc73.js";
import { t as growRect } from "./rect-869d5246.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { s as openSvgRoot } from "./document-186fb429.js";
import { n as pathBuilder, o as translate } from "./path-ffe3e0d9.js";
import { r as writeFragment } from "./writer-da0da626.js";
import { n as warnIconsNotRendered } from "./icons-d9bc5d02.js";
import { t as scaledUnknownIcon } from "./unknown-icon-473b5e31.js";
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/layout/metrics.js
/**
* The treeView layout's px constants (spec #518 T3, pitfall 13): v12 `renderer.ts`'s fixed
* lengths. No other file in `layout/` writes a length literal
* (`packages/conformance/src/treeview-layout-literals.spec.ts`); every other length comes from
* the `treeView` config, the theme (the label size, `treeViewLabelFontSize`, #575) or the
* measurer.
*/
const TREEVIEW_METRICS = {
	icon: 14,
	iconGap: 4,
	descriptionGap: 16,
	highlightInset: 1,
	highlightRadius: 3,
	highlightOverhang: 8,
	highlightSlack: 2,
	highlightStroke: 1
};
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/layout/extent.js
/**
* The extents of what a treeView layout draws, which its bounds cover (D224). The invariants
* work them out on their own (`invariants.ts`), so a missed extent here fails them.
*/
/** A text's extent: `width` from its `x`, `height` around its `y`. */
function textBox(t) {
	return {
		x: t.x,
		y: t.y - t.height / 2,
		width: t.width,
		height: t.height
	};
}
/** A line's extent with its stroke (butt caps: `thickness` across it, none past its ends). */
function lineBox(l, thickness) {
	const half = thickness / 2;
	const x = Math.min(l.x1, l.x2);
	const y = Math.min(l.y1, l.y2);
	return l.y1 === l.y2 ? {
		x,
		y: y - half,
		width: Math.abs(l.x2 - l.x1),
		height: thickness
	} : {
		x: x - half,
		y,
		width: thickness,
		height: Math.abs(l.y2 - l.y1)
	};
}
/** What a row draws: its label, icon, description and highlight box (with its stroke). */
function rowExtents(r) {
	const out = [textBox(r.label)];
	if (r.icon) out.push(r.icon.box);
	if (r.description) out.push(textBox(r.description));
	if (r.highlight) out.push(growRect(r.highlight.box, TREEVIEW_METRICS.highlightStroke / 2));
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/layout/layout.js
/** For a layout run without a `warn` sink (unit tests, the invariants). */
const ignoreWarning = () => void 0;
/**
* What the label rule may read in a plain name (#1368), besides markdown: a tag, a written `\n`
* (a backslash), a line break. A plain name without them is drawn as written.
*/
const RE_READ = /[<\\\n\r]/;
/**
* A name the label rule reads nothing in, in either mode (when it also holds no `](`): no tag,
* backslash or line break, no emphasis or code mark and no list marker at its start. It is drawn
* as written without asking the handler (and gives no warning, which needs an emphasis or link).
*/
const RE_NOTHING_READ = /^(?!\s*[-+*]\s)[^<\\\n\r*_`]*$/;
const nothingRead = (name) => RE_NOTHING_READ.test(name) && !name.includes("](");
/** v12's virtual root row (`db.ts`: name `/`, a directory). */
const ROOT = {
	name: "/",
	directory: true
};
/** Lays out a treeView diagram in px. */
function layoutTreeView(model, ctx) {
	const frame = frameOf(ctx);
	const { rows, parents } = placeRows(model, frame);
	const lines = connect(rows, parents, frame.config);
	let width = 0;
	for (const r of rows) width = Math.max(width, r.box.x + r.box.width);
	width = addDescriptions(rows, frame, width);
	width = addHighlights(rows, width);
	const last = rows[rows.length - 1].box;
	const height = last.y + last.height;
	const { lineThickness } = frame.config;
	return {
		rows,
		lines,
		lineThickness,
		width,
		height,
		bounds: boundsOf(rows, lines, lineThickness, width, height)
	};
}
function frameOf(ctx) {
	const font = labelFont(ctx);
	const { ascent, descent } = ctx.measurer.metrics(font);
	const lineHeight = ascent + descent;
	const measure = (written, f, style) => {
		const text = decodeEntities(written);
		return {
			text,
			font: f,
			style,
			x: 0,
			y: 0,
			width: text === "" ? 0 : ctx.measurer.width(text, f, style),
			height: text === "" ? 0 : lineHeight
		};
	};
	const bold = {
		...font,
		weight: 700
	};
	const read = {
		config: ctx.config,
		warn: ctx.warn ?? ignoreWarning,
		...ctx.inline ? { inline: ctx.inline } : {}
	};
	const label = (name, directory, markdown) => {
		const f = directory ? bold : font;
		const style = directory ? Style.Bold : 0;
		if (!markdown && nothingRead(name)) return measure(name, f, style);
		const source = readLabel(markdown ? name.slice(1, -1) : name, { markdown }, read);
		if (source.markup === "plain" && !RE_READ.test(name)) return measure(name, f, style);
		const laid = layoutLabel(source.text, f, 1e400, ctx.measurer, {
			...source,
			style,
			inline: ctx.inline
		});
		const text = decodeEntities(name);
		const run = asWritten(laid, text, style);
		if (run === void 0) return runsText(laid, f, style, lineHeight);
		return run.text === text && text !== "" ? {
			text,
			font: f,
			style,
			x: 0,
			y: 0,
			width: run.width,
			height: lineHeight
		} : measure(name, f, style);
	};
	return {
		config: treeViewOptions(ctx.config.treeView, ctx.warn),
		measure,
		label,
		font,
		bold
	};
}
/**
* The one run of `laid` when the label rule read nothing in `text` (the name, its entities
* decoded): one line of one run in the base style whose text is `text` with its blank runs as
* one blank and none at its ends, as the label layout keeps it. Else undefined: a tag, a
* markdown string or a line break changed what is drawn.
*/
function asWritten(laid, text, style) {
	if (laid.lines.length > 1) return void 0;
	const line = laid.lines[0] ?? [];
	if (line.length > 1) return void 0;
	const run = line[0] ?? {
		text: "",
		width: 0,
		style
	};
	if (run.style !== style || run.kind === "box" || run.link) return void 0;
	return run.text === text.replace(/[ \t]+/g, " ").trim() ? run : void 0;
}
/**
* A label drawn as lines of runs. Its first line is as high as a plain label (`line`, the
* font's ascent and descent), and each line after it adds the label layout's line height, so
* the row grows by a line per line and a one-line label's row keeps a plain row's height.
*/
function runsText(laid, font, style, line) {
	const lines = laid.lines.length;
	const height = laid.baselines ? laid.height : line + (lines - 1) * laid.lineHeight;
	return {
		text: laid.lines.map((l) => l.map((r) => r.text).join("")).join("\n"),
		font,
		style,
		x: 0,
		y: 0,
		width: laid.width,
		height: lines === 0 ? 0 : height,
		runs: laid
	};
}
/**
* The rows, stacked from y = 0 in preorder from the root row (v12 `positionLabel`): each at
* `depth × (rowIndent + paddingX)`, `label + 2 × paddingY` high, its icon (if any) in the slot
* before the label.
*/
function placeRows(model, frame) {
	const { config } = frame;
	const { rowIndent, paddingX, paddingY } = config;
	const rows = [];
	const parents = [];
	const todo = [[void 0, -1]];
	let top = 0;
	while (todo.length > 0) {
		const [node, parent] = todo.pop();
		const { name, directory } = node ?? ROOT;
		const depth = parent < 0 ? 0 : rows[parent].depth + 1;
		const indent = depth * (rowIndent + paddingX);
		const icon = resolveIcon(node ?? ROOT, config);
		const slot = icon === void 0 ? 0 : TREEVIEW_METRICS.icon + TREEVIEW_METRICS.iconGap;
		const label = frame.label(name, directory, node?.markdown === true);
		const height = label.height + 2 * paddingY;
		const index = rows.length;
		rows.push({
			...node ? { node } : {},
			depth,
			text: name,
			directory,
			box: {
				x: indent,
				y: top,
				width: label.width + 2 * paddingX + slot,
				height
			},
			label: {
				...label,
				x: indent + paddingX + slot,
				y: top + height / 2
			},
			...icon === void 0 ? {} : { icon: {
				name: icon,
				box: {
					x: indent + paddingX,
					y: top + paddingY,
					width: TREEVIEW_METRICS.icon,
					height: TREEVIEW_METRICS.icon
				}
			} }
		});
		parents.push(parent);
		top += height;
		const children = node ? node.children : model.roots;
		for (let i = children.length - 1; i >= 0; i--) todo.push([children[i], index]);
	}
	return {
		rows,
		parents
	};
}
/**
* The connectors in v12's drawing order (`drawTree`'s recursion): a row's branch as it is
* placed, from its parent's stem at `indent - rowIndent` to its indent at its centre (none into
* the root row, D482); a parent's stem once its subtree is done, from its row's bottom to its
* last child's centre plus half the line.
*/
function connect(rows, parents, config) {
	const { rowIndent, paddingX, lineThickness } = config;
	const lastChild = /* @__PURE__ */ new Map();
	parents.forEach((p, i) => {
		if (p >= 0) lastChild.set(p, i);
	});
	const lines = [];
	const stem = (p) => {
		const last = lastChild.get(p);
		if (last === void 0) return;
		const parent = rows[p].box;
		const child = rows[last].box;
		const x = parent.x + paddingX;
		const y2 = child.y + child.height / 2 + lineThickness / 2;
		lines.push({
			kind: "stem",
			row: p,
			x1: x,
			y1: parent.y + parent.height,
			x2: x,
			y2
		});
	};
	const open = [];
	rows.forEach((r, i) => {
		while (open.length > 0 && open[open.length - 1] !== parents[i]) stem(open.pop());
		open.push(i);
		if (i === 0) return;
		const y = r.box.y + r.box.height / 2;
		lines.push({
			kind: "branch",
			row: i,
			x1: r.box.x - rowIndent,
			y1: y,
			x2: r.box.x,
			y2: y
		});
	});
	while (open.length > 0) stem(open.pop());
	return lines;
}
/**
* The description column (v12's phase 2): `descriptionGap` past every label's right edge, the
* root row's included; each description italic at its row's centre. Returns the width, grown
* to each description's end plus `paddingX`.
*/
function addDescriptions(rows, frame, width) {
	if (!rows.some((r) => r.node?.description !== void 0)) return width;
	let right = -1e400;
	for (const r of rows) right = Math.max(right, r.label.x + r.label.width);
	const x = right + TREEVIEW_METRICS.descriptionGap;
	let out = width;
	rows.forEach((r, i) => {
		const text = r.node?.description;
		if (text === void 0) return;
		const d = frame.measure(text, frame.font, Style.Italic);
		rows[i] = {
			...r,
			description: {
				...d,
				x,
				y: r.label.y
			}
		};
		out = Math.max(out, x + d.width + frame.config.paddingX);
	});
	return out;
}
/**
* The highlight boxes (v12's phase 3), in preorder: from the row's indent (v12's code; the spec
* says the label's x) to `highlightOverhang` past the width so far, which then covers the box
* plus `highlightSlack`, so each later box is 10 px wider than the one before (v12, GAPS T3).
* Returns the width.
*/
function addHighlights(rows, width) {
	let out = width;
	rows.forEach((r, i) => {
		if (!highlighted(r.node)) return;
		const w = out - r.box.x + TREEVIEW_METRICS.highlightOverhang;
		const box = {
			x: r.box.x,
			y: r.box.y + TREEVIEW_METRICS.highlightInset,
			width: w,
			height: Math.max(0, r.box.height - 2 * TREEVIEW_METRICS.highlightInset)
		};
		rows[i] = {
			...r,
			highlight: {
				box,
				radius: TREEVIEW_METRICS.highlightRadius
			}
		};
		out = Math.max(out, box.x + w + TREEVIEW_METRICS.highlightSlack);
	});
	return out;
}
/** v12's viewBox, grown to cover everything drawn (D224). */
function boundsOf(rows, lines, thickness, width, height) {
	const box = new RectUnion();
	box.add({
		x: 0 - thickness / 2,
		y: 0,
		width,
		height
	});
	for (const r of rows) for (const e of rowExtents(r)) box.add(e);
	for (const l of lines) box.add(lineBox(l, thickness));
	return box.rect();
}
/**
* The label font: `fontFamily` at `treeViewLabelFontSize`, normal weight; the one place the
* label size is read (pitfall 16). The theme reads a `length` in px: v12's `16px` and a bare
* number are px, and a value in other units (`1em`, `12pt`) is not a length, so the theme keeps
* its own (core's `length` kind, as every diagram's sizes; GAPS T4).
*/
function labelFont(ctx) {
	return {
		family: ctx.theme.value("fontFamily"),
		size: ctx.theme.number("treeViewLabelFontSize"),
		weight: 400
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/parser/detect.js
/**
* TreeView detection (`/^\s*treeView(?:-beta|(?![\w-]))/` after the front matter, with
* directives and `%%` comments removed, case-sensitive, D946). Bare `treeView` requires a
* word/hyphen boundary so `treeViews` is not detected; `treeView-beta` keeps v12's prefix match
* so `treeView-betaX` is detected and rejected by the parser.
*/
const WORD_OR_DASH = /[\w-]/;
function detectTreeView(src, pre = preprocess(src)) {
	const start = diagramStart(src, pre);
	if (src.startsWith("treeView-beta", start)) return true;
	return src.startsWith("treeView", start) && !WORD_OR_DASH.test(src.charAt(start + 8));
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/render/glyphs.js
/**
* TreeView's two built-in glyphs, `file` and `folder` (D485): v12's `mermaid-treeview` pack
* (`icons.ts`), drawn by the package itself, so the default tree needs no icons extension and no
* pack is registered. v12's 24 × 24 bodies, written here in absolute commands (the writer's
* `PathBuilder` takes no others) and scaled into the icon's square at the origin. Both fill with
* `currentColor`, which the icon group's `color` sets (`treeViewIconColor`).
*/
/** The side of v12's glyph view box. */
const VIEW = 24;
/** v12 `folder`, `M10.59 4.59A2 2 0 0 0 9.17 4H4a2 2 0 0 0-2 2v12…h-7.17z`, made absolute. */
const FOLDER = [
	[
		"M",
		10.59,
		4.59
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		9.17,
		4
	],
	[
		"L",
		4,
		4
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		2,
		6
	],
	[
		"L",
		2,
		18
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		4,
		20
	],
	[
		"L",
		20,
		20
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		22,
		18
	],
	[
		"L",
		22,
		8
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		20,
		6
	],
	[
		"L",
		12.83,
		6
	],
	["Z"]
];
/**
* v12 `file`, `M6 2a2 2 0 0 0-2 2v16…H6Zm7.5 1.9l4.6 4.6h-3.6a1 1 0 0 1-1-1V3.9Z`, made absolute:
* even-odd, the folded corner cut out.
*/
const FILE = [
	[
		"M",
		6,
		2
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		4,
		4
	],
	[
		"L",
		4,
		20
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		6,
		22
	],
	[
		"L",
		18,
		22
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		20,
		20
	],
	[
		"L",
		20,
		8.83
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		19.41,
		7.41
	],
	[
		"L",
		14.59,
		2.59
	],
	[
		"A",
		2,
		2,
		0,
		0,
		0,
		13.17,
		2
	],
	[
		"L",
		6,
		2
	],
	["Z"],
	[
		"M",
		13.5,
		3.9
	],
	[
		"L",
		18.1,
		8.5
	],
	[
		"L",
		14.5,
		8.5
	],
	[
		"A",
		1,
		1,
		0,
		0,
		1,
		13.5,
		7.5
	],
	[
		"L",
		13.5,
		3.9
	],
	["Z"]
];
/** `commands` scaled from v12's 24-unit box into a `size` square at the origin. */
function scaled(commands, size) {
	const s = size / VIEW;
	const p = pathBuilder();
	for (const c of commands) if (c[0] === "Z") p.close();
	else if (c[0] === "A") p.arcTo(c[1] * s, c[2] * s, c[3], c[4] === 1, c[5] === 1, c[6] * s, c[7] * s);
	else if (c[0] === "M") p.moveTo(c[1] * s, c[2] * s);
	else p.lineTo(c[1] * s, c[2] * s);
	return p.done();
}
/**
* The `path` attributes of built-in glyph `name` (`mermaid-treeview:file` or `:folder`) in a
* `size` square at the origin; undefined for any other name, which goes to `ctx.icon`.
*/
function builtinGlyph(name, size) {
	if (!isBuiltinIcon(name)) return void 0;
	if (name === `mermaid-treeview:folder`) return {
		d: scaled(FOLDER, size),
		fill: "currentColor"
	};
	return {
		d: scaled(FILE, size),
		fill: "currentColor",
		"fill-rule": "evenodd",
		"clip-rule": "evenodd"
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/render/assets.js
/**
* A row's icon (spec #518 T4, D485, D293, D299): `g.treeView-node-icon` at the icon's box (v12's
* `translate(x + paddingX, y + paddingY)`), its `color` the icon paint. The built-in `file` and
* `folder` glyphs are the package's own (`glyphs.ts`); every other name (`resolveIcon` already
* qualified it, `pack:name`) is asked of the extensions' glyphs (`ctx.icon`), in the icon's
* square, painted with the icon colour.
*
* An icon that cannot be drawn gets v12's unknown-icon glyph in its slot, the blue `?` square
* v12 drew (D702): no icons extension, or none has the name (`undefined`), and treeView names it
* in the render's one `ICON_NOT_RENDERED`; or an extension reported it unresolved (`null`) and
* warned itself (D291). While its pack is still loading in a placeholder render (`'pending'`,
* D299) the slot stays empty, quietly, so the `?` never shows for an icon that will be drawn.
*/
const ICON_NOT_RENDERED = "ICON_NOT_RENDERED";
/**
* Draws `icon` for the node `id` (none for the root row). False when it could not be drawn and no
* extension warned about it, for {@link iconsNotRendered}.
*/
function drawIcon(w, ctx, icon, id, paint) {
	const { box, name } = icon;
	const builtin = builtinGlyph(name, box.width);
	const glyph = builtin ? void 0 : ctx.icon?.(name, box.width, {
		paint,
		pending: true
	});
	if (glyph === "pending") return true;
	w.open("g", {
		class: "treeView-node-icon",
		"data-id": id,
		transform: translate(box.x, box.y),
		color: paint
	});
	if (builtin) w.leaf("path", builtin);
	else if (glyph) writeFragment(w, glyph);
	else writeFragment(w, scaledUnknownIcon(box.width));
	w.close();
	return builtin !== void 0 || glyph !== void 0;
}
/**
* The render's one `ICON_NOT_RENDERED` for the icons that are not drawn and that no extension
* warned about, through the inline providers' deduplicating `warn` (one per render, whoever
* gives it).
*/
function iconsNotRendered(ctx, names) {
	warnIconsNotRendered(names, ICON_NOT_RENDERED, ctx, (list) => ctx.icon ? `Icons not rendered: ${list}. No icons extension draws them; treeView draws only its own file and folder icons, and a "?" square in their place.` : `Icons are not rendered without an icons extension: ${list}. TreeView draws only its own file and folder icons, and a "?" square in their place.`);
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/render/paint.js
/** For a paint nothing in this layout draws with. */
const UNUSED = "currentColor";
/**
* Every paint the treeView uses, read before the root is written so that it declares their
* aliases: only the ones something drawn uses (every tree has a label, the root row's `/`).
*/
function paints(theme, layout) {
	const has = (f) => layout.rows.some(f);
	const highlight = has((r) => r.highlight);
	const v12 = {
		label: theme.color("treeViewLabelColor"),
		line: layout.lines.length > 0 ? theme.color("treeViewLineColor") : UNUSED,
		icon: has((r) => r.icon) ? theme.color("treeViewIconColor") : UNUSED,
		description: has((r) => r.description) ? theme.color("treeViewDescriptionColor") : UNUSED,
		highlightBg: highlight ? theme.color("treeViewHighlightBg") : UNUSED,
		highlightStroke: highlight ? theme.color("treeViewHighlightStroke") : UNUSED
	};
	const own = has((r) => r.directory) && theme.value("treeViewDirLabelColor") !== theme.value("treeViewLabelColor");
	return {
		...v12,
		dirLabel: own ? theme.color("treeViewDirLabelColor") : v12.label
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out treeView. */
function renderTreeView(model, layout, ctx, w) {
	const paint = paints(ctx.theme, layout);
	openRoot(model, layout, ctx, w);
	w.open("g", { class: "tree-view" });
	const missed = [];
	const { lines } = layout;
	let next = 0;
	layout.rows.forEach((row, i) => {
		drawRow(row, paint, ctx, w, missed);
		while (next < lines.length && drawnBefore(lines[next], i + 1)) drawLine(lines[next++], layout, paint, w);
	});
	w.close();
	w.close();
	if (missed.length > 0) iconsNotRendered(ctx, [...new Set(missed)]);
}
/**
* Whether v12 drew `line` before row `row`'s group: every line but the branches into that row
* and later ones (`drawTree` draws a row's branch with it, a parent's stem after its subtree), so
* after a row come its branch and the stems of the subtrees it closes.
*/
function drawnBefore(line, row) {
	return line.kind === "stem" || line.row < row;
}
/** A row (`positionLabel`): highlight box, icon, label, then its description. */
function drawRow(row, paint, ctx, w, missed) {
	const id = row.node?.astId;
	w.open("g", {
		"data-id": id,
		"data-ast": id
	});
	if (row.highlight) w.leaf("rect", {
		class: "treeView-highlight-bg",
		"data-id": id,
		...row.highlight.box,
		rx: row.highlight.radius,
		fill: paint.highlightBg,
		stroke: paint.highlightStroke,
		"stroke-width": TREEVIEW_METRICS.highlightStroke
	});
	if (row.icon && !drawIcon(w, ctx, row.icon, id, paint.icon)) missed.push(row.icon.name);
	const cls = row.node?.cssClass;
	text(w, row.label, {
		class: `treeView-node-label${row.directory ? " treeView-node-dir" : ""}${cls ? ` ${cls}` : ""}`,
		"data-id": id,
		fill: row.directory ? paint.dirLabel : paint.label
	});
	if (row.description) text(w, row.description, {
		class: "treeView-node-description",
		"data-id": id,
		fill: paint.description
	});
	w.close();
}
/**
* One line of plain text at the layout's point, size and style, its blank runs kept; or a
* label's lines of runs (#1368), left-aligned from the point and centred on it.
*/
function text(w, t, attrs) {
	if (t.runs) {
		const box = {
			...t.runs,
			height: t.height,
			left: true
		};
		w.label(box, t.x + t.width / 2, t.y, {
			...attrs,
			"font-size": t.font.size,
			"font-weight": t.style & Style.Bold ? "bold" : void 0
		});
		return;
	}
	w.open("text", {
		...attrs,
		x: t.x,
		y: t.y,
		"dominant-baseline": "middle",
		"font-size": t.font.size,
		"font-weight": t.style & Style.Bold ? "bold" : void 0,
		"font-style": t.style & Style.Italic ? "italic" : void 0,
		"xml:space": "preserve"
	});
	w.text(t.text);
	w.close();
}
/** A connector (`positionLine`), `data-id` of the node it goes into or comes down from. */
function drawLine(l, layout, paint, w) {
	w.leaf("line", {
		class: "treeView-node-line",
		"data-id": layout.rows[l.row].node?.astId,
		x1: l.x1,
		y1: l.y1,
		x2: l.x2,
		y2: l.y2,
		stroke: paint.line,
		"stroke-width": layout.lineThickness
	});
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133); the viewBox is the bounds. */
function openRoot(model, layout, ctx, w) {
	const { theme, config } = ctx;
	const { x, y, width, height } = layout.bounds;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "treeView",
		viewBox: [
			x,
			y,
			width,
			height
		],
		maxWidth: treeViewUseMaxWidth(config.treeView),
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("treeViewLabelFontSize tvf length labelFontSize treeViewLabelColor tvl color labelColor treeViewDirLabelColor tvr color dirLabelColor treeViewLineColor tvn color lineColor treeViewIconColor tvi color iconColor treeViewDescriptionColor tvd color descriptionColor treeViewHighlightBg tvh color highlightBg treeViewHighlightStroke tvk color highlightStroke");
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/theme/table.js
/** v12 `styles.ts`'s colours: the light entry, under every theme. */
const LIGHT = {
	treeViewLabelColor: "black",
	treeViewDirLabelColor: "treeViewLabelColor",
	treeViewLineColor: "black",
	treeViewIconColor: "#546e7a",
	treeViewDescriptionColor: "#6a9955",
	treeViewHighlightStroke: "#ffc107"
};
/**
* v12's `labelFontSize` (`16px`) and highlight fill in every family (the fill is a literal: a
* rule has no `rgba()`; it is the same in the dark entry), and the dark entry in its dark themes.
*/
const ENTRIES_FOR_EVERY_FAMILY = {
	tokens: { treeViewLabelFontSize: 16 },
	values: { treeViewHighlightBg: "rgba(255, 193, 7, 0.15)" },
	dark: {
		rules: {
			treeViewLabelColor: "textColor",
			treeViewLineColor: "lineColor"
		},
		values: { treeViewIconColor: "#90a4ae" }
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/plugin.js
/**
* The icons `model` draws through the extensions' glyphs under the `treeView` options `section`
* (`TreeViewModel.glyphIcons`): every name `resolveIcon` gives a node but the built-in glyphs,
* which the package draws (D485).
*/
function glyphIcons(model, section) {
	const options = treeViewOptions(section);
	const names = /* @__PURE__ */ new Set();
	for (const node of model.nodes) {
		const name = resolveIcon(node, options);
		if (name !== void 0 && !isBuiltinIcon(name)) names.add(name);
	}
	return Object.freeze([...names]);
}
/**
* The treeView plugin (DESIGN §12.1, spec #518): `layoutKind: 'custom'` with its own
* `TreeViewLayout` (no core change, D481). `parse` takes the whole source and, as it has the
* config, records on the model the icons the glyphs draw (`glyphIcons`), which `icons` lists so
* an icons extension loads only the packs a tree names (`icons()` gets only the model); `layout`
* places the rows and connectors and measures every text; `render` writes the whole `<svg>`
* document. Text output is the lazily loaded `./ascii` entry (#578, D488, manifest key `ascii`,
* #577), so `formats` lists `ascii` and an SVG render never loads it.
*
* `theme` is treeView's own table (`theme/table.ts`, D331, D483). No `labels`: a name goes
* through core's label handler (#1368) but is laid out without inline boxes, so no `$$` or icon
* span in it loads anything; descriptions are plain text (D484).
* `configDefaults` are the `treeView` section's generated defaults (#577).
*/
const treeView = {
	id: "treeView",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: treeViewConfigDefaults,
	detector: (text) => detectTreeView(text),
	parse: (text, ctx) => {
		const { maxNodes, maxDepth } = ctx.limits ?? resolveLimits(ctx.config);
		const result = parseTreeView(text, {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxDepth
		});
		const icons = glyphIcons(result.model, ctx.config.treeView);
		return {
			...result,
			model: Object.freeze({
				...result.model,
				glyphIcons: icons
			})
		};
	},
	icons: (model) => model.glyphIcons ?? glyphIcons(model, void 0),
	layout: (model, ctx) => layoutTreeView(model, ctx),
	render: (model, layout, ctx, w) => renderTreeView(model, layout, ctx, w),
	theme: {
		section: "treeView",
		vars: THEME_VARIABLE_TABLE,
		rules: { light: LIGHT },
		families: {
			classic: ENTRIES_FOR_EVERY_FAMILY,
			redux: ENTRIES_FOR_EVERY_FAMILY,
			indigo: {
				fallback: "redux",
				rules: {
					treeViewLabelColor: "textColor",
					treeViewLineColor: "nodeBorder",
					treeViewDirLabelColor: "ifSet(treeViewLabelColor, #2f3391)"
				},
				dark: { rules: { treeViewDirLabelColor: "ifSet(treeViewLabelColor, #b9bcff)" } }
			},
			neo: { fallback: "redux" }
		}
	}
};
export { treeView };
