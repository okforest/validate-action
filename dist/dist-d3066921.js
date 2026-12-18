import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { t as RectUnion } from "./bounds-e361c249.js";
import { t as readLabel } from "./markdown-warning-040546e1.js";
import { a as configRanges } from "./readers-92d20c5a.js";
import { a as clamp, c as visitDrawn, d as XYCHART_METRICS, i as ticks, l as place, n as linePath, o as finiteValue, r as linearScale, s as spansZero, t as bandScale, u as textMeasure } from "./scale-3150608c.js";
import { t as clipSegment } from "./segment-clip-ca8fef49.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { r as finishDocument } from "./document-2487827c.js";
import { _ as starting, a as code, b as wordThen, c as exact, d as lexTable, f as lineEnd, g as run, h as rule, i as char, l as fold, m as outerRanges, n as anyComment, o as comment, p as literal, s as commentAfter, t as A, u as keyword, v as tableGrammar, y as until } from "./table-ee288110.js";
import { n as tokenValue, r as v12Text$1 } from "./v12-text-fd93d336.js";
import { t as TableParser } from "./preamble-b755c718.js";
import { a as isWord, i as isSpace, n as isDigit, r as isLetter } from "./word-space-9a1d88ed.js";
import { c as scanWhile } from "./diagnostics-03673152.js";
import { a as transforms, o as translate, r as rotate } from "./path-ffe3e0d9.js";
import { s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/labels.js
/**
* Every text the layout lays out as a label (`DiagramPlugin.labels`, D178, D385): the title, the
* axis titles, the categories, the plot names (the legend's) and the line point labels, as
* written. Tick numbers and data labels are plain text.
*/
function xyChartLabels(model) {
	const out = [];
	if (model.title) out.push(model.title);
	const { xAxis, yAxis } = model;
	if (xAxis.title) out.push(xAxis.title);
	if (xAxis.kind === "band") out.push(...xAxis.categories);
	if (yAxis.title) out.push(yAxis.title);
	for (const p of model.plots) {
		if (p.name) out.push(p.name);
		for (const l of p.pointLabels ?? []) if (l) out.push(l);
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/generated/config-defaults.js
/** Defaults of the `xyChart` config section. */
const xyChartConfigDefaults = {
	"useMaxWidth": true,
	"width": 700,
	"height": 500,
	"titleFontSize": 20,
	"titlePadding": 10,
	"showDataLabel": false,
	"showDataLabelOutsideBar": false,
	"showTitle": true,
	"showLegend": true,
	"legendFontSize": 14,
	"legendPadding": 10,
	"xAxis": {
		"showLabel": true,
		"labelFontSize": 14,
		"labelPadding": 5,
		"showTitle": true,
		"titleFontSize": 16,
		"titlePadding": 5,
		"showTick": true,
		"tickLength": 5,
		"tickWidth": 2,
		"showAxisLine": true,
		"axisLineWidth": 2,
		"labelRotation": 0
	},
	"yAxis": {
		"showLabel": true,
		"labelFontSize": 14,
		"labelPadding": 5,
		"showTitle": true,
		"titleFontSize": 16,
		"titlePadding": 5,
		"showTick": true,
		"tickLength": 5,
		"tickWidth": 2,
		"showAxisLine": true,
		"axisLineWidth": 2,
		"labelRotation": 0
	},
	"chartOrientation": "vertical",
	"plotReservedSpacePercent": 50
};
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/config.js
const XYCHART_CONFIG_INVALID = "XYCHART_CONFIG_INVALID";
/** v12's config section name, which the plugin names as its `configSection` (the id is `xychart`). */
const XYCHART_SECTION = "xyChart";
const { xAxis: X_AXIS_DEFAULTS, yAxis: Y_AXIS_DEFAULTS, chartOrientation: _orientation, ...TOP_LEVEL_DEFAULTS } = xyChartConfigDefaults;
const DEFAULTS = TOP_LEVEL_DEFAULTS;
const AXIS_DEFAULTS = {
	xAxis: X_AXIS_DEFAULTS,
	yAxis: Y_AXIS_DEFAULTS
};
/** A value as a warning quotes it. */
const quoted = (value) => typeof value === "string" ? `"${value}"` : String(JSON.stringify(value));
/** One `XYCHART_CONFIG_INVALID` warning: `path` is `value`, not `wants`; `fallback` is drawn. */
function invalid(warn, path, value, wants, fallback) {
	warn({
		code: XYCHART_CONFIG_INVALID,
		message: `${path} is ${quoted(value)}, not ${wants}; using ${fallback}`,
		path
	});
}
/**
* `defaults` with each number or boolean key of `given` taken when it has the default's type
* (a number also as a numeric string); any other value warns once and keeps the default.
*/
function read(defaults, given, path, warn) {
	const out = { ...defaults };
	if (!given || typeof given !== "object") return out;
	const section = given;
	const number = configRanges(path, XYCHART_CONFIG_INVALID, section, warn, true);
	for (const [key, d] of Object.entries(defaults)) {
		const v = section[key];
		if (v === void 0) continue;
		if (typeof d === "number") out[key] = number(key, d);
		else if (typeof d === "boolean" && typeof v === "boolean") out[key] = v;
		else invalid(warn, `${path}.${key}`, v, `a ${typeof d}`, `the default ${String(d)}`);
	}
	return out;
}
/** v12's rotation rule: inside ±90 as given, else 0 (`axis/baseAxis.ts:37-40`). */
const rotation = (deg) => deg >= -90 && deg <= 90 ? deg : 0;
/** No warning sink: the options alone (the v12 spec adapter, a layout without `warn`). */
const ignoreWarning = () => void 0;
/** v12's orientation rule: `horizontal` only as written; any other value is `vertical`. */
function orientationOf$1(value, warn) {
	if (value !== void 0 && value !== "vertical" && value !== "horizontal") invalid(warn, `${XYCHART_SECTION}.chartOrientation`, value, "\"vertical\" or \"horizontal\"", "\"vertical\"");
	return value === "horizontal" ? "horizontal" : "vertical";
}
/** The layout's options from the resolved `xyChart` section. */
function xyChartOptions(section, warn = ignoreWarning) {
	const axis = (key) => {
		const given = section?.[key];
		const path = `${XYCHART_SECTION}.${key}`;
		if (given !== void 0 && (given === null || typeof given !== "object")) invalid(warn, path, given, "an object", "the defaults");
		const options = read(AXIS_DEFAULTS[key], given, path, warn);
		return {
			...options,
			labelRotation: rotation(options.labelRotation)
		};
	};
	return {
		...read(DEFAULTS, section, XYCHART_SECTION, warn),
		chartOrientation: orientationOf$1(section?.chartOrientation, warn),
		xAxis: axis("xAxis"),
		yAxis: axis("yAxis")
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/layout/axis.js
const { maxOuterPadding, barToTick, tickCount, initialAxisLength } = XYCHART_METRICS;
var Axis = class {
	input;
	position = "left";
	range = [0, initialAxisLength];
	box = {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	};
	showTitle = false;
	showLabel = false;
	showTick = false;
	showLine = false;
	/** v12's `outerPadding`: the range's inset at each end. */
	padding = 0;
	titleHeight = 0;
	/** v12's `normalizedLabelRotationInRad`: the config is already within ±90 (`config.ts`). */
	rotation;
	labelFont;
	titleFont;
	/** The tick values in increasing-domain order, and their measured labels. */
	values;
	labels;
	labelSize;
	titleText;
	scaleOf = () => 0;
	constructor(input) {
		this.input = input;
		const { options, family, weight, texts, data } = input;
		this.rotation = options.labelRotation * Math.PI / 180;
		this.labelFont = {
			family,
			size: options.labelFontSize,
			weight
		};
		this.titleFont = {
			family,
			size: options.titleFontSize,
			weight
		};
		this.values = data.kind === "band" ? data.categories : ticks(data.domain[0], data.domain[1], tickCount);
		this.labels = this.values.map((v) => data.kind === "band" ? texts.label(String(v), this.labelFont) : texts.plain(String(v), this.labelFont));
		this.labelSize = texts.max(this.labels, this.labelFont);
		this.titleText = input.title ? texts.label(input.title, this.titleFont) : void 0;
		this.rescale();
	}
	setPosition(position) {
		this.position = position;
		this.setRange(this.range);
	}
	setRange(range) {
		this.range = range;
		if (this.position === "left") this.box.height = range[1] - range[0];
		else this.box.width = range[1] - range[0];
		this.rescale();
	}
	setOrigin(x, y) {
		this.box.x = x;
		this.box.y = y;
	}
	/** The scale's range: the given range less the outer padding at each end. */
	paddedRange() {
		return [this.range[0] + this.padding, this.range[1] - this.padding];
	}
	/** v12 `getTickDistance`: the padded length over the tick count (duplicates counted). */
	tickDistance() {
		const [a, b] = this.paddedRange();
		return Math.abs(a - b) / Math.max(1, this.tickValues().length);
	}
	/** v12 `getAxisOuterPadding`. */
	outerPadding() {
		return this.padding;
	}
	/** v12 `recalculateOuterPaddingToDrawBar`: room for a bar at each end. */
	padForBars() {
		if (barToTick * this.tickDistance() > this.padding * 2) this.padding = Math.floor(barToTick * this.tickDistance() / 2);
		this.rescale();
	}
	/** The coordinate of `value` along the axis; the range start for one the axis does not have. */
	scale(value) {
		return this.scaleOf(value);
	}
	rescale() {
		const range = this.paddedRange();
		const { data } = this.input;
		if (data.kind === "band") {
			const s = bandScale(data.categories, range);
			this.scaleOf = (v) => s(String(v)) ?? range[0];
		} else {
			const s = linearScale(this.domain(), range);
			this.scaleOf = (v) => {
				const n = Number(v);
				return Number.isFinite(n) ? s(n) : range[0];
			};
		}
	}
	/** A linear domain as the scale reads it: reversed on a left axis (SVG's y runs down). */
	domain() {
		const { data } = this.input;
		if (data.kind === "band") return [0, 0];
		const [a, b] = data.domain;
		return this.position === "left" ? [b, a] : [a, b];
	}
	/** The tick values in v12's order: a left linear axis counts down. */
	tickValues() {
		return this.input.data.kind === "linear" && this.position === "left" ? [...this.values].reverse() : this.values;
	}
	tickLabels() {
		return this.input.data.kind === "linear" && this.position === "left" ? [...this.labels].reverse() : this.labels;
	}
	/**
	* v12 `calculateSpace` (`calculateSpaceIfDrawnHorizontally`/`…Vertical`, one shape): what the
	* axis takes across `available`, dropping parts that do not fit, in v12's order: the axis line,
	* the labels (whose half size along the axis sets the outer padding), the ticks, the title.
	*/
	calculateSpace(available) {
		const options = this.input.options;
		const left = this.position === "left";
		const across = left ? "width" : "height";
		const along = left ? "height" : "width";
		let room = available[across];
		if (options.showAxisLine && room > options.axisLineWidth) {
			room -= options.axisLineWidth;
			this.showLine = true;
		}
		if (options.showLabel) {
			const size = this.labelSize;
			this.padding = Math.min(size[along] / 2, maxOuterPadding * available[along]);
			const need = this.labelDepth() + options.labelPadding * 2;
			if (need <= room) {
				room -= need;
				this.showLabel = true;
			}
		}
		if (options.showTick && room >= options.tickLength) {
			this.showTick = true;
			room -= options.tickLength;
		}
		if (options.showTitle && this.titleText) {
			const need = this.titleText.height + options.titlePadding * 2;
			this.titleHeight = this.titleText.height;
			if (need <= room) {
				room -= need;
				this.showTitle = true;
			}
		}
		this.box[across] = available[across] - room;
		this.box[along] = available[along];
		this.rescale();
		return {
			width: this.box.width,
			height: this.box.height
		};
	}
	/** How deep the labels are across the axis: their width on a left axis, else their (rotated) height. */
	labelDepth() {
		const size = this.labelSize;
		if (this.position === "left") return size.width;
		if (this.position !== "bottom" || this.rotation === 0) return size.height;
		return Math.max(size.height, Math.abs(Math.sin(this.rotation) * size.width) + Math.abs(Math.cos(this.rotation) * size.height));
	}
	/** v12 `calculateOffsetByRotation`: a rotated label's shift, from the widest/tallest label. */
	rotationOffset(of) {
		if (this.rotation === 0) return 0;
		return Math.sin(this.rotation) * this.labelSize[of] / 2;
	}
	/** The axis's parts as v12 drew them (`getDrawableElementsFor{Left,Bottom,Top}Axis`). */
	result() {
		const options = this.input.options;
		const { data, ast } = this.input;
		const box = { ...this.box };
		const line = options.axisLineWidth;
		const tickLen = options.tickLength;
		const lineIn = this.showLine ? line : 0;
		const values = this.tickValues();
		const labels = this.tickLabels();
		let axisLine;
		let title;
		const tickAt = (at) => {
			if (this.position === "left") {
				const x = box.x + box.width - lineIn;
				return {
					x1: x,
					y1: at,
					x2: x - tickLen,
					y2: at
				};
			}
			if (this.position === "bottom") {
				const y = box.y + lineIn;
				return {
					x1: at,
					y1: y,
					x2: at,
					y2: y + tickLen
				};
			}
			const y = box.y + box.height - lineIn;
			return {
				x1: at,
				y1: y,
				x2: at,
				y2: y - tickLen
			};
		};
		const labelAt = (at, m) => {
			if (this.position === "left") {
				const x = box.x + box.width - options.labelPadding - (this.showTick ? tickLen : 0) - lineIn;
				return place(m, {
					x,
					y: at
				}, "end", "middle");
			}
			if (this.position === "bottom") {
				const y = box.y + options.labelPadding + (this.showTick ? tickLen : 0) + lineIn + Math.abs(this.rotationOffset("width"));
				const x = at + this.rotationOffset("height");
				return place(m, {
					x,
					y
				}, "middle", "top", this.rotation * 180 / Math.PI);
			}
			const y = box.y + (this.showTitle ? this.titleHeight + options.titlePadding * 2 : 0) + options.labelPadding;
			return place(m, {
				x: at,
				y
			}, "middle", "top");
		};
		if (this.position === "left") {
			if (this.showLine) {
				const x = box.x + box.width - line / 2;
				axisLine = {
					x1: x,
					y1: box.y,
					x2: x,
					y2: box.y + box.height
				};
			}
			if (this.showTitle && this.titleText) {
				const at = {
					x: box.x + options.titlePadding,
					y: box.y + box.height / 2
				};
				title = place(this.titleText, at, "middle", "top", 270);
			}
		} else if (this.position === "bottom") {
			if (this.showLine) {
				const y = box.y + line / 2;
				axisLine = {
					x1: box.x,
					y1: y,
					x2: box.x + box.width,
					y2: y
				};
			}
			if (this.showTitle && this.titleText) {
				const at = {
					x: this.range[0] + (this.range[1] - this.range[0]) / 2,
					y: box.y + box.height - options.titlePadding - this.titleHeight
				};
				title = place(this.titleText, at, "middle", "top");
			}
		} else {
			if (this.showLine) {
				const y = box.y + box.height - line / 2;
				axisLine = {
					x1: box.x,
					y1: y,
					x2: box.x + box.width,
					y2: y
				};
			}
			if (this.showTitle && this.titleText) {
				const at = {
					x: box.x + box.width / 2,
					y: box.y + options.titlePadding
				};
				title = place(this.titleText, at, "middle", "top");
			}
		}
		const ticks = values.map((value, i) => {
			const at = this.scale(value);
			return {
				value,
				at,
				...this.showTick ? { line: tickAt(at) } : {},
				...this.showLabel ? { label: labelAt(at, labels[i]) } : {}
			};
		});
		return {
			kind: data.kind,
			position: this.position,
			...ast === void 0 ? {} : { ast },
			box,
			range: this.paddedRange(),
			outerPadding: this.padding,
			...data.kind === "linear" ? { domain: this.domain() } : { categories: data.categories },
			ticks,
			tickWidth: options.tickWidth,
			...axisLine ? { line: axisLine } : {},
			lineWidth: line,
			...title ? { title } : {}
		};
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/layout/clear.js
/**
* Collision avoidance for XY chart bar data labels and line point labels (#1374): keeps labels
* clear of line segments, point labels, and one another. A label whose default position is already
* clear stays untouched. Uses a bounded 1D spatial grid along the category axis so layout stays
* O(n) on large or densely packed stress charts. All lengths come from `XYCHART_METRICS`.
*/
const { dataLabelMargin: dataLabelMargin$1, labelClearance, labelNudgeStep, labelMaxNudgeSteps, labelGridMinCell, labelGridCellCap, labelGridMaxSpan, pointLabelOffset, pointLabelStep } = XYCHART_METRICS;
/** Extracts line segments (and isolated single-point dots) from a plot's clipped runs. */
function lineObstacles(runs, strokeWidth) {
	const halfStroke = strokeWidth / 2;
	const out = [];
	for (const run of runs) {
		if (run.length === 1) {
			const p = run[0];
			out.push({
				segment: {
					x1: p.x,
					y1: p.y,
					x2: p.x,
					y2: p.y
				},
				halfStroke,
				a: p,
				b: p
			});
			continue;
		}
		for (let i = 0; i + 1 < run.length; i++) {
			const a = run[i];
			const b = run[i + 1];
			out.push({
				segment: {
					x1: a.x,
					y1: a.y,
					x2: b.x,
					y2: b.y
				},
				halfStroke,
				a,
				b
			});
		}
	}
	return out;
}
/** Whether `a` and `b` overlap when inflated by `gap` (0 for strict interior intersection). */
function boxesOverlap(a, b, gap) {
	return a.x - gap < b.x + b.width && a.x + a.width + gap > b.x && a.y - gap < b.y + b.height && a.y + a.height + gap > b.y;
}
/** Whether `inner` fits within `outer` on both axes. */
const fitsWithin = (inner, outer) => inner.x >= outer.x && inner.x + inner.width <= outer.x + outer.width && inner.y >= outer.y && inner.y + inner.height <= outer.y + outer.height;
/** Whether segment `s` intersects `r` inflated by `pad` on every side. */
function segmentHitsRect(s, r, pad) {
	return clipSegment({
		x: s.x1,
		y: s.y1
	}, {
		x: s.x2 - s.x1,
		y: s.y2 - s.y1
	}, {
		x0: r.x - pad,
		y0: r.y - pad,
		x1: r.x + r.width + pad,
		y1: r.y + r.height + pad
	}) !== void 0;
}
const samePoint = (a, b) => a.x === b.x && a.y === b.y;
/** Bounding box of a line obstacle inflated by its clearance. */
function lineBounds(l) {
	const pad = l.halfStroke + labelClearance;
	const x0 = Math.min(l.segment.x1, l.segment.x2) - pad;
	const y0 = Math.min(l.segment.y1, l.segment.y2) - pad;
	const x1 = Math.max(l.segment.x1, l.segment.x2) + pad;
	const y1 = Math.max(l.segment.y1, l.segment.y2) + pad;
	return {
		x: x0,
		y: y0,
		width: x1 - x0,
		height: y1 - y0
	};
}
/**
* Bounded 1D spatial grid along the category axis (`x` when vertical, `y` when horizontal). Each
* bucket holds at most `labelGridCellCap` items, and items spanning more than `labelGridMaxSpan`
* buckets go to an overflow list, keeping insertion and query O(1) on normal and stress charts.
*/
var ObstacleGrid = class {
	horizontal;
	start;
	cell;
	buckets = /* @__PURE__ */ new Map();
	overflow = [];
	constructor(plot, horizontal, expectedItems) {
		this.horizontal = horizontal;
		const span = horizontal ? plot.height : plot.width;
		this.start = horizontal ? plot.y : plot.x;
		this.cell = Math.max(labelGridMinCell, span / Math.max(1, expectedItems));
	}
	range(r, pad) {
		const lo = this.horizontal ? r.y : r.x;
		const size = this.horizontal ? r.height : r.width;
		return [Math.floor((lo - pad - this.start) / this.cell), Math.floor((lo + size + pad - this.start) / this.cell)];
	}
	add(item, box) {
		const [c0, c1] = this.range(box, 0);
		if (c1 - c0 + 1 > labelGridMaxSpan) {
			if (this.overflow.length < labelGridCellCap) this.overflow.push(item);
			return;
		}
		for (let c = c0; c <= c1; c++) {
			let bucket = this.buckets.get(c);
			if (!bucket) {
				bucket = [];
				this.buckets.set(c, bucket);
			}
			if (bucket.length < labelGridCellCap) bucket.push(item);
		}
	}
	query(box, pad) {
		const seen = /* @__PURE__ */ new Set();
		for (const item of this.overflow) seen.add(item);
		const [c0, c1] = this.range(box, pad);
		const limit = Math.min(c1, c0 + labelGridMaxSpan);
		for (let c = c0; c <= limit; c++) {
			const bucket = this.buckets.get(c);
			if (!bucket) continue;
			for (const item of bucket) seen.add(item);
		}
		return [...seen];
	}
};
/** Spatial index over line segments and label boxes for O(1) collision queries. */
var CollisionIndex = class {
	lines;
	boxes;
	hasLines;
	hasBoxes = false;
	constructor(plot, horizontal, lineList, expectedBoxes) {
		this.lines = new ObstacleGrid(plot, horizontal, lineList.length);
		this.boxes = new ObstacleGrid(plot, horizontal, expectedBoxes);
		this.hasLines = lineList.length > 0;
		for (const l of lineList) this.lines.add(l, lineBounds(l));
	}
	addBox(box) {
		this.boxes.add(box, box);
		this.hasBoxes = true;
	}
};
/** Counts hits of `box` against line obstacles in `index`. */
function lineHits(index, box, ownPoint) {
	if (!index.hasLines) return {
		primary: 0,
		incident: 0
	};
	let primary = 0;
	let incident = 0;
	for (const l of index.lines.query(box, labelClearance)) {
		const isOwn = ownPoint !== void 0 && (samePoint(l.a, ownPoint) || samePoint(l.b, ownPoint));
		const pad = isOwn ? l.halfStroke : l.halfStroke + labelClearance;
		if (!segmentHitsRect(l.segment, box, pad)) continue;
		if (isOwn) incident++;
		else primary++;
	}
	return {
		primary,
		incident
	};
}
/** Counts hits of `box` against occupied label boxes in `index`. */
function boxHits(index, box) {
	if (!index.hasBoxes) return 0;
	let count = 0;
	for (const b of index.boxes.query(box, labelClearance)) if (boxesOverlap(box, b, labelClearance)) count++;
	return count;
}
/** Combined obstacle score for `box`. */
function scoreBox(index, box, ownPoint) {
	const lh = lineHits(index, box, ownPoint);
	return {
		primary: lh.primary + boxHits(index, box),
		incident: lh.incident
	};
}
function placeHorizontalBarLabel(m, bar, tipReversed, offset, outside) {
	const y = bar.y + bar.height / 2;
	const dir = outside ? 1 : -1;
	if (tipReversed) return place(m, {
		x: bar.x - dir * offset,
		y
	}, outside ? "end" : "start", "middle");
	return place(m, {
		x: bar.x + bar.width + dir * offset,
		y
	}, outside ? "start" : "end", "middle");
}
function placeVerticalBarLabel(m, bar, tipReversed, offset, outside) {
	const x = bar.x + bar.width / 2;
	const dir = outside ? 1 : -1;
	if (tipReversed) {
		const y = bar.y + bar.height + dir * offset;
		return place(m, {
			x,
			y
		}, "middle", outside ? "hanging" : "alphabetic");
	}
	const y = bar.y - dir * offset;
	return place(m, {
		x,
		y
	}, "middle", outside ? "alphabetic" : "hanging");
}
/** Places a bar data label at `offset` from the bar's value tip, either inside or outside. */
function placeBarLabel(spec, offset, outside, markOutside) {
	const placed = spec.horizontal ? placeHorizontalBarLabel(spec.measured, spec.bar, spec.tipReversed, offset, outside) : placeVerticalBarLabel(spec.measured, spec.bar, spec.tipReversed, offset, outside);
	return markOutside === void 0 ? placed : {
		...placed,
		outside: markOutside
	};
}
/** Candidates inside `bar` moving away from its value tip in bounded steps. */
function insideBarCandidates(spec, startOffset, markOutside) {
	const span = spec.horizontal ? spec.bar.width : spec.bar.height;
	const step = Math.max(labelNudgeStep, (span - startOffset) / labelMaxNudgeSteps);
	const out = [];
	for (let off = startOffset; off <= span; off += step) {
		const c = placeBarLabel(spec, off, false, markOutside);
		if (fitsWithin(c.box, spec.bar)) out.push(c);
	}
	return out;
}
/** Candidates outside `bar`'s tip that stay inside `plot`. */
function outsideBarCandidates(spec, startOffset, markOutside) {
	const out = [];
	const offsets = [
		startOffset,
		startOffset + labelNudgeStep,
		startOffset + 2 * labelNudgeStep
	];
	for (const off of offsets) {
		const c = placeBarLabel(spec, off, true, markOutside);
		if (fitsWithin(c.box, spec.plot)) out.push(c);
	}
	return out;
}
function coveredBy(box, laterBars) {
	if (!laterBars) return false;
	return laterBars.query(box, 0).some((b) => boxesOverlap(box, b, 0));
}
/** Scans `candidates` for the first uncovered zero-hit placement, tracking best fallback. */
function scanBarCandidates(candidates, index, laterBars, best, bestScore) {
	let coveredClear;
	let curBest = best;
	let curScore = bestScore;
	for (const candidate of candidates) {
		const score = scoreBox(index, candidate.box).primary;
		if (score === 0) {
			if (!coveredBy(candidate.box, laterBars)) return {
				clear: candidate,
				coveredClear,
				best: curBest,
				bestScore: curScore
			};
			coveredClear ??= candidate;
		} else if (score < curScore) {
			curBest = candidate;
			curScore = score;
		}
	}
	return {
		clear: void 0,
		coveredClear,
		best: curBest,
		bestScore: curScore
	};
}
function outsideFitsPlot(box, input) {
	const { plot, horizontal, tipReversed } = input;
	if (horizontal) return tipReversed ? box.x >= plot.x : box.x + box.width <= plot.x + plot.width;
	return tipReversed ? box.y + box.height <= plot.y + plot.height : box.y >= plot.y;
}
function placeInsideFallback(input) {
	const { index, laterBars } = input;
	const def = placeBarLabel(input, dataLabelMargin$1, false, false);
	const defHits = scoreBox(index, def.box).primary;
	if (defHits === 0) return def;
	const found = scanBarCandidates(insideBarCandidates(input, dataLabelMargin$1 + labelNudgeStep, false), index, laterBars, def, defHits);
	return found.clear ?? found.coveredClear ?? found.best;
}
function placeForcedOutside(input) {
	const { index, laterBars } = input;
	const def = placeBarLabel(input, dataLabelMargin$1, true, true);
	const defHits = scoreBox(index, def.box).primary;
	if (defHits === 0) return def;
	const found = scanBarCandidates(outsideBarCandidates(input, dataLabelMargin$1 + labelNudgeStep, true), index, laterBars, def, defHits);
	return found.clear ?? found.coveredClear ?? found.best;
}
/**
* Places one bar data label: moves an outside label inside its bar when it would cross outside
* the plot box (D860, #1439); otherwise keeps the default position when clear of lines and other
* labels, or prefers an uncovered clear spot on the preferred side, then an uncovered clear spot
* on the opposite side (marking `outside` for D749 ink contrast), then a clear preferred-side
* spot behind a later bar, and finally the fewest-collision candidate.
*/
function placeBarDataLabel(input) {
	if (input.forceOutside) return placeForcedOutside(input);
	const { preferOutside, index, laterBars } = input;
	const def = placeBarLabel(input, dataLabelMargin$1, preferOutside);
	if (preferOutside && !outsideFitsPlot(def.box, input)) return placeInsideFallback(input);
	const defHits = scoreBox(index, def.box).primary;
	if (defHits === 0) return def;
	const first = scanBarCandidates(preferOutside ? outsideBarCandidates(input, dataLabelMargin$1 + labelNudgeStep) : insideBarCandidates(input, dataLabelMargin$1 + labelNudgeStep), index, laterBars, def, defHits);
	if (first.clear) return first.clear;
	const second = scanBarCandidates(preferOutside ? insideBarCandidates(input, dataLabelMargin$1, false) : outsideBarCandidates(input, dataLabelMargin$1, true), index, laterBars, first.best, first.bestScore);
	if (second.clear) return second.clear;
	return first.coveredClear ?? second.best;
}
/** Default placement of a line point label (v12: 10 px above, or 10 px right when horizontal). */
function defaultPointLabel(p, m, horizontal) {
	return horizontal ? place(m, {
		x: p.x + pointLabelOffset,
		y: p.y
	}, "start", "middle") : place(m, {
		x: p.x,
		y: p.y - pointLabelOffset
	}, "middle", "middle");
}
/** Alternative placements around a line point when the default collides. */
function pointLabelAlternatives(p, m, horizontal) {
	const far = pointLabelOffset + pointLabelStep;
	const farther = pointLabelOffset + 2 * pointLabelStep;
	if (horizontal) return [
		place(m, {
			x: p.x - pointLabelOffset,
			y: p.y
		}, "end", "middle"),
		place(m, {
			x: p.x,
			y: p.y - pointLabelOffset
		}, "middle", "middle"),
		place(m, {
			x: p.x,
			y: p.y + pointLabelOffset
		}, "middle", "middle"),
		place(m, {
			x: p.x + far,
			y: p.y
		}, "start", "middle"),
		place(m, {
			x: p.x - far,
			y: p.y
		}, "end", "middle"),
		place(m, {
			x: p.x,
			y: p.y - far
		}, "middle", "middle"),
		place(m, {
			x: p.x,
			y: p.y + far
		}, "middle", "middle")
	];
	return [
		place(m, {
			x: p.x,
			y: p.y + pointLabelOffset
		}, "middle", "middle"),
		place(m, {
			x: p.x,
			y: p.y - far
		}, "middle", "middle"),
		place(m, {
			x: p.x,
			y: p.y + far
		}, "middle", "middle"),
		place(m, {
			x: p.x + pointLabelOffset,
			y: p.y
		}, "start", "middle"),
		place(m, {
			x: p.x - pointLabelOffset,
			y: p.y
		}, "end", "middle"),
		place(m, {
			x: p.x,
			y: p.y - farther
		}, "middle", "middle"),
		place(m, {
			x: p.x,
			y: p.y + farther
		}, "middle", "middle")
	];
}
const betterScore = (a, b) => a.primary < b.primary || a.primary === b.primary && a.incident < b.incident;
/**
* Resolves a line plot's point labels against bar data labels, other point labels, and line
* segments. Adds each chosen label's box to `index`.
*/
function resolvePointLabels(input) {
	const { pending, horizontal, index } = input;
	const out = [];
	for (const { point, measured } of pending) {
		const def = defaultPointLabel(point, measured, horizontal);
		const defScore = scoreBox(index, def.box, point);
		const chosen = defScore.primary === 0 ? def : pickPointCandidate(def, defScore, pointLabelAlternatives(point, measured, horizontal), point, input);
		out.push(chosen);
		index.addBox(chosen.box);
	}
	return out;
}
function pickPointCandidate(def, defScore, alts, point, ctx) {
	const { plot, canvas, index } = ctx;
	let best = def;
	let bestScore = defScore;
	let clearInCanvas;
	for (const candidate of alts) {
		if (!fitsWithin(candidate.box, canvas)) continue;
		const score = scoreBox(index, candidate.box, point);
		if (score.primary === 0 && score.incident === 0) {
			if (fitsWithin(candidate.box, plot)) return candidate;
			clearInCanvas ??= candidate;
		}
		if (betterScore(score, bestScore)) {
			best = candidate;
			bestScore = score;
		}
	}
	return clearInCanvas ?? best;
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/layout/legend.js
const { legendMarker, legendItemSpacing, legendMarkerSpacing } = XYCHART_METRICS;
/** How much taller than one line a text is: 0 for one line. */
const extraLines = (m) => Math.max(0, m.height - m.lineHeight);
/**
* v12 `ChartLegend`: the named plots, right of the plot, dropped whole when it does not fit.
* A row is `legendFontSize` high, as v12's, plus a name's extra lines (D385).
*/
var Legend = class {
	options;
	font;
	texts;
	lineWidth;
	rows = [];
	box = {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	};
	marker;
	markerSpacing;
	itemSpacing;
	named;
	constructor(model, options, font, texts, lineWidth) {
		this.options = options;
		this.font = font;
		this.texts = texts;
		this.lineWidth = lineWidth;
		const size = options.legendFontSize;
		this.marker = size * legendMarker;
		this.markerSpacing = size * legendMarkerSpacing;
		this.itemSpacing = size * legendItemSpacing;
		this.named = options.showLegend ? model.plots.filter((p) => p.name).map((plot) => ({
			plot,
			text: texts.label(plot.name, font)
		})) : [];
	}
	calculateSpace(available) {
		const n = this.named.length;
		if (n === 0) return {
			width: 0,
			height: 0
		};
		const text = this.texts.max(this.named.map((r) => r.text), this.font);
		const pad = this.options.legendPadding;
		const width = pad * 2 + this.marker + this.markerSpacing + text.width;
		let extra = 0;
		for (const r of this.named) extra += extraLines(r.text);
		const height = pad * 2 + n * this.options.legendFontSize + extra + (n - 1) * this.itemSpacing;
		if (width <= available.width && height <= available.height) {
			this.box.width = width;
			this.box.height = height;
			this.rows = this.named;
		}
		return {
			width: this.box.width,
			height: this.box.height
		};
	}
	setOrigin(x, y) {
		this.box.x = x;
		this.box.y = y;
	}
	result() {
		if (this.rows.length === 0) return void 0;
		const pad = this.options.legendPadding;
		const x = this.box.x + pad;
		let y = this.box.y + pad;
		const rows = this.rows.map(({ plot, text }) => {
			const mid = y + this.marker / 2;
			const at = {
				x: x + this.marker + this.markerSpacing,
				y: mid + extraLines(text) / 2
			};
			const marker = plot.kind === "bar" ? { swatch: {
				x,
				y,
				width: this.marker,
				height: this.marker
			} } : {
				stroke: {
					x1: x,
					y1: mid,
					x2: x + this.marker,
					y2: mid
				},
				strokeWidth: this.lineWidth
			};
			const row = {
				index: plot.index,
				ast: plot.ast,
				kind: plot.kind,
				...marker,
				label: place(text, at, "start", "middle")
			};
			y += this.options.legendFontSize + extraLines(text) + this.itemSpacing;
			return row;
		});
		return { legend: {
			box: { ...this.box },
			rows
		} };
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/layout/layout.js
const XYCHART_MISSING_VALUE = "XYCHART_MISSING_VALUE";
const XYCHART_EMPTY_RANGE = "XYCHART_EMPTY_RANGE";
const XYCHART_LABEL_TOO_SMALL = "XYCHART_LABEL_TOO_SMALL";
const { barPadding, pointLabelFontSize, dataLabelCharWidth, dataLabelMargin, dataLabelStart, dataLabelStep, dataLabelMinSize } = XYCHART_METRICS;
/** Lays out an XY chart in px. */
function layoutXyChart(model, ctx) {
	const options = xyChartOptions(ctx.config[XYCHART_SECTION], ctx.warn);
	const warn = once(ctx.warn ?? ignoreWarning);
	const family = ctx.theme.value("fontFamily");
	const labels = {
		config: ctx.config,
		warn: (w) => warn(w.code, w.message, []),
		inline: ctx.inline
	};
	const texts = textMeasure(ctx.measurer, ctx.inline, (text, o) => readLabel(text, o, labels), model.markdownStrings);
	const orientation = model.orientation ?? options.chartOrientation;
	const horizontal = orientation === "horizontal";
	const x = model.xAxis;
	const xData = x.kind === "band" ? {
		kind: "band",
		categories: x.categories
	} : {
		kind: "linear",
		domain: [finiteValue(x.min), finiteValue(x.max)]
	};
	const yData = {
		kind: "linear",
		domain: [finiteValue(model.yAxis.min), finiteValue(model.yAxis.max)]
	};
	const emptyAxes = [...xData.kind === "linear" && xData.domain[0] === xData.domain[1] ? [x.ast] : [], ...yData.domain[0] === yData.domain[1] ? [model.yAxis.ast] : []];
	if (emptyAxes.length > 0) warn(XYCHART_EMPTY_RANGE, "An axis range is empty (min = max): its values are drawn at the axis middle", emptyAxes);
	const font = (size) => ({
		family,
		size,
		weight: 400
	});
	const axisOf = (data, title, ast, which) => new Axis({
		data,
		title,
		...ast === void 0 ? {} : { ast },
		options: options[which],
		family,
		weight: 400,
		texts
	});
	const xAxis = axisOf(xData, x.title, x.ast, "xAxis");
	const yAxis = axisOf(yData, model.yAxis.title, model.yAxis.ast, "yAxis");
	const lineWidth = ctx.theme.number("xyChartLineWidth");
	const legend = new Legend(model, options, font(options.legendFontSize), texts, lineWidth);
	const title = new Title(model.title ? texts.label(model.title, font(options.titleFontSize)) : void 0, options);
	const plot = allotSpace(options, horizontal, {
		title,
		xAxis,
		yAxis,
		legend
	});
	if (model.plots.some((p) => p.kind === "bar")) xAxis.padForBars();
	const missing = /* @__PURE__ */ new Set();
	const labelled = buildPlots(model.plots, {
		plot,
		axes: {
			xAxis,
			yAxis
		},
		options,
		horizontal,
		fromZero: spansZero(yData.domain),
		yInverted: yData.domain[0] > yData.domain[1],
		family,
		texts,
		missing,
		lineWidth
	});
	if (missing.size > 0) warn(XYCHART_MISSING_VALUE, "A plot has fewer values than categories: those points are not drawn", [...missing]);
	const barPlots = labelled.filter((p) => p.kind === "bar" && p.bars.length > 0);
	if (options.showDataLabel && barPlots.length > 0 && barPlots.every((p) => !p.dataLabels.length)) warn(XYCHART_LABEL_TOO_SMALL, "No bar has room for a data label: none are drawn", barPlots.map((p) => p.ast));
	const layout = {
		orientation,
		useMaxWidth: options.useMaxWidth,
		width: options.width,
		height: options.height,
		plot,
		xAxis: xAxis.result(),
		yAxis: yAxis.result(),
		plots: labelled,
		...legend.result() ?? {},
		...title.result() ?? {}
	};
	return {
		...layout,
		bounds: boundsOf(layout)
	};
}
/** A `warn` that passes on the first warning of each code only (D383: one per kind). */
function once(sink) {
	const seen = /* @__PURE__ */ new Set();
	return (code, message, astIds) => {
		if (seen.has(code)) return;
		seen.add(code);
		const ids = astIds.filter((id) => id !== void 0);
		sink({
			code,
			message,
			...ids.length > 0 ? { astIds: ids } : {}
		});
	};
}
/** v12 `ChartTitle`: a row above everything when it fits, centred over the plot. */
var Title = class {
	text;
	options;
	shown = false;
	box = {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	};
	titleWidth = 0;
	constructor(text, options) {
		this.text = text;
		this.options = options;
	}
	calculateSpace(available) {
		const t = this.text;
		if (t) {
			const width = Math.max(t.width, available.width);
			const height = t.height + 2 * this.options.titlePadding;
			if (height <= available.height && this.options.showTitle) {
				this.box.width = width;
				this.box.height = height;
				this.titleWidth = t.width;
				this.shown = true;
			}
		}
		return {
			width: this.box.width,
			height: this.box.height
		};
	}
	/** Centred over `[start, end]`, shifted to stay inside the canvas (`chartTitle.ts:64-72`). */
	alignTo(start, end) {
		const half = Math.min(this.titleWidth, this.options.width) / 2;
		const center = Math.min(Math.max((start + end) / 2, half), this.options.width - half);
		this.box.x = center - half;
		this.box.width = half * 2;
	}
	result() {
		if (!this.shown || !this.text) return void 0;
		const at = {
			x: this.box.x + this.box.width / 2,
			y: this.box.y + this.box.height / 2
		};
		return { title: place(this.text, at, "middle", "middle") };
	}
};
/**
* v12 `calculateVerticalSpace`/`calculateHorizontalSpace` (`orchestrator.ts:61-199`): the plot
* reserves its share, the title takes a row, the axes take what they need (x bottom and y left,
* or x left and y top), the legend takes its width, and the plot grows into what is left.
*/
function allotSpace(options, horizontal, c) {
	const { title, xAxis, yAxis, legend } = c;
	let width = options.width;
	let height = options.height;
	let plotWidth = Math.floor(width * options.plotReservedSpacePercent / 100);
	let plotHeight = Math.floor(height * options.plotReservedSpacePercent / 100);
	width -= plotWidth;
	height -= plotHeight;
	const titleHeight = title.calculateSpace({
		width: options.width,
		height
	}).height;
	height -= titleHeight;
	let plotX;
	let plotY;
	if (horizontal) {
		xAxis.setPosition("left");
		plotX = xAxis.calculateSpace({
			width,
			height
		}).width;
		width -= plotX;
		yAxis.setPosition("top");
		const yHeight = yAxis.calculateSpace({
			width,
			height
		}).height;
		height -= yHeight;
		plotY = titleHeight + yHeight;
	} else {
		plotY = titleHeight;
		xAxis.setPosition("bottom");
		height -= xAxis.calculateSpace({
			width,
			height
		}).height;
		yAxis.setPosition("left");
		plotX = yAxis.calculateSpace({
			width,
			height
		}).width;
		width -= plotX;
	}
	const legendSize = legend.calculateSpace({
		width,
		height: plotHeight
	});
	width -= legendSize.width;
	if (width > 0) plotWidth += width;
	if (height > 0) plotHeight += height;
	title.alignTo(plotX, plotX + plotWidth);
	legend.setOrigin(plotX + plotWidth, plotY + Math.max((plotHeight - legendSize.height) / 2, 0));
	if (horizontal) {
		yAxis.setRange([plotX, plotX + plotWidth]);
		yAxis.setOrigin(plotX, titleHeight);
		xAxis.setRange([plotY, plotY + plotHeight]);
		xAxis.setOrigin(0, plotY);
	} else {
		xAxis.setRange([plotX, plotX + plotWidth]);
		xAxis.setOrigin(plotX, plotY + plotHeight);
		yAxis.setRange([plotY, plotY + plotHeight]);
		yAxis.setOrigin(0, plotY);
	}
	return {
		x: plotX,
		y: plotY,
		width: plotWidth,
		height: plotHeight
	};
}
/**
* v12 `BarPlot` (`plot/barPlot.ts`): bars `0.95 · min(2 · outerPadding, tickDistance)` wide,
* from the plot's bottom (vertical) or left edge (horizontal) to the value. A bar is held inside
* the plot box: its value end at the box's edge, and its sides cut there (a plot written before
* its `x-axis` can sit past a linear range, D386). A missing value draws no bar.
*/
function barPlot(plot, box, { xAxis, yAxis }, horizontal, fromZero, missing) {
	const size = Math.min(xAxis.outerPadding() * 2, xAxis.tickDistance()) * (1 - barPadding);
	const right = box.x + box.width;
	const bottom = box.y + box.height;
	const axisEdge = horizontal ? box.x : bottom;
	const base = fromZero ? clamp(yAxis.scale(0), horizontal ? box.x : box.y, horizontal ? right : bottom) : axisEdge;
	const bars = [];
	plot.data.forEach((d, datum) => {
		if (d.y === void 0) {
			missing.add(plot.ast);
			return;
		}
		const value = finiteValue(d.y);
		const lo = xAxis.scale(d.x) - size / 2;
		if (horizontal) {
			const end = clamp(yAxis.scale(value), box.x, right);
			const [y, height] = within(lo, size, box.y, bottom);
			bars.push({
				datum,
				value,
				x: Math.min(base, end),
				y,
				width: Math.abs(end - base),
				height
			});
		} else {
			const end = clamp(yAxis.scale(value), box.y, bottom);
			const [x, width] = within(lo, size, box.x, right);
			bars.push({
				datum,
				value,
				x,
				y: Math.min(base, end),
				width,
				height: Math.abs(base - end)
			});
		}
	});
	return {
		kind: "bar",
		index: plot.index,
		ast: plot.ast,
		bars,
		dataLabels: []
	};
}
/**
* The span `[start, start + size]` cut to `[lo, hi]`, as `[start, size]`: as given (bit for
* bit, so v12's data-label fit sees the same sizes) when it is inside.
*/
function within(start, size, lo, hi) {
	if (start >= lo && start + size <= hi) return [start, size];
	const a = clamp(start, lo, hi);
	return [a, clamp(start + size, lo, hi) - a];
}
/** Whether `p` lies in the closed box `s`. */
const inSides = (p, s) => p.x >= s.x0 && p.x <= s.x1 && p.y >= s.y0 && p.y <= s.y1;
/** Whether both ends lie strictly on the same outside of `s`. */
const triviallyOut = (a, b, s) => a.x < s.x0 && b.x < s.x0 || a.x > s.x1 && b.x > s.x1 || a.y < s.y0 && b.y < s.y0 || a.y > s.y1 && b.y > s.y1;
/**
* Other-axis value where segment `(p0, p1) -> (q0, q1)` crosses `edge` on the clipped axis.
* Interpolates from whichever end is closer to `edge` and halves deltas to avoid float64
* cancellation and overflow for extreme out-of-range coordinates (up to `valueLimit`).
*/
function crossAxis(p0, p1, q0, q1, edge) {
	if (p1 === q1 || p0 === q0) return p1;
	const fromQ = Math.abs(edge - q0) < Math.abs(edge - p0);
	const t = fromQ ? (edge / 2 - q0 / 2) / (p0 / 2 - q0 / 2) : (edge / 2 - p0 / 2) / (q0 / 2 - p0 / 2);
	const v = fromQ ? q1 + (p1 - q1) * t : p1 + (q1 - p1) * t;
	return clamp(v, p1, q1);
}
/** Moves `p` onto the x-boundary of `s` it violates, along `p -> q`. */
function clipX(p, q, s) {
	if (p.x < s.x0) return {
		x: s.x0,
		y: crossAxis(p.x, p.y, q.x, q.y, s.x0)
	};
	if (p.x > s.x1) return {
		x: s.x1,
		y: crossAxis(p.x, p.y, q.x, q.y, s.x1)
	};
	return p;
}
/** Moves `p` onto the y-boundary of `s` it violates, along `p -> q`. */
function clipY(p, q, s) {
	if (p.y < s.y0) return {
		x: crossAxis(p.y, p.x, q.y, q.x, s.y0),
		y: s.y0
	};
	if (p.y > s.y1) return {
		x: crossAxis(p.y, p.x, q.y, q.x, s.y1),
		y: s.y1
	};
	return p;
}
/** Clips `p` into `s` along `p -> q`, or returns `undefined` when the segment misses `s`. */
function clipEnd(p, q, s) {
	const xClipped = clipX(p, q, s);
	if (triviallyOut(xClipped, q, s)) return void 0;
	const yClipped = clipY(xClipped, q, s);
	if (triviallyOut(yClipped, q, s)) return void 0;
	return yClipped;
}
/** Clips one segment `a -> b` to `sides`, returning its endpoints and continuity flags. */
function clipEdge(a, b, sides) {
	if (inSides(a, sides) && inSides(b, sides)) return {
		start: a,
		end: b,
		joined: true,
		open: true
	};
	if (triviallyOut(a, b, sides)) return void 0;
	const start = clipEnd(a, b, sides);
	if (!start) return void 0;
	const end = clipEnd(b, a, sides);
	if (!end) return void 0;
	if (start.x === end.x && start.y === end.y) return void 0;
	return {
		start,
		end,
		joined: start === a,
		open: end === b
	};
}
/** Clips one contiguous run of defined line points to `sides`. */
function clipRun(run, sides, out) {
	if (run.length === 1) {
		if (inSides(run[0], sides)) out.push([run[0]]);
		return;
	}
	let current;
	for (let i = 0; i + 1 < run.length; i++) {
		const edge = clipEdge(run[i], run[i + 1], sides);
		if (!edge) {
			current = void 0;
			continue;
		}
		if (edge.joined && current) current.push(edge.end);
		else {
			current = [edge.start, edge.end];
			out.push(current);
		}
		if (!edge.open) current = void 0;
	}
}
/** Splits `all` at missing-value gaps and clips each contiguous run to `sides`. */
function clipLine(all, sides) {
	const out = [];
	let run = [];
	for (const p of all) if (p) run.push(p);
	else if (run.length > 0) {
		clipRun(run, sides, out);
		run = [];
	}
	if (run.length > 0) clipRun(run, sides, out);
	return out;
}
/**
* v12 `LinePlot` (`plot/linePlot.ts`): d3 `line()` through the points, clipped to the plot box
* (D935, #9283) so out-of-range values keep the canvas size and do not draw over the title or axes.
*/
function linePlot(plot, box, { xAxis, yAxis }, horizontal, labels, missing) {
	const sides = {
		x0: box.x,
		y0: box.y,
		x1: box.x + box.width,
		y1: box.y + box.height
	};
	const all = plot.data.map((d, datum) => {
		if (d.y === void 0) {
			missing.add(plot.ast);
			return;
		}
		const along = xAxis.scale(d.x);
		const across = yAxis.scale(finiteValue(d.y));
		return horizontal ? {
			datum,
			x: across,
			y: along
		} : {
			datum,
			x: along,
			y: across
		};
	});
	const points = all.filter((p) => p !== void 0);
	const runs = clipLine(all, sides);
	const pendingLabels = [];
	for (const point of points) {
		if (!inSides(point, sides)) continue;
		const text = plot.pointLabels?.[point.datum];
		if (!text) continue;
		pendingLabels.push({
			point,
			measured: labels.texts.label(text, labels.font)
		});
	}
	return {
		plot: {
			kind: "line",
			index: plot.index,
			ast: plot.ast,
			points,
			runs,
			path: runs.map(linePath).join(""),
			strokeWidth: labels.lineWidth,
			pointLabels: []
		},
		obstacles: lineObstacles(runs, labels.lineWidth),
		pendingLabels
	};
}
/** Builds bar and line plots, then attaches bar data labels and line point labels (D748, D857). */
function buildPlots(plots, ctx) {
	const { plot, axes, options, horizontal, fromZero, yInverted, family, texts, missing } = ctx;
	const pointLabels = {
		font: {
			family,
			size: pointLabelFontSize,
			weight: 400
		},
		texts,
		lineWidth: ctx.lineWidth
	};
	const lines = [];
	const pendingPoints = /* @__PURE__ */ new Map();
	const initialPointBoxes = [];
	const rawPlots = plots.map((p, index) => {
		if (p.kind === "bar") return barPlot(p, plot, axes, horizontal, fromZero, missing);
		const built = linePlot(p, plot, axes, horizontal, pointLabels, missing);
		lines.push(...built.obstacles);
		if (built.pendingLabels.length > 0) {
			pendingPoints.set(index, built.pendingLabels);
			for (const pl of built.pendingLabels) initialPointBoxes.push(defaultPointLabel(pl.point, pl.measured, horizontal).box);
		}
		return built.plot;
	});
	const withBars = options.showDataLabel ? withDataLabels(rawPlots, {
		options,
		horizontal,
		fromZero,
		yInverted,
		plot,
		lines,
		initialPointBoxes,
		family,
		texts
	}) : rawPlots;
	return pendingPoints.size > 0 ? withPointLabels(withBars, {
		pendingPoints,
		initialPointBoxes,
		lines,
		plot,
		options,
		horizontal
	}) : withBars;
}
/** Attaches line point labels: v12 defaults alone, or collision-resolved when bar data labels exist. */
function withPointLabels(plots, ctx) {
	const { pendingPoints, initialPointBoxes, lines, plot, options, horizontal } = ctx;
	const barLabelBoxes = plots.flatMap((p) => p.kind === "bar" ? p.dataLabels.map((t) => t.box) : []);
	if (barLabelBoxes.length === 0) return plots.map((p, i) => {
		const pending = pendingPoints.get(i);
		if (p.kind !== "line" || !pending) return p;
		return {
			...p,
			pointLabels: pending.map((pl) => defaultPointLabel(pl.point, pl.measured, horizontal))
		};
	});
	const index = new CollisionIndex(plot, horizontal, lines, barLabelBoxes.length + initialPointBoxes.length);
	for (const box of barLabelBoxes) index.addBox(box);
	const canvas = {
		x: 0,
		y: 0,
		width: options.width,
		height: options.height
	};
	return plots.map((p, i) => {
		const pending = pendingPoints.get(i);
		if (p.kind !== "line" || !pending) return p;
		return {
			...p,
			pointLabels: resolvePointLabels({
				pending,
				horizontal,
				plot,
				canvas,
				index
			})
		};
	});
}
function withDataLabels(plots, ctx) {
	const { options, horizontal, fromZero, yInverted, plot, lines, initialPointBoxes, family, texts } = ctx;
	const fitted = plots.map((p) => p.kind === "bar" ? fittedLabels(p, horizontal) : []);
	const allFitted = fitted.flat();
	if (allFitted.length === 0) return [...plots];
	const nonStubs = allFitted.filter((item) => item.size >= dataLabelMinSize || item.crossSize < dataLabelMinSize);
	const raw = (nonStubs.length > 0 ? nonStubs : allFitted).reduce((min, item) => Math.min(min, item.size), 1e400);
	const cap = Math.max(1, Math.floor(options.yAxis.labelFontSize));
	const size = Math.min(raw, cap);
	const font = {
		family,
		size,
		weight: 400
	};
	const preferOutside = options.showDataLabelOutsideBar;
	const index = new CollisionIndex(plot, horizontal, lines, allFitted.length + initialPointBoxes.length);
	for (const box of initialPointBoxes) index.addBox(box);
	return plots.map((p, i) => {
		const items = fitted[i];
		if (p.kind !== "bar" || items.length === 0) return p;
		const later = plots.slice(i + 1).flatMap((q) => q.kind === "bar" ? q.bars : []);
		let laterBars;
		if (later.length > 0) {
			laterBars = new ObstacleGrid(plot, horizontal, later.length);
			for (const b of later) laterBars.add(b, b);
		}
		const dataLabels = items.map(({ bar, text, size: itemSize }) => {
			const placed = placeBarDataLabel({
				measured: texts.plain(text, font),
				bar,
				horizontal,
				tipReversed: fromZero && (yInverted ? bar.value > 0 : bar.value < 0),
				preferOutside,
				forceOutside: !preferOutside && itemSize < size,
				plot,
				index,
				laterBars
			});
			index.addBox(placed.box);
			return placed;
		});
		return preferOutside ? {
			...p,
			dataLabels,
			dataLabelsOutside: true
		} : {
			...p,
			dataLabels
		};
	});
}
/** The bars of one plot that have room for their data label, each with its fitted size. */
function fittedLabels(layout, horizontal) {
	const char = dataLabelCharWidth;
	const margin = dataLabelMargin;
	return layout.bars.filter((b) => b.width > 0 && b.height > 0).map((bar) => {
		const text = String(bar.value);
		const n = text.length;
		const crossStart = horizontal ? bar.height * dataLabelStart : bar.width / (n * char);
		const fitted = horizontal ? fit(crossStart, (f) => f * n * char <= bar.width - margin) : fit(crossStart, (f) => {
			const w = f * n * char;
			const center = bar.x + bar.width / 2;
			return center - w / 2 >= bar.x && center + w / 2 <= bar.x + bar.width && bar.y + margin + f <= bar.y + bar.height;
		});
		return {
			bar,
			text,
			size: Math.floor(fitted),
			crossSize: Math.floor(crossStart)
		};
	}).filter((item) => item.size > 0);
}
/**
* v12's `while (!fits(f) && f > 0) f -= 1` from `start`, with the steps that cannot fit skipped:
* `fits` holds for every size at or under some bound, so start a step above where it can.
*/
function fit(start, fits) {
	let f = start;
	let skip = Math.floor(f / 2);
	while (skip >= dataLabelStep) {
		if (!fits(f - skip)) f -= skip;
		skip = Math.floor(skip / 2);
	}
	while (!fits(f) && f > 0 && f - dataLabelStep !== f) f -= dataLabelStep;
	return f;
}
/** The canvas grown to cover everything drawn, strokes included (D224). */
function boundsOf(l) {
	const box = new RectUnion();
	box.add({
		x: 0,
		y: 0,
		width: l.width,
		height: l.height
	});
	visitDrawn(l, {
		box: (r) => box.add(r),
		dot: (p, w) => box.add({
			x: p.x - w / 2,
			y: p.y - w / 2,
			width: w,
			height: w
		})
	});
	return box.rect();
}
const T = {
	/** `xychart` or `xychart-beta` (keywords: a trailing `\b`). */
	XyChart: 16,
	/** `vertical` or `horizontal`, with no `\b`: `verticalx` is this and `x`. */
	ChartOrientation: 17,
	/** `title` (a keyword: `title\b`). Its text is lexed as ordinary tokens. */
	Title: 18,
	/** `x-axis` (a keyword), which enters the `axis_data` state. */
	XAxis: 19,
	/** `y-axis` (a keyword), which enters the `axis_data` state. */
	YAxis: 20,
	/** `line` (a keyword), which enters the `data` state. */
	Line: 21,
	/** `bar` (a keyword), which enters the `data` state. */
	Bar: 22,
	/** `accTitle:` with the blanks around the colon. */
	AccTitle: 23,
	/** The rest of the line after `accTitle:` (`;` and `#` included). */
	AccTitleValue: 24,
	/** `accDescr:` with the blanks around the colon. */
	AccDescr: 25,
	AccDescrValue: 26,
	/** `accDescr {` with its blanks (jison returns no token for it). */
	AccDescrMultiline: 27,
	AccDescrMultilineValue: 28,
	/** The `}` closing `accDescr {` (jison returns no token for it). */
	AccDescrMultilineEnd: 29,
	/** `[` (in `axis_data` and `data` it also enters the bracket's state). */
	SquareBracesStart: 30,
	/** `]` (in `axis_band_data` and `data_inner` it also leaves the state). */
	SquareBracesEnd: 31,
	/** `-->` (in `axis_data` only). */
	ArrowDelimiter: 32,
	/** `[+-]?(\d+(\.\d+)?|\.\d+)` (in `axis_data` and `data_inner` only). */
	NumberWithDecimal: 33,
	/**
	* The literal text of v12's broken `md_string` rules (jison returns no token for it): their
	* opening quote is never closed, so the three rules became one rule matching their own source
	* text, and a markdown string never opens.
	*/
	DeadMdRule: 34,
	/** The opening `"` of a string (jison returns no token for it). */
	StringStart: 35,
	/** The text of a string, `[^"]*`: line breaks included, possibly empty. */
	Str: 36,
	/** The closing `"` of a string (jison returns no token for it). */
	StringEnd: 37,
	Alpha: 38,
	Colon: 39,
	Plus: 40,
	Comma: 41,
	Equals: 42,
	Mult: 43,
	/** `#` (jison's `BRKT`). */
	Brkt: 44,
	Underscore: 45,
	Dot: 46,
	Amp: 47,
	Minus: 48,
	Num: 49,
	/** A run of `\s` no earlier rule took, line breaks included (jison skips it). */
	Blanks: 50,
	Semi: 51,
	/** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text. */
	Eof: 52
};
T.XyChart, T.ChartOrientation, T.Title, T.XAxis, T.YAxis, T.Line, T.Bar, T.AccTitle, T.AccTitleValue, T.AccDescr, T.AccDescrValue, T.AccDescrMultilineValue, T.SquareBracesStart, T.SquareBracesEnd, T.ArrowDelimiter, T.NumberWithDecimal, T.Str, T.Alpha, T.Colon, T.Plus, T.Comma, T.Equals, T.Mult, T.Brkt, T.Underscore, T.Dot, T.Amp, T.Minus, T.Num, T.Semi, T.Eof, Kind.Newline, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/parser/lexer.js
/**
* XY chart lexer: v12's `xychart.jison` lexer rules ({@link RULES}, one per rule of the lexer
* jison generated, in its order), run by the shared table lexer on exactly the text v12's lexer
* saw ({@link v12Text}), with every token mapped back to its source range (DESIGN §4.3). The source is never rewritten.
* Comments and directives v12 removed before lexing, and the `%%` comments jison's own rules
* skip, are trivia tokens with their own ranges, in source order.
*
* The rules are those of the lexer in mermaid 12.2.0's dist, which differ from what
* `xychart.jison` seems to say: `vertical|horizontal` gets no trailing `\b` (the keywords do);
* the three `md_string` rules are one rule matching their own source text (their opening quote
* is never closed), so a markdown string never opens and a bare backtick is a lexical error; the
* `accTitle`/`accDescr` values are `[^\n]*` (the `;|#` of the lookahead was lost); and the
* `title` and `md_string` states are never entered.
*
* jison semantics kept: the first rule of the current state that matches wins (no longest
* match); `axis_data`, `axis_band_data`, `data` and `data_inner` are inclusive (`%s`: the rules
* with no state apply too), the other states exclusive; the lexer is case-insensitive (ASCII
* letters only); a rule without a token still writes a v13 token for its match (the quotes,
* `accDescr {`, blanks; the gate leaves them out); at the end of the text the rules are tried
* once more (`<<EOF>>`, empty values), then lexing stops. Where jison would throw, v13 writes one `Error`
* token (zero-width before a line break, else one code point), resets to the initial state and
* carries on (for recovery).
*
* Every rule scans only the text it matches, plus a bounded look past it, so lexing is linear
* in the text (R-PARSE-7, pitfall 5).
*/
/** Start conditions of xychart.jison. */
const S = {
	INITIAL: 0,
	/** Exclusive and never entered: `title`'s text is lexed by the initial rules. */
	title: 1,
	acc_title: 2,
	acc_descr: 3,
	acc_descr_multiline: 4,
	/** Exclusive and never entered (the broken `md_string` rules). */
	md_string: 5,
	string: 6,
	axis_data: 7,
	axis_band_data: 8,
	data: 9,
	data_inner: 10
};
/** Start condition names by number, for the probe's lexer mode (jison's names). */
const S_NAMES = Object.keys(S);
/**
* Word kinds: a cursor right after one extends it (`tit¦`, `bar¦`), so the probe's mode there
* is that of the step that lexed it, not of the next step (a keyword's data state).
*/
const MODE_WORD_KINDS = [
	T.XyChart,
	T.ChartOrientation,
	T.Title,
	T.XAxis,
	T.YAxis,
	T.Line,
	T.Bar,
	T.Alpha,
	T.Num,
	T.NumberWithDecimal
];
const isNewline = (c) => c === 10 || c === 13;
/** `\r?\n`. */
const lineBreak = starting(isNewline, (x, p) => {
	const q = code(x, p) === 13 ? p + 1 : p;
	return code(x, q) === 10 ? q + 1 : -1;
});
/** `(?:vertical|horizontal)`, with no `\b`. */
function orientation(x, p) {
	const e = literal(x, "vertical", p);
	return e >= 0 ? e : literal(x, "horizontal", p);
}
/** `-->`. */
function arrow(x, p) {
	return code(x, p) === 45 && code(x, p + 1) === 45 && code(x, p + 2) === 62 ? p + 3 : -1;
}
/** End of the run of digits from `p` (`p` when there is none). */
function digits(x, p) {
	let j = p;
	while (j < x.n && isDigit(code(x, j))) j++;
	return j;
}
/** `[+-]?(?:\d+(?:\.\d+)?|\.\d+)`. */
function number(x, p) {
	const sign = code(x, p);
	const s = sign === 43 || sign === 45 ? p + 1 : p;
	const int = digits(x, s);
	if (int > s) {
		if (code(x, int) !== 46) return int;
		const frac = digits(x, int + 1);
		return frac > int + 1 ? frac : int;
	}
	if (code(x, s) !== 46) return -1;
	const frac = digits(x, s + 1);
	return frac > s + 1 ? frac : -1;
}
/**
* The source text of `xychart.jison`'s three `md_string` rules from the opening backtick (its
* lines 51–53), which jison read as one rule matching that text literally (lower case here).
*/
const DEAD_MD_RULE = ("`)" + " ".repeat(36) + "{ this.pushState(md_string); }\n<md_string>(?:(?!`\").)+" + " ".repeat(18) + "{ return MD_STR; }\n<md_string>(?:`").toLowerCase();
const isOrientationStart = (c) => fold(c) === 118 || fold(c) === 104;
const isNumberStart = (c) => c === 43 || c === 45 || c === 46 || isDigit(c);
/** The rules of the generated xychart lexer; index = its rule number (from 0). */
const RULES = [
	rule(comment, Kind.Comment),
	rule(commentAfter, Kind.Comment),
	rule(lineBreak, Kind.Newline, A.pop),
	rule(lineBreak, Kind.Newline, A.pop),
	rule(run(isNewline), Kind.Newline),
	rule(anyComment, Kind.Comment),
	rule(keyword("title"), T.Title),
	rule(wordThen("acctitle", 58), T.AccTitle, A.begin, S.acc_title),
	rule(lineEnd, T.AccTitleValue, A.pop),
	rule(wordThen("accdescr", 58), T.AccDescr, A.begin, S.acc_descr),
	rule(lineEnd, T.AccDescrValue, A.pop),
	rule(wordThen("accdescr", 123), T.AccDescrMultiline, A.begin, S.acc_descr_multiline),
	rule(char(125), T.AccDescrMultilineEnd, A.pop),
	rule((x, p) => until(x, "}", p), T.AccDescrMultilineValue),
	rule(keyword("xychart-beta"), T.XyChart),
	rule(keyword("xychart"), T.XyChart),
	rule(starting(isOrientationStart, orientation), T.ChartOrientation),
	rule(keyword("x-axis"), T.XAxis, A.begin, S.axis_data),
	rule(keyword("y-axis"), T.YAxis, A.begin, S.axis_data),
	rule(char(91), T.SquareBracesStart, A.begin, S.axis_band_data),
	rule(starting((c) => c === 45, arrow), T.ArrowDelimiter),
	rule(keyword("line"), T.Line, A.begin, S.data),
	rule(keyword("bar"), T.Bar, A.begin, S.data),
	rule(char(91), T.SquareBracesStart, A.begin, S.data_inner),
	rule(starting(isNumberStart, number), T.NumberWithDecimal),
	rule(char(93), T.SquareBracesEnd, A.pop),
	rule(exact(DEAD_MD_RULE), T.DeadMdRule, A.pop),
	rule(char(34), T.StringStart, A.begin, S.string),
	rule(char(34), T.StringEnd, A.pop),
	rule((x, p) => until(x, "\"", p), T.Str),
	rule(char(91), T.SquareBracesStart),
	rule(char(93), T.SquareBracesEnd),
	rule(run(isLetter), T.Alpha),
	rule(char(58), T.Colon),
	rule(char(43), T.Plus),
	rule(char(44), T.Comma),
	rule(char(61), T.Equals),
	rule(char(42), T.Mult),
	rule(char(35), T.Brkt),
	rule(char(95), T.Underscore),
	rule(char(46), T.Dot),
	rule(char(38), T.Amp),
	rule(char(45), T.Minus),
	rule(run(isDigit), T.Num),
	rule(run(isSpace), T.Blanks),
	rule(char(59), T.Semi),
	rule(starting(() => false, (x, p) => p === x.n ? p : -1), T.Eof)
];
/**
* The rules with no state, which the inclusive states share, in runs split where a state's own
* rules go between them by rule number (as in the generated lexer's `conditions`): the comment
* rules 0 and 1 (before the line-break rules 2 and 3 of `axis_data` and `data`), the keyword
* rules up to `y-axis` (before 19 and 20 of `axis_data`), `line` and `bar` (before 23–25), and
* the rest.
*/
const COMMENTS = [0, 1];
const KEYWORDS = [
	4,
	5,
	6,
	7,
	9,
	11,
	14,
	15,
	16,
	17,
	18
];
const PLOTS = [21, 22];
const REST = [
	26,
	27,
	30,
	31,
	32,
	33,
	34,
	35,
	36,
	37,
	38,
	39,
	40,
	41,
	42,
	43,
	44,
	45,
	46
];
/** Rule numbers of each start condition, in order (the generated lexer's `conditions`). */
const CONDITIONS = [
	[
		...COMMENTS,
		...KEYWORDS,
		...PLOTS,
		...REST
	],
	[],
	[8],
	[10],
	[12, 13],
	[],
	[28, 29],
	[
		...COMMENTS,
		2,
		...KEYWORDS,
		19,
		20,
		...PLOTS,
		24,
		...REST
	],
	[
		...COMMENTS,
		...KEYWORDS,
		...PLOTS,
		25,
		...REST
	],
	[
		...COMMENTS,
		3,
		...KEYWORDS,
		...PLOTS,
		23,
		...REST
	],
	[
		...COMMENTS,
		...KEYWORDS,
		...PLOTS,
		24,
		25,
		...REST
	]
];
const GRAMMAR = /* @__PURE__ */ tableGrammar(RULES, CONDITIONS, S_NAMES, MODE_WORD_KINDS);
/**
* Lex an XY chart source as v12 saw it (`v12`), writing v12's removed spans as trivia. `onRule`
* is told the rule number of every rule that matches (dev use: the rule-coverage gate). With a
* `probe`, the start condition at the probe's offset is recorded as its mode (R-LANG-7).
*/
function lex(src, v12, onRule, probe) {
	return lexTable(src, v12, GRAMMAR, onRule, probe);
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/parser/v12-text.js
/**
* The text v12's XY chart lexer saw: the shared v12 text (`v12Text` of
* `@mermaid-js/shared/parser/v12-text`: comments cut, tag quotes converted, dropped `;` cut, CR
* and CRLF read as LF, leading blanks trimmed, entities as v12's placeholders, the `\n` v12
* appended), with the directives cut as v12's regex reads them ({@link v12Directives}) rather
* than as core's preprocess locates them. Outside quotes no jison rule takes a placeholder's
* first character, so it is a lexical error there. Every step is a linear scan (R-PARSE-7).
*/
const LINE_SEPARATOR = 8232;
const PARAGRAPH_SEPARATOR = 8233;
/** v12's text for the body `src[from…]` (the text after the front matter). */
function v12Text(src, from) {
	return v12Text$1(src, from, v12Directives(src, from));
}
/**
* The spans v12's directive regex removed from the body `src[from…]`, in order:
* `%{2}{\s*(?:(\w+)\s*:|(\w+))\s*(?:(\w+)|((?:(?!}%{2}).|\r?\n)*))?\s*(?:}%{2})?`, global.
* Core's preprocess locates the same spans for well-formed directives, but not where v12's
* regex reads text core does not: a word argument followed by more text before a later `}%%`
* (v12 stops after the word and the blanks after that, line breaks too; core reads on to the
* `}%%`). A `%%{` that no `}%%` follows is cut the same way by both (D884): after a word
* argument, or else to the end of the text. A non-word argument runs over line breaks up to `}%%`, a U+2028 or U+2029,
* or the end. Linear: the scan resumes after each span.
*/
function v12Directives(src, from) {
	const out = [];
	for (let at = src.indexOf("%%{", from); at !== -1;) {
		const nameStart = scanWhile(src, at + 3, isSpace);
		const nameEnd = scanWhile(src, nameStart, isWord);
		if (nameEnd === nameStart) {
			at = src.indexOf("%%{", at + 1);
			continue;
		}
		const colon = scanWhile(src, nameEnd, isSpace);
		let i = scanWhile(src, src.charCodeAt(colon) === 58 ? colon + 1 : nameEnd, isSpace);
		const word = scanWhile(src, i, isWord);
		if (word > i) i = word;
		else for (let c = src.charCodeAt(i); i < src.length; c = src.charCodeAt(++i)) {
			if (c === LINE_SEPARATOR || c === PARAGRAPH_SEPARATOR) break;
			if (c === 125 && src.startsWith("%%", i + 1)) break;
		}
		i = scanWhile(src, i, isSpace);
		if (src.charCodeAt(i) === 125 && src.startsWith("%%", i + 1)) i += 3;
		out.push({
			start: at,
			end: i
		});
		at = src.indexOf("%%{", i);
	}
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/parser/build.js
/** The AST id of the plot at `index` (from 0) in statement order: `plot:<index + 1>`. */
const plotId = (index) => `plot:${index + 1}`;
/** Whether two x axes place the same x values alike (titles aside). */
function sameData(a, b) {
	if (a.kind === "linear") return b.kind === "linear" && a.min === b.min && a.max === b.max;
	if (b.kind === "linear" || a.categories.length !== b.categories.length) return false;
	return a.categories.every((c, i) => c === b.categories[i]);
}
var XyChartBuilder = class {
	x = {
		kind: "band",
		title: "",
		categories: []
	};
	y = {
		kind: "linear",
		title: "",
		min: 1e400,
		max: -1e400
	};
	/** v12's `hasSetXAxis`: categories or a range were given, or inferred from the first plot. */
	hasX = false;
	/** v12's `hasSetYAxis`: a range was given. */
	hasY = false;
	/** The x axis data each plot was read against, by plot index. */
	seen = [];
	plots = [];
	setXAxisTitle(text) {
		this.x = {
			...this.x,
			title: text.trim()
		};
	}
	setXAxisRange(min, max) {
		this.x = {
			kind: "linear",
			title: this.x.title,
			min,
			max
		};
		this.hasX = true;
	}
	setXAxisBand(categories) {
		this.x = {
			kind: "band",
			title: this.x.title,
			categories: categories.map((c) => c.trim())
		};
		this.hasX = true;
	}
	setYAxisTitle(text) {
		this.y.title = text.trim();
	}
	setYAxisRange(min, max) {
		this.y = {
			kind: "linear",
			title: this.y.title,
			min,
			max
		};
		this.hasY = true;
	}
	/** A `bar` or `line` statement. Bar point labels are read and dropped, as in v12. */
	addPlot(kind, name, points) {
		const values = points.map((p) => p.value);
		const index = this.plots.length;
		const plot = {
			ast: plotId(index),
			kind,
			name: name.trim(),
			index,
			values,
			data: this.transform(values)
		};
		if (kind === "line") {
			const labels = points.map((p) => p.label ? p.label.trim() : "");
			if (labels.some((l) => l !== "")) plot.pointLabels = labels;
		}
		this.seen.push(this.x);
		this.plots.push(plot);
		return plot;
	}
	/**
	* The indexes of the plots read against x axis data the final x axis does not have (D386): an
	* `x-axis` with other categories or another range came after them, so their x values are not
	* the final axis's. A title alone changes nothing; equal data repeated is no change.
	*/
	plotsOffAxis() {
		const out = [];
		const verdict = /* @__PURE__ */ new Map();
		this.seen.forEach((axis, i) => {
			let differs = verdict.get(axis);
			if (differs === void 0) verdict.set(axis, differs = !sameData(axis, this.x));
			if (differs) out.push(i);
		});
		return out;
	}
	xAxis(ast) {
		return ast === void 0 ? { ...this.x } : {
			...this.x,
			ast
		};
	}
	yAxis(ast) {
		const empty = this.y.min > this.y.max && !this.hasY;
		const axis = {
			...this.y,
			...empty ? {
				min: 0,
				max: 0
			} : {},
			explicit: this.hasY
		};
		if (ast !== void 0) axis.ast = ast;
		return axis;
	}
	/** v12's `transformDataWithoutCategory`. */
	transform(values) {
		if (values.length === 0) return [];
		if (!this.hasX) {
			const prev = this.x.kind === "linear" ? this.x : {
				min: 1e400,
				max: -1e400
			};
			this.setXAxisRange(Math.min(prev.min, 1), Math.max(prev.max, values.length));
		}
		const x = this.x;
		const data = x.kind === "band" && values.length > x.categories.length ? values.slice(0, x.categories.length) : values;
		if (!this.hasY) this.widenY(data);
		if (x.kind === "band") return x.categories.map((c, i) => {
			const y = data[i];
			return y === void 0 ? { x: c } : {
				x: c,
				y
			};
		});
		const { min, max } = x;
		if (data.length === 1) return [{
			x: `${min}`,
			y: data[0]
		}];
		const step = (max - min) / (data.length - 1);
		return data.map((y, i) => ({
			x: `${min + i * step}`,
			y
		}));
	}
	/** v12's `setYAxisRangeFromPlotData` (a loop: `Math.min(...data)` overflows on long plots). */
	widenY(data) {
		let min = this.y.min;
		let max = this.y.max;
		for (const v of data) {
			min = Math.min(min, v);
			max = Math.max(max, v);
		}
		this.y.min = min;
		this.y.max = max;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/parser/parser.js
/**
* XY chart parser: recursive descent over the {@link lex} tokens, producing an
* {@link XyChartModel}, the typed AST, symbols, statement spans and diagnostics (DESIGN §4.3).
*
* The grammar is v12's `xychart.jison` (LALR), ported rule for rule (`grammar/xychart.ebnf` is
* the normative form; the unreachable `MD_STR` is gone), so it accepts and rejects what jison
* does: the header may repeat before the first statement, statements need no separator, and an
* unclosed `accDescr {` is two descriptions (its text, then an empty one). The parser reads the
* tokens jison returned: the quotes, `accDescr {`, its `}`, blanks and the dead markdown rule, for
* which jison returns none, are trivia here, as are comments. Values convert as v12's DB did
* (`build.ts`). Unlike jison it does not stop at the first error: it reports it, skips to the
* end of the statement (a line break, `;` or the end of the text) and carries on (R-PARSE-4).
* With `probe`, a {@link ProbeCursor} records what the parser tests at the probed offset
* (R-LANG-7, D95), and the lexer the start condition there.
*/
/** v12's `No Plot to render…`: a chart with no plot is rejected at parse (v12 failed at render). */
const XYCHART_NO_PLOT = "XYCHART_NO_PLOT";
/** An `accDescr {` with no closing `}`: accepted with an empty description, as v12. */
const XYCHART_UNCLOSED_DESCRIPTION = "XYCHART_UNCLOSED_DESCRIPTION";
/** Plots read before an `x-axis` with other data keep the x values they saw (D386). */
const XYCHART_PLOT_BEFORE_AXIS = "XYCHART_PLOT_BEFORE_AXIS";
/** jison's `alphaNumToken`: unquoted text. */
const ALPHA_NUM = [
	T.Amp,
	T.Num,
	T.Alpha,
	T.Plus,
	T.Equals,
	T.Mult,
	T.Dot,
	T.Brkt,
	T.Minus,
	T.Underscore
];
const TEXT_START = [...ALPHA_NUM, T.Str];
/** jison's `eol`. */
const EOL = [
	Kind.Newline,
	T.Semi,
	T.Eof
];
/** What may start a statement. */
const STATEMENT_START = [
	T.Title,
	T.XAxis,
	T.YAxis,
	T.Line,
	T.Bar,
	T.AccTitle,
	T.AccDescr,
	T.AccDescrMultilineValue
];
/** What may follow a statement: `Kind.EOF` ends the text inside a string or `accDescr {`. */
const AFTER_STATEMENT = [
	...EOL,
	...STATEMENT_START,
	Kind.EOF
];
/** Text jison matched without returning a token: trivia to the parser. */
const GLUE = [
	T.StringStart,
	T.StringEnd,
	T.AccDescrMultiline,
	T.AccDescrMultilineEnd,
	T.DeadMdRule,
	T.Blanks
];
const SKIPPED = kindSet(Kind.Comment, Kind.Directive, ...GLUE);
/** Glue whose text counts towards the next token's range (an opening quote, `accDescr {`). */
const OPENS = kindSet(T.StringStart, T.AccDescrMultiline);
/** Glue whose text counts towards the previous token's range (a closing quote, the `}`). */
const CLOSES = kindSet(T.StringEnd, T.AccDescrMultilineEnd);
const TABLE_CONFIG = {
	skipped: SKIPPED,
	comments: kindSet(Kind.Comment, Kind.Directive),
	probeFollows: kindSet(T.Blanks, T.Colon, T.Comma, T.Semi, T.ArrowDelimiter, T.SquareBracesStart, T.SquareBracesEnd, T.StringEnd, T.AccDescrMultilineEnd),
	resume: kindSet(Kind.EOF, ...EOL, T.Str),
	end: kindSet(Kind.EOF),
	eofKind: T.Eof,
	strKinds: [T.Str],
	quoteBacktick: true,
	lex: (src, pre, probe) => lex(src, v12Text(src, pre.bodyStart), void 0, probe),
	ranges: (lexed) => outerRanges(lexed, OPENS, CLOSES, SKIPPED),
	value: tokenValue
};
const LINE_END = "a line break or `;`";
const STATEMENT = ["a statement such as `title`, `x-axis`, `y-axis`, `bar`, `line`, `accTitle:` or `accDescr`"];
const ORIENTATION = "`vertical` or `horizontal`";
const TITLE = ["a title such as `Sales` or `\"Sales 2024\"`"];
const AXIS_TITLE = "an axis title such as `Month` or `\"Month of year\"`";
const CATEGORIES = "categories such as `[jan, feb, mar]`";
const RANGE = "a range such as `0 --> 100`";
const CATEGORY = ["a category such as `jan` or `\"Q1 2024\"`"];
const NUMBER = ["a number such as `12`, `-3.5` or `.25`"];
const ARROW = ["`-->` and the end of the range"];
const PLOT_NAME = "a plot name such as `Sales` or `\"Sales 2024\"`";
const VALUES = "`[` and the values, such as `[1, 2, 3]`";
const POINT_LABEL = "a point label such as `\"peak\"`";
const NEXT_VALUE = "`,` and a value";
const CLOSE = "`]`";
const AXIS_HINT = "write an axis as `x-axis <title> [a, b, c]` or `x-axis <title> <min> --> <max>`, e.g. `x-axis Month [jan, feb]`";
const Y_AXIS_HINT = "write the y axis as `y-axis <title> <min> --> <max>`, e.g. `y-axis Revenue 0 --> 100`; it takes no categories";
const PLOT_HINT = "write a plot as `bar <name> [1, 2, 3]` or `line <name> [1, 2, 3]`";
const NUMBER_HINT = "a value is a plain number such as `12`, `-3.5` or `.25` (no exponent), with an optional quoted label after it";
const DIGITS_HINT = "after `x-axis` and `y-axis`, digits start a range: quote a title with digits, e.g. `\"Year 2024\"`";
/** v12's message for a chart without plots (R-PARSE-4: reported at parse). */
const NO_PLOT = "No Plot to render, please provide a plot with some data";
/** Parse an XY chart. Never throws: problems are error diagnostics. */
function parseXyChart(src, options = {}) {
	return new XyChartParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails records
* a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var XyChartParser = class extends TableParser {
	options;
	/** Whether an unclosed `accDescr {` was reported (once). */
	unclosedDescription = false;
	constructor(src, options) {
		super(src, options, TABLE_CONFIG);
		this.options = options;
	}
	/** The data points so far, every plot's together, for the integrator's cap. */
	points = 0;
	parse() {
		this.header();
		this.document();
		const model = buildModel(this.children, this.st, this.pre.frontMatter?.title);
		const errors = [...this.pre.diagnostics, ...this.st.diagnostics.list];
		if (model.plots.length === 0 && !errors.some((d) => d.severity === "error")) {
			const header = this.children.find((n) => n.type === "Header");
			const range = header ? {
				start: header.range.end,
				end: header.range.end
			} : {
				start: this.pre.bodyStart,
				end: this.src.length
			};
			this.st.diagnostics.error(XYCHART_NO_PLOT, NO_PLOT, range);
		}
		this.st.diagnostics.list.sort((p, q) => p.range.start - q.range.start);
		return finishDocument(this.st, model, {
			start: this.pre.bodyStart,
			end: this.src.length,
			children: this.children
		}, this.lexed.tokens, this.options, this.probe);
	}
	explain() {
		const k = this.c.kind;
		if (this.gluedComment()) return "a `%%` comment right after a character takes that character with it: put a blank before `%%`";
		if (k === T.Colon) return "`:` can only be in a quoted text, e.g. `\"Q1: sales\"`";
		if (k === T.XyChart) return "`xychart` starts the chart, before its statements";
		if (k === T.ChartOrientation) return "`vertical` or `horizontal` goes right after `xychart`";
	}
	explainCharacter(ch) {
		return explainCharacter(ch);
	}
	/** Whether a `%%` comment glued to the character before it (which it took) ends right here. */
	gluedComment() {
		const { kind, start } = this.lexed.tokens;
		let j = this.c.pos - 1;
		while (j >= 0 && SKIPPED[kind[j] ?? 0] === 1 && kind[j] !== Kind.Comment) j--;
		if (j < 0 || kind[j] !== Kind.Comment) return false;
		const at = start[j] ?? 0;
		return this.src.charCodeAt(at) !== 37 && this.src.startsWith("%%", at + 1);
	}
	/** `{ eol | Header }`: line breaks and headers before the first statement. */
	header() {
		const { c } = this;
		for (;;) {
			c.tested([T.XyChart, ...STATEMENT_START]);
			if (this.in(EOL)) c.next();
			else if (this.in([T.XyChart])) {
				const first = c.pos;
				this.take();
				const node = {
					id: "",
					type: "Header",
					range: this.span(first)
				};
				if (this.in([T.ChartOrientation])) {
					node.orientation = this.take();
					node.range = this.span(first);
				} else if (!this.in(AFTER_STATEMENT) && !this.in([T.XyChart])) this.statement(() => this.fail([ORIENTATION, ...STATEMENT]));
				this.add(node, "header");
			} else return;
		}
	}
	/** `{ statement { eol } }`. */
	document() {
		const { c } = this;
		for (;;) {
			c.tested(STATEMENT_START);
			if (c.kind === Kind.EOF) return;
			if (this.in(EOL)) {
				c.next();
				continue;
			}
			this.statement(() => this.stmt());
		}
	}
	/** The end of a statement; `names` are what else the statement could have gone on with. */
	end(names = []) {
		if (!this.in(AFTER_STATEMENT)) this.fail([...names, LINE_END]);
	}
	stmt() {
		const k = this.c.kind;
		if (k === T.Title) return this.title();
		if (k === T.XAxis || k === T.YAxis) return this.axis(k);
		if (k === T.Line || k === T.Bar) return this.plot(k);
		if (k === T.AccTitle || k === T.AccDescr) return this.accessible(k);
		if (k === T.AccDescrMultilineValue) return this.multilineDescription();
		this.fail(STATEMENT);
	}
	/** `title <text>`. */
	title() {
		const first = this.c.pos;
		this.take();
		const text = this.text(TITLE);
		const node = {
			id: "",
			type: "Title",
			range: this.span(first),
			text: text.text.trim()
		};
		this.end();
		this.add(node, "title");
	}
	/** `accTitle: …` or `accDescr: …`: the rest of the line, trimmed. */
	accessible(k) {
		const first = this.c.pos;
		this.take();
		const text = this.take().trim();
		const node = {
			id: "",
			type: k === T.AccTitle ? "AccTitle" : "AccDescr",
			range: this.span(first),
			text
		};
		this.end();
		this.add(node, k === T.AccTitle ? "accTitle" : "accDescr");
	}
	/**
	* `accDescr { … }`: the text up to `}`, trimmed. Without the `}`, jison reads the text, then an
	* empty description at the end; the chart keeps that empty one, so one warning says so.
	*/
	multilineDescription() {
		const first = this.c.pos;
		const text = this.take().trim();
		const node = {
			id: "",
			type: "AccDescr",
			range: this.span(first),
			text
		};
		if (this.kindAfter(first) !== T.AccDescrMultilineEnd) {
			node.unclosed = true;
			if (!this.unclosedDescription) {
				this.unclosedDescription = true;
				const at = this.outerStart[first] ?? 0;
				this.st.diagnostics.warning(XYCHART_UNCLOSED_DESCRIPTION, "Unclosed description: the `accDescr {` has no closing `}`, so the chart has no description. Add `}` after the description.", {
					start: at,
					end: Math.min(this.src.length, at + 8)
				});
			}
		}
		this.end();
		this.add(node, "accDescr");
	}
	/** `x-axis [<text>] ( [<text>, …] | <min> --> <max> )`, or `y-axis` with a range only. */
	axis(k) {
		const first = this.c.pos;
		const x = k === T.XAxis;
		this.hint = x ? AXIS_HINT : Y_AXIS_HINT;
		this.take();
		const node = {
			id: "",
			type: "Axis",
			range: this.c.range,
			axis: x ? "x" : "y"
		};
		const data = x ? [CATEGORIES, RANGE] : [RANGE];
		if (this.in(TEXT_START)) node.title = this.text([]);
		if (x && this.in([T.SquareBracesStart])) this.band(node);
		else if (this.in([T.NumberWithDecimal])) {
			if (node.title && !node.title.quoted) this.hint = DIGITS_HINT;
			node.data = this.range();
		} else if (!node.title) this.fail([AXIS_TITLE, ...data]);
		node.range = this.span(first);
		this.end(node.categories || node.data ? [] : data);
		this.add(node, "axis");
	}
	/** `[ <text> { , <text> } ]`. */
	band(node) {
		const first = this.c.pos;
		this.take();
		const categories = [this.text(CATEGORY)];
		while (this.in([T.Comma])) {
			this.take();
			categories.push(this.text(CATEGORY));
		}
		this.expect([T.SquareBracesEnd], ["`,` and a category", CLOSE]);
		node.categories = categories;
		node.bandRange = this.span(first);
		for (const c of categories) this.st.symbol(c.text.trim(), "category", c.range, "def");
	}
	/** `<min> --> <max>`. */
	range() {
		const first = this.c.pos;
		const min = this.take();
		this.expect([T.ArrowDelimiter], ARROW);
		this.hint = void 0;
		return {
			min,
			max: this.expect([T.NumberWithDecimal], NUMBER),
			range: this.span(first)
		};
	}
	/** `bar [<text>] [ <point> { , <point> } ]` or `line …`. */
	plot(k) {
		const first = this.c.pos;
		this.hint = PLOT_HINT;
		this.take();
		let name;
		if (this.in(TEXT_START)) name = this.text([]);
		this.expect([T.SquareBracesStart], name ? [VALUES] : [PLOT_NAME, VALUES]);
		this.hint = NUMBER_HINT;
		const points = [this.point()];
		while (this.in([T.Comma])) {
			this.take();
			points.push(this.point());
		}
		const lastLabelled = points[points.length - 1]?.label !== void 0;
		this.expect([T.SquareBracesEnd], lastLabelled ? [NEXT_VALUE, CLOSE] : [
			POINT_LABEL,
			NEXT_VALUE,
			CLOSE
		]);
		const node = {
			id: "",
			type: "Plot",
			range: this.span(first),
			kind: k === T.Line ? "line" : "bar",
			points
		};
		if (name) {
			node.name = name;
			this.st.symbol(name.text.trim(), "plot", name.range, "def");
		}
		this.end();
		this.add(node, "plot");
	}
	/** `<number> [<string>]`. */
	point() {
		const first = this.c.pos;
		const point = {
			value: this.expect([T.NumberWithDecimal], NUMBER),
			range: this.span(first)
		};
		if (this.in([T.Str])) {
			this.closed(T.Str);
			point.label = this.take();
			point.range = this.span(first);
		}
		const cap = this.options.maxNodes;
		checkLimit(this.st.diagnostics, "maxNodes", ++this.points, cap, "data points", point.range);
		return point;
	}
	/**
	* jison's `text`: a run of `alphaNumToken`s, or a string. Blanks between two of the tokens are
	* one space (#683, v12's fix mermaid-js/mermaid#8575; 12.2.0 joined them with none), so
	* `title Sales Report` reads `Sales Report`; a line break after a blank is one of the blanks.
	*/
	text(names) {
		const first = this.c.pos;
		if (!this.in(TEXT_START)) this.fail(names);
		if (this.c.kind === T.Str) {
			this.closed(T.Str);
			return {
				text: this.take(),
				quoted: true,
				range: this.span(first)
			};
		}
		let text = this.take();
		while (this.in(ALPHA_NUM)) {
			const gap = this.blanksBefore(this.c.pos);
			text += (gap ? " " : "") + this.take();
		}
		return {
			text,
			quoted: false,
			range: this.span(first)
		};
	}
	/** Whether blanks lie between the last token consumed and token `i`. */
	blanksBefore(i) {
		const { kind } = this.lexed.tokens;
		for (let j = this.last + 1; j < i; j++) if (kind[j] === T.Blanks) return true;
		return false;
	}
	/** Whether the string at the cursor is unclosed; reported once if so. */
	unclosed() {
		const p = this.c.pos;
		if (this.kindAfter(p) === T.StringEnd) return false;
		if (p === this.reported) return true;
		this.reported = p;
		const quote = this.outerStart[p] ?? this.c.start;
		this.st.diagnostics.error("UNCLOSED_STRING", "Unclosed string: the `\"` has no closing `\"`. Add it after the text.", {
			start: quote,
			end: quote + 1
		});
		return true;
	}
};
/** Why a character outside quotes is an error. */
function explainCharacter(ch) {
	if (ch === "`") return "a backtick can only be in a quoted text; markdown strings are not read";
	return "quote the text to use it, e.g. `\"a (b)\"`";
}
/** The id stem of each statement type (plots are numbered instead). */
function stem(n) {
	if (n.type === "Header") return "header";
	if (n.type === "Title") return "title";
	if (n.type === "Axis") return n.axis === "x" ? "x-axis" : "y-axis";
	if (n.type === "AccTitle") return "accTitle";
	return "accDescr";
}
/** Give every node its id (see `ast.ts`), in source order. */
function assignIds(nodes) {
	const seen = /* @__PURE__ */ new Map();
	let plots = 0;
	for (const n of nodes) {
		if (n.type === "Plot") {
			n.id = plotId(plots++);
			continue;
		}
		const s = stem(n);
		const count = (seen.get(s) ?? 0) + 1;
		seen.set(s, count);
		n.id = count === 1 ? s : `${s}@${count}`;
	}
}
const orientationOf = (written) => written === "horizontal" ? "horizontal" : "vertical";
/**
* Give every node its id and build the model as v12's DB did, statement by statement
* ({@link XyChartBuilder}): the last `title`, `accTitle`, `accDescr` and orientation win.
*/
function buildModel(nodes, st, frontMatterTitle) {
	assignIds(nodes);
	const b = new XyChartBuilder();
	let orientation;
	let title;
	let accTitle = "";
	let accDescr = "";
	let xAst;
	let yAst;
	const plots = [];
	/** The last `x-axis` that set data: the final x axis's. */
	let lastX;
	for (const n of nodes) {
		if (n.type === "Header") {
			if (n.orientation !== void 0) orientation = orientationOf(n.orientation);
		} else if (n.type === "Title") title = n;
		else if (n.type === "AccTitle") accTitle = n.text;
		else if (n.type === "AccDescr") accDescr = n.text.replace(/\n\s+/g, "\n");
		else if (n.type === "Axis") axisStatement(b, n);
		else {
			const points = n.points.map((p) => ({
				value: Number(p.value),
				label: p.label ?? ""
			}));
			b.addPlot(n.kind, n.name?.text ?? "", points);
			plots.push(n);
		}
		if (n.type === "Axis" && n.axis === "x") {
			xAst = n.id;
			if (n.categories || n.data) lastX = n;
		} else if (n.type === "Axis") yAst = n.id;
	}
	const off = b.plotsOffAxis();
	if (lastX && off.length > 0) st.diagnostics.warning(XYCHART_PLOT_BEFORE_AXIS, "Plots before this `x-axis` keep the x positions they had without it (on categories they are drawn at the start of the axis); put the `x-axis` before the plots.", lastX.range, { related: off.map((i) => ({
		message: `Plot ${i + 1} comes before the \`x-axis\`.`,
		range: plots[i]?.range ?? lastX.range
	})) });
	const model = {
		accTitle,
		accDescr,
		xAxis: b.xAxis(xAst),
		yAxis: b.yAxis(yAst),
		plots: b.plots,
		warnings: st.diagnostics.list.filter((d) => d.severity === "warning").sort((p, q) => p.range.start - q.range.start)
	};
	if (orientation) model.orientation = orientation;
	return withTitle(model, title, frontMatterTitle);
}
/**
* `model` with its title: the last in-text `title`, else the front-matter one (D218); and the
* texts written as a quoted markdown string (`markdownStrings`).
*/
function withTitle(model, title, frontMatterTitle) {
	if (title) {
		model.title = title.text;
		model.titleAst = title.id;
	} else if (frontMatterTitle !== void 0) model.title = frontMatterTitle;
	const markdown = markdownStrings(model, title?.text);
	if (markdown.length > 0) model.markdownStrings = markdown;
	return model;
}
/** A text written as a quoted markdown string: backticks at both ends, none within. */
const RE_MARKDOWN_STRING = /^`[^`]*`$/;
/**
* The model's texts written as a quoted markdown string (`XyChartModel.markdownStrings`), each
* once: the in-text `title`, the axis titles, the categories, the plot names and the point
* labels. Only a quoted text can hold a backtick, so the test needs no quote mark.
*/
function markdownStrings(model, title = "") {
	const { xAxis, yAxis } = model;
	const texts = [
		title,
		xAxis.title,
		yAxis.title
	];
	if (xAxis.kind === "band") texts.push(...xAxis.categories);
	for (const p of model.plots) texts.push(p.name, ...p.pointLabels ?? []);
	return [...new Set(texts.filter((t) => RE_MARKDOWN_STRING.test(t)))];
}
/** An axis statement, as v12's grammar called the DB: the data first, then the title. */
function axisStatement(b, n) {
	const title = n.title?.text ?? "";
	if (n.axis === "x") {
		if (n.categories) b.setXAxisBand(n.categories.map((c) => c.text));
		else if (n.data) b.setXAxisRange(Number(n.data.min), Number(n.data.max));
		b.setXAxisTitle(title);
	} else {
		if (n.data) b.setYAxisRange(Number(n.data.min), Number(n.data.max));
		b.setYAxisTitle(title);
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/parser/detect.js
/** v12's XY chart detector, `/^\s*xychart(-beta)?/`: case-sensitive, though the lexer is not. */
function detectXyChart(text) {
	return /^\s*xychart/.test(text);
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/render/paint.js
const X_AXIS = {
	title: "xyChartXAxisTitleColor",
	label: "xyChartXAxisLabelColor",
	tick: "xyChartXAxisTickColor",
	line: "xyChartXAxisLineColor"
};
const Y_AXIS = {
	title: "xyChartYAxisTitleColor",
	label: "xyChartYAxisLabelColor",
	tick: "xyChartYAxisTickColor",
	line: "xyChartYAxisLineColor"
};
/**
* `currentColor`, as core's DSL: past the end of an empty palette, and for a paint nothing drawn
* uses, so that its alias is not declared.
*/
const CURRENT_COLOR = "currentColor";
/** The axis's colours, each read only when the axis draws that part. */
function axisPaints(theme, a, names) {
	const drawn = {
		title: a.title !== void 0,
		label: a.ticks.some((t) => t.label !== void 0),
		tick: a.ticks.some((t) => t.line !== void 0),
		line: a.line !== void 0
	};
	const paint = (part) => drawn[part] ? theme.color(names[part]) : CURRENT_COLOR;
	return {
		title: paint("title"),
		label: paint("label"),
		tick: paint("tick"),
		line: paint("line")
	};
}
/** Whether data label `t` sits on the canvas outside its bar (D749, D857). */
const isDataLabelOutside = (t, plot) => t.outside ?? plot.dataLabelsOutside === true;
/**
* Every paint the chart uses, read before the root is written so that it declares their
* aliases: only the ones something drawn uses.
*/
function paints(theme, layout) {
	const palette = theme.palette("xyChartPlotColorPalette");
	const labelled = (outside) => layout.plots.some((p) => p.kind === "bar" && p.dataLabels.some((t) => isDataLabelOutside(t, p) === outside));
	const barStrokeWidth = layout.plots.some((p) => p.kind === "bar") ? theme.number("xyChartBarStrokeWidth") : 0;
	return {
		...barStrokeWidth > 0 ? { barStroke: {
			stroke: theme.color("xyChartBarStrokeColor"),
			"stroke-width": barStrokeWidth
		} } : {},
		background: theme.color("xyChartBackgroundColor"),
		title: layout.title ? theme.color("xyChartTitleColor") : CURRENT_COLOR,
		dataLabel: labelled(false) ? theme.color("xyChartDataLabelColor") : CURRENT_COLOR,
		dataLabelOutside: labelled(true) ? theme.color("xyChartDataLabelOutsideColor") : CURRENT_COLOR,
		legendText: layout.legend ? theme.color("xyChartLegendTextColor") : CURRENT_COLOR,
		xAxis: axisPaints(theme, layout.xAxis, X_AXIS),
		yAxis: axisPaints(theme, layout.yAxis, Y_AXIS),
		plot: (index) => palette[index % palette.length] ?? CURRENT_COLOR
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out XY chart. */
function renderXyChart(model, layout, ctx, w) {
	const paint = paints(ctx.theme, layout);
	openRoot(model, layout, ctx, w);
	w.open("g", { class: "main" });
	w.leaf("rect", {
		width: layout.width,
		height: layout.height,
		class: "background",
		fill: paint.background
	});
	if (layout.title) {
		w.open("g", {
			class: "chart-title",
			"data-ast": model.titleAst
		});
		drawText(w, layout.title, { fill: paint.title });
		w.close();
	}
	drawPlots(layout, paint, w);
	if (layout.legend) drawLegend(layout.legend, paint, w);
	drawAxis(layout.xAxis, paint.xAxis, w);
	drawAxis(layout.yAxis, paint.yAxis, w);
	w.close();
	w.close();
}
/**
* v12's `dominant-baseline` for each of the layout's baselines (`getDominantBaseLine`, the data
* labels').
*/
const DOMINANT_BASELINE = {
	top: "text-before-edge",
	hanging: "hanging",
	middle: "middle",
	alphabetic: "auto"
};
/**
* A label's text when core drew it as one plain run (no break, style or inline box), so it is
* written as v12's one `<text>`; `''` for an empty label. Undefined otherwise.
*/
function plainText(label) {
	if (label.lines.length === 0) return "";
	if (label.lines.length !== 1) return void 0;
	const line = label.lines[0];
	if (line.length === 0) return "";
	if (line.length !== 1) return void 0;
	const run = line[0];
	return run.kind === "box" || run.bold === true || run.italic === true || run.underline === true || run.strike === true || run.attrs !== void 0 ? void 0 : run.text;
}
/**
* `t` at its anchor, as v12 placed a `TextElem`: `translate(x, y) rotate(r)`, its anchor and its
* baseline. A label of several lines, or with styled runs or inline boxes, goes through core's
* label writer with its box where the layout measured it, in the same rotated frame.
*/
function drawText(w, t, attrs) {
	const transform = transforms(translate(t.x, t.y), rotate(t.rotation));
	const size = t.font.size;
	const label = t.label;
	const text = label ? plainText(label) : t.text;
	if (text !== void 0) {
		w.open("text", {
			x: 0,
			y: 0,
			...attrs,
			"font-size": size,
			"dominant-baseline": DOMINANT_BASELINE[t.baseline],
			"text-anchor": t.anchor,
			transform
		});
		w.text(text);
		w.close();
	} else if (label) {
		const { box } = t;
		const cx = box.x - t.x + box.width / 2;
		const cy = box.y - t.y + box.height / 2;
		w.label(t.anchor === "start" ? {
			...label,
			left: true
		} : label, cx, cy, {
			...attrs,
			"font-size": size,
			transform
		});
	}
}
/** `M x1,y1 L x2,y2`. */
function segmentPath(w, s) {
	return w.path().moveTo(s.x1, s.y1).lineTo(s.x2, s.y2).done();
}
/** v12 `g.plot`: each plot's group in model order (`bar-plot-<n>` can follow `line-plot-<m>`). */
function drawPlots(layout, paint, w) {
	if (layout.plots.length === 0) return;
	w.open("g", { class: "plot" });
	for (const plot of layout.plots) if (plot.kind === "bar") drawBars(plot, paint, w);
	else drawLine(plot, paint, w);
	w.close();
}
/**
* v12 `BarPlot` and the renderer's data labels: each bar filled and stroked in the plot's
* colour, stroke width 0, or outlined where the theme gives bars an outline (`Paints.barStroke`); then the plot's own values (D382) in `xyChartDataLabelColor`, or in
* `xyChartDataLabelOutsideColor` when they sit outside the bars (D749).
*/
function drawBars(plot, paint, w) {
	const fill = paint.plot(plot.index);
	const id = plot.ast;
	w.open("g", {
		class: `bar-plot-${plot.index}`,
		"data-ast": id
	});
	for (const b of plot.bars) w.leaf("rect", {
		x: b.x,
		y: b.y,
		width: b.width,
		height: b.height,
		fill,
		stroke: fill,
		"stroke-width": 0,
		...paint.barStroke,
		"data-id": id
	});
	for (const t of plot.dataLabels) drawText(w, t, {
		fill: isDataLabelOutside(t, plot) ? paint.dataLabelOutside : paint.dataLabel,
		"data-id": id
	});
	w.close();
}
/** v12 `LinePlot`: the line stroked in the plot's colour, then its point labels in it (D384). */
function drawLine(plot, paint, w) {
	const stroke = paint.plot(plot.index);
	const id = plot.ast;
	w.open("g", {
		class: `line-plot-${plot.index}`,
		"data-ast": id
	});
	if (plot.path !== "") w.leaf("path", {
		d: plot.path,
		fill: "none",
		stroke,
		"stroke-width": plot.strokeWidth,
		"data-id": id
	});
	if (plot.pointLabels.length > 0) {
		w.open("g", { class: "labels" });
		for (const t of plot.pointLabels) drawText(w, t, {
			fill: stroke,
			"data-id": id
		});
		w.close();
	}
	w.close();
}
/** v12 `ChartLegend`: the bar swatches, then the line strokes, then the names. */
function drawLegend(legend, paint, w) {
	w.open("g", { class: "legend" });
	w.open("g", { class: "markers" });
	for (const row of legend.rows) {
		if (!row.swatch) continue;
		const fill = paint.plot(row.index);
		w.leaf("rect", {
			...row.swatch,
			fill,
			stroke: fill,
			"stroke-width": 0,
			...paint.barStroke,
			"data-id": row.ast
		});
	}
	for (const row of legend.rows) {
		if (!row.stroke) continue;
		w.leaf("path", {
			d: segmentPath(w, row.stroke),
			fill: "none",
			stroke: paint.plot(row.index),
			"stroke-width": row.strokeWidth,
			"data-id": row.ast
		});
	}
	w.close();
	w.open("g", { class: "label" });
	for (const row of legend.rows) drawText(w, row.label, {
		fill: paint.legendText,
		"data-id": row.ast
	});
	w.close();
	w.close();
}
/**
* v12 `BaseAxis`: `g.<position>-axis` with the axis line (`axisl-line` on a left axis, as
* v12), the tick labels, the ticks and the title, each group only when it draws something.
*/
function drawAxis(axis, paint, w) {
	const labels = axis.ticks.flatMap((t) => t.label ? [t.label] : []);
	const ticks = axis.ticks.flatMap((t) => t.line ? [t.line] : []);
	if (!axis.line && labels.length === 0 && ticks.length === 0 && !axis.title) return;
	w.open("g", {
		class: `${axis.position}-axis`,
		"data-ast": axis.ast
	});
	if (axis.line) {
		w.open("g", { class: axis.position === "left" ? "axisl-line" : "axis-line" });
		w.leaf("path", {
			d: segmentPath(w, axis.line),
			fill: "none",
			stroke: paint.line,
			"stroke-width": axis.lineWidth
		});
		w.close();
	}
	if (labels.length > 0) {
		w.open("g", { class: "label" });
		for (const t of labels) drawText(w, t, { fill: paint.label });
		w.close();
	}
	if (ticks.length > 0) {
		w.open("g", { class: "ticks" });
		for (const s of ticks) w.leaf("path", {
			d: segmentPath(w, s),
			fill: "none",
			stroke: paint.tick,
			"stroke-width": axis.tickWidth
		});
		w.close();
	}
	if (axis.title) {
		w.open("g", { class: "title" });
		drawText(w, axis.title, { fill: paint.title });
		w.close();
	}
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot(model, layout, ctx, w) {
	const { theme } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "xychart",
		viewBox: layout.bounds,
		maxWidth: layout.useMaxWidth,
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("xyChartBackgroundColor xyb color backgroundColor xyChartTitleColor xyt color titleColor xyChartDataLabelColor xyd color dataLabelColor xyChartDataLabelOutsideColor xdo color dataLabelOutsideColor xyChartLegendTextColor xyl color legendTextColor xyChartXAxisTitleColor xat color xAxisTitleColor xyChartXAxisLabelColor xal color xAxisLabelColor xyChartXAxisTickColor xak color xAxisTickColor xyChartXAxisLineColor xan color xAxisLineColor xyChartYAxisTitleColor yat color yAxisTitleColor xyChartYAxisLabelColor yal color yAxisLabelColor xyChartYAxisTickColor yak color yAxisTickColor xyChartYAxisLineColor yan color yAxisLineColor xyChartPlotColorPalette xyp palette plotColorPalette xyChartBarStrokeColor xbs color - xyChartBarStrokeWidth xbw length - xyChartLineWidth xlw length -");
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/theme/table.js
/**
* The XY chart's theme table (`DiagramPlugin.theme`, D322, D331, spec #426 §Theme): the
* variables of `vocabulary.ts` under the `xyChart` section (D335). One set of rules for every
* family, light and dark, as v12's `xyChart` blocks derive them in every theme: the eleven text
* and axis colours are `canvasTextColor`, the background is `canvasBkg`. Those canvas inputs are
* `primaryTextColor` and `background`, except where a theme pins them because v12 kept its block
* under an override of the two (`default`, D656, which replaces D388); an author's
* `canvasTextColor` or `canvasBkg` still moves them. `xyChartDataLabelColor` is the text colour
* too, where v12's redux and `neo` themes left it unset (D333(b)), except in their dark themes:
* there the light text vanishes on the light bars, so the labels take v12's dark ink `#131300`
* unless the text reads on the first bar colour: the author's own first palette colour when set,
* else the theme's (D749, amending D333(b)). Labels drawn outside
* the bars (`showDataLabelOutsideBar`) sit on the canvas, so they read their own
* `xyChartDataLabelOutsideColor`: an author's `dataLabelColor` when set, as v12 drew it, else the
* canvas text (D749). The plot palette reads
* the shared chart series palette `plotColorArray` (D381, D545), which every theme spec fills
* with v12's `plotColorPalette`.
*/
/**
* Labels inside a bar: the canvas text where it reads on the first bar colour, else v12's ink.
* The first bar colour is the table palette's slot 0, which is the author's list when set (D749).
*/
const DARK_INK = "contrast(slot(xyChartPlotColorPalette, 0, plotColorArray0), canvasTextColor, #131300)";
/** v12's strokes: a bar has no outline, and a line plot is 2 wide (`xychartDb.ts`). */
const V12_STROKES = {
	xyChartBarStrokeWidth: 0,
	xyChartLineWidth: 2
};
// node_modules/.pnpm/@mermaid-js+diagram-xychart@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-xychart/dist/plugin.js
/**
* The XY chart plugin (DESIGN §12.1, spec #426): `layoutKind: 'custom'` with its own
* `XyChartLayout`. `parse` takes the whole source; `layout` measures and places everything on
* v12's canvas; `render` writes the whole `<svg>` document. The text renderer loads separately (D931). Options are v12's
* `xyChart` config section (`configSection`, as wardley's `wardley-beta`; the id stays the
* type's `xychart`), with its generated `configDefaults`.
*
* `theme` is the XY chart's own table (`theme/table.ts`, D322, D331) over the thirteen
* `xyChart*` variables of `theme/vocabulary.ts`. The registry loads it from the package's
* `mermaid` manifest (#513).
*/
const xychart = {
	id: "xychart",
	configSection: XYCHART_SECTION,
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: xyChartConfigDefaults,
	detector: (text) => detectXyChart(text),
	parse: (text, ctx) => parseXyChart(text, {
		preprocessed: ctx.preprocessed,
		maxNodes: (ctx.limits ?? resolveLimits(ctx.config)).maxNodes
	}),
	labels: xyChartLabels,
	layout: (model, ctx) => layoutXyChart(model, ctx),
	render: (model, layout, ctx, w) => renderXyChart(model, layout, ctx, w),
	theme: {
		section: XYCHART_SECTION,
		vars: THEME_VARIABLE_TABLE,
		rules: { light: {
			xyChartBackgroundColor: "canvasBkg",
			xyChartTitleColor: "canvasTextColor",
			xyChartDataLabelColor: "canvasTextColor",
			xyChartDataLabelOutsideColor: "ifSet(xyChartDataLabelColor, canvasTextColor)",
			xyChartLegendTextColor: "canvasTextColor",
			xyChartXAxisTitleColor: "canvasTextColor",
			xyChartXAxisLabelColor: "canvasTextColor",
			xyChartXAxisTickColor: "canvasTextColor",
			xyChartXAxisLineColor: "canvasTextColor",
			xyChartYAxisTitleColor: "canvasTextColor",
			xyChartYAxisLabelColor: "canvasTextColor",
			xyChartYAxisTickColor: "canvasTextColor",
			xyChartYAxisLineColor: "canvasTextColor",
			xyChartPlotColorPalette: "plotColorArray",
			xyChartBarStrokeColor: "primaryBorderColor"
		} },
		families: {
			classic: { tokens: V12_STROKES },
			redux: {
				tokens: V12_STROKES,
				dark: { rules: { xyChartDataLabelColor: DARK_INK } }
			},
			indigo: {
				fallback: "redux",
				tokens: {
					xyChartBarStrokeWidth: 1,
					xyChartLineWidth: 2.5
				}
			},
			neo: {
				tokens: V12_STROKES,
				dark: { rules: { xyChartDataLabelColor: DARK_INK } }
			}
		}
	}
};
export { xychart };
