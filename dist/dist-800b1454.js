import { d as resolveLimits, n as LIMIT_CODES, t as DEFAULT_LIMITS } from "./limits-ae4e8715.js";
import { c as AFTER_TITLE, d as T, i as AGENTFLOW_METRICS, l as CONNECTOR_SPACE, n as cornerRadius, o as agentflowConfigDefaults, r as sharedShape, s as AFTER_FLOW_ID, t as layoutAgentflow, u as TABLES } from "./layout-af22e032.js";
import { i as inKindSet } from "./cursor-394d3dd4.js";
import { i as isSpace, t as isBlank } from "./word-space-9a1d88ed.js";
import { a as localOffset, o as markDroppedSemicolons, r as cut, s as sourceView, t as SourceOffsets } from "./source-view-4c83cce3.js";
import { a as eofNote, r as STOP } from "./support-37177b07.js";
import { d as isYamlMap, i as parseYaml } from "./frontmatter-cbd7b7ed.js";
import { a as shapeDataLabel, c as FlowLexer, d as flowKeywords, f as isNl, i as flowLabelType, l as FLOW_STATE, n as FlowBuilderBase, o as unquoteLabel, r as countChar, s as flowBuilderLimits, t as FlowParser, u as flowChars } from "./flow-parser-c0c68e02.js";
import { r as hasClass } from "./chars-7c544850.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { n as readPin } from "./pin-f6f7004f.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
import { d as checkUrl, u as checkLinkTarget } from "./markdown-warning-040546e1.js";
import { o as translate } from "./path-ffe3e0d9.js";
import { a as cls, c as paletteSlots, d as textElement, l as placeTitle, p as titledViewBox, s as openSvgRoot, t as animateEdge } from "./document-186fb429.js";
import { t as grownBox } from "./grown-305bcabf.js";
import { n as edgeLabel } from "./graph-22b6df3f.js";
import { i as isValidShape, n as plainLine, t as nodePaint } from "./node-paint-f9645e67.js";
import { i as markerTrim, n as marker, t as arrowheads } from "./arrowheads-e91af84d.js";
import { a as drawEdgeRoute } from "./route-d0ce65aa.js";
import { V as wave, n as WAVE, x as lines } from "./kit-c3af29a6.js";
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/detect.js
/**
* v12's detector (`afDetector.ts`, 12.4.0), on the text the pipeline hands `detector` (front matter,
* directives and comments already removed). Shared by the plugin and the language facet. The header
* is `agentflow`, with `agentflow-beta` as its alias; a blank, `;` or the end must follow it,
* which a word boundary does not say (`agentflow-alpha` is no agentflow).
*/
const AGENTFLOW_DETECT = /^\s*agentflow(?:-beta)?(?=\s|;|$)/;
/** Whether `text` is an agentflow (v12's detector). */
const detectAgentflow = (text) => AGENTFLOW_DETECT.test(text);
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/lexer.js
/**
* Agentflow lexer: a state machine mirroring the start conditions of v12's `agentflow.jison`
* (DESIGN §4.3). A dialect of the flow family's lexer, which agentflow shares with flowchart (D595,
* amending D467's copy; itself a port of the reference implementation's), cut down by the jison
* diff between `agentflow.jison` and `flow.jison`:
* - no `subgraph`, `graph`, `flowchart` or `swimlane-beta`; `agentflow-beta`, and `agentflow` when a
*   blank, `;` or the end follows it, open the direction state (only the first such header;
*   a later `agentflow` is node text), and `flow`, `connector`, `global\b[ \t]*` and `end\b[ \t]*` are keywords;
* - links are `--+[x>]`, `--` (opening edge text, closed by `--+[x>]`) and `-.+-` only: no
*   `[xo<]` prefixes, no thick, dotted-open or invisible links, no thick or dotted edge text;
* - `SPACE` is one blank a token;
* - comments are in the text (see `source.ts`): `[ \t]*%%…` outside labels is a `Comment`
*   token, and `%%…` inside a text, ellipse or trapezoid label is skipped (`Kind.Comment`);
* - before the header keyword a comment wins over `.*direction` and the link id (D691), which
*   12.2.0 tried first and so rejected `%% direction LR` and `%%x@y` there;
* - a lone `%` is label text, as the jison rules `%(?!%)` intend (D463): mermaid 12.2.0
*   compiled them to `(?!)` and stops there with a lexical error.
*
* The rules it shares with flowchart are the flow family's (`@mermaid-js/shared/parser/flow`);
* here are the ones above. Like flowchart's, it lexes the text v12 lexed (`source.ts`) and maps
* each token back to its range in the source, which is never rewritten; directives are trivia
* tokens, each with its own range, in source order; CRLF and CR are line breaks; an unmatched
* character is an `Error` token, and lexing carries on (for recovery).
*
* Every scan is linear in the text it consumes (R-PARSE-7).
*/
const KEYWORDS = /* @__PURE__ */ flowKeywords([
	[
		"agentflow-beta",
		T.Graph,
		"graph"
	],
	["connector", T.Connector],
	[
		"global",
		T.Global,
		"blanks"
	],
	[
		"end",
		T.End,
		"blanks"
	],
	["style", T.Style],
	["default", T.Default],
	["linkStyle", T.LinkStyle],
	["interpolate", T.Interpolate],
	["flow", T.Flow]
]);
/**
* How v12's lexer read an agentflow: untrimmed (leading blanks and comments are tokens), about
* three characters a token, comments left in the text (a label run ends at `%%`). `global` and
* `end` take the `[ \t]*` after them.
*/
const DIALECT$1 = {
	kinds: T,
	chars: /* @__PURE__ */ flowChars(true, false, KEYWORDS),
	keywords: KEYWORDS,
	charsPerToken: 3,
	trim: false
};
/**
* Lex the agentflow body `src[from…]`. `view` comes from `agentflowSourceView`. With
* `graphKeyword` false, an `agentflow-beta` keyword no longer opens the direction state (used
* when lexing restarts mid-document after an error). With a `probe`, the start condition at
* the probe's offset is recorded as its mode.
*/
function lex(src, from, view, graphKeyword = true, probe) {
	return new AgentflowLexer(src, from, view, graphKeyword, DIALECT$1).run(probe);
}
/** One lex: agentflow's own rules, each scan linear in the text it reads (R-PARSE-7). */
var AgentflowLexer = class extends FlowLexer {
	tabFrom = -1;
	tabTo = -1;
	/** The last {@link links} result, kept for the character after the blanks it started at. */
	linkMemo = {
		from: -1,
		link: -1,
		startLink: -1,
		dotted: -1
	};
	/** The dash run `[dashFrom, dashTo)` last scanned. */
	dashFrom = -1;
	dashTo = -1;
	/** As core's, for a dropped `;` only. */
	dropAt(b) {
		const e = super.dropAt(b);
		return e !== b && this.src.charCodeAt(b) === 59 ? e : b;
	}
	/** The end of the line at `q`: its line break, or the end. */
	lineBreak(q) {
		let j = q;
		while (j < this.n && !isNl(this.text.charCodeAt(j))) j++;
		return j;
	}
	/** First character after any run of `[ \t]` starting at q. */
	skipTabs(q) {
		if (q >= this.tabFrom && q <= this.tabTo) return this.tabTo;
		let j = q;
		while (j < this.n && isBlank(this.text.charCodeAt(j))) j++;
		this.tabFrom = q;
		this.tabTo = j;
		return j;
	}
	/** `%%` not followed by `{` at q: the start of a comment. */
	isComment(q) {
		return this.text.charCodeAt(q) === 37 && this.text.charCodeAt(q + 1) === 37 && this.text.charCodeAt(q + 2) !== 123;
	}
	/**
	* The ends of the links after the blanks at `q` (each -1 when it does not match):
	* `\s*--+[x>]\s*`, `\s*--\s*` and `\s*-.+-\s*`. Why a memo: the INITIAL rules and the edge
	* text run try them from every blank of a run and every dash of a dash run, and they differ
	* only after the blanks, so the result is kept for the character after them (and the end
	* of a dash run too). Each scan then runs once per run (linear, R-PARSE-7). The returned
	* object is the memo itself: read it before the next call.
	*/
	links(q) {
		const m = this.linkMemo;
		const j = this.skipWs(q);
		if (j === m.from) return m;
		m.from = j;
		m.link = m.startLink = m.dotted = -1;
		const t = this.text;
		if (t.charCodeAt(j) !== 45) return m;
		const d = t.charCodeAt(j + 1);
		if (d === 45) {
			const e = this.dashRunEnd(j);
			const c = t.charCodeAt(e);
			m.startLink = this.skipWs(j + 2);
			if (c === 120 || c === 62) m.link = this.skipWs(e + 1);
		} else if (d === 46) {
			let e = j + 2;
			while (t.charCodeAt(e) === 46) e++;
			if (t.charCodeAt(e) === 45) m.dotted = this.skipWs(e + 1);
		}
		return m;
	}
	/** The end of the dash run at `j`; each run is scanned once. */
	dashRunEnd(j) {
		if (j < this.dashFrom || j >= this.dashTo) {
			let e = j;
			while (this.text.charCodeAt(e) === 45) e++;
			this.dashFrom = j;
			this.dashTo = e;
		}
		return this.dashTo;
	}
	/** The INITIAL links at p: `--+[x>]`, then `--` (opening edge text), then `-.+-`. */
	link() {
		const p = this.p;
		const { link, startLink, dotted } = this.links(p);
		if (link >= 0) return this.token(T.Link, link - p);
		if (startLink >= 0) {
			this.pushState(FLOW_STATE.edgeText);
			return this.token(T.StartLink, startLink - p);
		}
		return dotted >= 0 && this.token(T.Link, dotted - p);
	}
	/** `[ \t]*"%%"(?!\{)[^\n]*` at p: a comment, to its line break. */
	comment() {
		const j = this.skipTabs(this.p);
		if (!this.isComment(j)) return false;
		this.emit(T.Comment, this.p, this.lineBreak(j));
		return true;
	}
	/** A label's `"%%"(?!\{)[^\n]*`, which jison skips: trivia. */
	labelComment() {
		if (!this.isComment(this.p)) return false;
		this.emit(Kind.Comment, this.p, this.lineBreak(this.p));
		return true;
	}
	/**
	* The header `agentflow`, when a blank, `;` or the end follows it (`agentflow-beta` is a
	* keyword of the table, tried by the family's rules). Only the first is the header: once it
	* has opened the direction state, `agentflow` is node text.
	*/
	bareHeader() {
		const e = this.p + 9;
		if (!this.text.startsWith("agentflow", this.p)) return false;
		const c = this.text.charCodeAt(e);
		return (e >= this.n || isSpace(c) || c === 59) && this.graph(9);
	}
	/** A comment before the header keyword, whatever it holds (D691); then the family's rules. */
	initial(c) {
		if (this.firstGraph && (c === 37 || isBlank(c)) && this.comment()) return true;
		if (this.firstGraph && this.bareHeader()) return true;
		return super.initial(c);
	}
	/** A `%%` comment where an id may start. */
	word(c) {
		return c === 37 && this.comment() || super.word(c);
	}
	/** Blanks: a link that opens with them, a comment, line breaks, or one blank. */
	blankRule(c) {
		if (!isSpace(c)) return false;
		if (this.link()) return true;
		if (isBlank(c) && this.comment()) return true;
		const e = this.newlineEnd(this.p);
		if (e >= 0) {
			this.emit(Kind.Newline, this.p, e);
			return true;
		}
		return this.token(T.Space, 1);
	}
	/**
	* A `%%` comment inside a label: in a text or trapezoid label where `%%` stands (v13 reads
	* `%(?!%)` as jison's rule intends, D463), in an ellipse label where a comment starts.
	*/
	labelToken(c) {
		switch (this.state) {
			case FLOW_STATE.text:
			case FLOW_STATE.trapText:
				if (c !== 37 || this.text.charCodeAt(this.p + 1) !== 37) return void 0;
				return this.labelComment();
			case FLOW_STATE.ellipseText: return this.labelComment() ? true : void 0;
			default: return;
		}
	}
	ellipseRun(q) {
		const { text, n, chars } = this;
		while (q < n) {
			const ch = text.charCodeAt(q);
			if (hasClass(chars, ch, 4) || ch === 34 && this.isQuote(q)) break;
			if ((ch === 45 || ch === 47) && text.charCodeAt(q + 1) === 41) break;
			if (this.isComment(q)) break;
			q++;
		}
		return q;
	}
	/** Edge text after `--`, closed by `--+[x>]`. */
	edgeText(c) {
		const p = this.p;
		if (c === 34 && this.isQuote(p)) {
			this.quote();
			return true;
		}
		const { link } = this.links(p);
		if (link >= 0) {
			this.popState();
			return this.token(T.Link, link - p);
		}
		if (c === 45 && this.text.charCodeAt(p + 1) === 45) return false;
		let q = p + 1;
		while (q < this.n) {
			const ch = this.text.charCodeAt(q);
			if (ch === 34 && this.isQuote(q)) break;
			if (ch === 45) {
				if (this.text.charCodeAt(q + 1) === 45) break;
			} else if (isSpace(ch)) {
				if (this.links(q).link >= 0) break;
				q = this.blankRunEnd(q);
			}
			q++;
		}
		this.emit(T.EdgeText, p, q);
		return true;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/containment.js
/**
* Where each flow is opened and lists its members, for `CONTAINMENT_VIOLATION` (D461: "the
* inner `flow` opener"): a cycle is reported at the opening of the contained flow inside the
* container that closes the loop, or at the contained flow's first opening when the container
* lists it by name only, and names both openings.
*/
var FlowOpenings = class {
	first = /* @__PURE__ */ new Map();
	latest = /* @__PURE__ */ new Map();
	/** For each id a flow lists: that flow's opening, and the id's own opening inside it. */
	listed = /* @__PURE__ */ new Map();
	/** At its `end`: the opening `opening` of flow `id` lists `members` (first listed there). */
	closed(id, opening, members) {
		for (const n of members) {
			const inner = this.latest.get(n);
			const nested = inner && inner.at.start > opening.at.start ? { nested: inner } : {};
			this.listed.set(n, {
				container: opening.ast,
				...nested
			});
		}
		this.latest.set(id, opening);
		if (!this.first.has(id)) this.first.set(id, opening);
	}
	/** Where the refused nesting of `id` in `container` is reported, and what it names. */
	cycle(container, id) {
		const m = this.listed.get(id);
		const inner = m?.nested ?? this.first.get(id);
		const outer = m?.container ?? this.first.get(container)?.ast;
		return {
			range: inner?.at ?? {
				start: 0,
				end: 0
			},
			astIds: [inner?.ast, outer].filter((a) => a !== void 0)
		};
	}
};
/** The end of `id`'s chain of links, with path compression (every link on it now points there). */
function rootOf(links, id) {
	let r = id;
	while (links.has(r)) r = links.get(r);
	for (let x = id; x !== r;) {
		const next = links.get(x);
		links.set(x, r);
		x = next;
	}
	return r;
}
/**
* v12's `collectDescendants`: each collapsed flow not hidden yet, in v12's order, hides what
* it holds (itself excepted), and maps each to it. A collapse that reaches one made before
* maps it, and so all it holds, through a redirect instead of walking it again (v12 walked
* it again and mapped each). Returns the outermost collapsed flow of an id, if any.
*/
function collapsedInto(flows, flowById) {
	const hidden = /* @__PURE__ */ new Map();
	const roots = /* @__PURE__ */ new Set();
	const redirect = /* @__PURE__ */ new Map();
	for (const flow of flows) {
		if (!flow.collapsed || hidden.has(flow.id)) continue;
		const root = flow.id;
		roots.add(root);
		const seen = /* @__PURE__ */ new Set();
		const stack = [root];
		while (stack.length > 0) {
			const at = stack.pop();
			if (seen.has(at)) continue;
			seen.add(at);
			if (at !== root && roots.has(at)) {
				redirect.set(at, root);
				continue;
			}
			const f = flowById.get(at);
			if (!f) continue;
			for (let k = f.nodes.length - 1; k >= 0; k--) {
				const child = f.nodes[k];
				if (child === root || seen.has(child)) continue;
				hidden.set(child, root);
				stack.push(child);
			}
		}
	}
	return (id) => {
		const h = hidden.get(id);
		return h === void 0 ? void 0 : rootOf(redirect, h);
	};
}
/**
* v12's parent assignment: the flows last first, hidden ones left out, each member's parent
* the flow that lists it, unless the member is already the flow's ancestor. A member has no
* parent yet when it is assigned one (each id is in one flow's list), so it is an ancestor of
* the flow exactly when it is the root of the flow's tree.
*/
function containment(flows, into, onCycle) {
	const parent = /* @__PURE__ */ new Map();
	const up = /* @__PURE__ */ new Map();
	for (let i = flows.length - 1; i >= 0; i--) {
		const flow = flows[i];
		if (into(flow.id) !== void 0) continue;
		for (const id of flow.nodes) {
			const top = rootOf(up, flow.id);
			if (top === id) {
				onCycle(flow.id, id);
				continue;
			}
			parent.set(id, flow.id);
			up.set(id, top);
		}
	}
	return parent;
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/shapes.js
/** v0.8.1's aliases (§4.3.2); `lean_right` is the fix after mermaid\@12.2.0 (D462). */
const SHAPE_ALIASES = /* @__PURE__ */ new Map([
	["task", "roundedRect"],
	["tool", "subroutine"],
	["input", "lean-right"],
	["lean_right", "lean-right"],
	["decision", "diamond"],
	["refdoc", "lin-doc"],
	["action", "hexagon"],
	["round", "rect"]
]);
/** Shapes v0.8.1 removed (§4.3.3): drawn as the default, with `SHAPE_REMOVED`. */
const REMOVED_SHAPES = /* @__PURE__ */ new Set("doc stadium terminal circle trapezoid inv_trapezoid inv-trapezoid doublecircle double-circle typeDeclaration procs lean_left lean-left in-out cylinder ellipse odd tag-rect tagged-rectangle delay half-rounded-rectangle lin-rect lined-rectangle win-pane window-pane curv-trap curved-trapezoid".split(" "));
/** The shape each allowed resolved name is drawn with (v12's `ALLOWED_SHAPES`). */
const ALLOWED = /* @__PURE__ */ new Map([
	["roundedRect", "rounded"],
	["subroutine", "fr-rect"],
	["subprocess", "fr-rect"],
	["subproc", "fr-rect"],
	["framed-rectangle", "fr-rect"],
	["lean-right", "lean-r"],
	["diamond", "diam"],
	["lin-doc", "lin-doc"],
	["lined-document", "lin-doc"],
	["hexagon", "hex"],
	["hex", "hex"]
]);
/**
* The kind of each drawn shape: v12's `deriveVertexKind` read the kind off the same allowed
* names (its `SUBROUTINE_ALIASES` are {@link ALLOWED}'s `fr-rect` rows, with `tool`).
*/
const KIND = {
	rounded: "task",
	"fr-rect": "tool",
	"lean-r": "input",
	diam: "decision",
	"lin-doc": "refdoc",
	hex: "action"
};
/** `shape` resolved through {@link SHAPE_ALIASES}. */
function resolveShape(shape) {
	return shape === void 0 ? void 0 : SHAPE_ALIASES.get(shape) ?? shape;
}
/**
* v12 `deriveVertexKind`: a vertex's kind from its type, resolved through {@link ALLOWED}; a
* type agentflow does not allow (removed, unsupported, or the `rect` default) is a task.
*/
function vertexKind(type) {
	const resolved = resolveShape(type);
	return KIND[(resolved !== void 0 ? ALLOWED.get(resolved) : void 0) ?? "rounded"];
}
/** v12 `getTypeFromVertex`, then `normaliseNodeShapes`. */
function drawnShape(type) {
	const resolved = resolveShape(type);
	const name = resolved === void 0 || resolved === "square" ? "squareRect" : resolved;
	if (name === "squareRect" || name === "rect") return {
		shape: "rounded",
		name
	};
	if (REMOVED_SHAPES.has(name)) return {
		shape: "rounded",
		name,
		problem: "removed"
	};
	const allowed = ALLOWED.get(name);
	return allowed === void 0 ? {
		shape: "rounded",
		name,
		problem: "unsupported"
	} : {
		shape: allowed,
		name
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/model.js
/** A YAML value as JavaScript's `toString` writes it, which v12's sanitiser used. */
function v12Text(value) {
	if (Array.isArray(value)) return value.map((v) => v === null ? "" : v12Text(v)).join(",");
	if (typeof value === "object" && value !== null) return "[object Object]";
	return typeof value === "string" ? value : JSON.stringify(value);
}
/** v12 `computeEdgeSemantic`. */
function semanticOf(type, stroke) {
	if (type === "arrow_point" && stroke === "normal") return "sequence";
	if (type === "arrow_cross" && stroke === "normal") return "failure";
	if (type === "arrow_open" && stroke === "dotted") return "reference";
}
/** v12 agentflow's `destructLink`: `--+[x>]` and `-.+-`, or `-- text --+[x>]`. */
function destructLink(end, start) {
	const str = end.trim();
	let line = str.slice(0, -1);
	let type = "arrow_open";
	const last = str.slice(-1);
	if (last === "x") type = "arrow_cross";
	else if (last === ">") type = "arrow_point";
	else line = str;
	let stroke = "normal";
	let length = line.length - 1;
	const dots = countChar(".", line);
	if (dots > 0) {
		stroke = "dotted";
		length = dots;
	}
	if (start !== void 0 && start.trim().includes(".") !== (stroke === "dotted")) return {
		type: "INVALID",
		stroke: "INVALID"
	};
	const info = {
		type,
		stroke,
		length
	};
	const semantic = semanticOf(type, stroke);
	if (semantic !== void 0) info.semantic = semantic;
	return info;
}
const NO_RANGE = {
	start: 0,
	end: 0
};
/** Collects one parse's model, in v12 AgentFlowDB order. Create one per parse. */
var AgentflowBuilder = class extends FlowBuilderBase {
	flows = [];
	flowById = /* @__PURE__ */ new Map();
	/** Where each flow is opened and lists its members, for `CONTAINMENT_VIOLATION`. */
	openings = new FlowOpenings();
	connectorIds = [];
	globalNodes = /* @__PURE__ */ new Set();
	/** Ids some flow lists (v12's `makeUniq` scan, as a set). */
	members = /* @__PURE__ */ new Set();
	marks = /* @__PURE__ */ new Map();
	/** First mention of each vertex. */
	firstAt = /* @__PURE__ */ new Map();
	subCount = 0;
	reservedAt = [];
	replaced = [];
	findings = [];
	/** An edge has the meaning its link has (`destructLink`). */
	edgeOf(record, info) {
		const edge = record;
		if (info.semantic !== void 0) edge.semantic = info.semantic;
		return edge;
	}
	container(id) {
		return this.flowById.get(id);
	}
	/** v12 threw a TypeError for an index with no edge; v13 reports its bounds message (D461). */
	noEdgeAt(pos) {
		return `The index ${pos} for linkStyle is out of bounds. Valid indices for linkStyle are between 0 and ${this.edges.length - 1}. (Help: Ensure that the index is within the range of existing edges.)`;
	}
	/** Whether `id` is a connector. */
	isConnector(id) {
		return this.vertices.get(id)?.connector === true;
	}
	marksOf(id) {
		let m = this.marks.get(id);
		if (!m) this.marks.set(id, m = { data: [] });
		return m;
	}
	/** v12 `addVertex`: route `parts` to a flow, connector or edge, else to the vertex `id`. */
	addVertex(id, ast, at, parts = {}) {
		if (!id || id.trim().length === 0) return;
		const { label, type, styles, props, data } = parts;
		const mention = parts.mention ?? ast;
		let doc;
		let authored;
		if (data !== void 0 && data !== null) {
			doc = { ...data };
			authored = doc.shape;
			if (typeof authored === "string") {
				const resolved = resolveShape(authored);
				if (resolved !== void 0) doc.shape = resolved;
			}
		}
		if (this.routed(id, doc, {
			at,
			ast: mention
		})) return;
		let vertex = this.vertices.get(id);
		if (vertex === void 0) {
			if (this.atNodeLimit(at)) return;
			vertex = {
				id,
				ast,
				text: id,
				labelType: "text",
				kind: "task",
				shape: "rounded",
				connector: false,
				styles: [],
				classes: [],
				props: Object.create(null)
			};
			this.vertices.set(id, vertex);
			this.firstAt.set(id, at);
		}
		if (label !== void 0) {
			vertex.labelType = label.type;
			vertex.text = unquoteLabel(label.text.trim());
		}
		if (type !== void 0) {
			vertex.type = type;
			this.marksOf(id).shape = {
				at: parts.shapeAt ?? at,
				ast: mention
			};
		}
		if (styles) vertex.styles.push(...styles);
		if (props) for (const [k, v] of Object.entries(props)) vertex.props[k] = v;
		if (doc === void 0) return;
		vertex.metadata = {
			...vertex.metadata,
			...doc
		};
		const marks = this.marksOf(id);
		const mark = {
			at,
			ast: mention
		};
		marks.data.push(mark);
		if ("view" in doc) marks.view = mark;
		if (doc.shape) this.dataShape(vertex, authored, doc.shape, mark);
		if (doc.label) this.dataLabel(vertex, doc, at);
		this.dataPin(vertex, doc, at);
	}
	/** `x` and `y` of one `@{ … }` block: a whole pin sets `vertex.pin`, a half one is reported. */
	dataPin(vertex, doc, at) {
		const { values, problem } = readPin(doc);
		if (values) vertex.pin = values;
		else if (problem) this.options.warn("PIN_INVALID", `Node ${JSON.stringify(vertex.id)}: ${problem}; this block does not pin it.`, at);
	}
	/**
	* `label` and `labelType` from `@{ … }`, as v12 read them: a label that is not text becomes
	* its JavaScript text (`5`, `1,2`, `[object Object]`, as v12's sanitiser made it), a
	* `labelType` other than `text`, `string` or `markdown` becomes `markdown`. Each such value is
	* kept and reported (`NODE_DATA_COERCED`), as an edge's are (pitfall 10). With no `labelType`
	* the label is text unless it is a markdown string (#1368, #1432; v12 read it as markdown).
	*/
	dataLabel(vertex, doc, at) {
		const { label, labelType: type } = doc;
		const warn = (key, value, read) => this.options.warn("NODE_DATA_COERCED", `Node ${JSON.stringify(vertex.id)}: ${key} ${JSON.stringify(value)} is read as ${read} (as in v12); write it as ${key === "label" ? "a quoted string" : "`text`, `string` or `markdown`"}.`, at);
		const read = shapeDataLabel(v12Text(label), type);
		vertex.text = read.text;
		if (typeof label !== "string") warn("label", label, JSON.stringify(vertex.text));
		vertex.labelType = read.labelType;
		if (type !== void 0 && type !== vertex.labelType) warn("labelType", type, "`markdown`");
	}
	/** Whether a `connector connectors` or `flow connectors` takes the reserved id. */
	reservedClaimed() {
		return this.flowById.has("connectors") || this.vertices.get("connectors")?.connector === true;
	}
	/**
	* v12's routing of a mention, first match wins: metadata of a flow or a connector goes to it,
	* the reserved `connectors` id and an edge id make no vertex. Whether it was routed.
	*/
	routed(id, doc, mark) {
		const flow = this.flowById.get(id);
		if (flow && doc) {
			flow.metadata = {
				...flow.metadata,
				...doc
			};
			flow.collapsed = flow.metadata.view === "collapsed";
			return true;
		}
		const existing = this.vertices.get(id);
		if (existing?.connector && doc) {
			existing.metadata = {
				...existing.metadata,
				...doc
			};
			return true;
		}
		if (id === "connectors") {
			this.reservedAt.push(mark);
			return true;
		}
		const edge = this.edgeNamed(id);
		if (!edge) return false;
		if (doc) this.edgeData(edge, doc, mark.at);
		return true;
	}
	/** v12's `@{ shape }` checks, which threw: unknown shapes are errors. */
	dataShape(vertex, authored, shape, mark) {
		const { options } = this;
		const { at } = mark;
		if (typeof authored !== "string") {
			options.error("UNKNOWN_SHAPE", `No such shape: ${String(authored)}.`, at);
			return;
		}
		if (authored !== authored.toLowerCase() || authored.includes("_")) {
			options.error("UNKNOWN_SHAPE", `No such shape: ${authored}. Shape names should be lowercase.`, at);
			return;
		}
		const resolved = String(shape);
		if (!isValidShape(resolved)) {
			let end = authored.length;
			while (end > 0 && /[\s,]/.test(authored.charAt(end - 1))) end--;
			const bare = authored.slice(0, end);
			const comma = bare !== authored && isValidShape(resolveShape(bare) ?? bare) ? ` The comma is part of the name: remove it (\`shape: ${bare}\`), or quote the name (\`shape: "${bare}",\`).` : "";
			options.error("UNKNOWN_SHAPE", `No such shape: ${resolved}.${comma}`, at);
			return;
		}
		vertex.type = resolved;
		this.marksOf(vertex.id).shape = mark;
	}
	edgeData(edge, doc, at) {
		edge.metadata = {
			...edge.metadata,
			...doc
		};
		super.edgeData(edge, doc, at);
	}
	/**
	* v12 `addSubGraph` for `flow`: `idText` is the id as written (none for an anonymous flow),
	* `titleText` the bracketed title. Returns the flow id.
	*/
	addFlow(parts) {
		const { id: idText, list, title: titleText, opener, astFor } = parts;
		const { nodeList, dir } = this.listed(list);
		const id = idText?.text.trim() ?? "subGraph" + this.subCount;
		this.subCount++;
		const { members, globalNodes } = this;
		const nodes = nodeList.filter((n) => n !== id && !globalNodes.has(n) && !members.has(n));
		for (const n of nodes) members.add(n);
		const ast = astFor(id);
		this.openings.closed(id, {
			at: opener,
			ast
		}, nodes);
		const title = (titleText?.text ?? "").trim();
		const existing = this.flowById.get(id);
		if (existing) {
			existing.nodes.push(...nodes);
			if (title) existing.title = title;
			if (dir !== void 0) existing.dir = dir;
			return id;
		}
		const flow = {
			id,
			ast,
			title,
			labelType: flowLabelType(titleText?.type),
			nodes,
			classes: [],
			styles: [],
			collapsed: false
		};
		if (dir !== void 0) flow.dir = dir;
		this.flows.push(flow);
		this.flowById.set(id, flow);
		return id;
	}
	/** The flow with this id. */
	flow(id) {
		return this.flowById.get(id);
	}
	/**
	* v12 `addGlobal`: the ids written in the block belong to no flow, whichever flow lists them
	* before or after. v12 released them from the flows before it at once; here they leave those
	* flows in {@link finish} (once, not once per block), which reads the same.
	*/
	addGlobal(list) {
		const { globalNodes } = this;
		for (const item of list.flat()) {
			if (typeof item !== "string") continue;
			const id = item.trim();
			if (id !== "") globalNodes.add(id);
		}
	}
	/**
	* v12 `addConnector`: a connector record, which replaces a vertex of the same id (in its
	* place); its title is the id unless one is given. Returns the id. Unlike v12, a title written
	* as a markdown string keeps its `labelType`, so it is read as markdown (#1368, #1396).
	*/
	addConnector(name, title, ast, at) {
		const id = name.trim();
		if (!id) return "";
		const t = (title?.text ?? "").trim();
		const labelType = title && t.length > 0 ? title.type : "text";
		const existing = this.vertices.get(id);
		if (existing?.connector) {
			if (t.length > 0) {
				existing.text = t;
				existing.labelType = labelType;
			}
			return id;
		}
		if (existing) {
			this.replaced.push({
				at,
				ast,
				id,
				first: this.firstAt.get(id) ?? at
			});
			this.marks.delete(id);
		}
		const connector = {
			id,
			ast,
			text: t.length > 0 ? t : id,
			labelType,
			kind: "connector",
			shape: "rounded",
			connector: true,
			styles: [],
			classes: [],
			props: Object.create(null)
		};
		this.vertices.set(id, connector);
		this.firstAt.set(id, at);
		this.connectorIds.push(id);
		return id;
	}
	/** Where each D464 kind of silent drop happened, for {@link finish}. */
	dropWarnings() {
		const { options, flowById, vertices } = this;
		const dropped = [];
		const ignored = [];
		for (const [id, marks] of this.marks) {
			if (marks.data.length === 0) continue;
			if (flowById.has(id)) for (const mark of marks.data) dropped.push({
				...mark,
				message: `The metadata on \`${id}\` is lost.`
			});
			else if (marks.view !== void 0 && vertices.get(id)?.connector !== true) ignored.push({
				...marks.view,
				message: `\`view\` on the node \`${id}\` is ignored.`
			});
		}
		const once = (code, list, message) => {
			const [first, ...rest] = list;
			if (!first) return;
			const related = [];
			for (const o of list) if (o.extra) related.push(o.extra);
			for (const o of rest) related.push({
				message: o.message,
				range: o.at
			});
			options.warn(code, message(first.message), first.at, {
				...related.length ? { related } : {},
				astIds: list.map((o) => o.ast)
			});
		};
		dropped.sort((a, b) => a.at.start - b.at.start);
		once("AGENTFLOW_METADATA_DROPPED", dropped, (m) => `${m.slice(0, -1)}: it is written before its \`flow\`, so it lands on a node that the flow replaces (as in v12). Write it on the \`flow\` line, or after the flow's \`end\`.`);
		once("AGENTFLOW_VIEW_IGNORED", ignored, (m) => `${m.slice(0, -1)}: only a flow can be collapsed (as in v12). Put \`view: collapsed\` on a flow.`);
		if (!this.reservedClaimed()) once("AGENTFLOW_RESERVED_ID", this.reservedAt.map((mark) => ({
			...mark,
			message: "The node `connectors` is left out."
		})), () => "`connectors` is a reserved id: the node is left out of the diagram and its edges have no end there (as in v12). Use another id.");
		once("AGENTFLOW_CONNECTOR_REPLACED", this.replaced.map(({ at, ast, id, first }) => ({
			at,
			ast,
			message: `\`connector ${id}\` replaces the earlier node \`${id}\`.`,
			extra: {
				message: `Node \`${id}\` was written here.`,
				range: first
			}
		})), (m) => `${m.slice(0, -1)}: the node's label, shape and metadata are dropped (as in v12). Declare the connector before using its id, or use another id.`);
	}
	/**
	* v12's `getData` rules that the diagnostics need, run once at the end (D461): the collapsed
	* flows hide what they hold; each id gets the flow that lists it as its parent, except where
	* that closes a containment cycle (`CONTAINMENT_VIOLATION`, the assignment dropped); every
	* vertex drawn is checked for a removed or unsupported shape. v12 walked the parents of each
	* flow for every assignment and the members of each collapsed flow again for each collapsed
	* flow around it; here both are linear (union-find roots, and redirects between collapses).
	*/
	finish() {
		const { flows, flowById, vertices, globalNodes } = this;
		if (globalNodes.size > 0) {
			for (const flow of flows) if (flow.nodes.some((n) => globalNodes.has(n))) flow.nodes = flow.nodes.filter((n) => !globalNodes.has(n));
		}
		for (const v of vertices.values()) if (!v.connector) v.kind = vertexKind(v.type);
		const into = collapsedInto(flows, flowById);
		const parent = containment(flows, into, (flow, id) => {
			const message = `Container "${flow}" cannot contain "${id}" because "${id}" already contains it. The nesting that would close the loop is dropped.`;
			const { range, astIds } = this.openings.cycle(flow, id);
			this.options.warn("CONTAINMENT_VIOLATION", message, range, { astIds });
			this.findings.push({
				id: "CONTAINMENT_VIOLATION",
				severity: "warning",
				message,
				nodeId: id,
				range
			});
		});
		for (const flow of flows) {
			const p = parent.get(flow.id);
			if (p !== void 0) flow.parent = p;
			const c = into(flow.id);
			if (c !== void 0) flow.collapsedInto = c;
		}
		for (const v of vertices.values()) {
			const p = parent.get(v.id);
			if (p !== void 0) v.parent = p;
			const c = into(v.id);
			if (c !== void 0) v.collapsedInto = c;
			const check = drawnShape(v.type);
			v.shape = check.shape;
			if (!check.problem || c !== void 0 || flowById.has(v.id)) continue;
			const removed = check.problem === "removed";
			const id = removed ? "SHAPE_REMOVED" : "SHAPE_UNSUPPORTED";
			const message = removed ? `shape "${check.name}" was removed in v0.8.1, using "roundedRect"` : `shape "${check.name}" is not supported, using "roundedRect"`;
			const shape = this.marks.get(v.id)?.shape;
			const range = shape?.at ?? this.firstAt.get(v.id) ?? NO_RANGE;
			this.options.warn(id, message, range, { astIds: [shape?.ast ?? v.ast] });
			this.findings.push({
				id,
				severity: "warning",
				message,
				nodeId: v.id,
				range
			});
		}
		this.dropWarnings();
	}
	model(warnings, title) {
		const { flowById } = this;
		const vertices = [];
		for (const v of this.vertices.values()) {
			const flow = flowById.get(v.id);
			if (flow === void 0) {
				vertices.push(v);
				continue;
			}
			flow.styles = v.styles;
			flow.classes = v.classes;
		}
		const model = {
			direction: this.direction,
			vertices,
			edges: this.edges,
			flows: this.flows,
			connectors: this.connectorIds,
			globals: [...this.globalNodes],
			classes: [...this.classes.values()],
			tooltips: [...this.tooltips],
			links: this.links,
			callbacks: this.callbacks,
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			findings: this.findings,
			warnings
		};
		if (title) model.title = title;
		if (this.defaultInterpolate !== void 0) model.defaultInterpolate = this.defaultInterpolate;
		if (this.defaultStyle !== void 0) model.defaultStyle = this.defaultStyle;
		return model;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/source.js
/**
* Agentflow's v12 source view (D114, pitfall 1): what v12 did to an agentflow text before its
* lexer saw it, reproduced without rewriting the source. Agentflow's differs from every other
* type's: its DB set `preserveCommentsWhenParsing`, so v12 parsed `code.withComments`:
*
* 1. `cleanupText`: CRLF → LF, and `="x"` → `='x'` inside every `<tag …>`;
* 2. front matter and directives removed; **line comments kept**, and no `trimStart`;
* 3. `encodeEntities`: on a line holding `style…:…#…;` (then `classDef…`), the last `;` is
*    dropped (comment lines included); then `#name;` / `#123;` become entity placeholders;
* 4. a `\n` appended, then agentflowParser's `}[^\S\n]*\n` → `}\n` (only the blanks on the
*    `}`'s own line; flowchart's `}\s*\n` also ate blank lines).
*
* Core's `sourceView` always cuts comments out and its `braceNewline` is flowchart's rule, so
* agentflow builds its own view here from core's parts (`cut`, `markDroppedSemicolons`): the
* holes are the directives, the dropped `;`s and the blanks between a `}` and its line break
* (both `drop` holes), and the mask carries core's tag-quote bits. Comments stay in the text and are lexed as tokens. The
* view reads like core's, so `cook`, `localOffset`, `firstHole` and `SourceOffsets` apply.
* Every scan is linear (R-PARSE-7).
*
* v12 parsed the comment-free text instead (`code.cleaned`: comments cut, then `trimStart`)
* when `withComments` was longer than `maxTextSize` (default 50,000); so does this view, with
* comments as core's holes and the leading blanks a `drop` hole.
*/
const NO_DIRECTIVES = [];
/**
* The agentflow source view of `src[from…]` (the text after the front matter); `directives`
* are the `%%{…}%%` ranges from core's preprocess, sorted. `maxTextSize` is the site config's;
* its default, v12's 50,000, is core's `maxSourceLength` default, the limit `maxTextSize` sets
* (`resolveLimits`). This is the one place the default is applied.
*/
function agentflowSourceView(src, from, directives, maxTextSize = DEFAULT_LIMITS.maxSourceLength) {
	if (withCommentsLength(src, from, directives) > maxTextSize) {
		const core = sourceView(src, from, directives);
		return withDrops(src, from, core.holes, core.mask, true);
	}
	const { mask } = sourceView(src, from, NO_DIRECTIVES, { styleSemicolons: false });
	const holes = [];
	for (const d of directives) if (d.start >= from) holes.push({
		start: d.start,
		end: d.end,
		kind: "directive"
	});
	for (const h of droppedSemicolons(src, from, holes)) holes.push(h);
	holes.sort((a, b) => a.start - b.start);
	return withDrops(src, from, holes, mask, false);
}
/**
* The length of v12's `withComments` for `src[from…]`: CRLF as one LF, directives removed
* (their own CRLFs with them).
*/
function withCommentsLength(src, from, directives) {
	let n = src.length - from;
	let d = 0;
	for (const r of directives) if (r.start >= from) n -= r.end - r.start;
	for (let i = src.indexOf("\r\n", from); i !== -1; i = src.indexOf("\r\n", i + 2)) {
		while (d < directives.length && (directives[d]?.end ?? 0) <= i) d++;
		const r = directives[d];
		if (!r || r.start > i) n--;
	}
	return n;
}
/**
* The view over `holes` (sorted, disjoint) plus the blanks v12 removed after them: the
* blanks between a `}` and its line break, and with `trim` the leading blanks.
*/
function withDrops(src, from, holes, mask, trim) {
	const t = holes.length > 0 ? cut(src, holes) : {
		text: src,
		runs: void 0
	};
	const at = t.runs && new SourceOffsets(t.runs);
	const spans = braceBlanks(t.text, from);
	if (trim) {
		let e = from;
		while (e < t.text.length && isSpace(t.text.charCodeAt(e))) e++;
		if (e > from) spans.unshift([from, e]);
	}
	let last;
	const blanks = [];
	for (const [a, b] of spans) for (let i = a; i < b; i++) {
		const s = at ? at.source(i) : i;
		if (last?.end === s) last.end++;
		else blanks.push(last = {
			start: s,
			end: s + 1,
			kind: "drop"
		});
	}
	if (blanks.length === 0) return {
		mask,
		holes,
		text: t.text,
		runs: t.runs,
		braceNewline: false
	};
	const all = [...holes, ...blanks].sort((a, b) => a.start - b.start);
	return {
		mask,
		holes: all,
		...cut(src, all),
		braceNewline: false
	};
}
/**
* The `;`s `encodeEntities` cut off, as `drop` holes at source offsets: core's rule
* (`markDroppedSemicolons`), run on the text with the `directives` holes cut out and the
* comments kept, as v12's agentflow had it. The classDef pass reads the line without the style
* pass's `;`.
*/
function droppedSemicolons(src, from, directives) {
	if (!src.includes(";", from)) return [];
	const t = cut(src, directives);
	const at = t.runs && new SourceOffsets(t.runs);
	let drops;
	markDroppedSemicolons(t.text, from, (i) => at ? at.source(i) : i, (i, bit) => {
		drops ??= new Uint8Array(src.length);
		drops[i] = (drops[i] ?? 0) | bit;
	}, () => drops);
	const out = [];
	if (drops) {
		for (let i = from; i < drops.length; i++) if (drops[i]) out.push({
			start: i,
			end: i + 1,
			kind: "drop"
		});
	}
	return out;
}
/**
* `}[^\S\n]*\n` in v12's text, where a CR (alone or before an LF) was an LF too and the
* appended `\n` ends the text: the `[start, end)` runs of `t` between a `}` and its line
* break, which v12 removed.
*/
function braceBlanks(t, from) {
	const out = [];
	let i = t.indexOf("}", from);
	while (i !== -1) {
		let j = i + 1;
		for (let c = t.charCodeAt(j); j < t.length && isSpace(c) && c !== 10 && c !== 13;) c = t.charCodeAt(++j);
		const c = t.charCodeAt(j);
		if (j > i + 1 && (j === t.length || c === 10 || c === 13)) out.push([i + 1, j]);
		i = t.indexOf("}", j);
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/trailing-commas.js
/**
* v12's `stripLineTrailingCommas` (`agentflowDb.ts`, `fa796a943`): the multi-line `@{ … }` body
* without the commas that end its lines, for the one retry v12 made when the body failed as
* block YAML (D464). Commas inside quoted scalars, flow collections (`[ … ]`, `{ … }`) and
* block scalar content stay; a comma right before a line-trailing `#` comment counts as
* trailing. Linear in the body.
*/
/** Scans `line`, updating `open`; returns where a `#` comment starts, or -1. */
function scanLine(line, open) {
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (open.double) {
			if (ch === "\\") i++;
			else if (ch === "\"") open.double = false;
		} else if (open.single) {
			if (ch === "'") open.single = false;
		} else if (ch === "\"") open.double = true;
		else if (ch === "'") open.single = true;
		else if (ch === "#" && (i === 0 || line[i - 1] === " " || line[i - 1] === "	")) return i;
		else if (ch === "[" || ch === "{") open.flowDepth++;
		else if (ch === "]" || ch === "}") open.flowDepth = Math.max(0, open.flowDepth - 1);
	}
	return -1;
}
function stripLineTrailingCommas(body) {
	const open = {
		single: false,
		double: false,
		flowDepth: 0
	};
	let blockScalarIndent;
	const out = [];
	for (const line of body.split("\n")) {
		if (blockScalarIndent !== void 0) {
			const indent = line.length - line.trimStart().length;
			if (line.trim() === "" || indent > blockScalarIndent) {
				out.push(line);
				continue;
			}
			blockScalarIndent = void 0;
		}
		const commentStart = scanLine(line, open);
		if (open.single || open.double || open.flowDepth > 0) {
			out.push(line);
			continue;
		}
		const code = commentStart >= 0 ? line.slice(0, commentStart) : line;
		const comment = commentStart >= 0 ? line.slice(commentStart) : "";
		if (/:\s*[>|][\d+-]*\s*$/.test(code)) {
			blockScalarIndent = line.length - line.trimStart().length;
			out.push(line);
			continue;
		}
		out.push(code.replace(/,([\t ]*)$/, "$1") + comment);
	}
	return out.join("\n");
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/parser/parser.js
/**
* Agentflow parser: recursive descent over the lexer's tokens (`lexer.ts`), producing an
* {@link AgentflowModel}, the typed AST, symbols, statement spans and diagnostics (DESIGN §4.3).
*
* A dialect of the flow family's parser (`FlowParser`), which agentflow shares with flowchart
* (D595, amending D467's copy), cut down by the diff between v12's
* `agentflow.jison` and `flow.jison`: `flow … end` (named, titled, with `@{ … }`, or
* anonymous), `global … end` and `connector` replace `subgraph`; a `%%` comment is a token that
* ends a statement (jison's `COMMENT` is a `separator` and a `line`); links are `-->`, `--x`,
* `-.-` and `-- text -->`. It accepts and rejects what jison does, but does not stop at the
* first error: it reports it, skips to the next statement boundary and carries on (R-PARSE-4).
* An unclosed label or string, which swallows the rest of the text, is reported at its opener
* and lexing restarts on the following line.
*
* Changed from the flow family's parser: the block rules are agentflow's (`flow`, `global`,
* `connector`), as above; the rules agentflow shares with flowchart (tokens, errors and recovery,
* vertices, links, chains, the one-line statements, the header) are the flow family's
* (`@mermaid-js/shared/parser/flow`). Here are agentflow's own: the `maxTextSize` source view
* (`source.ts`), its ranges over directives and blanks, v12's `@{ … }` reading (its trailing
* commas, D464), AST ids for every mention (D468) and the reserved `connectors` id (D464).
*/
const { LINE_END, LINE_END_SET } = TABLES;
/** What the flow family's parser needs of agentflow. */
const DIALECT = {
	kinds: T,
	tables: TABLES,
	view: (src, pre, options) => agentflowSourceView(src, pre.bodyStart, pre.directives.map((d) => d.range), options.maxTextSize),
	lex,
	builder: (options, diagnostics) => new AgentflowBuilder({
		...flowBuilderLimits(options),
		error: (code, message, range) => {
			diagnostics.error(code, message, range);
		},
		warn: (code, message, range, extra) => {
			const { related, astIds } = extra ?? {};
			const d = diagnostics.warning(code, message, range, related ? { related } : void 0);
			if (astIds) Object.assign(d, { astIds });
		}
	}),
	destructLink,
	dataBlanks: false
};
/** Parse an agentflow. Never throws: problems are error diagnostics. */
function parseAgentflow(src, options = {}) {
	return new AgentflowParser(src, options).parse();
}
/** One parse: agentflow's own rules. */
var AgentflowParser = class extends FlowParser {
	/** Text offsets to source offsets, for {@link keywordBefore}; made on first use. */
	offsets;
	/** Directive starts by their end, for ranges over the blanks around them. */
	directiveAt;
	constructor(src, options) {
		super(src, options, DIALECT);
	}
	parse() {
		const { st, db } = this;
		this.header("an agentflow starts with `agentflow` (or its alias `agentflow-beta`) and an optional direction");
		this.document();
		db.finish();
		this.dropUnclaimedReserved();
		st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
		const warnings = st.diagnostics.list.filter((d) => d.severity === "warning");
		return this.result(db.model(warnings, this.pre.frontMatter?.title));
	}
	/**
	* The source start of `word`, then blanks (with `{` and more blanks when `brace`), that end
	* at `at` in the text v12 lexed (a directive may stand anywhere in them), if they are there.
	*/
	keywordBefore(at, word, brace) {
		const { view } = this;
		const t = view.text;
		let b = localOffset(view, at);
		while (b > 0 && isSpace(t.charCodeAt(b - 1))) b--;
		if (brace) {
			if (t.charCodeAt(b - 1) !== 123) return void 0;
			b--;
			while (b > 0 && isSpace(t.charCodeAt(b - 1))) b--;
		}
		const i = b - word.length;
		if (i < 0 || !t.startsWith(word, i)) return void 0;
		if (!view.runs) return i;
		this.offsets ??= new SourceOffsets(view.runs);
		return this.offsets.source(i);
	}
	/** The end of the text before the blanks (and directives) that end at `at`. */
	blanksAfter(from, at) {
		const { src } = this;
		let e = at;
		for (;;) {
			while (e > from && (src[e - 1] === " " || src[e - 1] === "	")) e--;
			const d = (this.directiveAt ??= new Map(this.pre.directives.map((x) => [x.range.end, x.range.start]))).get(e);
			if (d === void 0 || d < from) return e;
			e = d;
		}
	}
	tokEnd(j) {
		const k = this.kind(j);
		if (k === T.End || k === T.Global) return this.blanksAfter(this.start(j), this.end(j));
		return super.tokEnd(j);
	}
	found(j = this.i) {
		return this.kind(j) === T.Comment ? "a comment" : super.found(j);
	}
	/**
	* `@{ … }`, read as v12 read it: blocks back to back are one, a newline in a string is
	* `<br/>`, one line is read as `{ … }`, several as block YAML, retried once without the
	* commas that end a line when that fails (v12's trailing-comma retry, D464).
	*/
	shapeData() {
		const block = this.dataBlock();
		const { built, whole } = block;
		let result = this.readData(block, block.opener.end - 1);
		let ranged = block.inPlace;
		const failed = (r) => r.diagnostics.some((d) => d.severity === "error");
		if (failed(result) && block.multiline) {
			const stripped = stripLineTrailingCommas(built);
			if (stripped !== built) {
				const retry = parseYaml(stripped + "\n");
				if (!failed(retry)) {
					result = retry;
					ranged = false;
				}
			}
		}
		this.reportData(result.diagnostics, ranged, whole);
		if (failed(result)) return {
			value: null,
			range: whole
		};
		const value = result.value;
		return {
			value: isYamlMap(value) ? value : {},
			range: whole
		};
	}
	/** A flow's id and the reserved `connectors` id make no vertex. */
	creates(name) {
		return super.creates(name) && !this.db.flow(name) && name !== "connectors";
	}
	/** Every mention has its own AST id (D468), and a bracket shape the range it is written at. */
	mentionParts(node, parts, shapeFrom) {
		if (shapeFrom !== void 0 && parts.type !== void 0) parts.shapeAt = this.span(shapeFrom);
		return {
			...parts,
			mention: node.id
		};
	}
	/**
	* Once the text is read: the mentions of the reserved `connectors` id leave the symbols when
	* no `connector connectors` or `flow connectors` takes it (also one written after them). v12
	* makes no node of it, so it is no symbol: renaming it would make one.
	*/
	dropUnclaimedReserved() {
		const { symbols } = this.st;
		if (this.db.reservedClaimed() || !symbols.some((s) => s.name === "connectors")) return;
		const kept = symbols.filter((s) => s.name !== "connectors" || s.kind !== "node" && s.kind !== "subgraph");
		symbols.length = 0;
		symbols.push(...kept);
	}
	ownStatement(t, out) {
		return t === T.Connector ? this.connectorStatement(out) : void 0;
	}
	/** `connector id`, `connector id[title]`, each with optional metadata: its id. */
	connectorStatement(out) {
		const { db, st } = this;
		const from = this.i;
		this.i++;
		this.tested(CONNECTOR_SPACE);
		this.expect(T.Space);
		const id = this.textNoTags();
		let title;
		this.tested(AFTER_FLOW_ID);
		if (this.kind() === T.SQS) {
			this.open("connector title", "`]`");
			title = this.text();
			this.closer(T.SQE);
		}
		this.tested(AFTER_TITLE);
		const data = this.kind() === T.ShapeData ? this.shapeData() : void 0;
		this.tested(LINE_END);
		if (!inKindSet(LINE_END_SET, this.kind())) this.fail(data || title ? LINE_END : [
			...LINE_END,
			T.SQS,
			T.ShapeData
		]);
		const name = id.text.trim();
		const nameRange = this.trimmed(id.range);
		const replacing = name !== "" && db.vertices.has(name) && !db.isConnector(name);
		const ast = this.ids.node(name);
		if (name !== "") st.symbol(name, "node", nameRange, db.vertices.has(name) && !replacing ? "ref" : "def");
		const sid = db.addConnector(name, title, ast, nameRange);
		if (data !== void 0 && sid !== "") db.addVertex(sid, ast, data.range, { data: data.value });
		const r = this.span(from);
		st.statement("connector", r);
		const node = {
			id: ast,
			type: "Connector",
			range: r,
			name,
			nameRange
		};
		if (title) node.title = title;
		if (data) node.dataRange = data.range;
		out.push(node);
		this.separator();
		return sid;
	}
	/** `range` without the blanks around its text. */
	trimmed(r) {
		const written = this.src.slice(r.start, r.end);
		const start = r.start + (written.length - written.trimStart().length);
		return {
			start,
			end: start + written.trim().length
		};
	}
	block(t) {
		if (t === T.Comment) this.i++;
		else if (t === T.Flow) {
			this.hint = "write a flow as `flow`, `flow id` or `flow id[title]`, with optional metadata `@{ … }`, on its own line";
			this.flowHeader();
		} else if (t === T.Global) {
			this.hint = "write `global` on its own line, and the nodes it holds on the lines after it";
			this.globalHeader();
		} else return false;
		return true;
	}
	/**
	* `flow`, `flow id`, `flow id[title]`, each of the named ones with optional metadata, then a
	* separator. A header error still opens the flow, so its `end` closes it (R-PARSE-4: one
	* error, one diagnostic) and the body stays inside it.
	*/
	flowHeader() {
		const from = this.i;
		const opener = this.range(from);
		this.i++;
		let id;
		let title;
		let data;
		let failed = false;
		try {
			this.tested(TABLES.BLOCK_HEADER);
			if (!inKindSet(LINE_END_SET, this.kind())) {
				this.expect(T.Space, ...LINE_END);
				id = this.textNoTags();
				this.tested(AFTER_FLOW_ID);
				if (this.kind() === T.SQS) {
					this.open("flow title", "`]`");
					title = this.text();
					this.closer(T.SQE);
				}
				this.tested(AFTER_TITLE);
				if (this.kind() === T.ShapeData) data = this.shapeData();
				this.tested(LINE_END);
				if (!inKindSet(LINE_END_SET, this.kind())) this.fail(data || title ? LINE_END : [
					...LINE_END,
					T.SQS,
					T.ShapeData
				]);
			}
			this.i++;
		} catch (e) {
			if (e !== STOP) throw e;
			failed = true;
		}
		this.openFrame("flow", from, opener, {
			id,
			title,
			data,
			failed
		});
		if (failed) throw STOP;
	}
	/** `global`, then a separator. */
	globalHeader() {
		const from = this.i;
		const opener = this.range(from);
		this.i++;
		let failed = false;
		try {
			this.separator();
		} catch (e) {
			if (e !== STOP) throw e;
			failed = true;
		}
		this.openFrame("global", from, opener, { failed });
		if (failed) throw STOP;
	}
	openFrame(kind, from, opener, head) {
		const { id, title, data, failed } = head;
		const { frames, maxDepth } = this;
		const start = this.start(from);
		const frame = {
			kind,
			failed,
			id,
			title,
			data,
			list: this.list,
			collect: this.collect,
			start,
			opener: {
				start: opener.start,
				end: this.i > from ? this.tokEnd(this.i - 1) : opener.end
			},
			span: this.st.beginStatement(kind, start),
			children: [],
			outer: this.body
		};
		if (kind === "flow") {
			const k = this.kind(this.i - 1);
			if (inKindSet(LINE_END_SET, k) && this.i - 1 > from) frame.opener.end = this.tokEnd(this.i - 2);
		} else frame.opener = opener;
		frames.push(frame);
		this.list = [];
		this.collect = true;
		this.body = frame.children;
		if (frames.length === maxDepth + 1) this.st.diagnostics.error(LIMIT_CODES.maxDepth, `Flows are nested ${frames.length} deep here, over the limit of ${maxDepth}. The limit is set by the page or app that renders the diagram.`, frame.opener);
	}
	closeFrame(frame, end) {
		const { db, st, ids } = this;
		st.endStatement(frame.span, end);
		let item;
		if (frame.kind === "global") {
			db.addGlobal(this.list);
			const node = {
				id: ids.statement("global"),
				type: "Global",
				range: {
					start: frame.start,
					end
				},
				children: frame.children
			};
			frame.outer.push(node);
		} else item = this.closeFlow(frame, end);
		this.body = frame.outer;
		this.list = frame.list;
		this.collect = frame.collect;
		if (this.collect && item !== void 0) this.list.push(item);
	}
	closeFlow(frame, end) {
		const { db, st, ids } = this;
		let opening;
		const title = frame.id === void 0 ? void 0 : frame.title ?? {
			text: "",
			type: "text",
			range: frame.opener
		};
		const fid = db.addFlow({
			id: frame.id,
			list: this.list,
			title,
			opener: frame.opener,
			astFor: (name) => opening = ids.subgraph(name)
		});
		if (frame.id) st.symbol(fid, "subgraph", this.trimmed(frame.id.range), "def");
		if (frame.data) db.addVertex(fid, opening ?? ids.subgraph(fid), frame.data.range, { data: frame.data.value });
		const flow = db.flow(fid);
		const node = {
			id: opening ?? flow?.ast ?? ids.subgraph(fid),
			type: "Flow",
			range: {
				start: frame.start,
				end
			},
			name: fid,
			openerRange: frame.opener,
			children: frame.children
		};
		if (frame.title) node.title = frame.title;
		if (frame.data) node.dataRange = frame.data.range;
		frame.outer.push(node);
		return fid;
	}
	closeOpenBlocks() {
		const { frames, st, src } = this;
		while (frames.length > 0) {
			const frame = frames[frames.length - 1];
			if (!frame.failed) st.diagnostics.error("UNCLOSED_BLOCK", `Unclosed ${frame.kind}: this \`${frame.kind}\` has no \`end\`. Add \`end\` to close it.`, frame.opener, eofNote(src));
			frames.pop();
			this.closeFrame(frame, src.length);
		}
	}
	/** `end`: closes the innermost flow or global block. */
	closeEnd() {
		const frame = this.frames.pop();
		if (frame !== void 0) {
			this.i++;
			this.closeFrame(frame, this.tokEnd(this.i - 1));
			return;
		}
		const at = this.start(this.i);
		this.st.diagnostics.error("UNEXPECTED_END", "Unexpected `end`: there is no open `flow` or `global` to close. Remove it, or add a `flow` above.", {
			start: at,
			end: at + 3
		});
		this.i++;
		throw STOP;
	}
	/** v12's direction state has no comment rule: `agentflow %% …` is a lexical error. */
	notDirection(w) {
		if (!this.src.startsWith("%%", w)) return;
		this.st.diagnostics.error("HEADER_COMMENT", "A comment cannot follow `agentflow` on its line unless a direction comes first: put the comment on its own line, or write `agentflow TB %% …`.", {
			start: w,
			end: this.lineBreakAfter(w)
		}, { expected: TABLES.EXPECTED.names([T.Dir, T.NoDir]) });
		throw STOP;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D176, D178): vertex and
* connector texts, edge texts and flow titles, as written. Tooltips, URLs and the front-matter
* title (plain text, as v12's `insertTitle` drew it) are not labels.
*/
function agentflowLabels(model) {
	return [
		...model.vertices.map((v) => v.text),
		...model.edges.map((e) => e.text),
		...model.flows.map((f) => f.title)
	];
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/render/shapes.js
/** v12's card trimmings' paint (`collapsedGroup.ts`, `styles.ts`); their geometry is the layout's. */
const CARD_PAINT = {
	dash: "3, 3",
	lineWidth: .75,
	dotOpacity: .5
};
/** The shared shape's own drawer. */
const shared = (shape) => (w, W, H, outline, line, g) => sharedShape(shape).draw(w, W, H, outline, line, g.pads);
function box(w, W, H, a, rx) {
	w.outline("node", "rect", {
		x: -W / 2,
		y: -H / 2,
		width: W,
		height: H,
		rx: rx > 0 ? rx : void 0,
		...a
	});
}
const DRAW = {
	rounded: (w, W, H, outline, _line, g) => box(w, W, H, outline, cornerRadius("rounded", W, H, g)),
	"fr-rect": shared("fr-rect"),
	"lean-r": shared("lean-r"),
	diam: shared("diam"),
	"lin-doc": (w, W, H, outline, line) => {
		const x = W / 2;
		const base = H / 2 - WAVE.depth;
		const k = WAVE.control;
		wave(w, W, H, outline);
		const rx = -x + 8;
		const t = x > 0 ? Math.max(0, x - 8) / x : 0;
		lines(w, [
			rx,
			-H / 2,
			rx,
			base + 2 * k * t * (1 - t)
		], line);
	},
	hex: shared("hex"),
	collapsedGroup: (w, W, H, outline, _line, g) => w.outline("node", "rect", {
		class: "flow-collapsed",
		x: -W / 2,
		y: -H / 2,
		width: W,
		height: H,
		rx: cornerRadius("collapsedGroup", W, H, g),
		...outline
	})
};
/**
* A `W` × `H` card's trimmings (v12 collapsedGroup): the dashed separator under the label,
* painted `separator` (`flowContainerStroke`), and three dots in the indicator row, `dots`.
*/
function drawCardTrim(w, W, H, separator, dots) {
	const m = AGENTFLOW_METRICS.card;
	const sy = H / 2 - m.pad - m.row;
	w.outline("divider", "line", {
		class: "collapsed-separator",
		x1: -W / 2 + m.inset,
		y1: sy,
		x2: W / 2 - m.inset,
		y2: sy,
		"stroke-width": CARD_PAINT.lineWidth,
		"stroke-dasharray": CARD_PAINT.dash,
		...separator
	});
	for (let i = -1; i <= 1; i++) w.outline("mark", "circle", {
		class: "collapsed-indicator",
		cx: i * m.dotGap,
		cy: sy + m.row / 2,
		r: m.dot,
		opacity: CARD_PAINT.dotOpacity,
		...dots
	});
}
/** The drawer of `shape`: it draws it `W` × `H` and centred on the origin. */
const shapeDrawer = (shape) => DRAW[shape];
/**
* Whether the shape's inner line is one segment, whose zero-width box a bounding-box gradient
* can't paint (D185): it is drawn in `nodeBorder` as a colour when the outline is the gradient
* (the shared shape's `plain`: `lin-doc`).
*/
const usesPlain = (shape) => sharedShape(shape).plain === true;
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/render/paint.js
/** The paints of one render, in the order their aliases are declared. */
function paints(theme, prepared, titled) {
	const heads = arrowheads(theme);
	const node = nodePaint(theme, () => prepared.nodes.some((v) => usesPlain(v.shape)));
	const frame = prepared.groups.length > 0 ? {
		stroke: theme.outline("nodeBorder"),
		text: theme.color("titleColor")
	} : void 0;
	const card = prepared.nodes.some((v) => v.shape === "collapsedGroup") ? {
		separator: theme.color("flowContainerStroke"),
		dots: theme.color("nodeBorder")
	} : void 0;
	const border = theme.palette("borderColorArray");
	return {
		heads,
		node,
		frame,
		card,
		palette: border.length > 0 ? {
			size: border.length,
			slotOf: paletteSlots(theme)
		} : void 0,
		edgeLabel: prepared.edges.some((e) => e.label.width > 0) ? {
			fill: theme.color("agentflowEdgeLabelBackground"),
			text: theme.color("agentflowEdgeLabelColor")
		} : void 0,
		title: titled ? theme.color("textColor") : void 0
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/render/slots.js
/** Fixed slot per kind (v12 `KIND_SLOT`). */
const KIND_SLOT = {
	tool: 0,
	task: 1,
	decision: 2,
	input: 3,
	refdoc: 4,
	connector: 5,
	action: 6
};
/** Slots the kinds hold; flows cycle the ones above. */
const KIND_COUNT = 7;
/** A vertex's tint: its kind's slot, as is (v12 indexes both palettes with it). */
const kindTint = (p, kind) => p.slotOf(KIND_SLOT[kind]);
/**
* The `n`th flow's tint (v12 `containerSlot`): `7 + n mod (length − 7)`, at least one slot to
* cycle, then wrapped to the border palette's length, so a palette shorter than eight reuses a
* kind's colour; the fill reads `bkgColorArray` at that wrapped slot, as v12's rule for it did.
*/
const flowTint = (p, n) => p.slotOf((KIND_COUNT + n % Math.max(1, p.size - KIND_COUNT)) % p.size);
/**
* Each flow's number in declaration order (v12 `getData`'s container walk): a pre-order walk
* of the containment forest, roots and children in completion order (the model's), which is
* the order the author opened them in. Hidden flows are numbered too, so collapsing a flow
* recolours none after it.
*/
function flowOrder(model) {
	const children = /* @__PURE__ */ new Map();
	for (const f of model.flows) {
		if (f.parent === void 0) continue;
		let list = children.get(f.parent);
		if (!list) children.set(f.parent, list = []);
		list.push(f.id);
	}
	const order = /* @__PURE__ */ new Map();
	for (const f of model.flows) {
		if (f.parent !== void 0) continue;
		const stack = [f.id];
		while (stack.length > 0) {
			const id = stack.pop();
			if (order.has(id)) continue;
			order.set(id, order.size);
			const kids = children.get(id);
			if (kids) for (let i = kids.length - 1; i >= 0; i--) stack.push(kids[i]);
		}
	}
	for (const f of model.flows) if (!order.has(f.id)) order.set(f.id, order.size);
	return order;
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/render/render.js
/**
* Draws a laid-out agentflow through the SvgWriter (DESIGN §7), keeping v12's classes: flows as
* `g.cluster.flow-cluster` (the frame and its title), edges as `path.flowchart-link` with inline
* arrowheads, vertices as `g.node.default.af-kind-<kind>`, a collapsed flow as a `g.node` card
* (`rect.flow-collapsed`, `line.collapsed-separator`, three `circle.collapsed-indicator`), and the
* front-matter title as `text.agentflowTitleText` (D218). An animated edge's line and heads are
* in a plain `g` with its `<animate>` (D606). `data-ast` goes on each `g.node`, flow
* `g.cluster` and edge `path`; labels carry `data-id` only (D468, R-PARSE-8). Edge ends are on
* the drawn outlines already: the layout put them there (`layout/ends.ts`).
*/
/** v12's frame (`clusters.js` `flowGroup`) stroke width; its corner radius is the metrics'. */
const FRAME_WIDTH = .75;
/** v12's `.agentflowTitleText`: 18 px. */
const TITLE_SIZE = 18;
const DOTTED = "2";
/** Writes the whole `<svg>` document for a laid-out agentflow. */
function renderAgentflow(model, layout, ctx, w) {
	const prepared = layout.agentflow;
	const title = titleOf(model, layout, ctx);
	const scene = {
		w,
		layout,
		prepared,
		ctx,
		paint: paints(ctx.theme, prepared, title !== void 0),
		order: flowOrder(model)
	};
	openRoot(scene, model, title);
	const { frame, edgeLabel: labelPaint, title: ink } = scene.paint;
	if (frame) drawFrames(scene, frame);
	w.open("g", {
		class: "edgePaths",
		fill: "none",
		stroke: scene.paint.node.line,
		"stroke-width": scene.paint.node.strokeWidth,
		"stroke-linecap": "round"
	});
	for (const e of prepared.edges) drawEdge(scene, e);
	w.close();
	w.open("g", { class: "edgeLabels" });
	if (labelPaint) for (const e of prepared.edges) drawEdgeLabel(scene, e, labelPaint);
	w.close();
	const tips = new Map(model.tooltips);
	w.open("g", {
		class: "nodes",
		fill: scene.paint.node.text
	});
	for (const view of prepared.nodes) drawNode(scene, view, tips.get(view.id));
	w.close();
	if (title && ink) drawTitle(w, title, ink);
	w.close();
}
/**
* The title (D218, D652, v12 `insertTitle`): `agentflow.titleTopMargin` from its baseline up to
* the top of the layout's box, centred on it; none for an empty one.
*/
function titleOf(model, layout, ctx) {
	return placeTitle(model.title, layout.width, layout.agentflow.titleTopMargin, ctx, TITLE_SIZE);
}
/** The `<svg>` root with its title and description (R-A11Y-1). */
function openRoot({ w, layout, ctx, paint }, model, title) {
	openSvgRoot(w, ctx, {
		name: "agentflow",
		viewBox: titledViewBox(layout, title, layout.agentflow.graph.diagramPadding ?? 0),
		maxWidth: ctx.config.agentflow?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": paint.node.font,
			"font-size": paint.node.fontSize
		}
	});
}
/** A flow's tint, or a collapsed card's (its flow's), under a palette. */
function flowSlot({ paint, order }, id) {
	const n = order.get(id);
	return paint.palette && n !== void 0 ? flowTint(paint.palette, n) : void 0;
}
/**
* Each expanded flow, outermost first: v12's `flowGroup` frame (rx 10, 0.75 px, unfilled), its
* stroke `nodeBorder` and the shadow as v12's neo rule drew it, or its palette slot; the title
* `subGraphTitleMargin.top` below the frame's top (D466).
*/
function drawFrames(scene, frame) {
	const { w, layout, prepared, ctx, paint } = scene;
	const titlePad = (ctx.units ?? pxProfile).builder.titlePad;
	w.open("g", { class: "clusters" });
	for (const g of prepared.groups) {
		const box = layout.groups.get(g.id);
		if (!box) continue;
		const slot = flowSlot(scene, g.id);
		const top = box.y - box.height / 2;
		w.open("g", {
			class: "cluster flow-cluster" + cls(g.classes),
			"data-id": g.id,
			"data-ast": g.ast,
			"data-color-id": slot?.id
		});
		w.outline("group", "rect", {
			x: box.x - box.width / 2,
			y: top,
			width: box.width,
			height: box.height,
			rx: AGENTFLOW_METRICS.flowRadius,
			fill: slot?.fill ?? "none",
			stroke: slot?.stroke ?? frame.stroke,
			"stroke-width": FRAME_WIDTH,
			filter: paint.node.shadow,
			...g.style.shape
		});
		drawFrameTitle(scene, g, frame, box.title.x, top + prepared.titleMargin.top + titlePad / 2);
		w.close();
	}
	w.close();
}
function drawFrameTitle({ w, ctx }, g, frame, x, top) {
	const fill = g.style.shape.fill;
	w.label(g.label, x, top + g.label.height / 2, {
		class: "cluster-label",
		fill: fill && ctx.theme.ink(fill) || frame.text,
		...g.style.text
	});
}
function edgeClass(e, animated) {
	const edge = e.edge;
	return `flowchart-link edge-thickness-normal edge-pattern-${edge.stroke === "dotted" ? "dotted" : "solid"}${animated ? ` edge-animation-${edge.animation ?? "fast"}` : ""}${cls(edge.classes)}`;
}
/** The edge's line: its pattern, then the author's style, then an animation's dashes. */
function edgeLine(e, d, animated) {
	const dotted = e.edge.stroke === "dotted";
	return {
		class: edgeClass(e, animated),
		"data-id": e.edge.id,
		"data-ast": e.edge.ast,
		d,
		"stroke-dasharray": dotted ? DOTTED : void 0,
		"stroke-linecap": dotted && !animated ? "butt" : void 0,
		...e.style.shape,
		...animated && {
			"stroke-dasharray": "9,5",
			"stroke-dashoffset": void 0
		},
		fill: "none"
	};
}
/**
* One edge: its `path` (with `data-ast`) and its arrowhead after it. An animated edge's are in a
* plain group, since its `<animate>` needs an element to move that holds the line (D606).
*/
function drawEdge({ w, layout, paint }, e) {
	const route = layout.edges.get(e.id);
	if (!route || route.points.length < 2) return;
	const edge = e.edge;
	const path = drawEdgeRoute(w, route, e, markerTrim(e.start, paint.heads), markerTrim(e.end, paint.heads));
	const animated = edge.animate === true || edge.animation !== void 0;
	if (animated) {
		w.open("g");
		animateEdge(w, edge);
	}
	w.outline("edge", "path", edgeLine(e, path.d, animated));
	const headPaint = {
		fill: e.style.shape.stroke ?? paint.node.arrow,
		opacity: e.style.shape.opacity,
		"fill-opacity": e.style.shape["stroke-opacity"]
	};
	const start = {
		x: path.sx,
		y: path.sy,
		dx: path.sdx,
		dy: path.sdy
	};
	marker(w, e.start, start, headPaint, paint.heads, true);
	const end = {
		x: path.ex,
		y: path.ey,
		dx: path.edx,
		dy: path.edy
	};
	marker(w, e.end, end, headPaint, paint.heads, true);
	if (animated) w.close();
}
/** An edge's label as a tag, bordered in the edge's own stroke (D626, D627). */
function drawEdgeLabel({ w, layout, ctx, paint: { node } }, e, paint) {
	const at = layout.edges.get(e.id)?.label;
	if (!at || e.label.width === 0) return;
	edgeLabel(w, e.label, at, e.edge.id, {
		fill: paint.fill,
		stroke: e.style.shape.stroke ?? node.line,
		text: {
			fill: paint.text,
			...e.style.text
		},
		patch: (ctx.units ?? pxProfile).builder.labelPatch
	});
}
/** A vertex's kind tint or a card's flow tint, under a palette. */
function nodeTint(scene, view) {
	if (view.shape === "collapsedGroup") return flowSlot(scene, view.id);
	const palette = scene.paint.palette;
	return palette && view.vertex ? kindTint(palette, view.vertex.kind) : void 0;
}
/** The vertex's `click` URL when it passes the link check, else undefined (with a warning). */
function linkOf(ctx, view) {
	const url = view.vertex?.link;
	if (url === void 0) return void 0;
	return checkUrl(url, {
		securityLevel: ctx.securityLevel,
		linkSchemes: ctx.linkSchemes,
		warn: (warning) => ctx.warn(warning)
	});
}
/** The outline's paint: the slot over the theme's, the author's style last. */
function outlinePaint({ paint }, view, slot) {
	return {
		fill: slot?.fill ?? paint.node.fill,
		stroke: slot?.stroke ?? paint.node.stroke,
		"stroke-width": paint.node.strokeWidth,
		filter: paint.node.shadow,
		...view.style.shape
	};
}
/** Inner lines follow the outline; the refdoc's rule is plain under the gradient (D185). */
function linePaint({ paint }, view, outline) {
	const line = {
		stroke: outline.stroke,
		"stroke-width": outline["stroke-width"]
	};
	return plainLine(paint.node, line, usesPlain(view.shape));
}
/** A vertex (`g.node.default.af-kind-<kind>`) or a collapsed flow's card (`g.node`). */
function drawNode(scene, view, tip) {
	const { w, layout, prepared, ctx, paint } = scene;
	const box = layout.nodes.get(view.id);
	if (!box) return;
	const v = view.vertex;
	const isCard = view.shape === "collapsedGroup";
	const slot = nodeTint(scene, view);
	w.open("g", {
		class: (isCard ? "node" : `node default af-kind-${v?.kind ?? "task"}`) + cls(view.classes),
		"data-id": view.id,
		"data-ast": view.ast,
		"data-color-id": isCard ? slot?.id : void 0,
		transform: translate(box.x, box.y)
	});
	if (tip) textElement(w, "title", tip);
	const href = linkOf(ctx, view);
	if (href) w.open("a", {
		href,
		target: checkLinkTarget(v?.linkTarget, (warning) => ctx.warn(warning))
	});
	const outline = outlinePaint(scene, view, slot);
	const line = linePaint(scene, view, outline);
	const drawn = grownBox({
		width: view.w,
		height: view.h
	}, box);
	shapeDrawer(view.shape)(w, drawn.width, drawn.height, outline, line, prepared.geometry);
	if (isCard && paint.card) {
		const separator = { stroke: paint.card.separator };
		const dots = {
			fill: paint.card.dots,
			filter: paint.node.shadow
		};
		drawCardTrim(w, drawn.width, drawn.height, separator, dots);
	}
	const fill = view.style.shape.fill;
	w.label(view.label, 0, view.dy, {
		fill: fill ? ctx.theme.ink(fill) : void 0,
		...view.style.text
	});
	if (href) w.close();
	w.close();
}
function drawTitle(w, title, fill) {
	w.label(title.label, title.x, title.y, {
		class: "agentflowTitleText",
		fill,
		"font-size": TITLE_SIZE
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/theme/generated/variables.js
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
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/theme/table.js
/**
* Agentflow's theme table (`DiagramPlugin.theme`, D331; `v13/docs/agents/runs/414/CONTRACT.md`):
* `flowContainerStroke` is `secondaryBorderColor` in every theme, as v12 derived it in each of
* its eleven theme files. An author's `flowContainerStroke` (flat) still wins.
*/
const theme = {
	vars: /* @__PURE__ */ table("flowContainerStroke afc color - agentflowEdgeLabelBackground aeb color - agentflowEdgeLabelColor ael color -"),
	rules: { light: {
		flowContainerStroke: "secondaryBorderColor",
		agentflowEdgeLabelBackground: "edgeLabelBackground",
		agentflowEdgeLabelColor: "contrast(agentflowEdgeLabelBackground, textColor, contrast(agentflowEdgeLabelBackground, #000000, #ffffff))"
	} }
};
// node_modules/.pnpm/@mermaid-js+diagram-agentflow@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-agentflow/dist/plugin.js
/** The pipeline's limits, or the ones the integrator config implies (`maxEdges`). */
const limits = (ctx) => ctx.limits ?? resolveLimits(ctx.config);
/**
* The agentflow plugin (DESIGN §12.1, spec #523): `layoutKind: 'graph'`, laid out by the
* engine `layout` config names (D171). `parse` takes the whole source and maps the config keys
* it honours (D466: `flowchart.inheritDir`; `maxTextSize`) and the integrator's limits
* (R-SEC-5) to parse options; `claims` silences `CALLBACK_IGNORED` when the interactions plugin
* binds `click … callback` (D105). `labels` hands every label to core's label layout, which
* typesets math with the math plugin and warns `MATH_NOT_RENDERED` without it (D176). `render`
* writes the whole `<svg>` document; `theme` is the diagram's own table (D331). `configDefaults`
* are the `agentflow` section's generated defaults; the manifest in package.json gives the
* registry row (#550). Text output (`format: 'ascii'`) is the lazily loaded `./ascii` entry
* (#551, D469): the pipeline lays out in cells through this `layout`, then calls its hook.
*/
const agentflow = {
	id: "agentflow",
	formats: ["svg", "ascii"],
	layoutKind: "graph",
	configDefaults: agentflowConfigDefaults,
	theme,
	detector: detectAgentflow,
	parse: (text, ctx) => {
		const caps = limits(ctx);
		const maxTextSize = ctx.config.maxTextSize;
		return parseAgentflow(text, {
			preprocessed: ctx.preprocessed,
			maxEdges: caps.maxEdges,
			maxNodes: caps.maxNodes,
			maxDepth: caps.maxDepth,
			inheritDir: ctx.config.flowchart?.inheritDir === true,
			...typeof maxTextSize === "number" ? { maxTextSize } : {},
			claims: ctx.claims
		});
	},
	labels: agentflowLabels,
	layout: (model, ctx) => layoutAgentflow(model, ctx),
	render: (model, layout, ctx, w) => renderAgentflow(model, layout, ctx, w)
};
export { agentflow };
