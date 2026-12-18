import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { r as layoutLabel } from "./markdown-warning-040546e1.js";
import { n as packetConfig, r as packetConfigDefaults, t as packetLabelSource } from "./label-source-7abdd5d4.js";
import { t as RectUnion } from "./bounds-e361c249.js";
import { t as truncateLineWithEllipsis } from "./ellipsis-3c0be695.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { r as STOP } from "./support-37177b07.js";
import { a as stringValue, r as isMarkdownString } from "./common-values-dd46cd35.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { i as textStatements, l as RuleLexer, o as unclosedLabel, r as textProbeMode, s as unreadAccessibility, u as commonTrivia } from "./rule-text-7fcea05e.js";
import { n as isDigit } from "./word-space-9a1d88ed.js";
import { n as centreX, r as centreY, s as openSvgRoot } from "./document-186fb429.js";
import { n as slotTint, t as slotOutline } from "./tint-2f5b90dd.js";
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/layout/metrics.js
const PACKET_METRICS = {
	margin: 1,
	bitsPadding: 10,
	bitNumberGap: 2,
	bitNumberSpace: 2
};
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/layout/layout.js
/** Lays out a packet diagram in px. */
function layoutPacket(model, ctx) {
	const options = {
		...packetConfig(ctx.config.packet ?? {}).config,
		bitsPerRow: model.bitsPerRow
	};
	const { rowHeight, bitWidth, bitsPerRow, paddingX, showBits } = options;
	const descending = options.bitOrder === "descending";
	const pY = options.paddingY + (showBits ? PACKET_METRICS.bitsPadding : 0);
	const pitch = rowHeight + pY;
	const family = ctx.theme.value("fontFamily");
	const font = (size) => ({
		family,
		size,
		weight: 400
	});
	const fonts = {
		label: font(ctx.theme.number("packetLabelFontSize")),
		byte: font(ctx.theme.number("packetByteFontSize")),
		title: font(ctx.theme.number("packetTitleFontSize"))
	};
	const strokeWidth = ctx.theme.number("packetBlockStrokeWidth");
	const inline = ctx.inline ? { inline: ctx.inline } : {};
	const measure = (source, f) => layoutLabel(source.text, f, 1e400, ctx.measurer, {
		...source,
		...inline
	});
	const sources = model.fields.map((f) => packetLabelSource(f, ctx));
	const { ascent, descent } = ctx.measurer.metrics(fonts.byte);
	/**
	* A label in a piece `width` wide, shrunk to fit it down to the bit-number size (D343), then
	* truncated with an ellipsis if it still exceeds `width` (D810). The height never shrinks it: a
	* taller label grows its row instead (D740, #1267).
	*/
	const fitted = (source, width) => {
		let f = fonts.label;
		let t = measure(source, f);
		const min = Math.min(fonts.label.size, fonts.byte.size);
		for (let i = 1; t.width > width && f.size > min; i++) {
			const scaled = f.size * (Math.max(width, 0) / t.width);
			f = font(i < 4 ? Math.max(min, scaled) : min);
			t = measure(source, f);
		}
		if (t.width <= width) return {
			text: t,
			font: f
		};
		return {
			text: truncateLabel(t, width, f, ctx.measurer),
			font: f,
			fullText: plainText(t)
		};
	};
	const bitNumber = (bit, role, x, y, anchor) => {
		const text = String(bit);
		const w = ctx.measurer.width(text, fonts.byte, 0);
		return {
			text,
			bit,
			role,
			x,
			y,
			anchor,
			box: {
				x: x - w * ANCHOR_SHARE[anchor],
				y: y - ascent,
				width: w,
				height: ascent + descent
			}
		};
	};
	const firstPiece = /* @__PURE__ */ new Set();
	const widthOf = (p) => Math.max(0, (p.end - p.start + 1) * bitWidth - paddingX);
	const piece = (p, rowY, h, label) => {
		const f = model.fields[p.field];
		const bits = p.end - p.start + 1;
		const first = p.start % bitsPerRow;
		const x = (descending ? bitsPerRow - first - bits : first) * bitWidth + PACKET_METRICS.margin;
		const width = widthOf(p);
		const box = {
			x,
			y: rowY,
			width,
			height: h
		};
		const cx = x + width / 2;
		const cy = rowY + h / 2;
		const placed = {
			x: cx - label.text.width / 2,
			y: cy - label.text.height / 2,
			width: label.text.width,
			height: label.text.height,
			...label
		};
		const bitNumbers = [];
		if (showBits) {
			const y = rowY - PACKET_METRICS.bitNumberGap;
			const [leading, trailing] = descending ? [p.end, p.start] : [p.start, p.end];
			if (bits === 1) bitNumbers.push(bitNumber(leading, "start", cx, y, "middle"));
			else {
				bitNumbers.push(bitNumber(leading, "start", x, y, "start"));
				bitNumbers.push(bitNumber(trailing, "end", x + width, y, "end"));
			}
		}
		const isFirst = !firstPiece.has(p.field);
		firstPiece.add(p.field);
		return {
			field: p.field,
			ast: f.astId,
			first: isFirst,
			start: p.start,
			end: p.end,
			bits,
			box,
			label: placed,
			bitNumbers
		};
	};
	let grown = 0;
	const rows = model.rows.map((pieces, r) => {
		const y = r * pitch + pY + grown;
		const labels = pieces.map((p) => fitted(sources[p.field], widthOf(p)));
		const height = labels.reduce((h, l) => Math.max(h, l.text.height), rowHeight);
		grown += height - rowHeight;
		return {
			y,
			height,
			pieces: dropCrowdedNumbers(pieces.map((p, i) => piece(p, y, height, labels[i])))
		};
	});
	const width = bitWidth * bitsPerRow + 2 * PACKET_METRICS.margin;
	const height = pitch * (rows.length + 1) - (model.title ? 0 : rowHeight) + grown;
	let title;
	if (model.title) {
		const text = measure(packetLabelSource(model.title, ctx), fonts.title);
		const last = rows[rows.length - 1];
		const bottom = last ? last.y + last.height : -1e400;
		const y = Math.max(height - pitch / 2 - text.lineHeight / 2, bottom);
		title = {
			x: width / 2 - text.width / 2,
			y,
			width: text.width,
			height: text.height,
			text,
			font: fonts.title
		};
	}
	const box = new Box();
	box.add({
		x: 0,
		y: 0,
		width,
		height
	});
	const half = strokeWidth / 2;
	for (const row of rows) for (const p of row.pieces) {
		const b = p.box;
		box.add({
			x: b.x - half,
			y: b.y - half,
			width: b.width + strokeWidth,
			height: b.height + strokeWidth
		});
		box.add(p.label);
		for (const n of p.bitNumbers) box.add(n.box);
	}
	if (title) box.add(title);
	return {
		width,
		height,
		options,
		paddingY: pY,
		rows,
		...title ? { title } : {},
		strokeWidth,
		fonts,
		bounds: box.rect()
	};
}
/**
* Of two bit numbers that meet, `left` before `right` on screen, the one not drawn. D747 (#1268):
* an end number, the left one of two. D861 (#1422), for two start numbers: a one-bit field's
* centred number before a wider field's start number, else the right one.
*/
function crowdedLoser(left, right) {
	if (left.role === "end") return left;
	if (right.role === "end") return right;
	const oneBit = (n) => n.anchor === "middle";
	return oneBit(left) && !oneBit(right) ? left : right;
}
/**
* The bit numbers of a row, swept left to right, with every one that comes within
* `bitNumberSpace` of another drawn number left out by {@link crowdedLoser} (D747, D861). No two
* numbers drawn meet; a run of one-bit fields keeps every other number. Rows where nothing is
* crowded come back as they were.
*/
function dropCrowdedNumbers(pieces) {
	const all = pieces.flatMap((p) => p.bitNumbers).sort((a, b) => a.box.x - b.box.x);
	const dropped = /* @__PURE__ */ new Set();
	all.forEach((a, i) => {
		const reach = a.box.x + a.box.width + PACKET_METRICS.bitNumberSpace;
		for (let j = i + 1; j < all.length && all[j].box.x < reach; j++) {
			const b = all[j];
			if (dropped.has(a)) return;
			if (dropped.has(b)) continue;
			dropped.add(crowdedLoser(a, b));
		}
	});
	if (dropped.size === 0) return pieces;
	return pieces.map((p) => {
		const left = p.bitNumbers.filter((n) => dropped.has(n));
		if (left.length === 0) return p;
		return {
			...p,
			bitNumbers: p.bitNumbers.filter((n) => !dropped.has(n)),
			droppedBitNumbers: left
		};
	});
}
/** The plain text of a laid-out label before truncation, for the block's `<title>` (D810). */
function plainText(label) {
	return label.lines.map((line) => line.map((r) => r.text).join("")).join("\n");
}
/**
* Truncates each line of `label` that exceeds `maxWidth` with a trailing ellipsis (D810, matching
* D506). When not even an ellipsis fits, the line is dropped; if every line is dropped, an empty
* `MeasuredLabel` of zero size is returned so nothing overflows an ultra-narrow piece.
*/
function truncateLabel(label, maxWidth, font, measurer) {
	const lines = [];
	const widths = [];
	const indents = [];
	for (let i = 0; i < label.lines.length; i++) {
		const indent = label.indents[i] ?? 0;
		const width = label.widths[i];
		if (width <= maxWidth) {
			lines.push(label.lines[i]);
			widths.push(width);
			indents.push(indent);
			continue;
		}
		const [runs, cutWidth] = truncateLineWithEllipsis(label.lines[i], maxWidth - indent, font, measurer, { allowEmpty: true });
		lines.push(runs);
		if (runs.length === 0) {
			widths.push(0);
			indents.push(0);
		} else {
			widths.push(indent + cutWidth);
			indents.push(indent);
		}
	}
	if (lines.every((l) => l.length === 0)) return {
		lines: [],
		indents: [],
		widths: [],
		width: 0,
		height: 0,
		lineHeight: label.lineHeight,
		baseline: label.baseline
	};
	return {
		...label,
		lines,
		indents,
		widths,
		width: Math.max(0, ...widths)
	};
}
/** How much of a text's width lies left of its anchor. */
const ANCHOR_SHARE = {
	start: 0,
	middle: .5,
	end: 1
};
/** The union of what is drawn. */
const Box = RectUnion;
const T = {
	/** The `packet-beta` keyword (no boundary after it in v12). */
	PacketBeta: 16,
	/** The `packet` keyword, followed by `%%`, a blank or the end. */
	Packet: 17,
	/** `-` between the two ends of a range. */
	Dash: 18,
	/** `+` before a bit count. */
	Plus: 19,
	Colon: 20,
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
	AccDescr: 21,
	/** `accTitle: …` to `%%` or the line end, with the blanks before it. */
	AccTitle: 22,
	/** `title …` to `%%` or the line end, with the blanks before it. */
	Title: 23,
	/** A bit number or count: `0`, or `[1-9][0-9]*` not followed by `.`. */
	Int: 24,
	/** A `"…"` or `'…'` string; `\` escapes any character but a line end. */
	String: 25,
	/** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
	Yaml: 26
};
/**
* Trivia for the packet parser: the shared trivia kinds and {@link T.Yaml}. In-text `%%`
* comments are `Kind.Comment` and `%%{…}%%` directives `Kind.Directive`, like the spans v12
* removed before lexing.
*/
const PACKET_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml);
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/parser/lexer.js
/**
* Packet lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`, built
* from `packet.langium` and `common.langium`), in its order (parser-method §1, D213):
*
*   packet-beta, packet, `-` (longer alternative YAML), `+`, `:`, ACC_DESCR, ACC_TITLE, TITLE,
*   INT, STRING, NEWLINE, WHITESPACE (skipped), YAML, DIRECTIVE, SINGLE_LINE_COMMENT (hidden).
*
* Chevrotain facts it reproduces: the first rule in order wins, except that a longer match of a
* rule's longer alternative replaces it (`---` … `---` is YAML, not three `-`); a regex
* backtracks inside a rule (`10.` is `1`, then `0`, then an error); `packet` must be followed by
* `%%`, a blank or the end, `packet-beta` by nothing in particular (`packet-beta0` is the
* keyword and `0`); `\s`/`\S` are JS's; `[^\n\r]` stops at LF and CR only. Where no rule
* matches it writes one `Error` token over the characters up to the next offset where one does,
* as Chevrotain skips them.
*
* Like the other v13 lexers it lexes the text v12 lexed (pitfall 1): the source view
* ({@link sourceView}) cuts the comment lines, directives and dropped `;` v12 removed, and
* marks the tag quotes it turned into `'`; every token maps back to its range in the source,
* which is never rewritten, and each removed span is a trivia token in source order. v12 turned
* CRLF and CR into LF; here a CRLF is one line break and a lone CR is one, as LF would be.
* Entities need nothing: v12's placeholders lex as the `#…;` they replace.
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5): v12's ACC_DESCR rule is quadratic
* on a run of unclosed `accDescr {` and its string rule on escaped quotes; here a string,
* `accDescr {…}`, YAML or directive scan that failed is not repeated for a start it covered.
*/
/** The shared terminals' kinds, and about how many characters one token takes. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	string: T.String,
	yaml: T.Yaml,
	charsPerToken: 6
};
/**
* Lex the packet body `src[from…]`. `view` comes from {@link sourceView} (default options:
* v12's packet ran every shared rewrite).
*/
function lex(src, from, view) {
	return new PacketLexer(src, from, view, OPTIONS).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var PacketLexer = class extends RuleLexer {
	tail = commonTrivia(this.text, this.match.bind(this), this.directiveOrComment.bind(this));
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const { text } = this;
		const c = text.charCodeAt(p);
		let e = text.startsWith("packet-beta", p) ? this.match(T.PacketBeta, p + 11) : -1;
		if (e < 0) e = this.keyword("packet", p, T.Packet);
		if (e < 0 && c === 45) {
			e = this.yaml(p);
			if (e < 0) e = this.match(T.Dash, p + 1);
		}
		if (e < 0 && c === 43) return this.match(T.Plus, p + 1);
		if (e < 0 && c === 58) return this.match(T.Colon, p + 1);
		if (e < 0 && isDigit(c)) return this.int(p);
		if (e < 0 && (c === 34 || c === 39)) return this.string(p, c);
		if (e < 0) e = this.accessibility(p);
		return e < 0 ? this.tail(p, c) : e;
	}
	/**
	* INT: `0|[1-9][0-9]*(?!\.)`. `0` binds without the lookahead (`01` is `0`, `1`); a digit run
	* before a `.` gives up its last digit (`10.` is `1`, then `0`), and a single digit before it
	* fails.
	*/
	int(p) {
		const { text } = this;
		if (text.charCodeAt(p) === 48) return this.match(T.Int, p + 1);
		let d = p + 1;
		while (d < this.n && isDigit(text.charCodeAt(d))) d++;
		if (text.charCodeAt(d) !== 46) return this.match(T.Int, d);
		return d - p >= 2 ? this.match(T.Int, d - 1) : -1;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/normalise.js
/** v12's `maxPacketSize`: rows past it are dropped (D342). */
const MAX_PACKET_ROWS = 1e4;
/**
* The rows of one parse. {@link add} splits each field at its row's end, as v12 did, until the
* cap; {@link rows} closes the row being filled.
*/
var RowSplitter = class {
	bitsPerRow;
	fields = [];
	done = [];
	/** The row being filled (v12's `word`) and its 1-based number (v12's `row`). */
	word = [];
	row = 1;
	capped = false;
	constructor(bitsPerRow) {
		this.bitsPerRow = bitsPerRow;
	}
	/**
	* Add `field`'s pieces. A field none of whose pieces fit is left out of {@link fields}.
	* Returns the first bit the cap drops, the first time it drops one; else `undefined`.
	*/
	add(field) {
		const index = this.fields.length;
		const bpr = this.bitsPerRow;
		let start = field.start;
		let placed = false;
		let dropped;
		for (;;) {
			if (this.done.length >= 1e4) {
				if (!this.capped) dropped = start;
				this.capped = true;
				break;
			}
			const rowEnd = this.row * bpr - 1;
			const end = Math.min(field.end, rowEnd);
			this.word.push(Object.freeze({
				field: index,
				start,
				end
			}));
			placed = true;
			if (end === rowEnd) {
				this.done.push(Object.freeze(this.word));
				this.word = [];
				this.row++;
			}
			if (end === field.end) break;
			start = end + 1;
		}
		if (placed) this.fields.push(Object.freeze(field));
		return dropped;
	}
	/** Every row, the one being filled included. Call once, after the last {@link add}. */
	rows() {
		if (this.word.length > 0) this.done.push(Object.freeze(this.word));
		this.word = [];
		return this.done;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/parser/parser.js
/**
* Packet parser: recursive descent over the significant {@link lex} tokens (gated against v12's
* Langium lexer, #452), producing a {@link PacketModel}, the typed AST, symbols, statement spans
* and diagnostics (DESIGN §4.2).
*
* The grammar is v12's `packet.langium` (with `common.langium`), ported rule for rule;
* `grammar/packet.ebnf` is the normative form:
*
*     Packet: NEWLINE* ("packet" | "packet-beta") (TitleAndAccessibilities | PacketBlock | NEWLINE)*
*     PacketBlock: (INT ("-" INT)? | "+" INT) ":" STRING EOL
*     TitleAndAccessibilities: ((ACC_DESCR | ACC_TITLE | TITLE) EOL)+
*     EOL: NEWLINE+ | EOF
*
* so it accepts and rejects what v12's parser does. Unlike v12 it does not stop at the first
* error: it reports it, skips to the next line break and carries on (R-PARSE-4). The checks v12's
* `populate` threw on (a reversed range, a gap or overlap, `+0`) are error diagnostics with v12's
* messages (D341), and counting resumes after the field, so one misplaced field gives one error.
* Fields are split into rows as v12 split them, up to its 10,000-row cap (D342).
*/
const HEADERS = [T.Packet, T.PacketBeta];
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
const FIELD = [T.Int, T.Plus];
const STATEMENT = [...FIELD, ...TEXT];
const DOC = [
	...STATEMENT,
	Kind.Newline,
	Kind.EOF
];
const HEAD = [...HEADERS, Kind.Newline];
const AFTER_START = [T.Dash, T.Colon];
/**
* Kinds a probe's cursor follows rather than extends: `:`, `+` and `-` (right after them the
* parser expects a label or a bit number), and a label, which its closing quote ends (right
* after `"Data"` the parser expects a line break).
*/
const PROBE_FOLLOWS = kindSet(T.Colon, T.Plus, T.Dash, T.String);
/** `title`, `accTitle` and `accDescr` by token kind. */
const TEXTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
/** Human names for what the parser expects inside a statement (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`packet`", HEADERS],
	["a bit number such as `16`", [T.Int]],
	["`-` and the last bit", [T.Dash]],
	["`+` and a number of bits", [T.Plus]],
	["`:` and a label", [T.Colon]],
	["a label in quotes, such as `\"Source Port\"`", [T.String]],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
/** Human names for what may start a line. */
const EXPECTED_LINE = new ExpectedTable([
	["`packet`", HEADERS],
	["a field such as `0-15: \"Source Port\"` or `+16: \"Data\"`", FIELD],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
const ONE_PER_LINE = "put each field and statement on a line of its own";
const FIELD_FORM = "write a field as `0-15: \"label\"`, `16: \"label\"` or `+8: \"label\"`";
/** Parse a packet diagram. Never throws: problems are error diagnostics. */
function parsePacket(src, options = {}) {
	return new PacketParser(src, options).parse();
}
const GRAMMAR = {
	lex,
	trivia: PACKET_TRIVIA,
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
var PacketParser = class extends RuleParser {
	options;
	children = [];
	bitsPerRow;
	/** v12's `lastBit`: the last bit of the fields so far. */
	lastBit = -1;
	rows;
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
		const { config, problems } = packetConfig(options.config);
		this.bitsPerRow = config.bitsPerRow;
		this.rows = new RowSplitter(config.bitsPerRow);
		const at = {
			start: this.pre.bodyStart,
			end: this.pre.bodyStart
		};
		for (const p of problems) this.st.diagnostics.warning("PACKET_CONFIG_INVALID", p.message, at);
	}
	/** The field statements so far, for the integrator's cap. */
	fieldCount = 0;
	parse() {
		this.statement(() => this.header());
		this.document();
		const fields = {
			fields: Object.freeze(this.rows.fields),
			rows: Object.freeze(this.rows.rows()),
			bitsPerRow: this.bitsPerRow
		};
		return this.finish(fields, this.texts, this.children, this.options);
	}
	span(from, to) {
		return {
			start: this.range(from).start,
			end: this.range(to).end
		};
	}
	/**
	* Text no token rule matched: an unclosed string or `accDescr {`, an unquoted label, or stray
	* characters. `want` is what the parser expected there.
	*/
	unmatched(where, want) {
		const { st } = this;
		const text = this.raw();
		if (unclosedLabel(st.diagnostics, text, where)) throw STOP;
		if (unreadAccessibility(st.diagnostics, text, where)) throw STOP;
		const shown = text.length > 24 ? `${text.slice(0, 24)}…` : text;
		let why = "";
		if (want.includes(T.String)) why = "; a label goes in quotes, such as `\"Source Port\"`";
		else if (want.includes(T.Colon)) why = `; ${FIELD_FORM}`;
		else if (want.includes(T.Packet)) why = "; a diagram starts with `packet` or `packet-beta`";
		else if (text === ";") why = `; \`;\` does not end a statement in a packet diagram: ${ONE_PER_LINE}`;
		else if (/^[0-9]/.test(text)) why = "; a bit number is a whole number such as `16`";
		st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${why}.`, where);
		throw STOP;
	}
	failHint() {
		const k = this.kind();
		if (HEADERS.includes(k)) return "a diagram has one `packet`, at its start";
		if (STATEMENT.includes(k)) return ONE_PER_LINE;
		if (k === T.String || k === T.Colon || k === T.Dash) return FIELD_FORM;
	}
	/** `NEWLINE* ("packet" | "packet-beta")` */
	header() {
		for (;;) {
			this.tested(HEAD);
			if (this.kind() !== Kind.Newline) break;
			this.i++;
		}
		const k = this.kind();
		if (!HEADERS.includes(k)) this.fail(HEADERS);
		const range = this.range(this.i++);
		this.st.statement("header", range);
		this.children.push({
			id: "packet",
			type: "Header",
			range,
			beta: k === T.PacketBeta
		});
	}
	/**
	* `(TitleAndAccessibilities | PacketBlock | NEWLINE)* EOF`. `restart` is whether the count
	* restarts at the next field: after a field whose bits could not be read, so one broken field
	* gives one error (R-PARSE-4, pitfall 8). A text statement or a stray line leaves it as it is,
	* so a gap after stray text is still reported.
	*/
	document() {
		let restart = false;
		for (;;) {
			this.tested(DOC);
			const k = this.kind();
			if (k === Kind.EOF) return;
			if (k === Kind.Newline) {
				this.i++;
				continue;
			}
			if (FIELD.includes(k) || this.startsLikeBits()) {
				restart = this.fieldStatement(restart);
				continue;
			}
			const text = TEXTS[k];
			this.statement(() => {
				if (text) this.textStatement(text, this.texts, this.children);
				else this.unexpected(DOC, void 0, EXPECTED_LINE.names(DOC));
			});
		}
	}
	/** Text no rule took that starts with a digit (`8.5: "a"`): a field whose bits are broken. */
	startsLikeBits() {
		return this.kind() === Kind.Error && /^[0-9]/.test(this.raw());
	}
	/**
	* One field, recovering on failure. Returns whether the count restarts at the next field:
	* true when this field's bits could not be read.
	*/
	fieldStatement(restart) {
		let read = false;
		try {
			if (this.kind() === Kind.Error) this.fail(FIELD);
			const bits = this.bits();
			read = true;
			this.field(bits, restart);
		} catch (error) {
			if (error !== STOP) throw error;
			this.recover();
		}
		return !read;
	}
	/** `INT ("-" INT)? | "+" INT`: a field's bits, as written. */
	bits() {
		const first = this.i;
		if (this.kind() === T.Plus) {
			this.i++;
			const n = this.expect(T.Int, FIELD_FORM);
			return {
				bits: Number(this.raw(n)),
				range: this.span(first, n)
			};
		}
		const s = this.i++;
		const start = Number(this.raw(s));
		this.tested(AFTER_START);
		if (this.kind() === T.Int) this.fail(AFTER_START, "a bit number has no leading zeros, and a range is written `0-15`");
		if (this.kind() !== T.Dash) return {
			start,
			range: this.range(s)
		};
		this.i++;
		const e = this.expect(T.Int, FIELD_FORM);
		return {
			start,
			end: Number(this.raw(e)),
			range: this.span(first, e)
		};
	}
	/**
	* `PacketBlock: bits ":" STRING EOL`, after its bits. They are checked first, so a later
	* syntax error in the field still moves the count on; `restart` as in {@link document}.
	*/
	field(written, restart) {
		const { start, end, error } = this.resolve(written, restart);
		this.expect(T.Colon, FIELD_FORM);
		const s = this.expect(T.String);
		const labelRange = this.range(s);
		const image = this.raw(s);
		const label = stringValue(image);
		const range = {
			start: written.range.start,
			end: labelRange.end
		};
		const astId = this.id(`field:${start}-${end}`);
		const field = {
			start,
			end,
			bits: end - start + 1,
			label,
			astId,
			...isMarkdownString(image) ? { markdown: true } : {}
		};
		let dropped = error;
		if (!dropped && !this.place(field, range)) dropped = { reason: "rowCap" };
		this.children.push({
			id: astId,
			type: "Field",
			range,
			start,
			end,
			label,
			labelRange,
			bitsRange: written.range,
			...dropped ? { dropped } : {}
		});
		this.st.statement("field", range);
		checkLimit(this.st.diagnostics, "maxNodes", ++this.fieldCount, this.options.maxNodes, "fields", range);
		this.st.symbol(label, "field", labelRange, "def");
		this.lineEnd();
	}
	/**
	* v12's `populate` checks, in its order, each an error with v12's message (D341). Returns the
	* resolved range, and moves `lastBit` on: to the field's end, a reversed field's start, or
	* nowhere for `+0`.
	*/
	resolve(written, restart) {
		const where = written.range;
		const { start: s, end: e } = written;
		/** Report the failed check at the bits as written, and give it to the field's node. */
		const failed = (code, message) => {
			this.st.diagnostics.error(code, message, where);
			return {
				reason: "error",
				code,
				message
			};
		};
		if (s !== void 0 && e !== void 0 && e < s) {
			const error = failed("PACKET_END_BEFORE_START", `Packet block ${s} - ${e} is invalid. End must be greater than start.`);
			this.lastBit = s;
			return {
				start: s,
				end: e,
				error
			};
		}
		const next = restart && s !== void 0 ? s : this.lastBit + 1;
		const start = s ?? next;
		const end = e ?? start + (written.bits ?? 1) - 1;
		if (written.bits === 0) return {
			start,
			end,
			error: failed("PACKET_ZERO_BITS", `Packet block ${start} is invalid. Cannot have a zero bit field.`)
		};
		this.lastBit = end;
		if (start === next) return {
			start,
			end
		};
		return {
			start,
			end,
			error: failed("PACKET_NOT_CONTIGUOUS", `Packet block ${start} - ${e ?? start} is not contiguous. It should start from ${next}.`)
		};
	}
	/**
	* Split `field` into rows (`normalise.ts`); the first field the cap cuts warns (D342).
	* Returns whether any of it is drawn: false when it lies wholly past the cap.
	*/
	place(field, range) {
		const before = this.rows.fields.length;
		const dropped = this.rows.add(field);
		if (dropped !== void 0) this.st.diagnostics.warning("PACKET_TRUNCATED", `The packet has more than ${MAX_PACKET_ROWS} rows: bit ${dropped} and the bits after it are not drawn.`, range);
		return this.rows.fields.length > before;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/parser/detect.js
/**
* Packet detection, as v12's detector saw the text (`/^\s*packet(-beta)?/`, case-sensitive):
* after the front matter, with directives and `%%` comments removed. `packetx` is detected too,
* and then rejected by the parser, as in v12.
*/
function detectPacket(src, pre = preprocess(src)) {
	return src.startsWith("packet", diagramStart(src, pre));
}
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/theme/slots.js
/**
* Packet's per-slot colour variables (D909): where the theme sets `packetSlotColors`, field `i`
* takes palette slot `i mod 12`. The rows are in `vocabulary.ts`, the rules on the theme table
* (`table.ts`); the renderer reads the variables (`render/paint.ts`).
*/
/** The fill variable of palette slot `n` (D909). */
const blockFillVar = (n) => `packetBlockFill${n}`;
/** The stroke variable of palette slot `n` (D909). */
const blockStrokeVar = (n) => `packetBlockStroke${n}`;
/** `f(n)` for each palette slot, keyed by `key(n)`. */
function perSlot(key, f) {
	const out = {};
	for (let n = 0; n < 12; n++) out[key(n)] = f(n);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/render/paint.js
/**
* Reads the paints a render of `fields` fields draws with (pitfall 18: each variable read where
* it is drawn), before the root is written, so it declares only the slots in use.
*/
function paints(theme, fields, titled) {
	const slots = theme.value("packetSlotColors") === "true" ? Math.min(fields, 12) : 0;
	const read = (one, slot) => {
		if (slots === 0) {
			const paint = theme.color(one);
			return () => paint;
		}
		const list = Array.from({ length: slots }, (_, n) => theme.color(slot(n)));
		return (field) => list[field % 12];
	};
	return {
		blockFill: read("packetBlockFillColor", blockFillVar),
		blockStroke: read("packetBlockStrokeColor", blockStrokeVar),
		label: theme.color("packetLabelColor"),
		startByte: theme.color("packetStartByteColor"),
		endByte: theme.color("packetEndByteColor"),
		...titled ? { title: theme.color("packetTitleColor") } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out packet diagram. */
function renderPacket(model, layout, ctx, w) {
	const title = layout.title;
	const paint = paints(ctx.theme, model.fields.length, title !== void 0);
	openRoot(model, layout, ctx, paint, w);
	const parts = {
		model,
		paint,
		w
	};
	for (const row of layout.rows) {
		w.open("g");
		for (const p of row.pieces) drawPiece(parts, p);
		w.close();
	}
	if (title) w.label(title.text, centreX(title), centreY(title), {
		class: "packetTitle",
		fill: paint.title,
		"font-size": title.font.size
	});
	w.close();
}
function drawPiece({ model, paint, w }, p) {
	const field = model.fields[p.field];
	const rect = {
		class: "packetBlock",
		"data-id": `${field.start}-${field.end}`,
		"data-ast": p.first ? p.ast : void 0,
		...p.box,
		fill: paint.blockFill(p.field),
		stroke: paint.blockStroke(p.field)
	};
	const fullText = p.label.fullText;
	if (fullText !== void 0) {
		w.open("rect", rect);
		w.open("title");
		w.text(fullText);
		w.close();
		w.close();
	} else w.leaf("rect", rect);
	w.label(p.label.text, centreX(p.label), centreY(p.label), {
		class: "packetLabel",
		"font-size": p.label.font.size,
		...fullText !== void 0 ? { "pointer-events": "none" } : {}
	});
	for (const n of p.bitNumbers) {
		w.open("text", {
			class: `packetByte ${n.role}`,
			x: n.x,
			y: n.y,
			"text-anchor": n.anchor,
			fill: n.role === "start" ? paint.startByte : paint.endByte
		});
		w.text(n.text);
		w.close();
	}
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot(model, layout, ctx, paint, w) {
	const { theme, config } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "packet",
		viewBox: layout.bounds,
		maxWidth: config.packet?.useMaxWidth !== false,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: {
			"font-family": font,
			fill: paint.label,
			"font-size": layout.fonts.byte.size,
			"stroke-width": layout.strokeWidth
		}
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178): the title and each
* field's label, as written. Bit numbers are digits only.
*/
function packetLabels(model) {
	return [...model.title === void 0 ? [] : [model.title], ...model.fields.map((f) => f.label)];
}
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("packetStartByteColor pks color startByteColor packetEndByteColor pke color endByteColor packetLabelColor pkl color labelColor packetTitleColor pkt color titleColor packetBlockStrokeColor pkb color blockStrokeColor packetBlockFillColor pkf color blockFillColor packetByteFontSize pkbz length byteFontSize packetLabelFontSize pklz length labelFontSize packetTitleFontSize pktz length titleFontSize packetBlockStrokeWidth pkbw length blockStrokeWidth packetSlotColors pkn flag - packetBlockFill0 pkf0 color - packetBlockFill1 pkf1 color - packetBlockFill2 pkf2 color - packetBlockFill3 pkf3 color - packetBlockFill4 pkf4 color - packetBlockFill5 pkf5 color - packetBlockFill6 pkf6 color - packetBlockFill7 pkf7 color - packetBlockFill8 pkf8 color - packetBlockFill9 pkf9 color - packetBlockFill10 pkf10 color - packetBlockFill11 pkf11 color - packetBlockStroke0 pkb0 color - packetBlockStroke1 pkb1 color - packetBlockStroke2 pkb2 color - packetBlockStroke3 pkb3 color - packetBlockStroke4 pkb4 color - packetBlockStroke5 pkb5 color - packetBlockStroke6 pkb6 color - packetBlockStroke7 pkb7 color - packetBlockStroke8 pkb8 color - packetBlockStroke9 pkb9 color - packetBlockStroke10 pkb10 color - packetBlockStroke11 pkb11 color -");
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/theme/table.js
/** The light entry's colours (v12 `styles.ts`): the fallback under every theme. */
const LIGHT = {
	packetStartByteColor: "black",
	packetEndByteColor: "black",
	packetLabelColor: "black",
	packetTitleColor: "black",
	packetBlockStrokeColor: "black",
	packetBlockFillColor: "#efefef",
	...perSlot(blockFillVar, () => "packetBlockFillColor"),
	...perSlot(blockStrokeVar, () => "packetBlockStrokeColor")
};
/**
* Packet draws alike in every family (D227): v12's lengths, and the dark colours in the family's
* dark themes.
*/
const ENTRIES_FOR_EVERY_FAMILY = {
	tokens: {
		packetSlotColors: false,
		packetByteFontSize: 10,
		packetLabelFontSize: 12,
		packetTitleFontSize: 14,
		packetBlockStrokeWidth: 1
	},
	dark: { rules: {
		packetStartByteColor: "primaryTextColor",
		packetEndByteColor: "primaryTextColor",
		packetLabelColor: "primaryTextColor",
		packetTitleColor: "primaryTextColor",
		packetBlockStrokeColor: "primaryTextColor",
		packetBlockFillColor: "background"
	} }
};
/** The theme's ink (D909). */
const INK = "textColor";
/**
* D909: fields cycle the palette slots as "tint and outline", 1.5 px, all text in the theme's
* ink. An author's `packetBlockFillColor` or `packetBlockStrokeColor` still paints every field.
*/
const TINTED = {
	fallback: "redux",
	tokens: {
		packetSlotColors: true,
		packetBlockStrokeWidth: 1.5
	},
	rules: {
		packetStartByteColor: INK,
		packetEndByteColor: INK,
		packetLabelColor: INK,
		packetTitleColor: INK,
		...perSlot(blockFillVar, (n) => `ifSet(packetBlockFillColor, ${slotTint(n)})`),
		...perSlot(blockStrokeVar, (n) => `ifSet(packetBlockStrokeColor, ${slotOutline(n)})`)
	}
};
/**
* Packet's theme table (`DiagramPlugin.theme`, D331, D335, D540, spec #421 "v13 entries"): the
* variables of `vocabulary.ts` in section `packet`. It names no theme (D331): every family takes
* the light entry (v12's literals) and, in its dark themes (the `dark` trait, not the author's
* `darkMode`, as v12 keyed packet by theme), the dark entry (v12 `dark`'s `primaryTextColor` inks
* on `background`). The lengths are the same in every theme but the `indigo` family's (D909),
* whose fields cycle the palette slots.
*/
const theme = {
	section: "packet",
	vars: THEME_VARIABLE_TABLE,
	rules: { light: LIGHT },
	families: {
		classic: ENTRIES_FOR_EVERY_FAMILY,
		redux: ENTRIES_FOR_EVERY_FAMILY,
		indigo: TINTED,
		neo: { fallback: "redux" }
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/plugin.js
/**
* The packet diagram plugin (DESIGN §12.1, spec #421): `layoutKind: 'custom'` with its own
* `PacketLayout`. `parse` takes the whole source and the `packet` config (rows depend on
* `bitsPerRow`); `layout` measures and places everything on v12's canvas; `render` writes the
* whole `<svg>` document. The registry loads it from the package's `mermaid` manifest (#462);
* `configDefaults` are the `packet` section's generated defaults.
*/
const packet = {
	id: "packet",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: { ...packetConfigDefaults },
	theme,
	detector: (text) => detectPacket(text),
	parse: (text, ctx) => parsePacket(text, {
		preprocessed: ctx.preprocessed,
		config: ctx.config.packet,
		maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
	}),
	labels: packetLabels,
	layout: (model, ctx) => layoutPacket(model, ctx),
	render: (model, layout, ctx, w) => renderPacket(model, layout, ctx, w)
};
export { packet };
