import { n as entityPlaceholders, r as lexerText, t as StateLexer } from "./state-lexer-87c41153.js";
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/state-helpers.js
/**
* Optional {@link StateLexer} helpers kept out of `@mermaid-js/shared/parser/state` so diagrams
* that do not need them (such as flowchart) never load them.
*/
/**
* `text` with tag-attribute `"` (`QUOTE` in `mask` at `sourceAt(q)`) turned into `'`, and
* `#name;` entities replaced by opaque placeholders ({@link entityPlaceholders}).
*/
function quotedEntities(text, mask, sourceAt) {
	let out = text;
	if (mask && out.includes("\"")) {
		const parts = [];
		let run = 0;
		for (let q = out.indexOf("\""); q !== -1; q = out.indexOf("\"", q + 1)) {
			if (((mask[sourceAt(q)] ?? 0) & 1) === 0) continue;
			parts.push(out.slice(run, q), "'");
			run = q + 1;
		}
		parts.push(out.slice(run));
		out = parts.join("");
	}
	return entityPlaceholders(out);
}
/**
* A {@link StateLexer} whose {@link prepare} applies {@link lexerText} (`crlf: 'keep'`) and
* whose {@link run} trims, loops and emits trailing/EOF tokens.
*/
var KeepTextLexer = class extends StateLexer {
	prepare(text) {
		return lexerText(text);
	}
	run(probe, names, eofKind = -1) {
		this.trim();
		this.loop(probe, names);
		const kind = this.endKind();
		if (kind !== -1 && kind !== eofKind) this.emit(kind, this.len, this.len);
		if (eofKind !== -1) this.emit(eofKind, this.len, this.len);
		this.trivia(this.src.length + 1);
		return this.w.finish(this.src);
	}
};
export { quotedEntities as n, KeepTextLexer as t };
