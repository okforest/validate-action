import { t as asciiOptions } from "./options-6d24d0e6.js";
import { A as ownerFor, D as losesEmphasis, k as markRuns, t as asciiDropped } from "./diagram-37dcaef0.js";
import { t as outlineRows } from "./outline-5391fded.js";
import { n as cellWidth } from "./measurer-004ea04d.js";
import { t as decodeEntities } from "./entities-03bb0fcb.js";
import { a as RE_ESCAPABLE, c as formattingTagAt, n as labelSource, o as scanAnchorAt, s as tagEnd } from "./markdown-warning-040546e1.js";
import { l as Style } from "./table-5029bc73.js";
import { d as highlighted, i as treeViewOptions, r as resolveIcon, s as parseTreeView, u as writtenName } from "./icons-9c4dda61.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/label-tags.js
/**
* Source offsets of tag spellings a label reader may consume. Source-preserving output can
* distinguish these from text inside Markdown code or escapes and from decoded entities.
*/
function* labelTagRanges(source, markdown, inline) {
	const tokens = markdown ? new RegExp("<|\\\\" + RE_ESCAPABLE.source + "|`[^`\\r\\n]+`", "gu") : /</gu;
	const image = /<img(?=[\s/>])/iy;
	const link = inline?.link && {
		cfg: inline.link,
		open: false,
		used: false
	};
	const flush = () => void 0;
	const marks = {};
	for (let match = tokens.exec(source); match; match = tokens.exec(source)) {
		if (match[0] !== "<") continue;
		const start = match.index;
		const formatting = formattingTagAt(source, start);
		image.lastIndex = start;
		let end = formatting ? start + formatting[0].length : scanAnchorAt(source, start, marks, link, flush);
		if (!end && inline?.image && image.test(source)) end = tagEnd(source, start, image.lastIndex, marks);
		if (end <= start) continue;
		tokens.lastIndex = end;
		yield {
			start,
			end
		};
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/parser/written.js
/** The text around a written form `w` on `line`, and the node it is, by index. */
function around(w, line) {
	if (line === "indented") return {
		text: `treeView-beta\n  x\n  ${w}\n  y\n`,
		nodes: 3,
		at: 1
	};
	if (line === "box-top") return {
		text: `treeView-beta\n${w}\n└── x\n`,
		nodes: 2,
		at: 0
	};
	return {
		text: `treeView-beta\n├── ${w}\n`,
		nodes: 1,
		at: 0
	};
}
/**
* Whether `w`, on `line`, reads back as a node named `name` (a directory when `directory`), a
* markdown string when `markdown` and else not one.
*/
function readsBack(w, name, directory, line, markdown = false) {
	const { text, nodes, at } = around(w, line);
	const r = parseTreeView(text);
	if (r.diagnostics.length > 0 || r.model.nodes.length !== nodes) return false;
	const n = r.model.nodes[at];
	return n !== void 0 && n.name === name && n.directory === directory && n.markdown === true === markdown && n.depth === 0 && n.children.length === (line === "box-top" ? 1 : 0) && n.icon === void 0 && n.cssClass === void 0 && n.description === void 0;
}
/**
* Whether the bare form `w` surely reads back on any line without asking the parser, so a tree
* of plain names is not parsed name by name. It mirrors the lexer: BARE_NAME starts with none
* of `[ \t"']` and stops at a blank run before `:::`, `icon(` or `##` (`parser/lexer.ts`
* `bareName`), and its trailing blanks are cut; the keyword terminals start `title`, `acc` or
* `treeView-beta`; `%%` is a comment and `#name;` an entity (`ampEntities`); the view reads the
* quotes in a tag (`<…>`); the box pass reads the box glyphs and skips the blanks after a
* branch. A name with none of these is plainly bare; any other goes to the parser.
*/
function plainlyBare(w) {
	return w !== "" && !/^\s|\s$|[^\S ]/u.test(w) && !/^(?:title|acc|treeView)/i.test(w) && !/:::|icon\(|["'#%&<─━│┃└┗├┣]/u.test(w);
}
/**
* `name` (a directory's with its `/`) written bare (`quote` `''`) or in `quote`, if that form
* reads back on `line`, as a markdown string when `markdown` and else as none; undefined when it
* does not, or when the name holds that quote.
*/
function nameForm(name, directory, quote, line, markdown = false) {
	if (quote !== "" && name.includes(quote)) return void 0;
	const bare = writtenName(name, directory);
	if (quote === "" && !markdown && plainlyBare(bare)) return bare;
	const w = `${quote}${bare}${quote}`;
	return readsBack(w, name, directory, line, markdown) ? w : void 0;
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/ascii/names.js
/**
* Line breaks, tabs and other controls are one blank each: one row a node, and every glyph a
* cell (an SVG text shows them as blanks too).
*/
const plain = (text) => text.replace(/[\p{Cc}\u2028\u2029]/gu, " ");
const FORMS = [
	"",
	"\"",
	"'"
];
/**
* `node`'s name as the drawing writes it. `seen` keeps what the parser decided for one drawing,
* by line and name, so a repeated name is read back once.
*/
function written(node, seen) {
	const name = decodeEntities(node.name);
	const bare = writtenName(name, node.directory);
	const shown = plain(bare);
	if (shown !== bare) return shown;
	const line = node.depth === 0 ? "box-top" : "box-branch";
	const markdown = node.markdown === true;
	const key = `${line}:${markdown ? "\"" : ""}${bare}`;
	let w = seen.get(key);
	if (w === void 0) {
		w = bare;
		for (const q of FORMS) {
			const form = nameForm(name, node.directory, q, line, markdown);
			if (form !== void 0) {
				w = form;
				break;
			}
		}
		seen.set(key, w);
	}
	return w;
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/ascii/draw.js
/** Cells between the longest line and the description column. */
const DESCRIPTION_GAP = 2;
/** `line` without the spaces at its end. */
function trimSpaces(line) {
	let end = line.length;
	while (end > 0 && line.charAt(end - 1) === " ") end--;
	return line.slice(0, end);
}
function nameStyles(content, label) {
	const styles = new Uint8Array(content.length);
	let cursor = 0;
	for (const line of label.runs.lines) for (const run of line) {
		const offset = content.indexOf(run.text, cursor);
		if (offset < 0) continue;
		cursor = offset + run.text.length;
		styles.fill(run.style, offset, cursor);
	}
	return styles;
}
function splitStyles(span, styles, offset) {
	const runs = [];
	let start = 0;
	while (start < span.length) {
		const style = styles[offset + start];
		let end = start + 1;
		while (end < span.length && styles[offset + end] === style) end++;
		runs.push({
			text: span.slice(start, end),
			style
		});
		start = end;
	}
	return runs;
}
function nameTokens(raw, markdown, inline) {
	const spans = [];
	let cursor = 0;
	for (const { start, end } of labelTagRanges(raw, markdown, inline)) {
		if (start > cursor) spans.push({
			text: raw.slice(cursor, start),
			markup: false
		});
		spans.push({
			text: raw.slice(start, end),
			markup: true
		});
		cursor = end;
	}
	if (cursor < raw.length) spans.push({
		text: raw.slice(cursor),
		markup: false
	});
	return spans;
}
/** Classify tags before decoding entities: an authored &lt;b&gt; is content even when
* a different occurrence of <b> in the same name changes the style. */
function sourceSpans(raw, label, markdown, inline) {
	let cursor = 0;
	return nameTokens(raw, markdown, inline).map((span) => {
		const text = plain(decodeEntities(span.text));
		if (span.markup) {
			if (!/^<\/?(?:a|img)\b/iu.test(span.text) || !label.text.startsWith(text, cursor)) return {
				text,
				markup: true
			};
		}
		for (const ch of text) if (label.text.startsWith(ch, cursor)) cursor += ch.length;
		return {
			text,
			markup: false
		};
	});
}
/** Adjacent tags may give one measured run several source spans. Preserve the chosen name
* form's outer quotes and directory slash in the base style. */
function markName(mark, writtenName, label, at) {
	const { node, ctx } = at;
	const base = node.directory ? Style.Bold : 0;
	mark(at.x, at.y, cellWidth(writtenName), ownerFor("label", void 0, base));
	if (!label?.runs) return;
	const raw = node.markdown ? node.name.slice(1, -1) : node.name;
	const spans = sourceSpans(raw, label, labelSource(raw, { markdown: node.markdown === true }, ctx.config).markup === "markdown", ctx.inline);
	const name = spans.map((span) => span.text).join("");
	const left = writtenName.indexOf(name);
	if (left < 0) return;
	const styles = nameStyles(spans.filter((span) => !span.markup).map((span) => span.text).join(""), label);
	let offset = 0;
	const runs = spans.flatMap(({ text, markup }) => {
		if (markup) return [{
			text,
			style: 0
		}];
		const part = splitStyles(text, styles, offset);
		offset += text.length;
		return part;
	});
	markRuns(mark, at.x + cellWidth(writtenName.slice(0, left)), at.y, runs, 1e400, { base });
}
function markConnectors(mark, x, y, prefix, above) {
	if (prefix) mark(x, y, prefix.length, { role: "connector" });
	if (above) mark(x, y - 1, above.length, { role: "connector" });
}
/**
* `model` as text in `charset`: `\n` line ends, no trailing blanks. Each line is built as a
* string, not on a `Canvas`: a deep branch makes a few lines long, and a grid as wide as the
* longest for every row would grow with depth times rows.
*/
function drawTreeView(model, charset, padding = "compact", ctx, layout) {
	const mark = ctx?.styleCells;
	const seen = /* @__PURE__ */ new Map();
	const rows = Array.from(outlineRows(model.roots, (node) => node.children, charset), (row) => ({
		...row,
		text: row.prefix + written(row.node, seen)
	}));
	const marker = charset === "unicode" ? "▶" : ">";
	const gutter = rows.some((r) => highlighted(r.node)) ? (node) => highlighted(node) ? marker : " " : () => "";
	const widths = rows.map((r) => cellWidth(r.text));
	let column = 0;
	for (const w of widths) column = Math.max(column, w);
	column += DESCRIPTION_GAP;
	const roomy = padding === "roomy";
	const rowSpacing = roomy ? 2 : 1;
	return rows.map((r, i) => {
		const above = roomy && i > 0 ? `${trimSpaces(gutter() + r.above)}\n` : "";
		const { description } = r.node;
		const tail = description === void 0 ? "" : " ".repeat(column - widths[i]) + plain(decodeEntities(description));
		if (mark) {
			const y = i * rowSpacing;
			const left = gutter(r.node).length;
			if (highlighted(r.node)) mark(0, y, left, {
				role: "series",
				series: 0
			});
			markConnectors(mark, left, y, r.prefix, roomy ? r.above : "");
			markName(mark, r.text.slice(r.prefix.length), layout?.rows[i + 1]?.label, {
				x: left + r.prefix.length,
				y,
				node: r.node,
				ctx
			});
			if (tail) mark(left + column, y, cellWidth(plain(decodeEntities(description))), ownerFor("label", void 0, Style.Italic));
		}
		return above + trimSpaces(gutter(r.node) + r.text + tail);
	}).join("\n");
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/ascii/warnings.js
const WHAT = {
	icon: "icons (names kept)",
	style: "classes other than highlight (:::name)",
	accessibility: "accTitle and accDescr"
};
/**
* The warnings for one drawing of `model` under the `treeView` options `section`: the nodes the
* SVG draws an icon for (`resolveIcon`, `showIcons` and the icon maps included), the nodes with
* a class that is not `highlight`, and the accessibility statements of `ast`.
*/
function asciiWarnings(model, section, ast) {
	const options = treeViewOptions(section);
	const found = {
		icon: [],
		style: [],
		accessibility: []
	};
	for (const node of model.nodes) {
		if (resolveIcon(node, options) !== void 0) found.icon.push(node.astId);
		if (node.cssClass !== void 0 && !highlighted(node)) found.style.push(node.astId);
	}
	for (const s of ast?.children ?? []) if (s.type === "AccTitle" || s.type === "AccDescr") found.accessibility.push(s.id);
	const acc = model.accTitle.trim() !== "" || model.accDescr.trim() !== "";
	return Object.keys(WHAT).flatMap((feature) => {
		const astIds = found[feature];
		if (astIds.length === 0 && !(feature === "accessibility" && acc)) return [];
		return [asciiDropped(feature, astIds, WHAT[feature])];
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-treeview@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-treeview/dist/ascii.js
function hasRows(layout) {
	return typeof layout === "object" && layout !== null && "rows" in layout && Array.isArray(layout.rows);
}
/**
* The treeView `ascii` hook (DESIGN §12.1): the tree as text, `\n` line ends, no trailing
* spaces. Styled names use the measured label runs. Warns once per feature kind it drops (D82).
*/
function ascii(model, incoming, ctx) {
	const { charset, padding } = asciiOptions(ctx.config);
	const layout = ctx.styleCells && hasRows(incoming) ? incoming : void 0;
	const text = drawTreeView(model, charset, padding, ctx, layout);
	for (const w of asciiWarnings(model, ctx.config.treeView, ctx.ast)) ctx.warn(w);
	if (ctx.styleCells && layout) {
		const ids = layout.rows.flatMap((row) => row.node && losesEmphasis(row.label.runs, true) ? [row.node.astId] : []);
		if (ids.length) ctx.warn(asciiDropped("emphasis", ids, "label formatting"));
	}
	return text;
}
export { ascii };
