import { t as Kind } from "./tokens-6abe55eb.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/parser-kit/recovery.js
/**
* Advance `cursor` to the first token whose kind is in `boundaries` (or EOF), without
* consuming it. Returns the source range skipped over (empty when already at a boundary).
*/
function syncTo(cursor, boundaries) {
	cursor.recovering();
	const start = cursor.start;
	let end = start;
	while (cursor.kind !== Kind.EOF && boundaries[cursor.kind] !== 1) {
		end = cursor.end;
		cursor.next();
	}
	return {
		start,
		end
	};
}
export { syncTo as t };
