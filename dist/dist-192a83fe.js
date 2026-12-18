import { d as resolveLimits, n as LIMIT_CODES, s as checkLimit, t as DEFAULT_LIMITS } from "./limits-ae4e8715.js";
import { n as warnIconsNotRendered, t as normalizeIconName } from "./icons-d9bc5d02.js";
import { n as layoutForUnits, t as cellLayout } from "./cell-layout-b898d53a.js";
import { n as rootFontWeight, r as MINDMAP_METRICS, t as prepareMindmap } from "./prepare-18b9f6f9.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { n as cook } from "./source-view-4c83cce3.js";
import { i as isSpace } from "./word-space-9a1d88ed.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { r as STOP } from "./support-37177b07.js";
import { a as TREE_JISON_NAMES, i as TREE_BASE_KINDS, n as holesIn, o as lexTree, r as treeGrammar, s as treeKinds, t as TreeParser } from "./tree-parser-02df1de6.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { a as cls, s as openSvgRoot } from "./document-186fb429.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { r as writeFragment } from "./writer-da0da626.js";
import { o as routePath } from "./route-d0ce65aa.js";
import { i as outlinePoints } from "./outline-fd76a2d0.js";
import { n as slotTint, t as slotOutline } from "./tint-2f5b90dd.js";
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/generated/config-defaults.js
/** Defaults of the `mindmap` config section. */
const mindmapConfigDefaults = {
	"useMaxWidth": true,
	"markdownAlwaysOn": true,
	"colorBy": "branch",
	"padding": 10,
	"maxNodeWidth": 200,
	"layoutAlgorithm": "cose-bilkent"
};
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/icons.js
/**
* The icons a mindmap draws outside its labels (`DiagramPlugin.icons`, D293): every node's
* `::icon(…)`, as the glyph name the icons plugin looks up (D297).
*/
/**
* The glyph name of an `::icon(…)` reference (D297), or `undefined` when it is in neither form
* D297 accepts: shown as written when `undefined`.
*/
const mindmapIconName = normalizeIconName;
/** Every node's icon that has a glyph name ({@link mindmapIconName}), in source order. */
function mindmapIcons(model) {
	return model.nodes.flatMap((n) => {
		const name = n.icon && mindmapIconName(n.icon.text);
		return name ? [name] : [];
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/layout/layout.js
/** Measures `model` and lays it out with `ctx.layout`. */
function layoutMindmap(model, ctx) {
	const prepared = prepareMindmap(model, ctx);
	return {
		...ctx.layout(prepared.graph),
		mindmap: prepared
	};
}
const T = {
	/** `mindmap` (case-insensitive, word-bounded), wherever a token starts in INITIAL. */
	Mindmap: 16,
	...TREE_BASE_KINDS,
	/** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, outside a shape. */
	Eof: 33
};
({ ...TREE_JISON_NAMES }), T.Mindmap, T.Eof;
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/parser/lexer.js
/** Mindmap's kinds, as the shared lexer and parser read them. */
const KINDS = /* @__PURE__ */ treeKinds({
	...T,
	Keyword: T.Mindmap
});
/**
* Lex the mindmap body `src[from…]`. `view` comes from {@link sourceView}. The stream ends in
* `Kind.EOF`; trivia (comments, directives, a dropped `;`) is in it. With a `probe`, the start
* condition at the probe's offset is recorded as its mode.
*/
function lex(src, from, view, probe) {
	return lexTree(src, from, view, KINDS, "mindmap", probe).tokens;
}
/**
* Each node's section for `colorBy` (v12 `assignSections`), for nodes in source order: undefined
* for the root; per top-level branch, the branch's index among the root's children modulo
* {@link MINDMAP_SECTIONS}; per depth, `(depth - 1)` modulo it.
*/
function mindmapSections(nodes, colorBy) {
	const out = [];
	let branch = -1;
	for (const node of nodes) if (node.parent === void 0) out.push(void 0);
	else if (colorBy === "depth") out.push((node.depth - 1) % 11);
	else if (node.depth === 1) out.push(++branch % 11);
	else out.push(out[node.parent]);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/parser/parser.js
/**
* Mindmap parser: recursive descent over the {@link lex} tokens (gated against v12's jison
* lexer, #383), producing a {@link MindmapModel}, the typed AST, statement spans and diagnostics
* (DESIGN §4.3).
*
* Symbols (D289): each node id is a `node` definition of its own (ids repeat and nothing refers
* to one), recorded with the range of the id without the blanks around it; each word of a
* `:::` line is a `class` reference. With a probe (R-LANG-7, D95) the parser records what it
* would accept at the probed token: the header, a statement start, a shape after an id, a
* shape's text and closer.
*
* The grammar is v12's `mindmap.jison` (LALR), ported rule for rule; `grammar/mindmap.ebnf` is
* the normative form:
*
*     start     = [ SPACELINE ( SPACELINE | NL )* ] MINDMAP [ NL ] ( statement stop )+
*     stop      = ( NL | EOF | SPACELINE ) ( NL | EOF )*
*     statement = SPACELIST [ node | ICON | CLASS ] | SPACELINE | node | ICON | CLASS
*     node      = NODE_ID [ shape ] | shape ;   shape = NODE_DSTART NODE_DESCR NODE_DEND
*
* So a blank or comment line is a statement where one may start, and a separator after one: a
* node right after two of them in a row (or one right after `mindmap`) is a syntax error, as in
* v12. The parser reads the tokens jison returned; `:::`, `::icon(`, the `)` after an icon and
* the quotes of a string, for which jison returns none, are skipped like comments (they still
* give the ranges).
*
* v12's DB (`mindmapDb.ts`) adds two errors, kept here as diagnostics after which the parse goes
* on (R-PARSE-4): a second root (a node with no parent: an indent no deeper than the first
* node's), and a decoration before any node (a `TypeError` in v12). Parents come from a stack of
* open nodes, which finds the same parent as v12's backward scan in linear time (pitfall 19).
* Unlike jison the parser does not stop at the first error: it reports it, skips to the next
* line and carries on.
*/
/**
* Comments, and the text jison matched without returning a token: `:::`, `::icon(`, the `)`
* closing an icon, the line break after a bare `:::`, and the quotes of a string.
*/
const SKIPPED = kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.IconStart, T.IconEnd, T.ClassStart, T.ClassEnd, T.StringStart, T.StringEnd, T.MdStringStart, T.MdStringEnd);
/**
* Kinds a probe's cursor follows rather than extends when the token ends at the offset: blanks
* and blank lines (the indent before a node), the shape delimiters, and a shape's text (after
* it comes the closer).
*/
const PROBE_FOLLOWS = kindSet(T.SpaceList, T.SpaceLine, T.NodeDStart, T.NodeDescr, T.NodeDEnd);
/** A word of a `:::` line: the model splits it at these blanks (HTML class-attribute words). */
const CLASS_WORD = /[^\t\n\f\r ]+/g;
const CLASS_BLANK = /[\t\n\f\r ]/;
const ONE_HEADER = "`mindmap` starts the diagram and comes only once";
const BRACE_HINT = "a hexagon is written `{{text}}`";
const GRAMMAR = /* @__PURE__ */ treeGrammar({
	lex: (src, from, view, probe) => ({ tokens: lex(src, from, view, probe) }),
	kinds: KINDS,
	skipped: SKIPPED,
	probeFollows: PROBE_FOLLOWS,
	header: ["`mindmap`"],
	headerHint: "a mindmap starts with `mindmap`",
	statement: ["a node such as `root` or `id[text]`", "a `::icon(…)` or `:::class` line"],
	shapeText: ["the text of the node"],
	decorationHint: "an `::icon(…)` or `:::class` goes on a line of its own, after its node",
	oneNodeHint: "each node goes on a line of its own",
	afterBlankHint: "remove a blank or comment line above it: a line may not follow two of them in a row, or one right after `mindmap`"
});
/** Parse a mindmap diagram. Never throws: problems are error diagnostics. */
function parseMindmap(src, options = {}) {
	return new MindmapParser(src, options).parse();
}
/**
* One parse: the shared rules down to a statement ({@link TreeParser}), and mindmap's node and
* decoration rules. A rule that fails records a diagnostic and throws {@link STOP}, and the
* statement loop recovers.
*/
var MindmapParser = class extends TreeParser {
	options;
	children = [];
	nodes = [];
	/** The chain of open nodes: the root, …, the last node added. */
	open = [];
	/** The first node's indent; v12's `baseLevel`. */
	base = 0;
	/** The model node the next decoration applies to: the last node added. */
	last;
	/** The AST node of the last node statement, added or not. */
	lastAst;
	/** The end of the last statement read, where an open node's span ends. */
	lastEnd = 0;
	maxNodes;
	maxDepth;
	/** The node and depth limits were reported (each once per parse). */
	tooDeep = false;
	constructor(src, options) {
		const given = options.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
		this.options = options;
		this.maxNodes = options.maxNodes ?? DEFAULT_LIMITS.maxNodes;
		this.maxDepth = options.maxDepth ?? DEFAULT_LIMITS.maxDepth;
	}
	parse() {
		this.start();
		this.document();
		this.closeOpen(0, this.lastEnd);
		const colorBy = this.options.colorBy ?? "branch";
		const sections = mindmapSections(this.nodes, colorBy);
		this.nodes.forEach((n, k) => {
			const s = sections[k];
			if (s !== void 0) n.section = s;
		});
		const model = {
			nodes: this.nodes,
			colorBy
		};
		return this.finish(model, this.children, this.options);
	}
	/** A token's text as v12's parser read it (removed spans cut, entities decoded). */
	raw(j = this.c.pos) {
		const t = this.c.tokens;
		return cook(this.src, t.start[j] ?? 0, t.end[j] ?? 0, this.view);
	}
	/**
	* Each word of a `:::` line: a class reference; the words rename together (D289). The words
	* of v12's text are paired in order with the words of the source (blank-separated, removed
	* spans skipped): a word whose source differs from it (an encoded entity such as `#35;`, or a
	* word cut by a directive) keeps the token's range, which the service drops, and the others
	* keep their own. When the counts differ (an entity read as a blank), every word keeps it.
	*/
	classSymbols(text, j) {
		const r = this.range(j);
		const spots = this.sourceWords(r);
		const words = [...text.matchAll(CLASS_WORD)];
		const paired = spots.length === words.length;
		words.forEach((m, k) => {
			const name = m[0];
			const spot = paired ? spots[k] : void 0;
			const exact = spot !== void 0 && this.src.slice(spot.start, spot.end) === name;
			this.st.symbol(name, "class", exact ? spot : r, "ref");
		});
	}
	/**
	* The blank-separated words of the source in `r`, in order, with the removed spans skipped
	* (a word a removed span cuts in two is one, its range over the cut). Linear in `r`.
	*/
	sourceWords(r) {
		const { src } = this;
		const holes = holesIn(this.view, r);
		const out = [];
		let h = 0;
		let start = -1;
		let end = -1;
		for (let i = r.start; i < r.end;) {
			const hole = holes[h];
			if (hole && i >= hole.start) {
				i = Math.max(i, hole.end);
				h++;
				continue;
			}
			if (CLASS_BLANK.test(src.charAt(i))) {
				if (start >= 0) out.push({
					start,
					end
				});
				start = -1;
			} else {
				if (start < 0) start = i;
				end = i + 1;
			}
			i++;
		}
		if (start >= 0) out.push({
			start,
			end
		});
		return out;
	}
	hintFor(kind) {
		if (kind === T.Mindmap) return ONE_HEADER;
		return kind === Kind.Error ? BRACE_HINT : void 0;
	}
	/** `node`: `nodeWithId` (an id, then an optional shape) or `nodeWithoutId` (a shape). */
	node(indent) {
		const { c } = this;
		const first = c.pos;
		const nodeId = this.nodeId(T.NodeDStart);
		const parts = {
			nodeId,
			label: nodeId ?? "",
			shape: "default",
			indent,
			range: this.range(first)
		};
		let failed = false;
		if (c.kind === T.NodeDStart) try {
			this.shape(parts);
		} catch (error) {
			if (error !== STOP) throw error;
			failed = true;
		}
		this.addNode(parts);
		if (failed) throw STOP;
	}
	/** `NODE_DSTART NODE_DESCR NODE_DEND`, into `parts` as far as it gets. */
	shape(parts) {
		parts.shape = shapeOf(this.raw(), "");
		const { opener, text } = this.shapeOpen(parts);
		parts.label = this.raw(text);
		if (this.c.tokens.kind[text - 1] === T.MdStringStart) parts.markdown = true;
		const close = this.shapeClose(parts, opener, text);
		parts.shape = shapeOf(opener, this.raw(close));
	}
	/** v12 `addNode`: the node's place in the tree, or the second-root error. */
	addNode(parts) {
		const { nodeId, label, shape, indent, range, markdown } = parts;
		const id = nodeId ?? label;
		const node = {
			id: this.st.ids.node(id.trim()),
			type: "Node",
			range,
			label,
			shape,
			indent,
			decorations: []
		};
		if (nodeId !== void 0) node.nodeId = nodeId;
		this.children.push(node);
		this.lastAst = node;
		const first = this.nodes.length === 0;
		if (first) this.base = indent;
		const level = first ? 0 : indent - this.base;
		if (!first && level <= 0) {
			this.last = void 0;
			this.st.diagnostics.error("MINDMAP_SECOND_ROOT", `There can be only one root. No parent could be found for ("${label}"). Indent it deeper than the first node, the root.`, range);
			return;
		}
		const before = this.lastEnd;
		this.lastEnd = range.end;
		const { open } = this;
		let top = open.length;
		while (top > 0 && (open[top - 1]?.level ?? 0) >= level) top--;
		const parentOpen = open[top - 1];
		this.closeOpen(top, before);
		const index = this.nodes.length;
		const parent = parentOpen ? this.nodes[parentOpen.index] : void 0;
		const model = {
			ast: node.id,
			id,
			label,
			shape,
			level,
			depth: parent ? parent.depth + 1 : 0,
			children: [],
			classes: []
		};
		if (markdown) model.markdown = true;
		if (parent && parentOpen) {
			model.parent = parentOpen.index;
			parent.children.push(index);
		}
		this.nodes.push(model);
		this.last = model;
		const span = this.st.beginStatement("node", range.start);
		span.range.end = range.end;
		open.push({
			index,
			level,
			span
		});
		this.checkLimits(model, range);
	}
	/** The integrator's node and depth caps (R-SEC-5): each reported once, at the first breach. */
	checkLimits(node, range) {
		const { maxNodes, maxDepth } = this;
		checkLimit(this.st.diagnostics, "maxNodes", this.nodes.length, maxNodes, "nodes", range);
		if (node.depth > maxDepth && !this.tooDeep) {
			this.tooDeep = true;
			this.st.diagnostics.error(LIMIT_CODES.maxDepth, `Nodes are nested ${node.depth} deep here, over the limit of ${maxDepth}. The limit is set by the page or app that renders the diagram.`, range);
		}
	}
	/**
	* End the spans of the open nodes from `from` on at `at`, innermost first, and drop them:
	* each also takes the comment lines right after `at` that are indented deeper than its node
	* (its subtree's trailing comments; blank lines between them stay out of the end), as a
	* timeline section keeps its trailing comment lines (D259). One scan of those lines for all.
	*/
	closeOpen(from, at) {
		const { open } = this;
		if (from >= open.length) return;
		const comments = this.commentsAfter(at);
		let k = 0;
		let end = at;
		for (let i = open.length - 1; i >= from; i--) {
			const node = open[i];
			for (let c = comments[k]; c && c.level > node.level; c = comments[++k]) end = c.end;
			this.st.endStatement(node.span, end);
		}
		open.length = from;
	}
	/**
	* The `%%` comment lines after the line holding `at`, up to the first line that is neither
	* blank nor one: each with its indent less the root's and the end of its text.
	*/
	commentsAfter(at) {
		const { src } = this;
		const n = src.length;
		const lineEnd = (i) => {
			let e = i;
			while (e < n && src.charCodeAt(e) !== 10 && src.charCodeAt(e) !== 13) e++;
			return e;
		};
		const out = [];
		for (let i = lineEnd(at); i < n;) {
			i += src.charCodeAt(i) === 13 && src.charCodeAt(i + 1) === 10 ? 2 : 1;
			let s = i;
			while (s < n && (src.charCodeAt(s) === 32 || src.charCodeAt(s) === 9)) s++;
			const e = lineEnd(s);
			if (s < e && src.startsWith("%%", s) && !src.startsWith("%%{", s)) {
				let t = e;
				while (t > s && isSpace(src.charCodeAt(t - 1))) t--;
				out.push({
					level: s - i - this.base,
					end: t
				});
			} else if (s < e) break;
			i = e;
		}
		return out;
	}
	/** `ICON` or `CLASS`: v12 `decorateNode`, on the last node in source order. */
	decoration() {
		const { c } = this;
		const icon = c.kind === T.Icon;
		const j = c.next();
		const text = this.raw(j);
		const inner = this.range(j);
		const range = this.decorationRange(j);
		const { end } = range;
		if (!icon) this.classSymbols(text, j);
		const target = this.lastAst;
		if (!target) {
			this.st.diagnostics.error("MINDMAP_DECORATION_BEFORE_NODE", `${icon ? "An `::icon(…)`" : "A `:::class`"} line decorates the node before it, and there is none here. Write it on the line after its node.`, range);
			return;
		}
		const decoration = {
			type: icon ? "Icon" : "Class",
			text,
			range
		};
		target.decorations.push(decoration);
		const node = this.last;
		if (!node) return;
		this.st.statement(icon ? "icon" : "class", range);
		this.lastEnd = end;
		if (icon) node.icon = {
			text,
			range: inner
		};
		else node.classes = text.split(/[\t\n\f\r ]+/).filter((w) => w !== "");
	}
};
/** v12 `getType`: the shape from the opener, `(` by its closer too. */
function shapeOf(open, close) {
	switch (open) {
		case "[": return "rect";
		case "(": return close === ")" ? "rounded" : "cloud";
		case "((": return "circle";
		case ")": return "cloud";
		case "))": return "bang";
		case "{{": return "hexagon";
		default: return "default";
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/parser/detect.js
/**
* Mindmap detection, as v12's detector saw the text (`/^\s*mindmap/` after the front matter,
* with directives and `%%` comments removed). Case-sensitive, though the lexer is not.
*/
function detectMindmap(src, pre = preprocess(src)) {
	return src.startsWith("mindmap", diagramStart(src, pre));
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/render/assets.js
const ICON_NOT_RENDERED = "ICON_NOT_RENDERED";
/**
* Draws the icon `reference` in its slot centred at `at`: the glyph, nothing (its pack is
* loading) or it as written. True when it is shown as written and no extension warned about it.
*/
function drawIcon(w, ctx, reference, icon, at, paint) {
	const name = mindmapIconName(reference);
	const glyph = name === void 0 ? void 0 : ctx.icon?.(name, icon.glyph, {
		paint,
		pending: true
	});
	if (glyph === "pending") return false;
	if (glyph) {
		const half = icon.glyph / 2;
		w.open("g", {
			class: "mindmap-icon",
			transform: translate(at.x - half, at.y - half)
		});
		writeFragment(w, glyph);
		w.close();
		return false;
	}
	w.label(icon.text, at.x, at.y, {
		class: "mindmap-icon",
		fill: paint,
		"font-size": icon.size
	});
	return glyph !== null;
}
/**
* The render's one `ICON_NOT_RENDERED` for the references shown as written that no extension
* warned about, through the inline providers' deduplicating `warn` (one per render, whoever
* gives it).
*/
function iconsNotRendered(ctx, references) {
	warnIconsNotRendered(references, ICON_NOT_RENDERED, ctx, (list) => ctx.icon ? `Icons not rendered: ${list}. Mindmap ::icon() references no icons extension draws, or not written as pack:name or "<pack> <pack>-<name>", are shown as written.` : "Icons are not rendered without an icons extension: mindmap ::icon() references are shown as written.");
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/render/edges.js
const across = (side) => side === "left" || side === "right";
/** d3 `curveBasis` through `pts` (three or more). */
function basis(p, pts) {
	const [a, b] = pts;
	p.moveTo(a.x, a.y).lineTo((5 * a.x + b.x) / 6, (5 * a.y + b.y) / 6);
	for (let i = 2; i <= pts.length; i++) {
		const p0 = pts[i - 2];
		const p1 = pts[i - 1];
		const p2 = pts[Math.min(i, pts.length - 1)];
		p.curveTo((2 * p0.x + p1.x) / 3, (2 * p0.y + p1.y) / 3, (p0.x + 2 * p1.x) / 3, (p0.y + 2 * p1.y) / 3, (p0.x + 4 * p1.x + p2.x) / 6, (p0.y + 4 * p1.y + p2.y) / 6);
	}
	const last = pts[pts.length - 1];
	p.lineTo(last.x, last.y);
}
/** The `d` of a routed edge. */
function edgePath(w, route) {
	const pts = route.points;
	if (route.curve) return routePath(w, pts, route.curve, 0, 0, route.radius).d;
	const p = w.path();
	if (pts.length > 2) {
		basis(p, pts);
		return p.done();
	}
	const a = pts[0];
	const b = pts[pts.length - 1];
	const mx = (a.x + b.x) / 2;
	const my = (a.y + b.y) / 2;
	const [c1x, c1y] = across(route.ports.source) ? [mx, a.y] : [a.x, my];
	const [c2x, c2y] = across(route.ports.target) ? [mx, b.y] : [b.x, my];
	return p.moveTo(a.x, a.y).curveTo(c1x, c1y, c2x, c2y, b.x, b.y).done();
}
/** One edge line, with its classes and paint on the call (the drawer sees only these). */
function drawEdge(w, route, attrs) {
	w.outline("edge", "path", {
		d: edgePath(w, route),
		fill: "none",
		...attrs
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/render/ends.js
/** How many pieces each arc of the outline is cut into. */
const STEPS = 48;
/**
* Where the ray from `from` (in the outline's frame, centre at 0) along the unit direction `d`
* first meets the outline, or undefined when it misses it. Each arc of the outline is cut
* into {@link STEPS} pieces. For a layout that ends a line on the box round a cloud and not on the
* cloud: the end runs on, along its line, to the outline that is drawn.
*/
function rayHit(o, from, d) {
	const c = outlinePoints(o, STEPS);
	let best = 1e400;
	for (let i = 0, j = c.length - 2; i < c.length; j = i, i += 2) {
		const [ex, ey] = [c[i] - c[j], c[i + 1] - c[j + 1]];
		const [ax, ay] = [c[j] - from.x, c[j + 1] - from.y];
		const den = d.x * ey - d.y * ex;
		if (den === 0) continue;
		const k = (ax * ey - ay * ex) / den;
		const u = (ax * d.y - ay * d.x) / den;
		if (k >= 0 && u >= 0 && u <= 1 && k < best) best = k;
	}
	return best === 1e400 ? void 0 : {
		x: from.x + best * d.x,
		y: from.y + best * d.y
	};
}
/** `p`, the end of a segment that comes from `next`, run on along it to the node's outline. */
function onOutline(p, next, view, at) {
	const length = Math.hypot(next.x - p.x, next.y - p.y);
	if (length === 0 || !view.outline) return p;
	const d = {
		x: (p.x - next.x) / length,
		y: (p.y - next.y) / length
	};
	const centre = {
		x: at.x + view.frame.dx,
		y: at.y + view.frame.dy
	};
	const hit = rayHit(view.outline, {
		x: p.x - centre.x,
		y: p.y - centre.y
	}, d);
	return hit ? {
		...p,
		x: hit.x + centre.x,
		y: hit.y + centre.y
	} : p;
}
/**
* The route with each end on a grown cloud or bang taken to its outline. `view` and `box` are
* the node as drawn (scaled to its box) and as placed.
*/
function endsOnOutlines(route, source, target) {
	const points = [...route.points];
	const last = points.length - 1;
	if (source) points[0] = onOutline(points[0], points[1], source.view, source.box);
	if (target) points[last] = onOutline(points[last], points[last - 1], target.view, target.box);
	return {
		...route,
		points
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/render/paint.js
/** v12 `MAX_SECTIONS`: slot 0 is the root's, sections take 1–11. */
const SLOTS = 12;
/** v12 `.section-<n> line { stroke-width: 3 }`. */
const RULE_WIDTH = 3;
/** v12 `.edge { stroke-width: 3 }`, where no `.edge-depth-<d>` rule gives a width. */
const EDGE_WIDTH = 3;
/** v12 writes `.edge-depth-<d>` for `d` up to 10 (`i < THEME_COLOR_LIMIT`, `d = i − 1`). */
const LAST_DEPTH = 10;
/**
* v12's edge widths for `.edge-depth-<d>`: classic `17 − 3i` at `i = d + 1` (a width of 0 or
* less is dropped by the browser), neo `max(10 − 2d, 2)`; `.edge`'s 3 past depth 10.
*/
function edgeWidth(outlined, depth) {
	if (depth > LAST_DEPTH) return EDGE_WIDTH;
	const w = outlined ? Math.max(10 - 2 * depth, 2) : 14 - 3 * depth;
	return w > 0 ? w : EDGE_WIDTH;
}
/** The palette slot of the root (`undefined`) or a section. */
const slotOf = (section) => section === void 0 ? 0 : (section % 11 + 1) % SLOTS;
/**
* The paints of one render. `sections` lists the section of every node drawn: tinted nodes
* (D909) read one pair of variables per palette slot, and only the slots in use are read, so the
* root declares no alias that nothing draws with.
*/
function paints(theme, sections = []) {
	const flag = (name) => theme.value(name) === "true";
	const rounded = flag("mindmapRoundedNodes");
	const outlined = flag("mindmapOutlinedNodes");
	const borderEdges = outlined && flag("mindmapBorderEdges");
	const gradient = theme.gradient() !== void 0;
	const mono = outlined && rounded && theme.palette("borderColorArray").length === 0;
	const tinted = outlined && rounded && !mono && !gradient && flag("mindmapTintedNodes");
	const rootWeight = rootFontWeight(theme) === MINDMAP_METRICS.fontWeight ? void 0 : theme.font("mindmapRootFontWeight");
	const refs = /* @__PURE__ */ new Map();
	const named = (name) => {
		let ref = refs.get(name);
		if (ref === void 0) refs.set(name, ref = theme.color(name));
		return ref;
	};
	const lists = /* @__PURE__ */ new Map();
	const slot = (name, k, fallback) => {
		let list = lists.get(name);
		if (list === void 0) lists.set(name, list = theme.palette(name));
		return list.length > 0 ? list[k % list.length] : named(fallback);
	};
	const outline = outlined && gradient ? theme.outline("nodeBorder") : void 0;
	const strokeWidth = outlined ? theme.length("strokeWidth") : void 0;
	const filter = outlined && theme.value("dropShadow") !== "none" ? theme.filter("dropShadow") : void 0;
	/** What every node paint carries, whatever its look. */
	const common = (k) => ({
		rule: gradient ? void 0 : slot("cScaleInv", k, "nodeBorder"),
		ruleWidth: RULE_WIDTH,
		fontWeight: k === 0 ? rootWeight : void 0
	});
	const scale = (k) => slot("cScale", k, "mainBkg");
	const label = (k) => slot("cScaleLabel", k, "nodeBorder");
	/** v12's look: a filled node with no outline. */
	const filled = (k) => ({
		fill: k === 0 ? slot("git", 0, "mainBkg") : scale(k),
		text: k === 0 ? slot("gitBranchLabel", 0, "nodeBorder") : label(k),
		...common(k)
	});
	/** A tint of the branch's colour with an outline in it; the root in the node colours. */
	const tintedNode = (k) => ({
		fill: named(k === 0 ? "mainBkg" : `mindmapSectionFill${k}`),
		stroke: named(k === 0 ? "lineColor" : `mindmapSectionBorder${k}`),
		strokeWidth: k === 0 ? theme.length("mindmapRootStrokeWidth") : strokeWidth,
		filter,
		text: named("textColor"),
		...common(k)
	});
	/** An outlined node of the redux and neo looks. */
	const outlinedNode = (k) => {
		const plain = k === 0 ? rounded : mono;
		let fill;
		if (gradient || plain) fill = named("mainBkg");
		else fill = k === 0 ? slot("git", 0, "mainBkg") : scale(k);
		return {
			fill,
			stroke: outline ?? (mono ? named("nodeBorder") : scale(k)),
			strokeWidth,
			filter,
			text: plain ? named("nodeBorder") : label(k),
			...common(k)
		};
	};
	const nodeOf = (k) => {
		if (!outlined) return filled(k);
		return tinted ? tintedNode(k) : outlinedNode(k);
	};
	const used = new Set(sections.map(slotOf));
	const nodes = Array.from({ length: SLOTS }, (_, k) => !tinted || k === 0 || used.has(k) ? nodeOf(k) : void 0);
	const edgeOf = (k) => {
		if (tinted) return named("lineColor");
		return borderEdges ? named("nodeBorder") : slot("cScale", k, "mainBkg");
	};
	const edges = Array.from({ length: SLOTS }, (_, k) => edgeOf(k));
	return {
		node: (section) => nodes[slotOf(section)] ?? nodeOf(slotOf(section)),
		edge: (section, depth) => ({
			stroke: edges[slotOf(section)],
			width: edgeWidth(outlined, depth)
		}),
		radius: theme.number("radius"),
		flat: outlined
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/render/shapes.js
/** v12 `defaultMindmapNode.ts`: the corner of the plain node, `rd = 5`. */
const PLAIN_CORNER = 5;
/** The plain node: rounded corners, the bottom ones square when `flat`. */
function plainPath(w, x0, y0, x1, y1, flat) {
	const r = Math.max(0, Math.min(PLAIN_CORNER, (x1 - x0) / 2, (y1 - y0) / 2));
	const p = w.path().moveTo(x0, y1 - r).lineTo(x0, y0 + r).quadTo(x0, y0, x0 + r, y0).lineTo(x1 - r, y0).quadTo(x1, y0, x1, y0 + r);
	if (flat) p.lineTo(x1, y1).lineTo(x0, y1);
	else p.lineTo(x1, y1 - r).quadTo(x1, y1, x1 - r, y1).lineTo(x0 + r, y1).quadTo(x0, y1, x0, y1 - r);
	return p.close().done();
}
/** A cloud's or a bang's arcs (`@mermaid-js/shared/shapes/outline`, `layout/outline.ts`), moved to the frame's centre. */
function arcPath(w, v, x, y) {
	const o = v.outline;
	const p = w.path().moveTo(x + o.start.x, y + o.start.y);
	for (const a of o.arcs) p.arcTo(a.rx, a.ry, a.rotation, a.large, a.sweep, x + a.x, y + a.y);
	return p.close().done();
}
/** Draws node `v`'s shape centred at (`x`, `y`) with `paint` (class, fill, stroke, filter). */
function nodeOutline(w, v, x, y, paint, style) {
	const { width, height } = v.frame;
	const x0 = x - width / 2;
	const y0 = y - height / 2;
	switch (v.shape) {
		case "circle":
			w.outline("node", "circle", {
				cx: x,
				cy: y,
				r: width / 2,
				...paint
			});
			return;
		case "rect":
			w.outline("node", "rect", {
				x: x0,
				y: y0,
				width,
				height,
				...paint
			});
			return;
		case "rounded":
			w.outline("node", "rect", {
				x: x0,
				y: y0,
				width,
				height,
				rx: style.radius,
				...paint
			});
			return;
		case "hexagon": {
			const m = v.point ?? 0;
			const x1 = x0 + width;
			const y1 = y0 + height;
			const points = [
				x0 + m,
				y0,
				x1 - m,
				y0,
				x1,
				y,
				x1 - m,
				y1,
				x0 + m,
				y1,
				x0,
				y
			];
			w.outline("node", "polygon", {
				points,
				...paint
			});
			return;
		}
		case "cloud":
		case "bang":
			w.outline("node", "path", {
				d: arcPath(w, v, x, y),
				...paint
			});
			return;
		case "default": w.outline("node", "path", {
			d: plainPath(w, x0, y0, x0 + width, y0 + height, style.flat),
			...paint
		});
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out mindmap. */
function renderMindmap(model, layout, ctx, w) {
	const scene = {
		w,
		model,
		layout,
		ctx,
		paint: paints(ctx.theme, model.nodes.map((n) => n.section))
	};
	openRoot(scene);
	drawEdges(scene);
	drawNodes(scene);
	w.close();
}
/** The `<svg>` root. Mindmap has no title or description (v12's grammar has none). */
function openRoot({ w, layout, ctx }) {
	const { theme, config } = ctx;
	const font = theme.font();
	const fontSize = theme.length("fontSize");
	openSvgRoot(w, ctx, {
		name: "mindmap",
		viewBox: {
			width: layout.width,
			height: layout.height
		},
		maxWidth: config.mindmap?.useMaxWidth !== false,
		attrs: {
			"font-family": font,
			"font-size": fontSize
		}
	});
}
/** A cloud or bang the layout grew, as drawn and as placed, by layout id; others are absent. */
function grownOutlines(layout) {
	const out = /* @__PURE__ */ new Map();
	for (const v of layout.mindmap.nodes) {
		const box = layout.nodes.get(v.id);
		const view = box && v.outline ? grown(v, box) : void 0;
		if (box && view && view !== v) out.set(v.id, {
			view,
			box
		});
	}
	return out;
}
function drawEdges({ w, model, layout, paint }) {
	const { edges } = layout.mindmap;
	if (edges.length === 0) return;
	const clouds = grownOutlines(layout);
	w.open("g", { class: "mindmap-edges" });
	for (const e of edges) {
		const placed = layout.edges.get(e.id);
		if (!placed || placed.points.length < 2) continue;
		const route = clouds.size === 0 ? placed : endsOnOutlines(placed, clouds.get(e.source), clouds.get(e.target));
		const child = model.nodes[e.child];
		const section = child.section ?? 0;
		const depth = model.nodes[child.parent].level + 1;
		const { stroke, width } = paint.edge(section, depth);
		drawEdge(w, route, {
			class: `edge section-edge-${section} edge-depth-${depth}`,
			"data-id": e.id,
			stroke,
			"stroke-width": width
		});
	}
	w.close();
}
/**
* The view as drawn in its layout box: a node the layout grew (TALA, D785) is drawn at the box's
* size, its frame, a cloud's or a bang's arcs and the frame's offset scaled to it. The label and
* the icon keep their size, at the same distance from the frame's centre.
*/
function grown(v, box) {
	const size = grownBox({
		width: v.width,
		height: v.height
	}, box);
	if (size.width === v.width && size.height === v.height) return v;
	const [sx, sy] = [size.width / v.width, size.height / v.height];
	const [ax, ay] = v.outline?.arcs.some((a) => a.rotation !== 0) ?? false ? [Math.min(sx, sy), Math.min(sx, sy)] : [sx, sy];
	return {
		...v,
		width: size.width,
		height: size.height,
		frame: {
			dx: v.frame.dx * sx,
			dy: v.frame.dy * sy,
			width: v.frame.width * sx,
			height: v.frame.height * sy
		},
		...v.outline && { outline: {
			start: {
				x: v.outline.start.x * ax,
				y: v.outline.start.y * ay
			},
			arcs: v.outline.arcs.map((a) => ({
				...a,
				rx: a.rx * ax,
				ry: a.ry * ay,
				x: a.x * ax,
				y: a.y * ay
			}))
		} }
	};
}
function drawNodes(scene) {
	const { w, layout } = scene;
	const asWritten = [];
	w.open("g", { class: "mindmap-nodes" });
	for (const v of layout.mindmap.nodes) {
		const at = layout.nodes.get(v.id);
		if (!at) continue;
		const view = grown(v, at);
		const shown = drawNode(scene, view, at.x + view.frame.dx, at.y + view.frame.dy);
		if (shown !== void 0) asWritten.push(shown);
	}
	w.close();
	if (asWritten.length > 0) iconsNotRendered(scene.ctx, asWritten);
}
/**
* One node, its frame centred at (`x`, `y`); its icon reference when that is shown as written
* and no extension warned about it.
*/
function drawNode(scene, v, x, y) {
	const { w, model, paint, ctx } = scene;
	const node = model.nodes[v.index];
	const n = node.section ?? -1;
	const p = paint.node(node.section);
	w.open("g", {
		class: `mindmap-node ${node.section === void 0 ? "section-root " : ""}section-${n}${cls(node.classes)}`,
		"data-id": v.id,
		"data-ast": node.ast
	});
	nodeOutline(w, v, x, y, {
		class: `node-bkg node-${v.shape}`,
		fill: p.fill,
		stroke: p.stroke,
		"stroke-width": p.strokeWidth,
		filter: p.filter
	}, paint);
	if (v.shape === "default" && p.rule) {
		const bottom = y + v.frame.height / 2;
		w.outline("divider", "line", {
			class: `node-line-${n}`,
			x1: x - v.frame.width / 2,
			y1: bottom,
			x2: x + v.frame.width / 2,
			y2: bottom,
			stroke: p.rule,
			"stroke-width": p.ruleWidth
		});
	}
	let asWritten;
	if (v.icon && node.icon) {
		const at = {
			x: x + v.icon.at.x,
			y: y + v.icon.at.y
		};
		if (drawIcon(w, ctx, node.icon.text, v.icon, at, p.text)) asWritten = node.icon.text;
	}
	w.label(v.label, x + v.labelAt.x, y + v.labelAt.y, {
		class: "mindmap-node-label",
		fill: p.text,
		"font-weight": p.fontWeight
	});
	w.close();
	return asWritten;
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("mindmapRoundedNodes mmr flag - mindmapOutlinedNodes mmo flag - mindmapBorderEdges mme flag - mindmapTintedNodes mmt flag - mindmapRootStrokeWidth mmw length - mindmapRootFontWeight mmg weight - mindmapSectionFill1 mmf1 color - mindmapSectionFill2 mmf2 color - mindmapSectionFill3 mmf3 color - mindmapSectionFill4 mmf4 color - mindmapSectionFill5 mmf5 color - mindmapSectionFill6 mmf6 color - mindmapSectionFill7 mmf7 color - mindmapSectionFill8 mmf8 color - mindmapSectionFill9 mmf9 color - mindmapSectionFill10 mmf10 color - mindmapSectionFill11 mmf11 color - mindmapSectionBorder1 mmb1 color - mindmapSectionBorder2 mmb2 color - mindmapSectionBorder3 mmb3 color - mindmapSectionBorder4 mmb4 color - mindmapSectionBorder5 mmb5 color - mindmapSectionBorder6 mmb6 color - mindmapSectionBorder7 mmb7 color - mindmapSectionBorder8 mmb8 color - mindmapSectionBorder9 mmb9 color - mindmapSectionBorder10 mmb10 color - mindmapSectionBorder11 mmb11 color -");
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/theme/table.js
/** The palette slots sections take (v12 `MAX_SECTIONS`: slot 0 is the root's). */
const SECTION_SLOTS = Array.from({ length: 11 }, (_, i) => i + 1);
/** A rule for each section slot's fill and for its outline. */
const perSlot = (fill, border) => Object.fromEntries(SECTION_SLOTS.flatMap((k) => [[`mindmapSectionFill${k}`, fill(k)], [`mindmapSectionBorder${k}`, border(k)]]));
/** What an outlined node of section slot `k` takes in every family before D909: `cScale<k>`. */
const scale = (k) => `cScale${k}`;
/**
* D909 "tint and outline" for section slot `k`: the slot's pale fill and its outline. An
* author's `cScale<k>`, which paints the node in the redux themes, still paints both.
*/
const TINTS = perSlot((k) => `ifSet(cScale${k}, ${slotTint(k)})`, (k) => `ifSet(cScale${k}, ${slotOutline(k)})`);
/** No tint, and a root labelled like any other node. */
const PLAIN = {
	mindmapTintedNodes: false,
	mindmapRootFontWeight: 400
};
/**
* The mindmap's theme table (`DiagramPlugin.theme`, D331, spec #414 T1b): its paint flags by
* family (D288, D909). Its root reads the shared `git` and `gitBranchLabel` palettes (slot 0) and
* its levels `cScale`, `cScaleInv` and `cScaleLabel`, all core's.
*/
const theme = {
	vars: THEME_VARIABLE_TABLE,
	rules: { light: perSlot(scale, scale) },
	families: {
		classic: { tokens: {
			mindmapRoundedNodes: false,
			mindmapOutlinedNodes: false,
			mindmapBorderEdges: false,
			...PLAIN,
			mindmapRootStrokeWidth: 1
		} },
		redux: { tokens: {
			mindmapRoundedNodes: true,
			mindmapOutlinedNodes: true,
			mindmapBorderEdges: true,
			...PLAIN,
			mindmapRootStrokeWidth: 2
		} },
		indigo: {
			fallback: "redux",
			tokens: {
				mindmapTintedNodes: true,
				mindmapRootStrokeWidth: 3,
				mindmapRootFontWeight: 600
			},
			rules: TINTS
		},
		neo: {
			tokens: {
				mindmapRoundedNodes: false,
				mindmapOutlinedNodes: true,
				mindmapBorderEdges: false,
				...PLAIN,
				mindmapRootStrokeWidth: 2
			},
			dark: { tokens: { mindmapBorderEdges: true } }
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/plugin.js
/**
* The mindmap plugin (DESIGN §12.1, spec #294): `layoutKind: 'graph'`, laid out by the engine
* `layout` names, core's `tree` unless a config layer sets another (D284); v12's `cose-bilkent`
* maps to it silently (D282, amended by D888 so `tidy-tree` resolves to
* `@mermaid-js/layout-tidy-tree`). `parse` takes the whole source and the integrator's node and
* depth limits (R-SEC-5); `layout` measures and calls `ctx.layout()` only, so no engine is
* bundled here; `render` writes the whole `<svg>` document. Text output is a separate lazy entry (D931). The registry loads
* it from the package's `mermaid` manifest (#390); `configDefaults` are the `mindmap` section's
* v12 defaults.
*/
const mindmap = {
	id: "mindmap",
	formats: ["svg", "ascii"],
	layoutKind: "graph",
	[cellLayout]: () => import("./ascii-e458f69b.js").then((entry) => entry.layoutCells),
	layoutEngine: {
		default: "tree",
		aliases: { "cose-bilkent": "tree" }
	},
	configDefaults: mindmapConfigDefaults,
	detector: (text) => detectMindmap(text),
	parse: (text, ctx) => {
		const caps = ctx.limits ?? resolveLimits(ctx.config);
		return parseMindmap(text, {
			preprocessed: ctx.preprocessed,
			colorBy: ctx.config.mindmap?.colorBy === "depth" ? "depth" : "branch",
			maxNodes: caps.maxNodes,
			maxDepth: caps.maxDepth
		});
	},
	labels: (model) => model.nodes.map((n) => n.label),
	icons: mindmapIcons,
	layout: (model, ctx) => layoutForUnits(model, ctx, layoutMindmap),
	render: (model, layout, ctx, w) => renderMindmap(model, layout, ctx, w),
	theme
};
export { mindmap };
