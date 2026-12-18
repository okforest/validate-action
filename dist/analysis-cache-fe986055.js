import { t as MermaidError } from "./errors-80307c91.js";
import { t as DEFAULT_FONT_FAMILY } from "./fonts-8d24b6d5.js";
import { f as TAILWIND_300, h as paletteSlots, l as INVERTED_SCALE, m as TAILWIND_50, o as BASE_PLOT, p as TAILWIND_400, u as LABEL_SCALE } from "./base-scales-6462cded.js";
import { i as redux, n as NEO_GIT_DARK_MODE, t as NEO_GIT } from "./redux-a721981d.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/redux-color.js
const theme$1 = {
	...redux,
	name: "redux-color",
	palettes: {
		plotColorArray: BASE_PLOT,
		borderColorArray: TAILWIND_400,
		bkgColorArray: TAILWIND_50,
		cScale: TAILWIND_300,
		cScaleInv: INVERTED_SCALE,
		cScaleLabel: LABEL_SCALE,
		seriesColorArray: [...paletteSlots((i) => `cScale${i}`), ...TAILWIND_50.slice(0, 8)],
		...NEO_GIT
	},
	darkModePalettes: NEO_GIT_DARK_MODE
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/specs/default.js
const INK = "#1f2240";
const theme = {
	...theme$1,
	name: "default",
	family: "indigo",
	base: {
		...theme$1.base,
		fontFamily: DEFAULT_FONT_FAMILY,
		primaryTextColor: INK,
		lineColor: INK
	},
	palettes: {
		...theme$1.palettes,
		plotColorArray: ["#c9cbf5", ...paletteSlots((i) => `borderColorArray${(i + 2) % 12}`)]
	},
	tokens: {
		...theme$1.tokens,
		diamondRadius: 4
	},
	values: {
		...theme$1.values,
		primaryBorderColor: "#6a6fdc",
		mainBkg: "#f0f1fe"
	}
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/registry.js
/** The themes 13.0 ships (D64, D151, D180, D909). */
const THEME_NAMES = [
	"default",
	"dark",
	"redux-color",
	"redux",
	"redux-dark",
	"redux-dark-color",
	"classic",
	"classic-dark",
	"forest",
	"neutral",
	"base",
	"neo",
	"neo-dark"
];
/** The theme used when none is set (D909, amending D151). */
const DEFAULT_THEME = "default";
/** The theme `theme: 'auto'` uses under `prefers-color-scheme: dark` (D909). */
const AUTO_DARK_THEME = "dark";
const LOADERS = {
	"redux-color": () => Promise.resolve({ default: theme$1 }),
	redux: () => Promise.resolve({ default: redux }),
	"redux-dark": () => import("./redux-dark-b1efe7c2.js"),
	"redux-dark-color": () => import("./redux-dark-color-6b48212b.js"),
	default: () => Promise.resolve({ default: theme }),
	dark: () => import("./dark-8839ca2e.js"),
	classic: () => import("./classic-94be2935.js"),
	"classic-dark": () => import("./classic-dark-cc4bd391.js"),
	forest: () => import("./forest-3642edc2.js"),
	neutral: () => import("./neutral-9e2cd5ae.js"),
	base: () => import("./base-062591bb.js"),
	neo: () => import("./neo-52c2230c.js"),
	"neo-dark": () => import("./neo-dark-a76ea180.js")
};
/**
* v12 themes that are not shipped yet, and the shipped theme that stands in for each, always
* with a `THEME_UNAVAILABLE` warning (D151).
*/
const STAND_INS = { null: "base" };
const loaded = /* @__PURE__ */ new Map([
	["default", theme],
	["redux-color", theme$1],
	["redux", redux]
]);
function isThemeName(name) {
	return typeof name === "string" && THEME_NAMES.includes(name);
}
/**
* The shipped theme for a config `theme` value. Unknown names fall back to the default with
* a warning (v12 passed over unknown theme names too).
*/
function resolveThemeName(theme, warn) {
	if (theme === void 0 || theme === null || theme === "") return { name: DEFAULT_THEME };
	if (theme === "auto") return {
		name: DEFAULT_THEME,
		dark: AUTO_DARK_THEME
	};
	if (isThemeName(theme)) return { name: theme };
	const key = String(theme);
	const name = (Object.hasOwn(STAND_INS, key) ? STAND_INS[key] : void 0) ?? "default";
	warn?.({
		code: "THEME_UNAVAILABLE",
		message: `Theme ${JSON.stringify(key.slice(0, 40))} is not available; using ${name}.`
	});
	return { name };
}
/** Loads a built-in theme spec. */
async function loadTheme(name) {
	const hit = loaded.get(name);
	if (hit) return hit;
	const spec = (await LOADERS[name]()).default;
	loaded.set(name, spec);
	return spec;
}
/** A theme spec that is already loaded, for synchronous rendering; the default always is. */
function loadedTheme(name) {
	return loaded.get(name);
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/analysis-cache.js
/**
* Whether an analysis's SVG draws write `data-ast` (R-PARSE-8): as the integrator says
* (`output.dataAst`); unset, for a plugin that parses lean only when an extension reads the AST
* (`postParse`), and always for one that does not (its parse always gives the ids).
*/
function dataAstOf(options, plugin, readsAst) {
	return options.output?.dataAst ?? (!plugin.leanParse || readsAst);
}
/**
* The parse step of an analysis (DESIGN §3 step 3): lean when `lean` (DESIGN §4.2), with the
* model's AST ids when `astIds`. A lean parse with an error is parsed again in full, so the
* error and its diagnostics are the full parse's. Returns the lean view of the result, and the
* result itself when it is full.
*/
function parseStep(plugin, text, ctx, lean, astIds) {
	let parse = plugin.parse(text, lean ? {
		...ctx,
		lean,
		astIds
	} : ctx);
	if (parse.lean && parse.diagnostics.some((d) => d.severity === "error")) parse = plugin.parse(text, ctx);
	if (parse.lean) return { lean: parse };
	const full = parse;
	const { model, diagnostics, embeds, edgeCount } = full;
	return {
		lean: {
			lean: true,
			model,
			diagnostics,
			embeds,
			edgeCount
		},
		full
	};
}
/** `plugin`'s full parse: a plugin gives a lean one only when asked for it. */
function fullParse(plugin, text, ctx) {
	const parse = plugin.parse(text, ctx);
	if (parse.lean) throw new MermaidError("INTERNAL", `${plugin.id}: lean parse unasked`);
	return parse;
}
/** Config section name(s) for a detected diagram and its plugin. */
function sectionOf(detected, plugin) {
	const own = plugin?.configSection ?? plugin?.id ?? detected.id;
	return detected.section && detected.section !== own ? [detected.section, own] : own;
}
const CACHE_SIZE = 32;
/** The analyses of recent texts, each valid only for the snapshot it was made with. */
var AnalysisCache = class {
	entries = /* @__PURE__ */ new Map();
	get(text, snap) {
		const hit = this.entries.get(text);
		return hit && hit.snap === snap ? hit.analysis : void 0;
	}
	set(text, snap, analysis) {
		this.entries.delete(text);
		this.entries.set(text, {
			snap,
			analysis
		});
		if (this.entries.size > CACHE_SIZE) this.entries.delete(this.entries.keys().next().value);
	}
	clear() {
		this.entries = /* @__PURE__ */ new Map();
	}
};
export { sectionOf as a, loadedTheme as c, parseStep as i, resolveThemeName as l, dataAstOf as n, DEFAULT_THEME as o, fullParse as r, loadTheme as s, AnalysisCache as t };
