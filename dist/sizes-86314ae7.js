// node_modules/.pnpm/@mermaid-js+diagram-venn@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-venn/dist/model.js
/**
* The one key of an id list (a subset's sets, a text node's area, a style's targets): equal
* lists, and only those, have equal keys, whatever the ids hold (`,`, `|`, `"`, `__proto__`).
* The parser's warnings, the solver, the layout, its invariants and the facet all key by it.
*/
const idsKey = (ids) => JSON.stringify(ids);
/** An empty record with no prototype, so an id such as `__proto__` is a key like any other. */
const nullRecord = () => Object.create(null);
/** The id of a `set` entry (one id), or undefined for an overlap. */
const setIdOf = (entry) => entry.sets.length === 1 ? entry.sets[0] : void 0;
/** The least number of sets of an overlap whose pairs v12 adds. */
const WIDE = 3;
/** {@link PairwiseRule} over `entries` (subsets in source order). */
function pairwiseRule(entries) {
	/** For each id, the wide overlaps it is in (indexes into `entries`). */
	const wide = /* @__PURE__ */ new Map();
	entries.forEach(({ sets }, n) => {
		if (sets.length < WIDE) return;
		for (const id of sets) {
			let of = wide.get(id);
			if (!of) wide.set(id, of = /* @__PURE__ */ new Set());
			of.add(n);
		}
	});
	return {
		covers(a, b) {
			const x = wide.get(a);
			const y = wide.get(b);
			if (!x || !y) return false;
			const [few, many] = x.size < y.size ? [x, y] : [y, x];
			for (const n of few) if (many.has(n)) return true;
			return false;
		},
		added() {
			const existing = new Set(entries.map((e) => idsKey(e.sets)));
			const out = [];
			for (const { sets } of entries) {
				if (sets.length < WIDE) continue;
				const members = [...sets].sort();
				for (let i = 0; i < members.length - 1; i++) for (let j = i + 1; j < members.length; j++) {
					const pair = [members[i], members[j]];
					const key = idsKey(pair);
					if (existing.has(key)) continue;
					existing.add(key);
					out.push(pair);
				}
			}
			return out;
		}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-venn@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-venn/dist/layout/styles.js
/**
* The venn styles merged by target (v12 `buildStyleByKey`): every `style` statement naming the
* same targets adds its properties in source order, a later value replacing an earlier one.
* One namespace serves sets, overlaps and text nodes, as in v12: the key of `style A` is the
* key of set `A` and of a text node `A`. The layout hands each drawn area and text node its
* merged style, which the renderer paints from.
*/
/** The merged properties of each style target, by `idsKey(targets)`. */
function vennStyles(model) {
	const map = /* @__PURE__ */ new Map();
	for (const { targets, properties } of model.styles) {
		const key = idsKey(targets);
		const existing = map.get(key);
		if (existing) Object.assign(existing, properties);
		else map.set(key, Object.assign(nullRecord(), properties));
	}
	return map;
}
// node_modules/.pnpm/@mermaid-js+diagram-venn@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-venn/dist/sizes.js
/**
* How the layout reads a size (D417: never NaN): a negative size, or one so large its square is
* not a finite number (a 155-digit size), counts as 0. The parser warns about both with
* `VENN_INVALID_SIZE`; a set laid out at 0 is not drawn.
*/
/** Whether `size` is laid out as 0 although it was not written as 0. */
const invalidSize = (size) => size < 0 || !Number.isFinite(size * size);
/** The size `size` is laid out at. */
const laidOutSize = (size) => invalidSize(size) ? 0 : size;
/** A size as the model holds it, shortened (`10 / 9` is 1.111…). */
const formatSize = (n) => String(Number.isInteger(n) ? n : Number(n.toPrecision(4)));
export { idsKey as a, setIdOf as c, vennStyles as i, invalidSize as n, nullRecord as o, laidOutSize as r, pairwiseRule as s, formatSize as t };
