import { a as ascii$1, l as unicode, r as drawText, t as drawBox } from "./draw-8016fe06.js";
import { t as asciiOptions } from "./options-6d24d0e6.js";
import { n as packetConfig, t as packetLabelSource } from "./label-source-7abdd5d4.js";
import { t as Canvas } from "./canvas-031b2f54.js";
import { n as cellWidth, t as cellMeasurer } from "./measurer-004ea04d.js";
import { C as boxOwnership, D as losesEmphasis, M as titleMarker, T as flatRuns, a as centredTitleLines, k as markRuns, o as cut, t as asciiDropped } from "./diagram-37dcaef0.js";
import { r as layoutLabel } from "./markdown-warning-040546e1.js";
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/ascii/draw.js
/** Columns a bit takes; a piece of `n` bits is `COLUMNS * n + 1` wide, borders included. */
const COLUMNS = 2;
/** The cell measurer ignores the font; one key serves every text. */
const FONT = {
	family: "",
	size: 1,
	weight: 400
};
/** A label's lines as plain text (core label layout: entities decoded, `<br>` broken). */
function plainLines(label) {
	return label.lines.map((line) => line.map((r) => r.text).join(""));
}
/**
* The bit numbers of one piece, where the SVG puts them: a one-bit piece's number centred over
* its cell, a wider piece's leading bit from its first cell and trailing bit up to its last.
*/
function bitNumbers(p, x, descending) {
	const bits = p.end - p.start + 1;
	const [leading, trailing] = descending ? [p.end, p.start] : [p.start, p.end];
	const first = x + 1;
	const last = x + COLUMNS * bits - 1;
	if (bits === 1) {
		const t = String(leading);
		return [{
			x: Math.max(0, first - Math.floor((t.length - 1) / 2)),
			text: t
		}];
	}
	const t = String(trailing);
	return [{
		x: first,
		text: String(leading)
	}, {
		x: last - t.length + 1,
		text: t
	}];
}
function markField(canvas, x, y, measured, shown, truncated) {
	const owners = canvas.ownership;
	if (!owners) return;
	const length = cellWidth(shown);
	owners.mark(x, y, length, { role: "label" });
	markRuns(owners.mark.bind(owners), x, y, flatRuns(measured.lines, false), length - Number(truncated));
}
/** Draws `model`; returns the text and what it could not show. */
function drawPacket(model, options) {
	const { glyphs, showBits, descending } = options;
	const { bitsPerRow } = model;
	const mark = glyphs.name === "unicode" ? "…" : "~";
	const labelOptions = options.inline ? { inline: options.inline } : {};
	const reading = {
		config: options.config,
		warn: options.warn,
		...options.inline ? { inline: options.inline } : {}
	};
	const measure = (label) => {
		const source = packetLabelSource(label, reading);
		return layoutLabel(source.text, FONT, 1e400, cellMeasurer, {
			...source,
			...labelOptions
		});
	};
	const labels = model.fields.map(measure);
	const title = model.title ? measure(model.title) : void 0;
	const emphasis = {
		fields: labels.flatMap((l, i) => losesEmphasis(l, !!options.styleCells) ? [i] : []),
		title: title !== void 0 && losesEmphasis(title, !!options.styleCells)
	};
	const labelText = labels.map((l) => plainLines(l).join(" ").trim());
	const labelPad = options.padding === "roomy" ? 1 : 0;
	const boxHeight = 3 + 2 * labelPad;
	const rowStride = showBits ? boxHeight + 1 : boxHeight - 1;
	const firstBoxLine = showBits ? 1 : 0;
	const canvas = new Canvas(0, 0, options.styleCells);
	model.rows.forEach((pieces, r) => {
		const y = r * rowStride + firstBoxLine;
		const numbers = [];
		for (const p of pieces) {
			const bits = p.end - p.start + 1;
			const first = p.start % bitsPerRow;
			const x = (descending ? bitsPerRow - first - bits : first) * COLUMNS;
			const width = COLUMNS * bits + 1;
			const rect = {
				x,
				y,
				width,
				height: boxHeight
			};
			boxOwnership(canvas, void 0, rect);
			drawBox(canvas, glyphs, rect);
			const inner = width - 2;
			const label = cut(labelText[p.field], inner, mark);
			if (label !== "") {
				const left = x + 1 + Math.floor((inner - cellWidth(label)) / 2);
				const atY = y + 1 + labelPad;
				drawText(canvas, left, atY, label);
				markField(canvas, left, atY, labels[p.field], label, label !== labelText[p.field]);
			}
			if (showBits) numbers.push(...bitNumbers(p, x, descending));
		}
		if (canvas.ownership) canvas.ownership.owner = { role: "axis" };
		numbers.sort((a, b) => a.x - b.x);
		let nextFree = 0;
		for (const n of numbers) {
			if (n.x < nextFree) continue;
			drawText(canvas, n.x, y - 1, n.text);
			nextFree = n.x + n.text.length + 1;
		}
	});
	canvas.ownership?.finish(0, 0, []);
	return {
		text: finish(canvas, title, options),
		emphasis
	};
}
/** The rows' text with the title's lines centred under them. */
function finish(canvas, title, options) {
	const body = canvas.toString();
	const lines = body === "" ? [] : body.split("\n");
	if (!title) return lines.join("\n");
	const width = Math.max(0, ...lines.map(cellWidth));
	const titleLines = centredTitleLines(plainLines(title).map((line) => line.trim()), width, options.maxWidth, titleMarker(options.styleCells, title, lines.length));
	return [...lines, ...titleLines].join("\n");
}
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/ascii/warnings.js
const WHAT = {
	emphasis: "bold and italic text",
	accessibility: "accTitle and accDescr"
};
/** The AST ids of the statements of `types`, in source order. */
function statementIds(ast, types, out) {
	if (!ast) return;
	if (types.includes(ast.type)) out.push(ast);
	for (const child of ast.children ?? []) statementIds(child, types, out);
}
/**
* The `title` statement the drawn title comes from: the last one, when it is not empty (an
* empty one leaves the front-matter title, which has no statement).
*/
function titleId(ast) {
	const titles = [];
	statementIds(ast, ["Title"], titles);
	const last = titles.at(-1);
	return last?.text ? last.id : void 0;
}
/**
* The warnings for one drawing: `emphasis` says which labels and whether the title are bold or
* italic; `ast` adds the ids of the `title`, `accTitle` and `accDescr` statements.
*/
function asciiWarnings(model, emphasis, ast) {
	const found = {};
	if (emphasis.fields.length > 0 || emphasis.title) {
		const title = emphasis.title ? titleId(ast) : void 0;
		found.emphasis = [...emphasis.fields.map((i) => model.fields[i].astId), ...title ? [title] : []];
	}
	const acc = [];
	statementIds(ast, ["AccTitle", "AccDescr"], acc);
	if (acc.length > 0 || model.accTitle.trim() !== "" || model.accDescr.trim() !== "") found.accessibility = acc.map((n) => n.id);
	return Object.keys(WHAT).flatMap((feature) => {
		const astIds = found[feature];
		if (!astIds) return [];
		return [asciiDropped(feature, astIds, WHAT[feature])];
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-packet@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-packet/dist/ascii.js
/**
* The packet `ascii` hook (DESIGN §12.1): the drawing as text, `\n` line ends, no trailing
* spaces, never cropped (an `ASCII_TOO_WIDE` warning is the API's, R-ASCII-8). The layout is not
* read. Warns once per feature kind it drops (D82).
*/
function ascii(model, _layout, ctx) {
	const { showBits, bitOrder } = packetConfig(ctx.config.packet ?? {}).config;
	const { charset, padding, maxWidth } = asciiOptions(ctx.config);
	const drawn = drawPacket(model, {
		glyphs: charset === "ascii" ? ascii$1 : unicode,
		showBits,
		padding,
		descending: bitOrder === "descending",
		...maxWidth !== void 0 ? { maxWidth } : {},
		...ctx.inline ? { inline: ctx.inline } : {},
		...ctx.styleCells && { styleCells: ctx.styleCells },
		config: ctx.config,
		warn: ctx.warn
	});
	for (const w of asciiWarnings(model, drawn.emphasis, ctx.ast)) ctx.warn(w);
	return drawn.text;
}
export { ascii };
