// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/config/readers.js
/**
* Readers of config values a diagram cannot trust the type of: the config resolver checks no
* value types, so a directive can set any of them. Every `diagram-*` package used to carry
* copies of these; where the copies differed, the difference is a parameter.
*/
/** A whole decimal number, spaces around it allowed: `"20"`, `" 20 "`, `"2.5"`; not `"20px"`. */
const NUMERIC = /^\s*[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?\s*$/i;
/** A whole numeric string as its number; any other value as it is. */
const numericValue = (value) => typeof value === "string" && NUMERIC.test(value) ? Number(value) : value;
/**
* A number, or a string as `Number` reads it (a blank one only with `blank`, where it is 0),
* else NaN. Not checked for finiteness.
*/
function rawConfigNumber(value, blank = false) {
	if (typeof value === "number") return value;
	if (typeof value === "string" && (blank || value.trim() !== "")) return Number(value);
	return NaN;
}
/**
* {@link rawConfigNumber} when it is finite and at least `min`, capped at `max`; else undefined.
*/
function configNumber(value, min = -1e400, max = 1e400, blank = false) {
	const n = rawConfigNumber(value, blank);
	return Number.isFinite(n) && n >= min ? Math.min(n, max) : void 0;
}
/** A config value as a warning message shows it. */
const shownValue = (value) => typeof value === "string" ? `"${value}"` : String(JSON.stringify(value));
/** Any finite number. */
const ANY_NUMBER = { wants: "a number" };
/** A finite number of 0 or more. */
const NON_NEGATIVE = {
	min: 0,
	wants: "a number of 0 or more"
};
/**
* Reads number keys from the config section `name`: a number, or a string as
* {@link rawConfigNumber} reads it, finite and inside the key's range (default any number).
* An unset key (undefined, or not the section's own) reads as the fallback. Any other value is
* dropped for the fallback, with one `code` warning each time it is read:
* `<name>.<key> is <value>, not <wants>; using the default <fallback>`, carrying the key's
* path when `withPath` is set.
*/
function configRanges(name, code, section, warn, withPath = false) {
	return (key, fallback, range = ANY_NUMBER) => {
		if (!section || !Object.hasOwn(section, key) || section[key] === void 0) return fallback;
		const value = section[key];
		const n = rawConfigNumber(value);
		const { min = -1e400, max = 1e400, wants } = range;
		if (Number.isFinite(n) && n >= min && n <= max) return n;
		const path = `${name}.${key}`;
		const message = `${path} is ${shownValue(value)}, not ${wants}; using the default ${fallback}`;
		warn(withPath ? {
			code,
			message,
			path
		} : {
			code,
			message
		});
		return fallback;
	};
}
/** A CSS font weight as a number: `bold` and `bolder` are `bold`, no positive number `normal`. */
function fontWeightOf(value, bold, normal) {
	if (value === "bold" || value === "bolder") return bold;
	const n = Number(value);
	return Number.isFinite(n) && n > 0 ? n : normal;
}
function useMaxWidth(value, policy = "not-false", fallback = true, invalid) {
	if (policy === "not-false") return value !== false;
	if (policy === "truthy") return value === void 0 || Boolean(value);
	if (typeof value === "boolean") return value;
	if (value !== void 0) invalid?.(value);
	return fallback;
}
/** Lengths at or above this are not taken. */
const MAX_LENGTH = 1e4;
/**
* Reads config lengths that must be numbers: a finite number at least `min` (default 0) is
* taken, and nothing else, not even a numeric string. A set value that is not taken reads as
* the fallback, with one `code` warning each time it is read:
* `Ignored <path>: it is not a number of at least <min>; using <fallback>`.
*/
function lengthReader(code, warn) {
	return (value, fallback, path, min = 0) => {
		if (typeof value === "number" && Number.isFinite(value) && value >= min) return value;
		if (value !== void 0) warn?.({
			code,
			message: `Ignored ${path}: it is not a number of at least ${min}; using ${fallback}`,
			path
		});
		return fallback;
	};
}
/**
* Reads lengths from the config section `name`: a number, or a whole numeric string as its
* number, from 0 up to 10000. Anything else that is set reads as the schema default (from
* `defaults`, the section's generated defaults), with one `code` warning per key, however
* often the key is read.
*/
function configLengths(name, code, section, defaults, warn) {
	const read = /* @__PURE__ */ new Map();
	return (key) => {
		if (read.has(key)) return read.get(key);
		const value = Object.hasOwn(section, key) ? section[key] : void 0;
		const n = numericValue(value);
		const taken = typeof n === "number" && n >= 0 && n < MAX_LENGTH ? n : void 0;
		const fallback = defaults[key];
		const px = taken ?? (value !== void 0 && typeof fallback === "number" ? fallback : void 0);
		read.set(key, px);
		if (taken === void 0 && value !== void 0) {
			const path = `${name}.${key}`;
			warn?.({
				code,
				message: `Ignored ${path}: it is not a number from 0 up to 10000; using ${px ?? "the default"}`,
				path
			});
		}
		return px;
	};
}
export { configRanges as a, numericValue as c, useMaxWidth as d, configNumber as i, rawConfigNumber as l, NUMERIC as n, fontWeightOf as o, configLengths as r, lengthReader as s, NON_NEGATIVE as t, shownValue as u };
