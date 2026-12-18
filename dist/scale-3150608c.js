import { r as layoutLabel } from "./markdown-warning-040546e1.js";
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/layout/metrics.js
/**
* The XY chart layout's px constants and factors (spec #426 §Package, pitfall 13): v12's fixed
* lengths and ratios, each with its v12 line (`fa796a943:packages/mermaid/src/diagrams/xychart/`).
* No other file in `layout/` writes a length literal
* (`packages/conformance/src/xychart-layout-literals.spec.ts`); every other length comes from the
* `xyChart` config or the measurer.
*/
const XYCHART_METRICS = {
	barPadding: .05,
	maxOuterPadding: .2,
	barToTick: .7,
	legendMarker: .75,
	legendItemSpacing: .5,
	legendMarkerSpacing: .35,
	pointLabelFontSize: 12,
	pointLabelOffset: 10,
	lineStrokeWidth: 2,
	dataLabelCharWidth: .7,
	dataLabelMargin: 10,
	dataLabelStart: .7,
	dataLabelStep: 1,
	dataLabelMinSize: 8,
	labelClearance: 4,
	labelNudgeStep: 4,
	labelMaxNudgeSteps: 32,
	labelGridMinCell: 24,
	labelGridCellCap: 16,
	labelGridMaxSpan: 32,
	pointLabelStep: 12,
	tickCount: 10,
	initialAxisLength: 10,
	valueLimit: 1e300
};
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/layout/text.js
/** A number as a category or label: a value, never markdown (`1.` is no list item). */
const RE_NUMBER = /^[-+]?(?:\d+(?:\.\d*)?|\.\d+)$/;
/**
* Measures labels through the render's measurer and label handler (#1368): a text the parser
* marked as a quoted markdown string (`markdownStrings`) is markdown without its backticks; any
* other is plain, tags drawn and a written `\n` a break, or markdown under `markdownAlwaysOn`
* (the handler decides). A number is a value and is read as plain text in every mode.
*/
function textMeasure(measurer, inline, read, markdownStrings = []) {
	const options = inline ? { inline } : {};
	const marked = new Set(markdownStrings);
	const source = (text) => {
		if (RE_NUMBER.test(text)) return {
			text,
			markup: "plain"
		};
		const markdown = marked.has(text);
		return read(markdown ? text.slice(1, -1) : text, { markdown });
	};
	return {
		label(text, font) {
			const src = source(text);
			const label = layoutLabel(src.text, font, 1e400, measurer, {
				...options,
				...src
			});
			return {
				text,
				font,
				width: label.width,
				height: label.height,
				lineHeight: label.lineHeight,
				baseline: label.baseline,
				label
			};
		},
		plain(text, font) {
			const { ascent, lineHeight } = measurer.metrics(font);
			return {
				text,
				font,
				width: measurer.width(text, font, 0),
				height: lineHeight,
				lineHeight,
				baseline: ascent
			};
		},
		max(texts, font) {
			if (texts.length === 0) return {
				width: 0,
				height: measurer.metrics(font).lineHeight
			};
			let width = 0;
			let height = 0;
			for (const t of texts) {
				width = Math.max(width, t.width);
				height = Math.max(height, t.height);
			}
			return {
				width,
				height
			};
		}
	};
}
/** How far left of the anchor a box starts, in box widths. */
const ANCHOR_SHIFT = {
	start: 0,
	middle: .5,
	end: 1
};
/** `m` placed at `at` as v12 placed a `TextElem`. */
function place(m, at, anchor, baseline, rotation = 0) {
	let y = at.y;
	if (baseline === "middle") y -= m.height / 2;
	else if (baseline === "alphabetic") y -= m.baseline;
	const box = {
		x: at.x - ANCHOR_SHIFT[anchor] * m.width,
		y,
		width: m.width,
		height: m.height
	};
	return {
		x: at.x,
		y: at.y,
		text: m.text,
		anchor,
		baseline,
		rotation,
		font: m.font,
		box,
		...m.label ? { label: m.label } : {}
	};
}
/** The axis-aligned box around `t`'s box rotated about its anchor. */
function textBounds(t) {
	const { box } = t;
	if (t.rotation === 0) return box;
	const a = t.rotation * Math.PI / 180;
	const cos = Math.cos(a);
	const sin = Math.sin(a);
	let x0 = 1e400;
	let y0 = 1e400;
	let x1 = -1e400;
	let y1 = -1e400;
	for (const [cx, cy] of [
		[box.x, box.y],
		[box.x + box.width, box.y],
		[box.x, box.y + box.height],
		[box.x + box.width, box.y + box.height]
	]) {
		const dx = cx - t.x;
		const dy = cy - t.y;
		const x = t.x + dx * cos - dy * sin;
		const y = t.y + dx * sin + dy * cos;
		x0 = Math.min(x0, x);
		y0 = Math.min(y0, y);
		x1 = Math.max(x1, x);
		y1 = Math.max(y1, y);
	}
	return {
		x: x0,
		y: y0,
		width: x1 - x0,
		height: y1 - y0
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/layout/walk.js
/**
* What an `XyChartLayout` draws, part by part: the one walk the bounds (D224) and the
* invariants both take, so they cannot drift apart. Also the one clamp the layout uses.
*/
/** `v` held inside `[a, b]`, either way round. */
const clamp = (v, a, b) => Math.min(Math.max(v, Math.min(a, b)), Math.max(a, b));
/** Bound axis domains and values before scaling, including numbers too large for a double. */
const finiteValue = (v) => clamp(v, -XYCHART_METRICS.valueLimit, XYCHART_METRICS.valueLimit);
/** Whether a linear axis domain spans zero so bars grow from zero (D857, #1374). */
const spansZero = (domain) => domain !== void 0 && Math.min(domain[0], domain[1]) < 0 && Math.max(domain[0], domain[1]) >= 0;
/** Visit every part `l` draws, strokes and texts by what they cover. */
function visitDrawn(l, parts) {
	const text = (t, what) => {
		if (t) parts.box(textBounds(t), what);
	};
	const stroke = (s, width, what) => {
		if (!s) return;
		parts.dot({
			x: s.x1,
			y: s.y1
		}, width, what);
		parts.dot({
			x: s.x2,
			y: s.y2
		}, width, what);
	};
	for (const [name, axis] of [["x", l.xAxis], ["y", l.yAxis]]) {
		stroke(axis.line, axis.lineWidth, `the ${name} axis line`);
		for (const t of axis.ticks) {
			stroke(t.line, axis.tickWidth, `${name} tick ${String(t.value)}`);
			text(t.label, `${name} label ${String(t.value)}`);
		}
		text(axis.title, `the ${name} axis title`);
	}
	for (const p of l.plots) if (p.kind === "bar") {
		for (const bar of p.bars) parts.box(bar, `plot ${p.index}, bar ${bar.datum}`);
		p.dataLabels.forEach((t, i) => text(t, `plot ${p.index}, data label ${i}`));
	} else {
		p.runs.forEach((run, r) => run.forEach((pt, i) => parts.dot(pt, p.strokeWidth, `plot ${p.index}, run ${r} point ${i}`)));
		p.pointLabels.forEach((t, i) => text(t, `plot ${p.index}, point label ${i}`));
	}
	for (const r of l.legend?.rows ?? []) {
		if (r.swatch) parts.box(r.swatch, `legend row ${r.index}'s swatch`);
		stroke(r.stroke, r.strokeWidth ?? 0, `legend row ${r.index}'s stroke`);
		text(r.label, `legend row ${r.index}'s label`);
	}
	text(l.title, "the title");
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/layout/scale.js
const E10 = Math.sqrt(50);
const E5 = Math.sqrt(10);
const E2 = Math.sqrt(2);
/** d3-array `tickSpec`: the first and last tick index and the increment (negative: 1/step). */
function tickSpec(start, stop, count) {
	const step = (stop - start) / Math.max(0, count);
	const power = Math.floor(Math.log10(step));
	const error = step / Math.pow(10, power);
	let factor = 1;
	if (error >= E10) factor = 10;
	else if (error >= E5) factor = 5;
	else if (error >= E2) factor = 2;
	let i1;
	let i2;
	let inc;
	if (power < 0) {
		inc = Math.pow(10, -power) / factor;
		i1 = Math.round(start * inc);
		i2 = Math.round(stop * inc);
		if (i1 / inc < start) ++i1;
		if (i2 / inc > stop) --i2;
		inc = -inc;
	} else {
		inc = Math.pow(10, power) * factor;
		i1 = Math.round(start / inc);
		i2 = Math.round(stop / inc);
		if (i1 * inc < start) ++i1;
		if (i2 * inc > stop) --i2;
	}
	if (i2 < i1 && .5 <= count && count < 2) return tickSpec(start, stop, count * 2);
	return [
		i1,
		i2,
		inc
	];
}
/** d3-array `ticks(start, stop, count)`: round values from `start` towards `stop`. */
function ticks(start, stop, count) {
	if (!(count > 0)) return [];
	if (start === stop) return [start];
	const reverse = stop < start;
	const [i1, i2, inc] = reverse ? tickSpec(stop, start, count) : tickSpec(start, stop, count);
	if (!(i2 >= i1)) return [];
	const n = i2 - i1 + 1;
	const out = new Array(n);
	for (let i = 0; i < n; ++i) {
		const k = reverse ? i2 - i : i1 + i;
		out[i] = inc < 0 ? k / -inc : k * inc;
	}
	return out;
}
/** d3-scale `scaleLinear().domain(domain).range(range)`: d3's two-point map with `interpolateNumber`. */
function linearScale(domain, range) {
	let [d0, d1] = domain;
	let [r0, r1] = range;
	if (d1 < d0) {
		[d0, d1] = [d1, d0];
		[r0, r1] = [r1, r0];
	}
	const span = d1 - d0;
	const t = span ? (x) => (x - d0) / span : () => .5;
	return (x) => {
		const k = t(x);
		return r0 * (1 - k) + r1 * k;
	};
}
/**
* d3-scale `scaleBand().domain(domain).range(range).paddingInner(1).paddingOuter(0).align(0.5)`:
* a point scale over the de-duplicated domain, ends on the range ends, one value centred.
* `undefined` for a value not in the domain (v12 then draws at the range start).
*/
function bandScale(domain, range) {
	const unique = [...new Set(domain)];
	const n = unique.length;
	const [r0, r1] = range;
	const reverse = r1 < r0;
	let start = reverse ? r1 : r0;
	const stop = reverse ? r0 : r1;
	const step = (stop - start) / Math.max(1, n - 1);
	start += (stop - start - step * (n - 1)) * .5;
	const values = unique.map((_, i) => start + step * i);
	if (reverse) values.reverse();
	const at = new Map(unique.map((v, i) => [v, values[i]]));
	return (value) => at.get(value);
}
/** d3-path's default rounding for shapes: 3 decimals. */
const round = (v) => Math.round(v * 1e3) / 1e3;
/**
* d3-shape `line()` over `points` with the linear curve: `M` then `L` for each run of defined
* points, `Z` closing a run of one point; an `undefined` entry ends a run (d3's `defined`).
* Empty when no point is defined (d3 returns null).
*/
function linePath(points) {
	let out = "";
	let run = 0;
	const end = () => {
		if (run === 1) out += "Z";
		run = 0;
	};
	for (const p of points) {
		if (p === void 0) {
			end();
			continue;
		}
		out += `${run === 0 ? "M" : "L"}${round(p.x)},${round(p.y)}`;
		run++;
	}
	end();
	return out;
}
export { clamp as a, visitDrawn as c, XYCHART_METRICS as d, ticks as i, place as l, linePath as n, finiteValue as o, linearScale as r, spansZero as s, bandScale as t, textMeasure as u };
