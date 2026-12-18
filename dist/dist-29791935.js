import { n as layoutForUnits, t as cellLayout } from "./cell-layout-b898d53a.js";
import { d as resolveLimits, o as checkDepth, s as checkLimit } from "./limits-ae4e8715.js";
import { _ as ARCHITECTURE_SELF_PARENT, a as readArchitectureLabel, b as WARNING_NAMES, c as ARCHITECTURE_ALIGN_REPEAT, d as ARCHITECTURE_DUPLICATE_ID, f as ARCHITECTURE_EDGE_NOT_DRAWN, g as ARCHITECTURE_PARENT_NOT_GROUP, h as ARCHITECTURE_GROUP_EDGE_UNGROUPED, i as architectureConfigDefaults, l as ARCHITECTURE_ALIGN_SHORT, m as ARCHITECTURE_GROUP_EDGE_SAME_GROUP, o as architectureLayoutEngine, p as ARCHITECTURE_GROUP_EDGE_END, r as ARCHITECTURE_METRICS, s as ARCHITECTURE_ALIGN_MEMBER, t as layoutArchitecture, u as ARCHITECTURE_ARROW_SHRUNK, v as ARCHITECTURE_UNKNOWN_ID, y as ARCHITECTURE_UNKNOWN_PARENT } from "./layout-a8833162.js";
import { a as transforms, i as scale, o as translate, r as rotate } from "./path-ffe3e0d9.js";
import { r as writeFragment } from "./writer-da0da626.js";
import { r as layoutLabel } from "./markdown-warning-040546e1.js";
import { t as truncateLineWithEllipsis } from "./ellipsis-3c0be695.js";
import { c as checkColor } from "./style-6f851805.js";
import { n as unknownIcon } from "./unknown-icon-473b5e31.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { i as formatExpected } from "./diagnostics-03673152.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { a as textValue, c as withoutIndent, d as idEnd, f as isBreak, i as textStatements, l as RuleLexer, n as accessibilityAsName, r as textProbeMode, t as TITLE_STATEMENT } from "./rule-text-7fcea05e.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { r as STOP } from "./support-37177b07.js";
import { a as isWord, t as isBlank } from "./word-space-9a1d88ed.js";
import { a as stringValue } from "./common-values-dd46cd35.js";
import { s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/render/builtins.js
/**
* Architecture's seven built-in icons (D505) as package constants: v12's `architectureIcons.ts`
* (`#087ebf` squares with white strokes, the same in every theme, D152) and its `unknownIcon`
* (`@mermaid-js/shared/svg/unknown-icon`, which treeView draws too), each element as v12 wrote it, its `style` written as presentation
* attributes and its `id`/`data-name` dropped (they would repeat on a page). They are drawn in
* v12's 80 px icon square (`ART_SIZE`, the art's own, whatever the schema default) and scaled to
* the document's `iconSize`.
*
* Icon art, not layout: the literal gate (`conformance/src/architecture/layout-literals.spec.ts`)
* exempts this file, as it does the metrics table.
*/
/** v12's pack, whose names a name without one resolves in (`fallbackPrefix`). */
const BUILTIN_PACK = "mermaid-architecture";
const SIDE = 80;
/** v12's icon square and its white strokes; text icons are white too (D506). */
const BLUE = checkColor("#087ebf");
const WHITE = checkColor("#fff");
/** Path data written here, in v12's own (relative) form: package constants, never input. */
const d = (data) => data;
/** `fill: none; stroke: #fff; stroke-miterlimit: 10; stroke-width: 2px`. */
const LINE = {
	fill: "none",
	stroke: WHITE,
	"stroke-miterlimit": 10,
	"stroke-width": 2
};
/** The same without its width (the server's slot outlines). */
const THIN = {
	fill: "none",
	stroke: WHITE,
	"stroke-miterlimit": 10
};
/** `fill: #fff; stroke-width: 0px`. */
const SOLID = {
	fill: WHITE,
	"stroke-width": 0
};
/** `fill: #fff; stroke: #fff; stroke-miterlimit: 10`. */
const DOT = {
	fill: WHITE,
	stroke: WHITE,
	"stroke-miterlimit": 10
};
const el = (tag, attrs, children) => children ? {
	tag,
	attrs,
	children
} : {
	tag,
	attrs
};
const path = (data, paint) => el("path", {
	d: d(data),
	...paint
});
const line = (x1, y1, x2, y2) => el("line", {
	x1,
	y1,
	x2,
	y2,
	...LINE
});
const ellipse = (cx, cy, rx, ry, paint = LINE) => el("ellipse", {
	cx,
	cy,
	rx,
	ry,
	...paint
});
/** v12's `wrapIcon`: the blue square under the glyph. */
const wrap = (glyph) => el("g", {}, [el("rect", {
	width: SIDE,
	height: SIDE,
	fill: BLUE,
	"stroke-width": 0
}), ...glyph]);
/** The database's arcs (v12 `database`), top to bottom of the stack. */
const arc = (y) => path(`m20,${y}c0,3.94,8.95,7.14,20,7.14s20-3.2,20-7.14`, LINE);
/** One of the server's three slots: its handle, then its three lights. */
const slot = (y) => {
	const handle = `m56.25,${y}c0,.27-.45.5-1,.5h-10.5c-.55,0-1-.23-1-.5s.45-.5,1-.5h10.5c.55,0,1,.23,1,.5Z`;
	return el("g", {}, [path(handle, SOLID), path(handle, THIN)]);
};
const lights = (y) => el("g", {}, [
	32.5,
	27.5,
	22.5
].map((cx) => el("circle", {
	cx,
	cy: y,
	r: .75,
	...DOT
})));
let builtins;
/** v12's seven icons, built once. */
function builtinIcons() {
	if (builtins) return builtins;
	builtins = /* @__PURE__ */ new Map([
		["database", wrap([
			arc("57.86"),
			arc("45.95"),
			arc("34.05"),
			ellipse(40, 22.14, 20, 7.14),
			line(20, 57.86, 20, 22.14),
			line(60, 57.86, 60, 22.14)
		])],
		["server", wrap([
			el("rect", {
				x: 17.5,
				y: 17.5,
				width: 45,
				height: 45,
				rx: 2,
				ry: 2,
				...LINE
			}),
			line(17.5, 32.5, 62.5, 32.5),
			line(17.5, 47.5, 62.5, 47.5),
			slot(25),
			slot(40),
			slot(55),
			lights(25),
			lights(40),
			lights(55)
		])],
		["disk", wrap([
			el("rect", {
				x: 20,
				y: 15,
				width: 40,
				height: 50,
				rx: 1,
				ry: 1,
				...LINE
			}),
			ellipse(24, 19.17, .8, .83),
			ellipse(56, 19.17, .8, .83),
			ellipse(24, 60.83, .8, .83),
			ellipse(56, 60.83, .8, .83),
			ellipse(40, 33.75, 14, 14.58),
			ellipse(40, 33.75, 4, 4.17, {
				...DOT,
				"stroke-width": 2
			}),
			path("m37.51,42.52l-4.83,13.22c-.26.71-1.1,1.02-1.76.64l-4.18-2.42c-.66-.38-.81-1.26-.33-1.84l9.01-10.8c.88-1.05,2.56-.08,2.09,1.2Z", SOLID)
		])],
		["internet", wrap([
			el("circle", {
				cx: 40,
				cy: 40,
				r: 22.5,
				...LINE
			}),
			line(40, 17.5, 40, 62.5),
			line(17.5, 40, 62.5, 40),
			path("m39.99,17.51c-15.28,11.1-15.28,33.88,0,44.98", LINE),
			path("m40.01,17.51c15.28,11.1,15.28,33.88,0,44.98", LINE),
			line(19.75, 30.1, 60.25, 30.1),
			line(19.75, 49.9, 60.25, 49.9)
		])],
		["cloud", wrap([path("m65,47.5c0,2.76-2.24,5-5,5H20c-2.76,0-5-2.24-5-5,0-1.87,1.03-3.51,2.56-4.36-.04-.21-.06-.42-.06-.64,0-2.6,2.48-4.74,5.65-4.97,1.65-4.51,6.34-7.76,11.85-7.76.86,0,1.69.08,2.5.23,2.09-1.57,4.69-2.5,7.5-2.5,6.1,0,11.19,4.38,12.28,10.17,2.14.56,3.72,2.51,3.72,4.83,0,.03,0,.07-.01.1,2.29.46,4.01,2.48,4.01,4.9Z", LINE)])],
		["unknown", unknownIcon()],
		["blank", wrap([])]
	]);
	return builtins;
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/render/assets.js
const ICON_NOT_RENDERED = "ICON_NOT_RENDERED";
const { listed: LISTED, longest: LONGEST } = WARNING_NAMES;
/** The built-in `name` names, written bare or with v12's own pack; undefined for any other. */
function builtin(name) {
	const icons = builtinIcons();
	const bare = name.startsWith(`mermaid-architecture:`) ? name.slice(21) : name;
	return icons.get(bare);
}
/** Whether `name` is one of the seven built-ins (D505): no extension is asked for it. */
function isBuiltinIcon(name) {
	return builtin(name) !== void 0;
}
/** Writes `icon` (drawn in v12's square) in a `size` square with its corner at `at`. */
function drawArt(w, icon, size, at) {
	const k = size / 80;
	const parts = [];
	if (at.x !== 0 || at.y !== 0) parts.push(translate(at.x, at.y));
	if (k !== 1) parts.push(scale(k));
	writeFragment(w, parts.length === 0 ? icon : {
		...icon,
		attrs: {
			...icon.attrs,
			transform: transforms(...parts)
		}
	});
}
const drawNamed = (w, name, size, at) => drawArt(w, builtinIcons().get(name), size, at);
/**
* Draws the icon `name` in a `size` square with its corner at `at`: a built-in, the extension's
* glyph, nothing while its pack loads (D299), or v12's `?` square. True when it drew the `?` for
* a name no extension warned about (the render's one `ICON_NOT_RENDERED` lists it).
*/
function drawIcon(w, ctx, name, size, at) {
	const own = builtin(name);
	if (own) {
		drawArt(w, own, size, at);
		return false;
	}
	const glyph = ctx.icon?.(name, size, {
		fallbackPrefix: BUILTIN_PACK,
		pending: true
	});
	if (glyph === "pending") return false;
	if (glyph) {
		w.open("g", { transform: translate(at.x, at.y) });
		writeFragment(w, glyph);
		w.close();
		return false;
	}
	drawNamed(w, "unknown", size, at);
	return glyph !== null;
}
/**
* `names` for a warning (`WARNING_NAMES`): the first few quoted, each cut to its longest, then
* "and n more".
*/
function listNames(names) {
	const quoted = names.slice(0, LISTED).map((n) => JSON.stringify(n.slice(0, LONGEST))).join(", ");
	return names.length > LISTED ? `${quoted} and ${String(names.length - LISTED)} more` : quoted;
}
/**
* The render's one `ICON_NOT_RENDERED` (D291, D505) for the names drawn as v12's `?` that no
* extension warned about, each once, through the inline providers' deduplicating `warn` when
* there are any.
*/
function iconsNotRendered(ctx, drawn) {
	const names = [...new Set(drawn)];
	const warning = {
		code: ICON_NOT_RENDERED,
		message: `Icons not rendered: ${listNames(names)}. Architecture draws database, server, disk, internet, cloud, blank and unknown itself; any other icon needs an icons extension with its pack (logos:aws or logos-aws). Each is drawn as a "?" square.`
	};
	if (ctx.inline) ctx.inline.warn(warning);
	else ctx.warn(warning);
}
/**
* Where each line of `label` ends, down from its top: `lineHeight` apart, or as far as an inline
* box grew a line (core's `grownBaselines`: a line is as tall as its tallest box above and below
* the baseline).
*/
function lineBottoms(label) {
	const { baselines, baseline, lineHeight } = label;
	return label.lines.map((line, i) => {
		if (!baselines) return (i + 1) * lineHeight;
		let below = lineHeight - baseline;
		for (const r of line) if (r.kind === "box") below = Math.max(below, r.height - r.baseline);
		return baselines[i] + below;
	});
}
/**
* A text icon's text (D506): laid out as a label wrapped to the square less v12's 1 px margin,
* cut to the lines whose real height fits (v12's `-webkit-line-clamp`) and to the width, the last
* kept line ending in an ellipsis where anything was cut. Undefined when not one line fits.
*/
function fitTextIcon(text, markdown, sizes, font, ctx) {
	const room = sizes.iconSize - 2 * sizes.iconTextMargin;
	if (!(room > 0)) return void 0;
	const source = readArchitectureLabel(text, markdown, ctx);
	const label = layoutLabel(source.text, font, room, ctx.measurer, {
		...source,
		inline: ctx.inline,
		role: "node"
	});
	const bottoms = lineBottoms(label);
	let most = 0;
	while (most < bottoms.length && bottoms[most] <= room) most++;
	if (most < 1) return void 0;
	const cut = label.lines.length > most;
	if (!cut && label.width <= room) return label;
	const lines = [];
	const widths = [];
	const indents = [];
	for (let i = 0; i < most; i++) {
		let runs = label.lines[i];
		let width = label.widths[i];
		if (width > room || cut && i === most - 1) [runs, width] = truncateLineWithEllipsis(runs, room, font, ctx.measurer, { allowEmpty: false });
		lines.push(runs);
		widths.push(width);
		indents.push(label.indents[i] ?? 0);
	}
	return {
		...label,
		lines,
		widths,
		indents,
		width: Math.max(0, ...widths),
		height: bottoms[most - 1],
		...label.baselines ? { baselines: label.baselines.slice(0, most) } : {}
	};
}
/** Writes a text icon: the `blank` square with the fitted text centred in it, in white. */
function drawTextIcon(w, label, size, at) {
	drawNamed(w, "blank", size, at);
	if (label) w.label(label, at.x + size / 2, at.y + size / 2, {
		class: "node-icon-text",
		fill: WHITE
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/icons.js
function architectureIcons(model) {
	const names = /* @__PURE__ */ new Set();
	for (const item of [...model.groups, ...model.services]) if (item.icon !== void 0 && !isBuiltinIcon(item.icon)) names.add(item.icon);
	return [...names].map((name) => ({
		name,
		fallbackPrefix: BUILTIN_PACK
	}));
}
/** Every text the layout and renderer hand to core's label layout (D176, D178). */
function architectureLabels(model) {
	const out = [];
	for (const g of model.groups) if (g.title !== void 0) out.push(g.title);
	for (const s of model.services) {
		if (s.title !== void 0) out.push(s.title);
		if (s.iconText) out.push(s.iconText);
	}
	for (const e of model.edges) if (e.title !== void 0) out.push(e.title);
	return out;
}
const T = {
	/** The `architecture-beta` header keyword. No boundary, but a longer ID wins over it. */
	ArchitectureBeta: 16,
	/** The `junction` keyword. Like every word keyword, a longer ID wins over it. */
	Junction: 17,
	Service: 18,
	Column: 19,
	Group: 20,
	Align: 21,
	Row: 22,
	/** `--`, unless a YAML block starts there. */
	DashDash: 23,
	In: 24,
	Colon: 25,
	/** `-` that starts no `--` or YAML block (the ends of `-[label]-`). */
	Dash: 26,
	/** `L`, `R`, `T` or `B` (ARROW_DIRECTION), even at the start of a name (`Backend`). */
	Direction: 27,
	/** `{group}` (ARROW_GROUP). */
	ArrowGroup: 28,
	/** `<` or `>` (ARROW_INTO). */
	ArrowInto: 29,
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
	AccDescr: 30,
	/** `accTitle: …` to `%%` or the line end, with the blanks before it. */
	AccTitle: 31,
	/** `title …` to `%%` or the line end (or `title` alone), with the blanks before it. */
	Title: 32,
	/** A `"…"` or `'…'` string; `\` escapes any character but a line end (a text icon). */
	String: 33,
	/** `[\w]([-\w]*\w)?`, ASCII only. */
	Id: 34,
	/** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
	Yaml: 35,
	/** `(` `[\w:-]+` `)` (ARCH_ICON). */
	Icon: 36,
	/** `[` a quoted string, or a run with no bracket or line break, `]` (ARCH_TITLE). */
	Label: 37,
	/**
	* The `architecture` header keyword (D812), as the first word of the text only: after it the
	* word is an {@link T.Id}, as in v12 (D902). No boundary, but a longer ID wins over it.
	*/
	Architecture: 38
};
/**
* The word keywords, in longest-first order (`architecture-beta` before `architecture`, as
* `RuleLexer.keywordOrId` checks in order); each gives way to an ID that matches longer
* (`architectures`, `architecture-betax`, `services`, `rows`, `inx`), never to one of equal length.
*/
const KEYWORDS = [
	["architecture-beta", T.ArchitectureBeta],
	["architecture", T.Architecture],
	["junction", T.Junction],
	["service", T.Service],
	["column", T.Column],
	["group", T.Group],
	["align", T.Align],
	["row", T.Row],
	["in", T.In]
];
/**
* Trivia for the architecture parser: the shared trivia kinds and {@link T.Yaml}. In-text `%%`
* comments are `Kind.Comment` and `%%{…}%%` directives `Kind.Directive`, like the spans v12
* removed before lexing.
*/
const ARCHITECTURE_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml);
T.ArchitectureBeta, T.Architecture, T.Junction, T.Service, T.Column, T.Group, T.Align, T.Row, T.DashDash, T.In, T.Colon, T.Dash, T.Direction, T.ArrowGroup, T.ArrowInto, T.AccDescr, T.AccTitle, T.Title, T.String, T.Id, Kind.Newline, T.Yaml, Kind.Directive, Kind.Comment, T.Icon, T.Label, Kind.Error;
/**
* `title …`, `accTitle: …` and `accDescr …` by token kind: what the parser (statements, AST
* ids, probe modes) and hover (only the keyword is hovered) read.
*/
const TEXT_STATEMENTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/parser/lexer.js
/**
* Architecture lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`,
* built from `architecture.langium`, `arch.langium` and `common.langium`), in its order, as
* dumped from the 2.0.1 runtime (parser-method §1, D213):
*
*   architecture-beta, architecture (D812; the first word only, D902), junction, service, column, group, align, row, `--`,
*   in, `:`, `-`, ARROW_DIRECTION, ARROW_GROUP, ARROW_INTO, ACC_DESCR, ACC_TITLE, TITLE, STRING,
*   ID, NEWLINE, WHITESPACE (skipped), YAML, DIRECTIVE, SINGLE_LINE_COMMENT (hidden), ARCH_ICON,
*   ARCH_TITLE.
*
* Chevrotain facts it reproduces: the first rule in order wins, except that the word keywords
* have ID as their longer alternative (`architectures`, `services`, `rows` and
* `architecture-betax` are names, `row` and `in` are keywords, and so is `architecture` as the
* first word of the text: after it, it is the name v12 lexed, D902) and `--` and `-`
* have YAML (a `---` block wins over them).
* ARROW_DIRECTION has none and comes before ID, so a name that starts with a capital `L`, `R`,
* `T` or `B` splits (`Backend` is `B` then the name `ackend`); so does one that starts with
* `title` (TITLE has no boundary). The header needs no boundary either: a statement may
* follow it on its line. ACC_DESCR, ACC_TITLE and TITLE come before WHITESPACE and start
* `[\t ]*`, so they take the blanks before them (`service titlex` is `service`, ` title`, `x`).
* A regex backtracks inside a rule; `\w`, `\s` and `\S` are JS's (ASCII `\w`, so `héllo` is an
* error outside a label); `[^\n\r]` stops at LF and CR only. Where no rule matches it writes
* one `Error` token over the characters up to the next offset where one does, as Chevrotain
* skips them.
*
* Like radar's lexer it lexes the text v12 lexed (pitfall 1): the source view
* ({@link sourceView}) cuts the comment lines, directives and dropped `;` v12 removed, and marks
* the tag quotes it turned into `'`; every token maps back to its range in the source, which is
* never rewritten, and each removed span is a trivia token in source order. v12 turned CRLF and
* CR into LF; here a CRLF is one line break and a lone CR is one, as LF would be.
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5): v12's ACC_DESCR is quadratic on
* lines of unclosed `accDescr {` (each rescans to the end for a `}`), and a quoted label or
* string that is never closed rescans to the end from every quote; here a string, `}`, YAML or
* directive scan that failed is not repeated for a start it covered, and a label's run stops
* at the next bracket.
*/
const ARROW_GROUP = "{group}";
/** ARROW_DIRECTION's characters: `L`, `R`, `T`, `B`. */
const isDirection = (c) => c === 76 || c === 82 || c === 84 || c === 66;
/** ARCH_ICON's `[\w-:]`. */
const isIconChar = (c) => isWord(c) || c === 45 || c === 58;
/** About one token per four characters of architecture text. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	string: T.String,
	yaml: T.Yaml,
	charsPerToken: 4
};
/**
* Lex the architecture body `src[from…]`. `view` comes from {@link sourceView} (default options:
* v12's architecture ran every shared rewrite).
*/
function lex(src, from, view) {
	return new ArchitectureLexer(src, from, view, OPTIONS).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var ArchitectureLexer = class extends RuleLexer {
	/**
	* Whether anything but line breaks, blanks and trivia was scanned (an unmatched character
	* counts): only before that is `architecture` the header (D902).
	*/
	started = false;
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const c = this.text.charCodeAt(p);
		let e = this.keywords(p, c);
		if (e < 0 && isDirection(c)) e = this.match(T.Direction, p + 1);
		if (e < 0 && c === 123 && this.text.startsWith(ARROW_GROUP, p)) e = this.match(T.ArrowGroup, p + 7);
		if (e < 0 && (c === 60 || c === 62)) e = this.match(T.ArrowInto, p + 1);
		if (e < 0) e = this.accessibility(p);
		if (e < 0) e = this.common(p, c);
		if (e < 0 && c === 40) e = this.icon(p);
		if (e < 0 && c === 91) e = this.label(p);
		if (e < 0 || !this.blank()) this.started = true;
		return e;
	}
	/** Whether the last match is a line break, blanks or trivia: what may come before the header. */
	blank() {
		const k = this.kind;
		return k === -1 || k === Kind.Newline || ARCHITECTURE_TRIVIA[k] === 1;
	}
	/** `common`'s rules after TITLE: STRING, ID, NEWLINE, WHITESPACE, DIRECTIVE, comments. */
	common(p, c) {
		let e = -1;
		if (c === 34 || c === 39) e = this.string(p, c);
		if (e < 0 && isWord(c)) e = this.match(T.Id, idEnd(this.text, this.n, p));
		if (e < 0 && isBreak(c)) e = this.match(Kind.Newline, p + this.newline(p));
		if (e < 0 && isBlank(c)) e = this.match(-1, this.blanks(p));
		if (e < 0 && c === 37 && this.text.charCodeAt(p + 1) === 37) e = this.directiveOrComment(p);
		return e;
	}
	/**
	* The keywords: the word keywords, each of which gives way to an ID that matches longer
	* (Chevrotain's `LONGER_ALT`); `--` and `-`, which give way to a YAML block; `:`.
	*/
	keywords(p, c) {
		if (c === 45) {
			const e = this.yaml(p);
			if (e >= 0) return e;
			return this.text.charCodeAt(p + 1) === 45 ? this.match(T.DashDash, p + 2) : this.match(T.Dash, p + 1);
		}
		if (c === 58) return this.match(T.Colon, p + 1);
		const e = this.keywordOrId(p, KEYWORDS, T.Id);
		if (e >= 0 && this.kind === T.Architecture && this.started) return this.match(T.Id, e);
		return e;
	}
	/** ARCH_ICON: `\([\w-:]+\)`. */
	icon(p) {
		const { text, n } = this;
		let j = p + 1;
		while (j < n && isIconChar(text.charCodeAt(j))) j++;
		return j > p + 1 && text.charCodeAt(j) === 41 ? this.match(T.Icon, j + 1) : -1;
	}
	/**
	* ARCH_TITLE: `\[(?:"([^"\\]|\\.)*"|'([^'\\]|\\.)*'|[^\[\]\r\n]+)\]`. A quoted form needs
	* the `]` right after its closing quote (it may hold brackets and line breaks); else the
	* regex backtracks to the run, which ends at the first bracket or line break, and needs
	* that to be `]`. A run stops at the next `[`, so the runs of two starts never overlap.
	*/
	label(p) {
		const { text, n } = this;
		const q = p + 1;
		const c = text.charCodeAt(q);
		if (c === 34 || c === 39) {
			const e = this.string(q, c);
			if (e >= 0 && text.charCodeAt(e) === 93) return this.match(T.Label, e + 1);
		}
		let j = q;
		while (j < n) {
			const d = text.charCodeAt(j);
			if (d === 91 || d === 93 || isBreak(d)) break;
			j++;
		}
		return j > q && text.charCodeAt(j) === 93 ? this.match(T.Label, j + 1) : -1;
	}
	/**
	* The length of the line break at `q` (`\r?\n` or a lone CR, which v12 read as LF), or 0. A
	* CR that ends the source is one break on its own, not a CRLF with the appended line break.
	*/
	newline(q) {
		return this.newlineInSource(q);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/parser/convert.js
/** ARCH_ICON, `(name)`: `input.replace(/[()]/g, '').trim()`; only the outer two can be there. */
function iconValue(image) {
	return image.slice(1, -1);
}
/**
* ARCH_TITLE, `[…]`: the brackets off and trimmed; then, when it starts and ends with the same
* quote, those off (a lone `"` too) and `\"` and `\'` unescaped; trimmed again. Ported line for
* line, so JS's `trim()` (which takes Unicode blanks) and the lone-quote case stay v12's.
*/
function labelValue(image) {
	let result = image.slice(1, -1).trim();
	if (result.startsWith("\"") && result.endsWith("\"") || result.startsWith("'") && result.endsWith("'")) result = result.slice(1, -1).replace(/\\"/g, "\"").replace(/\\'/g, "'");
	return result.trim();
}
const RE_MARKDOWN_STRING = /^"`[^`]*`"$/;
/**
* Whether an ARCH_TITLE (`[…]`) or a text icon's STRING (`"…"`) is written as a quoted markdown
* string, `"`…`"` (#1368). Its conversion takes the quotes off and leaves bare backticks, which
* are drawn as written, so the parser marks it.
*/
const isMarkdownString = (image) => RE_MARKDOWN_STRING.test(image.trim()) || RE_MARKDOWN_STRING.test(image.slice(1, -1).trim());
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/parser/limits.js
/** The integrator's limits on an architecture diagram (R-SEC-5, #721). */
/**
* Reports each cap once, at the first statement over it. Read from the statements in source
* order once the model is built (the caller keeps the diagnostics in source order), and only
* those the model kept: a declaration v12's checks refused counts for nothing. Depth 0 is a
* top-level group, service or junction; one `in` a group sits one deeper than the group.
*/
function checkLimits(statements, model, limits, diagnostics) {
	const groupDepth = /* @__PURE__ */ new Map();
	const depths = /* @__PURE__ */ new Map();
	const place = (n) => {
		const depth = n.in === void 0 ? 0 : (groupDepth.get(n.in) ?? 0) + 1;
		depths.set(n.astId, depth);
		return depth;
	};
	for (const g of model.groups) groupDepth.set(g.id, place(g));
	for (const n of [...model.services, ...model.junctions]) place(n);
	const edges = new Set(model.edges.map((e) => e.astId));
	const rows = [];
	let nodes = 0;
	let links = 0;
	for (const s of statements) {
		const depth = depths.get(s.id);
		if (depth !== void 0) {
			rows.push({
				depth,
				range: s.range
			});
			checkLimit(diagnostics, "maxNodes", ++nodes, limits.maxNodes, "groups, services and junctions", s.range);
		} else if (edges.has(s.id)) checkLimit(diagnostics, "maxEdges", ++links, limits.maxEdges, "edges", s.range);
	}
	checkDepth(diagnostics, rows, limits.maxDepth);
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/parser/normalise.js
/**
* v12's `ArchitectureDB` checks, in its order, over its id table (a `Map`, so `__proto__` is an
* id like any other). Each check returns the first one that failed, or `undefined`: v12 threw
* that check's message and stopped. Unlike v12's DB, a declaration whose parent check fails is
* still registered, without its parent (see the module comment).
*/
var ArchitectureRegistry = class {
	ids = /* @__PURE__ */ new Map();
	/** Each service's and junction's group (`undefined`: none). */
	parents = /* @__PURE__ */ new Map();
	/** v12's `addService`, `addJunction` and `addGroup` (one shape, the kind in the message). */
	add(kind, id, parent) {
		const known = this.ids.get(id);
		if (known !== void 0) return {
			problem: problem(ARCHITECTURE_DUPLICATE_ID, `The ${kind} id [${id}] is already in use by another ${known}`, "id"),
			added: false,
			parent: void 0
		};
		const failed = parent === void 0 ? void 0 : this.parentProblem(kind, id, parent);
		const kept = failed ? void 0 : parent;
		this.ids.set(id, kind === "group" ? "group" : "node");
		if (kind !== "group") this.parents.set(id, kept);
		return failed ? {
			problem: failed,
			added: true,
			parent: kept
		} : {
			added: true,
			parent: kept
		};
	}
	parentProblem(kind, id, parent) {
		if (id === parent) return problem(ARCHITECTURE_SELF_PARENT, `The ${kind} [${id}] cannot be placed within itself`, "parent");
		const of = this.ids.get(parent);
		if (of === void 0) return problem(ARCHITECTURE_UNKNOWN_PARENT, `The ${kind} [${id}]'s parent does not exist. Please make sure the parent is created before this ${kind}`, "parent");
		if (of === "node") return problem(ARCHITECTURE_PARENT_NOT_GROUP, `The ${kind} [${id}]'s parent is not a group`, "parent");
	}
	/** Whether `id` is registered (as anything). */
	has(id) {
		return this.ids.has(id);
	}
	/** The group of the service or junction `id`, if any. */
	groupOf(id) {
		return this.parents.get(id);
	}
	/**
	* v12's `addEdge` checks: both ends exist (left, then right), neither is a group (D504; v12
	* read `.in` off the missing node and threw a `TypeError`), and a `{group}` end does not stay
	* inside the one group both ends share.
	*/
	edge(lhs, rhs, lhsGroup, rhsGroup) {
		for (const [side, id] of [["left", lhs], ["right", rhs]]) if (!this.ids.has(id)) return problem(ARCHITECTURE_UNKNOWN_ID, `The ${side}-hand id [${id}] does not yet exist. Please create the service/group before declaring an edge to it.`, side === "left" ? "lhs" : "rhs");
		for (const [side, id] of [["left", lhs], ["right", rhs]]) if (this.ids.get(id) === "group") return problem(ARCHITECTURE_GROUP_EDGE_END, `The ${side}-hand id [${id}] is a group. Add {group} to a service inside it instead.`, side === "left" ? "lhs" : "rhs");
		const a = this.parents.get(lhs);
		const b = this.parents.get(rhs);
		if (a === void 0 || a !== b) return void 0;
		for (const [side, id, crosses] of [[
			"left",
			lhs,
			lhsGroup
		], [
			"right",
			rhs,
			rhsGroup
		]]) if (crosses) return problem(ARCHITECTURE_GROUP_EDGE_SAME_GROUP, `The ${side}-hand id [${id}] is modified to traverse the group boundary, but the edge does not pass through two groups.`, side === "left" ? "lhs" : "rhs");
	}
	/** v12's `addLayoutHint` checks: two members or more, each a service or junction, each once. */
	align(direction, members) {
		if (members.length < 2) return problem(ARCHITECTURE_ALIGN_SHORT, `An align directive requires at least two members; got ${members.length}`, 0);
		return this.members(direction, members);
	}
	/** {@link align}'s checks of each member: a service or junction, listed once. */
	members(direction, members) {
		const seen = /* @__PURE__ */ new Set();
		for (let k = 0; k < members.length; k++) {
			const id = members[k] ?? "";
			if (this.ids.get(id) !== "node") return problem(ARCHITECTURE_ALIGN_MEMBER, `align ${direction} references [${id}], which is not a service or junction`, k);
			if (seen.has(id)) return problem(ARCHITECTURE_ALIGN_REPEAT, `align ${direction} lists [${id}] more than once`, k);
			seen.add(id);
		}
	}
};
const problem = (code, message, at) => ({
	code,
	message,
	at
});
/** Errors and the warning go to `diagnostics`; the caller sorts them and fills `warnings`. */
function normalise(parts, diagnostics) {
	return new Normaliser(parts, diagnostics).run();
}
var Normaliser = class {
	parts;
	diagnostics;
	db = new ArchitectureRegistry();
	registered = /* @__PURE__ */ new Map();
	/** Ids registered without the parent they named (the parent check failed). */
	parentDropped = /* @__PURE__ */ new Set();
	/** `{group}` ends in no group (D504), for one warning. */
	ungrouped = [];
	constructor(parts, diagnostics) {
		this.parts = parts;
		this.diagnostics = diagnostics;
	}
	run() {
		const { parts } = this;
		const groups = this.groups();
		const services = this.services();
		const junctions = this.junctions();
		const edges = [];
		for (const n of parts.edges) {
			const edge = this.edge(n);
			if (edge) edges.push(edge);
		}
		const alignments = this.alignments();
		this.flushUngrouped();
		const title = parts.title || parts.frontMatterTitle;
		return {
			model: {
				groups: freeze(groups),
				services: freeze(services),
				junctions: freeze(junctions),
				edges: freeze(edges),
				alignments: freeze(alignments),
				...title ? { title } : {},
				...parts.title && parts.titleAstId !== void 0 ? { titleAstId: parts.titleAstId } : {},
				accTitle: parts.accTitle,
				accDescr: parts.accDescr
			},
			registered: this.registered
		};
	}
	groups() {
		const out = [];
		for (const n of this.parts.groups) {
			const parent = this.declare("group", n);
			if (parent === null) continue;
			out.push(freeze({
				id: n.name.value,
				...n.icon && { icon: n.icon.value },
				...n.label && titleOf(n.label),
				...parent !== void 0 && { in: parent },
				astId: n.id
			}));
		}
		return out;
	}
	services() {
		const out = [];
		for (const n of this.parts.services) {
			const parent = this.declare("service", n);
			if (parent === null) continue;
			out.push(freeze({
				id: n.name.value,
				...n.icon && { icon: n.icon.value },
				...n.iconText && {
					iconText: n.iconText.value,
					...n.iconText.markdown && { iconTextMarkdown: true }
				},
				...n.label && titleOf(n.label),
				...parent !== void 0 && { in: parent },
				astId: n.id
			}));
		}
		return out;
	}
	junctions() {
		const out = [];
		for (const n of this.parts.junctions) {
			const parent = this.declare("junction", n);
			if (parent === null) continue;
			out.push(freeze({
				id: n.name.value,
				...parent !== void 0 && { in: parent },
				astId: n.id
			}));
		}
		return out;
	}
	/**
	* v12's `addLayoutHint` for each `align`; one that fails a check is left out. A member whose
	* declaration had a syntax error raises no error, and the others are still checked.
	*/
	alignments() {
		const out = [];
		for (const n of this.parts.alignments) {
			const checked = n.members.filter((m) => !this.isBroken(m.value));
			const broken = checked.length < n.members.length;
			const members = checked.map((m) => m.value);
			const failed = broken ? this.db.members(n.direction, members) : this.db.align(n.direction, members);
			if (failed) {
				const at = typeof failed.at === "number" ? checked[failed.at] : void 0;
				this.error(failed, at?.range ?? n.range);
			}
			if (failed || broken) continue;
			out.push(freeze({
				direction: n.direction,
				members: freeze(members),
				astId: n.id
			}));
		}
		return out;
	}
	/** Whether `id` was declared only by a statement with a syntax error. */
	isBroken(id) {
		return this.parts.broken.has(id) && !this.db.has(id);
	}
	/**
	* Register a declaration: its parent once the checks pass (`undefined` for none), or `null`
	* when its id was taken (it is left out).
	*/
	declare(kind, n) {
		const id = n.name.value;
		const { problem: failed, added, parent: kept } = this.db.add(kind, id, n.parent?.value);
		if (failed?.at === "parent") this.parentDropped.add(id);
		if (failed) {
			const parent = n.parent;
			if (!(failed.code === "ARCHITECTURE_UNKNOWN_PARENT" && parent !== void 0 && this.parts.broken.has(parent.value))) this.error(failed, failed.at === "parent" && parent ? parent.range : n.name.range);
		}
		if (!added) return null;
		this.registered.set(id, {
			kind,
			astId: n.id
		});
		return kept;
	}
	edge(n) {
		const { lhs, rhs } = n;
		if (this.isBroken(lhs.name.value) || this.isBroken(rhs.name.value)) {
			const other = this.isBroken(lhs.name.value) ? rhs : lhs;
			if (!this.isBroken(other.name.value) && !this.db.has(other.name.value)) {
				const side = other === lhs ? "left" : "right";
				this.diagnostics.error(ARCHITECTURE_UNKNOWN_ID, `The ${side}-hand id [${other.name.value}] does not yet exist. Please create the service/group before declaring an edge to it.`, other.name.range);
			}
			return;
		}
		const failed = this.db.edge(lhs.name.value, rhs.name.value, lhs.group !== void 0, rhs.group !== void 0);
		if (failed) {
			this.error(failed, (failed.at === "lhs" ? lhs : rhs).name.range);
			return;
		}
		return freeze({
			lhsId: lhs.name.value,
			lhsDir: lhs.side,
			lhsInto: lhs.into,
			lhsGroup: this.groupFlag(lhs, n.id),
			rhsId: rhs.name.value,
			rhsDir: rhs.side,
			rhsInto: rhs.into,
			rhsGroup: this.groupFlag(rhs, n.id),
			...n.label && titleOf(n.label),
			astId: n.id
		});
	}
	/** An end's `{group}`: kept when its id is in a group, else ignored with the warning (D504). */
	groupFlag(end, astId) {
		if (end.group === void 0) return false;
		if (this.db.groupOf(end.name.value) !== void 0) return true;
		if (this.parentDropped.has(end.name.value)) return false;
		this.ungrouped.push({
			range: end.group,
			id: end.name.value,
			astId
		});
		return false;
	}
	/** D504: one `ARCHITECTURE_GROUP_EDGE_UNGROUPED` at the first place, the others in `related`. */
	flushUngrouped() {
		const [first, ...rest] = this.ungrouped;
		if (!first) return;
		const why = (id) => `\`{group}\` after \`${id}\` is ignored: \`${id}\` is in no group, so the edge has no group border to meet`;
		const related = rest.map((r) => ({
			message: why(r.id),
			range: r.range
		}));
		const d = this.diagnostics.warning(ARCHITECTURE_GROUP_EDGE_UNGROUPED, `${why(first.id)}. Put \`${first.id}\` in a group with \`in\`, or drop the \`{group}\`.`, first.range, related.length > 0 ? { related } : void 0);
		Object.assign(d, { astIds: [...new Set(this.ungrouped.map((r) => r.astId))] });
	}
	error(p, range) {
		this.diagnostics.error(p.code, p.message, range);
	}
};
/** A `[…]` label as the model's `title`, marked when written as a markdown string (#1368). */
const titleOf = (label) => label.markdown ? {
	title: label.value,
	titleMarkdown: true
} : { title: label.value };
function freeze(value) {
	return Object.freeze(value);
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/parser/parser.js
/**
* Architecture parser: recursive descent over the significant {@link lex} tokens (gated against
* v12's Langium lexer, #594), producing an {@link ArchitectureModel}, the typed AST, symbols,
* statement spans and diagnostics (DESIGN §4.2).
*
* The grammar is v12's `architecture.langium` (with `arch.langium` and `common.langium`), ported
* rule for rule; `grammar/architecture.ebnf` is the normative form:
*
*     Architecture: NEWLINE* ("architecture" | "architecture-beta") (NEWLINE | TitleAndAccessibilities | Statement)*
*     Group:     "group" ID ARCH_ICON? ARCH_TITLE? ("in" ID)? EOL
*     Service:   "service" ID (STRING | ARCH_ICON)? ARCH_TITLE? ("in" ID)? EOL
*     Junction:  "junction" ID ("in" ID)? EOL
*     Edge:      ID ARROW_GROUP? ":" ARROW_DIRECTION ARROW_INTO? ("--" | "-" ARCH_TITLE "-")
*                ARROW_INTO? ARROW_DIRECTION ":" ID ARROW_GROUP? EOL
*     Alignment: "align" ("row" | "column") ID ID+ EOL
*     TitleAndAccessibilities: ((ACC_DESCR | ACC_TITLE | TITLE) EOL)+     EOL: NEWLINE+ | EOF
*
* so it accepts and rejects what v12's parser does. The model is then built as v12's DB built
* it ({@link normalise}); v12's DB throws are semantic errors with its messages (R-PARSE-4).
* Unlike v12 the parser does not stop at the first error: it reports it, skips to the next line
* break and carries on. Every statement is one line (a multi-line label or text icon, or a
* block `accDescr`, is one token), so a line break always ends the statement an error is in.
*/
/** A kind no token has: "an edge" in messages, where the parser tests for an `ID`. */
const EDGE = -100;
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
const KEYWORD_STARTS = [
	T.Service,
	T.Group,
	T.Junction,
	T.Align
];
/** What the parser tests at the start of a statement, and how messages name it. */
const DOC = [
	...KEYWORD_STARTS,
	T.Id,
	...TEXT,
	Kind.Newline,
	Kind.EOF
];
const DOC_NAMES = [
	...KEYWORD_STARTS,
	EDGE,
	...TEXT,
	Kind.Newline,
	Kind.EOF
];
const HEAD = [
	T.Architecture,
	T.ArchitectureBeta,
	Kind.Newline
];
const LINE_END = [Kind.Newline, Kind.EOF];
const AFTER_GROUP_ID = [
	T.Icon,
	T.Label,
	T.In,
	...LINE_END
];
const AFTER_SERVICE_ID = [
	T.String,
	T.Icon,
	T.Label,
	T.In,
	...LINE_END
];
const AFTER_ICON = [
	T.Label,
	T.In,
	...LINE_END
];
const AFTER_LABEL = [T.In, ...LINE_END];
const AFTER_LHS_ID = [T.ArrowGroup, T.Colon];
const AFTER_LHS_SIDE = [
	T.ArrowInto,
	T.DashDash,
	T.Dash
];
const AFTER_ARROW = [T.ArrowInto, T.Direction];
const AFTER_RHS_ID = [T.ArrowGroup, ...LINE_END];
const AFTER_MEMBER = [T.Id, ...LINE_END];
const ONE_HEADER = "a diagram has one `architecture` (or `architecture-beta`), at its start";
const SIDES = /* @__PURE__ */ new Set([
	"L",
	"R",
	"T",
	"B"
]);
/**
* Word keywords: none of them can be an id (a longer word can). `architecture` is one only as
* the first word of the text, so it is never met where an id is meant (D902).
*/
const KEYWORD_KINDS = kindSet(T.ArchitectureBeta, T.Junction, T.Service, T.Column, T.Group, T.Align, T.Row, T.In);
/**
* Kinds a probe's cursor follows rather than extends: punctuation, and the tokens their closing
* character ends (an icon, a label, a text icon).
*/
const PROBE_FOLLOWS = kindSet(T.Colon, T.ArrowGroup, T.ArrowInto, T.DashDash, T.Dash, T.Icon, T.Label, T.String);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`architecture` or `architecture-beta`", [T.Architecture, T.ArchitectureBeta]],
	["`service`, `group`, `junction` or `align`", KEYWORD_STARTS],
	["an edge such as `a:R -- L:b`", [EDGE]],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["an id such as `db`", [T.Id]],
	["an icon such as `(database)`", [T.Icon]],
	["a text icon such as `\"API\"`", [T.String]],
	["a label such as `[Database]`", [T.Label]],
	["`in` and a group", [T.In]],
	["`row` or `column`", [T.Row, T.Column]],
	["`{group}`", [T.ArrowGroup]],
	["`:`", [T.Colon]],
	["a side, `L`, `R`, `T` or `B`", [T.Direction]],
	["an arrowhead, `<` or `>`", [T.ArrowInto]],
	["`--` or a label such as `-[label]-`", [T.DashDash]],
	["`-`", [T.Dash]],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
/**
* Where the value of an `accTitle` or `accDescr` token starts: after its `:` or `{`.
*/
function valueStart(src, start, end, word) {
	let k = start;
	while (/[\t ]/.test(src.charAt(k))) k++;
	k += word.length;
	while (k < end && /\s/.test(src.charAt(k))) k++;
	return {
		from: k + 1,
		block: src.charAt(k) === "{"
	};
}
const GRAMMAR = {
	lex,
	trivia: ARCHITECTURE_TRIVIA,
	probeFollows: PROBE_FOLLOWS,
	probeMode: /* @__PURE__ */ textProbeMode({
		texts: TEXT_STATEMENTS,
		accDescr: T.AccDescr,
		string: T.String,
		other(src, kind, start, end, o) {
			if (kind === T.Label && o < end) return "string";
			if (kind === Kind.Error && src.charCodeAt(start) === 91) return "string";
			if (kind === T.AccTitle || kind === T.AccDescr) {
				const word = TEXT_STATEMENTS[kind]?.word ?? "";
				const { from, block } = valueStart(src, start, end, word);
				return o >= from && (o < end || !block) ? word : "INITIAL";
			}
		}
	})
};
/** Parse an architecture diagram. Never throws: problems are error diagnostics. */
function parseArchitecture(src, options = {}) {
	return new ArchitectureParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails records
* a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var ArchitectureParser = class extends RuleParser {
	opts;
	children = [];
	groups = [];
	services = [];
	junctions = [];
	edges = [];
	alignments = [];
	ids = [];
	/** The id the declaration being read declares, once read. */
	declaring;
	/** The index of the token the current statement starts with. */
	statementStart = 0;
	/** The kind of the token the current statement starts with. */
	statementKind = Kind.EOF;
	/** Ids declared by a statement with a syntax error. */
	broken = /* @__PURE__ */ new Set();
	/** The last in-text value of each (v12's Langium assignments: the last one wins). */
	texts = {
		title: "",
		accTitle: "",
		accDescr: ""
	};
	titleAstId;
	constructor(src, opts) {
		const given = opts.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, opts.probe);
		this.opts = opts;
	}
	parse() {
		this.statement(() => this.header());
		this.document();
		return this.finishModel(this.model(), this.children, this.opts);
	}
	/** Whether the current token is `kind` (tested with the rest of `want`); consume it if so. */
	accept(kind, want) {
		this.tested(want);
		return this.kind() === kind ? this.i++ : void 0;
	}
	/** Consume a token of `kind` and return its index, or fail with `want` expected. */
	expectOf(kind, want) {
		this.tested(want);
		if (this.kind() !== kind) this.fail(want);
		return this.i++;
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint) {
		const { st } = this;
		const where = this.range();
		if (this.kind() === Kind.Error) this.badCharacters(where);
		if (this.kind() === T.Id && this.i === this.statementStart) this.accessibilityName(where);
		const names = EXPECTED.names(want === DOC ? DOC_NAMES : want);
		const why = hint ?? this.explain(want);
		const message = `Expected ${formatExpected(names)}, got ${this.found()}${why ? `; ${why}` : ""}.`;
		st.diagnostics.error("UNEXPECTED", message, where, { expected: names });
		throw STOP;
	}
	/** Text no token rule matched: an unclosed text icon or label, or stray characters. */
	badCharacters(where) {
		const { st, src } = this;
		const text = this.raw();
		const c = text[0] ?? "";
		if (c === "\"" || c === "'") {
			st.diagnostics.error("UNCLOSED_STRING", `Unclosed text icon: the \`${c}\` has no closing \`${c}\`. Add \`${c}\` after the text.`, where, { expected: [`\`${c}\``] });
			throw STOP;
		}
		if (c === "[") {
			const rest = src.slice(where.start + 1).split(/[\n\r]/, 1)[0] ?? "";
			const close = rest.indexOf("]");
			const open = rest.indexOf("[");
			if (close === 0) {
				st.diagnostics.error("UNEXPECTED_CHARACTER", "Unexpected `[]`; a label has text between its brackets, such as `[Database]`.", where);
				throw STOP;
			}
			if (close < 0) {
				st.diagnostics.error("UNCLOSED_LABEL", "Unclosed label: the `[` has no closing `]` on its line. Add `]` after the label.", where, { expected: ["`]`"] });
				throw STOP;
			}
			if (open >= 0 && open < close) {
				st.diagnostics.error("UNEXPECTED_CHARACTER", "Unexpected `[`; a label cannot hold `[` or `]` unless it is quoted, such as `[\"a [b] c\"]`.", where);
				throw STOP;
			}
		}
		const shown = text.length > 24 ? `${text.slice(0, 24)}…` : text;
		let why = "";
		if (c === "(") why = "; an icon is a name in parentheses, with no blanks, such as `(database)` or `(logos:aws)`";
		else if (c === "{") why = "; `{group}` is written as is, in lower case and with no blanks";
		else if (c === ";") why = "; `;` does not end a statement in an architecture diagram: start a new line";
		else if (c === "]" || c === ")") why = `; \`${c}\` closes a label or an icon that was not opened`;
		else if (text.charCodeAt(0) > 127 || c === ".") why = "; an id is ASCII letters, digits, `_` and `-`: put other text in a label, such as `[Café]`";
		st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${why}.`, where);
		throw STOP;
	}
	/**
	* `accDescr` or `accTitle` read as an id: no `:` after it, or a `{` with no `}` (v12's lexer
	* then has no accessibility token).
	*/
	accessibilityName(where) {
		const word = this.raw();
		if (word !== "accDescr" && word !== "accTitle") return;
		const block = word === "accDescr" && /^\s*\{/.test(this.src.slice(where.end));
		accessibilityAsName(this.st.diagnostics, word, block, where);
		throw STOP;
	}
	/** Why the current token does not fit, when there is something to say. */
	explain(want) {
		const k = this.kind();
		if (k === T.ArchitectureBeta) return ONE_HEADER;
		if (want === DOC) return k === T.Direction ? this.notAnId() : void 0;
		return (want.includes(T.Id) ? this.notAnId() : void 0) ?? this.explainEdge(want) ?? this.explainDeclaration(want);
	}
	/** {@link explain} inside an edge. */
	explainEdge(want) {
		const k = this.kind();
		const prev = this.kind(this.i - 1);
		if (want.includes(T.Direction) && k === T.Id) return this.notASide(this.raw());
		if (k === T.Id && prev === T.Direction && this.glued(this.i - 1)) return this.notASide(this.raw(this.i - 1) + this.raw());
		if (want === AFTER_LHS_ID) return "a line that starts with an id is an edge, such as `a:R -- L:b`; other statements start with `service`, `group`, `junction` or `align`";
		if (want.includes(T.Dash) || (want.includes(T.Direction) || want.includes(T.Label)) && prev === T.Dash) return "an edge is `--` with optional arrowheads (`-->`, `<--`, `<-->`), or `-[label]-`";
		if (k === T.Id && want === AFTER_RHS_ID) return "an edge joins two ids: write each edge on its own line";
	}
	/** {@link explain} inside a `service`, `junction` or `group` statement. */
	explainDeclaration(want) {
		const k = this.kind();
		const statement = this.statementKind;
		if (statement === T.Junction && (k === T.Label || k === T.Icon || k === T.String)) return "a junction has no icon or label: it is drawn as nothing";
		if (statement === T.Group && k === T.String) return "a group's icon is a name in parentheses, such as `(cloud)`";
		if (k === T.Id && this.kind(this.i - 1) === T.Id && this.kind(this.i - 2) === T.In) return "a service, junction or group is in one group";
		if (k === T.Label && want.includes(T.In)) return "the label comes before `in`";
		if (k === T.Icon && want.includes(T.Label)) return "a service has one icon or text icon";
		if ((k === T.Icon || k === T.String) && want.includes(T.In)) return "the icon comes before the label and `in`";
		if (k === T.Id && want.includes(T.In)) return `to put it in a group, write \`in ${this.raw()}\``;
	}
	/** Why the current token (where an id is expected) is not one, or `undefined`. */
	notAnId() {
		const k = this.kind();
		const word = this.raw().trim();
		if (k === T.Direction) {
			const whole = this.kind(this.i + 1) === T.Id && this.glued(this.i) ? word + this.raw(this.i + 1) : word;
			if (whole === word) return `\`${word}\` is a side, and an id cannot be one: rename it`;
			return `an id cannot start with a capital \`L\`, \`R\`, \`T\` or \`B\`, which reads as a side: rename \`${whole}\`, such as \`${whole.toLowerCase()}\``;
		}
		if (KEYWORD_KINDS[k] === 1) return `\`${word}\` is a keyword, and an id cannot be one: rename it, such as \`${word}1\``;
		if (k === T.Title) return `an id cannot start with \`title\`, which starts a title: rename \`title${this.glued(this.i) && this.kind(this.i + 1) === T.Id ? this.raw(this.i + 1) : ""}\``;
	}
	/** Why `text` (read where a side is expected) is not one. */
	notASide(text) {
		if (text.length === 1 && SIDES.has(text.toUpperCase())) return `sides are capitals: write \`${text.toUpperCase()}\``;
		return "a side is one capital letter, `L`, `R`, `T` or `B`, followed by `:` and the id";
	}
	/** Whether the token at `j` is a line break or the end of the text. */
	endsLine(j) {
		const k = this.kind(j);
		return k === Kind.Newline || k === Kind.EOF;
	}
	/** Whether the token at `j` ends where the next one starts. */
	glued(j) {
		return (this.t.end[j] ?? 0) === (this.t.start[j + 1] ?? -1);
	}
	/** Skip to the line break that ends the statement after an error (R-PARSE-4). */
	recover() {
		const id = this.declaring;
		if (id !== void 0) this.broken.add(id);
		super.recover();
	}
	/** Run one statement rule; on failure, recover. */
	statement(rule) {
		this.begin();
		super.statement(rule);
	}
	/** A statement starts at the cursor: no id declared yet. */
	begin() {
		this.declaring = void 0;
		this.statementKind = this.kind();
		this.statementStart = this.i;
	}
	/** `NEWLINE* ("architecture" | "architecture-beta")` (D812). */
	header() {
		this.skipNewlines(HEAD);
		if (this.kind() !== T.Architecture && this.kind() !== T.ArchitectureBeta) this.fail([T.Architecture, T.ArchitectureBeta], "an architecture diagram starts with `architecture` or `architecture-beta`");
		const range = this.range(this.i++);
		this.st.statement("header", range);
		this.children.push({
			id: "architecture",
			type: "Header",
			range
		});
	}
	/** `(NEWLINE | TitleAndAccessibilities | Statement)* EOF` */
	document() {
		this.eachLine(DOC, (k) => {
			if (TEXT.includes(k)) {
				this.text(k);
				return;
			}
			switch (k) {
				case T.Group:
					this.group();
					break;
				case T.Service:
					this.service();
					break;
				case T.Junction:
					this.junction();
					break;
				case T.Align:
					this.alignment();
					break;
				case T.Id:
					if (this.raw() === "architecture" && this.endsLine(this.i + 1)) this.fail(DOC, ONE_HEADER);
					this.edge();
					break;
				default: this.fail(DOC);
			}
		});
	}
	/** `EOL: NEWLINE+ | EOF` (the loop takes the line breaks after the first); `want` names what else could come. */
	eol(want = LINE_END) {
		this.tested(want);
		const k = this.kind();
		if (k === Kind.EOF) return;
		if (k !== Kind.Newline) this.fail(want);
		this.i++;
	}
	/** An `ID`, as a name. */
	name() {
		const j = this.expect(T.Id);
		return {
			value: this.raw(j),
			range: this.range(j)
		};
	}
	/** A declaration's id: a name, recorded as the id being declared. */
	declared() {
		const name = this.name();
		this.declaring = name.value;
		return name;
	}
	/** An optional `ARCH_ICON`, `ARCH_TITLE` or `STRING`, converted. */
	optional(kind, want, convert) {
		const j = this.accept(kind, want);
		return j === void 0 ? void 0 : this.converted(j, convert);
	}
	/** Token `j` converted, marked when it is a label or text icon written as a markdown string. */
	converted(j, convert) {
		const raw = this.raw(j);
		const text = {
			value: convert(raw),
			range: this.range(j)
		};
		if (convert !== iconValue && isMarkdownString(raw)) text.markdown = true;
		return text;
	}
	/** `("in" ID)?` */
	parent(want) {
		if (this.accept(T.In, want) === void 0) return void 0;
		return this.name();
	}
	/** Where the statement that started at `start` ends: the token before the cursor. */
	span(start) {
		return {
			start,
			end: this.range(this.i - 1).end
		};
	}
	/** `"group" ID ARCH_ICON? ARCH_TITLE? ("in" ID)? EOL` */
	group() {
		const start = this.range(this.i++).start;
		const name = this.declared();
		let want = AFTER_GROUP_ID;
		const icon = this.optional(T.Icon, want, iconValue);
		if (icon) want = AFTER_ICON;
		const label = this.optional(T.Label, want, labelValue);
		if (label) want = AFTER_LABEL;
		const parent = this.parent(want);
		if (parent) want = LINE_END;
		const range = this.span(start);
		this.eol(want);
		const node = {
			id: this.id(`group:${name.value}`),
			type: "Group",
			range,
			name
		};
		if (icon) node.icon = icon;
		if (label) node.label = label;
		if (parent) node.parent = parent;
		this.declare(node, "group");
		this.groups.push(node);
	}
	/** `"service" ID (STRING | ARCH_ICON)? ARCH_TITLE? ("in" ID)? EOL` */
	service() {
		const start = this.range(this.i++).start;
		const name = this.declared();
		let want = AFTER_SERVICE_ID;
		const iconText = this.optional(T.String, want, stringValue);
		const icon = iconText ? void 0 : this.optional(T.Icon, want, iconValue);
		if (iconText || icon) want = AFTER_ICON;
		const label = this.optional(T.Label, want, labelValue);
		if (label) want = AFTER_LABEL;
		const parent = this.parent(want);
		if (parent) want = LINE_END;
		const range = this.span(start);
		this.eol(want);
		const node = {
			id: this.id(`service:${name.value}`),
			type: "Service",
			range,
			name
		};
		if (iconText) node.iconText = iconText;
		if (icon) node.icon = icon;
		if (label) node.label = label;
		if (parent) node.parent = parent;
		this.declare(node, "service");
		this.services.push(node);
	}
	/** `"junction" ID ("in" ID)? EOL` */
	junction() {
		const start = this.range(this.i++).start;
		const name = this.declared();
		const want = [T.In, ...LINE_END];
		const parent = this.parent(want);
		const range = this.span(start);
		this.eol(parent ? LINE_END : want);
		const node = {
			id: this.id(`junction:${name.value}`),
			type: "Junction",
			range,
			name
		};
		if (parent) node.parent = parent;
		this.declare(node, "junction");
		this.junctions.push(node);
	}
	/** Record a declaration that parsed: its AST node, statement span and id mentions. */
	declare(node, kind) {
		this.children.push(node);
		this.st.statement(kind, node.range);
		this.ids.push({
			name: node.name,
			declaredBy: node.id
		});
		if (node.parent) this.ids.push({ name: node.parent });
	}
	/**
	* Edge: ID ARROW_GROUP? ":" ARROW_DIRECTION ARROW_INTO? ("--" | "-" ARCH_TITLE "-")
	* ARROW_INTO? ARROW_DIRECTION ":" ID ARROW_GROUP? EOL
	*/
	edge() {
		const next = this.kind(this.i + 1);
		if (next !== T.ArrowGroup && next !== T.Colon) this.accessibilityName(this.range());
		const lhsName = this.name();
		const lhsGroup = this.groupMark(AFTER_LHS_ID);
		this.expectOf(T.Colon, lhsGroup ? [T.Colon] : AFTER_LHS_ID);
		const lhsSide = this.side();
		const lhsInto = this.accept(T.ArrowInto, AFTER_LHS_SIDE) !== void 0;
		let label;
		if (this.accept(T.DashDash, lhsInto ? [T.DashDash, T.Dash] : AFTER_LHS_SIDE) === void 0) {
			this.expectOf(T.Dash, lhsInto ? [T.DashDash, T.Dash] : AFTER_LHS_SIDE);
			const j = this.expect(T.Label);
			label = this.converted(j, labelValue);
			this.expect(T.Dash);
		}
		const rhsInto = this.accept(T.ArrowInto, AFTER_ARROW) !== void 0;
		const rhsSide = this.side(rhsInto ? [T.Direction] : AFTER_ARROW);
		this.expect(T.Colon);
		const rhsName = this.name();
		const rhsGroup = this.groupMark(AFTER_RHS_ID);
		const range = this.span(lhsName.range.start);
		this.eol(rhsGroup ? LINE_END : AFTER_RHS_ID);
		const end = (name, side, into, group) => {
			const e = {
				name,
				side: side[0],
				sideRange: side[1],
				into
			};
			if (group) e.group = group;
			return e;
		};
		const node = {
			id: this.id(`edge:${lhsName.value}->${rhsName.value}`),
			type: "Edge",
			range,
			lhs: end(lhsName, lhsSide, lhsInto, lhsGroup),
			rhs: end(rhsName, rhsSide, rhsInto, rhsGroup)
		};
		if (label) node.label = label;
		this.ids.push({ name: lhsName }, { name: rhsName });
		this.children.push(node);
		this.edges.push(node);
		this.st.statement("edge", range);
	}
	/** `ARROW_GROUP?`: its range when written. */
	groupMark(want) {
		const j = this.accept(T.ArrowGroup, want);
		return j === void 0 ? void 0 : this.range(j);
	}
	/** `ARROW_DIRECTION` */
	side(want = [T.Direction]) {
		const j = this.expectOf(T.Direction, want);
		return [this.raw(j), this.range(j)];
	}
	/** `"align" ("row" | "column") ID ID+ EOL` */
	alignment() {
		const start = this.range(this.i++).start;
		this.tested([T.Row, T.Column]);
		const k = this.kind();
		if (k !== T.Row && k !== T.Column) this.fail([T.Row, T.Column]);
		this.i++;
		const members = [this.name(), this.name()];
		for (;;) {
			this.tested(AFTER_MEMBER);
			if (this.kind() !== T.Id) break;
			members.push(this.name());
		}
		const range = this.span(start);
		this.eol(AFTER_MEMBER);
		const node = {
			id: this.st.ids.statement("align"),
			type: "Alignment",
			range,
			direction: k === T.Row ? "row" : "column",
			members
		};
		for (const m of members) this.ids.push({ name: m });
		this.children.push(node);
		this.alignments.push(node);
		this.st.statement("align", range);
	}
	/** `(ACC_DESCR | ACC_TITLE | TITLE) EOL` */
	text(k) {
		const j = this.i++;
		const image = this.raw(j);
		const { type, word } = TEXT_STATEMENTS[k] ?? TITLE_STATEMENT;
		const range = withoutIndent(this.src, this.range(j));
		this.eol();
		const text = this.texts[word] = textValue(type, image);
		const id = this.id(word);
		if (type === "Title") this.titleAstId = id;
		this.children.push({
			id,
			type,
			range,
			text
		});
		this.st.statement(word, range);
	}
	model() {
		const { diagnostics } = this.st;
		const { model, registered } = normalise({
			groups: this.groups,
			services: this.services,
			junctions: this.junctions,
			edges: this.edges,
			alignments: this.alignments,
			broken: this.broken,
			title: this.texts.title,
			titleAstId: this.titleAstId,
			accTitle: this.texts.accTitle,
			accDescr: this.texts.accDescr,
			frontMatterTitle: this.pre.frontMatter?.title
		}, diagnostics);
		this.symbols(registered);
		checkLimits(this.children, model, this.opts, diagnostics);
		diagnostics.list.sort((x, y) => x.range.start - y.range.start);
		const warnings = diagnostics.list.filter((d) => d.severity === "warning");
		return Object.freeze({
			...model,
			warnings: Object.freeze(warnings)
		});
	}
	/**
	* D508: each id is a symbol of its kind (`service`, `junction` or `group`, from the
	* declaration that registered it), defined there and referenced from every other mention
	* (another declaration of the id, `in`, edges, `align`). A name no declaration registered has
	* no symbol (no definition, references or rename; the error says why). Run after the parse,
	* so that a mention before the declaration resolves too.
	*/
	symbols(registered) {
		for (const m of this.ids) {
			const r = registered.get(m.name.value);
			if (!r) continue;
			const role = m.declaredBy !== void 0 && m.declaredBy === r.astId ? "def" : "ref";
			this.st.symbol(m.name.value, r.kind, m.name.range, role);
		}
		this.st.symbols.sort((a, b) => a.range.start - b.range.start);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/parser/detect.js
/**
* Architecture detection, as v12's detector saw the text (`/^\s*architecture/`, case-sensitive,
* no boundary): after the front matter, with directives and `%%` comments removed. A directive
* inside the header is cut out of it, as v12 cut it (`archi%%{init: {}}%%tecture-beta` is
* detected, and parsed). A bare `architecture` is detected and parsed (D812); an invalid header
* such as `architecture-betax` is detected too and then rejected by the parser, as in v12.
*/
const HEADER = "architecture";
function detectArchitecture(src, pre = preprocess(src)) {
	let at = diagramStart(src, pre);
	let text = "";
	for (const { range } of pre.directives) {
		if (range.end <= at) continue;
		if (text.length + range.start - at >= 12) break;
		text += src.slice(at, range.start);
		at = range.end;
	}
	text += src.slice(at, at + 12);
	return text.startsWith(HEADER);
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/render/edges.js
/** The engine's ports as v12's sides. */
const SIDE_OF = {
	left: "L",
	right: "R",
	top: "T",
	bottom: "B"
};
const horizontal = (side) => side === "L" || side === "R";
/**
* v12's arrowhead (`ArchitectureDirectionArrow`) for an end on `side` at `end`, `size` across,
* moved as `ArchitectureDirectionArrowShift` moved it: its tip `tip` past the end, into the node.
*/
function arrowhead(side, end, size, tip = ARCHITECTURE_METRICS.arrowTip) {
	const h = size / 2;
	let x;
	let y;
	let pts;
	switch (side) {
		case "L":
			[x, y] = [end.x - size + tip, end.y - h];
			pts = [
				size,
				h,
				0,
				size,
				0,
				0
			];
			break;
		case "R":
			[x, y] = [end.x - tip, end.y - h];
			pts = [
				0,
				h,
				size,
				0,
				size,
				size
			];
			break;
		case "T":
			[x, y] = [end.x - h, end.y - size + tip];
			pts = [
				0,
				0,
				size,
				0,
				h,
				size
			];
			break;
		case "B":
			[x, y] = [end.x - h, end.y - tip];
			pts = [
				h,
				0,
				size,
				size,
				0,
				size
			];
	}
	return pts.map((v, i) => v + (i % 2 === 0 ? x : y));
}
/** `p` run on along its side's axis to where v12 ended the edge on `end`. */
function endPoint(p, side, group, end, sizes) {
	if (group || !end) return p;
	const { box } = end;
	if (end.junction) return horizontal(side) ? {
		x: box.x,
		y: p.y
	} : {
		x: p.x,
		y: box.y
	};
	if (horizontal(side) && box.width > sizes.iconSize) {
		const half = sizes.iconSize / 2;
		return {
			x: side === "L" ? box.x - half : box.x + half,
			y: p.y
		};
	}
	return p;
}
/** The route without repeated points or points in the middle of a straight run. */
function corners(points) {
	const out = [];
	for (const p of points) {
		const last = out[out.length - 1];
		if (last && last.x === p.x && last.y === p.y) continue;
		const before = out[out.length - 2];
		if (before && last && (before.x === last.x && last.x === p.x || before.y === last.y && last.y === p.y)) out.pop();
		out.push(p);
	}
	return out;
}
const lengthOf = (points) => {
	let sum = 0;
	for (let i = 1; i < points.length; i++) sum += Math.hypot(points[i].x - points[i - 1].x, points[i].y - points[i - 1].y);
	return sum;
};
/** The box a `width` × `height` label centred on `at` covers once turned `angle` degrees. */
function turnedExtent(at, width, height, angle) {
	const r = angle * Math.PI / 180;
	const c = Math.abs(Math.cos(r));
	const s = Math.abs(Math.sin(r));
	const hw = (width * c + height * s) / 2;
	const hh = (width * s + height * c) / 2;
	return {
		x0: at.x - hw,
		y0: at.y - hh,
		x1: at.x + hw,
		y1: at.y + hh
	};
}
/**
* v12's `getArchitectureDirectionXYFactors`: which way from the corner a bend's label goes, into
* the corner.
*/
function bendFactors(lhs, rhs) {
	const pair = /* @__PURE__ */ new Set([lhs, rhs]);
	if (pair.has("L")) return pair.has("T") ? [1, 1] : [1, -1];
	return pair.has("B") ? [-1, -1] : [-1, 1];
}
/** The two sides the route meets its ends by: the engine's ports, else the declared sides. */
function sidesOf(edge, route) {
	const ports = route.ports;
	return [ports?.source ? SIDE_OF[ports.source] : edge.lhsDir, ports?.target ? SIDE_OF[ports.target] : edge.rhsDir];
}
const distance = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);
/**
* Each head's size: `arrow`, but no more than keeps its base on its own end segment. A head's tip
* runs `tip` past the end into the node, so its base sits `size − tip` back along the segment:
* it fits while `size ≤ segment + tip`, or `segment / 2 + tip` when both heads share the line's
* one segment (GAPS T3). `compass`'s 12 px stubs leave 14 px, so the default 13.3 px heads keep
* their size.
*/
function headSizes(edge, points, sizes) {
	const n = points.length;
	const first = distance(points[0], points[1]);
	const last = distance(points[n - 2], points[n - 1]);
	const shared = n === 2 && edge.lhsInto && edge.rhsInto;
	const fit = (leg) => Math.max(0, Math.min(sizes.arrow, (shared ? leg / 2 : leg) + sizes.arrowTip));
	return [fit(first), fit(last)];
}
/** Where an edge's line, heads and label go. */
function edgeScene({ edge, route, source, target, label }, sizes, font, ctx) {
	const raw = route.points;
	const [lhs, rhs] = sidesOf(edge, route);
	const start = endPoint(raw[0], lhs, edge.lhsGroup, source, sizes);
	const end = endPoint(raw[raw.length - 1], rhs, edge.rhsGroup, target, sizes);
	const points = corners([
		start,
		...raw.slice(1, -1),
		end
	]);
	const line = points.length > 1 ? points : [start, end];
	const [startHead, endHead] = headSizes(edge, line, sizes);
	const heads = [];
	if (edge.lhsInto) heads.push(arrowhead(lhs, start, startHead, sizes.arrowTip));
	if (edge.rhsInto) heads.push(arrowhead(rhs, end, endHead, sizes.arrowTip));
	const shrunk = edge.lhsInto && startHead < sizes.arrow || edge.rhsInto && endHead < sizes.arrow;
	const placed = label && placeLabel({
		edge,
		route,
		label,
		lhs,
		rhs
	}, line, font, ctx);
	return {
		ast: edge.astId,
		points: line,
		heads,
		shrunk,
		...placed ? { label: placed } : {}
	};
}
function axisOf(lhs, rhs) {
	if (horizontal(lhs) !== horizontal(rhs)) return "XY";
	return horizontal(lhs) ? "X" : "Y";
}
/** v12's wrap width: the line, two thirds of it on Y (clear of the service labels), half on a bend. */
function wrapWidth(axis, dx, dy) {
	if (axis === "X") return dx;
	return axis === "Y" ? dy / ARCHITECTURE_METRICS.verticalLabelWrap : dx / 2;
}
function placeLabel({ edge, route, label: measured, lhs, rhs }, points, font, ctx) {
	const raw = route.points;
	const bends = points.length - 2;
	if (bends > 1) {
		const at = route.label ?? middleOf(points);
		return {
			box: measured,
			at,
			angle: 0,
			about: at,
			extent: turnedExtent(at, measured.width, measured.height, 0)
		};
	}
	const start = points[0];
	const end = points[points.length - 1];
	const mid = bends === 1 ? points[1] : route.label ?? {
		x: (raw[0].x + raw[raw.length - 1].x) / 2,
		y: (raw[0].y + raw[raw.length - 1].y) / 2
	};
	const dx = Math.abs(start.x - end.x);
	const dy = Math.abs(start.y - end.y);
	const axis = axisOf(lhs, rhs);
	const wrap = wrapWidth(axis, dx, dy);
	const source = readArchitectureLabel(edge.title, edge.titleMarkdown, ctx);
	const box = layoutLabel(source.text, font, wrap > 0 ? wrap : 1e400, ctx.measurer, {
		...source,
		inline: ctx.inline,
		role: "edge"
	});
	if (box.lines.length === 0) return void 0;
	if (axis === "XY") {
		const [fx, fy] = bendFactors(lhs, rhs);
		const angle = -fx * fy * ARCHITECTURE_METRICS.bendLabelTurn;
		const side = (box.width + box.height) / Math.SQRT2;
		const at = {
			x: mid.x + fx * side / 2,
			y: mid.y + fy * side / 2
		};
		return {
			box,
			at,
			angle,
			about: at,
			extent: turnedExtent(at, box.width, box.height, angle)
		};
	}
	const drop = font.size + (box.height - box.lineHeight) / 2;
	const at = {
		x: mid.x,
		y: mid.y + drop
	};
	if (axis === "X") return {
		box,
		at,
		angle: 0,
		about: mid,
		extent: turnedExtent(at, box.width, box.height, 0)
	};
	const centre = {
		x: mid.x + drop,
		y: mid.y
	};
	return {
		box,
		at,
		angle: ARCHITECTURE_METRICS.verticalLabelTurn,
		about: mid,
		extent: turnedExtent(centre, box.width, box.height, ARCHITECTURE_METRICS.verticalLabelTurn)
	};
}
/** The point halfway along `points`. */
function middleOf(points) {
	const half = lengthOf(points) / 2;
	let walked = 0;
	for (let i = 1; i < points.length; i++) {
		const a = points[i - 1];
		const b = points[i];
		const step = Math.hypot(b.x - a.x, b.y - a.y);
		if (walked + step >= half && step > 0) {
			const t = (half - walked) / step;
			return {
				x: a.x + (b.x - a.x) * t,
				y: a.y + (b.y - a.y) * t
			};
		}
		walked += step;
	}
	return points[0];
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/render/paint.js
function paints(theme, dash) {
	return {
		edge: theme.color("archEdgeColor"),
		edgeWidth: theme.length("archEdgeWidth"),
		arrow: theme.color("archEdgeArrowColor"),
		border: theme.color("archGroupBorderColor"),
		borderWidth: theme.length("archGroupBorderWidth"),
		dash: String(dash),
		text: theme.color("textColor")
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/render/render.js
/**
* Draws a laid-out architecture diagram through the SvgWriter (DESIGN §7, spec #525 T4). The
* layout (`layoutArchitecture`) measured everything and `compass` placed it; this file paints it
* in v12's order (`architectureRenderer.ts:625-631`): `g.architecture-edges`, then
* `g.architecture-services` (services, then junctions), then `g.architecture-groups`, drawn last
* with no fill so the edges and services show through.
*
* v12's class names stay. Each service, junction and group is one `g` with `data-id` and
* `data-ast` (its AST id, D508), and so is each edge's `path.edge`; labels, arrowheads and icons
* carry `data-id` only, or nothing (R-PARSE-8). No element has an id but the accessible title and
* description (`${idPrefix}-title`, `-desc`); the model's `title` is not drawn (v12 never drew
* it). Services and junctions are translated to their corner, as v12's were; everything else
* has absolute coordinates. v12 never sketched architecture (D301), so its outlines are plain
* leaves, not `w.outline`: the hand-drawn look leaves it as it is
* (`e2e/diagrams/architecture/hand-drawn.txt`).
*/
/** Writes the whole `<svg>` document for a laid-out architecture diagram. */
function renderArchitecture(model, layout, ctx, w) {
	const { sizes, font } = layout.architecture;
	const paint = paints(ctx.theme, sizes.groupDash);
	const edges = planEdges(model, layout, ctx);
	const scene = {
		w,
		model,
		layout,
		ctx,
		paint,
		sizes,
		font,
		edges,
		bounds: boundsOf(layout, edges),
		unresolved: []
	};
	openRoot(scene);
	drawEdges(scene);
	drawNodes(scene);
	drawGroups(scene);
	w.close();
	if (scene.unresolved.length > 0) iconsNotRendered(ctx, scene.unresolved);
	const missing = edges.filter((e) => e.points.length < 2).map((e) => e.ast);
	if (missing.length > 0) ctx.warn({
		code: ARCHITECTURE_EDGE_NOT_DRAWN,
		message: `The layout engine routed no line for ${listNames(missing)}; ${missing.length === 1 ? "it is" : "they are"} left out of the drawing.`
	});
	const shrunk = edges.filter((e) => e.shrunk).length;
	if (shrunk > 0) ctx.warn({
		code: ARCHITECTURE_ARROW_SHRUNK,
		message: `The arrowheads of ${String(shrunk)} edge${shrunk === 1 ? "" : "s"} were shrunk to fit their line: at architecture.iconSize ${String(sizes.iconSize)} they are longer than the line's end.`
	});
}
/**
* Each edge's scene, from the engine's route and the boxes of its two ends; an edge the engine
* routed none for keeps a scene with no points, so it still has its element (D508).
*/
function planEdges(model, layout, ctx) {
	const { sizes, font, edges: views } = layout.architecture;
	const junctions = new Set(model.junctions.map((j) => j.id));
	const endOf = (id) => {
		const box = layout.nodes.get(id);
		return box && {
			box,
			junction: junctions.has(id)
		};
	};
	return views.map((v) => {
		const edge = model.edges[v.index];
		const route = layout.edges.get(v.id);
		if (!route || route.points.length < 2) return {
			ast: edge.astId,
			points: [],
			heads: [],
			shrunk: false
		};
		const source = endOf(edge.lhsId);
		const target = endOf(edge.rhsId);
		return edgeScene({
			edge,
			route,
			...source ? { source } : {},
			...target ? { target } : {},
			...v.label ? { label: v.label } : {}
		}, sizes, font, ctx);
	});
}
/** The layout's box, grown to hold every edge label and arrowhead. */
function boundsOf(layout, edges) {
	let x0 = 0;
	let y0 = 0;
	let x1 = layout.width;
	let y1 = layout.height;
	const take = (x, y) => {
		x0 = Math.min(x0, x);
		y0 = Math.min(y0, y);
		x1 = Math.max(x1, x);
		y1 = Math.max(y1, y);
	};
	for (const e of edges) {
		for (const head of e.heads) for (let i = 0; i + 1 < head.length; i += 2) take(head[i], head[i + 1]);
		if (e.label) {
			take(e.label.extent.x0, e.label.extent.y0);
			take(e.label.extent.x1, e.label.extent.y1);
		}
	}
	return {
		x0: Math.floor(x0),
		y0: Math.floor(y0),
		x1: Math.ceil(x1),
		y1: Math.ceil(y1)
	};
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot({ w, model, ctx, bounds }) {
	const { theme, config } = ctx;
	const section = config.architecture ?? {};
	const attrs = {
		"font-family": theme.font(),
		"font-size": theme.length("fontSize")
	};
	openSvgRoot(w, ctx, {
		name: "architecture",
		viewBox: [
			bounds.x0,
			bounds.y0,
			Math.max(1, bounds.x1 - bounds.x0),
			Math.max(1, bounds.y1 - bounds.y0)
		],
		maxWidth: section.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs
	});
}
/** A label in v12's `architecture-service-label` group, `data-id` its owner's AST id. */
function drawLabel({ w, paint }, owner, box, x, y, turn) {
	w.open("g", {
		class: "architecture-service-label",
		"data-id": owner,
		transform: turn && turn.angle !== 0 ? rotate(turn.angle, turn.about.x, turn.about.y) : void 0
	});
	w.label(box, x, y, { fill: paint.text });
	w.close();
}
/** `g.architecture-edges`: per edge a `g` with its `path.edge`, `polygon.arrow` heads and label. */
function drawEdges(scene) {
	const { w, paint, edges } = scene;
	w.open("g", { class: "architecture-edges" });
	for (const e of edges) {
		const { ast } = e;
		w.open("g");
		if (e.points.length < 2) {
			w.leaf("path", {
				class: "edge",
				"data-id": ast,
				"data-ast": ast
			});
			w.close();
			continue;
		}
		const d = w.path();
		e.points.forEach((p, k) => k === 0 ? d.moveTo(p.x, p.y) : d.lineTo(p.x, p.y));
		w.plainEdge({
			class: "edge",
			"data-id": ast,
			"data-ast": ast,
			d: d.done(),
			fill: "none",
			stroke: paint.edge,
			"stroke-width": paint.edgeWidth
		});
		for (const head of e.heads) w.leaf("polygon", {
			class: "arrow",
			"data-id": ast,
			points: head,
			fill: paint.arrow
		});
		if (e.label) drawLabel(scene, ast, e.label.box, e.label.at.x, e.label.at.y, e.label);
		w.close();
	}
	w.close();
}
/** `g.architecture-services`: every service in model order, then every junction (v12). */
function drawNodes(scene) {
	const { w, layout } = scene;
	const views = layout.architecture.nodes;
	w.open("g", { class: "architecture-services" });
	for (const v of views) if (v.kind === "service") drawService(scene, v);
	for (const v of views) if (v.kind === "junction") drawJunction(scene, v);
	w.close();
}
/**
* One service, translated to its icon's corner: its label under the icon (v12 wrote it first),
* then its icon, its text icon, or v12's dashed outline when it has neither.
*/
function drawService(scene, v) {
	const { w, model, layout, ctx, paint, sizes, font } = scene;
	const box = layout.nodes.get(v.id);
	if (!box) return;
	const service = model.services[v.index];
	const size = sizes.iconSize;
	w.open("g", {
		class: "architecture-service",
		"data-id": service.astId,
		"data-ast": service.astId,
		transform: translate(box.x - size / 2, box.y - box.height / 2)
	});
	if (v.label) drawLabel(scene, service.astId, v.label, sizes.labelAt.x, sizes.labelAt.y + v.label.height / 2);
	const corner = {
		x: 0,
		y: 0
	};
	if (service.icon !== void 0) {
		if (drawIcon(w, ctx, service.icon, size, corner)) scene.unresolved.push(service.icon);
	} else if (service.iconText) drawTextIcon(w, fitTextIcon(service.iconText, service.iconTextMarkdown, sizes, font, ctx), size, corner);
	else {
		const r = sizes.serviceCorner;
		const d = w.path().moveTo(0, size).lineTo(0, r).quadTo(0, 0, r, 0).lineTo(size - r, 0).quadTo(size, 0, size, r).lineTo(size, size).close().done();
		w.leaf("path", {
			class: "node-bkg",
			d,
			fill: "none",
			stroke: paint.border,
			"stroke-width": paint.borderWidth,
			"stroke-dasharray": paint.dash
		});
	}
	w.close();
}
/** One junction: v12's invisible `iconSize` box, so `data-id` has an element to sit on. */
function drawJunction({ w, model, layout, sizes }, v) {
	const box = layout.nodes.get(v.id);
	if (!box) return;
	const junction = model.junctions[v.index];
	const size = sizes.iconSize;
	w.open("g", {
		class: "architecture-junction",
		"data-id": junction.astId,
		"data-ast": junction.astId,
		transform: translate(box.x - size / 2, box.y - size / 2)
	});
	w.leaf("rect", {
		width: size,
		height: size,
		"fill-opacity": 0
	});
	w.close();
}
/**
* `g.architecture-groups`, after everything else: per group its dashed `rect.node-bkg`, then its
* title band (the engine placed it): the icon, then the label, start-anchored.
*/
function drawGroups(scene) {
	const { w, model, layout, ctx, paint, sizes } = scene;
	w.open("g", { class: "architecture-groups" });
	for (const v of layout.architecture.groups) {
		const box = layout.groups.get(v.id);
		if (!box) continue;
		const group = model.groups[v.index];
		w.open("g", {
			class: "architecture-group",
			"data-id": group.astId,
			"data-ast": group.astId
		});
		w.leaf("rect", {
			class: "node-bkg",
			x: box.x - box.width / 2,
			y: box.y - box.height / 2,
			width: box.width,
			height: box.height,
			fill: "none",
			stroke: paint.border,
			"stroke-width": paint.borderWidth,
			"stroke-dasharray": paint.dash
		});
		if (v.title) {
			const left = box.title.x - v.title.width / 2;
			const middle = box.title.y;
			const icon = group.icon !== void 0 ? sizes.groupIcon : 0;
			if (group.icon !== void 0) {
				const at = {
					x: left,
					y: middle - icon / 2
				};
				if (drawIcon(w, ctx, group.icon, icon, at)) scene.unresolved.push(group.icon);
			}
			if (v.label) {
				const x = left + icon + sizes.groupLabelGap;
				drawLabel(scene, group.astId, startAnchored(v.label), x + v.label.width / 2, middle);
			}
		}
		w.close();
	}
	w.close();
}
/** `label` drawn from its left edge (`text-anchor: start`), as v12 drew a group's title. */
function startAnchored(label) {
	return label.left ? label : {
		...label,
		left: true
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("archEdgeColor aec color - archEdgeArrowColor aea color - archEdgeWidth aew length - archGroupBorderColor agc color - archGroupBorderWidth agw length -");
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/theme/table.js
/**
* Architecture's theme table (`DiagramPlugin.theme`, D331, spec #525 "Integration"): one light
* rule, which dark themes inherit, as v12 set the five variables in every theme file (D227: the
* families differ through the shared vocabulary only).
*
* - The edge: `lineColor`, as v12's `updateColors` set it. In the classic family
*   `defaultLinkColor`, which is `lineColor` except where `dark` pins v12's `#d3d3d3`: v12's
*   `dark` keeps its edges under a `lineColor` override, the other themes follow it (D656).
*   Arrowheads (`archEdgeArrowColor`) inherit `archEdgeColor` so overriding only `archEdgeColor`
*   recolours heads to match, while an explicit `archEdgeArrowColor` still wins (D813).
* - The group border: v12 copied `primaryBorderColor` in each theme's constructor, before the
*   theme recomputed it, so it drew the constructor's border. `calloutBorder` is that colour
*   (the D332 input gitGraph's tags read: the author's `primaryBorderColor`, else v12's resolved
*   border), so `inline(calloutBorder, primaryBorderColor)` gives v12's border in ten themes,
*   where `primaryBorderColor` gives it in five (GAPS T4).
* - The widths: v12's `3` (no unit, so px) and `2px` in every theme.
*
* v12's `base` pinned `#777` and `#000` where every other theme derived them; no trait separates
* `base` from `default`, so it takes the rule (D541, a family-rule approximation the oracle
* theme spec lists in `DIFFERENCES`, with a MIGRATION.md row). It names no theme (D331).
*/
const WIDTHS = { tokens: {
	archEdgeWidth: 3,
	archGroupBorderWidth: 2
} };
const theme = {
	vars: THEME_VARIABLE_TABLE,
	rules: { light: {
		archEdgeColor: "lineColor",
		archEdgeArrowColor: "archEdgeColor",
		archGroupBorderColor: "inline(calloutBorder, primaryBorderColor)"
	} },
	families: {
		classic: {
			...WIDTHS,
			rules: {
				archEdgeColor: "defaultLinkColor",
				archEdgeArrowColor: "archEdgeColor"
			}
		},
		redux: WIDTHS,
		indigo: { fallback: "redux" },
		neo: { fallback: "redux" }
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-architecture@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-architecture/dist/plugin.js
/**
* The architecture plugin (DESIGN §12.1, spec #525): `layoutKind: 'graph'`, laid out by the
* engine `layout` names, `compass` unless a config layer sets another (D284, D326, D560;
* `layered` and `dagre` warn what they leave out, `layout/engine.ts`). `parse` takes
* the whole source; `layout` measures and calls `ctx.layout()` only, so no engine is bundled
* here; `render` writes the whole `<svg>` document. Its text entry loads separately (D931). `icons` lists the pack icons
* an icons extension should load (D505); `labels` every text label layout sees. `theme` is the
* package's table over v12's five `arch*` variables (D331). The registry loads it from the
* package's `mermaid` manifest (#618); `configDefaults` are the `architecture` section's generated
* defaults (none of the ignored keys: D763).
*/
const architecture = {
	id: "architecture",
	formats: ["svg", "ascii"],
	[cellLayout]: () => import("./ascii-954e9032.js").then((entry) => entry.layoutCells),
	layoutKind: "graph",
	layoutEngine: architectureLayoutEngine,
	configDefaults: architectureConfigDefaults,
	detector: (text) => detectArchitecture(text),
	parse: (text, ctx) => {
		const { maxNodes, maxEdges, maxDepth } = ctx.limits ?? resolveLimits(ctx.config);
		return parseArchitecture(text, {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxEdges,
			maxDepth
		});
	},
	labels: architectureLabels,
	icons: architectureIcons,
	layout: (model, ctx) => layoutForUnits(model, ctx, layoutArchitecture),
	render: (model, layout, ctx, w) => renderArchitecture(model, layout, ctx, w),
	theme
};
export { architecture };
