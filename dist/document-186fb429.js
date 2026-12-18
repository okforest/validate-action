import { C as styleScope, E as themeStyleSheet, T as styleText, b as reducedMotionStyle, c as checkColor, y as px } from "./style-6f851805.js";
import { n as joinStyle, t as checkStyle } from "./declarations-5fc7eec9.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { t as tagsOnly } from "./tags-only-d8b2ef21.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/svg/document.js
/**
* The `<svg>` document root, the front-matter title over it, and small renderer helpers every
* diagram shares.
*/
/** A `<title>` or `<desc>` holding `text`. */
function textElement(w, tag, text, id) {
	w.open(tag, id === void 0 ? void 0 : { id });
	w.text(text);
	w.close();
}
function writeRootStyle(w, auto, reduced, scope) {
	if (!scope) return;
	if (auto) w.styleSheet(themeStyleSheet(scope, auto.light, auto.dark, reduced));
	else if (reduced) w.styleSheet(reducedMotionStyle(scope));
}
/**
* Opens the `<svg>` root: its size, its accessible name, the theme's aliases and, for
* `theme: 'auto'`, their style sheet. The theme values the drawing inherits must be read before
* the call, so that the root declares their aliases.
*/
function openSvgRoot(w, ctx, o) {
	const { theme } = ctx;
	const prefix = () => ctx.idPrefix ?? "mermaid";
	const b = o.viewBox;
	const up = (n) => Math.max(1, Math.ceil(n));
	const viewBox = "width" in b ? [
		b.x ?? 0,
		b.y ?? 0,
		up(b.width),
		up(b.height)
	] : b;
	const width = viewBox[2];
	const auto = theme.autoDeclarations();
	const reduced = Boolean(o.reducedMotion);
	const scope = auto || reduced ? styleScope(prefix()) : void 0;
	const { maxWidth } = o;
	const title = o.title?.trim();
	const desc = o.desc?.trim();
	const space = o.name.indexOf(" ");
	w.open("svg", {
		xmlns: "http://www.w3.org/2000/svg",
		id: ctx.rootId,
		class: `mermaid mermaid-${o.name}`,
		viewBox,
		width: maxWidth ? "100%" : width,
		height: maxWidth ? void 0 : viewBox[3],
		role: "img",
		"aria-roledescription": o.roleDescription ?? (space < 0 ? o.name : o.name.slice(0, space)),
		"aria-labelledby": title ? `${prefix()}-title` : void 0,
		"aria-describedby": desc ? `${prefix()}-desc` : void 0,
		"data-mermaid-version": ctx.version ?? "13",
		"data-p": scope,
		style: styleText(maxWidth ? { "max-width": px(width) } : {}, theme.rootStyleText()),
		...o.attrs
	});
	writeRootStyle(w, auto, reduced, scope);
	if (title) textElement(w, "title", title, `${prefix()}-title`);
	if (desc) textElement(w, "desc", desc, `${prefix()}-desc`);
}
/** Class names as a suffix for a `class` attribute: each stripped to `[\w-]`, led by a space. */
function cls(names) {
	let out = "";
	for (const n of names) {
		const c = n.replace(/[^\w-]/g, "");
		if (c) out += " " + c;
	}
	return out;
}
/** The pointer cursor of a clickable node: its classes include `clickable` (#355, D605). */
const clickCursor = (classes) => classes.includes("clickable") ? "pointer" : void 0;
/** A colour written in the source of a renderer, as a paint. */
const fixedPaint = (c) => checkColor(c);
const centreX = (r) => r.x + r.width / 2;
const centreY = (r) => r.y + r.height / 2;
/**
* The palette slot of the `order`-th thing, or undefined when the theme has no palette. The
* fill is the order's entry of `bkgColorArray`, or the slot's with `fillBy: 'slot'` (v12
* `genColor`); the two differ only when the arrays' lengths do.
*/
function paletteSlots(theme, fillBy = "order") {
	const border = theme.palette("borderColorArray");
	const bkg = theme.palette("bkgColorArray");
	return (order) => {
		if (border.length === 0) return void 0;
		const slot = order % border.length;
		return {
			id: `color-${slot}`,
			stroke: border[slot],
			fill: bkg.length > 0 ? bkg[(fillBy === "slot" ? slot : order) % bkg.length] : void 0
		};
	};
}
const EMPTY_STYLE = checkStyle([]);
/**
* The checked style of a thing from its classes' declarations, then its own; one check per
* distinct list. `base` names classes every thing takes first. Each list's comma pieces are
* joined on their own (D706), so a piece never joins onto another class's declaration.
*/
function styleCache(classDefs, warn, base = []) {
	const styles = /* @__PURE__ */ new Map();
	const hasBase = base.length > 0;
	const hasDefs = classDefs.size > 0;
	const add = (decls, name) => {
		const def = classDefs.get(name);
		if (!def) return;
		for (const s of joinStyle(def)) decls.push(s.trim());
	};
	return (classes, own) => {
		const hasOwn = own !== void 0 && own.length > 0;
		if (!hasBase && !hasOwn && (!hasDefs || classes.length === 0)) return EMPTY_STYLE;
		const decls = [];
		if (hasBase) for (const name of base) add(decls, name);
		if (hasDefs) for (const name of classes) add(decls, name);
		if (hasOwn) for (const s of joinStyle(own)) decls.push(s.trim());
		if (decls.length === 0) return EMPTY_STYLE;
		const key = decls.join(";");
		let style = styles.get(key);
		if (!style) styles.set(key, style = checkStyle(decls, warn, true));
		return style;
	};
}
/**
* Animates the open edge group as v12's `.edge-animation-fast|slow` did, and says whether it
* did: the dash pattern runs from offset 900 to 0, linearly and forever, in 20 s (`fast`, and a
* bare `animate`) or 50 s (`slow`). An `<animate>` and no keyframes, which would need a `<style>`
* (R-SEC-2, D606). `stroke-dashoffset` is inherited, so every line in the group moves, in any
* look; the caller gives its line `ANIMATED_DASH` and round caps.
*/
function animateEdge(w, edge) {
	if (!edge.animate && edge.animation === void 0) return false;
	w.leaf("animate", {
		attributeName: "stroke-dashoffset",
		from: 900,
		to: 0,
		dur: edge.animation === "slow" ? 50 : 20,
		repeatCount: "indefinite"
	});
	return true;
}
/**
* `text` read by the label rule and laid out in the theme's font family at `size` px, centred over
* a drawing `width` wide whose top is at 0, its baseline `topMargin` above it. Undefined for a
* missing or blank title.
*/
function placeTitle(text, width, topMargin, ctx, size) {
	const t = text?.trim();
	if (!t) return void 0;
	const font = {
		family: ctx.theme.value("fontFamily"),
		size,
		weight: 400
	};
	const source = readLabel(t, void 0, ctx);
	return titleAt(layoutLabel(source.text, font, 1e400, ctx.measurer, {
		...source,
		inline: tagsOnly(ctx.inline)
	}), width, topMargin);
}
/** A title laid out already, centred over a drawing `width` wide, its baseline `topMargin` above. */
function titleAt(label, width, topMargin) {
	return {
		label,
		x: width / 2,
		y: label.height / 2 - topMargin - label.baseline
	};
}
/**
* The viewBox of a drawing `box` from the origin, grown to hold `title` with `pad` around it:
* `[x, y, width, height]` in whole pixels. The box itself without a title.
*/
function titledViewBox(box, title, pad) {
	if (!title) return {
		width: box.width,
		height: box.height
	};
	const half = title.label.width / 2;
	const x0 = Math.floor(Math.min(0, title.x - half - pad));
	const y0 = Math.floor(Math.min(0, title.y - title.label.height / 2 - pad));
	return [
		x0,
		y0,
		Math.ceil(Math.max(Math.max(1, Math.ceil(box.width)), title.x + half + pad)) - x0,
		Math.max(1, Math.ceil(box.height)) - y0
	];
}
export { cls as a, paletteSlots as c, textElement as d, titleAt as f, clickCursor as i, placeTitle as l, centreX as n, fixedPaint as o, titledViewBox as p, centreY as r, openSvgRoot as s, animateEdge as t, styleCache as u };
