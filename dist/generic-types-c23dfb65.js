// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/generic-types.js
/**
* v12's `parseGenericTypes` (`diagrams/common/common.ts`), which class and ER diagrams both
* ran over a type's text: `List~int~` → `List<int>`, `Map~K, V~` → `Map<K, V>`.
*/
/** `<` and `>`, as v12's text had them. */
const LITERAL = Object.freeze(["<", ">"]);
/**
* `&lt;` and `&gt;`, for text that goes to core's label layout: `List~Data~` is then drawn
* `List<Data>` and never read as a `<data>` tag (D619, #945).
*/
const REFERENCES = Object.freeze(["&lt;", "&gt;"]);
const tildes = (s) => {
	let n = 0;
	for (const c of s) if (c === "~") n++;
	return n;
};
/** v12 `processSet`: the `~`s paired from both ends inwards become `open` … `close`. */
function processSet(input, [open, close]) {
	const count = tildes(input);
	if (count <= 1) return input;
	let text = input;
	let lead = false;
	if (count % 2 !== 0 && text.startsWith("~")) {
		text = text.substring(1);
		lead = true;
	}
	const at = [];
	for (let i = 0; i < text.length; i++) if (text[i] === "~") at.push(i);
	const chars = text.split("");
	for (let k = 0; k < at.length - 1 - k; k++) {
		chars[at[k] ?? 0] = open;
		chars[at[at.length - 1 - k] ?? 0] = close;
	}
	return (lead ? "~" : "") + chars.join("");
}
/** The text split at each comma, the commas kept as sets of their own: `a,b` → `a`, `,`, `b`. */
function splitSets(input) {
	const sets = [];
	let from = 0;
	for (let at = input.indexOf(","); at !== -1; at = input.indexOf(",", from)) {
		sets.push(input.slice(from, at), ",");
		from = at + 1;
	}
	sets.push(input.slice(from));
	return sets;
}
/**
* v12 `parseGenericTypes`, with each generic's `~ … ~` as `brackets`. Commas split the text
* into sets, joined again when the sets on both sides of a comma hold one `~` each.
*/
function parseGenericTypes(input, brackets = LITERAL) {
	const sets = splitSets(input);
	const out = [];
	for (let i = 0; i < sets.length; i++) {
		const prev = sets[i - 1] ?? "";
		const next = sets[i + 1] ?? "";
		if (sets[i] === "," && i > 0 && i + 1 < sets.length && tildes(prev) === 1 && tildes(next) === 1) {
			out.pop();
			out.push(processSet(prev + "," + next, brackets));
			i++;
		} else out.push(processSet(sets[i] ?? "", brackets));
	}
	return out.join("");
}
export { parseGenericTypes as n, REFERENCES as t };
