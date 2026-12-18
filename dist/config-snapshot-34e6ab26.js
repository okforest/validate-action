import { a as asLimitError, c as checkOutput, d as resolveLimits } from "./limits-ae4e8715.js";
import { t as MermaidError } from "./errors-80307c91.js";
import { n as treeWriter, t as streamWriter } from "./writer-da0da626.js";
import { C as styleScope } from "./style-6f851805.js";
import { n as inertProblem } from "./inert-aabe0a26.js";
import { d as expandSecure, f as isObject, g as KEY_TREE, h as KEY_NOTES, m as INTEGRATOR_ONLY_KEYS, p as withFragments, u as applyAliases } from "./registry-e0b697ac.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/config/data-key.js
/**
* A text form of plain data that differs for any two different values: strings, numbers (`-0`
* and `NaN` included), booleans, `null`, `undefined`, arrays, and objects whose prototype is
* `Object.prototype` or `null`, their keys in order. Undefined when the value holds anything else
* (a function, a date, a class instance, an array with a hole): such a value has no key.
* What is derived from a config value alone can be kept by this key (a resolved diagram-text
* config, a theme's derived parts).
*/
function dataKey(value) {
	if (typeof value === "string") return JSON.stringify(value);
	if (typeof value === "number") return Object.is(value, -0) ? "-0" : String(value);
	if (typeof value === "boolean" || value === null || value === void 0) return String(value);
	let parts;
	let open = "{";
	if (Array.isArray(value)) {
		parts = value.map(dataKey);
		open = "[";
	} else {
		const proto = typeof value === "object" ? Object.getPrototypeOf(value) : void 0;
		if (proto !== Object.prototype && proto !== null) return void 0;
		const o = value;
		parts = Object.keys(o).map((k) => {
			const v = dataKey(o[k]);
			return v === void 0 ? v : `${JSON.stringify(k)}:${v}`;
		});
	}
	if (parts.includes(void 0)) return void 0;
	return open + parts.join(",") + (open === "[" ? "]" : "}");
}
/** Start of a stage; pass the result to `stageEnd`. Returns 0 when timing is off. */
function stageStart() {
	return 0;
}
/** End of a stage started with `stageStart`. */
function stageEnd(stage, start) {}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/pipeline/draw.js
/**
* The synchronous back half of a render (DESIGN §3 `renderSync` steps 4–6): layout, render,
* serialise, with the bench's stage brackets (R-PERF-5). With extension hooks it also runs
* `postParse`, `postLayout` and `postRender`, hands the writer the active outline drawer (D302),
* then re-checks the allow-list (R-SEC-2).
*/
/** `postParse` on the AST (DESIGN §12.2): only data for the hooks, never for the drawing. */
function postParse(hooks) {
	if (hooks?.ast) hooks.run.postParse(hooks.ast);
}
const VIEW_BOX = /^<svg\b[^>]*?\sviewBox="(-?[\d.]+) (-?[\d.]+) ([\d.]+) ([\d.]+)"/;
/** The writer as it is: a render without line hops. */
const plainEdges = (w) => w;
/** Layout, then the `postLayout` hooks with the profile's units (D86). */
function laidOut(plugin, model, ctx, run) {
	const layout = plugin.layout ? plugin.layout(model, ctx) : void 0;
	if (!run) return layout;
	const units = ctx.units.id;
	return run.postLayout({
		kind: plugin.layoutKind,
		diagram: plugin.id,
		units,
		layout
	}).layout;
}
function drawDiagram(plugin, model, ctx, hooks, edges = plainEdges) {
	let svg;
	try {
		const run = hooks?.run;
		postParse(hooks);
		const layout = laidOut(plugin, model, ctx, run);
		const gradient = ctx.theme.gradient();
		const outline = run?.outline();
		const idPrefix = () => ctx.idPrefix;
		const dataAst = ctx.dataAst !== false;
		const options = outline ? {
			gradient,
			idPrefix,
			dataAst,
			outline: outline.draw
		} : {
			gradient,
			idPrefix,
			dataAst
		};
		if (run?.editsTree) {
			const w = edges(treeWriter(options));
			plugin.render(model, layout, ctx, w);
			run.postRender(w.tree);
			svg = w.finish();
		} else {
			const w = edges(streamWriter(options));
			plugin.render(model, layout, ctx, w);
			svg = w.finish();
		}
		if (run?.editsTree || outline?.wrote) {
			const problem = inertProblem(svg, {
				securityLevel: ctx.securityLevel,
				linkSchemes: ctx.linkSchemes,
				themeStyle: ctx.theme.autoDeclarations() !== void 0,
				gradient: gradient?.id ?? false,
				scope: styleScope(ctx.idPrefix)
			});
			if (problem !== void 0) throw new MermaidError("INTERNAL", `${outline && !run?.editsTree ? `Extension "${outline.id}"'s outline` : "An extension's postRender"} output fails the allow-list: ${problem}`);
		}
	} catch (error) {
		throw asLimitError(error) ?? error;
	}
	checkOutput(svg, ctx.limits);
	const box = VIEW_BOX.exec(svg);
	return {
		svg,
		width: box ? Number(box[3]) : 0,
		height: box ? Number(box[4]) : 0
	};
}
/**
* The text counterpart of {@link drawDiagram} (DESIGN §6.3): layout with `ctx` (the cell
* profile and measurer), then the `ascii` hook. With hooks, `postParse` and `postLayout` run as
* for SVG and `postRender` never does (D86). `ctx.limits.maxOutputLength` caps the text.
*/
function drawText(plugin, ascii, model, ctx, hooks) {
	let text;
	try {
		postParse(hooks);
		text = ascii(model, laidOut(plugin, model, ctx, hooks?.run), ctx);
	} catch (error) {
		throw asLimitError(error) ?? error;
	}
	checkOutput(text, ctx.limits);
	return text;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/config/freeze.js
/** Freezes a plain-data value and everything reachable from it; returns the same value. */
function deepFreeze(value) {
	if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
		Object.freeze(value);
		for (const child of Object.values(value)) deepFreeze(child);
	}
	return value;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/config/generated/defaults.js
/** Top-level defaults, and core's own engine sections. Diagram sections live in their own packages. */
const CORE_DEFAULTS$1 = {
	"theme": "default",
	"layout": "layered",
	"lineHops": false,
	"maxTextSize": 5e4,
	"maxEdges": 5e3,
	"darkMode": false,
	"imageLabels": false,
	"fontFamily": "Arimo, Arial, \"Liberation Sans\", Helvetica, sans-serif",
	"logLevel": 5,
	"securityLevel": "strict",
	"startOnLoad": false,
	"arrowMarkerAbsolute": false,
	"secure": [
		"secure",
		"securityLevel",
		"startOnLoad",
		"maxTextSize",
		"suppressErrorRendering",
		"maxEdges"
	],
	"legacyMathML": false,
	"forceLegacyMathML": false,
	"deterministicIds": false,
	"swimlane": {
		"useMaxWidth": true,
		"theme": "default",
		"layout": "swimlane",
		"lineHops": "arc",
		"ignoreCrossLaneEdges": true,
		"optimizeRanksByCrossings": true,
		"automaticLaneOrdering": false
	},
	"markdownAutoWrap": true,
	"markdownAlwaysOn": false,
	"suppressErrorRendering": false
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/config/resolve.js
/**
* `resolveConfig`: one render's config sources merged in v12's order into a frozen object
* (DESIGN §9, R-CONF-1…5, R-ARCH-5, D72).
*
* Merge order, lowest first: core defaults, the diagram plugin's section defaults,
* `initialize()`, front matter `config`, then each `%%{init}%%` directive in source order.
* This mirrors v12's `config.ts` (`setSiteConfig`, `addDirective`, `updateCurrentConfig`,
* `resolveAppearance`) and `utils/sanitizeDirective.ts`, without global state.
*/
/** Never copied from any source: they would reach `Object.prototype` on assignment. */
const POLLUTION_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
/**
* The keys a diagram section may set over the top-level one (v12's `theme` and `layout`, and
* `markdownAlwaysOn`, D799), each with the type a value must have to count. They are resolved
* onto the top level, so a stage reads one key whatever section set it.
*/
const APPEARANCE = {
	theme: "string",
	layout: "string",
	markdownAlwaysOn: "boolean"
};
const APPEARANCE_KEYS = Object.keys(APPEARANCE);
const ignore = () => void 0;
/** v12 `sanitizeDirective`: theme variables from diagram text must match this. */
const THEME_VARIABLE_VALUE = /^[\d "#%(),.;A-Za-z]+$/;
/** CSS colour functions (`checkCssColor` in `svg/style.ts`) that diagram text cannot hold (#1442). */
const COLOR_FUNCTION = /(?:^|,)\s*(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color(?:-mix)?|light-dark)\(/i;
const CSS_KEYS = [
	"themeCSS",
	"fontFamily",
	"altFontFamily"
];
/** Resolves the integrator's side of a config (see {@link resolveConfig}). */
function resolveSite(defaults, initialize, pluginDefaults, options = {}) {
	const warn = options.warn ?? ignore;
	const looks = lookStripper(warn);
	const fragments = options.fragments ?? [];
	const aliases = fragments.flatMap((f) => f.aliases ?? []);
	const plugin = looks.strip(clone(pluginDefaults ?? {}));
	const tree = withFragments(KEY_TREE, fragments);
	for (const key of Object.keys(plugin)) tree[key] ??= "open";
	const coreDefaults = clone(defaults);
	for (const f of fragments) if (f.defaults) merge(coreDefaults, clone(f.defaults));
	const base = looks.strip(clone(coreDefaults));
	merge(base, plugin);
	const site = check(looks.strip(clone(applyAliases(initialize ?? {}, aliases)), "initialize"), tree, "initialize", warn);
	merge(base, site);
	const secure = /* @__PURE__ */ new Set([
		...INTEGRATOR_ONLY_KEYS,
		...stringList(base.secure),
		...fragments.flatMap((f) => f.secure ?? [])
	]);
	expandSecure(secure, aliases, initialize);
	const section = options.section ?? soleKey(plugin);
	const sections = [section ?? []].flat();
	const keys = sections[1] ? Object.keys(Object(tree[sections[0]])).filter((k) => k !== "curve" && sections.every((s) => k in Object(tree[s]))) : APPEARANCE_KEYS;
	const layers = {
		base: deepFreeze({ ...base }),
		site: deepFreeze(site),
		plugin: deepFreeze(plugin),
		defaults: deepFreeze(looks.strip(coreDefaults)),
		keys,
		sections
	};
	return {
		plain: layered(layers, {}),
		...layers,
		tree,
		secure,
		section,
		lookWarned: looks.warned(),
		aliases
	};
}
/**
* Merges diagram text (front matter, then directives) over a resolved site. With `under` (an
* embedded diagram's host config, ADR-15), the text goes over that, and that over the site.
* `theme` and `layout` still resolve from the text and the site.
*/
function resolveText(site, frontMatter, directives = [], options = {}) {
	const { under } = options;
	if (frontMatter === void 0 && directives.length === 0 && !under) return site.plain;
	const warn = options.warn ?? ignore;
	const looks = lookStripper(warn, site.lookWarned);
	const text = {};
	const sources = [[frontMatter, "frontMatter"], ...directives.map((d) => [d, "directive"])];
	for (const [input, source] of sources) {
		if (!isObject(input)) continue;
		const rawAllowed = stripSecureKeys(input, site.secure, source, warn);
		const aliased = site.aliases.length > 0 ? applyAliases(rawAllowed, site.aliases) : rawAllowed;
		const allowed = aliased === rawAllowed ? rawAllowed : stripSecureKeys(aliased, site.secure, source, warn);
		merge(text, check(stripSecureAppearance(looks.strip(allowed, source), site, source, warn), site.tree, source, warn));
	}
	if (typeof text.fontFamily === "string" && !site.secure.has("themeVariables")) {
		const vars = isObject(text.themeVariables) ? text.themeVariables : {};
		if (vars.fontFamily === void 0) text.themeVariables = {
			...vars,
			fontFamily: text.fontFamily
		};
	}
	return layered(site, text, under);
}
function warnSecure(path, source, warn) {
	warn({
		code: "CONFIG_SECURE_KEY",
		path,
		source,
		message: `Config key "${path}" can only be set by the integrator, not by diagram text; ignored.`
	});
}
function stripSecureKeys(input, secure, source, warn) {
	const out = {};
	for (const [key, value] of Object.entries(input)) {
		if (POLLUTION_KEYS.has(key)) continue;
		if (secure.has(key)) warnSecure(key, source, warn);
		else out[key] = value;
	}
	return out;
}
/** Drops section-scoped appearance keys (`flowchart.theme`, …) whose top-level key is secure. */
function stripSecureAppearance(config, { sections, secure }, source, warn) {
	if (sections.length === 0) return config;
	const blocked = APPEARANCE_KEYS.filter((k) => secure.has(k));
	if (blocked.length === 0) return config;
	for (const section of sections) {
		const value = config[section];
		if (!isObject(value)) continue;
		let copy;
		for (const k of blocked) {
			if (!Object.hasOwn(value, k)) continue;
			copy ??= { ...value };
			delete copy[k];
			warnSecure(`${section}.${k}`, source, warn);
		}
		if (copy !== void 0) config[section] = copy;
	}
	return config;
}
function layered(layers, text, under) {
	const config = { ...layers.base };
	if (under) merge(config, under);
	merge(config, text);
	resolveAppearance(config, [
		text,
		layers.site,
		layers.plugin,
		layers.defaults
	], layers);
	return deepFreeze(config);
}
/**
* `look` is removed (D153): whatever value it has, at the top level or in any section, it
* is dropped before the schema check, so it is never a `CONFIG_UNKNOWN_KEY` and never reaches
* the resolved config. The first one a user source sets earns one `LOOK_REMOVED` warning;
* defaults (core or plugin) are stripped silently. A plugin that wants `look: handDrawn` as
* an alias claims it through the plugin config mechanism (D153), not here.
*/
function lookStripper(warn, already = false) {
	let warned = already;
	const report = (path, source) => {
		if (warned || source === void 0) return;
		warned = true;
		const note = KEY_NOTES.look;
		warn({
			code: "LOOK_REMOVED",
			path,
			source,
			message: [`Config key "${path}" is ignored: \`look\` was removed in ${note?.since ?? "v13"}.`, note?.replacement === void 0 ? void 0 : `Replacement: ${note.replacement}.`].filter((s) => s !== void 0).join(" ")
		});
	};
	/** Removes `look` from `config` and its sections in place; `source` undefined = silent. */
	const strip = (config, source) => {
		if ("look" in config) {
			delete config.look;
			report("look", source);
		}
		for (const [key, value] of Object.entries(config)) if (key !== "themeVariables" && isObject(value) && "look" in value) {
			const copy = { ...value };
			delete copy.look;
			config[key] = copy;
			report(`${key}.look`, source);
		}
		return config;
	};
	return {
		strip,
		warned: () => warned
	};
}
/**
* v12 `resolveAppearance`: `theme` and `layout` (and `markdownAlwaysOn`, which the label
* handler reads at the top level only) land on the top level, highest first:
* diagram text, `initialize()`, the diagram's default, the global default. Within a layer
* the diagram-scoped value beats the global one. (v12 also passed over unknown theme names;
* that check belongs with the theme registry, core/theme.)
*/
function resolveAppearance(config, layers, { sections, keys }) {
	for (const key of keys) {
		const top = APPEARANCE[key];
		const value = appearanceOf(layers, sections, key, top);
		if (value === void 0) continue;
		if (top) config[key] = value;
		for (const s of sections) {
			const scoped = scopedOf(config, s);
			if ((sections[1] || scoped?.[key] !== void 0) && scoped?.[key] !== value) config[s] = {
				...scoped,
				[key]: value
			};
		}
	}
}
function scopedOf(layer, s) {
	const value = layer[s];
	return isObject(value) ? value : void 0;
}
/** The first value of `key` in `layers`, each layer's sections before its top level. */
function appearanceOf(layers, sections, key, top) {
	for (const layer of layers) {
		for (const s of sections) {
			const v = scopedOf(layer, s)?.[key];
			if (top ? typeof v === top : v !== void 0) return v;
		}
		if (top && typeof layer[key] === top) return layer[key];
	}
}
/** Copies `input`, checking every key against the schema tree and sanitising diagram text. */
function check(input, tree, source, warn) {
	const fromText = source !== "initialize";
	const walkObject = (value, node, path) => {
		const out = {};
		for (const [key, child] of Object.entries(value)) {
			if (POLLUTION_KEYS.has(key) || child === void 0 || child === null && !path.startsWith("grid.placements.")) continue;
			const at = path === "" ? key : `${path}.${key}`;
			const childNode = typeof node === "object" ? node[key] : "open";
			if (childNode === void 0) {
				warn({
					code: "CONFIG_UNKNOWN_KEY",
					path: at,
					source,
					message: fromText ? `Unknown config key "${at}"; ignored.` : `Unknown config key "${at}".`
				});
				if (!fromText) out[key] = clone(child);
				continue;
			}
			if (childNode === "removed" || childNode === "moved") {
				const note = KEY_NOTES[at];
				const moved = childNode === "moved";
				warn({
					code: moved ? "CONFIG_MOVED_KEY" : "CONFIG_REMOVED_KEY",
					path: at,
					source,
					message: [
						moved ? `Config key "${at}" moved to ${note?.movedTo ?? "another package"}.` : `Config key "${at}" was removed in ${note?.since ?? "v13"} and has no effect.`,
						note?.reason,
						note?.replacement === void 0 ? void 0 : `Replacement: ${note.replacement}.`
					].filter((s) => s !== void 0).join(" ")
				});
				if (moved) out[key] = clone(child);
				continue;
			}
			const kept = walkValue(child, childNode, at, key);
			if (kept !== void 0) out[key] = kept ?? NaN;
		}
		return out;
	};
	const walkValue = (value, node, path, key) => {
		if (isObject(value)) {
			const out = walkObject(value, node, path);
			if (fromText && path === "themeVariables") sanitizeThemeVariables(out, source, warn);
			return out;
		}
		if (Array.isArray(value)) return value.map((item, i) => walkValue(item, node, `${path}.${i}`, key));
		if (fromText && typeof value === "string") {
			if (value.includes("<") || value.includes(">") || value.includes("url(data:")) {
				warn({
					code: "CONFIG_UNSAFE_VALUE",
					path,
					source,
					message: `Config value of "${path}" contains markup or a data URL; ignored.`
				});
				return;
			}
			if (CSS_KEYS.some((css) => key.includes(css))) return balancedCss(value);
		}
		return value;
	};
	return isObject(input) ? walkObject(input, tree, "") : {};
}
/** Advances paren depth, returning -1 on unbalanced parens or tokens after a closing `)`. */
function parenStep(d, closed, ch) {
	if (ch === "(") return closed ? -1 : d + 1;
	if (ch === ")") return d - 1;
	return d === 0 && closed && ch !== "," && ch > " " ? -1 : d;
}
/**
* True when `value` is a CSS colour function (or a comma-separated palette containing one)
* with balanced parentheses, no `;` or `:` declaration syntax, and no trailing tokens (#1442).
*/
function isColorFunction(value) {
	if (/[;:]/.test(value) || !COLOR_FUNCTION.test(value)) return false;
	let d = 0;
	let closed = false;
	for (const ch of value) {
		d = parenStep(d, closed, ch);
		if (d < 0) return false;
		closed = d === 0 && (ch === ")" || closed && ch !== ",");
	}
	return d === 0;
}
/**
* v12 `sanitizeDirective`: blank diagram-text `themeVariables` outside its character set.
* A colour function (e.g. `color-mix()`, `light-dark()`, `color(display-p3 …)`, or alpha `/`)
* warns `THEME_VARIABLE_DROPPED` instead of falling back silently (#1442).
*/
function sanitizeThemeVariables(out, source, warn) {
	for (const [name, v] of Object.entries(out)) {
		if (typeof v !== "string" || THEME_VARIABLE_VALUE.test(v)) continue;
		if (isColorFunction(v)) warn({
			code: "THEME_VARIABLE_DROPPED",
			path: `themeVariables.${name}`,
			source,
			message: `themeVariables.${name} value ${JSON.stringify(v.slice(0, 60))} is not allowed and was dropped.`
		});
		out[name] = "";
	}
}
/** v12 `sanitizeCss`. */
function balancedCss(value) {
	let open = 0;
	let close = 0;
	for (const ch of value) {
		if (open < close) return "{ /* ERROR: Unbalanced CSS */ }";
		if (ch === "{") open++;
		else if (ch === "}") close++;
	}
	return open === close ? value : "{ /* ERROR: Unbalanced CSS */ }";
}
/**
* Deep-merges `src` into `dst` as v12's `assignWithDepth` did: arrays union, nullish skipped.
* Frozen objects and arrays in `dst` are shared with a resolved site: they are copied, not changed.
*/
function merge(dst, src) {
	for (const [key, value] of Object.entries(src)) {
		if (value === void 0 || value === null || POLLUTION_KEYS.has(key)) continue;
		const current = dst[key];
		if (isObject(value)) {
			if (isObject(current)) {
				const into = Object.isFrozen(current) ? { ...current } : current;
				dst[key] = into;
				merge(into, value);
			} else {
				const fresh = {};
				merge(fresh, value);
				dst[key] = fresh;
			}
		} else if (Array.isArray(value) && Array.isArray(current)) {
			const into = Object.isFrozen(current) ? [...current] : current;
			dst[key] = into;
			for (const item of value) if (!into.includes(item)) into.push(clone(item));
		} else dst[key] = clone(value);
	}
}
/** A mutable deep copy of plain data, skipping pollution keys. */
function clone(value) {
	if (Array.isArray(value)) return value.map(clone);
	if (isObject(value)) {
		const out = {};
		for (const [key, child] of Object.entries(value)) if (!POLLUTION_KEYS.has(key)) out[key] = clone(child);
		return out;
	}
	return value;
}
function stringList(value) {
	return Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
}
function soleKey(value) {
	const keys = Object.keys(value);
	return keys.length === 1 ? keys[0] : void 0;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/config/index.js
/**
* Config: the schema-generated `MermaidConfig` types and defaults, and `resolveConfig`,
* which merges one render's config sources into a frozen object (DESIGN §9).
*/
/** Top-level defaults from the schema, frozen. Diagram sections come from their packages. */
const CORE_DEFAULTS = deepFreeze(CORE_DEFAULTS$1);
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/config-snapshot.js
/**
* Config snapshots (R-ARCH-4, D72): the frozen `initialize()` config and integrator options an
* API object renders with, per-call overlays of them, the config a diagram's init directives
* give, and the integrator's side of a resolved config, cached per snapshot.
*/
const INTEGRATOR_KEYS = [
	"measurer",
	"deterministic",
	"fontTables",
	"linkSchemes",
	"output",
	"limits"
];
const isPlain = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
const UNSAFE = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
function copyValue(v) {
	if (Array.isArray(v)) return v.map(copyValue);
	return isPlain(v) ? mergeInto({}, v) : v;
}
function mergeInto(target, source) {
	for (const [k, v] of Object.entries(source)) {
		if (UNSAFE.has(k) || v === void 0) continue;
		const t = target[k];
		target[k] = isPlain(v) ? mergeInto(isPlain(t) ? { ...t } : {}, v) : copyValue(v);
	}
	return target;
}
function freeze(value) {
	if (typeof value === "object" && value !== null && !Object.isFrozen(value)) {
		Object.freeze(value);
		for (const child of Object.values(value)) freeze(child);
	}
	return value;
}
function withLimits(config, options) {
	return {
		config,
		options,
		limits: resolveLimits(config, options.limits)
	};
}
/** Keys sorted, so equal configs serialise equally whatever their key order. */
function stableJson(value) {
	if (Array.isArray(value)) return `[${value.map(stableJson).join(",")}]`;
	if (value && typeof value === "object") return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stableJson(value[k])}`).join(",")}}`;
	return JSON.stringify(value) ?? "null";
}
/**
* Integrator options as they enter a key: a measurer counts by its `id`, and font tables by the
* `id` of `table`, their table measurer (DESIGN §5.1, D645).
*/
function optionsKey(options, table) {
	const { measurer, fontTables: _fontTables, ...rest } = options;
	const key = measurer ? {
		...rest,
		measurer: measurer.id
	} : rest;
	return table && table.id !== "table" ? {
		...key,
		fontTables: table.id
	} : key;
}
/**
* `mermaid-<FNV-1a 32 of text + resolved config + integrator options + unit profile>`: distinct
* per diagram, deterministic (R-SVG-3, R-ARCH-6). Pass options through `optionsKey`, so a
* measurer counts by its id and never by its state. The px profile adds nothing, so SVG ids
* are as before units joined the key.
*/
function defaultIdPrefix(text, config, options, units) {
	const unit = units.id === "px" ? "" : `\u0000${units.id}`;
	const input = `${text}\u0000${stableJson(config)}\u0000${stableJson(options)}${unit}`;
	let h = 0x811c9dc5;
	for (let i = 0; i < input.length; i++) {
		h ^= input.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return `mermaid-${(h >>> 0).toString(36)}`;
}
/** The frozen snapshot of an `initialize()` config; non-plain inputs initialize with defaults. */
function snapshot(input) {
	const config = {};
	const options = {};
	if (isPlain(input)) {
		for (const [k, v] of Object.entries(input)) if (INTEGRATOR_KEYS.includes(k)) options[k] = v;
		else if (!UNSAFE.has(k)) config[k] = v;
	}
	const merged = mergeInto({}, config);
	if (typeof merged.fontFamily === "string") {
		const vars = merged.themeVariables ?? {};
		if (vars.fontFamily === void 0) merged.themeVariables = {
			...vars,
			fontFamily: merged.fontFamily
		};
	}
	return withLimits(freeze(merged), Object.freeze(options));
}
function overlay(base, extra) {
	const next = snapshot(extra);
	const limits = base.options.limits || next.options.limits ? {
		...base.options.limits,
		...next.options.limits
	} : void 0;
	return withLimits(freeze(mergeInto(mergeInto({}, base.config), next.config)), Object.freeze({
		...base.options,
		...next.options,
		...limits ? { limits } : {}
	}));
}
const OVERLAY_CACHE_SIZE = 16;
/**
* Per-call configs merged over the `initialize()` snapshot. Equal per-call configs over the same
* defaults give the same snapshot, so `prepare(text, o)` then `renderSync(text, o)` hits the
* parse cache, and a fresh but equal object (or one changed in place) is keyed by what it
* holds, not by its identity.
*/
var Overlays = class {
	base;
	snapshots = /* @__PURE__ */ new Map();
	measurerIds = /* @__PURE__ */ new WeakMap();
	measurers = 0;
	/** `site` with `extra` merged over it. */
	get(site, extra) {
		if (this.base !== site) {
			this.snapshots.clear();
			this.base = site;
		}
		const key = this.key(extra);
		let s = this.snapshots.get(key);
		if (s) this.snapshots.delete(key);
		else {
			s = overlay(site, extra);
			if (this.snapshots.size >= OVERLAY_CACHE_SIZE) this.snapshots.delete(this.snapshots.keys().next().value);
		}
		this.snapshots.set(key, s);
		return s;
	}
	key(extra) {
		const { measurer, ...rest } = extra;
		if (measurer === void 0 || measurer === null || typeof measurer !== "object") return stableJson(extra);
		let n = this.measurerIds.get(measurer);
		if (n === void 0) this.measurerIds.set(measurer, n = ++this.measurers);
		return `${n}\u0000${stableJson(rest)}`;
	}
};
function applyInitConfig(args, first, last, own) {
	const value = args.config;
	if (value === void 0) return;
	delete args.config;
	const set = (s, v) => {
		args[s] = isPlain(args[s]) && isPlain(v) ? mergeInto({ ...args[s] }, v) : v;
	};
	if (last && isPlain(value)) for (const [k, v] of Object.entries(value)) set(k in own ? first : last, { [k]: v });
	else set(first, value);
}
/**
* Init directive config in source order (v12's `config` key moved into the section). With a
* chain of sections (`['swimlane', 'flowchart']`, D534), each `config` key goes to the first
* section when that section's schema has it (`look` and any key without a default included),
* else to the last; keys both schemas have resolve into both (`resolveAppearance`).
*/
function directiveConfig(pre, section) {
	const out = [];
	if (pre.directives.length === 0) return out;
	const [first, last] = typeof section === "string" ? [section] : section ?? [];
	const own = KEY_TREE[first];
	for (const d of pre.directives) if (d.kind === "wrap") out.push({ wrap: true });
	else if (d.kind === "init" && isPlain(d.args)) {
		const args = { ...d.args };
		if (first) applyInitConfig(args, first, last, own);
		out.push(args);
	}
	return out;
}
function getOrSet(map, key, create) {
	let value = map.get(key);
	if (value === void 0) map.set(key, value = create());
	return value;
}
function buildPluginDefaults(plugin, detected) {
	const defaults = {};
	if (plugin.configDefaults) defaults[plugin.configSection ?? plugin.id] = plugin.configDefaults;
	if (detected.section) defaults[detected.section] = CORE_DEFAULTS[detected.section];
	if (plugin.layoutEngine) defaults.layout = plugin.layoutEngine.default;
	if (detected.layout) defaults.layout = detected.layout;
	return defaults;
}
function resolveSiteConfig(snap, plugin, detected, section, fragments) {
	const recorded = [];
	return {
		site: resolveSite(CORE_DEFAULTS, snap.config, buildPluginDefaults(plugin, detected), {
			warn: (w) => void recorded.push(w),
			section,
			...fragments.length > 0 ? { fragments } : {}
		}),
		warnings: recorded
	};
}
/**
* Everything in a resolved config but the diagram text's own part depends only on the
* snapshot, the plugin, the detected type and the registered config fragments: it is resolved
* once, and its warnings replayed.
*/
var SiteConfigs = class {
	bySnapshot = /* @__PURE__ */ new WeakMap();
	fragments = [];
	get(snap, plugin, detected, section, fragments) {
		if (fragments !== this.fragments) {
			this.fragments = fragments;
			this.bySnapshot = /* @__PURE__ */ new WeakMap();
		}
		return getOrSet(getOrSet(getOrSet(getOrSet(this.bySnapshot, snap, () => /* @__PURE__ */ new WeakMap()), plugin, () => /* @__PURE__ */ new Map()), detected.type, () => /* @__PURE__ */ new Map()), String(section), () => resolveSiteConfig(snap, plugin, detected, section, fragments));
	}
};
const TEXT_CONFIGS = 8;
/**
* `resolveText` over `hit`'s site, kept for the last few text configs of each site config: it is
* a pure function of the site and the values of the front matter `config` and the directives, so
* equal values give the same frozen config and the same warnings, which are replayed. Keyed by
* those values (`dataKey`), never by the diagram's text: two diagrams share an entry only when
* their text configs are equal.
*/
function textConfig(texts, hit, front, directives, warn) {
	const key = front || directives[0] ? dataKey([front, directives]) : void 0;
	if (key === void 0) return resolveText(hit.site, front, directives, { warn });
	let byKey = texts.get(hit);
	if (!byKey) texts.set(hit, byKey = /* @__PURE__ */ new Map());
	let t = byKey.get(key);
	if (t) byKey.delete(key);
	else {
		const warnings = [];
		t = [resolveText(hit.site, front, directives, { warn: (w) => void warnings.push(w) }), warnings];
		if (byKey.size >= TEXT_CONFIGS) byKey.delete(byKey.keys().next().value);
	}
	byKey.set(key, t);
	for (const w of t[1]) warn(w);
	return t[0];
}
export { isPlain as a, snapshot as c, drawDiagram as d, drawText as f, dataKey as h, directiveConfig as i, textConfig as l, stageStart as m, SiteConfigs as n, mergeInto as o, stageEnd as p, defaultIdPrefix as r, optionsKey as s, Overlays as t, resolveText as u };
