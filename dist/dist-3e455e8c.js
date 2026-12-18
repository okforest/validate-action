import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { n as warnIconsNotRendered, t as normalizeIconName } from "./icons-d9bc5d02.js";
import { a as layoutKanban, c as KANBAN_DECORATION_BEFORE_ITEM, i as kanbanLayoutInput, l as KANBAN_ITEM_WITHOUT_COLUMN, n as kanbanBoardOrder, o as kanbanConfigDefaults, r as priorityWarning, s as KANBAN_DATA_EMPTY, t as ticketUrl, u as KANBAN_SHAPE } from "./links-25a83f1b.js";
import { a as kindSet, i as inKindSet } from "./cursor-394d3dd4.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { r as STOP } from "./support-37177b07.js";
import { a as TREE_JISON_NAMES, i as TREE_BASE_KINDS, n as holesIn, o as lexTree, r as treeGrammar, s as treeKinds, t as TreeParser } from "./tree-parser-02df1de6.js";
import { n as accTitleValue, t as accDescrValue } from "./common-values-dd46cd35.js";
import { d as isYamlMap, i as parseYaml } from "./frontmatter-cbd7b7ed.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { n as cook } from "./source-view-4c83cce3.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { a as cls, n as centreX, o as fixedPaint, r as centreY, s as openSvgRoot } from "./document-186fb429.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { r as writeFragment } from "./writer-da0da626.js";
import { t as scaledUnknownIcon } from "./unknown-icon-473b5e31.js";
import { n as slotTint, t as slotOutline } from "./tint-2f5b90dd.js";
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/icons.js
/**
* The icons a kanban board draws outside its labels (`DiagramPlugin.icons`, D293, D816): every
* column and card's `::icon(…)` or `@{ icon }`, as the glyph name the icons plugin looks up
* (D297, matching mindmap's convention).
*/
/**
* The glyph name of a kanban `::icon(…)` or `@{ icon }` reference (D297, D816), or `undefined`
* when it is in neither form D297 accepts.
*/
const kanbanIconName = normalizeIconName;
/** Every column and card icon that has a glyph name ({@link kanbanIconName}), in board order. */
function kanbanIcons(model) {
	const out = [];
	for (const item of kanbanBoardOrder(model)) {
		const name = item.icon === void 0 ? void 0 : kanbanIconName(item.icon);
		if (name) out.push(name);
	}
	return out;
}
const T = {
	/** `kanban` (case-insensitive, word-bounded), wherever a token starts in INITIAL. */
	Kanban: 16,
	...TREE_BASE_KINDS,
	/**
	* `@{`, opening shape data. jison returns a `SHAPE_DATA` whose image its action cleared, so
	* the token's text is empty (its range still covers `@{`).
	*/
	ShapeDataStart: 33,
	/** `[^}^"]+` in shape data: YAML text outside quotes, line breaks included. */
	ShapeData: 34,
	/** A `"` in shape data, opening or closing a quoted run: a `SHAPE_DATA` of its own. */
	ShapeDataQuote: 35,
	/**
	* `[^"]+` inside a quoted run of shape data. jison's action replaced each `\n\s*` in it with
	* `<br/>`, and so does the token's text.
	*/
	ShapeDataStr: 36,
	/** The `}` closing shape data (jison returns no token for it). */
	ShapeDataEnd: 37,
	/** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, in INITIAL only. */
	Eof: 38,
	/**
	* `accTitle: …` at a line start, to the line end (D742). v12 has no such token: it read the
	* line as a `NODE_ID`, an item.
	*/
	AccTitle: 39,
	/** `accDescr: …` to the line end, or `accDescr { … }` to its `}` (D742; v12: items). */
	AccDescr: 40
};
({ ...TREE_JISON_NAMES }), T.Kanban, T.ShapeDataStart, T.ShapeData, T.ShapeDataQuote, T.ShapeDataStr, T.Eof, T.AccTitle, T.AccDescr;
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/parser/lexer.js
/**
* Kanban lexer: the shared indentation-tree lexer (`lexTree`), which mirrors the start
* conditions and rule order of v12's `mindmap.jison` (parser-method §1) and of the shape data
* `kanban.jison`, a fork of it, adds, with kanban's keyword and token kinds. The kinds for the
* text jison matches without returning a token (`:::`, `::icon(`, `)` after an icon, the quotes
* of a string, a line break after a bare `:::`, the `}` closing shape data) have no jison name.
*
* Shape data: `@{` is tried first in INITIAL and returns a `SHAPE_DATA` whose image its action
* cleared; inside, `[^}^"]+` (line breaks included) and each `"` are `SHAPE_DATA` tokens, and
* a quoted run's text is one more. `Lexed.text` applies both actions' rewrites of the image.
*
* jison throws on a `{` or `}` outside a shape, an `@` that starts no `@{`, a `^` in shape
* data, a lone backtick or quote in a markdown string and a U+2028 or U+2029 after `:::`; each
* is a one-character `Kind.Error` and lexing goes on.
*/
/** Kanban's kinds, as the shared lexer and parser read them. */
const KINDS = /* @__PURE__ */ treeKinds({
	...T,
	Keyword: T.Kanban
});
/**
* Lex the kanban body `src[from…]`. `view` comes from {@link sourceView}. With a `probe`, the
* start condition at the probe's offset is recorded as its mode.
*/
function lex(src, from, view, probe) {
	const { tokens, openRun: open } = lexTree(src, from, view, KINDS, "kanban", probe);
	return {
		tokens,
		text(j) {
			const kind = tokens.kind[j];
			if (kind === T.ShapeDataStart) return "";
			const start = tokens.start[j] ?? 0;
			const text = cook(src, start, tokens.end[j] ?? 0, view);
			if (kind !== T.ShapeDataStr) return text;
			return (start === open ? text + "\n" : text).replace(/\n\s*/g, "<br/>");
		}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/parser/limits.js
/** The integrator's limits on a kanban board (R-SEC-5). */
/**
* The item cap, columns and cards together: called after each item is added, it reports the
* cap once, at the first item over it (`count` the items so far; `cap` defaults to core's
* `maxNodes`). Core's `checkLimit` (#721), with kanban's own subject: the message has always
* said "The board", where core's says "The diagram".
*/
function checkNodeLimit(st, count, cap, range) {
	checkLimit({ error: (code, message, at) => st.diagnostics.error(code, message.replace("The diagram has", "The board has"), at) }, "maxNodes", count, cap, "items (columns and cards)", range);
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/parser/text.js
/**
* The character sets kanban's parser and language facet share (one definition each):
* - the blanks a `:::` line is split into class words at (HTML class-attribute words, v12's
*   `cssClasses` split);
* - the line breaks of the text (what a regex `.` stops at, plus CR);
* - whether `@{ … }` data is block pairs or a flow mapping: v12's `addNode` read data holding a
*   line break (after CRs became LFs, so a CR counts) as `<data>\n`, and other data as
*   `{\n<data>\n}`.
*/
/** One blank a `:::` line is split at. */
const CLASS_BLANK = /[\t\n\f\r ]/;
/** The class words of a `:::` line. */
const CLASS_WORD = /[^\t\n\f\r ]+/g;
/** The words of a `:::` line (v12's classes), each with its offset in `text`. */
function classWords(text) {
	return [...text.matchAll(CLASS_WORD)].map((m) => ({
		word: m[0],
		at: m.index
	}));
}
/** The text of the first line. */
const FIRST_LINE = /^[^\n\r\u2028\u2029]*/;
const LS = 8232;
const PS = 8233;
/** Whether the character code `c` is a {@link LINE_BREAK}. */
const isLineBreak = (c) => c === 10 || c === 13 || c === LS || c === PS;
/**
* Whether the `@{ … }` data `text` (between `@{` and `}`, as written or as v12 read it) is read
* as block pairs, one a line, rather than as a flow mapping whose pairs `,` separates.
*/
const isBlockData = (text) => /[\n\r]/.test(text);
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/parser/symbols.js
/**
* Where the kanban parser's symbol occurrences are in the source (D289, #463): the words of a
* `:::` line in a line cut by removed spans, and an offset of the data text v12 read (CRLFs and
* CRs as LFs) in the source. Each search stays within the token or block it looks in, so a
* parse stays linear.
*/
/**
* The first offset of `src` at or after `from` in `within` where `word` stands as a word of its
* own (blanks, a removed span or `within`'s ends around it) outside the removed spans
* (`holes`, those in `within`), or -1.
*/
function wordIn(src, word, from, within, holes) {
	const token = src.slice(within.start, within.end);
	const edge = (at, side) => at === (side < 0 ? within.start : within.end) || CLASS_BLANK.test(src.charAt(side < 0 ? at - 1 : at)) || holes.some((h) => (side < 0 ? h.end : h.start) === at);
	for (let k = token.indexOf(word, from - within.start); k >= 0; k = token.indexOf(word, k + 1)) {
		const at = within.start + k;
		const end = at + word.length;
		if (holes.some((h) => h.start < end && at < h.end)) continue;
		if (edge(at, -1) && edge(end, 1)) return at;
	}
	return -1;
}
/**
* The source offset of offset `k` of `text`, the data text v12 read for the source data
* `src[from, to)`: the same text with each CRLF and lone CR read as an LF. -1 when `text`
* differs from the source otherwise before `k` (an entity, a removed comment or directive, a
* line break read as `<br/>` in a quoted run), or `k` is past it.
*/
function sourceOffset(src, from, to, text, k) {
	let i = 0;
	let j = from;
	while (i < k) {
		if (j >= to) return -1;
		const t = text.charCodeAt(i);
		const s = src.charCodeAt(j);
		if (t === s) {
			i++;
			j++;
		} else if (s === 13 && t === 10) {
			if (src.charCodeAt(j + 1) === 10) j++;
			else {
				i++;
				j++;
			}
		} else return -1;
	}
	return j;
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/parser/parser.js
/**
* Kanban parser: recursive descent over the {@link lex} tokens (gated against v12's jison
* lexer, #451), producing a {@link KanbanModel}, the typed AST, statement spans and diagnostics
* (DESIGN §4.3).
*
* Symbols (D289): each item id is a `node` definition of its own (ids repeat and nothing refers
* to one), recorded with the range of the id without the blanks around it; each word of a
* `:::` line is a `class` reference; each `assigned` value is an `assignee` occurrence (the
* first of a name its definition), so a rename spans cards. With a probe (R-LANG-7, D95) the
* parser records what it would accept at the probed token: the header, a statement start, a
* shape or shape data after an id, a shape's text and closer.
*
* The grammar is v12's `kanban.jison` (LALR), ported rule for rule; `grammar/kanban.ebnf` is
* the normative form:
*
*     start     = [ SPACELINE ( SPACELINE | NL )* ] KANBAN [ NL ] ( statement stop )+
*     stop      = ( NL | EOF | SPACELINE ) ( NL | EOF )*
*     statement = SPACELIST [ item | ICON | CLASS ] | SPACELINE | item | ICON | CLASS
*     item      = node [ SHAPE_DATA+ ]
*     node      = NODE_ID [ shape ] | shape ;   shape = NODE_DSTART NODE_DESCR NODE_DEND
*
* So a blank or comment line is a statement where one may start, and a separator after one: an
* item right after two of them in a row (or one right after `kanban`) is a syntax error, as in
* v12. The parser reads the tokens jison returned; `:::`, `::icon(`, the `)` after an icon, the
* quotes of a string and the `}` closing shape data, for which jison returns none, are skipped
* like comments (they still give the ranges).
*
* v12's DB (`kanbanDb.ts`) adds errors, kept here as diagnostics after which the parse goes on
* (R-PARSE-4): an item indented less than the first, once another item follows it; a
* decoration before any item (a `TypeError` in v12); shape data that is not YAML, is empty
* (`null`), or names a `shape` that is not a lower-case string. Unlike jison the parser does
* not stop at the first error: it reports it, skips to the next line and carries on.
*/
/**
* Comments, and the text jison matched without returning a token: `:::`, `::icon(`, the `)`
* closing an icon, the line break after a bare `:::`, the quotes of a string and the `}`
* closing shape data.
*/
const SKIPPED = kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.IconStart, T.IconEnd, T.ClassStart, T.ClassEnd, T.StringStart, T.StringEnd, T.MdStringStart, T.MdStringEnd, T.ShapeDataEnd);
/** What may follow an item's id. */
const AFTER_ID = [T.NodeDStart, T.ShapeDataStart];
/**
* Kinds a probe's cursor follows rather than extends when the token ends at the offset: blanks
* and blank lines (the indent before an item), the shape delimiters, a shape's text (after it
* comes the closer) and the `@{` of shape data.
*/
const PROBE_FOLLOWS = kindSet(T.SpaceList, T.SpaceLine, T.NodeDStart, T.NodeDescr, T.NodeDEnd, T.ShapeDataStart);
/** The kinds jison names `SHAPE_DATA`. */
const SHAPE_DATA = kindSet(T.ShapeDataStart, T.ShapeData, T.ShapeDataQuote, T.ShapeDataStr);
const ONE_HEADER = "`kanban` starts the diagram and comes only once";
const BRACE_HINT = "a `{` starts a shape only as `{{text}}`, and shape data as `@{ … }`";
const AT_HINT = "an `@` starts shape data only as `@{ … }`";
const DATA_HINT = "shape data goes right after an item, as in `id@{ ticket: T-1 }`";
const GRAMMAR = /* @__PURE__ */ treeGrammar({
	lex,
	kinds: KINDS,
	skipped: SKIPPED,
	probeFollows: PROBE_FOLLOWS,
	header: ["`kanban`"],
	headerHint: "a kanban board starts with `kanban`",
	statement: ["an item such as `todo` or `id[text]`", "a `::icon(…)` or `:::class` line"],
	shapeText: ["the text of the item"],
	decorationHint: "an `::icon(…)` or `:::class` goes on a line of its own, after its item",
	oneNodeHint: "each item goes on a line of its own",
	afterBlankHint: "remove a blank or comment line above it: a line may not follow two of them in a row, or one right after `kanban`"
});
/** v12 `encodeEntities` placeholders, kept in YAML text so `#35;` reads as text, not a comment. */
const ENTITY = /&(#?)(\w+);/g;
const PLACEHOLDER = /ﬂ°°|ﬂ°|¶ß/g;
const PLACEHOLDER_TEXT = {
	"ﬂ°°": "&#",
	"ﬂ°": "&",
	"¶ß": ";"
};
/** Parse a kanban diagram. Never throws: problems are error diagnostics. */
function parseKanban(src, options = {}) {
	return new KanbanParser(src, options).parse();
}
/**
* One parse: the shared rules down to a statement ({@link TreeParser}), and kanban's item,
* shape data and decoration rules. A rule that fails records a diagnostic and throws
* {@link STOP}, and the statement loop recovers.
*/
var KanbanParser = class extends TreeParser {
	options;
	/** How many `assigned` values of each name were read: the first is the definition. */
	assignees = /* @__PURE__ */ new Map();
	children = [];
	/** The last `accTitle` and `accDescr` values (D742). */
	accTitle = "";
	accDescr = "";
	items = [];
	columns = [];
	/** Index into {@link columns} of each column id seen so far (D855). */
	columnsById = /* @__PURE__ */ new Map();
	/** Index into {@link columns} of the column currently open for cards (D855). */
	activeColumn = -1;
	/** Total item statements parsed (columns, merged redefinitions and cards) for `maxNodes`. */
	nodeCount = 0;
	/** Pending item id token captured by `idSymbol` until `addItem` knows column vs card (D855). */
	pendingId;
	/**
	* The open column's statement span. It runs to the line before the next column (blank and
	* comment lines included, as a timeline section, D259), the last one to the end of the text.
	*/
	columnSpan;
	/** Items indented less than the first, not reported yet: v12 throws at the next item. */
	shallow = [];
	/** The first item's indent; v12's section level. */
	base = 0;
	/** The model item the next decoration applies to: the last item added. */
	last;
	/** The AST node of the last item statement. */
	lastAst;
	constructor(src, options) {
		const given = options.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
		this.options = options;
	}
	parse() {
		this.start();
		this.document();
		if (this.columnSpan) this.st.endStatement(this.columnSpan, this.src.length);
		this.st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
		const model = {
			items: this.items,
			columns: this.columns,
			accTitle: this.accTitle,
			accDescr: this.accDescr
		};
		return this.finish(model, this.children, this.options);
	}
	/** A token's text as v12's parser read it (`Lexed.text`). */
	raw(j = this.c.pos) {
		return this.lexed.text(j);
	}
	/**
	* Each word of a `:::` line: a class reference; the words rename together (D289). Where the
	* source differs from v12's text (a directive or comment cut out of the line, an entity),
	* each word is looked up in the source in order; one not found there (and every one after
	* it) keeps the token's range, which the service drops.
	*/
	classSymbols(text, j) {
		const r = this.range(j);
		const same = this.src.slice(r.start, r.end) === text;
		const holes = same ? [] : holesIn(this.view, r);
		let from = r.start;
		for (const { word: name, at: index } of classWords(text)) {
			let range = r;
			if (same) range = {
				start: r.start + index,
				end: r.start + index + name.length
			};
			else if (from >= 0) {
				const at = wordIn(this.src, name, from, r, holes);
				if (at >= 0) range = {
					start: at,
					end: from = at + name.length
				};
				else from = -1;
			}
			this.st.symbol(name, "class", range, "ref");
		}
	}
	/**
	* The item's `assigned` value as an `assignee` occurrence named `name` (the model's text):
	* the value's range in the YAML tree (quotes included, which the service reads through),
	* mapped to the source; the whole data block, which the service drops, when it cannot be.
	*/
	assigneeSymbol(name, data, block) {
		const { root, read } = data;
		const r = (root?.kind === "map" ? root.pairs.find((p) => p.key === "assigned") : void 0)?.value?.range;
		const range = (r && this.sourceRangeOf(read, r)) ?? block;
		const n = (this.assignees.get(name) ?? 0) + 1;
		this.assignees.set(name, n);
		this.st.symbol(name, "assignee", range, n === 1 ? "def" : "ref");
	}
	/**
	* The source range of `r`, a range of `read.text`: itself for a read in place; else through
	* v12's wrapping and its line-break normalisation, when the data text is the source's
	* otherwise (no entity, removed span or `<br/>` in it); else undefined.
	*/
	sourceRangeOf(read, r) {
		if (read.inPlace) return r;
		if (read.placed || r.start < read.shift || r.end <= r.start) return void 0;
		const { src } = this;
		const { data, inner } = read;
		const start = sourceOffset(src, inner.start, inner.end, data, r.start - read.shift);
		const last = sourceOffset(src, inner.start, inner.end, data, r.end - read.shift - 1);
		return start < 0 || last < 0 ? void 0 : {
			start,
			end: last + 1
		};
	}
	isData(k) {
		return inKindSet(SHAPE_DATA, k);
	}
	/** What a message about token `j` names: the decoration or data run it starts. */
	namedRange(j) {
		const k = this.c.tokens.kind[j] ?? Kind.EOF;
		if (k === T.Icon || k === T.Class) return this.decorationRange(j);
		if (this.isData(k)) return {
			start: this.range(j).start,
			end: this.dataEnd(j)
		};
		return this.range(j);
	}
	/** The source text of the shape data run token `j` starts. */
	runText(j, kind) {
		if (!this.isData(kind)) return void 0;
		return this.src.slice(this.range(j).start, this.dataEnd(j));
	}
	/** The end of the shape data run from token `j`, past its closing `}`. */
	dataEnd(j) {
		const t = this.c.tokens;
		let end = this.range(j).end;
		for (let i = j; i < t.length; i++) {
			const k = t.kind[i] ?? Kind.EOF;
			if (!this.isData(k) && k !== T.ShapeDataEnd && k !== Kind.Comment && k !== Kind.Directive) break;
			end = t.end[i] ?? end;
		}
		return end;
	}
	/** The hint for an unexpected token of kind `k` where a statement or line break was due. */
	hintFor(k) {
		if (k === T.Kanban) return ONE_HEADER;
		if (this.isData(k)) return DATA_HINT;
		if (k === Kind.Error) return this.src.charAt(this.c.start) === "@" ? AT_HINT : BRACE_HINT;
	}
	/** Defer id symbol recording until `addItem` knows whether the item is a column or card (D855). */
	idSymbol(id, j) {
		this.pendingId = {
			id,
			j
		};
	}
	/** Record the deferred id symbol: columns share a `column` namespace (D855); cards are `node`. */
	emitIdSymbol(isColumn, merged) {
		const tok = this.pendingId;
		this.pendingId = void 0;
		if (!tok) return;
		const name = tok.id.trim();
		if (name === "") return;
		const from = tok.id.length - tok.id.trimStart().length;
		const range = this.exact(tok.j, tok.id, from, from + name.length);
		this.st.symbol(name, isColumn ? "column" : "node", range, isColumn && merged ? "ref" : "def");
	}
	/** `node [ shapeData ]`: `nodeWithId` (an id, then an optional shape) or `nodeWithoutId`. */
	node(indent) {
		const { c } = this;
		const first = c.pos;
		this.pendingId = void 0;
		const nodeId = this.nodeId(AFTER_ID);
		const parts = {
			nodeId,
			text: nodeId ?? "",
			indent,
			range: this.range(first)
		};
		let failed = false;
		try {
			if (c.kind === T.NodeDStart) {
				this.shape(parts);
				c.tested(T.ShapeDataStart);
			}
			if (this.isData(c.kind)) this.shapeData(parts);
		} catch (error) {
			if (error !== STOP) throw error;
			failed = true;
		}
		this.addItem(parts);
		if (failed) throw STOP;
	}
	/** `NODE_DSTART NODE_DESCR NODE_DEND`, into `parts` as far as it gets. */
	shape(parts) {
		const { opener, text } = this.shapeOpen(parts);
		parts.hasShape = true;
		parts.text = this.raw(text);
		if (this.c.tokens.kind[text - 1] === T.MdStringStart) parts.markdown = true;
		this.shapeClose(parts, opener, text);
	}
	/**
	* v12's `<NODE>.+` at a `}`: the rest of the line is text, and so is all after it up to a
	* closer, maybe the rest of the board.
	*/
	unclosedShape(closer, text) {
		const { c } = this;
		if (this.raw(text).startsWith("}")) this.swallowed(closer, text);
		if (c.kind === T.NodeDescr && this.raw(c.pos).startsWith("}")) this.swallowed(closer, c.pos);
	}
	/**
	* A `}` in a shape's text at token `from` took the rest of its line, and the text ran on past
	* it (v12's tokens): report the shape as not closed, over all the text read into it, so the
	* author sees why the items there are missing.
	*/
	swallowed(closer, from) {
		const t = this.c.tokens;
		let last = from;
		for (let j = this.nextSignificant(from); t.kind[j] === T.NodeDescr; j = this.nextSignificant(j)) last = j;
		const range = {
			start: this.range(from).start,
			end: this.range(last).end
		};
		const multiline = this.lineOf(range.end) > this.lineOf(range.start);
		const nextIdx = this.nextSignificant(last);
		const closedLater = multiline && t.kind[nextIdx] === T.NodeDEnd;
		let reach = "the end of its line";
		if (multiline) reach = closedLater ? "a later closer, taking in the items before it" : "the end of the board, taking in every item after it";
		const head = FIRST_LINE.exec(this.src.slice(range.start, range.end))?.[0] ?? "";
		const shown = head.length > 24 ? `${head.slice(0, 24)}…` : head;
		this.st.diagnostics.error("UNEXPECTED", `Expected ${closer}, got \`${shown}\`: a \`}\` in an item's text takes the rest of its line into the text, as in mermaid@12, so the shape is not closed and its text runs on to ${reach}. Write the text in quotes, as \`["a}b"]\`, or close the shape before the \`}\`.`, range, {
			expected: [closer],
			...closedLater && { related: [{
				message: "the closer that ends the text",
				range: this.range(nextIdx)
			}] }
		});
		throw STOP;
	}
	/**
	* `shapeData`: the `SHAPE_DATA` tokens joined, as v12's rule did (so back-to-back blocks are
	* one), then read as YAML the way `addNode` did. Bad YAML, empty data and a bad `shape` are
	* semantic errors: they are reported, the item keeps no data, and the statement goes on.
	*/
	shapeData(parts) {
		const { c } = this;
		const opener = this.range(c.pos);
		let text = "";
		let end = opener.end;
		let closed = false;
		while (this.isData(c.kind)) {
			text += this.raw(c.pos);
			end = c.end;
			c.next();
			const close = this.beside(c.pos, -1, T.ShapeDataEnd);
			closed = close >= 0;
			if (closed) end = this.range(close).end;
		}
		const range = {
			start: opener.start,
			end
		};
		parts.data = {
			text,
			range
		};
		parts.range = {
			start: parts.range.start,
			end
		};
		if (!closed) {
			if (c.kind === Kind.EOF) this.endsOpen();
			this.fail(["`}`"]);
		}
		parts.value = this.readData(text, range);
	}
	/** v12 `addNode`'s YAML read of `text`, the data at `range`: the mapping, or undefined. */
	readData(text, range) {
		const read = this.yamlInput(text, range);
		const tree = parseYaml(read.text, {
			...read.options,
			tree: true
		});
		const result = tree.diagnostics.some((d) => d.severity === "error") ? parseYaml(read.text, read.options) : tree;
		if (this.yamlErrors(result, read, range)) return void 0;
		const value = read.placed ? fromPlaceholders(result.value) : result.value;
		if (value === null) {
			this.st.diagnostics.error(KANBAN_DATA_EMPTY, "The `@{ … }` data is empty or `null`. Write `key: value` pairs in it, such as `ticket: T-1`, or remove it.", range);
			return;
		}
		if (!isYamlMap(value) || !this.shapeOk(value.shape, range)) return void 0;
		return {
			value,
			read,
			root: tree.root
		};
	}
	/**
	* What `parseYaml` reads for the data `text` at `range`: the source in place when the text is
	* the source's, so diagnostic ranges are exact; else v12's wrapping of it (`{\n<data>\n}` on
	* one line, `<data>\n` over several), with `#name;` entities as v12's placeholders.
	*/
	yamlInput(text, range) {
		const { src } = this;
		const inner = {
			start: range.start + 2,
			end: range.end - 1
		};
		const multiline = isBlockData(text);
		if (src.slice(inner.start, inner.end) === text && !text.includes("#")) return {
			text: src,
			options: multiline ? inner : {
				start: range.start + 1,
				end: range.end
			},
			inPlace: true,
			placed: false,
			data: text,
			inner,
			shift: 0
		};
		const placed = /#\w+;/.test(src.slice(range.start, range.end));
		const data = placed ? text.replace(ENTITY, (_m, num, name) => num ? `ﬂ°°${name}¶ß` : `ﬂ°${name}¶ß`) : text;
		return {
			text: multiline ? data + "\n" : `{\n${data}\n}`,
			options: {},
			inPlace: false,
			placed,
			data: text,
			inner,
			shift: multiline ? 0 : 2
		};
	}
	/**
	* Record the YAML diagnostics of `result`: errors as `SHAPE_DATA` (over the whole block when
	* the read was not in place). Whether there was an error.
	*/
	yamlErrors(result, read, range) {
		let failed = false;
		for (const d of result.diagnostics) {
			const r = read.inPlace ? d.range : range;
			if (d.severity === "error") {
				this.st.diagnostics.error("SHAPE_DATA", d.message, r);
				failed = true;
			} else this.st.diagnostics.warning(d.code, d.message, r);
		}
		return failed;
	}
	/** v12's shape check: a set `shape` must be a lower-case string with no `_`; else an error. */
	shapeOk(shape, range) {
		if (shape === void 0 || !truthy(shape)) return true;
		if (typeof shape === "string" && shape === shape.toLowerCase() && !shape.includes("_")) return true;
		this.st.diagnostics.error(KANBAN_SHAPE, `No such shape: ${jsString(shape)}. Shape names are lower case, with no \`_\`; a card's shape is ignored, so the \`shape\` key can be removed.`, range);
		return false;
	}
	/** The source text of the `priority` value in `data`, as the author wrote it. */
	priorityText({ read, root }) {
		const r = (root?.kind === "map" ? root.pairs.find((p) => p.key === "priority") : void 0)?.value?.range;
		if (!r) return "";
		const text = valueText(read.text, r.start, r.end);
		return read.placed ? entitiesBack(text) : text;
	}
	/** v12 `addNode`: the item's column, its data, and the misplaced-indent error. */
	addItem(parts) {
		const { nodeId, text, indent, range, data, value, markdown } = parts;
		const id = nodeId ?? text;
		const node = {
			id: this.st.ids.node(id.trim()),
			type: "Item",
			range,
			text,
			indent,
			decorations: []
		};
		if (nodeId !== void 0) node.nodeId = nodeId;
		if (data) node.data = data;
		this.children.push(node);
		this.lastAst = node;
		const first = this.nodeCount === 0;
		if (first) this.base = indent;
		for (const s of this.shallow.splice(0)) this.st.diagnostics.error(KANBAN_ITEM_WITHOUT_COLUMN, `Items without section detected, found section ("${s.label}"): it is indented less than the first column. Indent it as deep as the columns, or deeper for a card.`, s.range, { related: [{
			message: "mermaid@12 rejects the board from this item on",
			range
		}] });
		checkNodeLimit(this.st, ++this.nodeCount, this.options.maxNodes, range);
		const isColumn = first || indent === this.base;
		const existing = isColumn ? this.columnsById.get(id) : void 0;
		this.emitIdSymbol(isColumn, existing !== void 0);
		if (existing !== void 0) {
			this.mergeColumn(existing, parts);
			return;
		}
		const colIndex = isColumn ? this.columns.length : this.activeColumn;
		const item = {
			ast: node.id,
			id,
			label: text,
			level: indent,
			isColumn,
			column: colIndex,
			classes: []
		};
		if (markdown) item.markdown = true;
		this.applyItemData(item, value, data);
		if (indent < this.base) this.shallow.push({
			label: item.label,
			range
		});
		const index = this.items.length;
		this.items.push(item);
		this.last = item;
		if (isColumn) {
			this.columnsById.set(id, colIndex);
			this.columns.push({
				item: index,
				cards: []
			});
			this.openColumn(colIndex, range);
			return;
		}
		const column = this.columns[colIndex];
		if (column) {
			item.parentId = this.items[column.item]?.id;
			column.cards.push(index);
		}
		this.st.statement("card", range);
	}
	/** Apply `@{ … }` data to `item` and record an `assignee` symbol when `assigned` is truthy. */
	applyItemData(item, value, data) {
		if (!value) return;
		applyData(item, value.value, () => this.priorityText(value));
		if (truthy(value.value.assigned) && data) this.assigneeSymbol(jsString(value.value.assigned), value, data.range);
	}
	/** Redefining or reusing an existing column id updates it in place (D855). */
	mergeColumn(colIndex, parts) {
		const existing = this.items[this.columns[colIndex].item];
		if (parts.hasShape) {
			existing.label = parts.text;
			if (parts.markdown) existing.markdown = true;
			else delete existing.markdown;
		}
		this.applyItemData(existing, parts.value, parts.data);
		this.last = existing;
		this.openColumn(colIndex, parts.range);
	}
	/** Make column `colIndex` the active target for cards and open its statement span. */
	openColumn(colIndex, range) {
		if (this.columnSpan) this.endColumn(this.columnSpan, range.start);
		this.activeColumn = colIndex;
		const span = this.columnSpan = this.st.beginStatement("column", range.start);
		span.range.end = range.end;
	}
	/** End the column `span` at the start of the line holding `at`, the next column's start. */
	endColumn(span, at) {
		let end = at;
		while (end > span.range.end && !isLineBreak(this.src.charCodeAt(end - 1))) end--;
		this.st.endStatement(span, Math.max(end, span.range.end));
	}
	/**
	* `accTitle: …`, `accDescr: …` or `accDescr { … }` (D742): sets the title or description,
	* the last one written winning, and adds no item. An `accDescr {` with no `}` ran to the end
	* of the text: reported, and nothing is set.
	*/
	accessibility() {
		const { c } = this;
		const title = c.kind === T.AccTitle;
		const j = c.next();
		const kind = title ? "accTitle" : "accDescr";
		const image = kind + this.raw(j).slice(kind.length);
		const range = this.range(j);
		if (!title && !image.endsWith("}") && /^accDescr[\t ]*\{/.test(image)) {
			this.st.diagnostics.error("UNCLOSED_DESCRIPTION", "Unclosed description: the `accDescr {` has no closing `}`. Add `}` after the description.", {
				start: range.start,
				end: range.start + 8
			});
			throw STOP;
		}
		const text = title ? accTitleValue(image) : accDescrValue(image);
		this.children.push({
			id: this.st.ids.statement(kind),
			type: title ? "AccTitle" : "AccDescr",
			range,
			text
		});
		if (!this.st.lean) this.st.statements.push({
			kind,
			range
		});
		if (title) this.accTitle = text;
		else this.accDescr = text;
	}
	/** `ICON` or `CLASS`: v12 `decorateNode`, on the last item in source order. */
	decoration() {
		const { c } = this;
		const icon = c.kind === T.Icon;
		const j = c.next();
		const text = this.raw(j);
		const range = this.decorationRange(j);
		if (!icon) this.classSymbols(text, j);
		const target = this.lastAst;
		const item = this.last;
		if (!target || !item) {
			this.st.diagnostics.error(KANBAN_DECORATION_BEFORE_ITEM, `${icon ? "An `::icon(…)`" : "A `:::class`"} line decorates the item before it, and there is none here. Write it on the line after its item.`, range);
			return;
		}
		const decoration = {
			type: icon ? "Icon" : "Class",
			text,
			range
		};
		target.decorations.push(decoration);
		this.st.statement(icon ? "icon" : "class", range);
		if (icon) item.icon = text;
		else item.classes = classWords(text).map((w) => w.word);
	}
};
/** JavaScript truthiness of a YAML value, as v12's `if (doc?.x)` tested it. */
const truthy = (v) => v !== void 0 && v !== null && v !== false && v !== 0 && v !== "" && !Number.isNaN(v);
/** A YAML value as JavaScript's `String()` and `toString()` write it (`[x, y]` is `x,y`). */
function jsString(v) {
	if (Array.isArray(v)) return v.map((x) => x === null ? "" : jsString(x)).join(",");
	if (typeof v === "object" && v !== null) return "[object Object]";
	return String(v);
}
/**
* `addNode`'s reading of the data `doc` onto `item`. A priority that is not a string keeps its
* source text, from `priorityText`.
*/
function applyData(item, doc, priorityText) {
	if (truthy(doc.label)) {
		item.label = jsString(doc.label ?? "");
		delete item.markdown;
	}
	if (truthy(doc.icon)) item.icon = jsString(doc.icon ?? "");
	if (truthy(doc.assigned)) item.assigned = jsString(doc.assigned ?? "");
	if (truthy(doc.ticket)) item.ticket = jsString(doc.ticket ?? "");
	const priority = doc.priority;
	if (priority === void 0 || !truthy(priority)) return;
	const text = typeof priority === "string";
	item.priority = text ? priority : priorityText();
	item.priorityKind = text ? "text" : "other";
}
/**
* The YAML text `src[start, end)` of one value, standing on its own: lines after the first
* lose the indent they share with it.
*/
function valueText(src, start, end) {
	const column = start - (src.lastIndexOf("\n", start - 1) + 1);
	const lines = (" ".repeat(column) + src.slice(start, end)).split("\n");
	const indents = lines.filter((l) => l.trim() !== "").map((l) => l.length - l.trimStart().length);
	const cut = Math.min(...indents);
	return lines.map((l) => l.slice(cut)).join("\n");
}
/** `s` with v12's entity placeholders turned back into `&…;`. */
const entitiesBack = (s) => s.replace(PLACEHOLDER, (m) => PLACEHOLDER_TEXT[m] ?? m);
/** `value` with v12's entity placeholders in its strings and keys turned back into `&…;`. */
function fromPlaceholders(value) {
	if (typeof value === "string") return entitiesBack(value);
	if (Array.isArray(value)) return value.map(fromPlaceholders);
	if (typeof value !== "object" || value === null) return value;
	const out = {};
	for (const [k, v] of Object.entries(value)) out[entitiesBack(k)] = fromPlaceholders(v);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/render/assets.js
/**
* Card and column icons (D291, D292, D293, D297, D299, D816 amending D376). A reference in a
* D297 form is asked for as a glyph (`RenderContext.icon`) by the name `kanbanIconName` gives
* it, fitted to the layout's square slot and painted in `textColor`. While its pack is still
* loading in a placeholder render (`'pending'`, D299) the slot stays empty, quietly. Otherwise,
* when no glyph is drawn (not a D297 form, no icons extension, none handles it, or the
* extension reported it unresolved as `null` and warned itself per D291), v12's unknown-icon
* `?` square (`@mermaid-js/shared/svg/unknown-icon`) fills the slot; every icon no extension
* warned about joins the render's one `ICON_NOT_RENDERED`.
*/
const ICON_NOT_RENDERED = "ICON_NOT_RENDERED";
/**
* Draws `icon` at its layout slot: the resolved glyph, nothing (pack loading, `'pending'`), or
* the `?` fallback square. True when the fallback was drawn and no extension warned about it.
*/
function drawIcon(w, ctx, icon, paint) {
	const name = kanbanIconName(icon.reference);
	const glyph = name === void 0 ? void 0 : ctx.icon?.(name, icon.width, {
		paint,
		pending: true
	});
	if (glyph === "pending") return false;
	w.open("g", {
		class: "kanban-icon",
		transform: translate(icon.x, icon.y)
	});
	if (glyph) writeFragment(w, glyph);
	else writeFragment(w, scaledUnknownIcon(icon.width));
	w.close();
	return glyph === void 0;
}
/**
* The render's one `ICON_NOT_RENDERED` for references that no extension warned about, routed
* through `ctx.inline.warn` when present so label and item icons deduplicate to one warning.
*/
function iconsNotRendered(ctx, references) {
	warnIconsNotRendered(references, ICON_NOT_RENDERED, ctx, (list) => ctx.icon ? `Icons not rendered: ${list}. Kanban icons no icons extension draws, or not written as pack:name or "<pack> <pack>-<name>", are drawn as a "?" square.` : `Icons are not rendered without an icons extension: ${list}. Kanban icons are drawn as a "?" square.`);
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/theme/columns.js
/**
* Kanban's column colour variables (D374): `kanbanColumn<n>` is v12's `adjuster(cScale<n>, 10)`
* (`styles.ts:18-30`), one per `cScale` slot; column k (from 1, `ColumnLayout.ordinal`) takes
* slot `(k + 1) mod 12`, so past column 10 the slots cycle where v12 had no rule and drew black.
* The rows are in `vocabulary.ts`, the rules on the theme table (`table.ts`); the renderer reads
* the variables (`render/paint.ts`).
*/
/** The column colour variable of `cScale` slot `n`. */
const columnVar = (n) => `kanbanColumn${n}`;
/** The `cScale` slot of column `k` (from 1): `(k + 1) mod 12` (D374). */
const columnSlot = (k) => (k + 1) % 12;
/**
* The title ink variable of `cScale` slot `n`: the colour that reads on `columnVar(n)`
* (D893).
*/
const columnLabelVar = (n) => `kanbanColumnLabel${n}`;
/**
* The outline variable of `cScale` slot `n` (D909): the column's stroke where the theme outlines
* its columns (`kanbanColumnOutlined`).
*/
const columnStrokeVar = (n) => `kanbanColumnStroke${n}`;
/** `f(n)` for each slot, as an object keyed by `key(n)` (`columnVar(n)` unless given). */
function perSlot(f, key = columnVar) {
	const out = {};
	for (let n = 0; n < 12; n++) out[key(n)] = f(n);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/render/paint.js
/** v12 `colorFromPriority` (`kanbanItem.ts:9-22`): renderer constants, matched exactly (D375). */
const PRIORITY_COLORS = {
	"Very High": fixedPaint("red"),
	High: fixedPaint("orange"),
	Low: fixedPaint("blue"),
	"Very Low": fixedPaint("lightblue")
};
function paints(theme, layout) {
	const columns = /* @__PURE__ */ new Map();
	const labels = /* @__PURE__ */ new Map();
	const strokes = /* @__PURE__ */ new Map();
	const outlined = theme.value("kanbanColumnOutlined") === "true";
	for (const c of layout.columns) {
		const n = columnSlot(c.ordinal);
		if (!columns.has(n)) {
			const fill = theme.color(columnVar(n));
			columns.set(n, fill);
			strokes.set(n, outlined ? theme.color(columnStrokeVar(n)) : fill);
		}
		if ((c.title || c.icon) && !labels.has(n)) labels.set(n, theme.color(columnLabelVar(n)));
	}
	const low = layout.cards.some((c) => c.bar?.priority === "Low") && theme.value("kanbanLowPriorityColor") !== "currentColor" ? theme.color("kanbanLowPriorityColor") : void 0;
	const text = theme.color("textColor");
	const card = layout.cards.length > 0 ? {
		fill: theme.color("background"),
		stroke: theme.color("nodeBorder")
	} : void 0;
	return {
		priority: (priority) => priority === "Low" && low || PRIORITY_COLORS[priority],
		column: (ordinal) => columns.get(columnSlot(ordinal)),
		columnStroke: (ordinal) => strokes.get(columnSlot(ordinal)),
		columnLabel: (ordinal) => labels.get(columnSlot(ordinal)),
		text,
		...card ? { card } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/render/render.js
/**
* Draws a laid-out kanban board through the SvgWriter (spec #424 T4, DESIGN §7). The layout
* (`layoutKanban`) measured and placed everything; this file only paints it, in v12's order:
* the columns (`g.sections`), then the cards (`g.items`). Each column and card is one group with
* `data-id` and `data-ast` (its item's AST id, R-PARSE-8); labels carry neither. Coordinates are
* absolute (v12's: columns from `−1.5 W`), and the viewBox is the layout's bounds (D224, D378).
* Columns and cards go through `w.outline` (hand-drawn, D379); the priority bar does not.
*/
/** The model item an AST id the layout placed came from; every one has one. */
function itemOf(items, ast) {
	const item = items.get(ast);
	if (!item) throw new Error(`kanban: no item for ${ast}`);
	return item;
}
/** Writes the whole `<svg>` document for a laid-out kanban board. */
function renderKanban(model, layout, ctx, w) {
	const items = /* @__PURE__ */ new Map();
	for (const item of model.items) items.set(item.ast, item);
	const scene = {
		w,
		layout,
		ctx,
		paint: paints(ctx.theme, layout),
		items,
		unwarnedIcons: []
	};
	openRoot(scene, model);
	drawColumns(scene);
	drawCards(scene);
	w.close();
	const cards = layout.cards.map((c) => itemOf(items, c.ast));
	const warning = priorityWarning(cards);
	if (warning) ctx.warn(warning);
	if (scene.unwarnedIcons.length > 0) iconsNotRendered(ctx, scene.unwarnedIcons);
}
/**
* The `<svg>` root, in the layout's font (pitfall 16), with the `accTitle` and `accDescr`
* values as its `<title>` and `<desc>` (D742, R-A11Y-1): the only element ids it writes. v12
* draws no front-matter title (D218).
*/
function openRoot({ w, layout, ctx }, model) {
	const { theme, config } = ctx;
	const font = fontAttrs(layout.font, theme);
	openSvgRoot(w, ctx, {
		name: "kanban",
		viewBox: layout.bounds,
		maxWidth: config.kanban?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { ...font }
	});
}
/**
* The root's font: the theme's variables when the layout measured in the theme font (always,
* through the pipeline), else the layout's font as literals.
*/
function fontAttrs(f, theme) {
	return {
		"font-family": f.family === theme.value("fontFamily") ? theme.font() : checkStyle(["font-family:" + f.family]).text["font-family"],
		"font-size": f.size === theme.number("fontSize") ? theme.length("fontSize") : f.size
	};
}
/** A label in its `g.label` group; card labels are left-aligned in their box. */
function drawLabel(w, label, className, fill, left) {
	w.open("g", {
		class: className,
		fill
	});
	w.label(left ? {
		...label.text,
		left: true
	} : label.text, centreX(label), centreY(label));
	w.close();
}
function drawColumns(scene) {
	const { w, layout } = scene;
	if (layout.columns.length === 0) return;
	w.open("g", { class: "sections" });
	for (const c of layout.columns) drawColumn(scene, c);
	w.close();
}
/** v12 `kanbanSection`: `g.cluster.section-<k>` with the column rect, icon and centred title. */
function drawColumn({ w, layout, ctx, paint, items, unwarnedIcons }, c) {
	const item = itemOf(items, c.ast);
	w.open("g", {
		class: `cluster section-${c.ordinal}${cls(item.classes)}`,
		"data-id": c.ast,
		"data-ast": c.ast
	});
	const fill = paint.column(c.ordinal);
	w.outline("group", "rect", {
		x: c.x,
		y: c.y,
		width: c.width,
		height: c.height,
		rx: layout.radius,
		ry: layout.radius,
		fill,
		stroke: paint.columnStroke(c.ordinal),
		"stroke-width": layout.columnStroke
	});
	const ink = paint.columnLabel(c.ordinal);
	if (c.icon && drawIcon(w, ctx, c.icon, ink)) unwarnedIcons.push(c.icon.reference);
	if (c.title) drawLabel(w, c.title, "cluster-label", ink, false);
	w.close();
}
/** A card's title or ticket: left-aligned in its box, in `textColor`. */
function drawCardLabel({ w, paint }, label) {
	drawLabel(w, label, "label", paint.text, true);
}
/** A run drawn as bare text: no style, no attributes, not an inline box. */
const plain = (r) => r.kind !== "box" && !r.bold && !r.italic && !r.underline && !r.strike && !r.attrs;
/**
* A card's assignee: right-aligned at the card's right inset, the right edge of its box, in
* `textColor`. Plain text is one `<text text-anchor="end">`, every line ending at that edge. A
* label with styled runs, an inline box or bullets goes through the writer's label, which has
* no right alignment: it is left-aligned in its box, so its widest line ends at the edge.
*/
function drawAssignee(scene, label) {
	const { w, paint } = scene;
	const t = label.text;
	if (t.left || !t.lines.every((line) => line.every(plain))) {
		drawCardLabel(scene, label);
		return;
	}
	const x = label.x + label.width;
	const y = (i) => label.y + i * t.lineHeight + t.baseline;
	const line = (i) => t.lines[i].map((r) => r.text).join("") || " ";
	w.open("g", {
		class: "label",
		fill: paint.text
	});
	if (t.lines.length === 1) {
		w.open("text", {
			x,
			y: y(0),
			"text-anchor": "end"
		});
		w.text(line(0));
	} else {
		w.open("text", {
			"text-anchor": "end",
			"xml:space": "preserve"
		});
		for (let i = 0; i < t.lines.length; i++) {
			w.open("tspan", {
				x,
				y: y(i)
			});
			w.text(line(i));
			w.close();
		}
	}
	w.close();
	w.close();
}
function drawCards(scene) {
	const { w, layout, paint } = scene;
	if (!paint.card) return;
	w.open("g", { class: "items" });
	for (const card of layout.cards) drawCard(scene, card, paint.card);
	w.close();
}
/**
* v12 `kanbanItem`: `g.node` with the card rect, the priority bar, the title, the ticket (a link
* when `kanban.ticketBaseUrl` gives one that passes `checkUrl`, D377) and the assignee.
*/
function drawCard(scene, card, rect) {
	const { w, layout, ctx, paint, items, unwarnedIcons } = scene;
	const item = itemOf(items, card.ast);
	w.open("g", {
		class: `node${cls(item.classes)}`,
		"data-id": card.ast,
		"data-ast": card.ast
	});
	w.outline("node", "rect", {
		class: "basic label-container",
		x: card.x,
		y: card.y,
		width: card.width,
		height: card.height,
		rx: layout.radius,
		ry: layout.radius,
		fill: rect.fill,
		stroke: rect.stroke,
		"stroke-width": layout.stroke
	});
	if (card.bar) w.leaf("line", {
		class: "kanban-priority",
		x1: card.bar.x,
		y1: card.bar.y1,
		x2: card.bar.x,
		y2: card.bar.y2,
		stroke: paint.priority(card.bar.priority),
		"stroke-width": card.bar.width
	});
	if (card.icon && drawIcon(w, ctx, card.icon, paint.text)) unwarnedIcons.push(card.icon.reference);
	if (card.title) drawCardLabel(scene, card.title);
	if (card.ticket) {
		const href = ticketUrl(item.ticket, ctx);
		if (href) {
			w.open("a", {
				class: "kanban-ticket-link",
				href,
				target: "_blank",
				"text-decoration": "underline"
			});
			drawCardLabel(scene, card.ticket);
			w.close();
		} else drawCardLabel(scene, card.ticket);
	}
	if (card.assignee) drawAssignee(scene, card.assignee);
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/theme/generated/variables.js
function table(text) {
	const rows = text.split(" ");
	const out = {};
	for (let i = 0; i < rows.length; i += 4) {
		const alias = rows[i + 1];
		const kind = rows[i + 2];
		const nested = rows[i + 3];
		out[rows[i]] = nested === "-" ? {
			alias,
			kind
		} : {
			alias,
			kind,
			nested
		};
	}
	return out;
}
/** The diagram's theme variables, for `DiagramThemeTable.vars`: `THEME_VARIABLES` without `usedBy`. */
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("kanbanColumn0 kbc0 color - kanbanColumn1 kbc1 color - kanbanColumn2 kbc2 color - kanbanColumn3 kbc3 color - kanbanColumn4 kbc4 color - kanbanColumn5 kbc5 color - kanbanColumn6 kbc6 color - kanbanColumn7 kbc7 color - kanbanColumn8 kbc8 color - kanbanColumn9 kbc9 color - kanbanColumn10 kbc10 color - kanbanColumn11 kbc11 color - kanbanColumnLabel0 kbl0 color - kanbanColumnLabel1 kbl1 color - kanbanColumnLabel2 kbl2 color - kanbanColumnLabel3 kbl3 color - kanbanColumnLabel4 kbl4 color - kanbanColumnLabel5 kbl5 color - kanbanColumnLabel6 kbl6 color - kanbanColumnLabel7 kbl7 color - kanbanColumnLabel8 kbl8 color - kanbanColumnLabel9 kbl9 color - kanbanColumnLabel10 kbl10 color - kanbanColumnLabel11 kbl11 color - kanbanColumnOutlined kbo flag - kanbanColumnStrokeWidth kbw length - kanbanLowPriorityColor kbl color - kanbanColumnStroke0 kbs0 color - kanbanColumnStroke1 kbs1 color - kanbanColumnStroke2 kbs2 color - kanbanColumnStroke3 kbs3 color - kanbanColumnStroke4 kbs4 color - kanbanColumnStroke5 kbs5 color - kanbanColumnStroke6 kbs6 color - kanbanColumnStroke7 kbs7 color - kanbanColumnStroke8 kbs8 color - kanbanColumnStroke9 kbs9 color - kanbanColumnStroke10 kbs10 color - kanbanColumnStroke11 kbs11 color -");
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/theme/table.js
/**
* A column title's ink (D893): `textColor` where it reaches AA on the
* column's fill, else black or white, whichever reads better there. The same in every theme.
*/
const labels = perSlot((n) => `contrast(kanbanColumn${n}, textColor, contrast(kanbanColumn${n}, #000000, #ffffff))`, columnLabelVar);
/** A column's stroke is its fill (v12), but where a family outlines its columns (D909). */
const strokes = perSlot(columnVar, columnStrokeVar);
const lighter = {
	...perSlot((n) => `lightenHsl(cScale${n}, 10%)`),
	...labels,
	...strokes
};
/**
* What every family before D909 draws: a column stroked in its own fill, 1 px wide (v12's CSS
* default, `KANBAN_METRICS.stroke`).
*/
const PLAIN = { tokens: {
	kanbanColumnOutlined: false,
	kanbanColumnStrokeWidth: 1
} };
/**
* D909 "tint and outline": slot `n`'s pale fill behind its outline. An author's `cScale<n>`,
* which recolours the column elsewhere, still paints it, and an author's `kanbanColumn<n>` its
* stroke too, as where the stroke is the fill.
*/
const TINTS = {
	...perSlot((n) => `ifSet(cScale${n}, ${slotTint(n)})`),
	...perSlot((n) => `ifSet(${columnVar(n)}, ifSet(cScale${n}, ${slotOutline(n)}))`, columnStrokeVar)
};
/**
* Kanban's theme table (`DiagramPlugin.theme`, D331, D374, D741;
* `v13/docs/agents/runs/414/CONTRACT.md`): `kanbanColumn<n>` is v12's `adjuster(cScale<n>, 10)`
* (`styles.ts`): khroma's `lighten` by 10, or its `darken` under the `dark` trait (a dark theme or
* `themeVariables.darkMode`, never a theme name). The classic family's dark theme (`dark`)
* lightens, as v12 did, where v12 never set `darkMode` (D741): its family entry applies over the
* table's dark rules, even with an author's `darkMode`. `neo-dark`, `redux-dark` and
* `redux-dark-color` darken (D374). An author's `cScale<n>` recolours its columns.
*
* D909: the `indigo` family draws a column as "tint and outline": `kanbanColumn<n>` is the
* slot's tint, its stroke `kanbanColumnStroke<n>` at 1.5 px (`kanbanColumnOutlined`). The title
* ink is still picked against the fill. Every other family strokes a column in its fill.
*/
const theme = {
	vars: THEME_VARIABLE_TABLE,
	rules: {
		light: lighter,
		dark: {
			...perSlot((n) => `darkenHsl(cScale${n}, 10%)`),
			...labels
		}
	},
	families: {
		classic: {
			...PLAIN,
			dark: { rules: lighter }
		},
		redux: PLAIN,
		neo: { fallback: "redux" },
		indigo: {
			fallback: "redux",
			tokens: {
				kanbanColumnOutlined: true,
				kanbanColumnStrokeWidth: 1.5
			},
			rules: {
				...TINTS,
				kanbanLowPriorityColor: "#60a5fa"
			}
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-kanban@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-kanban/dist/plugin.js
/**
* v12's detector (`detector.ts:9`): case-sensitive, no word boundary, on the text the pipeline
* hands `detector` (front matter, directives and `%%` comments already removed). The generated
* registry row has the same pattern. `detectKanban` (`parser/detect.ts`) is the same test on a
* raw source, through `diagramStart`, for callers that hold the text before preprocessing
* (conformance, editors).
*/
const DETECT = /^\s*kanban/;
/**
* Every text the layout hands to core's label layout (D176), as written: read off
* `kanbanLayoutInput`, so it is the drawn titles, tickets and assignees, a markdown string
* without its wrapper (D712). Its readers, the math and icons extensions, look for `$$` and
* `fa:fa-` inside a label, which the wrapper does not change.
*/
function kanbanLabels(model) {
	const out = [];
	for (const column of kanbanLayoutInput(model).columns) {
		out.push(column.title);
		for (const card of column.cards) {
			out.push(card.title);
			if (card.ticket !== void 0) out.push(card.ticket);
			if (card.assigned !== void 0) out.push(card.assigned);
		}
	}
	return out;
}
/**
* The kanban plugin (DESIGN §12.1, spec #424): `layoutKind: 'custom'` with its own
* `KanbanLayout`. `parse` takes the whole source and the integrator's node limit (R-SEC-5);
* `layout` measures and places everything; `render` writes the whole `<svg>` document. Text
* output is the separate `./ascii` entry (#466, D320), which draws the layout in cells. The
* registry loads it from the package's `mermaid` manifest (#459);
* `configDefaults` are the `kanban` section's generated defaults, and `theme` is the diagram's
* own theme table (`theme/table.ts`, D331).
*/
const kanban = {
	id: "kanban",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: kanbanConfigDefaults,
	theme,
	detector: (text) => DETECT.test(text),
	parse: (text, ctx) => parseKanban(text, {
		preprocessed: ctx.preprocessed,
		maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
	}),
	labels: kanbanLabels,
	icons: kanbanIcons,
	layout: (model, ctx) => layoutKanban(kanbanLayoutInput(model), ctx),
	render: (model, layout, ctx, w) => renderKanban(model, layout, ctx, w)
};
export { kanban };
