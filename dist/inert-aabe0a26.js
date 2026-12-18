import { A as RE_GRADIENT_ID, C as GRADIENT_ATTRS, D as LINK_TARGETS, E as HREF_TAGS, O as NUMERIC_ATTRS, S as BLANK_REL, T as GRADIENT_TAGS, a as decodePercent, b as ALLOWED_ATTRS, i as RE_SCHEME, j as RE_USER_GRADIENT_ID, k as PLAIN_ATTRS, o as isImageDataUrl, r as RE_NETWORK_PATH, t as DEFAULT_SCHEMES, w as GRADIENT_FIXED, x as ALLOWED_TAGS } from "./url-policy-bb5e2aa0.js";
import { t as RE_INVALID_XML } from "./escape-02d2fbae.js";
import { c as checkColor, f as checkLength, g as isReducedMotionStyle, n as BLEND_MODES, o as RE_UNSAFE_STYLE, s as STYLE_TEXT_PROPERTIES, u as checkFilter, w as styleSheetProblem } from "./style-6f851805.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/inert.js
/**
* `assertInert`: the output allow-list check (R-SEC-2). Tests run it over every rendered
* output, and the pipeline re-runs it after `postRender` hooks, so a hook cannot bring in
* `<script>`, `on*`, `<style>`, `foreignObject` or a script-capable URL.
*
* A linear hand-written scanner: the input may be hostile, so no backtracking regexes.
* Structure follows the reference implementation's test oracle, tests/support/inert.ts @ 3a2f075.
*/
const RE_FRACTION = /^(?:0|1|0?\.\d{1,6})$/;
const RE_PERCENT_STOP = /^(?:\d{1,2}(?:\.\d{1,6})?|100)%$/;
/** Why element `tag` cannot stand under `parent` here, as far as the gradient goes. */
function gradientPlace(tag, stack, base, g) {
	const parent = stack[stack.length - 1];
	const depth = stack.length - base;
	if (depth === 1) g.rootChildren++;
	switch (tag) {
		case "defs":
			if (depth !== 1 || parent !== "svg" || g.rootChildren !== 1 || ++g.defs > 1) return "<defs> that is not the first child of <svg>";
			return;
		case "linearGradient":
			if (parent !== "defs") return "<linearGradient> out of place";
			g.attrs = {};
			g.stops = 0;
			return;
		case "stop": return parent === "linearGradient" && ++g.stops <= 2 ? void 0 : "<stop> out of place";
	}
	return parent !== void 0 && GRADIENT_TAGS.has(parent) ? `<${tag}> in <${parent}>` : void 0;
}
/** Why an attribute of the gradient's elements, or one only they take, is not allowed. */
function gradientAttrProblem(tag, name, value, g) {
	const owner = GRADIENT_ATTRS.get(name);
	if (owner !== void 0 && owner !== tag) return `${name} on <${tag}>`;
	if (tag === "linearGradient") {
		g.attrs[name] = value;
		return;
	}
	if (tag === "stop") {
		if (name === "offset") return RE_FRACTION.test(value) || RE_PERCENT_STOP.test(value) ? void 0 : `offset="${value}"`;
		if (name === "stop-color") return checkColor(value) ? void 0 : `stop-color="${value}"`;
		if (name === "stop-opacity") return !g.user && RE_FRACTION.test(value) ? void 0 : `stop-opacity="${value}"`;
		return `${name} on <stop>`;
	}
	if (tag === "defs") return `${name} on <defs>`;
	if (name === "id" && (value === g.id || g.ids.has(value))) return `id="${value}" is a gradient's`;
}
/**
* Why the `<linearGradient>` just started is neither the render's gradient (D182) nor a
* user-space one (D391): `userSpaceOnUse`, `<scope>-g-<hash>`, numeric x1, x2 and y1 = y2.
*/
function gradientShape(g, options) {
	const a = g.attrs;
	const id = a.id ?? "";
	const n = Object.keys(a).length;
	g.user = a.gradientUnits === "userSpaceOnUse";
	if (g.user) {
		const scope = RE_USER_GRADIENT_ID.exec(id)?.[1];
		g.scope ??= scope;
		if (scope === void 0 || scope !== g.scope) return `gradient id="${id}" is not this SVG's`;
		if (n !== 6 || a.x1 === void 0 || a.x2 === void 0 || a.y1 === void 0 || a.y2 === void 0 || a.y1 !== a.y2) return `<linearGradient id="${id}"> that is not horizontal in user space`;
	} else {
		if (options.gradient === false) return "<defs> holds a gradient this render does not have";
		if (g.id === void 0 && RE_GRADIENT_ID.test(id)) g.id = id;
		if (id !== g.id || ++g.box > 1) return `gradient id="${id}" is not this SVG's`;
		g.scope ??= id.slice(0, -9);
		if (n !== Object.keys(GRADIENT_FIXED).length + 1) return "<linearGradient> without its id, units and direction";
		for (const k in GRADIENT_FIXED) if (a[k] !== GRADIENT_FIXED[k]) return `${k}="${a[k]}" on <linearGradient>`;
	}
	if (g.ids.has(id)) return `a second gradient id="${id}"`;
	g.ids.add(id);
}
/**
* A `fill` or `stroke` that refers to a gradient: only `url(#<id>)`, after the gradient. Any
* other `url(` (and `url(` anywhere else) is left to `attrProblem`, which rejects it.
*/
function gradientRef(name, value, g) {
	return (name === "fill" || name === "stroke") && value.startsWith("url(#") && value.endsWith(")") && g.ids.has(value.slice(5, -1));
}
const RE_NUMBER = /^-?\d{1,21}(?:\.\d{1,16})?(?:e[-+]?\d{1,3})?$/;
const RE_PERCENT = /^\d{1,15}(?:\.\d{1,15})?%$/;
const RE_NUMBER_LIST = /^[\d\s,.eE+-]*$/;
const RE_PATH = /^[MLHVCSQTAZmlhvcsqtaz\d\s,.eE+-]*$/;
const RE_ALIAS_REF = /^var\(--_[A-Za-z0-9_-]{1,64}\)$/;
const RE_COLOR_ID = /^color-\d{1,3}$/;
const RE_POS_INT = /^[1-9]\d{0,15}$/;
const ANIM_TAGS = /* @__PURE__ */ new Set(["animate", "animateMotion"]);
const RE_TRANSFORM_CHARS = /^[a-zA-Z(),.\d\s+-]*$/;
const TRANSFORMS = new Set("translate rotate scale matrix skewX skewY e".split(" "));
const RE_WORD = /[a-zA-Z]+/g;
const RE_ENTITY = /^&(?:amp|lt|gt|quot|apos|#\d{1,8}|#x[0-9a-fA-F]{1,8});/;
const PAINT_LIKE = new Set("fill stroke color font-family font-size font-weight font-style text-decoration letter-spacing opacity fill-opacity stroke-opacity stroke-width stroke-dasharray stroke-dashoffset".split(" "));
const XML_NAMED = {
	quot: "\"",
	apos: "'",
	lt: "<",
	gt: ">",
	amp: "&"
};
function decodeAttr(value) {
	if (!value.includes("&")) return value;
	return value.replace(/&(?:#x([0-9a-fA-F]{1,8})|#(\d{1,8})|(quot|apos|lt|gt|amp));/g, (_all, hex, dec, named) => {
		if (named) return XML_NAMED[named];
		return String.fromCodePoint(Math.min(hex ? parseInt(hex, 16) : Number(dec), 1114111));
	});
}
function badAmp(text) {
	for (let i = text.indexOf("&"); i !== -1; i = text.indexOf("&", i + 1)) if (!RE_ENTITY.test(text.slice(i, i + 12))) return true;
	return false;
}
const RE_LEADING_CTRL = /^[\u0000-\u0020]+/;
function browserView(value) {
	return value.replace(/[\t\n\r]/g, "").replace(RE_LEADING_CTRL, "");
}
function hrefProblem(tag, value, options) {
	const stricter = options.securityLevel === "stricter";
	const image = tag === "image";
	const seen = browserView(value);
	if (image && isImageDataUrl(seen) && isImageDataUrl(decodePercent(seen))) return void 0;
	let schemes = options.linkSchemes ?? DEFAULT_SCHEMES;
	if (stricter) schemes = [];
	else if (image) schemes = ["http", "https"];
	for (const form of [seen, browserView(decodePercent(seen))]) {
		if (RE_NETWORK_PATH.test(form)) return `href="${value}" is a network path`;
		const scheme = RE_SCHEME.exec(form);
		if (scheme && !schemes.includes(scheme[1].toLowerCase())) return `href="${value}" has a scheme that is not allowed`;
	}
}
const shown = (name, value) => `${name}="${value}"`;
/** The value must match `re`. */
const matching = (re) => (_tag, name, value) => re.test(value) ? void 0 : shown(name, value);
/** The value must be one of `set`. */
const among = (set) => (_tag, name, value) => set.has(value) ? void 0 : shown(name, value);
const sizeRule = (_tag, name, value) => RE_NUMBER.test(value) || RE_PERCENT.test(value) ? void 0 : `${name}="${value}" is not a size`;
const radiusRule = (_tag, name, value) => RE_NUMBER.test(value) || checkLength(value) !== void 0 ? void 0 : `${name}="${value}" is not a length`;
const xmlnsRule = (tag, _name, value) => tag === "svg" && value === "http://www.w3.org/2000/svg" ? void 0 : `xmlns="${value}" on <${tag}>`;
const hrefRule = (tag, _name, value, options) => HREF_TAGS.has(tag) ? hrefProblem(tag, value, options) : `href on <${tag}>`;
const relRule = (_tag, _name, value) => value === "noopener noreferrer" ? void 0 : `rel="${value}"`;
const transformRule = (_tag, name, value) => {
	if (!RE_TRANSFORM_CHARS.test(value)) return shown(name, value);
	for (const word of value.match(RE_WORD) ?? []) if (!TRANSFORMS.has(word)) return shown(name, value);
};
const filterRule = (_tag, name, value) => RE_ALIAS_REF.test(value) || checkFilter(value) !== void 0 ? void 0 : shown(name, value);
const styleRule = (_tag, name, value) => {
	for (const decl of value.split(";")) {
		if (decl.trim() === "") continue;
		const at = decl.indexOf(":");
		const prop = (at < 0 ? decl : decl.slice(0, at)).trim();
		if (at < 0 || !prop.startsWith("--") && !STYLE_TEXT_PROPERTIES.has(prop)) return `style property ${prop}`;
		const v = decl.slice(at + 1);
		if (RE_UNSAFE_STYLE.test(v) || prop === "mix-blend-mode" && !BLEND_MODES.has(v.trim())) return shown(name, value);
	}
};
const keywordRule = (name) => among(PLAIN_ATTRS.get(name));
/** Semicolon-separated finite numbers, optionally bounded to `[0, 1]` and monotonic from `0`. */
function numListRule(unit, monotonic, tags) {
	return (tag, name, value) => {
		if (!tags.has(tag)) return `${name} on <${tag}>`;
		const parts = value.split(";");
		let prev = -1e400;
		for (let i = 0; i < parts.length; i++) {
			const part = parts[i];
			if (!RE_NUMBER.test(part)) return shown(name, value);
			const n = Number(part);
			if (unit && (n < 0 || n > 1)) return shown(name, value);
			if (monotonic && (i === 0 ? n !== 0 : n < prev)) return shown(name, value);
			prev = n;
		}
	};
}
const MOTION_ONLY = /* @__PURE__ */ new Set(["animateMotion"]);
const ANIMATE_ONLY = /* @__PURE__ */ new Set(["animate"]);
const motionPathRule = (tag, name, value) => tag === "animateMotion" && RE_PATH.test(value) ? void 0 : shown(name, value);
const calcModeRule = (tag, name, value, options) => ANIM_TAGS.has(tag) ? keywordRule("calcMode")(tag, name, value, options) : `${name} on <${tag}>`;
const ATTR_RULES = {
	width: sizeRule,
	height: sizeRule,
	rx: radiusRule,
	ry: radiusRule,
	xmlns: xmlnsRule,
	href: hrefRule,
	target: among(LINK_TARGETS),
	rel: relRule,
	d: matching(RE_PATH),
	path: motionPathRule,
	points: matching(RE_NUMBER_LIST),
	viewBox: matching(RE_NUMBER_LIST),
	transform: transformRule,
	"fill-rule": keywordRule("fill-rule"),
	"clip-rule": keywordRule("clip-rule"),
	"data-color-id": matching(RE_COLOR_ID),
	"data-step": matching(RE_POS_INT),
	cursor: keywordRule("cursor"),
	attributeName: keywordRule("attributeName"),
	values: numListRule(false, false, ANIMATE_ONLY),
	keyTimes: numListRule(true, true, ANIM_TAGS),
	keyPoints: numListRule(true, false, MOTION_ONLY),
	calcMode: calcModeRule,
	repeatCount: keywordRule("repeatCount"),
	filter: filterRule,
	style: styleRule
};
function attrProblem(tag, name, value, options) {
	if (!ALLOWED_ATTRS.has(name)) return `attribute ${name} on <${tag}>`;
	if (NUMERIC_ATTRS.has(name)) return RE_NUMBER.test(value) && Number.isFinite(Number(value)) ? void 0 : `${name}="${value}" is not a number`;
	const rule = ATTR_RULES[name];
	if (rule !== void 0) return rule(tag, name, value, options);
	if (PAINT_LIKE.has(name) && RE_UNSAFE_STYLE.test(value)) return shown(name, value);
}
const STYLE_OPEN = "<style>";
const STYLE_CLOSE = "</style>";
function scopeOf(base, options) {
	return {
		base,
		options,
		g: {
			id: typeof options.gradient === "string" ? options.gradient : void 0,
			scope: options.scope ?? (typeof options.gradient === "string" ? options.gradient.slice(0, -9) : void 0),
			rootChildren: 0,
			defs: 0,
			box: 0,
			ids: /* @__PURE__ */ new Set(),
			attrs: {},
			user: false,
			stops: 0
		},
		sheets: 0
	};
}
function skipSpace(s) {
	while (s.i < s.n && /\s/.test(s.svg[s.i])) s.i++;
}
/** The name at the position, as far as name characters go. */
function readName(s) {
	const start = s.i;
	while (s.i < s.n && /[\w:.-]/.test(s.svg[s.i])) s.i++;
	return s.svg.slice(start, s.i);
}
/** The text up to the next `<`: no `>`, and every `&` a reference. */
function textProblem(s) {
	s.lt = s.svg.indexOf("<", s.i);
	const text = s.svg.slice(s.i, s.lt === -1 ? s.n : s.lt);
	if (text.includes(">")) return `unescaped ">" in text near ${JSON.stringify(text.slice(0, 40))}`;
	if (badAmp(text)) return `unescaped "&" in text near ${JSON.stringify(text.slice(0, 40))}`;
}
/** A `<style>` under the root: `theme: 'auto'` custom properties and/or reduced-motion (D948). */
function styleProblem(s) {
	const { svg, stack, f } = s;
	const allowTheme = Boolean(s.options.themeStyle);
	if (svg.slice(s.lt, s.lt + 7) !== STYLE_OPEN) return allowTheme ? "<style> with attributes" : "element <style>";
	if (stack.length !== f.base + 1 || stack[f.base] !== "svg") return allowTheme ? "<style> that is not a child of <svg>" : "element <style>";
	if (++f.sheets > 1) return "a second <style>";
	f.g.rootChildren++;
	const end = svg.indexOf(STYLE_CLOSE, s.lt);
	if (end === -1) return "unclosed <style>";
	const css = svg.slice(s.lt + 7, end);
	if (css.includes("<") || css.includes("&")) return "markup in <style>";
	const expectedScope = f.dataP ?? "";
	if (!allowTheme && !isReducedMotionStyle(css, expectedScope)) return "element <style>";
	const problem = styleSheetProblem(css, allowTheme, expectedScope);
	if (problem !== void 0) return `<style> holds ${problem}`;
	s.i = end + 8;
}
/** `</tag>`: it closes the open element, and that ends its gradient, `<defs>` or embedded root. */
function closingProblem(s, tag) {
	skipSpace(s);
	if (s.svg[s.i] !== ">") return `malformed </${tag}>`;
	s.i++;
	const { stack, frames } = s;
	const open = stack.pop();
	if (open !== tag) return `</${tag}> closes <${open ?? "nothing"}>`;
	if (tag === "linearGradient" && s.f.g.stops !== 2) return "<linearGradient> without two stops";
	if (tag === "defs" && s.f.g.ids.size === 0) return "<defs> without a gradient";
	if (tag === "svg" && frames.length > 1 && stack.length === s.f.base) {
		frames.pop();
		s.f = frames[frames.length - 1];
	}
}
/** One `name="value"` of the start tag `tag`: well-formed, once, and allowed. */
function attributeProblem(s, tag) {
	const { svg } = s;
	const name = readName(s);
	if (name === "" || svg[s.i] !== "=" || svg[s.i + 1] !== "\"") return `malformed attribute on <${tag}>`;
	s.i += 2;
	const end = svg.indexOf("\"", s.i);
	if (end === -1) return `unterminated attribute ${name} on <${tag}>`;
	const raw = svg.slice(s.i, end);
	s.i = end + 1;
	if (raw.includes("<")) return `"<" in attribute ${name} on <${tag}>`;
	if (badAmp(raw)) return `unescaped "&" in attribute ${name} on <${tag}>`;
	if (s.attrs.has(name)) return `<${tag}> has ${name} twice`;
	s.attrs.set(name, "");
	const value = decodeAttr(raw);
	const g = s.f.g;
	const problem = gradientAttrProblem(tag, name, value, g) ?? (gradientRef(name, value, g) ? void 0 : attrProblem(tag, name, value, s.options));
	if (problem !== void 0) return problem;
	s.attrs.set(name, value);
}
/** The attributes of the start tag `tag`, up to its `>` or `/>`. */
function attributesProblem(s, tag) {
	s.attrs = /* @__PURE__ */ new Map();
	s.selfClosing = false;
	for (;;) {
		const before = s.i;
		skipSpace(s);
		if (s.svg[s.i] === ">") {
			s.i++;
			return;
		}
		if (s.svg[s.i] === "/" && s.svg[s.i + 1] === ">") {
			s.i += 2;
			s.selfClosing = true;
			return;
		}
		if (s.i === before) return `malformed <${tag}>`;
		const problem = attributeProblem(s, tag);
		if (problem !== void 0) return problem;
	}
}
/**
* `<tag ...>`: where the element may stand, its attributes, what the whole tag must satisfy,
* then it opens (unless it ends `/>`).
*/
function openingProblem(s, tag) {
	const problem = gradientPlace(tag, s.stack, s.f.base, s.f.g) ?? attributesProblem(s, tag);
	if (problem !== void 0) return problem;
	if (s.attrs.get("target") === "_blank" && s.attrs.get("rel") !== "noopener noreferrer") return `<${tag} target="_blank"> without rel="${BLANK_REL}"`;
	if (tag === "linearGradient") {
		const shape = gradientShape(s.f.g, s.f.options);
		if (shape !== void 0) return shape;
	}
	if (s.selfClosing && (tag === "defs" || tag === "linearGradient")) return `an empty <${tag}>`;
	if (tag === "stop" && !s.attrs.has("offset")) return "<stop> without an offset";
	if (!s.selfClosing) {
		if (tag === "svg" && s.stack.length > 0) {
			s.f = scopeOf(s.stack.length, {
				...s.options,
				gradient: void 0,
				scope: void 0
			});
			s.frames.push(s.f);
		}
		if (tag === "svg") s.f.dataP = s.attrs.get("data-p");
		s.stack.push(tag);
	}
}
/** The markup at the `<` `s.lt`: a `<style>` sheet, an end tag or a start tag. */
function markupProblem(s) {
	const { svg } = s;
	s.i = s.lt + 1;
	const closing = svg[s.i] === "/";
	if (closing) s.i++;
	const tag = readName(s);
	if (tag === "" || !/^[A-Za-z]/.test(tag)) return `markup ${JSON.stringify(svg.slice(s.lt, s.lt + 20))}`;
	if (tag === "style" && !closing) return styleProblem(s);
	if (!ALLOWED_TAGS.has(tag)) return `element <${tag}>`;
	return closing ? closingProblem(s, tag) : openingProblem(s, tag);
}
/**
* The first thing about the markup that is not inert, or undefined when there is none. A
* nested `<svg>` (an embedded diagram, ADR-15) is checked as a root of its own: one `<style>`
* and one `<defs>` directly under it, its own gradient scope.
*/
function inertProblem(svg, options = {}) {
	const bad = RE_INVALID_XML.exec(svg);
	if (bad) return `character U+${bad[0].charCodeAt(0).toString(16).toUpperCase()} at ${bad.index}`;
	const root = scopeOf(0, options);
	const s = {
		svg,
		n: svg.length,
		options,
		i: 0,
		lt: -1,
		stack: [],
		frames: [root],
		f: root,
		attrs: /* @__PURE__ */ new Map(),
		selfClosing: false
	};
	while (s.i < s.n) {
		const problem = textProblem(s) ?? (s.lt === -1 ? void 0 : markupProblem(s));
		if (problem !== void 0) return problem;
		if (s.lt === -1) break;
	}
	if (s.stack.length > 0) return `unclosed <${s.stack[s.stack.length - 1]}>`;
}
/**
* `svg`, a finished diagram's root `<svg>`, as markup a host may splice in with
* `SvgWriter.embed()` (ADR-15). Throws unless it is one root element and inert under `options`
* (its `theme: 'auto'` sheet allowed).
*/
function embeddedSvg(svg, options = {}) {
	if (!svg.startsWith("<svg") || !svg.endsWith("</svg>")) throw new Error("An embedded diagram must be one root <svg>");
	const problem = inertProblem(svg, {
		...options,
		themeStyle: true
	});
	if (problem !== void 0) throw new Error(`Embedded SVG is not inert: ${problem}`);
	return svg;
}
export { inertProblem as n, embeddedSvg as t };
