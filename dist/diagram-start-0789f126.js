import { i as isSpace } from "./word-space-9a1d88ed.js";
import { t as closedFrontMatterEnd } from "./frontmatter-cbd7b7ed.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/preprocess/diagram-start.js
/**
* Where the diagram text starts, as v12's detectors saw it: after the front matter, with
* directives and `%%` comments removed. v12's `detectType` then strips one more front-matter
* block (`matchFrontMatter`). A second block, once those are skipped, is not part of the text
* the detectors see (#8985). Parsers still start at `bodyStart`: the Langium types hide that
* block as YAML, which is how v12 parsed it, and its keys are not read.
*/
/**
* Skip whitespace and `%%` comments. A `%%{` stops the skip only where a directive starts;
* one without a name is skipped like a comment (v12 `anyCommentRegex` removed it).
*/
function skipTrivia(src, from, directiveAt) {
	let i = from;
	for (;;) {
		while (isSpace(src.charCodeAt(i))) i++;
		if (!src.startsWith("%%", i) || src[i + 2] === "{" && directiveAt.has(i)) return i;
		const eol = src.indexOf("\n", i);
		if (eol === -1) return src.length;
		i = eol;
	}
}
/** Past leading whitespace, `%%` comments and whole directives, as v12's detectors saw it. */
function lead(src, from, pre) {
	const starts = new Set(pre.directives.map((d) => d.range.start));
	let i = skipTrivia(src, from, starts);
	for (const { range } of pre.directives) {
		if (range.end <= i) continue;
		if (range.start > i) break;
		i = skipTrivia(src, range.end, starts);
	}
	return i;
}
/**
* Offset of the diagram keyword: after front matter, one further front-matter block (#8985),
* directives, `%%` comments and whitespace.
*/
function diagramStart(src, pre) {
	let i = lead(src, pre.bodyStart, pre);
	const after = closedFrontMatterEnd(src, i);
	if (after !== -1) i = lead(src, after, pre);
	return i;
}
export { diagramStart as t };
