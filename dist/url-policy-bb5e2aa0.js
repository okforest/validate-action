import { r as escAttr } from "./escape-02d2fbae.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/allowlist.js
/**
* The security allow-list (R-SEC-2). The writer, the `SvgTree` view and `assertInert` all
* derive from these tables, so what can be written and what is accepted start as the same list.
* A new diagram type that needs another element or attribute adds it here and in
* `types.ts`, with care.
*
* The writers' tables (`WRITABLE_TAGS`, `PLAIN_ATTRS`) are snapshots taken at module load,
* while `assertInert` and the extension checks read the live `ALLOWED_TAGS` / `ALLOWED_ATTRS`.
* Those two are exported as `Set`s, but mutating them after load is unsupported: the writers
* would not see the change, so the lists would no longer agree.
*/
const words = (s) => s.split(" ");
/** Every element the writer may emit. */
const ALLOWED_TAGS = new Set(words("svg g path rect circle ellipse polygon polyline line text tspan a title desc image animate animateMotion defs linearGradient stop"));
/** Every attribute the writer may emit. */
const ALLOWED_ATTRS = new Set(words("xmlns viewBox width height preserveAspectRatio class id role aria-roledescription aria-labelledby aria-describedby aria-label aria-hidden data-id data-ast data-mermaid-version data-p data-color-id data-venn-sets data-step style transform pointer-events cursor x y x1 y1 x2 y2 cx cy r rx ry dx dy d points fill fill-opacity fill-rule clip-rule stroke stroke-width stroke-dasharray stroke-dashoffset stroke-linecap stroke-linejoin stroke-miterlimit stroke-opacity opacity filter color font-family font-size font-weight font-style text-anchor dominant-baseline text-decoration letter-spacing xml:space href target rel attributeName from to values keyTimes keyPoints calcMode path dur repeatCount offset stop-color stop-opacity gradientUnits"));
/** The gradients' elements: only the writer itself emits them (D182, D391). */
const GRADIENT_TAGS = /* @__PURE__ */ new Set([
	"defs",
	"linearGradient",
	"stop"
]);
/** The gradient's attributes, by the one element each belongs on. */
const GRADIENT_ATTRS = /* @__PURE__ */ new Map([
	["gradientUnits", "linearGradient"],
	["offset", "stop"],
	["stop-color", "stop"],
	["stop-opacity", "stop"]
]);
/**
* The render's gradient (D182): `linearGradient`'s attributes other than `id`, with
* their only values. A horizontal gradient over each outline's bounding box (v12 insertLookDefs'
* 0% → 100%, as the fractions objectBoundingBox units take).
*/
const GRADIENT_FIXED = {
	gradientUnits: "objectBoundingBox",
	x1: "0",
	y1: "0",
	x2: "1",
	y2: "0"
};
/** A gradient id: a style scope (`styleScope`) and `-gradient`. */
const RE_GRADIENT_ID = /^[A-Za-z_][\w-]{0,63}-gradient$/;
/** A user-space gradient id (D391): a style scope, `-g-` and a base-36 hash. */
const RE_USER_GRADIENT_ID = /^([A-Za-z_][\w-]{0,63})-g-[0-9a-z]{1,7}$/;
/** Elements that may hold character data. */
const TEXT_HOLDERS = new Set(words("text tspan title desc"));
/** Attributes whose value must be a number. */
const NUMERIC_ATTRS = new Set(words("x y x1 y1 x2 y2 cx cy r dx dy stroke-miterlimit from to dur"));
/** Elements that may carry `href`. */
const HREF_TAGS = /* @__PURE__ */ new Set(["a", "image"]);
const TARGET_KEYWORDS = [
	"_self",
	"_blank",
	"_parent",
	"_top"
];
/** Link targets that are kept (D62). */
const LINK_TARGETS = new Set(TARGET_KEYWORDS);
/** The value of `rel` written on every `_blank` link. */
const BLANK_REL = "noopener noreferrer";
const SVG_NS = "http://www.w3.org/2000/svg";
/**
* The tags `isAllowedTag` accepts, as one table: the writer checks each element against it with
* one lookup. Derived from the tables above once, at module load.
*/
const WRITABLE_TAGS = new Set([...ALLOWED_TAGS].filter((t) => !GRADIENT_TAGS.has(t)));
const PAINT_KEYWORDS = [
	"none",
	"currentColor",
	"transparent"
];
const RULE_KEYWORDS = ["nonzero", "evenodd"];
/**
* Keyword values the attribute types spell out (`AttrTypes`), such as `text-anchor="middle"` or
* `fill="none"`. Each is a code constant, checked at module load to escape to itself, so the
* stream writer writes an attribute value equal to one of them without testing it again.
*/
const KEYWORDS = {
	preserveAspectRatio: [
		"none",
		"xMidYMid meet",
		"xMinYMin meet"
	],
	role: [
		"img",
		"graphics-document",
		"math",
		"presentation"
	],
	"aria-hidden": ["true", "false"],
	"pointer-events": [
		"none",
		"all",
		"visiblePainted"
	],
	cursor: ["pointer"],
	fill: PAINT_KEYWORDS,
	stroke: PAINT_KEYWORDS,
	color: PAINT_KEYWORDS,
	"fill-rule": RULE_KEYWORDS,
	"clip-rule": RULE_KEYWORDS,
	"stroke-dasharray": ["none"],
	"stroke-linecap": [
		"butt",
		"round",
		"square"
	],
	"stroke-linejoin": [
		"miter",
		"round",
		"bevel"
	],
	"font-weight": ["normal", "bold"],
	"font-style": ["normal", "italic"],
	"text-anchor": [
		"start",
		"middle",
		"end"
	],
	"dominant-baseline": [
		"auto",
		"middle",
		"central",
		"hanging",
		"alphabetic",
		"text-before-edge"
	],
	"text-decoration": [
		"underline",
		"line-through",
		"underline line-through",
		"none"
	],
	"xml:space": ["preserve"],
	target: TARGET_KEYWORDS,
	rel: [BLANK_REL],
	attributeName: ["stroke-dashoffset", "opacity"],
	calcMode: ["linear", "discrete"],
	repeatCount: ["indefinite"]
};
/**
* Attributes whose name check does not depend on the element, each with its keyword values
* (often none): every allowed attribute except the gradient's (only the writer writes those)
* and `href` and `xmlns` (allowed on some elements only). A name found here passes every name
* check `formatValue` makes, on any element; any other name takes those checks one by one.
* Derived from the tables above once, at module load.
*/
const PLAIN_ATTRS = new Map([...ALLOWED_ATTRS].filter((n) => !GRADIENT_ATTRS.has(n) && n !== "href" && n !== "xmlns").map((n) => {
	const keywords = new Set(KEYWORDS[n]);
	for (const k of keywords) if (escAttr(k) !== k) throw new Error(`${k} needs escaping`);
	return [n, keywords];
}));
/** A tag renderers and hooks may write (the gradient's are the writer's own). */
function isAllowedTag(tag) {
	return ALLOWED_TAGS.has(tag) && !GRADIENT_TAGS.has(tag);
}
/** An attribute renderers and hooks may write (the gradient's are the writer's own). */
function isAllowedAttr(name) {
	return ALLOWED_ATTRS.has(name) && !GRADIENT_ATTRS.has(name);
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/named.js
/**
* CSS named colours (CSS Color 4), packed as `name` + six hex digits. `grey` spellings are
* mapped to `gray` by the parser, so they are not listed twice.
*/
const NAMED = "alicebluef0f8ff antiquewhitefaebd7 aqua00ffff aquamarine7fffd4 azuref0ffff beigef5f5dc bisqueffe4c4 black000000 blanchedalmondffebcd blue0000ff blueviolet8a2be2 browna52a2a burlywooddeb887 cadetblue5f9ea0 chartreuse7fff00 chocolated2691e coralff7f50 cornflowerblue6495ed cornsilkfff8dc crimsondc143c cyan00ffff darkblue00008b darkcyan008b8b darkgoldenrodb8860b darkgraya9a9a9 darkgreen006400 darkkhakibdb76b darkmagenta8b008b darkolivegreen556b2f darkorangeff8c00 darkorchid9932cc darkred8b0000 darksalmone9967a darkseagreen8fbc8f darkslateblue483d8b darkslategray2f4f4f darkturquoise00ced1 darkviolet9400d3 deeppinkff1493 deepskyblue00bfff dimgray696969 dodgerblue1e90ff firebrickb22222 floralwhitefffaf0 forestgreen228b22 fuchsiaff00ff gainsborodcdcdc ghostwhitef8f8ff goldffd700 goldenroddaa520 gray808080 green008000 greenyellowadff2f honeydewf0fff0 hotpinkff69b4 indianredcd5c5c indigo4b0082 ivoryfffff0 khakif0e68c lavendere6e6fa lavenderblushfff0f5 lawngreen7cfc00 lemonchiffonfffacd lightblueadd8e6 lightcoralf08080 lightcyane0ffff lightgoldenrodyellowfafad2 lightgrayd3d3d3 lightgreen90ee90 lightpinkffb6c1 lightsalmonffa07a lightseagreen20b2aa lightskyblue87cefa lightslategray778899 lightsteelblueb0c4de lightyellowffffe0 lime00ff00 limegreen32cd32 linenfaf0e6 magentaff00ff maroon800000 mediumaquamarine66cdaa mediumblue0000cd mediumorchidba55d3 mediumpurple9370db mediumseagreen3cb371 mediumslateblue7b68ee mediumspringgreen00fa9a mediumturquoise48d1cc mediumvioletredc71585 midnightblue191970 mintcreamf5fffa mistyroseffe4e1 moccasinffe4b5 navajowhiteffdead navy000080 oldlacefdf5e6 olive808000 olivedrab6b8e23 orangeffa500 orangeredff4500 orchidda70d6 palegoldenrodeee8aa palegreen98fb98 paleturquoiseafeeee palevioletreddb7093 papayawhipffefd5 peachpuffffdab9 perucd853f pinkffc0cb plumdda0dd powderblueb0e0e6 purple800080 rebeccapurple663399 redff0000 rosybrownbc8f8f royalblue4169e1 saddlebrown8b4513 salmonfa8072 sandybrownf4a460 seagreen2e8b57 seashellfff5ee siennaa0522d silverc0c0c0 skyblue87ceeb slateblue6a5acd slategray708090 snowfffafa springgreen00ff7f tand2b48c teal008080 thistled8bfd8 turquoise40e0d0 violetee82ee wheatf5deb3 whiteffffff whitesmokef5f5f5 yellowffff00 yellowgreen9acd32";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/color.js
/**
* Colour maths for theme derivation (DESIGN §8.1, ADR-4), without khroma (R-THEME-10).
* Mixing is `color-mix(in srgb, …)` as CSS Color 5 defines it (premultiplied alpha), so a
* value computed here is the one a browser computes for the CSS expression.
*/
const RE_HEX = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/i;
const RE_FUNC = /^(rgba?|hsla?)\(([^()]{1,100})\)$/i;
const RE_NUM = /^([+-]?(?:\d{1,10}(?:\.\d{1,10})?|\.\d{1,10}))(%|deg)?$/i;
let named;
function namedHex(name) {
	if (!named) {
		named = /* @__PURE__ */ new Map();
		for (const entry of NAMED.split(" ")) named.set(entry.slice(0, -6), entry.slice(-6));
	}
	return named.get(name.replace(/grey/g, "gray"));
}
function hex(digits) {
	const d = digits.length < 6 ? digits.replace(/./g, "$&$&") : digits;
	const at = (i) => parseInt(d.slice(2 * i, 2 * i + 2), 16);
	return [
		at(0),
		at(1),
		at(2),
		d.length === 8 ? at(3) / 255 : 1
	];
}
function part(raw, full, angle = false) {
	const m = RE_NUM.exec((raw ?? "").trim());
	if (!m) return NaN;
	const n = Number(m[1]);
	if (m[2] === "%") return angle ? NaN : n / 100 * full;
	if (m[2] && !angle) return NaN;
	return n;
}
const clamp = (n, max) => Math.min(Math.max(n, 0), max);
/** sRGB channels (0–255) of hue `hue` (twelfths of a turn), saturation `s` and lightness `l` (0–1). */
function hslChannels(hue, s, l) {
	const k = s * Math.min(l, 1 - l);
	return [
		0,
		8,
		4
	].map((o) => {
		const t = (o + hue) % 12;
		return (l - k * Math.max(-1, Math.min(t - 3, 9 - t, 1))) * 255;
	});
}
/** A colour's channels, or undefined for anything that only CSS can compute. */
function parseColor(value) {
	const v = value.trim().toLowerCase();
	const h = RE_HEX.exec(v);
	if (h) return hex(h[1]);
	if (v === "transparent") return [
		0,
		0,
		0,
		0
	];
	const n = namedHex(v);
	if (n) return hex(n);
	const f = RE_FUNC.exec(v);
	if (!f) return void 0;
	const body = f[2];
	const [main, alpha, extra] = body.includes(",") ? [body] : body.split("/");
	if (extra !== void 0 || main === void 0) return void 0;
	const list = main.trim().split(body.includes(",") ? "," : /\s+/);
	if (alpha !== void 0) list.push(alpha);
	if (list.length < 3 || list.length > 4) return void 0;
	const a = list[3] === void 0 ? 1 : clamp(part(list[3], 1), 1);
	let rgb;
	if (f[1].startsWith("rgb")) rgb = list.slice(0, 3).map((c) => clamp(part(c, 255), 255));
	else rgb = hslChannels((part(list[0], 0, true) % 360 + 360) % 360 / 30, clamp(part(list[1], 1), 1), clamp(part(list[2], 1), 1));
	const out = [
		rgb[0],
		rgb[1],
		rgb[2],
		a
	];
	return out.some((c) => Number.isNaN(c)) ? void 0 : out;
}
/**
* `color-mix(in srgb, a p, b)` with `p` the weight of `a` (0–1), premultiplied as in
* CSS Color 5.
*/
function mixColors(a, b, p) {
	const q = 1 - p;
	const alpha = a[3] * p + b[3] * q;
	if (alpha === 0) return [
		0,
		0,
		0,
		0
	];
	const ch = (i) => (a[i] * a[3] * p + b[i] * b[3] * q) / alpha;
	return [
		ch(0),
		ch(1),
		ch(2),
		alpha
	];
}
const round10 = (n) => Math.round(n * 1e10) / 1e10;
/** `c` as khroma's HSL channels, unrounded. */
function rgbToHsl(c) {
	const [r, g, b] = [
		c[0] / 255,
		c[1] / 255,
		c[2] / 255
	];
	const max = Math.max(r, g, b);
	const min = Math.min(r, g, b);
	const l = (max + min) / 2;
	const d = max - min;
	let h = 0;
	let s = 0;
	if (d > 0) {
		s = d / (1 - Math.abs(2 * l - 1));
		if (max === r) h = ((g - b) / d + 6) % 6;
		else if (max === g) h = (b - r) / d + 2;
		else h = (r - g) / d + 4;
	}
	return [
		h * 60,
		s * 100,
		l * 100
	];
}
/**
* khroma's `change` of hue and lightness (its `adjust`, `lighten` and `darken`, which v12's
* themes derive with, D117): the hue turned by `dh` degrees (modulo 360, sign
* kept), the lightness moved by `dl` points and clamped to 0–100, and every channel rounded to
* 10 decimals as khroma writes them.
*/
function shiftHsl(c, dh, dl) {
	return [
		round10(dh === 0 ? c[0] : (c[0] + dh) % 360),
		round10(c[1]),
		round10(clamp(c[2] + dl, 100))
	];
}
/** HSL channels back to sRGB, as a browser converts `hsl()`. */
function hslToRgb(c, alpha) {
	const [x, y, z] = hslChannels((c[0] < 0 ? c[0] % 360 + 360 : c[0]) / 30, c[1] / 100, c[2] / 100);
	return [
		x,
		y,
		z,
		alpha
	];
}
/**
* `c` with its channels rounded to 10 decimals, as khroma writes rgb(): how v12's `invert` read
* a colour an HSL step made (D258), so a channel on .5 rounds as v12's does.
*/
function khromaRgb(c) {
	return [
		round10(c[0]),
		round10(c[1]),
		round10(c[2]),
		c[3]
	];
}
/**
* `c` with `r`, `g` and `b` added to its channels, each clamped to 0–255: khroma's
* `adjust(c, { r, g, b })`, which v12's quadrant fills derive with (D232).
*/
function adjustChannels(c, r, g, b) {
	return [
		clamp(c[0] + r, 255),
		clamp(c[1] + g, 255),
		clamp(c[2] + b, 255),
		c[3]
	];
}
function invertColor(c) {
	return [
		255 - c[0],
		255 - c[1],
		255 - c[2],
		c[3]
	];
}
const byte = (n) => Math.round(clamp(n, 255)).toString(16).padStart(2, "0");
/** Six hex digits, or eight when not opaque. */
function formatColor(c) {
	return "#" + byte(c[0]) + byte(c[1]) + byte(c[2]) + (c[3] >= 1 ? "" : byte(c[3] * 255));
}
const linear = (c) => {
	const s = c / 255;
	return s <= .04045 ? s / 12.92 : ((s + .055) / 1.055) ** 2.4;
};
/** WCAG 2 relative luminance (alpha ignored). */
function luminance(c) {
	return .2126 * linear(c[0]) + .7152 * linear(c[1]) + .0722 * linear(c[2]);
}
/** WCAG 2 contrast ratio, 1–21. Translucent colours should be composited first. */
function contrastRatio(a, b) {
	const la = luminance(a);
	const lb = luminance(b);
	return (Math.max(la, lb) + .05) / (Math.min(la, lb) + .05);
}
/** `top` painted over an opaque `bottom`. */
function composite(top, bottom) {
	const a = top[3];
	return [
		top[0] * a + bottom[0] * (1 - a),
		top[1] * a + bottom[1] * (1 - a),
		top[2] * a + bottom[2] * (1 - a),
		1
	];
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/url-policy.js
const DEFAULT_SCHEMES = [
	"http",
	"https",
	"mailto"
];
const RETIRED_LEVELS = /* @__PURE__ */ new Set([
	"antiscript",
	"sandbox",
	"default"
]);
/**
* Maps a configured `securityLevel` to one of the three v13 levels (D854). `strict` is the
* default; `loose` and `stricter` resolve as themselves with no warning. Legacy `antiscript`,
* `sandbox`, retired `default`, and unknown values resolve to `strict` with a warning.
*/
function resolveSecurityLevel(value, warn) {
	if (value === void 0 || value === "strict") return "strict";
	if (value === "loose" || value === "stricter") return value;
	warn?.({
		code: "SECURITY_LEVEL",
		message: levelWarning(value)
	});
	return "strict";
}
function levelWarning(value) {
	return RETIRED_LEVELS.has(String(value)) ? `securityLevel "${String(value)}" is no longer supported and is treated as "strict".` : `Unknown securityLevel ${JSON.stringify(value)}; using "strict".`;
}
const RE_SCHEME = /^([a-zA-Z][a-zA-Z0-9+.-]*):/;
const RE_NETWORK_PATH = /^[\\/]{2}/;
function decodePercent(uri) {
	try {
		return decodeURIComponent(uri);
	} catch {
		return uri;
	}
}
const RE_MARKUP = /[<>]/;
const RE_DATA_IMAGE = /^data:image\/(?:png|jpeg|gif|webp)(?:;base64)?,/i;
/** Whether `url` is a data URL of an allowed raster image type. */
function isImageDataUrl(url) {
	return RE_DATA_IMAGE.test(url) && !RE_MARKUP.test(url);
}
export { RE_GRADIENT_ID as A, GRADIENT_ATTRS as C, LINK_TARGETS as D, HREF_TAGS as E, isAllowedAttr as F, isAllowedTag as I, SVG_NS as M, TEXT_HOLDERS as N, NUMERIC_ATTRS as O, WRITABLE_TAGS as P, BLANK_REL as S, GRADIENT_TAGS as T, parseColor as _, decodePercent as a, ALLOWED_ATTRS as b, adjustChannels as c, formatColor as d, hslToRgb as f, mixColors as g, luminance as h, RE_SCHEME as i, RE_USER_GRADIENT_ID as j, PLAIN_ATTRS as k, composite as l, khromaRgb as m, RE_MARKUP as n, isImageDataUrl as o, invertColor as p, RE_NETWORK_PATH as r, resolveSecurityLevel as s, DEFAULT_SCHEMES as t, contrastRatio as u, rgbToHsl as v, GRADIENT_FIXED as w, ALLOWED_TAGS as x, shiftHsl as y };
