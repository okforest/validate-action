import { d as resolveLimits, n as LIMIT_CODES } from "./limits-ae4e8715.js";
import { n as renderFlowchart, r as flowchartConfigDefaults, t as layoutFlowchart } from "./render-58f3ee79.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as eofNote, r as STOP } from "./support-37177b07.js";
import { d as isYamlMap } from "./frontmatter-cbd7b7ed.js";
import { a as shapeDataLabel, c as FlowLexer, d as flowKeywords, f as isNl, i as flowLabelType, l as FLOW_STATE, n as FlowBuilderBase, o as unquoteLabel, r as countChar, s as flowBuilderLimits, t as FlowParser, u as flowChars } from "./flow-parser-c0c68e02.js";
import { r as flowTables } from "./flow-tables-f11307db.js";
import { n as openerBrace, t as closingLine } from "./embed-block-be63e7d7.js";
import { r as hasClass } from "./chars-7c544850.js";
import { i as isSpace, t as isBlank } from "./word-space-9a1d88ed.js";
import { c as scanWhile } from "./diagnostics-03673152.js";
import { s as sourceView } from "./source-view-4c83cce3.js";
import { n as readPin } from "./pin-f6f7004f.js";
import { i as isValidShape } from "./node-paint-f9645e67.js";
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/parser/detect.js
/**
* Flowchart detection, as v12's `flowDetector-v2`, `flowchart-elk` and `swimlane` detectors saw
* the text: after the front matter, with directives and `%%` comments removed. `swimlane` (and
* its alias `swimlane-beta`, D946) is flowchart's syntax with the swimlane engine as its default
* layout (D534).
*/
const SWIMLANE = /^swimlane(?:-beta\b|(?![\w-]))/;
function detectFlowchart(src, pre = preprocess(src)) {
	const start = diagramStart(src, pre);
	if (src.startsWith("flowchart-elk", start)) return "flowchart-elk";
	if (SWIMLANE.test(src.slice(start))) return "swimlane";
	if (src.startsWith("graph", start) || src.startsWith("flowchart", start)) return "flowchart-v2";
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/parser/tokens.js
/**
* Flowchart token kinds. They mirror the terminals of v12's `flow.jison`, so the lexer can
* be checked token by token against it. Kinds are plain numbers (TS enums are banned).
*/
const F = 16;
const T = Object.fromEntries("AccTitle AccTitleValue AccDescr AccDescrValue AccDescrMultilineValue ShapeData CallbackName CallbackArgs MdStr Str Style Default LinkStyle Interpolate ClassDef Class Href Click Graph Subgraph End LinkTarget NoDir Dir DirectionTB DirectionBT DirectionRL DirectionLR DirectionTD LinkId Num Brkt StyleSeparator Colon Amp Semi Comma Mult Link StartLink EdgeText EllipseEnd Text EllipseStart StadiumEnd StadiumStart SubroutineEnd SubroutineStart VertexWithPropsStart TagEnd CylinderEnd CylinderStart DoubleCircleEnd DoubleCircleStart TrapEnd InvTrapEnd TrapStart InvTrapStart TagStart Up Sep Down NodeString Minus UnicodeText Pipe PE PS SQE SQS DiamondStop DiamondStart Space Eof ShapeDataEnd ClickKeyword Embed EmbedOpen EmbedBody EmbedEnd".split(" ").map((n, i) => [n, F + i]));
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/parser/lexer.js
/**
* Flowchart lexer: the start conditions of v12's `flow.jison` (DESIGN §4.3). The rules flowchart
* shares with the grammars cut from it are the flow family's (`@mermaid-js/shared/parser/flow`);
* here are flowchart's own: its keywords, its links (normal, thick, dotted and invisible, with
* `x`, `o` and `<` heads) and their edge text, its blanks, and `}\s*\n`, which v12 rewrote.
*
* It is checked token by token against the jison lexer. Changes from the reference implementation
* are listed in the family's lexer.
*
* Every scan is linear in the text it consumes (R-PARSE-7).
*/
/**
* Flowchart's v12 source view (D114): the shared rewrites plus flowParser's `}\s*\n` → `}\n`.
*/
function flowSourceView(src, from, directives) {
	return sourceView(src, from, directives, { braceNewline: true });
}
const RE_LINK = /\s*[xo<]?--+[-xo>]\s*/y;
const RE_THICK_LINK = /\s*[xo<]?==+[=xo>]\s*/y;
const RE_THICK_START = /\s*[xo<]?==\s*/y;
const RE_DOTTED_LINK = /\s*[xo<]?-?\.+-[xo>]?\s*/y;
const RE_DOTTED_START = /\s*[xo<]?-\.\s*/y;
const RE_INVIS_LINK = /\s*~~~+\s*/y;
const LOWER_M = 109;
const KEYWORDS = /* @__PURE__ */ flowKeywords([
	["style", T.Style],
	[
		"swimlane-beta",
		T.Graph,
		"graph"
	],
	["subgraph", T.Subgraph],
	["default", T.Default],
	["linkStyle", T.LinkStyle],
	["interpolate", T.Interpolate],
	[
		"flowchart-elk",
		T.Graph,
		"graph"
	],
	[
		"flowchart",
		T.Graph,
		"graph"
	],
	[
		"graph",
		T.Graph,
		"graph"
	],
	[
		"end",
		T.End,
		"spaces"
	]
]);
/**
* How v12's lexer read a flowchart: trimmed, about four characters a token, comments removed
* before lexing. `end` takes the blanks and line breaks after it.
*/
const DIALECT$1 = {
	kinds: T,
	chars: /* @__PURE__ */ flowChars(false, true, KEYWORDS),
	keywords: KEYWORDS,
	charsPerToken: 4,
	trim: true
};
/**
* Lex the flowchart body `src[from…]`. `view` comes from {@link sourceView}. With
* `graphKeyword` false, a `graph` keyword no longer opens the direction state (used when
* lexing restarts mid-document after an error). With a `probe`, the start condition at the
* probe's offset is recorded as its mode.
*/
function lex(src, from, view, graphKeyword = true, probe) {
	return new FlowchartLexer(src, from, view, graphKeyword).run(probe);
}
/** One lex: flowchart's own rules. */
var FlowchartLexer = class extends FlowLexer {
	from;
	/** The `{` ending an embedded block's opening line (ADR-15) while the opener is lexed. */
	embedBrace = -1;
	constructor(src, from, view, graphKeyword) {
		super(src, from, view, graphKeyword, DIALECT$1);
		this.from = this.p;
	}
	/** The family's rules, after the embedded block's: its `{` and body, and its `mermaid`. */
	initial(c) {
		if (this.embedBrace >= 0 && this.p >= this.embedBrace) {
			if (this.p === this.embedBrace) return this.embedBody();
			this.embedBrace = -1;
		}
		if (this.firstGraph && /^swimlane(?=[\s;<>^]|$)/.test(this.text.slice(this.p, this.p + 9))) return this.graph(8);
		if (c === LOWER_M && this.embedOpener()) return true;
		return super.initial(c);
	}
	/**
	* `mermaid` opening a block: first on its line (or after `;`), then a blank, and the line
	* ends in `{`. Anything else (`mermaid`, `mermaid["T"]`, `mermaid --> B`) is a node id.
	*/
	embedOpener() {
		const p = this.p;
		const { text } = this;
		let b = p - 1;
		while (b >= this.from && isBlank(text.charCodeAt(b))) b--;
		if (b >= this.from && !isNl(text.charCodeAt(b)) && text.charCodeAt(b) !== 59) return false;
		let e = p;
		while (e < this.n && !isNl(text.charCodeAt(e))) e++;
		const brace = openerBrace(text, p, e);
		if (brace < 0) return false;
		this.embedBrace = brace;
		return this.token(T.Embed, 7);
	}
	/**
	* The opener's `{`, then the body as one token, then the `}` that closes it. The close is
	* found by line: a line ending in `{` opens a level, a line starting with `}` closes one;
	* braces in `"…"` strings never count, and `%%` comment lines are not in the text at all.
	*/
	embedBody() {
		const { text } = this;
		const p = this.p;
		this.embedBrace = -1;
		this.emit(T.EmbedOpen, p, p + 1);
		let s = p + 1;
		while (s < this.len && !isNl(text.charCodeAt(s))) s++;
		if (text.charCodeAt(s) === 13 && text.charCodeAt(s + 1) === 10) s++;
		s = Math.min(s + 1, this.len);
		const line = closingLine(text, s, this.len);
		this.emit(T.EmbedBody, s, line < 0 ? this.len : line);
		if (line < 0) return true;
		const a = scanWhile(text, line, isBlank);
		this.emit(T.EmbedEnd, a, a + 1);
		return true;
	}
	/** The character a link pattern at q turns on: after blanks and one optional `x`, `o` or `<`. */
	linkChar(q) {
		const j = this.skipWs(q);
		const d = this.text.charCodeAt(j);
		return d === 120 || d === 111 || d === 60 ? this.text.charCodeAt(j + 1) : d;
	}
	invisAhead(q) {
		return this.text.charCodeAt(this.skipWs(q)) === 126;
	}
	invisLink() {
		if (!this.invisAhead(this.p)) return false;
		const e = this.reAt(RE_INVIS_LINK, this.p);
		if (e < 0) return false;
		this.emit(T.Link, this.p, e);
		return true;
	}
	dashLink(p, k) {
		const { text, n } = this;
		let dashes = k + 1;
		while (dashes < n && text.charCodeAt(dashes) === 45) dashes++;
		const len = dashes - k;
		if (len >= 2) {
			const tail = text.charCodeAt(dashes);
			if (tail === 62 || tail === 120 || tail === 111) return this.linkToken(p, this.skipWs(dashes + 1));
			if (len >= 3) return this.linkToken(p, this.skipWs(dashes));
			return this.startLink(FLOW_STATE.edgeText, p, this.skipWs(dashes));
		}
		let e;
		if ((e = this.reAt(RE_DOTTED_LINK, p)) >= 0) return this.linkToken(p, e);
		if ((e = this.reAt(RE_DOTTED_START, p)) >= 0) return this.startLink(FLOW_STATE.dottedEdgeText, p, e);
		return false;
	}
	link(c) {
		const p = this.p;
		const { text } = this;
		let k = this.skipWs(p);
		const first = text.charCodeAt(k);
		if (first === 120 || first === 111 || first === 60) k++;
		const d = text.charCodeAt(k);
		if (d === 45) return this.dashLink(p, k);
		let e;
		if (d === 61) {
			if ((e = this.reAt(RE_THICK_LINK, p)) >= 0) return this.linkToken(p, e);
			if ((e = this.reAt(RE_THICK_START, p)) >= 0) return this.startLink(FLOW_STATE.thickEdgeText, p, e);
		} else if (d === 46 && (e = this.reAt(RE_DOTTED_LINK, p)) >= 0) return this.linkToken(p, e);
		return first === 126 && c !== 45 && c !== 61 && c !== 46 && this.invisLink();
	}
	linkToken(s, e) {
		this.emit(T.Link, s, e);
		return true;
	}
	startLink(state, s, e) {
		this.pushState(state);
		this.emit(T.StartLink, s, e);
		return true;
	}
	/** Blanks: a link that opens with them, line breaks, or a space token. */
	blankRule(c) {
		if (!isSpace(c)) return false;
		if (this.text.charCodeAt(this.p - 1) === 125 && this.p > this.from) {
			let nl = -1;
			for (let j = this.p; j < this.n && isSpace(this.text.charCodeAt(j)); j++) if (isNl(this.text.charCodeAt(j))) nl = j;
			if (nl > this.p) {
				if (this.text.charCodeAt(nl) === 10 && this.text.charCodeAt(nl - 1) === 13) nl--;
				this.p = nl;
				this.wsFrom = this.wsTo = -1;
				c = this.text.charCodeAt(nl);
			}
		}
		if (this.link(c)) return true;
		let e;
		if ((e = this.newlineEnd(this.p)) >= 0) {
			this.emit(Kind.Newline, this.p, e);
			return true;
		}
		e = this.p + 1;
		while (e < this.n) {
			const ch = this.text.charCodeAt(e);
			if (!isSpace(ch) || isNl(ch)) break;
			e++;
		}
		this.emit(T.Space, this.p, e);
		return true;
	}
	/** An invisible link (`~~~`) inside a label or after the header keyword. */
	labelToken(c) {
		return (c === 126 || isSpace(c)) && this.invisLink() ? true : void 0;
	}
	ellipseRun(q) {
		const { text, n, chars } = this;
		while (q < n) {
			const ch = text.charCodeAt(q);
			if (hasClass(chars, ch, 4) || ch === 34 && this.isQuote(q)) break;
			if ((ch === 45 || ch === 47) && text.charCodeAt(q + 1) === 41) break;
			if ((ch === 126 || isSpace(ch)) && this.invisAhead(q) && this.reAt(RE_INVIS_LINK, q) >= 0) break;
			if (isSpace(ch)) q = this.blankRunEnd(q);
			q++;
		}
		return q;
	}
	/** The three edge text states, each closed by a link of its own stroke. */
	edgeText(c) {
		switch (this.state) {
			case FLOW_STATE.thickEdgeText: return this.edgeTextOf(c, RE_THICK_LINK, 61, -1);
			case FLOW_STATE.dottedEdgeText: return this.edgeTextOf(c, RE_DOTTED_LINK, 46, 45);
			default: return this.edgeTextOf(c, RE_LINK, 45, -1);
		}
	}
	/** Edge text of a link opened with `a` (`-`, `=` or `.`); `b` also closes a dotted one. */
	edgeTextOf(c, linkRe, a, b) {
		const p = this.p;
		if (c === 34 && this.isQuote(p)) {
			this.quote();
			return true;
		}
		const d = this.linkChar(p);
		if (d === a || d === b) {
			const e = this.reAt(linkRe, p);
			if (e >= 0) {
				this.popState();
				return this.linkToken(p, e);
			}
		}
		if (c === a && (a !== 45 || this.text.charCodeAt(p + 1) === 45)) return false;
		let q = p + 1;
		while (q < this.n) {
			const ch = this.text.charCodeAt(q);
			if (ch === 34 && this.isQuote(q)) break;
			if (ch === a) {
				if (a !== 45 || this.text.charCodeAt(q + 1) === 45) break;
			} else if (ch === 120 || ch === 111 || ch === 60 || ch === b || isSpace(ch)) {
				const dd = this.linkChar(q);
				if ((dd === a || dd === b) && this.reAt(linkRe, q) >= 0) break;
				if (isSpace(ch)) q = this.blankRunEnd(q);
			}
			q++;
		}
		this.emit(T.EdgeText, p, q);
		return true;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/parser/model.js
const ARROW_TYPE = {
	"<": "arrow_point",
	x: "arrow_cross",
	o: "arrow_circle"
};
const ARROW_TWIN = /* @__PURE__ */ new Map([
	["x", "x"],
	[">", "<"],
	["o", "o"]
]);
function destructStartLink(raw) {
	let str = raw.trim();
	let type = "arrow_open";
	const first = str[0];
	if (first === "<" || first === "x" || first === "o") {
		type = ARROW_TYPE[first];
		str = str.slice(1);
	}
	let stroke = "normal";
	if (str.includes("=")) stroke = "thick";
	if (str.includes(".")) stroke = "dotted";
	return {
		type,
		stroke
	};
}
function destructEndLink(raw) {
	const str = raw.trim();
	let line = str.slice(0, -1);
	let type = "arrow_open";
	const last = str.slice(-1);
	const twin = ARROW_TWIN.get(last);
	if (twin) {
		type = ARROW_TYPE[twin];
		if (str.startsWith(twin)) {
			type = "double_" + type;
			line = line.slice(1);
		}
	}
	let stroke = "normal";
	let length = line.length - 1;
	if (line.startsWith("=")) stroke = "thick";
	if (line.startsWith("~")) stroke = "invisible";
	const dots = countChar(".", line);
	if (dots) {
		stroke = "dotted";
		length = dots;
	}
	return {
		type,
		stroke,
		length
	};
}
/** v12 `FlowDB.destructLink`. */
function destructLink(end, start) {
	const info = destructEndLink(end);
	if (!start) return info;
	const startInfo = destructStartLink(start);
	if (startInfo.stroke !== info.stroke) return {
		type: "INVALID",
		stroke: "INVALID"
	};
	if (startInfo.type === "arrow_open") startInfo.type = info.type;
	else {
		if (startInfo.type !== info.type) return {
			type: "INVALID",
			stroke: "INVALID"
		};
		startInfo.type = "double_" + startInfo.type;
	}
	if (startInfo.type === "double_arrow") startInfo.type = "double_arrow_point";
	startInfo.length = info.length;
	return startInfo;
}
const INTERNAL_METADATA_KEYS = [
	"laneRole",
	"laneIndex",
	"drawnExtent"
];
/** Collects one parse's model, in v12 FlowDB order. Create one per parse. */
var FlowBuilder = class extends FlowBuilderBase {
	subgraphs = [];
	/** Embedded diagram blocks (ADR-15) for `ParseResult.embeds`; each is a vertex too. */
	embeds = [];
	/** Each block id's range, the first per id: a block id names the block only (ADR-15). */
	blockAt = /* @__PURE__ */ new Map();
	/** Where a statement other than a block gave a node a shape or label, the first per id. */
	shapedAt = /* @__PURE__ */ new Map();
	/** Ids given `@{ view: collapsed }`: a block among them is folded (#670). */
	foldIds = /* @__PURE__ */ new Set();
	subgraphById = /* @__PURE__ */ new Map();
	/** Each subgraph member (node or subgraph id) and the subgraph that keeps it. */
	members = /* @__PURE__ */ new Map();
	subCount = 0;
	/** `style X` on an id nothing defined yet; warned at the end unless X is a subgraph. */
	unknownStyles = [];
	edgeOf(edge) {
		return edge;
	}
	container(id) {
		return this.subgraphById.get(id);
	}
	noEdgeAt(pos) {
		const n = this.edges.length;
		if (n === 0) return `linkStyle ${pos} refers to a link, but there are no links above it.`;
		return `linkStyle ${pos} refers to a link that does not exist: there ${n === 1 ? "is 1 link above it, number 0" : `are ${n} links above it, numbered from 0 to ${n - 1}`}.`;
	}
	/** v12 `addVertex`: create the vertex `id` if it is new, then apply `parts` to it. */
	addVertex(id, ast, at, parts = {}) {
		if (!id || id.trim().length === 0) return;
		const { data } = parts;
		let doc;
		if (data !== void 0 && isYamlMap(data)) {
			doc = { ...data };
			for (const key of INTERNAL_METADATA_KEYS) delete doc[key];
		}
		const subgraph = this.subgraphById.get(id);
		if (subgraph && doc) {
			if (Object.keys(doc).length > 0) subgraph.metadata = {
				...subgraph.metadata,
				...doc
			};
			return;
		}
		const edge = this.edgeNamed(id);
		if (edge) {
			this.edgeTarget(edge, doc, at);
			return;
		}
		if (doc?.view === "collapsed") this.foldIds.add(id);
		const vertex = this.vertexOf(id, ast, at, parts);
		if (vertex === void 0) return;
		this.applyParts(vertex, at, parts);
		if (doc === void 0) return;
		vertex.metadata = {
			...vertex.metadata,
			...doc
		};
		this.vertexShape(vertex, doc, at);
		applyVertexDoc(vertex, doc);
		this.vertexPin(vertex, doc, at);
	}
	/** The metadata `x` and `y` of a vertex; a value that is no pin is reported and ignored. */
	vertexPin(vertex, doc, at) {
		const { values, problem } = readPin(doc);
		if (values) vertex.pin = values;
		else if (problem) this.options.warn("PIN_INVALID", `Node "${vertex.id}": ${problem}; this block does not pin it.`, at);
	}
	/** The vertex `id`, created when new; undefined when the node limit stops it. */
	vertexOf(id, ast, at, parts) {
		const existing = this.vertices.get(id);
		if (existing !== void 0) return existing;
		const { label, type, styles } = parts;
		if (label === void 0 && type === void 0 && styles !== void 0) this.unknownStyles.push({
			id,
			at
		});
		if (this.atNodeLimit(at)) return void 0;
		const vertex = {
			id,
			ast,
			text: id,
			labelType: "text",
			styles: [],
			classes: [],
			props: Object.create(null)
		};
		this.vertices.set(id, vertex);
		return vertex;
	}
	/** The label, type, styles and props of an `addVertex` call. */
	applyParts(vertex, at, parts) {
		const { label, type, styles, props } = parts;
		if (label !== void 0 || type !== void 0) this.noteShaped(vertex.id, type, at);
		if (label !== void 0) {
			vertex.labelType = label.type;
			vertex.text = unquoteLabel(label.text.trim());
		}
		if (type !== void 0) vertex.type = type;
		if (styles) vertex.styles.push(...styles);
		if (props) for (const [k, v] of Object.entries(props)) vertex.props[k] = v;
	}
	/** Remember where a vertex was first given a label or a type (an `embed` does not count). */
	noteShaped(id, type, at) {
		if (type !== "embed" && !this.shapedAt.has(id)) this.shapedAt.set(id, at);
	}
	/** `addVertex` on an edge id: its metadata and `step`. */
	edgeTarget(edge, doc, at) {
		if (doc) this.edgeData(edge, doc, at);
		if (doc?.step !== void 0) {
			const step = doc.step;
			if (typeof step === "number" && Number.isSafeInteger(step) && step > 0) edge.step = step;
		}
	}
	/** The metadata `shape` of a vertex; an unusable one is reported and the type kept. */
	vertexShape(vertex, doc, at) {
		if (!doc.shape) return;
		const shape = doc.shape;
		if (typeof shape !== "string") this.options.error("UNKNOWN_SHAPE", `No such shape: ${String(shape)}.`, at);
		else if (shape !== shape.toLowerCase() || shape.includes("_")) this.options.error("UNKNOWN_SHAPE", `No such shape: ${shape}. Shape names should be lowercase.`, at);
		else if (!isValidShape(shape)) this.options.error("UNKNOWN_SHAPE", `No such shape: ${shape}.`, at);
		else vertex.type = shape;
	}
	/** v12 `addSubGraph`; returns the subgraph id. */
	addSubGraph(idText, list, titleText, astFor) {
		let id = idText?.text.trim();
		if (idText !== void 0 && idText === titleText && /\s/.test(titleText.text)) id = void 0;
		const { nodeList, dir } = this.listed(list);
		const seen = new Set(nodeList);
		id ??= "subGraph" + this.subCount;
		this.subCount++;
		const members = this.members;
		const subgraph = {
			id,
			ast: astFor(id),
			title: (titleText?.text ?? "").trim(),
			labelType: flowLabelType(titleText?.type),
			nodes: nodeList.filter((nodeId) => !members.has(nodeId) && nodeId !== id),
			classes: []
		};
		if (dir !== void 0) subgraph.dir = dir;
		for (const nodeId of subgraph.nodes) members.set(nodeId, id);
		const existing = this.subgraphById.get(id);
		const inside = (k) => {
			for (const walked = /* @__PURE__ */ new Set(); k !== void 0 && !walked.has(k); k = members.get(k)) {
				if (k === id || seen.has(k)) return true;
				walked.add(k);
			}
			return false;
		};
		if (nodeList.some((n) => n !== id && !inside(members.get(n)))) ((existing ?? subgraph).listed ??= []).push(...nodeList);
		if (existing) existing.nodes.push(...subgraph.nodes);
		else this.subgraphs.push(subgraph);
		this.subgraphById.set(id, existing ?? subgraph);
		return id;
	}
	/** The subgraph with this id (a map lookup: a scan made many subgraphs quadratic). */
	subgraph(id) {
		return this.subgraphById.get(id);
	}
	/** Reports what needs the whole document: STYLE_UNKNOWN_NODE for ids that are not subgraphs. */
	/** Embedded block `block`, its id at `at`; a second block with its id is an error. */
	addEmbed(block, at) {
		if (this.blockAt.has(block.id)) {
			this.options.error("EMBED_DUPLICATE_ID", `Duplicate block id \`${block.id}\`: another \`mermaid ${block.id}\` block has it. Give each block its own id.`, at);
			return;
		}
		this.blockAt.set(block.id, at);
		this.embeds.push(block);
	}
	finish() {
		this.embeds.forEach((b, i) => {
			if (!this.foldIds.has(b.id)) return;
			this.embeds[i] = {
				...b,
				folded: true
			};
			const v = this.vertices.get(b.id);
			if (v) v.folded = true;
		});
		for (const [id, at] of this.blockAt) {
			if (this.subgraphById.has(id)) this.options.error("EMBED_DUPLICATE_ID", `Duplicate id \`${id}\`: a subgraph has the id of the \`mermaid ${id}\` block. Give the block its own id.`, at);
			const shaped = this.shapedAt.get(id);
			if (shaped) this.options.error("EMBED_DUPLICATE_ID", `Duplicate id \`${id}\`: it names the \`mermaid ${id}\` block, so it cannot also be a node with its own shape or label. Rename the node, or drop its shape and label to connect to the block.`, shaped);
		}
		for (const { id, at } of this.unknownStyles) {
			if (this.subgraphById.has(id)) continue;
			this.options.warn("STYLE_UNKNOWN_NODE", `Style applied to unknown node "${id}". This may indicate a typo. The node will be created automatically.`, at);
		}
	}
	model(warnings) {
		const model = {
			direction: this.direction,
			vertices: [...this.vertices.values()],
			edges: this.edges,
			classes: [...this.classes.values()],
			subgraphs: this.subgraphs,
			tooltips: [...this.tooltips],
			links: this.links,
			callbacks: this.callbacks,
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			warnings
		};
		if (this.defaultInterpolate !== void 0) model.defaultInterpolate = this.defaultInterpolate;
		if (this.defaultStyle !== void 0) model.defaultStyle = this.defaultStyle;
		return model;
	}
};
/** The metadata keys of a vertex other than `shape`: label, icon, form, pos, image, size. */
function applyVertexDoc(vertex, doc) {
	applyDocLabel(vertex, doc);
	if (doc.form) vertex.form = String(doc.form);
	if (doc.pos) vertex.pos = String(doc.pos);
	if (doc.constraint) vertex.constraint = String(doc.constraint);
	applyAssetSize(vertex, doc);
}
function applyAssetSize(vertex, doc) {
	const w = Number(doc.w);
	const h = Number(doc.h);
	if (doc.w && Number.isFinite(w)) vertex.assetWidth = w;
	if (doc.h && Number.isFinite(h)) vertex.assetHeight = h;
}
/**
* The metadata `label`, `icon` and `img`; an icon or image with no label drops the id text. A
* label is text unless it is a markdown string or has a `labelType` (#1368, #1432).
*/
function applyDocLabel(vertex, doc) {
	const docLabel = typeof doc.label === "string" ? doc.label : void 0;
	if (doc.label) {
		const label = shapeDataLabel(String(doc.label), doc.labelType);
		vertex.text = label.text;
		vertex.labelType = label.labelType;
	}
	for (const key of ["icon", "img"]) {
		if (!doc[key]) continue;
		vertex[key] = String(doc[key]);
		if (!docLabel?.trim() && vertex.text === vertex.id) vertex.text = "";
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/parser/parser.js
/**
* Flowchart parser: recursive descent over the {@link lex} tokens, producing a
* {@link FlowModel}, the typed AST, symbols, statement spans and diagnostics (DESIGN §4.3).
*
* The grammar is v12's `flow.jison` (LALR); the descent follows the reference implementation's port
* of it (`src/diagrams/flowchart/parser.ts` @ 3a2f075), so it accepts and rejects what jison does.
* Unlike jison it does not stop at the first error: it reports it, skips to the next statement
* boundary and carries on (R-PARSE-4). An unclosed label or string, which swallows the rest of the
* text, is reported at its opener and lexing restarts on the following line.
*
* The rules flowchart shares with the grammars cut from it (tokens, errors and recovery,
* vertices, links, chains, the one-line statements, the header) are the flow family's
* (`@mermaid-js/shared/parser/flow`); here are flowchart's own: its tables, `subgraph … end`,
* how it reads `@{ … }`, and the parse.
*/
const TABLES = /* @__PURE__ */ flowTables(T, {
	keywords: [T.Subgraph],
	separators: [],
	starts: [T.Embed],
	expected: [["`{` at the end of the line", [T.EmbedOpen]], ["`}` on its own line, closing the block", [T.EmbedEnd]]],
	names: {
		separator: "a line break or `;`",
		header: "`graph` or `flowchart`",
		statement: "a statement such as `style`, `classDef`, `class`, `click` or `subgraph`",
		data: "shape data"
	},
	hints: {},
	linkHint: "links are written like `-->`, `---`, `-.->`, `==>` or `~~~`"
});
const { LINE_END } = TABLES;
const SUBGRAPH_TITLE = [T.SQS, ...LINE_END];
const SPACE = [T.Space];
const SQS_ONLY = [T.SQS];
const EMBED_END = [T.EmbedEnd];
TABLES.READ_PAST;
/** What the flow family's parser needs of flowchart. */
const DIALECT = {
	kinds: T,
	tables: TABLES,
	view: (src, pre) => flowSourceView(src, pre.bodyStart, pre.directives.map((d) => d.range)),
	lex,
	builder: (options, diagnostics) => new FlowBuilder({
		...flowBuilderLimits(options),
		error: (code, message, range) => {
			diagnostics.error(code, message, range);
		},
		warn: (code, message, range) => {
			diagnostics.warning(code, message, range);
		}
	}),
	destructLink,
	dataBlanks: true
};
/** Parse a flowchart. Never throws: problems are error diagnostics. */
function parseFlowchart(src, options = {}) {
	return new FlowchartParser(src, options).parse();
}
/** One parse: flowchart's own rules. */
var FlowchartParser = class extends FlowParser {
	constructor(src, options) {
		super(src, options, DIALECT);
	}
	parse() {
		const { st, db } = this;
		this.header("a flowchart starts with `flowchart` or `graph` and a direction");
		this.document();
		db.finish();
		const warnings = st.diagnostics.list.filter((d) => d.severity === "warning");
		const result = this.result(db.model(warnings));
		const title = this.pre.frontMatter?.title;
		if (title) result.model.title = title;
		if (detectFlowchart(this.src, this.pre) === "swimlane") result.model.swimlane = true;
		if (db.embeds.length > 0) result.embeds = db.embeds;
		result.edgeCount = result.model.edges.length;
		return result;
	}
	/** `end` takes the blanks and line breaks after it: its range is the word. */
	tokEnd(j) {
		if (this.kind(j) === T.End) return this.start(j) + 3;
		return super.tokEnd(j);
	}
	/** Shape data: a block that is no map, or does not parse, gives the node no data. */
	shapeData() {
		const block = this.dataBlock();
		const { whole } = block;
		const result = this.readData(block, block.opener.start + 1);
		this.reportData(result.diagnostics, block.inPlace, whole);
		if (result.diagnostics.some((d) => d.severity === "error")) return {
			value: null,
			range: whole
		};
		const value = result.value;
		return {
			value: isYamlMap(value) ? value : null,
			range: whole
		};
	}
	ownStatement(t, out) {
		return t === T.Embed ? this.embedStatement(out) : void 0;
	}
	/**
	* `mermaid id["Title"] {` body `}` (ADR-15): a vertex with the block's id, and the block in
	* the parse result. The body is one token; the host never reads it.
	*/
	embedStatement(out) {
		const { db, st } = this;
		const from = this.i;
		this.hint = "write it as `mermaid <id>[\"Title\"] {`, then the diagram, then `}` on its own line";
		this.i++;
		this.expect(T.Space);
		const [name, nameRange] = this.idString();
		this.nodeSymbol(name, nameRange);
		let title;
		this.tested(SQS_ONLY);
		if (this.kind() === T.SQS) {
			this.open("block title", "`]`");
			title = this.text();
			this.closer(T.SQE);
		}
		this.tested(SPACE);
		while (this.kind() === T.Space) this.i++;
		const opener = this.range(from, this.i);
		this.expect(T.EmbedOpen);
		const body = this.expect(T.EmbedBody);
		const bodyRange = {
			start: this.start(body),
			end: this.end(body)
		};
		this.tested(EMBED_END);
		if (this.kind() !== T.EmbedEnd) {
			st.diagnostics.error("UNCLOSED", `Unclosed block: the \`mermaid ${name}\` block has no closing \`}\`. Add \`}\` on its own line to close it.`, opener, eofNote(this.src));
			throw STOP;
		}
		this.i++;
		const label = title && {
			text: title.text,
			type: title.type
		};
		db.addVertex(name, this.nodeAst(name), nameRange, {
			type: "embed",
			label: label ?? {
				text: "",
				type: "text"
			}
		});
		const text = title ? db.vertices.get(name)?.text ?? "" : void 0;
		db.addEmbed({
			id: name,
			...text ? { title: text } : {},
			text: this.src.slice(bodyRange.start, bodyRange.end),
			offset: bodyRange.start
		}, nameRange);
		const r = this.span(from);
		st.statement("embed", r);
		const stmt = {
			id: this.nodeMention(name),
			type: "Embed",
			range: r,
			name,
			nameRange,
			bodyRange
		};
		if (title) stmt.title = title;
		out.push(stmt);
		this.separator();
		return [name];
	}
	block(t) {
		if (t !== T.Subgraph) return false;
		this.hint = "write a subgraph as `subgraph id`, or `subgraph id [title]`, on its own line";
		this.subgraphHeader();
		return true;
	}
	subgraphHeader() {
		const from = this.i;
		const opener = this.range(from);
		this.i++;
		let id;
		let title;
		let failed = false;
		try {
			this.tested(TABLES.BLOCK_HEADER);
			const t = this.kind();
			if (t === Kind.Newline || t === T.Semi || t === T.Eof) this.i++;
			else {
				this.expect(T.Space, ...LINE_END);
				id = this.textNoTags();
				title = id;
				this.tested(SUBGRAPH_TITLE);
				if (this.kind() === T.SQS) {
					this.open("subgraph title", "`]`");
					title = this.text();
					this.closer(T.SQE);
				}
				this.tested(LINE_END);
				const k = this.kind();
				if (k !== Kind.Newline && k !== T.Semi && k !== T.Eof) this.fail([...LINE_END, T.SQS]);
				this.i++;
			}
		} catch (e) {
			if (e !== STOP) throw e;
			failed = true;
		}
		const { frames, maxDepth } = this;
		const start = this.start(from);
		const frame = {
			id,
			title,
			list: this.list,
			collect: this.collect,
			start,
			opener,
			span: this.st.beginStatement("subgraph", start),
			children: [],
			outer: this.body
		};
		frames.push(frame);
		this.list = [];
		this.collect = true;
		this.body = frame.children;
		if (frames.length === maxDepth + 1) this.st.diagnostics.error(LIMIT_CODES.maxDepth, `Subgraphs are nested ${frames.length} deep here, over the limit of ${maxDepth}. The limit is set by the page or app that renders the diagram.`, opener);
		if (failed) throw STOP;
	}
	closeSubgraph(frame, end) {
		const { db, st, ids } = this;
		let opening;
		const sgId = db.addSubGraph(frame.id, this.list, frame.title, (name) => opening = ids.subgraph(name));
		if (frame.id) {
			const named = frame.id === frame.title && /\s/.test(frame.title.text) ? void 0 : frame.id;
			if (named) {
				const written = this.src.slice(named.range.start, named.range.end);
				const start = named.range.start + (written.length - written.trimStart().length);
				st.symbol(sgId, "subgraph", {
					start,
					end: start + written.trim().length
				}, "def");
			}
		}
		st.endStatement(frame.span, end);
		const sg = db.subgraph(sgId);
		const node = {
			id: opening ?? sg?.ast ?? ids.subgraph(sgId),
			type: "Subgraph",
			range: {
				start: frame.start,
				end
			},
			name: sgId,
			children: frame.children
		};
		if (frame.title) node.title = frame.title;
		frame.outer.push(node);
		this.body = frame.outer;
		this.list = frame.list;
		this.collect = frame.collect;
		if (this.collect) this.list.push(sgId);
	}
	closeOpenBlocks() {
		const { frames, st, src } = this;
		while (frames.length > 0) {
			const frame = frames[frames.length - 1];
			st.diagnostics.error("UNCLOSED_SUBGRAPH", "Unclosed subgraph: this subgraph has no `end`. Add `end` to close it.", frame.opener, eofNote(src));
			frames.pop();
			this.closeSubgraph(frame, src.length);
		}
	}
	/** `end`: closes the innermost subgraph. */
	closeEnd() {
		const frame = this.frames.pop();
		if (frame !== void 0) {
			this.i++;
			this.closeSubgraph(frame, this.tokEnd(this.i - 1));
			return;
		}
		const at = this.start(this.i);
		this.st.diagnostics.error("UNEXPECTED_END", "Unexpected `end`: there is no open subgraph to close. Remove it, or add a `subgraph` above.", {
			start: at,
			end: at + 3
		});
		this.i++;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178): node texts, edge
* texts and subgraph titles, as written. Tooltips and URLs are not labels.
*/
function flowchartLabels(model) {
	return [
		...model.vertices.map((v) => v.text),
		...model.edges.map((e) => e.text),
		...model.subgraphs.map((s) => s.title)
	];
}
/**
* Every icon the layout draws outside labels (`DiagramPlugin.icons`, D293): icon shapes'
* `icon`, as written. Icons in labels are in {@link flowchartLabels}.
*/
function flowchartIcons(model) {
	return model.vertices.flatMap((v) => v.icon === void 0 ? [] : [v.icon]);
}
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/theme/generated/variables.js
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
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/theme/table.js
/**
* Flowchart's theme table (`DiagramPlugin.theme`, D331): the edge-label tag of flowchart and
* swimlane (#1345). The tag is filled with the shared edgeLabelBackground (D628) unless flowchart
* sets its own (D715), and inked with textColor where it reads there, else black or white,
* whichever reads better (D713). An edge's `linkStyle … color` still wins as written.
*/
const theme = {
	vars: /* @__PURE__ */ table("flowchartEdgeLabelBackground feb color - flowchartEdgeLabelColor fel color - flowchartSymbolColor fsy color - flowchartEmbedFrameBkg fef color -"),
	rules: { light: {
		flowchartEdgeLabelBackground: "edgeLabelBackground",
		flowchartEdgeLabelColor: "contrast(flowchartEdgeLabelBackground, textColor, contrast(flowchartEdgeLabelBackground, #000000, #ffffff))"
	} },
	families: { indigo: { rules: {
		flowchartSymbolColor: "lineColor",
		flowchartEmbedFrameBkg: "embedBkg"
	} } }
};
// node_modules/.pnpm/@mermaid-js+diagram-flowchart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-flowchart/dist/plugin.js
/** The pipeline's limits, or the ones the integrator config implies (`maxEdges`). */
const limits = (ctx) => ctx.limits ?? resolveLimits(ctx.config);
/**
* The flowchart diagram plugin (DESIGN §12.1). `parse` takes the whole source (front matter
* included) and maps the config keys it honours (`maxEdges`, `flowchart.inheritDir`) to parse
* options; every range is into the source. `layout` measures and lays out (DESIGN §6.1);
* `render` writes the whole `<svg>` document into the writer.
*/
const flowchart = {
	id: "flowchart",
	aliases: [
		"graph",
		"flowchart-v2",
		"flowchart-elk",
		"swimlane"
	],
	formats: ["svg", "ascii"],
	layoutKind: "graph",
	layoutParts: /* @__PURE__ */ new Map([["swimlane", "flowchartLanes"]]),
	configDefaults: flowchartConfigDefaults,
	detector: (text) => detectFlowchart(text) !== void 0,
	parse: (text, ctx) => {
		const caps = limits(ctx);
		return parseFlowchart(text, {
			preprocessed: ctx.preprocessed,
			maxEdges: caps.maxEdges,
			maxNodes: caps.maxNodes,
			maxDepth: caps.maxDepth,
			inheritDir: ctx.config.flowchart?.inheritDir,
			claims: ctx.claims
		});
	},
	labels: flowchartLabels,
	icons: flowchartIcons,
	theme,
	layout: (model, ctx) => layoutFlowchart(model, ctx),
	render: (model, layout, ctx, w) => renderFlowchart(model, layout, ctx, w)
};
export { flowchart };
