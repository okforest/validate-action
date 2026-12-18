import { n as pathBuilder, o as translate } from "./path-ffe3e0d9.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/folded.js
/**
* A folded embedded diagram (ADR-15, #670), the same in every host and for every inner type:
* a frame with four corner brackets, the title, a divider, then a generic diagram icon and the
* inner type in small capitals on one row. Hosts measure the two labels and lay the box out as
* a fixed-size node; only the type text changes between types.
*/
/** Space left and right of the widest row. */
const PAD_X = 16;
/** Space above and below the title. */
const TITLE_PAD = 6;
/** Space above and below the icon row. */
const ROW_PAD = 8;
/** The icon, drawn at 0.8 × its 18 × 16 design size. */
const ICON = .8;
const ICON_W = 18 * ICON;
const ICON_H = 16 * ICON;
/** Between the icon and the type. */
const ICON_GAP = 6;
/** The corner brackets: inset from the border, arm length. */
const INSET$1 = 4;
const ARM = 9;
/** The type's letter spacing, px. */
const FOLDED_TYPE_SPACING = .65;
/** The type as written in the box: small capitals, drawn as capitals at the smaller size. */
const foldedTypeText = (type) => type.toUpperCase();
/** The type row's width: the icon, the gap and the type (`chars` letters, spaced). */
const rowWidth = (type, chars) => 20.4 + type.width + chars * FOLDED_TYPE_SPACING;
/** The folded box for a title and a type (`chars` letters), in px. */
function foldedSize(title, type, chars) {
	return {
		width: Math.max(title.width, rowWidth(type, chars)) + 32,
		height: title.height + 12 + 16 + Math.max(ICON_H, type.height)
	};
}
/**
* The folded box in cells (text output), a text-form box: the title rows, a divider and the
* type row, as wide as the wider label, with `pad` cells and a border cell round them.
*/
function foldedCells(title, type, pad) {
	return {
		width: Math.max(title.width, type.width) + 2 * (pad.x + 1),
		height: title.rows + 2 + 2 * (pad.y + 1)
	};
}
/**
* Draws the folded box `size` centred on (0, 0): `title` and `type` are the measured labels
* (`type` measured at {@link FOLDED_TYPE_SIZE}), `chars` the type's letters.
*/
function drawFolded(w, size, title, type, chars, paint) {
	const { width, height } = size;
	const left = -width / 2;
	const top = -height / 2;
	const { mark } = paint;
	const thin = {
		fill: "none",
		stroke: mark
	};
	w.outline("node", "rect", {
		x: left,
		y: top,
		width,
		height,
		rx: 2,
		...paint.frame
	});
	for (const [sx, sy] of [
		[1, 1],
		[-1, 1],
		[1, -1],
		[-1, -1]
	]) {
		const x = -sx * (width / 2 - INSET$1);
		const y = -sy * (height / 2 - INSET$1);
		const d = pathBuilder().moveTo(x, y + sy * ARM).lineTo(x, y).lineTo(x + sx * ARM, y).done();
		w.outline("mark", "path", {
			class: "corner",
			d,
			...thin,
			"stroke-width": 1.6
		});
	}
	const divider = top + title.height + 12;
	w.label(title, 0, top + TITLE_PAD + title.height / 2, paint.title);
	w.outline("divider", "line", {
		class: "divider",
		x1: left + PAD_X,
		y1: divider,
		x2: -left - PAD_X,
		y2: divider,
		stroke: mark,
		"stroke-width": 1,
		"stroke-opacity": .55
	});
	const row = Math.max(ICON_H, type.height);
	const cy = divider + ROW_PAD + row / 2;
	const x0 = -rowWidth(type, chars) / 2;
	drawIcon(w, x0, cy - ICON_H / 2, paint);
	const spacing = FOLDED_TYPE_SPACING;
	w.label(type, x0 + ICON_W + ICON_GAP + (type.width + chars * spacing) / 2, cy, {
		fill: paint.muted,
		"font-size": 10,
		"letter-spacing": spacing
	});
}
/** The I3 icon (a framed picture of a diagram: two nodes joined by an elbow), top-left at x, y. */
function drawIcon(w, x, y, paint) {
	const s = ICON;
	const line = {
		fill: "none",
		stroke: paint.mark,
		"stroke-width": 1.1 * s
	};
	w.open("g", {
		class: "diagram-icon",
		transform: translate(x, y)
	});
	w.outline("mark", "rect", {
		x: .5 * s,
		y: .5 * s,
		width: 17 * s,
		height: 15 * s,
		rx: s,
		...line
	});
	for (const [nx, ny] of [[3, 4], [10.5, 8.8]]) w.outline("mark", "rect", {
		x: nx * s,
		y: ny * s,
		width: 4.5 * s,
		height: 3.2 * s,
		fill: paint.ink,
		stroke: "none"
	});
	const d = pathBuilder().moveTo(7.5 * s, 5.6 * s).lineTo(12.75 * s, 5.6 * s).lineTo(12.75 * s, 8.8 * s).done();
	w.outline("mark", "path", {
		d,
		...line
	});
	w.close();
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/framed.js
/** Space between the host outline and the inset canvas panel (left, right, bottom, and untitled top). */
const INSET = 8;
/** The stand-in's inner size when no block was drawn (the plugin called without `mermaid`). */
const STAND_IN = {
	width: 120,
	height: 60
};
/** Plain number or explicit `px` length; other CSS units (`%`, `em`, `rem`) return 0. */
const PX_LENGTH = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/i;
/** Numeric radius in px from a host's `rx` attribute (theme number or px `style rx`), else 0. */
function radiusPx(rx) {
	if (typeof rx === "number") return Number.isFinite(rx) ? rx : 0;
	const m = typeof rx === "string" ? PX_LENGTH.exec(rx) : null;
	return m ? Number(m[1]) : 0;
}
/** The height of the title band for a title `th` high; none for an untitled block. */
const titleStrip = (th) => th > 0 ? th + 12 : 0;
/** The box of a block holding `inner` (`null`: a stand-in), with its `title`, in px. */
function framedSize(inner, title) {
	const { width, height } = inner ?? STAND_IN;
	const strip = titleStrip(title.height);
	return {
		width: Math.max(width, title.width) + 16,
		height: strip > 0 ? strip + height + INSET : height + 16
	};
}
/**
* Draws the block `size` centred on (0, 0): `frame` paints the outer host node (fill, stroke,
* corner radius, shadow, author style); when `panel` is given, it fills the opaque inset canvas
* panel behind `inner`'s root (concentric corners, `max(0, rx - 8)`). Returns the y of the
* title's centre.
*/
function drawFramed(w, size, th, inner, frame, panel) {
	const { width, height } = size;
	const top = -height / 2;
	w.outline("node", "rect", {
		x: -width / 2,
		y: top,
		width,
		height,
		...frame
	});
	const s = titleStrip(th);
	const panelTop = top + (s > 0 ? s : INSET);
	const panelWidth = width - 16;
	const panelHeight = height / 2 - INSET - panelTop;
	const panelRx = Math.max(0, radiusPx(frame.rx) - INSET);
	if (panel !== void 0 && panelWidth > 0 && panelHeight > 0) w.leaf("rect", {
		class: "embed-panel",
		x: -width / 2 + INSET,
		y: panelTop,
		width: panelWidth,
		height: panelHeight,
		rx: panelRx > 0 ? panelRx : void 0,
		fill: panel,
		stroke: "none"
	});
	if (inner) {
		w.open("g", {
			class: "embedded",
			transform: translate(-inner.width / 2, panelTop)
		});
		w.embed(inner.svg);
		w.close();
	}
	return top + s / 2;
}
/**
* A block's box in cells (text output): a border, the title rows and a divider under them when
* there is a title, and the inner text with `pad` cells round it. A titled box is tall enough
* that its middle row, where a sideways edge meets it, is below the divider.
*/
function embedTextSize(inner, title, pad) {
	const strip = title.width > 0 ? title.rows + 1 : 0;
	const h = strip + inner.rows + 2 * (pad.y + 1);
	return {
		w: Math.max(inner.columns, title.width) + 2 * (pad.x + 1),
		h: strip > 0 ? Math.max(h, 2 * strip + 3) : h
	};
}
export { drawFolded as a, foldedTypeText as c, titleStrip as i, embedTextSize as n, foldedCells as o, framedSize as r, foldedSize as s, drawFramed as t };
