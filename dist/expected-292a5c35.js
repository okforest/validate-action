/**
* Per-diagram table that groups raw token kinds under human names, e.g.
* `['an arrow', [T.Arrow, T.ThickArrow]]`. Every token kind a parser can
* expect should appear in exactly one group. Order matters: names come out in table order.
*/
var ExpectedTable = class {
	byKind = /* @__PURE__ */ new Map();
	groups;
	constructor(groups) {
		this.groups = groups.map(([name]) => name);
		groups.forEach(([, kinds], i) => {
			for (const k of kinds) if (!this.byKind.has(k)) this.byKind.set(k, i);
		});
	}
	/** Human names for `kinds`, deduplicated, in table order, at most {@link MAX_EXPECTED}. */
	names(kinds) {
		const hit = /* @__PURE__ */ new Set();
		for (const k of kinds) {
			const g = this.byKind.get(k);
			if (g !== void 0) hit.add(g);
		}
		return [...hit].sort((a, b) => a - b).slice(0, 5).map((g) => this.groups[g] ?? "");
	}
	/** Human name of one kind, for "got …"; `unexpected text` when it is not in the table. */
	name(kind) {
		const g = this.byKind.get(kind);
		return g === void 0 ? "unexpected text" : this.groups[g] ?? "";
	}
};
export { ExpectedTable as t };
