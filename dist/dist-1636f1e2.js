import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { r as STOP } from "./support-37177b07.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { i as textStatements, l as RuleLexer, r as textProbeMode, s as unreadAccessibility, u as commonTrivia } from "./rule-text-7fcea05e.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-info@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-info/dist/layout.js
/** v12's canvas and text position (`infoRenderer.ts`), in px. */
const INFO_METRICS = {
	width: 400,
	height: 100,
	x: 100,
	y: 40,
	fontSize: 32,
	/** v12 sets no weight: normal. */
	weight: 400
};
/** Lays out the version line in px. */
function layoutInfo(ctx) {
	const m = INFO_METRICS;
	const text = `v${ctx.version}`;
	const font = {
		family: ctx.theme.value("fontFamily"),
		size: m.fontSize,
		weight: m.weight
	};
	const half = ctx.measurer.width(text, font, 0) / 2;
	const { ascent, descent } = ctx.measurer.metrics(font);
	const left = Math.min(0, m.x - half);
	const top = Math.min(0, m.y - ascent);
	const right = Math.max(m.width, m.x + half);
	const bottom = Math.max(m.height, m.y + descent);
	return {
		text,
		x: m.x,
		y: m.y,
		fontSize: m.fontSize,
		bounds: {
			x: left,
			y: top,
			width: right - left,
			height: bottom - top
		}
	};
}
const T = {
	/** The `showInfo` keyword. */
	ShowInfo: 16,
	/** The `info` keyword. */
	Info: 17,
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
	AccDescr: 18,
	/** `accTitle: …` to `%%` or the line end, with the blanks before it. */
	AccTitle: 19,
	/** `title …` to `%%` or the line end, with the blanks before it. */
	Title: 20,
	/** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
	Yaml: 21
};
/**
* Trivia for the info parser: the shared trivia kinds and {@link T.Yaml}. In-text `%%` comments
* are `Kind.Comment` and `%%{…}%%` directives `Kind.Directive`, like the spans v12 removed
* before lexing.
*/
const INFO_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml);
T.ShowInfo, T.Info, T.AccDescr, T.AccTitle, T.Title, Kind.Newline, T.Yaml, Kind.Directive, Kind.Comment, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-info@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-info/dist/parser/lexer.js
/**
* Info lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`, built
* from `info.langium` and `common.langium`), in its order (parser-method §1, D213):
*
*   showInfo, info, ACC_DESCR, ACC_TITLE, TITLE, NEWLINE, WHITESPACE (skipped), YAML,
*   DIRECTIVE, SINGLE_LINE_COMMENT (hidden).
*
* It is pie's lexer (`diagram-pie`, #304) with pie's own rules (`:`, NUMBER_PIE, STRING) taken
* out: both grammars take every other terminal from `common.langium`. Chevrotain facts it
* reproduces: the first rule in order wins (no longest match, no rule here has a longer
* alternative); `\s`/`\S` are JS's; `[^\n\r]` stops at LF and CR only. Where no rule matches it
* writes one `Error` token over the characters up to the next offset where one does, as
* Chevrotain skips them.
*
* Like the other v13 lexers it lexes the text v12 lexed (pitfall 1): the source view
* ({@link sourceView}) cuts the comment lines, directives and dropped `;` v12 removed, and
* marks the tag quotes it turned into `'`; every token maps back to its range in the source,
* which is never rewritten, and each removed span is a trivia token in source order. v12 turned
* CRLF and CR into LF; here a CRLF is one line break and a lone CR is one, as LF would be.
* Entities need nothing: v12's placeholders lex as the `#…;` they replace.
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5): an `accDescr {…}`, YAML or
* directive scan that failed is not repeated for a start it covered.
*/
/** The shared terminals' kinds, and about how many characters one token takes. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	yaml: T.Yaml,
	charsPerToken: 8
};
/**
* Lex the info body `src[from…]`. `view` comes from {@link sourceView} (default options: v12's
* info ran every shared rewrite).
*/
function lex(src, from, view) {
	return new InfoLexer(src, from, view, OPTIONS).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var InfoLexer = class extends RuleLexer {
	tail = commonTrivia(this.text, this.match.bind(this), this.directiveOrComment.bind(this), this.yaml.bind(this));
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const c = this.text.charCodeAt(p);
		let e = this.keyword("showInfo", p, T.ShowInfo);
		if (e < 0) e = this.keyword("info", p, T.Info);
		if (e < 0) e = this.accessibility(p);
		return e < 0 ? this.tail(p, c) : e;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-info@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-info/dist/parser/parser.js
/**
* Info parser: recursive descent over the significant {@link lex} tokens (gated against v12's
* Langium lexer), producing an {@link InfoModel}, the typed AST, statement spans and
* diagnostics (DESIGN §4.2).
*
* The grammar is v12's `info.langium` (with `common.langium`), ported rule for rule;
* `grammar/info.ebnf` is the normative form:
*
*     Info: NEWLINE* "info" NEWLINE* ("showInfo" NEWLINE*)? TitleAndAccessibilities?
*     TitleAndAccessibilities: ((ACC_DESCR | ACC_TITLE | TITLE) EOL)+
*     EOL: NEWLINE+ | EOF
*
* so it accepts and rejects what v12's parser does. Unlike v12 it does not stop at the first
* error: it reports it, skips to the next line break and carries on (R-PARSE-4).
*/
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
const DOC = [
	...TEXT,
	Kind.Newline,
	Kind.EOF
];
const AFTER_INFO = [T.ShowInfo, ...DOC];
const HEAD = [T.Info, Kind.Newline];
/** `title`, `accTitle` and `accDescr` by token kind. */
const TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`info`", [T.Info]],
	["`showInfo`", [T.ShowInfo]],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
const ONE_PER_LINE = "put each statement on a line of its own";
const ONLY = "an info diagram holds `info`, an optional `showInfo`, and `title`, `accTitle:` or `accDescr` statements";
/** Parse an info diagram. Never throws: problems are error diagnostics. */
function parseInfo(src, options = {}) {
	return new InfoParser(src, options).parse();
}
const GRAMMAR = {
	lex,
	trivia: INFO_TRIVIA,
	probeMode: /* @__PURE__ */ textProbeMode({
		texts: TEXTS,
		accDescr: T.AccDescr
	}),
	expected: EXPECTED,
	statements: TEXT,
	onePerLine: ONE_PER_LINE
};
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var InfoParser = class extends RuleParser {
	options;
	children = [];
	showInfo = false;
	/** The last in-text value of each (v12's Langium assignments: the last one wins). */
	texts = {
		title: "",
		accTitle: "",
		accDescr: ""
	};
	constructor(src, options) {
		const given = options.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, options.probe);
		this.options = options;
	}
	parse() {
		this.statement(() => this.header());
		this.document();
		return this.finish({ showInfo: this.showInfo }, this.texts, this.children, this.options);
	}
	/** Text no token rule matched: an unclosed `accDescr {`, `accTitle` without `:`, or a word. */
	unmatched(where) {
		const { st } = this;
		const text = this.raw();
		if (unreadAccessibility(st.diagnostics, text, where)) throw STOP;
		const shown = text.length > 24 ? `${text.slice(0, 24)}…` : text;
		st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected text \`${shown}\`; ${ONLY}.`, where);
		throw STOP;
	}
	failHint() {
		const k = this.kind();
		if (k === T.ShowInfo) return "`showInfo` goes once, after `info` and before any other statement";
		if (k === T.Info) return "a diagram has one `info`, at its start";
		if (TEXT.includes(k)) return ONE_PER_LINE;
	}
	/** `NEWLINE* "info" NEWLINE* ("showInfo")?` (the `NEWLINE*` after it is the document's). */
	header() {
		this.skipNewlines(HEAD);
		const range = this.range(this.expect(T.Info));
		const node = {
			id: "info",
			type: "Header",
			range,
			showInfo: false
		};
		this.children.push(node);
		this.skipNewlines(AFTER_INFO);
		if (this.kind() === T.ShowInfo) {
			range.end = this.range(this.i++).end;
			this.showInfo = node.showInfo = true;
		}
		this.st.statement("header", range);
	}
	/** `TitleAndAccessibilities? EOF`, with the line breaks between. */
	document() {
		this.eachLine(DOC, (k) => {
			const text = TEXTS[k];
			if (text) this.textStatement(text, this.texts, this.children);
			else this.fail(DOC);
		});
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-info@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-info/dist/parser/detect.js
/**
* Info detection, as v12's `infoDetector` saw the text (`/^\s*info/`, case-sensitive): after
* the front matter, with directives and `%%` comments removed. `infox` is detected too, and
* then rejected by the parser, as in v12.
*/
function detectInfo(src, pre = preprocess(src)) {
	return src.startsWith("info", diagramStart(src, pre));
}
// node_modules/.pnpm/@mermaid-js+diagram-info@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-info/dist/render.js
/** Writes the whole `<svg>` document for the info diagram. */
function renderInfo(model, layout, ctx, w) {
	const fill = ctx.theme.color("textColor");
	openRoot(model, layout, ctx, w);
	w.open("text", {
		class: "version",
		"data-ast": "info",
		x: layout.x,
		y: layout.y,
		"font-size": layout.fontSize,
		"text-anchor": "middle",
		fill
	});
	w.text(layout.text);
	w.close();
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot(model, layout, ctx, w) {
	const { theme } = ctx;
	const { x, y } = layout.bounds;
	const width = Math.ceil(layout.bounds.width);
	const height = Math.ceil(layout.bounds.height);
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "info",
		viewBox: [
			x,
			y,
			width,
			height
		],
		maxWidth: true,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-info@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-info/dist/plugin.js
/**
* The info plugin (DESIGN §12.1, #420): `layoutKind: 'custom'` with its own `InfoLayout`.
* `parse` takes the whole source; `layout` measures the version line on v12's canvas;
* `render` writes the whole `<svg>` document. Text output is the `./ascii` entry (D320). The
* registry loads it from the package's `mermaid` manifest. Info has no config section: v12
* read none.
*/
const info = {
	id: "info",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	detector: (text) => detectInfo(text),
	parse: (text, ctx) => parseInfo(text, { preprocessed: ctx.preprocessed }),
	layout: (_model, ctx) => layoutInfo(ctx),
	render: (model, layout, ctx, w) => renderInfo(model, layout, ctx, w)
};
export { info };
