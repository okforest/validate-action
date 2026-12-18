import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { t as pieSum } from "./shares-47748291.js";
import { i as scale, n as pathBuilder, o as translate } from "./path-ffe3e0d9.js";
import { t as RectUnion } from "./bounds-e361c249.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { c as idEscaper, n as ID_RESERVED, r as STOP, t as ID_CONTROL } from "./support-37177b07.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { i as textStatements, l as RuleLexer, r as textProbeMode, s as unreadAccessibility, u as commonTrivia } from "./rule-text-7fcea05e.js";
import { a as stringValue, r as isMarkdownString } from "./common-values-dd46cd35.js";
import { n as isDigit } from "./word-space-9a1d88ed.js";
import { n as centreX, r as centreY, s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/layout/arc.js
/**
* d3's `pie()`, `arc()` and `centroid()` (d3-shape 3), re-implemented for the pie layout and
* renderer (spec #288, R-PERF-2): no padding, no corner radius, angles in radians clockwise
* from 12 o'clock.
*/
const TAU = 2 * Math.PI;
const HALF_PI = Math.PI / 2;
/** d3-shape's `epsilon`: radii and angles closer than this count as equal. */
const EPSILON = 1e-12;
/**
* d3 `pie().sort(null)` over `values`: input order, from 0 to 2π, each angle in proportion to
* its value. A zero sum gives every slice zero angles, as d3 does.
*/
function pieAngles(values) {
	let sum = 0;
	for (const v of values) if (v > 0) sum += v;
	const k = sum ? TAU / sum : 0;
	const finiteScale = Number.isFinite(k);
	const out = [];
	let a0 = 0;
	for (const v of values) {
		const angle = finiteScale ? v * k : v / sum * TAU;
		const a1 = a0 + (v > 0 ? angle : 0);
		out.push({
			startAngle: a0,
			endAngle: a1
		});
		a0 = a1;
	}
	return out;
}
/** d3 `arc().centroid()`: the middle of the arc between `inner` and `outer`, about (0, 0). */
function centroid(a, inner, outer) {
	const r = (inner + outer) / 2;
	const t = (a.startAngle + a.endAngle) / 2 - HALF_PI;
	return {
		x: Math.cos(t) * r,
		y: Math.sin(t) * r
	};
}
/**
* d3 `arc()`'s path for a slice about (0, 0): the outer arc, then the inner arc back, or the
* centre without a hole. A slice of the whole circle is two half arcs (and a ring with a hole),
* as d3-path draws it.
*/
function slicePath(a, inner, outer) {
	let r0 = inner;
	let r1 = outer;
	if (r1 < r0) [r0, r1] = [r1, r0];
	const p = pathBuilder();
	const a0 = a.startAngle - HALF_PI;
	const a1 = a.endAngle - HALF_PI;
	const da = Math.abs(a1 - a0);
	const cw = a1 > a0;
	const at = (r, t) => [r * Math.cos(t), r * Math.sin(t)];
	if (!(r1 > EPSILON)) return p.moveTo(0, 0).done();
	if (da > TAU - EPSILON) {
		circle(p, r1, a0, cw);
		if (r0 > EPSILON) circle(p, r0, a1, !cw);
		return p.close().done();
	}
	const [x01, y01] = at(r1, a0);
	const [x11, y11] = at(r1, a1);
	p.moveTo(x01, y01).arcTo(r1, r1, 0, da >= Math.PI, cw, x11, y11);
	if (r0 > EPSILON) {
		const [x10, y10] = at(r0, a1);
		const [x00, y00] = at(r0, a0);
		p.lineTo(x10, y10).arcTo(r0, r0, 0, da >= Math.PI, !cw, x00, y00);
	} else p.lineTo(0, 0);
	return p.close().done();
}
/** A whole circle of radius `r` from angle `t`, as d3-path's two half arcs. */
function circle(p, r, t, sweep) {
	const x = r * Math.cos(t);
	const y = r * Math.sin(t);
	p.moveTo(x, y).arcTo(r, r, 0, true, sweep, -x, -y).arcTo(r, r, 0, true, sweep, x, y);
}
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/layout/metrics.js
/**
* The pie layout's lengths (spec #288 §Layout, pitfall 13): v12 `pieRenderer.ts`'s constants in
* px, and every length derived from them. No other file in `layout/` writes a length literal
* (`packages/conformance/src/pie-layout-literals.spec.ts`).
*/
/** v12's fixed canvas and legend constants (`pieRenderer.ts` :38-42, :157-251). */
const HEIGHT = 450;
const MARGIN = 40;
const PIE_METRICS = {
	height: HEIGHT,
	width: HEIGHT,
	margin: MARGIN,
	radius: HEIGHT / 2 - MARGIN,
	swatch: 18,
	row: 22,
	legendTextX: 22,
	legendTextY: 14,
	rightLegendX: 216,
	columnGap: 22,
	titleY: 200,
	highlightScale: 1.05
};
/** v12's `pie` config defaults and bounds (`config.schema.yaml`): ratios, not lengths. */
const PIE_OPTIONS = {
	/** `textPosition`: the percentages at 0.75 of the radius. */
	textPosition: .75,
	/** `donutHole` counts only in (0, 0.9]. */
	maxDonutHole: .9
};
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/layout/layout.js
const ignoreWarning = () => void 0;
const POSITIONS = /* @__PURE__ */ new Set([
	"top",
	"bottom",
	"left",
	"right",
	"center"
]);
/**
* Title and legend go through core's label handler and label layout (D225, #1368), unwrapped as
* v12 drew them; the handler also warns about markdown drawn as written. A slice the parser
* marked as a markdown string holds its backticks, without its quotes. `suffix` is plain text.
*/
function labelMeasurer(ctx) {
	const inline = ctx.inline ? { inline: ctx.inline } : {};
	const reading = {
		config: ctx.config,
		warn: ctx.warn ?? ignoreWarning,
		...inline
	};
	return (text, f, suffix = "", markdown = false) => {
		const written = markdown ? text.slice(1, -1) : text;
		const source = readLabel(written, { markdown }, reading);
		return layoutLabel(source.text + suffix, f, 1e400, ctx.measurer, {
			...inline,
			...source
		});
	};
}
/** Lays out a pie chart in px. */
function layoutPie(model, ctx) {
	const family = ctx.theme.value("fontFamily");
	const font = (size) => ({
		family,
		size,
		weight: 400
	});
	const fonts = {
		title: font(ctx.theme.number("pieTitleTextSize")),
		section: font(ctx.theme.number("pieSectionTextSize")),
		legend: font(ctx.theme.number("pieLegendTextSize"))
	};
	const measure = labelMeasurer(ctx);
	const outerStrokeWidth = ctx.theme.number("pieOuterStrokeWidth");
	const strokeWidth = ctx.theme.number("pieStrokeWidth");
	const { textPosition, donut, position, highlight, hover } = optionsOf(ctx.config.pie ?? {});
	const { sections } = model;
	const legendText = sections.map((s) => measure(s.label, fonts.legend, model.showData ? ` [${s.value}]` : "", s.markdown));
	let longest = 0;
	for (const t of legendText) if (t.width > longest) longest = t.width;
	const title = model.title === void 0 ? void 0 : measure(model.title, fonts.title);
	const pitches = legendText.map((t) => PIE_METRICS.row + extraLines(t));
	const columns = legendColumns(pitches, position === "center" ? 1e400 : 2 * PIE_METRICS.radius);
	const columnPitch = PIE_METRICS.legendTextX + longest + PIE_METRICS.columnGap;
	const spread = (columns.count - 1) * columnPitch;
	const middle = PIE_METRICS.width / 2;
	const { rowX, rowY, shift, chartWidth, chartHeight } = legendPlace(position, {
		height: columns.height,
		longest,
		spread
	});
	const center = {
		x: middle + shift.x,
		y: PIE_METRICS.height / 2 + shift.y
	};
	const { unit, sum } = pieSum(sections.map((s) => s.value));
	const share = (v) => v / unit / sum * 100;
	const shown = sections.map((s, index) => ({
		s,
		index
	})).filter(({ s }) => share(s.value) >= 1);
	const angles = pieAngles(shown.map(({ s }) => s.value / unit));
	const textRadius = PIE_METRICS.radius * textPosition;
	const slices = shown.map(({ s, index }, i) => {
		const a = angles[i];
		const c = centroid(a, textRadius, textRadius);
		const anchor = {
			x: center.x + c.x,
			y: center.y + c.y
		};
		const text = measure(`${share(s.value).toFixed(0)}%`, fonts.section);
		return {
			index,
			ast: s.astId,
			label: s.label,
			value: s.value,
			startAngle: a.startAngle,
			endAngle: a.endAngle,
			colour: index % 12,
			anchor,
			percent: placed(text, anchor.x - text.width / 2, anchor.y),
			highlighted: !hover && highlight !== "" && s.label === highlight
		};
	});
	const top = PIE_METRICS.height / 2 + rowY;
	let rowTop = top;
	const legend = sections.map((s, index) => {
		const column = columns.column[index];
		if (column !== columns.column[index - 1]) rowTop = top;
		const x = middle + rowX + column * columnPitch;
		const y = rowTop;
		rowTop += pitches[index];
		return {
			index,
			ast: s.astId,
			colour: index % 12,
			swatch: {
				x,
				y,
				width: PIE_METRICS.swatch,
				height: PIE_METRICS.swatch
			},
			label: placed(legendText[index], x + PIE_METRICS.legendTextX, y + PIE_METRICS.legendTextY)
		};
	});
	const titleX = columns.count > 1 ? center.x : middle;
	const titleBox = title && placed(title, titleX - title.width / 2, PIE_METRICS.height / 2 - PIE_METRICS.titleY - extraLines(title));
	const outerRadius = PIE_METRICS.radius + outerStrokeWidth / 2;
	const box = new Box();
	const titleWidth = title?.width ?? 0;
	box.add({
		x: 0,
		y: 0,
		width: chartWidth,
		height: chartHeight
	});
	box.add({
		x: titleX - titleWidth / 2,
		y: 0,
		width: titleWidth,
		height: 0
	});
	box.circle(center, outerRadius + outerStrokeWidth / 2);
	box.circle(center, PIE_METRICS.radius + strokeWidth / 2);
	if (slices.some((s) => s.highlighted)) box.circle(center, (PIE_METRICS.radius + strokeWidth / 2) * PIE_METRICS.highlightScale);
	for (const s of slices) box.add(s.percent);
	for (const r of legend) {
		box.add(r.swatch);
		box.add(r.label);
	}
	if (titleBox) box.add(titleBox);
	return {
		center,
		radius: PIE_METRICS.radius,
		innerRadius: donut * PIE_METRICS.radius,
		textRadius,
		outerRadius,
		outerStrokeWidth,
		strokeWidth,
		slices,
		legend,
		...titleBox ? { title: titleBox } : {},
		hover,
		highlightScale: PIE_METRICS.highlightScale,
		fonts,
		bounds: box.rect()
	};
}
/** The `pie` options as v12 read them: a bad `donutHole` is 0, a bad `legendPosition` right. */
function optionsOf(pie) {
	const tp = pie.textPosition;
	const hole = pie.donutHole;
	const lp = pie.legendPosition;
	const highlight = typeof pie.highlightSlice === "string" ? pie.highlightSlice : "";
	return {
		textPosition: typeof tp === "number" && Number.isFinite(tp) ? tp : PIE_OPTIONS.textPosition,
		donut: typeof hole === "number" && hole > 0 && hole <= PIE_OPTIONS.maxDonutHole ? hole : 0,
		position: typeof lp === "string" && POSITIONS.has(lp) ? lp : "right",
		highlight,
		hover: highlight === "hover"
	};
}
/**
* Rows `pitches` px tall, in order, into columns no taller than `limit` (D616); a row taller
* than `limit` has a column to itself. A legend that fits is one column, as v12 drew it.
*/
function legendColumns(pitches, limit) {
	const column = [];
	let count = 1;
	let at = 0;
	let height = 0;
	for (const p of pitches) {
		if (at > 0 && at + p > limit) {
			count++;
			at = 0;
		}
		column.push(count - 1);
		at += p;
		if (at > height) height = at;
	}
	return {
		column,
		count,
		height
	};
}
/**
* v12's legend offsets per position (`pieRenderer.ts` :195-251) for a column `height` px tall
* (v12's `n * 22` when every label is one line), widened by the columns before the last (D616).
*/
function legendPlace(position, size) {
	const { height: total, longest, spread } = size;
	const centred = -(spread + longest) / 2 - PIE_METRICS.legendTextX;
	const side = PIE_METRICS.width + PIE_METRICS.margin + PIE_METRICS.legendTextX + longest + spread;
	const middle = -total / 2;
	const sideY = Math.max(-PIE_METRICS.radius, middle);
	const base = {
		shift: {
			x: 0,
			y: 0
		},
		chartWidth: PIE_METRICS.width + PIE_METRICS.margin,
		chartHeight: PIE_METRICS.height
	};
	switch (position) {
		case "center": return {
			...base,
			rowX: centred,
			rowY: middle
		};
		case "top": return {
			...base,
			rowX: centred,
			rowY: -PIE_METRICS.radius,
			shift: {
				x: 0,
				y: total + PIE_METRICS.row
			},
			chartHeight: PIE_METRICS.height + total
		};
		case "bottom": return {
			...base,
			rowX: centred,
			rowY: PIE_METRICS.radius + PIE_METRICS.row,
			chartHeight: PIE_METRICS.height + total
		};
		case "left": return {
			...base,
			rowX: -PIE_METRICS.radius - PIE_METRICS.legendTextX,
			rowY: sideY,
			shift: {
				x: longest + PIE_METRICS.legendTextX + spread,
				y: 0
			},
			chartWidth: side
		};
		case "right": return {
			...base,
			rowX: PIE_METRICS.rightLegendX,
			rowY: sideY,
			chartWidth: side
		};
	}
}
/** How much taller than one line a label is: 0 for one line (or none), as v12 drew every label. */
function extraLines(text) {
	return Math.max(0, text.height - text.lineHeight);
}
/** A label whose first baseline is at (`x`, `baseline`), its left edge at `x`. */
function placed(text, x, baseline) {
	return {
		x,
		y: baseline - text.baseline,
		width: text.width,
		height: text.height,
		text
	};
}
/** The union of what is drawn. */
var Box = class extends RectUnion {
	circle(c, r) {
		this.add({
			x: c.x - r,
			y: c.y - r,
			width: 2 * r,
			height: 2 * r
		});
	}
};
const T = {
	/** The `showData` keyword. */
	ShowData: 16,
	/** The `pie` keyword. */
	Pie: 17,
	Colon: 18,
	/** A slice value: `-?[0-9]+\.[0-9]+` or `-?(0|[1-9][0-9]*)`, never followed by `.`. */
	Number: 19,
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
	AccDescr: 20,
	/** `accTitle: …` to `%%` or the line end, with the blanks before it. */
	AccTitle: 21,
	/** `title …` to `%%` or the line end, with the blanks before it. */
	Title: 22,
	/** A `"…"` or `'…'` string; `\` escapes any character but a line end. */
	String: 23,
	/** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
	Yaml: 24
};
/**
* Trivia for the pie parser: the shared trivia kinds and {@link T.Yaml}. In-text `%%` comments
* are `Kind.Comment` and `%%{…}%%` directives `Kind.Directive`, like the spans v12 removed
* before lexing.
*/
const PIE_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml);
T.ShowData, T.Pie, T.Colon, T.Number, T.AccDescr, T.AccTitle, T.Title, T.String, Kind.Newline, T.Yaml, Kind.Directive, Kind.Comment, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/parser/lexer.js
/**
* Pie lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`, built
* from `pie.langium` and `common.langium`), in its order (parser-method §1, D213):
*
*   showData, pie, `:`, NUMBER_PIE, ACC_DESCR, ACC_TITLE, TITLE, STRING, NEWLINE,
*   WHITESPACE (skipped), YAML, DIRECTIVE, SINGLE_LINE_COMMENT (hidden).
*
* Chevrotain facts it reproduces: the first rule in order wins (no longest match, no rule
* here has a longer alternative); a regex backtracks inside a rule (`12.` is `1`, then an
* error); `\s`/`\S` are JS's; `[^\n\r]` stops at LF and CR only. Where no rule matches it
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
* Every scan is linear in the text (R-PARSE-7, pitfall 5): v12's number rule is quadratic on
* a long run of digits and its string rule on escaped quotes; here a digit run is scanned once,
* and a string, `accDescr {…}`, YAML or directive scan that failed is not repeated for a start
* it covered.
*/
/** The shared terminals' kinds, and about how many characters one token takes. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	string: T.String,
	yaml: T.Yaml,
	charsPerToken: 8
};
/**
* Lex the pie body `src[from…]`. `view` comes from {@link sourceView} (default options: v12's
* pie ran every shared rewrite).
*/
function lex(src, from, view) {
	return new PieLexer(src, from, view, OPTIONS).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var PieLexer = class extends RuleLexer {
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const c = this.text.charCodeAt(p);
		let e = this.keyword("showData", p, T.ShowData);
		if (e < 0) e = this.keyword("pie", p, T.Pie);
		if (e < 0 && c === 58) e = this.match(T.Colon, p + 1);
		if (e < 0 && (c === 45 || isDigit(c))) e = this.number(p);
		if (e < 0) e = this.accessibility(p);
		if (e < 0 && (c === 34 || c === 39)) e = this.string(p, c);
		return e < 0 ? this.tail(p, c) : e;
	}
	/**
	* NUMBER_PIE: `-?[0-9]+\.[0-9]+(?!\.)` or `-?(0|[1-9][0-9]*)(?!\.)`, with the regex's
	* backtracking: a digit run before a `.` gives up its last digit (`1.23.` is `1.2`, `12.` is
	* `1`).
	*/
	number(p) {
		const { text } = this;
		const s = text.charCodeAt(p) === 45 ? p + 1 : p;
		if (!isDigit(text.charCodeAt(s))) return -1;
		const d = this.digits(s);
		if (text.charCodeAt(d) === 46 && isDigit(text.charCodeAt(d + 1))) {
			const f = this.digits(d + 1);
			if (text.charCodeAt(f) !== 46) return this.match(T.Number, f);
			if (f - (d + 1) >= 2) return this.match(T.Number, f - 1);
		}
		if (text.charCodeAt(s) === 48) return text.charCodeAt(s + 1) === 46 ? -1 : this.match(T.Number, s + 1);
		if (text.charCodeAt(d) !== 46) return this.match(T.Number, d);
		return d - s >= 2 ? this.match(T.Number, d - 1) : -1;
	}
	tail = commonTrivia(this.text, this.match.bind(this), this.directiveOrComment.bind(this), this.yaml.bind(this));
};
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/parser/parser.js
/**
* Pie parser: recursive descent over the significant {@link lex} tokens (gated against v12's
* Langium lexer, #304), producing a {@link PieModel}, the typed AST, symbols, statement spans
* and diagnostics (DESIGN §4.2).
*
* The grammar is v12's `pie.langium` (with `common.langium`), ported rule for rule;
* `grammar/pie.ebnf` is the normative form:
*
*     Pie: NEWLINE* "pie" "showData"? (TitleAndAccessibilities | PieSection | NEWLINE)*
*     PieSection: STRING ":" NUMBER_PIE EOL
*     TitleAndAccessibilities: ((ACC_DESCR | ACC_TITLE | TITLE) EOL)+
*     EOL: NEWLINE+ | EOF
*
* so it accepts and rejects what v12's parser does. Unlike v12 it does not stop at the first
* error: it reports it, skips to the next line break and carries on (R-PARSE-4). A negative
* value is a semantic error with v12's message, and the statement goes on.
*/
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
const STATEMENT = [T.String, ...TEXT];
const DOC = [
	...STATEMENT,
	Kind.Newline,
	Kind.EOF
];
const AFTER_PIE = [T.ShowData, ...DOC];
const HEAD = [T.Pie, Kind.Newline];
/**
* Kinds a probe's cursor follows rather than extends: `:`, and a label, which its closing quote
* ends (right after `"Dogs"` the parser expects `:`).
*/
const PROBE_FOLLOWS = kindSet(T.Colon, T.String);
/** `title`, `accTitle` and `accDescr` by token kind. */
const TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`pie`", [T.Pie]],
	["`showData`", [T.ShowData]],
	["a section such as `\"Dogs\" : 42`", [T.String]],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["`:` and a value", [T.Colon]],
	["a value such as `42` or `3.5`", [T.Number]],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
const ONE_PER_LINE = "put each section and statement on a line of its own";
/**
* `%`, `>`, `@` and `#` percent-encoded, as in every AST id (DESIGN §4.2), and so are the
* characters XML 1.0 cannot hold (C0 controls but tab, LF and CR; DEL; lone surrogates; U+FFFE,
* U+FFFF), which a label can carry through `\0`, `\b`, `\f`, `\v` or the source: the SVG
* writer drops them, so `data-ast` would not be the id (#306). Two hex digits up to U+007F,
* four above, so the encoding stays one-to-one.
*/
const esc = /* @__PURE__ */ idEscaper(`${ID_RESERVED}${ID_CONTROL}`);
/** Parse a pie chart. Never throws: problems are error diagnostics. */
function parsePie(src, options = {}) {
	return new PieParser(src, options).parse();
}
const GRAMMAR = {
	lex,
	trivia: PIE_TRIVIA,
	probeFollows: PROBE_FOLLOWS,
	probeMode: /* @__PURE__ */ textProbeMode({
		texts: TEXTS,
		accDescr: T.AccDescr,
		string: T.String
	}),
	expected: EXPECTED,
	statements: STATEMENT,
	onePerLine: ONE_PER_LINE
};
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var PieParser = class extends RuleParser {
	options;
	children = [];
	/** The model's sections by label: the first non-negative occurrence (D226). */
	byLabel = /* @__PURE__ */ new Map();
	sections = [];
	showData = false;
	/** The sections read so far, repeats included (the node cap counts them). */
	slices = 0;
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
		const fields = {
			showData: this.showData,
			sections: Object.freeze(this.sections),
			...this.options.claims?.includes("hover") ? { hoverClaimed: true } : {}
		};
		return this.finish(fields, this.texts, this.children, this.options);
	}
	/** Whether {@link id} handed out more than one id for `base`. */
	repeated(base) {
		return (this.mentions.get(base) ?? 0) > 1;
	}
	/** Text no token rule matched: an unclosed string or `accDescr {`, or stray characters. */
	unmatched(where) {
		this.unclosedString(where);
		const { st } = this;
		const text = this.raw();
		if (unreadAccessibility(st.diagnostics, text, where)) throw STOP;
		let why = "";
		if (text === ";") why = `; \`;\` does not end a statement in a pie chart: ${ONE_PER_LINE}`;
		else if (/^[0-9]/.test(text)) why = "; a value is a number such as `42` or `3.5`, with digits on both sides of a `.`";
		this.unexpectedChar(where, text, why);
	}
	failHint() {
		const k = this.kind();
		if (k === T.Number) return "a value has no leading zeros, and only one per section";
		if (k === T.ShowData) return "`showData` goes on the `pie` line, right after `pie`";
		if (k === T.Pie) return "a chart has one `pie`, at its start";
		if (STATEMENT.includes(k)) return ONE_PER_LINE;
	}
	/** `NEWLINE* "pie" "showData"?` */
	header() {
		this.skipNewlines(HEAD);
		const pie = this.expect(T.Pie);
		const range = this.range(pie);
		this.tested(AFTER_PIE);
		if (this.kind() === T.ShowData) {
			range.end = this.range(this.i++).end;
			this.showData = true;
		}
		this.st.statement("header", range);
		this.children.push({
			id: "pie",
			type: "Header",
			range,
			showData: this.showData
		});
	}
	/** `(TitleAndAccessibilities | PieSection | NEWLINE)* EOF` */
	document() {
		this.eachLine(DOC, (k) => {
			if (k === T.String) this.section();
			else {
				const text = TEXTS[k];
				if (text) this.textStatement(text, this.texts, this.children);
				else this.fail(DOC);
			}
		});
	}
	/** `PieSection: STRING ":" NUMBER_PIE EOL` */
	section() {
		const s = this.i++;
		this.expect(T.Colon, "write a section as `\"label\" : value`, e.g. `\"Dogs\" : 42`");
		const v = this.expect(T.Number);
		const labelRange = this.range(s);
		const valueRange = this.range(v);
		const raw = this.raw(s);
		const label = stringValue(raw);
		const mark = isMarkdownString(raw) ? { markdown: true } : {};
		const value = Number(this.raw(v));
		const range = {
			start: labelRange.start,
			end: valueRange.end
		};
		const base = `slice:${esc(label)}`;
		const id = this.id(base);
		const node = {
			id,
			type: "Slice",
			range,
			label,
			labelRange,
			value,
			valueRange
		};
		this.children.push(node);
		this.st.statement("slice", range);
		checkLimit(this.st.diagnostics, "maxNodes", ++this.slices, this.options.maxNodes, "sections", range);
		this.st.symbol(label, "slice", labelRange, this.repeated(base) ? "ref" : "def");
		const { diagnostics } = this.st;
		if (value < 0) diagnostics.error("PIE_NEGATIVE_VALUE", `"${label}" has invalid value: ${value}. Negative values are not allowed in pie charts. All slice values must be >= 0.`, valueRange);
		else if (!Number.isFinite(value)) diagnostics.warning("PIE_VALUE_TOO_LARGE", `"${label}" has a value too large to draw: the section is left out. Slice values must be below 1.8e308.`, valueRange);
		else {
			const first = this.byLabel.get(label);
			if (first) diagnostics.warning("PIE_DUPLICATE_SLICE", `Section "${label}" is repeated: the value ${value} is ignored and the first value, ${first.value}, is kept. Give each section its own label.`, range);
			else {
				const section = Object.freeze({
					label,
					...mark,
					value,
					astId: id
				});
				this.byLabel.set(label, section);
				this.sections.push(section);
			}
		}
		this.lineEnd();
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/parser/detect.js
/**
* Pie detection, as v12's `pieDetector` saw the text (`/^\s*pie/`, case-sensitive): after the
* front matter, with directives and `%%` comments removed. `pieChart` is detected too, and then
* rejected by the parser, as in v12.
*/
function detectPie(src, pre = preprocess(src)) {
	return src.startsWith("pie", diagramStart(src, pre));
}
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/render/paint.js
/** What a theme gives a colour variable it has no value or rule for. */
const UNSET = "currentColor";
/**
* Every paint the chart uses, read before the root is written so that it declares their
* aliases: the slots `slots` lists (each drawn slice and legend row), and the title's colour
* only when there is a title. A pie with no slice to draw (`empty`) takes the theme's
* `pieEmptyStrokeColor` for its outer circle where the theme sets one (D909), so that a theme
* that hides the outer circle still shows an empty pie.
*/
function paints(theme, slots, title, empty = false) {
	const fills = /* @__PURE__ */ new Map();
	for (const s of slots) if (!fills.has(s)) {
		const at = s % 12;
		const fill = theme.color(`pie${at + 1}`);
		const name = `pieStroke${at + 1}`;
		fills.set(s, theme.value(name) === UNSET ? { fill } : {
			fill,
			stroke: theme.color(name)
		});
	}
	return {
		slot: (c) => fills.get(c),
		legendStrokeWidth: [...fills.values()].some((f) => f.stroke !== void 0) ? theme.length("pieLegendStrokeWidth") : void 0,
		stroke: theme.color("pieStrokeColor"),
		outerStroke: empty && theme.value("pieEmptyStrokeColor") !== UNSET ? theme.color("pieEmptyStrokeColor") : theme.color("pieOuterStrokeColor"),
		opacity: theme.number("pieOpacity"),
		title: title ? theme.color("pieTitleTextColor") : "currentColor",
		section: theme.color("pieSectionTextColor"),
		legend: theme.color("pieLegendTextColor")
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/render/render.js
/**
* `highlightSlice: hover` draws nothing extra in the SVG (D222); one warning per render says so
* unless a registered extension claims `'hover'` (D811).
*/
const PIE_HOVER_IGNORED = "PIE_HOVER_IGNORED";
/** A highlighted slice is opaque (v12 `.highlighted { opacity: 1 }`). */
const OPAQUE = 1;
/** Writes the whole `<svg>` document for a laid-out pie chart. */
function renderPie(model, layout, ctx, w) {
	if (layout.hover && !model.hoverClaimed) ctx.warn({
		code: PIE_HOVER_IGNORED,
		message: "pie.highlightSlice \"hover\" is accepted but draws nothing extra: the SVG has no hover styles",
		path: "pie.highlightSlice"
	});
	const paint = paints(ctx.theme, layout.legend.map((r) => r.colour), layout.title !== void 0, layout.slices.length === 0);
	openRoot(model, layout, ctx, w);
	drawPie(layout, paint, w);
	if (layout.title) w.label(layout.title.text, centreX(layout.title), centreY(layout.title), {
		class: "pieTitleText",
		fill: paint.title,
		"font-size": layout.fonts.title.size
	});
	for (const row of layout.legend) {
		w.open("g", {
			class: "legend",
			"data-id": row.ast,
			"data-ast": row.ast
		});
		const { fill, stroke } = paint.slot(row.colour);
		w.leaf("rect", {
			...row.swatch,
			fill,
			stroke: stroke ?? fill,
			"stroke-width": stroke === void 0 ? void 0 : paint.legendStrokeWidth
		});
		w.label({
			...row.label.text,
			left: true
		}, centreX(row.label), centreY(row.label), {
			fill: paint.legend,
			"font-size": layout.fonts.legend.size
		});
		w.close();
	}
	w.close();
}
/** The outer circle, the slices and the percentages, in a group at the pie's centre. */
function drawPie(layout, paint, w) {
	const { center } = layout;
	w.open("g", { transform: translate(center.x, center.y) });
	w.leaf("circle", {
		class: "pieOuterCircle",
		cx: 0,
		cy: 0,
		r: layout.outerRadius,
		fill: "none",
		stroke: paint.outerStroke,
		"stroke-width": layout.outerStrokeWidth
	});
	const marked = layout.hover ? "pieCircle highlightedOnHover" : "pieCircle highlighted";
	for (const s of layout.slices) {
		const highlighted = s.highlighted;
		const slot = paint.slot(s.colour);
		w.leaf("path", {
			class: layout.hover || highlighted ? marked : "pieCircle",
			"data-id": s.ast,
			d: slicePath(s, layout.innerRadius, layout.radius),
			transform: highlighted ? scale(layout.highlightScale) : void 0,
			fill: slot.fill,
			stroke: slot.stroke ?? paint.stroke,
			"stroke-width": layout.strokeWidth,
			opacity: highlighted ? OPAQUE : paint.opacity
		});
	}
	for (const s of layout.slices) w.label(s.percent.text, centreX(s.percent) - center.x, centreY(s.percent) - center.y, {
		class: "slice",
		"data-id": s.ast,
		fill: paint.section,
		"font-size": layout.fonts.section.size
	});
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot(model, layout, ctx, w) {
	const { theme, config } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "pie",
		viewBox: layout.bounds,
		maxWidth: config.pie?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178): the title and each
* legend row (`label [value]` under `showData`), as written. The percentages are digits and
* `%` only, so no extension delimiter can be in them.
*/
function pieLabels(model) {
	return [...model.title === void 0 ? [] : [model.title], ...model.sections.map((s) => model.showData ? `${s.label} [${s.value}]` : s.label)];
}
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/generated/config-defaults.js
/** Defaults of the `pie` config section. */
const pieConfigDefaults = {
	"useMaxWidth": true,
	"textPosition": .75,
	"donutHole": 0,
	"legendPosition": "right",
	"highlightSlice": ""
};
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("pie1 pi1 color - pie2 pi2 color - pie3 pi3 color - pie4 pi4 color - pie5 pi5 color - pie6 pi6 color - pie7 pi7 color - pie8 pi8 color - pie9 pi9 color - pie10 pi10 color - pie11 pi11 color - pie12 pi12 color - pieTitleTextSize pts length - pieTitleTextColor ptc color - pieSectionTextSize pss length - pieSectionTextColor psc color - pieLegendTextSize pls length - pieLegendTextColor plc color - pieStrokeColor pkc color - pieStrokeWidth pkw length - pieOuterStrokeColor poc color - pieOuterStrokeWidth pow length - pieOpacity pop opacity - pieEmptyStrokeColor pkz color - pieStroke1 pk1 color - pieStroke2 pk2 color - pieStroke3 pk3 color - pieStroke4 pk4 color - pieStroke5 pk5 color - pieStroke6 pk6 color - pieStroke7 pk7 color - pieStroke8 pk8 color - pieStroke9 pk9 color - pieStroke10 pk10 color - pieStroke11 pk11 color - pieStroke12 pk12 color - pieLegendStrokeWidth plw length -");
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/theme/table.js
/**
* The pie chart's text sizes, stroke widths and slice opacity: the same in every v12 theme
* (`theme-*.js`, #325).
*/
const SIZES = {
	pieTitleTextSize: 25,
	pieSectionTextSize: 17,
	pieLegendTextSize: 17,
	pieStrokeWidth: 2,
	pieOuterStrokeWidth: 2,
	pieOpacity: .7,
	pieLegendStrokeWidth: 1
};
/**
* The strong colour of each slot in the `indigo` family (D909): the border palette's slot, which
* is the `cScale` slot's hue two Tailwind steps stronger. Slot 3 is the exception: `cScale3` is
* purple where `borderColorArray3` is cyan, so it takes Tailwind's purple-400 and the slice keeps
* its hue. A theme of the family with no border palette keeps its series colour.
*/
const STRONG = Array.from({ length: 12 }, (_, i) => i === 3 ? "#c084fc" : `slot(borderColorArray, ${i}, seriesColorArray${i})`);
/**
* The `indigo` slices (D909): the slot's strong colour mixed `weight` percent into the page.
* An author's `pie<n>` still replaces the rule.
*/
const blends = (weight) => Object.fromEntries(STRONG.map((c, i) => [`pie${i + 1}`, `mix(background, ${c}, ${weight}%)`]));
// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/plugin.js
/**
* The pie chart plugin (DESIGN §12.1, spec #288): `layoutKind: 'custom'` with its own
* `PieLayout`. `parse` takes the whole source; `layout` measures and places everything on
* v12's canvas; `render` writes the whole `<svg>` document. Text output loads separately (D931). The registry
* loads it from the package's `mermaid` manifest (#325); `configDefaults` are the `pie`
* section's generated defaults.
*/
const pie = {
	id: "pie",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: pieConfigDefaults,
	detector: (text) => detectPie(text),
	parse: (text, ctx) => parsePie(text, {
		preprocessed: ctx.preprocessed,
		maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes,
		claims: ctx.claims
	}),
	labels: pieLabels,
	theme: {
		vars: THEME_VARIABLE_TABLE,
		rules: { light: {
			...Object.fromEntries(Array.from({ length: 12 }, (_, i) => [`pie${i + 1}`, `seriesColorArray${i}`])),
			pieTitleTextColor: "inline(headingTextColor)",
			pieLegendTextColor: "inline(headingTextColor)",
			pieSectionTextColor: "inline(seriesTextColor)",
			pieStrokeColor: "black",
			pieOuterStrokeColor: "black"
		} },
		families: {
			classic: { tokens: SIZES },
			redux: { tokens: SIZES },
			neo: { fallback: "redux" },
			indigo: {
				fallback: "redux",
				rules: {
					...blends(50),
					...Object.fromEntries(STRONG.map((c, i) => [`pieStroke${i + 1}`, `ifSet(pieStrokeColor, ifSet(pie${i + 1}, ${c}))`])),
					pieSectionTextColor: "textColor",
					pieOuterStrokeColor: "transparent",
					pieEmptyStrokeColor: "ifSet(pieOuterStrokeColor, nodeBorder)"
				},
				tokens: {
					pieOpacity: 1,
					pieLegendStrokeWidth: 1.5
				},
				dark: { rules: blends(42) }
			}
		}
	},
	layout: (model, ctx) => layoutPie(model, ctx),
	render: (model, layout, ctx, w) => renderPie(model, layout, ctx, w)
};
export { pie };
