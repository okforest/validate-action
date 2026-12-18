import { _ as parseColor } from "./url-policy-bb5e2aa0.js";
import { i as num, r as escAttr, t as RE_INVALID_XML } from "./escape-02d2fbae.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/style.js
/**
* The style allow-list (R-SEC-3, DESIGN §10). `style`, `classDef` and `linkStyle`
* declarations are checked per property and come out as presentation attributes; anything
* else is dropped with a warning. Also the constructors for the branded colour, length and
* theme-reference values.
*/
/** Values containing any of these are dropped whatever the property. */
const RE_UNSAFE_STYLE = /url\s*\(|expression\s*\(|javascript:|@import|image-set|\/\*|[<>{};\\]/i;
const RE_HEX = /^#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RE_NAMED = /^[a-z]{3,30}$/i;
const RE_COLOR_CHARS = /^[a-z0-9_#.,%()\s+\-/]+$/i;
const RE_FUNC_NAME = /[a-z-]*$/i;
const COLOR_FUNCS = /* @__PURE__ */ new Set([
	"rgb",
	"rgba",
	"hsl",
	"hsla",
	"hwb",
	"lab",
	"lch",
	"oklab",
	"oklch",
	"color",
	"color-mix",
	"light-dark",
	"var"
]);
const RE_VAR_ARG = /^\s*--(?:mermaid-|_)[\w-]/;
const RE_LENGTH = /^-?(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10})(?:px|em|rem|ex|ch|pt|pc|cm|mm|in|vw|vh|%)?$/i;
const RE_NUMBER = /^(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10})%?$/;
const RE_FAMILY = /^[\p{L}\p{N}\s,'"_.-]{1,200}$/u;
const RE_CUSTOM_PROP = /^--[A-Za-z0-9_-]{1,64}$/;
function declarationValue(value) {
	return value.replace(/!important/gi, "").trim();
}
function isSafeStyleValue(value) {
	return value !== "" && !RE_UNSAFE_STYLE.test(value) && !RE_INVALID_XML.test(value);
}
function fontFamilyValue(value) {
	return RE_FAMILY.test(value) ? value : void 0;
}
/** Apply the same checks as a single font-family declaration, without parsing a statement. */
function checkFontFamily(value) {
	const raw = declarationValue(value);
	return isSafeStyleValue(raw) ? fontFamilyValue(raw) : void 0;
}
/**
* A colour that is safe to write, or undefined. It takes any word and does not know whether CSS
* has a colour of that name: a colour an author gives goes through `checkCssColor`.
*/
function checkColor(value) {
	const v = value.trim();
	if (v.length > 200 || !isSafeStyleValue(v)) return void 0;
	if (RE_HEX.test(v) || RE_NAMED.test(v)) return v;
	if (!RE_COLOR_CHARS.test(v)) return void 0;
	let depth = 0;
	for (let i = 0; i < v.length; i++) {
		const c = v[i];
		if (c === "(") {
			const name = RE_FUNC_NAME.exec(v.slice(0, i).trimEnd())[0].toLowerCase();
			if (!COLOR_FUNCS.has(name)) return void 0;
			if (name === "var" && !RE_VAR_ARG.test(v.slice(i + 1))) return void 0;
			if (++depth > 8) return void 0;
		} else if (c === ")" && --depth < 0) return void 0;
	}
	return depth === 0 ? v : void 0;
}
/**
* The words besides the named colours and `transparent` that CSS reads as a colour, or as the
* paint of a shape (`none`), lower case: the CSS-wide keywords, `currentColor` and the system
* colours of CSS Color 4, deprecated ones included.
*/
const COLOR_KEYWORDS = new Set("none currentcolor inherit initial unset revert revert-layer accentcolor accentcolortext activetext buttonborder buttonface buttontext canvas canvastext field fieldtext graytext highlight highlighttext linktext mark marktext selecteditem selecteditemtext visitedtext activeborder activecaption appworkspace background buttonhighlight buttonshadow captiontext inactiveborder inactivecaption inactivecaptiontext infobackground infotext menu menutext scrollbar threeddarkshadow threedface threedhighlight threedlightshadow threedshadow window windowframe windowtext".split(" "));
const RE_FUNC = /^[a-z-]+\s*\(.*\)$/i;
const RE_CHANNEL_FUNC = /^(?:(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch)\(|color\(\s*(?:srgb(?:-linear)?|display-p3|a98-rgb|prophoto-rgb|rec2020|xyz(?:-d50|-d65)?)\s)(.*)\)$/i;
const RE_CHANNEL = /^(?:[+-]?(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10})(?:%|deg|g?rad|turn)?|none)$/i;
const RE_TWO_COLOURS = /^(?:color-mix\(\s*in\s+[a-z\d-]+(?:\s+[a-z]+\s+hue)?\s*,|light-dark\()(.*)\)$/i;
/** One colour that `checkCssColor` keeps, after or before at most one percentage if `pct`. */
function mixArg(arg, pct) {
	const words = splitTopLevel(arg, "space") ?? [];
	const colours = words.filter((w) => !(pct && w.endsWith("%") && RE_NUMBER.test(w)));
	return colours.length === 1 && words.length < 3 && checkCssColor(colours[0]) !== void 0;
}
/**
* False for a colour function whose arguments are not what CSS takes (D737). A channel
* function or `color()` takes 3 or 4 numbers, percentages, angles or `none`; relative colours,
* `var()`, `calc()` and exponents are refused too. `color-mix()` and `light-dark()` take two
* colours. `var()` keeps `checkColor`'s check; any other function is refused.
*/
function argsKnown(v) {
	let m = RE_CHANNEL_FUNC.exec(v);
	if (m) {
		const parts = m[1].trim().split(/\s*[,/]\s*|\s+/);
		return parts.length > 2 && parts.length < 5 && parts.every((p) => RE_CHANNEL.test(p));
	}
	m = RE_TWO_COLOURS.exec(v);
	const args = m && splitTopLevel(m[1], "comma");
	if (args) return args.length === 2 && args.every((a) => mixArg(a, /^c/i.test(v)));
	return /^var\(/i.test(v);
}
/**
* A colour an author gives, in a style statement, the config or `themeVariables` (D690): what
* `checkColor` allows, less the words and hex digits CSS does not know. A browser ignores such a
* colour in CSS, but an attribute that holds one replaces the theme's colour and draws black
* (#1195). A colour function's arguments are read too (D737).
*/
function checkCssColor(value) {
	const v = checkColor(value);
	if (v === void 0) return void 0;
	return COLOR_KEYWORDS.has(v.toLowerCase()) || parseColor(v) !== void 0 || RE_FUNC.test(v) && argsKnown(v) ? v : void 0;
}
const RE_SHADOW_LENGTH = /^(-?)(\d{1,6}(?:\.\d{1,6})?|\.\d{1,6})(px|em|rem)?$/i;
const SHADOW_HEAD = "drop-shadow(";
const MAX_SHADOWS = 4;
const MAX_SHADOW_PX = 100;
const PX_PER_EM = 16;
/** A shadow offset or blur within MAX_SHADOW_PX (a blur also not negative). */
function shadowLength(word, blur) {
	const m = RE_SHADOW_LENGTH.exec(word);
	if (!m) return false;
	if (blur && m[1] === "-") return false;
	return Number(m[2]) * (m[3] && m[3].toLowerCase() !== "px" ? PX_PER_EM : 1) <= MAX_SHADOW_PX;
}
/**
* Splits on whitespace (`'space'`) or commas (`'comma'`) outside parentheses, so `rgb(0 0 0)`
* stays one part. Parts are trimmed and empty ones dropped; undefined when the parentheses
* don't balance.
*/
function splitTopLevel(text, sep) {
	const out = [];
	let depth = 0;
	let part = "";
	const flush = () => {
		const t = part.trim();
		if (t !== "") out.push(t);
		part = "";
	};
	for (const c of text) {
		if (c === "(") depth++;
		else if (c === ")" && --depth < 0) return void 0;
		if (depth === 0 && (sep === "comma" ? c === "," : /\s/.test(c))) flush();
		else part += c;
	}
	if (depth !== 0) return void 0;
	flush();
	return out;
}
/** One `drop-shadow(<x> <y> [<blur>] [<colour>])`, normalised, or undefined. */
function checkShadow(fn) {
	if (!fn.toLowerCase().startsWith(SHADOW_HEAD) || !fn.endsWith(")")) return void 0;
	const args = splitTopLevel(fn.slice(12, -1), "space");
	if (!args) return void 0;
	let lengths = 0;
	while (lengths < args.length && lengths < 3 && RE_SHADOW_LENGTH.test(args[lengths])) {
		if (!shadowLength(args[lengths], lengths === 2)) return void 0;
		lengths++;
	}
	if (lengths < 2 || args.length > lengths + 1) return void 0;
	const colour = args[lengths];
	if (colour !== void 0 && checkColor(colour) === void 0) return void 0;
	return "drop-shadow(" + args.join(" ") + ")";
}
/**
* A CSS `filter` value for the theme's drop shadow (#85), or undefined when it is not
* allowed: `none`, or one to four `drop-shadow(<x> <y> [<blur>] [<colour>])` functions with
* every length within 100px and the colour through `checkColor`. Nothing else, so no `url()`
* reference can load a resource or reach an element outside the diagram.
*/
function checkFilter(value) {
	const v = value.trim();
	if (v.length > 400 || !isSafeStyleValue(v)) return void 0;
	if (v.toLowerCase() === "none") return "none";
	const fns = splitTopLevel(v, "space");
	if (!fns || fns.length === 0 || fns.length > MAX_SHADOWS) return void 0;
	const out = [];
	for (const fn of fns) {
		const s = checkShadow(fn);
		if (s === void 0) return void 0;
		out.push(s);
	}
	return out.join(" ");
}
/** A CSS length or plain number, or undefined when it is not one. */
function checkLength(value) {
	const v = value.trim();
	return RE_LENGTH.test(v) ? v : void 0;
}
/** A length in px built from a number. */
function px(value) {
	return num(value) + "px";
}
/**
* `mix-blend-mode` (D392), with its only values. Not a presentation attribute, so `checkStyle`
* writes it as the shape's `style`, and it is not in {@link STYLE_PROPERTIES}.
*/
const BLEND = "mix-blend-mode";
const BLEND_MODES = /* @__PURE__ */ new Set(["normal", "multiply"]);
const PROPERTIES = {
	fill: ["color", "shape"],
	stroke: ["color", "shape"],
	"stroke-width": ["length", "shape"],
	rx: ["length", "shape"],
	ry: ["length", "shape"],
	"stroke-dasharray": ["dash", "shape"],
	"stroke-dashoffset": ["length", "shape"],
	"stroke-opacity": ["opacity", "shape"],
	"stroke-linecap": ["cap", "shape"],
	"stroke-linejoin": ["join", "shape"],
	"fill-opacity": ["opacity", "shape"],
	opacity: ["opacity", "both"],
	color: ["color", "text"],
	"font-size": ["size", "text"],
	"font-family": ["family", "text"],
	"font-weight": ["weight", "text"],
	"font-style": ["fontStyle", "text"],
	"text-decoration": ["decoration", "text"],
	"letter-spacing": ["spacing", "text"],
	[BLEND]: ["blend", "style"]
};
/** The properties `checkStyle` keeps as presentation attributes (all but `mix-blend-mode`). */
const STYLE_PROPERTIES = new Set(Object.keys(PROPERTIES).filter((p) => p !== BLEND));
/** Properties a `style` attribute built by `styleText` may set, besides custom properties. */
const STYLE_TEXT_PROPERTIES = /* @__PURE__ */ new Set([
	...STYLE_PROPERTIES,
	"max-width",
	"width",
	"height",
	BLEND
]);
/**
* A `style` attribute value from checked parts, for the few places that need one (the root
* element's `max-width` and theme aliases, DESIGN §7.2).
*/
function styleText(declarations, tail) {
	let out = "";
	for (const prop in declarations) {
		const value = declarations[prop];
		if (value === void 0) continue;
		if (!RE_CUSTOM_PROP.test(prop) && !STYLE_TEXT_PROPERTIES.has(prop)) throw new TypeError(`${JSON.stringify(prop)} is not an allowed style property`);
		const text = typeof value === "number" ? num(value) : value;
		if (RE_UNSAFE_STYLE.test(text) || RE_INVALID_XML.test(text) || prop === "mix-blend-mode" && !BLEND_MODES.has(text)) throw new TypeError(`Unsafe style value for ${prop}`);
		out += (out === "" ? "" : ";") + prop + ":" + text;
	}
	if (tail) {
		const head = out === "" ? "" : out + ";";
		out = head + tail;
		if (tail === noted?.text) {
			attrOut = out;
			attrForm = (head === "" ? "" : escAttr(head)) + (noted.attr ??= escAttr(tail));
		}
	}
	return out;
}
let noted;
let attrOut;
let attrForm = "";
/** Marks `n.text` as the tail the next root `styleText` reads; returns the text. */
function noteRootText(n) {
	noted = n;
	return n.text;
}
/** `escAttr(value)` when `value` is the last root style `styleText` built, else undefined. */
function rootStyleAttr(value) {
	return value === attrOut ? attrForm : void 0;
}
const RE_SCOPE = /^[A-Za-z_][\w-]{0,63}$/;
/**
* A style-sheet scope for a render id: the id itself when it already is one, else a hash of
* it (`p-<base36>`), so any id (React's `:r1:`, ids with spaces) gives a valid, distinct scope.
*/
function styleScope(id) {
	return RE_SCOPE.test(id) ? id : `p-${hash36(id)}`;
}
/** FNV-1a (32-bit) of `text`, in base 36: a short, stable id part, not a secure hash. */
function hash36(text) {
	let h = 0x811c9dc5;
	for (let i = 0; i < text.length; i++) {
		h ^= text.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return (h >>> 0).toString(36);
}
const MEDIA_DARK = "@media (prefers-color-scheme:dark){";
const MEDIA_REDUCED = "@media (prefers-reduced-motion:reduce){";
function sheetBlock(scope, decls) {
	let body = "";
	for (const prop in decls) {
		const value = decls[prop];
		if (!RE_CUSTOM_PROP.test(prop) || typeof value !== "string" || !safeSheetValue(value)) throw new TypeError(`${JSON.stringify(prop)} cannot go in a theme style sheet`);
		body += (body === "" ? "" : ";") + prop + ":" + value;
	}
	return `svg[data-p=${scope}]{${body}}`;
}
function safeSheetValue(value) {
	return value.trim() !== "" && !RE_UNSAFE_STYLE.test(value) && !RE_INVALID_XML.test(value) && !/["'&]/.test(value);
}
/**
* The fixed reduced-motion `<style>` rule for diagrams with step-by-step edge animation (D948):
* hides travelling dots and active highlights under `prefers-reduced-motion: reduce`, scoped to
* `svg[data-p=<scope>]`.
*/
function reducedMotionStyle(scope) {
	if (!RE_SCOPE.test(scope)) throw new TypeError(`${JSON.stringify(scope)} is not a style scope`);
	return `${MEDIA_REDUCED}svg[data-p=${scope}] .edge-step-dot[data-p=${scope}],svg[data-p=${scope}] .edge-step-highlight[data-p=${scope}]{display:none}}`;
}
/**
* The `<style>` content the writer emits (R-THEME-8, DESIGN §8.1 item 6, D948): custom
* property declarations scoped to `svg[data-p=<scope>]`, once for light and once under
* `prefers-color-scheme: dark`, optionally followed by the fixed reduced-motion rule.
*/
function themeStyleSheet(scope, light, dark, reducedMotion = false) {
	if (!RE_SCOPE.test(scope)) throw new TypeError(`${JSON.stringify(scope)} is not a style scope`);
	return sheetBlock(scope, light) + MEDIA_DARK + sheetBlock(scope, dark) + "}" + (reducedMotion ? reducedMotionStyle(scope) : "");
}
const RE_BLOCK_HEAD = /^svg\[data-p=[A-Za-z_][\w-]{0,63}\]\{/;
const RE_REDUCED_MOTION = /^@media \(prefers-reduced-motion:reduce\)\{svg\[data-p=([A-Za-z_][\w-]{0,63})\] \.edge-step-dot\[data-p=\1\],svg\[data-p=\1\] \.edge-step-highlight\[data-p=\1\]\{display:none\}\}$/;
/** Whether `css` is exactly a sheet {@link reducedMotionStyle} could have built (optionally matching `expectedScope`). */
function isReducedMotionStyle(css, expectedScope) {
	const m = RE_REDUCED_MOTION.exec(css);
	return m !== null && (expectedScope === void 0 || m[1] === expectedScope);
}
/** Why `css` is not a sheet `themeStyleSheet` or `reducedMotionStyle` could have built, or undefined. */
function styleSheetProblem(css, allowTheme = true, expectedReducedScope) {
	if (isReducedMotionStyle(css, expectedReducedScope)) return void 0;
	if (!allowTheme) return "a style sheet that is not the reduced-motion rule";
	let rest = css;
	const block = () => {
		const head = RE_BLOCK_HEAD.exec(rest);
		if (!head) return "a style rule that is not svg[data-p=…]";
		const end = rest.indexOf("}");
		if (end === -1) return "an unclosed style rule";
		const body = rest.slice(head[0].length, end);
		rest = rest.slice(end + 1);
		if (body.includes("{")) return "a nested style rule";
		if (body === "") return void 0;
		for (const decl of body.split(";")) {
			const at = decl.indexOf(":");
			if (at < 0 || !RE_CUSTOM_PROP.test(decl.slice(0, at)) || !safeSheetValue(decl.slice(at + 1))) return `style declaration ${JSON.stringify(decl.slice(0, 40))}`;
		}
	};
	const first = block();
	if (first) return first;
	if (!rest.startsWith(MEDIA_DARK)) return "a style sheet without the dark-scheme rule";
	rest = rest.slice(35);
	const second = block();
	if (second) return second;
	if (!rest.startsWith("}")) return "extra style sheet content";
	const tail = rest.slice(1);
	return tail === "" || isReducedMotionStyle(tail, expectedReducedScope) ? void 0 : "extra style sheet content";
}
export { styleScope as C, themeStyleSheet as E, splitTopLevel as S, styleText as T, isSafeStyleValue as _, RE_NUMBER as a, reducedMotionStyle as b, checkColor as c, checkFontFamily as d, checkLength as f, isReducedMotionStyle as g, hash36 as h, RE_LENGTH as i, checkCssColor as l, fontFamilyValue as m, BLEND_MODES as n, RE_UNSAFE_STYLE as o, declarationValue as p, PROPERTIES as r, STYLE_TEXT_PROPERTIES as s, BLEND as t, checkFilter as u, noteRootText as v, styleSheetProblem as w, rootStyleAttr as x, px as y };
