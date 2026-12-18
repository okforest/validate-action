import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { a as configRanges, d as useMaxWidth, t as NON_NEGATIVE } from "./readers-92d20c5a.js";
import { t as RectUnion } from "./bounds-e361c249.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { i as formatExpected } from "./diagnostics-03673152.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { c as idEscaper, o as eofRelated, r as STOP, s as foundText } from "./support-37177b07.js";
import { a as textValue, d as idEnd, f as isBreak, i as textStatements, l as RuleLexer, n as accessibilityAsName, r as textProbeMode, t as TITLE_STATEMENT } from "./rule-text-7fcea05e.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { a as stringValue } from "./common-values-dd46cd35.js";
import { a as isWord, i as isSpace, n as isDigit, r as isLetter, t as isBlank } from "./word-space-9a1d88ed.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { t as code } from "./facet-4a4d427d.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { r as rotate } from "./path-ffe3e0d9.js";
import { t as displayText } from "./display-text-ec08486e.js";
import { o as fixedPaint, s as openSvgRoot } from "./document-186fb429.js";
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/codes.js
/**
* Wardley's diagnostic and warning codes, in one place for the parser, the config reader and the
* layout, which share some (D424, D425, D428). Each is exported from the package entry.
*/
/** A coordinate above 100 % (v12's thrown range error, with its message). */
const WARDLEY_OUT_OF_RANGE = "WARDLEY_OUT_OF_RANGE";
/** A `pipeline` whose parent names no anchor or component (v12's thrown error). */
const WARDLEY_UNKNOWN_PARENT = "WARDLEY_UNKNOWN_PARENT";
/** D428: a coordinate in (1, 2), read as a percentage although it looks like a fraction. */
const WARDLEY_COORDINATE_AMBIGUOUS = "WARDLEY_COORDINATE_AMBIGUOUS";
/** D425: an `evolve` naming no node; v12 skipped it. */
const WARDLEY_UNKNOWN_TARGET = "WARDLEY_UNKNOWN_TARGET";
/** D745: an `evolve` naming a pipeline component by its name; v12 skipped it. */
const WARDLEY_EVOLVE_PIPELINE_COMPONENT = "WARDLEY_EVOLVE_PIPELINE_COMPONENT";
/**
* D425: a link with an end that names no node, from a node to itself, or (#490) whose ends are
* at the same place; not drawn. The parser raises it, the layout only where the parser did not.
*/
const WARDLEY_LINK_DROPPED = "WARDLEY_LINK_DROPPED";
/** D425: a second `pipeline` for a parent, which replaces the first one's children. */
const WARDLEY_PIPELINE_REPLACED = "WARDLEY_PIPELINE_REPLACED";
/** D424: a `wardley-beta` option or a `size` the layout cannot draw, replaced by a default. */
const WARDLEY_CONFIG_INVALID = "WARDLEY_CONFIG_INVALID";
/** D424: custom stage boundaries outside [0, 1], clamped. */
const WARDLEY_STAGE_CLAMPED = "WARDLEY_STAGE_CLAMPED";
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/generated/config-defaults.js
/** Defaults of the `wardley-beta` config section. */
const wardleyBetaConfigDefaults = {
	"useMaxWidth": true,
	"width": 900,
	"height": 600,
	"padding": 48,
	"nodeRadius": 6,
	"nodeLabelOffset": 8,
	"axisFontSize": 12,
	"labelFontSize": 10,
	"showGrid": false
};
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/config.js
/** The config section wardley reads: v12's name (D421). */
const WARDLEY_SECTION = "wardley-beta";
/** The resolved `wardley-beta` section (D421), which the layout and the renderer read. */
function wardleySection(config) {
	return config[WARDLEY_SECTION];
}
/** The schema's defaults, v12's. */
const DEFAULTS = wardleyBetaConfigDefaults;
/** The least canvas length, the configured `width` and `height`'s and the `size`'s. */
const MIN_SIZE = 1;
const AT_LEAST_1 = {
	min: MIN_SIZE,
	wants: "a number of 1 or more"
};
/**
* Each length's range. `nodeRadius` is above 0 (0 draws nothing): its minimum is the least
* number above 0.
*/
const RANGES = {
	width: AT_LEAST_1,
	height: AT_LEAST_1,
	padding: NON_NEGATIVE,
	nodeRadius: {
		min: Number.MIN_VALUE,
		wants: "a number above 0"
	},
	nodeLabelOffset: NON_NEGATIVE,
	axisFontSize: NON_NEGATIVE,
	labelFontSize: NON_NEGATIVE
};
/**
* The layout's options from the resolved `wardley-beta` section and the map's `size`, each
* checked: the canvas is the `size`'s, else the config's.
*/
function wardleyLayoutConfig(section, size, warn) {
	const given = section ?? {};
	let fellBack = 0;
	const number = configRanges(WARDLEY_SECTION, WARDLEY_CONFIG_INVALID, section, (w) => {
		fellBack++;
		warn(w);
	}, true);
	const length = (key) => number(key, DEFAULTS[key], RANGES[key]);
	let width = length("width");
	let height = length("height");
	if (size) {
		const bad = ["width", "height"].filter((k) => !(size[k] >= MIN_SIZE));
		if (!bad.includes("width")) width = size.width;
		if (!bad.includes("height")) height = size.height;
		if (bad.length > 0) warn({
			code: WARDLEY_CONFIG_INVALID,
			message: `size [${size.width}, ${size.height}] has a ${bad.join(" and a ")} below 1; using ${width} × ${height}`,
			astIds: [size.astId]
		});
	}
	const before = fellBack;
	return {
		width,
		height,
		padding: paddingFor(length("padding"), {
			width,
			height
		}, (message) => {
			if (fellBack === before) warn({
				code: WARDLEY_CONFIG_INVALID,
				message,
				path: `${WARDLEY_SECTION}.padding`
			});
		}),
		nodeRadius: length("nodeRadius"),
		nodeLabelOffset: length("nodeLabelOffset"),
		axisFontSize: length("axisFontSize"),
		labelFontSize: length("labelFontSize"),
		showGrid: given.showGrid === void 0 ? DEFAULTS.showGrid : Boolean(given.showGrid)
	};
}
/** A padding that leaves a chart: as given, else the default, else 0 (D424). */
function paddingFor(padding, canvas, invalid) {
	const fits = (p) => p * 2 < Math.min(canvas.width, canvas.height);
	if (fits(padding)) return padding;
	const used = fits(DEFAULTS.padding) ? DEFAULTS.padding : 0;
	invalid(`the padding ${padding} leaves no chart on a ${canvas.width} × ${canvas.height} canvas; using ${used}`);
	return used;
}
/**
* `wardley-beta.useMaxWidth`, for the renderer, as v12 read it (`?? true`, then for truth):
* unset or truthy scales to the container.
*/
function wardleyUseMaxWidth(section) {
	return useMaxWidth(section?.useMaxWidth, "truthy");
}
const DEGREES = Math.PI / 180;
/** `point` turned `degrees` clockwise (SVG's y points down) about `centre`. */
function rotated(point, centre, degrees) {
	if (degrees === 0) return point;
	const a = degrees * DEGREES;
	const cos = Math.cos(a);
	const sin = Math.sin(a);
	const dx = point.x - centre.x;
	const dy = point.y - centre.y;
	return {
		x: centre.x + dx * cos - dy * sin,
		y: centre.y + dx * sin + dy * cos
	};
}
/** A rectangle's corners, clockwise from the top left. */
function rectCorners(r) {
	return [
		{
			x: r.x,
			y: r.y
		},
		{
			x: r.x + r.width,
			y: r.y
		},
		{
			x: r.x + r.width,
			y: r.y + r.height
		},
		{
			x: r.x,
			y: r.y + r.height
		}
	];
}
/** Where a text's box is drawn: its corners turned by its rotation about its anchor. */
function textCorners(t) {
	return rectCorners(t).map((p) => rotated(p, t.at, t.rotate));
}
/**
* The union of what is drawn: shared `RectUnion`, with the shapes wardley adds to it.
* Every size added is at least 0 (canvas at least 1, radii above 0, positive metrics), so no
* rectangle runs backwards.
*/
var Box = class extends RectUnion {
	point(point) {
		this.add({
			x: point.x,
			y: point.y,
			width: 0,
			height: 0
		});
	}
	/** The square around the disc of radius `r` about `center`. */
	disc(center, r) {
		this.add({
			x: center.x - r,
			y: center.y - r,
			width: 2 * r,
			height: 2 * r
		});
	}
	/** A line `width` wide, as the squares about its ends. */
	line(from, to, width) {
		this.disc(from, width / 2);
		this.disc(to, width / 2);
	}
	/** A rectangle outlined `stroke` wide. */
	framed(r, stroke) {
		const half = stroke / 2;
		this.add({
			x: r.x - half,
			y: r.y - half,
			width: r.width + stroke,
			height: r.height + stroke
		});
	}
	text(t) {
		for (const p of textCorners(t)) this.point(p);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/layout/metrics.js
/** v12's default stages (`:12`), drawn when the map has no `evolution`. */
const DEFAULT_STAGES = [
	"Genesis",
	"Custom Built",
	"Product",
	"Commodity"
];
/** v12's axis labels (`:186-187`): the grammar has no way to change them. */
const AXIS_LABELS = {
	x: "Evolution",
	y: "Visibility"
};
const WARDLEY_METRICS = {
	/** The title at `(W / 2, padding / 2)`, bold, `axisFontSize · 1.05` (`:151-163`). */
	title: {
		yFactor: .5,
		fontScale: 1.05
	},
	/**
	* The axes (`:168-212`): stroke 1; the x label `padding / 4` above the bottom edge, the y
	* label `padding / 3` from the left edge, rotated −90° about its anchor; both bold.
	*/
	axis: {
		stroke: 1,
		xLabelFactor: .25,
		yLabelFactor: 1 / 3,
		yLabelRotate: -90
	},
	/** Stages (`:240-270`): labels `axisFontSize − 2` at `H − padding / 1.5`; dividers `5 5`, 0.8. */
	stage: {
		fontDelta: 2,
		labelDivisor: 1.5,
		stroke: 1,
		dash: "5 5",
		opacity: .8
	},
	/** Grid quarters (`:273-295`), drawn under `showGrid`. */
	grid: {
		divisions: 4,
		stroke: 1,
		dash: "2 6"
	},
	/**
	* Pipelines (`:306-380`): the box `pad` either side of its children,
	* `heightFactor · nodeRadius` high about their line, rx 4, stroke 1.5; the parent a square of
	* `squareFactor · nodeRadius`, its centre `lift · square` above the box top (`:359-364`);
	* joins dashed `4 4`.
	*/
	pipeline: {
		pad: 15,
		heightFactor: 4,
		radius: 4,
		stroke: 1.5,
		squareFactor: 1.6,
		lift: 1 / 6,
		joinStroke: 1,
		joinDash: "4 4"
	},
	/** Links (`:404-530`): dashed `6 6`; the label `labelOffset` off the line, flipped past ±90°. */
	link: {
		stroke: 1,
		dash: "6 6",
		labelOffset: 8,
		flipAngle: 90
	},
	/** Trends (`:540-582`): dashed `4 4`, shortened by `nodeRadius + gap` when longer. */
	trend: {
		stroke: 1,
		dash: "4 4",
		gap: 2
	},
	/**
	* Arrowheads (`:93-138`): v12's markers (`M 0 0 L 10 5 L 0 10 z`, `refX` 9 of 10) drawn as
	* triangles at the line ends (R-ARCH-6): the tip `tip · size` past the end, the base
	* `base · size` before it, `size` wide. Links 5 × 5, trends 6 × 6.
	*/
	head: {
		link: 5,
		trend: 6,
		tip: .1,
		base: .9
	},
	/**
	* Nodes (`:584-823`): stroke 1; a strategy overlay of `overlayFactor · nodeRadius`; market
	* dots of `dotFactor · nodeRadius` at `spreadFactor · nodeRadius` from the centre, the lower
	* two `spreadAngle` below the horizontal, stroke 2; the inertia bar 6 wide, `inertiaGap` past
	* the glyph (`nodeRadius + inertiaStrategyGap` more with a strategy); labels `strategyShift`
	* further out with a strategy; an anchor's label `anchorLift` up.
	*/
	node: {
		stroke: 1,
		overlayFactor: 2,
		dotFactor: .7,
		spreadFactor: 1.2,
		spreadAngle: Math.PI / 6,
		dotStroke: 2,
		inertiaWidth: 6,
		inertiaGap: 15,
		inertiaStrategyGap: 10,
		strategyShift: 10,
		anchorLift: 3
	},
	/**
	* Annotations (`:825-956`): markers of radius 10, stroke 1.5, the number 10 px bold; the
	* box's lines 11 px, 16 apart, padded 10; the box `max width + 2 · padding + extraWidth` wide
	* and `n · lineHeight + 2 · padding + max height / 2` high, rx 4, stroke 1.5.
	*/
	annotation: {
		radius: 10,
		stroke: 1.5,
		numberFontSize: 10,
		fontSize: 11,
		lineHeight: 16,
		padding: 10,
		extraWidth: 105,
		boxRadius: 4,
		boxStroke: 1.5
	},
	/** Notes (`:958-976`): 11 px bold at the point. */
	note: { fontSize: 11 },
	/**
	* (De)accelerators (`:978-1066`): an arrow 60 × 30 with a 20 px head flaring 8 px past the
	* shaft, stroke 1; the label 10 px bold, `labelGap` below the shaft, at its middle.
	*/
	accelerator: {
		width: 60,
		height: 30,
		head: 20,
		flare: 8,
		stroke: 1,
		labelGap: 15,
		fontSize: 10
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/layout/layout.js
/** For a layout run without a `warn` sink (unit tests, the invariants). */
const ignoreWarning = () => void 0;
/** Lays out a Wardley map in px. */
function layoutWardley(model, ctx) {
	const warn = ctx.warn ?? ignoreWarning;
	const config = wardleyLayoutConfig(wardleySection(ctx.config), model.size, warn);
	const { width, height, padding } = config;
	const chartWidth = width - padding * 2;
	const chartHeight = height - padding * 2;
	const frame = {
		config,
		chartWidth,
		chartHeight,
		x: (v) => padding + v / 100 * chartWidth,
		y: (v) => height - padding - v / 100 * chartHeight
	};
	const type = typesetter(ctx, fontsOf(config, ctx.theme.value("fontFamily")));
	const { fonts } = type;
	const title = model.drawnTitle ? type.place({
		text: model.drawnTitle,
		font: fonts.title,
		at: {
			x: width / 2,
			y: padding * WARDLEY_METRICS.title.yFactor
		},
		anchor: "middle",
		baseline: "middle"
	}) : void 0;
	const axes = {
		x: {
			from: {
				x: padding,
				y: height - padding
			},
			to: {
				x: width - padding,
				y: height - padding
			}
		},
		y: {
			from: {
				x: padding,
				y: padding
			},
			to: {
				x: padding,
				y: height - padding
			}
		},
		xLabel: type.place({
			text: AXIS_LABELS.x,
			font: fonts.axis,
			at: {
				x: padding + chartWidth / 2,
				y: height - padding * WARDLEY_METRICS.axis.xLabelFactor
			},
			anchor: "middle",
			baseline: "auto"
		}),
		yLabel: type.place({
			text: AXIS_LABELS.y,
			font: fonts.axis,
			at: {
				x: padding * WARDLEY_METRICS.axis.yLabelFactor,
				y: padding + chartHeight / 2
			},
			anchor: "middle",
			baseline: "auto",
			rotate: WARDLEY_METRICS.axis.yLabelRotate
		})
	};
	const stages = stagesOf({
		model,
		frame,
		type,
		warn
	});
	const grid = config.showGrid ? gridOf(frame) : [];
	const env = {
		config,
		square: config.nodeRadius * WARDLEY_METRICS.pipeline.squareFactor,
		type,
		byId: new Map(model.nodes.map((n) => [n.id, n]))
	};
	const { pipelines, positions } = pipelinesOf(model, new Map(model.nodes.map((n) => [n.id, {
		x: frame.x(n.x),
		y: frame.y(n.y)
	}])), env);
	const links = linksOf(model, positions, env, warn);
	const trends = trendsOf(model, positions, frame);
	const nodes = model.nodes.map((node) => nodeOf(node, positions.get(node.id), env));
	const annotations = model.annotations.map((a) => {
		const point = {
			x: frame.x(a.x),
			y: frame.y(a.y)
		};
		return {
			ast: a.astId,
			number: a.number,
			point,
			radius: WARDLEY_METRICS.annotation.radius,
			label: type.place({
				text: String(a.number),
				font: fonts.annotationNumber,
				at: point,
				anchor: "middle",
				baseline: "central"
			})
		};
	});
	const annotationsBox = annotationsBoxOf(model, frame, type);
	const notes = model.notes.map((n) => ({
		ast: n.astId,
		label: type.place({
			text: n.drawn,
			font: fonts.note,
			at: {
				x: frame.x(n.x),
				y: frame.y(n.y)
			},
			anchor: "start",
			baseline: "auto"
		})
	}));
	const arrows = (list, direction) => list.map((accelerator) => acceleratorOf({
		accelerator,
		direction,
		frame,
		type
	}));
	const layout = {
		width,
		height,
		padding,
		nodeRadius: config.nodeRadius,
		chart: {
			x: padding,
			y: padding,
			width: chartWidth,
			height: chartHeight
		},
		...title ? { title } : {},
		axes,
		stages,
		grid,
		pipelines,
		links,
		trends,
		nodes,
		annotations,
		...annotationsBox ? { annotationsBox } : {},
		notes,
		accelerators: arrows(model.accelerators, "right"),
		deaccelerators: arrows(model.deaccelerators, "left"),
		fonts
	};
	return {
		...layout,
		bounds: boundsOf(layout)
	};
}
/** The fonts (D422: the theme's family; v12's sizes and weights). */
function fontsOf(config, family) {
	const font = (size, weight = 400) => ({
		family,
		size: Math.max(0, size),
		weight
	});
	return {
		title: font(config.axisFontSize * WARDLEY_METRICS.title.fontScale, 700),
		axis: font(config.axisFontSize, 700),
		stage: font(config.axisFontSize - WARDLEY_METRICS.stage.fontDelta),
		node: font(config.labelFontSize),
		anchor: font(config.labelFontSize, 700),
		link: font(config.labelFontSize),
		annotationNumber: font(WARDLEY_METRICS.annotation.numberFontSize, 700),
		annotation: font(WARDLEY_METRICS.annotation.fontSize),
		note: font(WARDLEY_METRICS.note.fontSize, 700),
		accelerator: font(WARDLEY_METRICS.accelerator.fontSize, 700)
	};
}
/** How far left of its anchor a text's box starts, in text widths. */
const ANCHOR_SHIFT = {
	start: 0,
	middle: .5
};
/**
* Texts laid out by core's label layout in their font without wrapping, and boxed on `at`: the
* first line where v12's `text-anchor` and `dominant-baseline` put v12's one line, any further
* lines below it. A label is read by the label rule (`readLabel`, #1368), which also gives the
* render its one `MARKDOWN_NOT_READ`; a fixed text (an axis name, a default stage, an
* annotation number) is plain.
*/
function typesetter(ctx, fonts) {
	const { measurer } = ctx;
	const inline = ctx.inline ? { inline: ctx.inline } : {};
	const reader = {
		...ctx,
		warn: ctx.warn ?? ignoreWarning
	};
	return {
		fonts,
		place({ text, font, at, anchor, baseline, rotate = 0 }) {
			const source = typeof text === "string" ? {
				text,
				markup: "plain"
			} : readLabel(text.text, text.markdown ? { markdown: true } : {}, reader);
			const label = layoutLabel(source.text, font, 1e400, measurer, {
				...inline,
				...source
			});
			const { width, lineHeight, baseline: ascent } = label;
			return {
				x: at.x - ANCHOR_SHIFT[anchor] * width,
				y: baseline === "auto" ? at.y - ascent : at.y - lineHeight / 2,
				width,
				height: Math.max(label.height, lineHeight),
				text: label.lines.map((line) => line.map((run) => run.text).join("")).join("\n"),
				label,
				markup: source.markup,
				font,
				ascent,
				at,
				anchor,
				baseline,
				rotate
			};
		}
	};
}
/** `text` moved by `(dx, dy)`. */
function shifted(text, dx, dy) {
	return {
		...text,
		x: text.x + dx,
		y: text.y + dy,
		at: {
			x: text.at.x + dx,
			y: text.at.y + dy
		}
	};
}
/**
* The stages (`:214-271`): the author's or v12's four; custom widths only when every stage has
* a boundary, each clamped to [0, 1] (D424, one warning), in the author's order (decreasing
* boundaries draw backwards, as in v12); else equal widths.
*/
function stagesOf({ model, frame, type, warn }) {
	const { config, chartWidth } = frame;
	const evolution = model.evolution;
	const names = evolution && evolution.stages.length > 0 ? evolution.stages : DEFAULT_STAGES;
	const spans = [];
	const boundaries = evolution?.boundaries ?? [];
	if (evolution && boundaries.length === names.length) {
		const clamped = boundaries.map((b) => Math.min(1, Math.max(0, b)));
		if (clamped.some((b, i) => b !== boundaries[i])) warn({
			code: WARDLEY_STAGE_CLAMPED,
			message: `evolution boundaries ${boundaries.join(", ")} are not all between 0 and 1; drawing ${clamped.join(", ")}`,
			astIds: [evolution.astId]
		});
		let previous = 0;
		for (const b of clamped) {
			spans.push([previous, b]);
			previous = b;
		}
	} else {
		const share = 1 / names.length;
		names.forEach((_, i) => spans.push([i * share, (i + 1) * share]));
	}
	const { padding, height } = config;
	const labelY = height - padding / WARDLEY_METRICS.stage.labelDivisor;
	return names.map((name, i) => {
		const [from, to] = spans[i];
		const start = padding + from * chartWidth;
		const end = padding + to * chartWidth;
		const label = type.place({
			text: evolution?.drawn[i] ?? name,
			font: type.fonts.stage,
			at: {
				x: (start + end) / 2,
				y: labelY
			},
			anchor: "middle",
			baseline: "auto"
		});
		const divider = {
			from: {
				x: start,
				y: padding
			},
			to: {
				x: start,
				y: height - padding
			}
		};
		return {
			start,
			end,
			label,
			...i > 0 ? { divider } : {}
		};
	});
}
/** Grid quarters (`:273-295`): for each mark, its vertical then its horizontal line. */
function gridOf(frame) {
	const { config, chartWidth, chartHeight } = frame;
	const { padding, width, height } = config;
	const lines = [];
	for (let i = 1; i < WARDLEY_METRICS.grid.divisions; i++) {
		const ratio = i / WARDLEY_METRICS.grid.divisions;
		const x = padding + chartWidth * ratio;
		const y = height - padding - chartHeight * ratio;
		lines.push({
			from: {
				x,
				y: padding
			},
			to: {
				x,
				y: height - padding
			}
		});
		lines.push({
			from: {
				x: padding,
				y
			},
			to: {
				x: width - padding,
				y
			}
		});
	}
	return lines;
}
/**
* Pipelines (`:306-380`), in model order: dashed joins between the children by evolution, the
* box `pad` past the outer children about the last child's line, and the parent moved to the
* box's centre x, `lift · square` above its top. A later pipeline sees the moves of the earlier
* ones (a child that is itself a parent). Returns the boxes and every node's final position.
*/
function pipelinesOf(model, projected, env) {
	const { byId, config, square } = env;
	const positions = new Map(projected);
	const pipelines = [];
	for (const pipeline of model.pipelines) {
		const children = pipeline.componentIds.map((id) => ({
			pos: positions.get(id),
			node: byId.get(id)
		})).filter((child) => child.pos !== void 0 && !!child.node);
		if (children.length === 0) continue;
		const sorted = [...children].sort((a, b) => a.node.x - b.node.x);
		const joins = sorted.slice(1).map((next, i) => ({
			from: sorted[i].pos,
			to: next.pos
		}));
		const xs = children.map((child) => child.pos.x);
		const minX = Math.min(...xs);
		const maxX = Math.max(...xs);
		const boxHeight = config.nodeRadius * WARDLEY_METRICS.pipeline.heightFactor;
		const top = children[children.length - 1].pos.y - boxHeight / 2;
		if (positions.has(pipeline.nodeId)) positions.set(pipeline.nodeId, {
			x: (minX + maxX) / 2,
			y: top - square * WARDLEY_METRICS.pipeline.lift
		});
		const pad = WARDLEY_METRICS.pipeline.pad;
		pipelines.push({
			ast: pipeline.astId,
			nodeId: pipeline.nodeId,
			box: {
				x: minX - pad,
				y: top,
				width: maxX - minX + pad * 2,
				height: boxHeight
			},
			joins
		});
	}
	return {
		pipelines,
		positions
	};
}
/** Where a link meets a node: its circle, or the corner distance of a parent's square. */
function endRadius(node, env) {
	return node.isPipelineParent ? env.square / Math.SQRT2 : env.config.nodeRadius;
}
/**
* v12's marker (`M 0 0 L 10 5 L 0 10 z`, `refX` 9 of 10) at `at`, pointing along the unit
* vector `dir`, `size` long and wide: the two base corners and the tip.
*/
function head$1(at, dir, size) {
	const { tip: tipShare, base: baseShare } = WARDLEY_METRICS.head;
	const tip = {
		x: at.x + dir.x * tipShare * size,
		y: at.y + dir.y * tipShare * size
	};
	const base = {
		x: at.x - dir.x * baseShare * size,
		y: at.y - dir.y * baseShare * size
	};
	const half = size / 2;
	const normal = {
		x: -dir.y * half,
		y: dir.x * half
	};
	return [
		{
			x: base.x + normal.x,
			y: base.y + normal.y
		},
		tip,
		{
			x: base.x - normal.x,
			y: base.y - normal.y
		}
	];
}
/**
* Links (`:382-530`): only between drawn nodes, never a child to its own parent, a self-link or
* between coincident nodes; shortened by each end's radius; heads by flow; the label
* `labelOffset` off the midpoint of the centres, rotated with the line, flipped past ±90°.
*/
function linksOf(model, positions, env, warn) {
	const children = new Map(model.pipelines.map((p) => [p.nodeId, new Set(p.componentIds)]));
	const coincident = [];
	const out = [];
	for (const link of model.links) {
		const source = positions.get(link.source);
		const target = positions.get(link.target);
		if (!source || !target || link.source === link.target) continue;
		if (children.get(link.target)?.has(link.source)) continue;
		const dx = target.x - source.x;
		const dy = target.y - source.y;
		const length = Math.hypot(dx, dy);
		if (length === 0) {
			coincident.push(link.astId);
			continue;
		}
		const u = {
			x: dx / length,
			y: dy / length
		};
		const fromRadius = endRadius(env.byId.get(link.source), env);
		const toRadius = endRadius(env.byId.get(link.target), env);
		const from = {
			x: source.x + u.x * fromRadius,
			y: source.y + u.y * fromRadius
		};
		const to = {
			x: target.x - u.x * toRadius,
			y: target.y - u.y * toRadius
		};
		const forward = link.flow === "forward" || link.flow === "bidirectional";
		const heads = {
			...link.flow === "backward" || link.flow === "bidirectional" ? { start: head$1(from, {
				x: -u.x,
				y: -u.y
			}, WARDLEY_METRICS.head.link) } : {},
			...forward ? { end: head$1(to, u, WARDLEY_METRICS.head.link) } : {}
		};
		let label;
		if (link.drawn?.text) {
			const off = WARDLEY_METRICS.link.labelOffset;
			const at = {
				x: (source.x + target.x) / 2 + u.y * off,
				y: (source.y + target.y) / 2 - u.x * off
			};
			let rotate = Math.atan2(dy, dx) * 180 / Math.PI;
			if (rotate > WARDLEY_METRICS.link.flipAngle || rotate < -WARDLEY_METRICS.link.flipAngle) rotate += 180;
			label = env.type.place({
				text: link.drawn,
				font: env.type.fonts.link,
				at,
				anchor: "middle",
				baseline: "middle",
				rotate
			});
		}
		out.push({
			ast: link.astId,
			source: link.source,
			target: link.target,
			from,
			to,
			dashed: link.dashed,
			...link.flow ? { flow: link.flow } : {},
			heads,
			...label ? { label } : {}
		});
	}
	if (coincident.length > 0 && !model.warnings.some((w) => w.code === "WARDLEY_LINK_DROPPED")) warn({
		code: WARDLEY_LINK_DROPPED,
		message: `${coincident.length === 1 ? "A link is" : `${coincident.length} links are`} not drawn: its ends are at the same place.`,
		astIds: coincident
	});
	return out;
}
/**
* Trends (`:532-582`): from the node's point (a parent's moved one) to its target, shortened by
* `nodeRadius + gap` when longer. A trend to its own point points right (no direction; never NaN).
*/
function trendsOf(model, positions, frame) {
	const shorten = frame.config.nodeRadius + WARDLEY_METRICS.trend.gap;
	const out = [];
	for (const trend of model.trends) {
		const from = positions.get(trend.nodeId);
		if (!from) continue;
		const target = {
			x: frame.x(trend.targetX),
			y: frame.y(trend.targetY)
		};
		const dx = target.x - from.x;
		const dy = target.y - from.y;
		const length = Math.hypot(dx, dy);
		const u = length > 0 ? {
			x: dx / length,
			y: dy / length
		} : {
			x: 1,
			y: 0
		};
		const to = length > shorten ? {
			x: target.x - u.x * shorten,
			y: target.y - u.y * shorten
		} : target;
		out.push({
			ast: trend.astId,
			nodeId: trend.nodeId,
			from,
			to,
			head: head$1(to, u, WARDLEY_METRICS.head.trend)
		});
	}
	return out;
}
/** A node (`:584-823`): glyph, strategy overlay, market dots, inertia bar and label. */
function nodeOf(node, point, env) {
	const { config, square } = env;
	const radius = config.nodeRadius;
	const parent = node.isPipelineParent;
	const strategy = node.sourceStrategy;
	let glyph = "circle";
	if (parent) glyph = "square";
	else if (strategy === "market" || node.className === "anchor") glyph = "none";
	let glyphRadius = 0;
	if (glyph === "square") glyphRadius = square / 2;
	else if (glyph === "circle") glyphRadius = radius;
	const out = {
		id: node.id,
		ast: node.astId,
		className: node.className,
		point,
		glyph,
		radius: glyphRadius,
		label: labelOf({
			node,
			point,
			config,
			type: env.type
		})
	};
	const shape = WARDLEY_METRICS.node;
	if (strategy) out.overlay = {
		strategy,
		radius: radius * shape.overlayFactor
	};
	if (strategy === "market") {
		const spread = radius * shape.spreadFactor;
		const dx = spread * Math.cos(shape.spreadAngle);
		const dy = spread * Math.sin(shape.spreadAngle);
		out.market = {
			dots: [
				{
					x: point.x,
					y: point.y - spread
				},
				{
					x: point.x - dx,
					y: point.y + dy
				},
				{
					x: point.x + dx,
					y: point.y + dy
				}
			],
			radius: radius * shape.dotFactor
		};
	}
	if (node.inertia) {
		const half = parent ? square / 2 : radius;
		let offset = half + shape.inertiaGap;
		if (strategy) offset += radius + shape.inertiaStrategyGap;
		const x = point.x + offset;
		out.inertia = {
			line: {
				from: {
					x,
					y: point.y - half
				},
				to: {
					x,
					y: point.y + half
				}
			},
			width: shape.inertiaWidth
		};
	}
	return out;
}
/**
* A node's label (`:779-823`): an anchor's centred and bold, `anchorLift` up; any other node's
* `nodeLabelOffset` up and right (`strategyShift` further with a strategy), unless it sets its own.
*/
function labelOf({ node, point, config, type }) {
	const { labelOffsetX: ox, labelOffsetY: oy } = node;
	if (node.className === "anchor") {
		const at = {
			x: point.x + (ox ?? 0),
			y: point.y + (oy ?? -WARDLEY_METRICS.node.anchorLift)
		};
		return type.place({
			text: node.drawn,
			font: type.fonts.anchor,
			at,
			anchor: "middle",
			baseline: "middle"
		});
	}
	const shift = node.sourceStrategy ? WARDLEY_METRICS.node.strategyShift : 0;
	const at = {
		x: point.x + (ox ?? config.nodeLabelOffset + shift),
		y: point.y + (oy ?? -(config.nodeLabelOffset + shift))
	};
	return type.place({
		text: node.drawn,
		font: type.fonts.node,
		at,
		anchor: "start",
		baseline: "auto"
	});
}
/**
* The annotations box (`:880-955`), only with `annotations` and an annotation with text: a line
* per such annotation by number, the box sized from the widest and tallest, clamped to the chart.
*/
function annotationsBoxOf(model, frame, type) {
	const at = model.annotationsBox;
	if (!at || model.annotations.length === 0) return void 0;
	const texts = model.annotations.filter((a) => a.text).sort((a, b) => a.number - b.number);
	if (texts.length === 0) return void 0;
	const box = WARDLEY_METRICS.annotation;
	const { config } = frame;
	const measured = texts.map((a) => type.place({
		text: {
			...a.drawn,
			text: `${a.number}. ${a.drawn.text}`
		},
		font: type.fonts.annotation,
		at: {
			x: 0,
			y: 0
		},
		anchor: "start",
		baseline: "middle"
	}));
	const width = Math.max(...measured.map((t) => t.width)) + box.padding * 2 + box.extraWidth;
	const extra = measured.map((t) => t.height - t.label.lineHeight);
	const tallest = Math.max(...measured.map((t) => t.label.lineHeight));
	const below = extra.reduce((sum, e) => sum + e, 0);
	const height = texts.length * box.lineHeight + below + box.padding * 2 + tallest / 2;
	const x = Math.max(config.padding, Math.min(frame.x(at.x), config.width - config.padding - width));
	const y = Math.max(config.padding, Math.min(frame.y(at.y), config.height - config.padding - height));
	let before = 0;
	const lines = measured.map((t, i) => {
		const line = shifted(t, x + box.padding, y + box.padding + (i + 1) * box.lineHeight + before);
		before += extra[i];
		return line;
	});
	return {
		ast: at.astId,
		box: {
			x,
			y,
			width,
			height
		},
		lines
	};
}
/** An accelerator pointing right, or a deaccelerator pointing left (`:978-1066`). */
function acceleratorOf({ accelerator, direction, frame, type }) {
	const { width, height, head: headWidth, flare, labelGap } = WARDLEY_METRICS.accelerator;
	const x = frame.x(accelerator.x);
	const y = frame.y(accelerator.y);
	const top = y - height / 2;
	const bottom = y + height / 2;
	const left = direction === "left";
	const shaftEnd = left ? x + headWidth : x + width - headWidth;
	const tail = left ? x + width : x;
	const tip = left ? x : x + width;
	const outline = [
		{
			x: tail,
			y: top
		},
		{
			x: shaftEnd,
			y: top
		},
		{
			x: shaftEnd,
			y: top - flare
		},
		{
			x: tip,
			y
		},
		{
			x: shaftEnd,
			y: bottom + flare
		},
		{
			x: shaftEnd,
			y: bottom
		},
		{
			x: tail,
			y: bottom
		}
	];
	const label = type.place({
		text: accelerator.drawn,
		font: type.fonts.accelerator,
		at: {
			x: x + width / 2,
			y: bottom + labelGap
		},
		anchor: "middle",
		baseline: "auto"
	});
	return {
		ast: accelerator.astId,
		name: accelerator.name,
		outline,
		label
	};
}
/** What a node draws, stroke half-widths included. */
function addNode(box, node) {
	const stroke = WARDLEY_METRICS.node.stroke / 2;
	if (node.glyph !== "none") box.disc(node.point, node.radius + stroke);
	if (node.overlay) box.disc(node.point, node.overlay.radius + stroke);
	if (node.market) for (const dot of node.market.dots) box.disc(dot, node.market.radius + WARDLEY_METRICS.node.dotStroke / 2);
	if (node.inertia) box.line(node.inertia.line.from, node.inertia.line.to, node.inertia.width);
	box.text(node.label);
}
/** v12's canvas grown over everything drawn, stroke half-widths included (D224). */
function boundsOf(layout) {
	const box = new Box();
	box.add({
		x: 0,
		y: 0,
		width: layout.width,
		height: layout.height
	});
	const line = (s, width) => box.line(s.from, s.to, width);
	if (layout.title) box.text(layout.title);
	line(layout.axes.x, WARDLEY_METRICS.axis.stroke);
	line(layout.axes.y, WARDLEY_METRICS.axis.stroke);
	box.text(layout.axes.xLabel);
	box.text(layout.axes.yLabel);
	for (const stage of layout.stages) {
		box.text(stage.label);
		if (stage.divider) line(stage.divider, WARDLEY_METRICS.stage.stroke);
	}
	for (const g of layout.grid) line(g, WARDLEY_METRICS.grid.stroke);
	for (const pipeline of layout.pipelines) {
		box.framed(pipeline.box, WARDLEY_METRICS.pipeline.stroke);
		for (const j of pipeline.joins) line(j, WARDLEY_METRICS.pipeline.joinStroke);
	}
	for (const link of layout.links) {
		box.line(link.from, link.to, WARDLEY_METRICS.link.stroke);
		for (const h of [link.heads.start, link.heads.end]) if (h) for (const pt of h) box.point(pt);
		if (link.label) box.text(link.label);
	}
	for (const trend of layout.trends) {
		box.line(trend.from, trend.to, WARDLEY_METRICS.trend.stroke);
		for (const pt of trend.head) box.point(pt);
	}
	for (const node of layout.nodes) addNode(box, node);
	for (const a of layout.annotations) {
		box.disc(a.point, a.radius + WARDLEY_METRICS.annotation.stroke / 2);
		box.text(a.label);
	}
	if (layout.annotationsBox) {
		box.framed(layout.annotationsBox.box, WARDLEY_METRICS.annotation.boxStroke);
		for (const t of layout.annotationsBox.lines) box.text(t);
	}
	for (const n of layout.notes) box.text(n.label);
	for (const a of [...layout.accelerators, ...layout.deaccelerators]) {
		for (const pt of a.outline) box.disc(pt, WARDLEY_METRICS.accelerator.stroke / 2);
		box.text(a.label);
	}
	return box.rect();
}
const T = {
	LBracket: 16,
	Comma: 17,
	RBracket: 18,
	At: 19,
	Slash: 20,
	LParen: 21,
	RParen: 22,
	/** A `-` that starts no `->`, `-->`, `-.->` or YAML block (label offsets: `[-60, 35]`). */
	Dash: 23,
	LBrace: 24,
	RBrace: 25,
	/** `[0-9]+\.[0-9]+`: a decimal, never an integer (`WARDLEY_NUMBER`). */
	Decimal: 26,
	/** `->`. */
	Arrow: 27,
	/** `+<>`, `+>` or `+<`. */
	LinkPort: 28,
	/** `-->`, `-.->`, `>`, or `+'…'` then `<>`, `<` or `>`. */
	LinkArrow: 29,
	/** `;` and the rest of the line (at least one character). */
	LinkLabel: 30,
	/** `build`, `buy`, `outsource` or `market`, even at the start of a longer name (D423). */
	Strategy: 31,
	/** The `wardley-beta` header keyword. Like every keyword below, it has no word boundary. */
	WardleyBeta: 32,
	Size: 33,
	Evolution: 34,
	Anchor: 35,
	Component: 36,
	Label: 37,
	Inertia: 38,
	Evolve: 39,
	Pipeline: 40,
	Note: 41,
	Annotations: 42,
	Annotation: 43,
	Accelerator: 44,
	Deaccelerator: 45,
	/** A name of letters, digits, `_()&`, `-` not before `>`, and inner blank runs. */
	Name: 46,
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`. */
	AccDescr: 47,
	/** `accTitle: …` to `%%` or the line end. */
	AccTitle: 48,
	/** `title …` to `%%` or the line end, or `title` before a line break. */
	Title: 49,
	/** `0`, or `[1-9][0-9]*` not followed by `.`. */
	Int: 50,
	/** A `"…"` or `'…'` string; `\` escapes any character but a line end. */
	String: 51,
	/** `[\w]([-\w]*\w)?`, ASCII only: reached only where `Name` and `Int` are not. */
	Id: 52,
	/** A `---` … `---` block in the body. Hidden in v12: trivia, like comments. */
	Yaml: 53
};
/** The keywords after the header, in Chevrotain's order: the first that starts the text wins. */
const KEYWORDS = [
	["size", T.Size],
	["evolution", T.Evolution],
	["anchor", T.Anchor],
	["component", T.Component],
	["label", T.Label],
	["inertia", T.Inertia],
	["evolve", T.Evolve],
	["pipeline", T.Pipeline],
	["note", T.Note],
	["annotations", T.Annotations],
	["annotation", T.Annotation],
	["accelerator", T.Accelerator],
	["deaccelerator", T.Deaccelerator]
];
/** The STRATEGY terminal's words, in its alternation's order. */
const STRATEGIES = [
	"build",
	"buy",
	"outsource",
	"market"
];
/**
* `title …`, `accTitle: …` and `accDescr …` by token kind: the one table the parser (nodes,
* ids, probe modes) reads.
*/
const TEXT_STATEMENTS = /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr);
/**
* Trivia for the wardley parser: the shared trivia kinds and {@link T.Yaml}. In-text `%%`
* comments are `Kind.Comment` and `%%{…}%%` directives `Kind.Directive`, like the spans v12
* removed before lexing.
*/
const WARDLEY_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Yaml);
T.LBracket, T.Comma, T.RBracket, T.At, T.Slash, T.LParen, T.RParen, T.Dash, T.LBrace, T.RBrace, T.Decimal, T.Arrow, T.LinkPort, T.LinkArrow, T.LinkLabel, T.Strategy, T.WardleyBeta, T.Size, T.Evolution, T.Anchor, T.Component, T.Label, T.Inertia, T.Evolve, T.Pipeline, T.Note, T.Annotations, T.Annotation, T.Accelerator, T.Deaccelerator, T.Name, T.AccDescr, T.AccTitle, T.Title, T.Int, T.String, T.Id, Kind.Newline, T.Yaml, Kind.Directive, Kind.Comment, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/lexer.js
/**
* Wardley lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`, built
* from `wardley.langium` and `common.langium`), in its order, as dumped from the 2.0.1 runtime
* (parser-method §1, D213):
*
*   `[ , ] @ / ( ) - { }`, WARDLEY_NUMBER, ARROW, LINK_PORT, LINK_ARROW, LINK_LABEL, STRATEGY,
*   KW_WARDLEY … KW_DEACCELERATOR, NAME_WITH_SPACES, WS (skipped), ACC_DESCR, ACC_TITLE, TITLE,
*   INT, STRING, ID, NEWLINE, WHITESPACE (skipped, never reached), YAML, DIRECTIVE,
*   SINGLE_LINE_COMMENT (hidden).
*
* Chevrotain facts it reproduces: the first rule in order wins, with one exception: the `-`
* keyword has ARROW, LINK_ARROW and YAML as its longer alternatives, so `->`, `-->`, `-.->` and
* a `---` block win over it. Every other keyword and terminal has no boundary and no longer
* alternative (D423): `notebook` is `note` then the name `book`, `buyer` is `buy` then `er`.
* NAME_WITH_SPACES comes before WS, the title and accessibility rules, INT and ID, so it takes
* every token that starts with a letter, except at `title` before a `\s` character and at
* `accTitle` or `accDescr` (its lookahead); WS takes every blank run before a token, so the
* `[\t ]*` the common rules start with never matches. A regex backtracks inside a rule (`12.`
* is INT `1`, then ID `2`, then an error); `\w`, `\s` and `\S` are JS's (ASCII `\w`, so `über`
* is an error); `[^\n\r]` stops at LF and CR only. Where no rule matches it writes one `Error`
* token over the characters up to the next offset where one does, as Chevrotain skips them.
*
* Like radar's lexer it lexes the text v12 lexed (pitfall 1): the source view
* ({@link sourceView}) cuts the comment lines, directives and dropped `;` v12 removed, and marks
* the tag quotes it turned into `'`; every token maps back to its range in the source, which is
* never rewritten, and each removed span is a trivia token in source order. v12 turned CRLF and
* CR into LF; here a CRLF is one line break and a lone CR is one, as LF would be.
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5): v12's ACC_DESCR is quadratic on
* lines of unclosed `accDescr {` (each rescans to the end for a `}`), and WARDLEY_NUMBER rescans
* a zero run from every zero (INT takes one `0` at a time); here a digit run is scanned once,
* and a string, `}`, YAML or directive scan that failed is not repeated for a start it covered.
*/
const HEADER_BETA$1 = "wardley-beta";
const HEADER$1 = "wardley";
/** The one-character keywords but `-`, by character. */
const PUNCTUATION = /* @__PURE__ */ new Map([
	[91, T.LBracket],
	[44, T.Comma],
	[93, T.RBracket],
	[64, T.At],
	[47, T.Slash],
	[40, T.LParen],
	[41, T.RParen],
	[123, T.LBrace],
	[125, T.RBrace]
]);
/** `[A-Za-z0-9_()&]`: a name character, besides a `-` not before `>`. */
const isNameChar = (c) => isLetter(c) || isDigit(c) || c === 95 || c === 40 || c === 41 || c === 38;
/** The shared terminals' kinds, and about how many characters one token takes. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	string: T.String,
	yaml: T.Yaml,
	trivia: WARDLEY_TRIVIA,
	charsPerToken: 4
};
/**
* Lex the wardley body `src[from…]`. `view` comes from {@link sourceView} (default options:
* v12's wardley ran every shared rewrite).
*/
function lex(src, from, view) {
	return new WardleyLexer(src, from, view, OPTIONS).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var WardleyLexer = class extends RuleLexer {
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const c = this.text.charCodeAt(p);
		let e = this.symbols(p, c);
		if (e < 0) e = this.words(p);
		if (e < 0 && isLetter(c)) e = this.name(p);
		if (e < 0 && isBlank(c)) e = this.match(-1, this.blanks(p));
		if (e < 0) e = this.accessibilityAt(p);
		if (e < 0) e = this.common(p, c);
		return e;
	}
	/**
	* The rules before the keywords, all of which start with a symbol or a digit: punctuation,
	* `-` (and its longer alternatives), WARDLEY_NUMBER, LINK_PORT, LINK_ARROW, LINK_LABEL.
	*/
	symbols(p, c) {
		const punctuation = PUNCTUATION.get(c);
		if (punctuation !== void 0) return this.match(punctuation, p + 1);
		if (c === 45) return this.dash(p);
		if (isDigit(c)) return this.decimal(p);
		if (c === 43) return this.plus(p);
		if (c === 62) return this.match(T.LinkArrow, p + 1);
		if (c === 59 && !isBreak(this.text.charCodeAt(p + 1))) return this.match(T.LinkLabel, this.lineEnd(p + 1));
		return -1;
	}
	/** `common`'s rules after TITLE: INT, STRING, ID, NEWLINE, DIRECTIVE, SINGLE_LINE_COMMENT. */
	common(p, c) {
		let e = -1;
		if (isDigit(c)) e = this.int(p);
		if (e < 0 && (c === 34 || c === 39)) e = this.string(p, c);
		if (e < 0 && isWord(c)) e = this.match(T.Id, idEnd(this.text, this.n, p));
		if (e < 0 && isBreak(c)) e = this.match(Kind.Newline, p + this.newline(p));
		if (e < 0 && c === 37 && this.text.charCodeAt(p + 1) === 37) e = this.directiveOrComment(p);
		return e;
	}
	/**
	* The `-` keyword and its longer alternatives, the first of which that matches wins: ARROW
	* (`->`), LINK_ARROW (`-->`, `-.->`), YAML.
	*/
	dash(p) {
		const { text } = this;
		if (text.charCodeAt(p + 1) === 62) return this.match(T.Arrow, p + 2);
		if (text.startsWith("->", p + 1)) return this.match(T.LinkArrow, p + 3);
		if (text.startsWith(".->", p + 1)) return this.match(T.LinkArrow, p + 4);
		const e = this.yaml(p);
		return e >= 0 ? e : this.match(T.Dash, p + 1);
	}
	/** WARDLEY_NUMBER: `[0-9]+\.[0-9]+`. */
	decimal(p) {
		const d = this.digits(p);
		if (this.text.charCodeAt(d) !== 46 || !isDigit(this.text.charCodeAt(d + 1))) return -1;
		return this.match(T.Decimal, this.digits(d + 1));
	}
	/**
	* LINK_PORT (`+<>`, `+>`, `+<`), then LINK_ARROW's `+'[^']*'` with `<>`, `<` or `>`. The
	* `[^']*` stops at the first `'` (it crosses line breaks); the scans of two starts never
	* overlap, as each ends at the first `'` after its own.
	*/
	plus(p) {
		const { text } = this;
		const c = text.charCodeAt(p + 1);
		if (c === 60) return this.match(T.LinkPort, text.charCodeAt(p + 2) === 62 ? p + 3 : p + 2);
		if (c === 62) return this.match(T.LinkPort, p + 2);
		if (c !== 39) return -1;
		const q = text.indexOf("'", p + 2);
		if (q < 0) return -1;
		const after = text.charCodeAt(q + 1);
		if (after === 60) return this.match(T.LinkArrow, text.charCodeAt(q + 2) === 62 ? q + 3 : q + 2);
		return after === 62 ? this.match(T.LinkArrow, q + 2) : -1;
	}
	/** STRATEGY, then the keywords: the first word that starts the text, with no boundary. */
	words(p) {
		const { text } = this;
		for (const word of STRATEGIES) if (text.startsWith(word, p)) return this.match(T.Strategy, p + word.length);
		if (text.startsWith(HEADER_BETA$1, p)) return this.match(T.WardleyBeta, p + 12);
		if (!this.seenToken && text.startsWith(HEADER$1, p)) {
			const next = text.charCodeAt(p + 7);
			if (!isWord(next) && next !== 45) return this.match(T.WardleyBeta, p + 7);
		}
		for (const [word, kind] of KEYWORDS) if (text.startsWith(word, p)) return this.match(kind, p + word.length);
		return -1;
	}
	/**
	* NAME_WITH_SPACES from a letter at `p`: `(?!title\s|accTitle|accDescr)[A-Za-z]`, then name
	* characters (`[A-Za-z0-9_()&]` or `-(?!>)`), then words of `[ \t]+[A-Za-z(]` and name
	* characters. A blank run not followed by a word start is left to WS.
	*/
	name(p) {
		const { text } = this;
		if (text.startsWith("accTitle", p) || text.startsWith("accDescr", p)) return -1;
		if (text.startsWith("title", p) && isSpace(text.charCodeAt(p + 5))) return -1;
		let end = this.nameChars(p + 1);
		for (;;) {
			const b = this.blanks(end);
			const c = text.charCodeAt(b);
			if (b === end || !(isLetter(c) || c === 40)) break;
			end = this.nameChars(b + 1);
		}
		return this.match(T.Name, end);
	}
	/** The end of the run of name characters from `q`. */
	nameChars(q) {
		const { text, n } = this;
		let j = q;
		while (j < n) {
			const c = text.charCodeAt(j);
			if (isNameChar(c) || c === 45 && text.charCodeAt(j + 1) !== 62) j++;
			else break;
		}
		return j;
	}
	/**
	* INT: `0|[1-9][0-9]*(?!\.)`, with the regex's backtracking: a digit run before a `.` gives
	* up its last digit (`12.` is `1`); a lone digit before a `.` fails; the `(?!\.)` is not on
	* the `0` (`0.` is `0`, `01` is `0` then `1`).
	*/
	int(p) {
		const { text } = this;
		if (text.charCodeAt(p) === 48) return this.match(T.Int, p + 1);
		const d = this.digits(p);
		if (text.charCodeAt(d) !== 46) return this.match(T.Int, d);
		return d - p >= 2 ? this.match(T.Int, d - 1) : -1;
	}
	/**
	* The length of the line break at `q` (`\r?\n` or a lone CR, which v12 read as LF), or 0. A
	* CR that ends the source is one break on its own, not a CRLF with the appended line break.
	*/
	newline(q) {
		return this.newlineInSource(q);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/convert.js
/**
* Value conversion as v12 ran it (parser-method §3): Langium's default string converter for
* quoted names, notes and annotations, wardley's own converter for a link's `; label`, and
* `common/valueConverter.ts` for `title`, `accTitle` and `accDescr`, then commonDb's setters.
* Every input is a token's text as v12's lexer read it (`cook()`ed).
*
* The scans are linear (R-PARSE-7, pitfall 5): v12's `/\s+$/gm` backtracks over a long blank
* run inside a line, so it is written out by hand here.
*/
const RE_MARKDOWN_VALUE = /^`([^`]*)`$/;
/**
* A quoted string as the label rule reads it (#1368): the value of the cooked token (`cook()`,
* whose codes are character references), and, for a double-quoted markdown string
* (`"`…`"`), the mark and the text without its backticks. A single-quoted one is no markdown
* string, as everywhere.
*/
function quotedLabel(cooked, quote) {
	const text = stringValue(cooked);
	const md = quote === "\"" ? RE_MARKDOWN_VALUE.exec(text)?.[1] : void 0;
	return md === void 0 ? { text } : {
		text: md,
		markdown: true
	};
}
/** `;` and the rest of the line: v12's wardley value converter, `substring(1).trim()`. */
function linkLabelValue(image) {
	return image.slice(1).trim();
}
/**
* A coordinate as the model holds it (v12 `toPercent`, D428): up to 1 a fraction of the axis,
* above it a percentage; outside 0–100 out of range (`WARDLEY_OUT_OF_RANGE`) and kept as 100.
*/
function toPercent(value) {
	const fraction = value <= 1;
	const percent = fraction ? value * 100 : value;
	return percent < 0 || percent > 100 ? {
		percent: 100,
		fraction,
		inRange: false
	} : {
		percent,
		fraction,
		inRange: true
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/ids.js
/**
* AST id stems from names (D427, `ast.ts`): `%`, `>`, `@` and `#` percent-encoded as core's
* ids are, so the `->` of a link id and the `@n` of a repeat are never part of a name.
*/
const esc = /* @__PURE__ */ idEscaper();
/** `<kind>:<name>`, e.g. `node:Tea`, `evolve:Kettle`. */
function astName(kind, name) {
	return `${kind}:${esc(name)}`;
}
/** `link:<a>-><b>`. */
function linkName(from, to) {
	return `link:${esc(from)}->${esc(to)}`;
}
/** A pipeline component's node id, `<parent>_<name>`, as v12 built it (D427). */
function childId(parent, name) {
	return `${parent}_${name}`;
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/tables.js
/**
* The wardley parser's tables (#489): the kind lists each rule tests (also the probe's
* expectations, R-LANG-7), the human names of what it expects (R-ERR-2, R-ERR-5) and the
* probe's mode. Built once at module scope; nothing here changes.
*/
const TEXT = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
const NAMES = [
	T.String,
	T.Id,
	T.Name
];
const KEYWORD_STARTS = [
	T.Size,
	T.Evolution,
	T.Anchor,
	T.Component,
	T.Evolve,
	T.Pipeline,
	T.Note,
	T.Annotations,
	T.Annotation,
	T.Accelerator,
	T.Deaccelerator
];
/** What starts a statement after the header (a link starts with a name). */
const STARTS = [
	...KEYWORD_STARTS,
	...TEXT,
	...NAMES
];
const DOC = [
	...STARTS,
	Kind.Newline,
	Kind.EOF
];
const HEAD = [T.WardleyBeta, Kind.Newline];
const LINE_END = [Kind.Newline, Kind.EOF];
const STARTS_SET = kindSet(...STARTS);
const KEYWORD_LINE = kindSet(...KEYWORD_STARTS, ...TEXT);
const NAME_SET = kindSet(...NAMES);
Kind.Newline;
const COORDINATE = [T.Decimal, T.Int];
const AFTER_COORDINATES = [
	T.Label,
	T.LParen,
	T.Inertia,
	...LINE_END
];
const AFTER_LABEL = [
	T.LParen,
	T.Inertia,
	...LINE_END
];
const AFTER_STRATEGY = [
	T.Inertia,
	T.LParen,
	...LINE_END
];
const AFTER_FROM = [
	T.LinkPort,
	T.LinkArrow,
	T.Arrow,
	...NAMES
];
const AFTER_PORT = [
	T.LinkArrow,
	T.Arrow,
	...NAMES
];
const AFTER_TO = [
	T.LinkPort,
	T.LinkLabel,
	...LINE_END
];
const AFTER_TO_PORT = [T.LinkLabel, ...LINE_END];
const AFTER_STAGE = [
	T.At,
	T.Slash,
	T.Arrow,
	...LINE_END
];
const AFTER_BOUNDARY = [
	T.Slash,
	T.Arrow,
	...LINE_END
];
const AFTER_STAGES = [T.Arrow, ...LINE_END];
const IN_PIPELINE = [
	Kind.Newline,
	T.Component,
	T.RBrace
];
/** Inside a component's `(`: a strategy or `inertia`; after a strategy only `inertia`. */
const IN_PARENS = [T.Strategy, T.Inertia];
const INERTIA_ONLY = [T.Inertia];
const AFTER_PIPELINE_CHILD = [T.Label, ...LINE_END];
/** Tokens that cannot start or continue an unquoted name although they look like one (D423). */
const KEYWORD_PREFIX = kindSet(T.Strategy, T.WardleyBeta, T.Title, ...KEYWORD_STARTS, T.Label, T.Inertia);
/** `a`, `b` or `c`, each in backticks. */
const words = (list) => formatExpected(list.map((w) => `\`${w}\``));
/**
* Kinds a probe's cursor follows rather than extends: punctuation, arrows and ports, and a
* quoted string, which its closing quote ends.
*/
const PROBE_FOLLOWS = kindSet(T.LBracket, T.Comma, T.RBracket, T.At, T.Slash, T.LParen, T.RParen, T.Dash, T.LBrace, T.RBrace, T.Arrow, T.LinkPort, T.LinkArrow, T.String);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`wardley` (or `wardley-beta`)", [T.WardleyBeta]],
	["a statement such as `component Tea [0.5, 0.5]` or `A -> B`", KEYWORD_STARTS],
	["`title`, `accTitle:` or `accDescr`", TEXT],
	["a name such as `Tea` or `\"Hot water\"`", NAMES],
	["a decimal such as `0.5`", [T.Decimal]],
	["a whole number such as `10`", [T.Int]],
	["`[`", [T.LBracket]],
	["`,`", [T.Comma]],
	["`]`", [T.RBracket]],
	["`label [x, y]`", [T.Label]],
	["a strategy such as `(build)`", [T.LParen]],
	[words(STRATEGIES), [T.Strategy]],
	["`inertia`", [T.Inertia]],
	["`)`", [T.RParen]],
	["`-`", [T.Dash]],
	["a flow such as `+>`", [T.LinkPort]],
	["an arrow such as `->`", [T.Arrow, T.LinkArrow]],
	["a link label such as `; label`", [T.LinkLabel]],
	["`@` and a boundary", [T.At]],
	["`/` and a second name", [T.Slash]],
	["`{`", [T.LBrace]],
	["`}`", [T.RBrace]],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
/** A component inside a pipeline, for the message when the parser finds anything else. */
const PIPELINE_CHILD = "a component such as `component Kettle [0.5]`";
/**
* The probe's mode at an offset (R-LANG-7): `title`, `accTitle` or `accDescr` past the keyword
* of that statement, `string` inside a quoted name or text (closed or not), else `INITIAL`.
*/
const probeMode = /* @__PURE__ */ textProbeMode({
	texts: TEXT_STATEMENTS,
	accDescr: T.AccDescr,
	string: T.String
});
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/messages.js
/**
* The wardley parser's hints (R-ERR-2, R-ERR-5): what an error message adds after its
* `Expected …, got …` to say why and how to fix it, in Mermaid terms. Pure functions of the tokens at the
* error, so the parser keeps only the choice of which applies.
*/
/** Why a `size` value must be an integer. */
const SIZE_HINT = "a size is whole pixels, such as `size [1100, 800]`";
/** Why a `label` offset must be an integer. */
const LABEL_HINT = "a label offset is whole pixels, such as `label [-10, 5]`";
/** Why no token rule matched `text` (`next`: the character after it), or `''`. */
function characterHint(text, next) {
	if (text === ";") return "; a `; label` after a link needs text: `A -> B; label`";
	if (text.startsWith("+")) return "; a flow is `+>`, `+<`, `+<>`, or a labelled one such as `+'label'>`";
	if (text.startsWith(".") || /^[0-9]/.test(text)) return "; a coordinate is a decimal with digits on both sides of its `.`, such as `0.5`";
	if (text.charCodeAt(0) > 127) return "; an unquoted name is ASCII letters, digits, blanks, `_`, `-`, `&` and parentheses: quote other names";
	if (/[0-9]/.test(next) && text.endsWith(".")) return "; a coordinate has a digit before its `.`, such as `0.5`";
	return "";
}
/** D423: `word` (a keyword or strategy) read at the start of the unquoted name `whole`. */
function keywordHint(word, whole) {
	return `${whole === word ? `\`${word}\` is a keyword` : `\`${whole}\` starts with the keyword \`${word}\``}, and an unquoted name cannot be or start with one: quote it, as \`"${whole}"\``;
}
/** In a `component` statement, at a token of kind `k` (`next` after it), `want` expected. */
function componentHint(k, next, want) {
	if (k === T.Label && !want.includes(T.Label)) return "a component's `label [x, y]` comes before its strategy and `inertia`";
	if (k === T.LParen && next === T.Strategy && !want.includes(T.LParen)) return "the strategy comes before `inertia`";
	if (k === T.LParen || k === T.Name && want.includes(T.Strategy)) return `a strategy is ${words(STRATEGIES.map((w) => `(${w})`))}, and \`(inertia)\` may follow it`;
}
/** In a link from the name `from` (an unquoted name when `bare`), at a token of kind `k`. */
function linkHint(k, want, from, bare) {
	if (want.includes(T.Arrow) && (k === Kind.Newline || k === Kind.EOF)) {
		if (bare && /[\t ]/.test(from)) return `\`${from}\` is one name: join two names with an arrow, such as \`A -> B\` (only quoted names may go without one)`;
		return "a link joins two names, such as `A -> B`";
	}
	if ((k === T.Arrow || k === T.LinkArrow) && !want.includes(k)) return "a link has one arrow: write each link on its own line";
}
/** Inside a pipeline's braces, at a token of kind `k`. */
function pipelineHint(k, want) {
	if (k === T.Comma && want.includes(T.RBracket)) return "a pipeline component has one coordinate, its evolution (its visibility is the pipeline's): `component Kettle [0.5]`";
	if (k === T.RBrace && want.includes(Kind.Newline)) return "the `}` goes on a line of its own";
	if ((k === T.LParen || k === T.Inertia) && want.includes(Kind.Newline)) return "a pipeline component has no strategy or `inertia`";
	if (k === T.RBrace) return "a pipeline has at least one component";
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/limits.js
/** The integrator's limits on a Wardley map (R-SEC-5, #698). */
/** What each limit counts, as its message names it. */
const WHAT = {
	maxNodes: "anchors and components",
	maxEdges: "links"
};
/**
* Reports each cap once, at the first statement over it. Read from the parsed statements, in
* source order, once the parse is done (the caller keeps the diagnostics in source order).
*/
function checkLimits(statements, limits, diagnostics) {
	const count = {
		maxNodes: 0,
		maxEdges: 0
	};
	const add = (limit, range) => {
		checkLimit(diagnostics, limit, ++count[limit], limits[limit], WHAT[limit], range);
	};
	for (const s of statements) if (s.type === "Anchor" || s.type === "Component") add("maxNodes", s.range);
	else if (s.type === "Pipeline") for (const c of s.children) add("maxNodes", c.range);
	else if (s.type === "Link") add("maxEdges", s.range);
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/normalise.js
/**
* v12's builder node table (`WardleyBuilder` `addNode`, `getNode`, `resolveNodeId`): nodes by
* id in first-insertion order, a later add merging into the earlier one.
*/
var WardleyNodes = class {
	byId = /* @__PURE__ */ new Map();
	/** Label → the first node id with that label, built on the first resolve after an add. */
	byLabel;
	/**
	* v12 `addNode`: the new node's keys win (an `undefined` one too), except that the class and
	* label offsets fall back to the existing node's; the node keeps its first position.
	*/
	add(node) {
		const existing = this.byId.get(node.id) ?? {
			id: node.id,
			label: node.label,
			drawn: node.drawn,
			x: 0,
			y: 0
		};
		this.byId.set(node.id, {
			...existing,
			...node,
			className: node.className ?? existing.className,
			labelOffsetX: node.labelOffsetX ?? existing.labelOffsetX,
			labelOffsetY: node.labelOffsetY ?? existing.labelOffsetY
		});
		this.byLabel = void 0;
	}
	get(id) {
		return this.byId.get(id);
	}
	has(id) {
		return this.byId.has(id);
	}
	/** v12 `resolveNodeId`: the id if a node has it, else the first node with that label, else the name. */
	resolve(name) {
		if (this.byId.has(name)) return name;
		if (!this.byLabel) {
			const index = /* @__PURE__ */ new Map();
			for (const [id, n] of this.byId) if (!index.has(n.label)) index.set(n.label, id);
			this.byLabel = index;
		}
		return this.byLabel.get(name) ?? name;
	}
	values() {
		return this.byId.values();
	}
};
/** v12 `getFlowFromPort`. */
function portFlow(port) {
	if (port === "+<>") return "bidirectional";
	if (port === "+<") return "backward";
	if (port === "+>") return "forward";
}
/**
* v12 `extractFlowFromArrow`: the label of a `+'…'` arrow, and its flow from the `<>`, `<` or
* `>` anywhere in the arrow (the label's text included, as v12 tested the whole arrow).
*/
function arrowFlow(arrow) {
	if (!arrow?.startsWith("+")) return {};
	const q = arrow.charAt(1) === "'" ? arrow.indexOf("'", 2) : -1;
	const label = q > 0 ? arrow.slice(2, q) : void 0;
	if (arrow.includes("<>")) return {
		flow: "bidirectional",
		label
	};
	if (arrow.includes("<")) return {
		flow: "backward",
		label
	};
	if (arrow.includes(">")) return {
		flow: "forward",
		label
	};
	return { label };
}
/** The last non-empty in-text title, else the front-matter one (D218), else none. */
function titleOf({ title, titleAstId, drawnTitle, frontMatterTitle }) {
	if (title !== "") return {
		title,
		drawnTitle: drawnTitle ?? { text: title },
		...titleAstId && { titleAstId }
	};
	if (frontMatterTitle) return {
		title: frontMatterTitle,
		drawnTitle: { text: frontMatterTitle }
	};
	return {};
}
/** A name as the label rule reads it, its value trimmed as the stage label trims it. */
const trimmed = (name) => name.drawn.markdown ? name.drawn : { text: name.drawn.text.trim() };
/** A name's drawn text as written: a markdown string with its backticks again. */
const written = (label) => label.markdown ? `\`${label.text}\`` : label.text;
/**
* A stage label as the label rule reads it: `<name> / <second name>` is a markdown string only
* when both names are one; otherwise each name is drawn as written.
*/
function stageLabel({ name, secondName }) {
	const first = trimmed(name);
	if (!secondName) return first;
	const second = trimmed(secondName);
	if (first.markdown && second.markdown) return {
		text: `${first.text} / ${second.text}`,
		markdown: true
	};
	return { text: `${written(first)} / ${written(second)}` };
}
/**
* Builds the model from the statements as v12's `populateDb` did, recording the semantic
* errors and the D425/D428 warnings.
*/
var Populate = class {
	parsed;
	diagnostics;
	nodes = new WardleyNodes();
	raised = /* @__PURE__ */ new Map();
	/** A pipeline component's name → its first pipeline's parent, for the D745 warning. */
	childOf = /* @__PURE__ */ new Map();
	constructor(parsed, diagnostics) {
		this.parsed = parsed;
		this.diagnostics = diagnostics;
	}
	run() {
		const all = this.parsed.statements;
		const of = (type) => all.filter((s) => s.type === type);
		let size;
		for (const s of of("Size")) size = {
			width: s.width.value,
			height: s.height.value,
			astId: s.id
		};
		let evolution;
		for (const e of of("Evolution")) evolution = this.evolution(e);
		for (const a of of("Anchor")) this.anchor(a);
		for (const c of of("Component")) this.component(c);
		const notes = of("Note").map((n) => this.note(n));
		const pipelines = this.pipelines(of("Pipeline"));
		this.check(this.parsed.orphans);
		const read = of("Link").map((l) => this.link(l));
		const trends = this.trends(of("Evolve"));
		const box = of("Annotations")[0];
		const annotationsBox = box && {
			...this.at(box, "Annotations box"),
			astId: box.id
		};
		const annotations = of("Annotation").map((a) => this.annotation(a));
		const accelerators = [];
		const deaccelerators = [];
		for (const a of all) if (a.type === "Accelerator") accelerators.push(this.accelerator(a, "Accelerator"));
		else if (a.type === "Deaccelerator") deaccelerators.push(this.accelerator(a, "Deaccelerator"));
		this.drops(read, pipelines);
		const links = read.map((r) => r.link);
		this.flush();
		return {
			nodes: Object.freeze([...this.nodes.values()].map(freezeNode)),
			links: Object.freeze(links),
			trends: Object.freeze(trends),
			pipelines: Object.freeze(pipelines),
			notes: Object.freeze(notes),
			annotations: Object.freeze(annotations),
			...annotationsBox && { annotationsBox: Object.freeze(annotationsBox) },
			accelerators: Object.freeze(accelerators),
			deaccelerators: Object.freeze(deaccelerators),
			...evolution && { evolution },
			...size && { size: Object.freeze(size) },
			accTitle: this.parsed.accTitle,
			accDescr: this.parsed.accDescr,
			...titleOf(this.parsed)
		};
	}
	/**
	* v12 `toPercent`: a fraction up to 1, else a percentage; above 100 an error (kept as 100).
	* `astId` is the statement's, which a D428 warning names.
	*/
	percent(n, context, astId) {
		const { value, range } = n;
		const { percent, fraction, inRange } = toPercent(value);
		if (!inRange) {
			this.diagnostics.error(WARDLEY_OUT_OF_RANGE, `${context} must be between 0-1 (decimal) or 0-100 (percentage). Received: ${value}`, range);
			return percent;
		}
		if (!fraction && value < 2) this.raise(WARDLEY_COORDINATE_AMBIGUOUS, {
			message: `\`${value}\` is read as ${value} %, not as a fraction: only values up to 1 are fractions of the axis (\`1.0\` is 100 %). Write the fraction you meant, such as \`0.5\`, or a percentage of 2 or more.`,
			range,
			astId,
			also: `\`${value}\` is read as ${value} % too`
		});
		return percent;
	}
	/** v12 `toCoordinates`: `[visibility, evolution]` as `{ x: evolution, y: visibility }`. */
	at(s, context) {
		return {
			x: this.percent(s.evolution, `${context} evolution`, s.id),
			y: this.percent(s.visibility, `${context} visibility`, s.id)
		};
	}
	evolution(e) {
		const stages = e.stages.map((s) => s.secondName ? `${s.name.value.trim()} / ${s.secondName.value.trim()}` : s.name.value.trim());
		const boundaries = [];
		for (const s of e.stages) if (s.boundary) boundaries.push(s.boundary.value);
		return Object.freeze({
			stages: Object.freeze(stages),
			drawn: Object.freeze(e.stages.map(stageLabel)),
			boundaries: Object.freeze(boundaries),
			astId: e.id
		});
	}
	anchor(a) {
		const name = a.name.value;
		const { x, y } = this.at(a, `Anchor "${name}"`);
		this.nodes.add({
			id: name,
			label: name,
			drawn: a.name.drawn,
			x,
			y,
			className: "anchor",
			labelOffsetX: void 0,
			labelOffsetY: void 0,
			inertia: void 0,
			sourceStrategy: void 0
		});
	}
	component(c) {
		const name = c.name.value;
		const { x, y } = this.at(c, `Component "${name}"`);
		this.nodes.add({
			id: name,
			label: name,
			drawn: c.name.drawn,
			x,
			y,
			className: "component",
			labelOffsetX: c.label?.x,
			labelOffsetY: c.label?.y,
			inertia: c.inertia,
			sourceStrategy: c.strategy
		});
	}
	note(n) {
		return Object.freeze({
			text: n.text,
			drawn: n.drawn,
			...this.at(n, `Note "${n.text}"`),
			astId: n.id
		});
	}
	pipelines(list) {
		const byParent = /* @__PURE__ */ new Map();
		for (const p of list) {
			const parent = p.parent.value;
			const parentNode = this.nodes.get(parent);
			if (!parentNode) {
				this.diagnostics.error(WARDLEY_UNKNOWN_PARENT, `Pipeline "${parent}" must reference an existing component with coordinates.`, p.parent.range);
				this.check(p.children);
				continue;
			}
			const parentY = parentNode.y;
			const before = byParent.get(parent);
			if (before) this.raise(WARDLEY_PIPELINE_REPLACED, {
				message: `A second \`pipeline ${parent}\` replaces the first one's components, which stay on the map outside the pipeline. Write one \`pipeline ${parent} { … }\` with all its components.`,
				range: p.parent.range,
				astId: p.id,
				also: `\`pipeline ${parent}\` repeated`,
				extra: {
					info: {
						message: `the first \`pipeline ${parent}\``,
						range: before.range
					},
					astId: before.firstAstId
				}
			});
			const pipeline = {
				nodeId: parent,
				componentIds: [],
				astId: p.id,
				firstAstId: p.id,
				range: p.parent.range
			};
			if (before) {
				before.componentIds = pipeline.componentIds;
				before.astId = p.id;
			} else byParent.set(parent, pipeline);
			parentNode.isPipelineParent = true;
			const target = before ?? pipeline;
			for (const c of p.children) target.componentIds.push(this.child(parent, parentY, c));
		}
		return [...byParent.values()].map(({ nodeId, componentIds, astId }) => Object.freeze({
			nodeId,
			componentIds: Object.freeze(componentIds),
			astId
		}));
	}
	/** Adds one pipeline component at its parent's y; returns its node id. */
	child(parent, parentY, c) {
		const id = childId(parent, c.name.value);
		if (!this.childOf.has(c.name.value)) this.childOf.set(c.name.value, parent);
		const x = this.percent(c.evolution, `Pipeline component "${c.name.value}" evolution`, c.id);
		this.nodes.add({
			id,
			label: c.name.value,
			drawn: c.name.drawn,
			x,
			y: parentY,
			className: "pipeline-component",
			labelOffsetX: c.label?.x,
			labelOffsetY: c.label?.y,
			inertia: void 0,
			sourceStrategy: void 0
		});
		const child = this.nodes.get(id);
		if (child) child.inPipeline = true;
		return id;
	}
	/** Range checks of pipeline components that add no node (their parent is unknown or failed). */
	check(children) {
		for (const c of children) this.percent(c.evolution, `Pipeline component "${c.name.value}" evolution`, c.id);
	}
	link(l) {
		const arrow = l.arrow;
		const dashed = !!arrow && (arrow.includes("-.->") || arrow.includes(".-."));
		const fromArrow = arrowFlow(arrow);
		const flow = portFlow(l.fromPort) ?? portFlow(l.toPort) ?? fromArrow.flow;
		const label = fromArrow.label ?? l.linkLabel;
		const link = Object.freeze({
			source: this.nodes.resolve(l.from.value),
			target: this.nodes.resolve(l.to.value),
			dashed,
			...label !== void 0 && {
				label,
				drawn: l.drawnLabel ?? { text: label }
			},
			...flow && { flow },
			astId: l.id
		});
		const { src, view } = this.parsed;
		const quoted = arrow ? `${l.from.value} -> ${l.to.value}` : displayText(src, l.range.start, l.range.end, view).trim();
		return {
			link,
			range: l.range,
			from: l.from.value,
			to: l.to.value,
			quoted
		};
	}
	trends(list) {
		const byNode = /* @__PURE__ */ new Map();
		for (const e of list) {
			const name = e.name.value;
			const node = this.nodes.get(name);
			if (!node) {
				this.skipped(e);
				continue;
			}
			const targetX = this.percent(e.target, `Evolve target for "${name}"`, e.id);
			byNode.set(name, Object.freeze({
				nodeId: name,
				targetX,
				targetY: node.y,
				astId: e.id
			}));
		}
		return [...byNode.values()];
	}
	/**
	* D425, D745: an `evolve` naming no node is skipped. A pipeline component's name gets its own
	* warning, as it names a component that exists (v12 found a child by its id only).
	*/
	skipped(e) {
		const name = e.name.value;
		const parent = this.childOf.get(name);
		const place = {
			range: e.name.range,
			astId: e.id
		};
		if (parent === void 0) {
			this.raise(WARDLEY_UNKNOWN_TARGET, {
				...place,
				message: `\`evolve ${name}\` names no anchor or component, so it draws nothing. Name a component by its name as written.`,
				also: `\`evolve ${name}\` names no node either`
			});
			return;
		}
		this.raise(WARDLEY_EVOLVE_PIPELINE_COMPONENT, {
			...place,
			message: `\`${name}\` is a pipeline component of \`${parent}\`; it can't evolve by its name. Use its id \`${childId(parent, name)}\`.`,
			also: `\`${name}\` is a pipeline component of \`${parent}\` too; use its id \`${childId(parent, name)}\``
		});
	}
	annotation(a) {
		const n = a.number.value;
		return Object.freeze({
			number: n,
			...this.at(a, `Annotation ${n}`),
			text: a.text,
			drawn: a.drawn,
			astId: a.id
		});
	}
	accelerator(a, context) {
		const name = a.name.value;
		return Object.freeze({
			name,
			drawn: a.name.drawn,
			...this.at(a, `${context} "${name}"`),
			astId: a.id
		});
	}
	/**
	* D425: a link not drawn because an end names no node, because it links a node to itself, or
	* because its ends are at the same place (v12 drew NaN; #490). Parents whose pipeline moves
	* them are left out of the last: their place is the layout's, which raises the warning when
	* none is raised here.
	*/
	drops(links, pipelines) {
		const moved = new Set(pipelines.filter((p) => p.componentIds.length > 0).map((p) => p.nodeId));
		const children = new Map(pipelines.map((p) => [p.nodeId, new Set(p.componentIds)]));
		const together = (a, b) => {
			const s = this.nodes.get(a);
			const t = this.nodes.get(b);
			if (!s || !t || moved.has(a) || moved.has(b) || children.get(b)?.has(a)) return false;
			return s.x === t.x && s.y === t.y;
		};
		for (const { link, range, from, to, quoted } of links) {
			const unknown = [];
			if (!this.nodes.has(link.source)) unknown.push(code(from));
			if (!this.nodes.has(link.target) && to !== from) unknown.push(code(to));
			let why;
			if (unknown.length > 0) why = `${unknown.join(" and ")} ${unknown.length > 1 ? "name" : "names"} no anchor or component`;
			else if (link.source === link.target) why = `it links ${code(from)} to itself`;
			else if (together(link.source, link.target)) why = `${code(from)} and ${code(to)} are at the same place`;
			if (!why) continue;
			this.raise(WARDLEY_LINK_DROPPED, {
				message: `The link ${code(quoted)} is not drawn: ${why}.`,
				range,
				astId: link.astId,
				also: `the link ${code(quoted)} is not drawn either: ${why}`
			});
		}
	}
	/** Record a place for the warning of `code`. */
	raise(code, place) {
		const list = this.raised.get(code);
		if (list) list.push(place);
		else this.raised.set(code, [place]);
	}
	/**
	* One warning per kind (D425, D428): at its first place in the text, the others in
	* `related`. v12's categories are not in source order, so the places are sorted first. The
	* warning also names the AST ids of its places, in the same order and each once, which
	* `render()` reports (`Warning.astIds`; it keeps no ranges).
	*/
	flush() {
		for (const [code, list] of this.raised) {
			list.sort((a, b) => a.range.start - b.range.start);
			const [first, ...rest] = list;
			if (!first) continue;
			const related = [];
			const ids = [first.astId];
			for (const r of list) {
				if (!r.extra) continue;
				related.push(r.extra.info);
				ids.push(r.extra.astId);
			}
			for (const r of rest) {
				related.push({
					message: r.also,
					range: r.range
				});
				ids.push(r.astId);
			}
			const d = this.diagnostics.warning(code, first.message, first.range, related.length > 0 ? { related } : void 0);
			const astIds = [...new Set(ids.filter((id) => id !== ""))];
			Object.assign(d, { astIds });
		}
	}
};
function freezeNode(n) {
	const node = {
		id: n.id,
		label: n.label,
		drawn: n.drawn,
		x: n.x,
		y: n.y,
		className: n.className ?? "component",
		...n.labelOffsetX !== void 0 && { labelOffsetX: n.labelOffsetX },
		...n.labelOffsetY !== void 0 && { labelOffsetY: n.labelOffsetY },
		inertia: n.inertia === true,
		...n.sourceStrategy && { sourceStrategy: n.sourceStrategy },
		inPipeline: n.inPipeline === true,
		isPipelineParent: n.isPipelineParent === true,
		astId: astName("node", n.id)
	};
	return Object.freeze(node);
}
/** The model of the parsed statements, as v12 populated its builder. */
function normalise(parsed, diagnostics) {
	checkLimits(parsed.statements, parsed.limits, diagnostics);
	return new Populate(parsed, diagnostics).run();
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/symbols.js
/** Keep the occurrences that name a node, each pipeline component id split in two. */
function resolveSymbols({ symbols, src, defined, statements }) {
	const ids = pipelineChildIds(statements);
	const { topLevel, idOnly } = idReferences(statements);
	const out = [];
	for (const s of symbols) {
		const names = idOnly.has(s.range.start) ? topLevel : defined;
		if (!ids.has(s.name)) {
			if (names.has(s.name)) out.push(s);
			continue;
		}
		const { start, end } = s.range;
		const at = end - start === s.name.length ? start : start + 1;
		if (src.slice(at, at + s.name.length) !== s.name) continue;
		for (const part of parts(s.name, at, ids, names)) out.push(part);
	}
	symbols.length = 0;
	for (const s of out) symbols.push(s);
}
/** Each pipeline component's node id, with its parent's name and its own (the first wins). */
function pipelineChildIds(statements) {
	const out = /* @__PURE__ */ new Map();
	for (const n of statements) {
		if (n.type !== "Pipeline") continue;
		for (const c of n.children) {
			const id = childId(n.parent.value, c.name.value);
			if (!out.has(id)) out.set(id, [n.parent.value, c.name.value]);
		}
	}
	return out;
}
/**
* The names anchors and components declare outside pipelines, and where a name is read as a
* node id only: the starts of the names after `pipeline`.
*/
function idReferences(statements) {
	const topLevel = /* @__PURE__ */ new Set();
	const idOnly = /* @__PURE__ */ new Set();
	for (const n of statements) if (n.type === "Anchor" || n.type === "Component") topLevel.add(n.name.value);
	else if (n.type === "Pipeline") idOnly.add(n.parent.range.start);
	return {
		topLevel,
		idOnly
	};
}
/**
* The references in the name `name` written at `at`: itself when a node declares it, or its
* parent's and component's names when it is a pipeline component's id (the parent may be one
* too); none when it names no node.
*/
function parts(name, at, ids, defined) {
	const ref = (n, from) => ({
		name: n,
		kind: "node",
		range: {
			start: from,
			end: from + n.length
		},
		role: "ref"
	});
	const split = ids.get(name);
	if (!split) return defined.has(name) ? [ref(name, at)] : [];
	const [parent, child] = split;
	const head = parts(parent, at, ids, defined);
	return head.length === 0 ? [] : [...head, ref(child, at + parent.length + 1)];
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/parser.js
/**
* Wardley parser: recursive descent over the significant {@link lex} tokens (gated against
* v12's Langium lexer, #487), producing a {@link WardleyModel}, the typed AST, symbols,
* statement spans and diagnostics (DESIGN §4.2).
*
* The grammar is v12's `wardley.langium` (with `common.langium`), ported rule for rule (below);
* `grammar/wardley.ebnf` is the normative form, so it accepts and rejects what v12's parser
* does. The model is then built as v12's `populateDb` built it ({@link normalise}); v12's
* thrown errors are error diagnostics with its messages (R-PARSE-4). Unlike v12 the parser
* does not stop at the first error: it reports it, skips to the next line break and carries
* on; a pipeline's braces are a block it recovers inside, so one error in it gives one
* diagnostic.
*/
/** Parse a Wardley map. Never throws: problems are error diagnostics. */
function parseWardley(src, options = {}) {
	return new WardleyParser(src, options).parse();
}
const GRAMMAR = {
	lex,
	trivia: WARDLEY_TRIVIA,
	probeFollows: PROBE_FOLLOWS,
	probeMode
};
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var WardleyParser = class extends RuleParser {
	opts;
	/** The first token of the statement being read (for D423's glued-keyword hint). */
	stmt = 0;
	/** Past the header: the statements have begun. */
	started = false;
	/** Inside a pipeline's `{ … }` (for the messages). */
	inPipeline = false;
	/**
	* An `accDescr {` with no `}`: v12 read its lines as statements. Recovery skips them, up to
	* a line that starts with a keyword.
	*/
	description = false;
	children = [];
	/** Components of pipelines whose name failed: no node, their values still checked. */
	orphans = [];
	/** Notes so far, for `note:k`. */
	notes = 0;
	/** Names that have a `node` definition so far (D427: the first one defines). */
	defined = /* @__PURE__ */ new Set();
	/** The last in-text value of each (v12's Langium assignments: the last one wins). */
	texts = {
		title: "",
		accTitle: "",
		accDescr: ""
	};
	titleAstId;
	/** The last in-text title as the label rule reads it. */
	drawnTitle;
	constructor(src, opts) {
		const given = opts.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, opts.probe);
		this.opts = opts;
	}
	parse() {
		this.statement(() => this.header());
		this.document();
		this.unresolved();
		return this.finishModel(this.model(), this.children, this.opts);
	}
	/**
	* A token's display text: as v12's lexer read it (removed spans dropped), with v12's `#name;`
	* codes as the characters v12 drew (`displayText`).
	*/
	displayed(j = this.i) {
		return this.readToken(j, displayText);
	}
	/**
	* A token's text as v12's lexer read it, with v12's `#name;` codes as character references:
	* what the label rule reads where the token is drawn (#1368).
	*/
	cooked(j = this.i) {
		return this.raw(j);
	}
	/** A quoted string token as the label rule reads it (`quotedLabel`). */
	quoted(j) {
		return quotedLabel(this.cooked(j), this.src.charAt(this.range(j).start));
	}
	/** Whether the current token is `kind` (tested for `kinds`, what may come here); consume it if so. */
	accept(kind, kinds) {
		this.tested(kinds);
		if (this.kind() !== kind) return false;
		this.i++;
		return true;
	}
	/** `Name: STRING | ID | NAME_WITH_SPACES`, converted. */
	name() {
		this.tested(NAMES);
		const k = this.kind();
		if (NAME_SET[k] !== 1) this.fail(NAMES);
		const j = this.i++;
		const range = this.range(j);
		const shown = this.displayed(j);
		if (k === T.String) return {
			value: stringValue(shown),
			range,
			drawn: this.quoted(j)
		};
		return {
			value: shown,
			range,
			drawn: { text: this.cooked(j) }
		};
	}
	/** A token of `kind` (a decimal or an integer) as a number. */
	number(kind, hint) {
		const j = this.expect(kind, hint);
		return {
			value: Number(this.displayed(j)),
			range: this.range(j)
		};
	}
	/** `CoordinateValue: WARDLEY_NUMBER | INT`. */
	coordinate() {
		this.tested(COORDINATE);
		const k = this.kind();
		if (k !== T.Decimal && k !== T.Int) this.fail(COORDINATE);
		return {
			value: Number(this.displayed(this.i)),
			range: this.range(this.i++)
		};
	}
	/** `"[" WN "," WN "]"`: `[visibility, evolution]`. */
	coordinates() {
		this.expect(T.LBracket);
		const visibility = this.number(T.Decimal);
		this.expect(T.Comma);
		const evolution = this.number(T.Decimal);
		this.expect(T.RBracket);
		return {
			visibility,
			evolution
		};
	}
	/** `EOL: NEWLINE+ | EOF` (the document loop takes the line breaks after the first). */
	eol(next = LINE_END, hint) {
		this.tested(next);
		const k = this.kind();
		if (k === Kind.EOF) return;
		if (k !== Kind.Newline) this.fail(next, hint);
		this.i++;
	}
	/** The end of the last token read. */
	end() {
		return this.t.end[this.i - 1] ?? 0;
	}
	/** How an error message names the token at `j`. */
	found(j = this.i) {
		return foundText(this.kind(j), this.displayed(j));
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint, names = EXPECTED.names(want)) {
		if (this.kind() === Kind.Error) this.badCharacters(this.range());
		this.accessibilityName();
		this.report(want, hint, names);
		throw STOP;
	}
	/** Record `Expected …, got …` at the current token (and go on). */
	report(want, hint, names = EXPECTED.names(want)) {
		const why = hint ?? this.explain(want);
		const message = `Expected ${formatExpected(names)}, got ${this.found()}${why ? `; ${why}` : ""}.`;
		this.st.diagnostics.error("UNEXPECTED", message, this.range(), { expected: names });
	}
	/** Text no token rule matched: an unclosed string, or stray characters. */
	badCharacters(where) {
		const { st } = this;
		const text = this.displayed();
		if (text.startsWith("\"") || text.startsWith("'")) {
			const q = text[0] ?? "\"";
			st.diagnostics.error("UNCLOSED_STRING", `Unclosed quote: the \`${q}\` has no closing \`${q}\`. Add \`${q}\` after the text.`, where, { expected: [`\`${q}\``] });
			throw STOP;
		}
		const shown = text.length > 24 ? `${text.slice(0, 24)}…` : text;
		const why = characterHint(text, this.src.charAt(where.end));
		st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${why}.`, where);
		throw STOP;
	}
	/**
	* A statement that starts with `accDescr` or `accTitle` read as a name (no `:` after it, or
	* an `accDescr {` with no `}`): v12's lexer then has no accessibility token, and the parser
	* reads the start of a link.
	*/
	accessibilityName() {
		if (!this.started || this.kind(this.stmt) !== T.Id || this.i > this.stmt + 1) return;
		const word = this.displayed(this.stmt);
		if (word !== "accDescr" && word !== "accTitle") return;
		const where = this.range(this.stmt);
		const block = word === "accDescr" && this.kind(this.stmt + 1) === T.LBrace;
		if (block) this.description = true;
		accessibilityAsName(this.st.diagnostics, word, block, where);
		throw STOP;
	}
	explain(want) {
		const k = this.kind();
		const wantsName = want.some((w) => NAME_SET[w] === 1);
		if (wantsName && KEYWORD_PREFIX[k] === 1) return this.keywordName(this.i);
		if (wantsName && k === T.Int && this.glued(this.i) && NAME_SET[this.kind(this.i + 1)] === 1) {
			const whole = this.displayed() + this.displayed(this.i + 1);
			return `\`${whole}\` starts with a digit, and an unquoted name cannot: quote it, as \`"${whole}"\``;
		}
		const s = this.stmt;
		if (KEYWORD_PREFIX[this.kind(s)] === 1 && NAME_SET[this.kind(s + 1)] === 1 && this.glued(s) && this.i <= s + 2) return this.keywordName(s);
		if (want.includes(T.Decimal) && !want.includes(T.Int) && k === T.Int) return "a coordinate is a decimal with a `.`, such as `0.5`: write `1.0` for 1 and `0.0` for 0";
		if (want.includes(T.Int) && !want.includes(T.Decimal) && k === T.Decimal) return "this is a whole number, without a `.`";
		if (k === T.WardleyBeta) return "a map has one `wardley` (or `wardley-beta`), at its start";
		if (this.inPipeline) return pipelineHint(k, want);
		if (want.includes(Kind.Newline) && KEYWORD_LINE[k] === 1) return "each statement goes on a line of its own";
		const statement = this.kind(s);
		if (statement === T.Component) return componentHint(k, this.kind(this.i + 1), want);
		if (NAME_SET[statement] === 1) return linkHint(k, want, this.displayed(s), statement === T.Name);
		if (k === T.RBrace) return "this `}` closes no pipeline";
	}
	/** Whether the token at `j` ends where the next one starts. */
	glued(j) {
		return (this.t.end[j] ?? 0) === (this.t.start[j + 1] ?? -1);
	}
	/** The keyword a keyword-like token starts with (`title` for a title's whole line). */
	keywordOf(j) {
		const text = this.displayed(j);
		return this.kind(j) === T.Title ? "title" : text;
	}
	/** D423: v12 reads a keyword or strategy at the start of an unquoted name. */
	keywordName(j) {
		const word = this.keywordOf(j);
		let whole = word;
		if (this.kind(j) !== T.Title) for (let n = j; this.glued(n) && NAME_SET[this.kind(n + 1)] === 1; n++) whole += this.displayed(n + 1);
		else {
			const m = /^title[\t ]+([^\t [\]]*)/.exec(this.displayed(j));
			if (m?.[1]) whole = `title ${m[1]}`;
		}
		return keywordHint(word, whole);
	}
	/**
	* Skip to the next line break after an error (R-PARSE-4). After an error at a line end, skip
	* the next line too unless it starts a statement (it is the rest of the one cut short). After
	* an unclosed `accDescr {`, skip to a line that starts with a keyword (the description's
	* lines are text, not links).
	*/
	recover() {
		this.probe?.freeze();
		let continued = this.kind() === Kind.Newline;
		const description = this.description;
		this.description = false;
		for (;;) {
			const k = this.kind();
			if (k === Kind.EOF) return;
			if (k === Kind.Newline) {
				const j = this.lineStart(this.i);
				const next = this.kind(j);
				if (description ? KEYWORD_LINE[next] === 1 : !continued || STARTS_SET[next] === 1) return;
				continued = false;
				this.i = j;
				continue;
			}
			this.i++;
		}
	}
	/** Run one statement's rule from the current token; a failure inside it recovers. */
	statement(rule) {
		this.stmt = this.i;
		super.statement(rule);
	}
	/** `NEWLINE* ("wardley" | "wardley-beta")` */
	header() {
		this.skipNewlines(HEAD);
		const k = this.kind();
		if (k !== T.WardleyBeta) {
			const hint = (k === T.Name ? this.displayed() : "").toLowerCase().startsWith("wardley") ? "a Wardley map starts with `wardley` (or `wardley-beta`), in lower case" : "a Wardley map starts with `wardley` (or `wardley-beta`)";
			this.fail([T.WardleyBeta], hint);
		}
		const range = this.range(this.i++);
		this.st.statement("header", range);
		this.children.push({
			id: "wardley",
			type: "Header",
			range
		});
	}
	/** `(NEWLINE | TitleAndAccessibilities | Statement)* EOF` */
	document() {
		this.started = true;
		this.eachLine(DOC, (k) => this.dispatch(k));
	}
	dispatch(k) {
		if (TEXT.includes(k)) this.text(k);
		else if (k === T.Size) this.size();
		else if (k === T.Evolution) this.evolution();
		else if (k === T.Anchor) this.anchor();
		else if (k === T.Component) this.component();
		else if (k === T.Evolve) this.evolve();
		else if (k === T.Pipeline) this.pipeline();
		else if (k === T.Note) this.note();
		else if (k === T.Annotations) this.annotations();
		else if (k === T.Annotation) this.annotation();
		else if (k === T.Accelerator || k === T.Deaccelerator) this.accelerator(k);
		else if (NAME_SET[k] === 1) this.link();
		else this.fail(DOC);
	}
	/** Record a finished statement: its node, its span. */
	done(node, kind) {
		this.children.push(node);
		this.st.statement(kind, node.range);
	}
	/** A node name's symbol (D427): the first anchor or component of a name defines it. */
	define(name) {
		const def = !this.defined.has(name.value);
		this.defined.add(name.value);
		this.st.symbol(name.value, "node", name.range, def ? "def" : "ref");
	}
	/** A name that refers to a node (links, `evolve`, `pipeline`, (de)accelerators). */
	refer(name) {
		this.st.symbol(name.value, "node", name.range, "ref");
	}
	/** `Size: "size" "[" INT "," INT "]" EOL` */
	size() {
		const start = this.range(this.i++).start;
		this.expect(T.LBracket);
		const width = this.number(T.Int, SIZE_HINT);
		this.expect(T.Comma);
		const height = this.number(T.Int, SIZE_HINT);
		this.expect(T.RBracket);
		const range = {
			start,
			end: this.end()
		};
		this.eol();
		this.done({
			id: this.id("size"),
			type: "Size",
			range,
			width,
			height
		}, "size");
	}
	/** `Evolution: "evolution" Stage ("->" Stage)+ EOL` */
	evolution() {
		const start = this.range(this.i++).start;
		const stages = [this.stage()];
		this.expect(T.Arrow, "an evolution has at least two stages, joined by `->`");
		stages.push(this.stage());
		while (this.accept(T.Arrow, AFTER_STAGES)) stages.push(this.stage());
		const range = {
			start,
			end: this.end()
		};
		this.eol();
		this.done({
			id: this.id("evolution"),
			type: "Evolution",
			range,
			stages
		}, "evolution");
	}
	/** `Stage: Name ("@" WARDLEY_NUMBER)? ("/" Name)?` */
	stage() {
		const stage = { name: this.name() };
		if (this.accept(T.At, AFTER_STAGE)) stage.boundary = this.number(T.Decimal);
		if (this.accept(T.Slash, stage.boundary ? AFTER_BOUNDARY : AFTER_STAGE)) stage.secondName = this.name();
		return stage;
	}
	/** `Anchor: "anchor" Name "[" WN "," WN "]" EOL` */
	anchor() {
		const start = this.range(this.i++).start;
		const name = this.name();
		const at = this.coordinates();
		const range = {
			start,
			end: this.end()
		};
		this.eol(LINE_END, this.kind() === T.Label ? "an anchor has no `label`" : void 0);
		this.define(name);
		const id = this.id(astName("node", name.value));
		this.done({
			id,
			type: "Anchor",
			range,
			name,
			...at
		}, "anchor");
	}
	/** `Label: "label" "[" "-"? INT "," "-"? INT "]"` */
	labelOffset() {
		const start = this.range(this.i++).start;
		this.expect(T.LBracket);
		const sx = this.accept(T.Dash, [T.Dash, T.Int]) ? -1 : 1;
		const x = this.number(T.Int, LABEL_HINT);
		this.expect(T.Comma);
		const sy = this.accept(T.Dash, [T.Dash, T.Int]) ? -1 : 1;
		const y = this.number(T.Int, LABEL_HINT);
		this.expect(T.RBracket);
		return {
			x: sx * x.value,
			y: sy * y.value,
			range: {
				start,
				end: this.end()
			}
		};
	}
	/** Component: `component` Name, coordinates, then label, strategy and inertia, each optional. */
	component() {
		const start = this.range(this.i++).start;
		const name = this.name();
		const at = this.coordinates();
		const node = {
			id: "",
			type: "Component",
			range: {
				start,
				end: 0
			},
			name,
			...at,
			inertia: false
		};
		this.tested(AFTER_COORDINATES);
		if (this.kind() === T.Label) node.label = this.labelOffset();
		this.tested(node.label ? AFTER_LABEL : AFTER_COORDINATES);
		if (this.kind() === T.LParen) this.tested(IN_PARENS, this.i + 1);
		if (this.kind() === T.LParen && this.kind(this.i + 1) === T.Strategy) {
			this.i++;
			node.strategy = this.displayed(this.i++);
			this.expect(T.RParen);
			this.tested(AFTER_STRATEGY);
			if (this.kind() === T.LParen) this.tested(INERTIA_ONLY, this.i + 1);
		}
		if (this.kind() === T.Inertia) {
			this.i++;
			node.inertia = true;
		} else if (this.kind() === T.LParen && this.kind(this.i + 1) === T.Inertia) {
			this.i += 2;
			this.expect(T.RParen);
			node.inertia = true;
		}
		node.range.end = this.end();
		this.eol(this.afterComponent(node));
		this.define(name);
		node.id = this.id(astName("node", name.value));
		this.done(node, "component");
	}
	/** What may follow a component's last part (the probe's list, and the message's). */
	afterComponent(node) {
		if (node.inertia) return LINE_END;
		if (node.strategy) return AFTER_STRATEGY;
		return node.label ? AFTER_LABEL : AFTER_COORDINATES;
	}
	/** `Link: Name LINK_PORT? (LINK_ARROW | ARROW)? Name LINK_PORT? LINK_LABEL? EOL` */
	link() {
		const from = this.name();
		const node = {
			id: "",
			type: "Link",
			range: {
				start: from.range.start,
				end: 0
			},
			from,
			to: from
		};
		this.tested(AFTER_FROM);
		if (this.kind() === T.LinkPort) node.fromPort = this.displayed(this.i++);
		this.tested(node.fromPort ? AFTER_PORT : AFTER_FROM);
		let arrow;
		if (this.kind() === T.LinkArrow || this.kind() === T.Arrow) {
			arrow = this.i++;
			node.arrow = this.displayed(arrow);
		}
		if (node.arrow) this.tested(NAMES);
		if (NAME_SET[this.kind()] !== 1) {
			if (node.arrow) this.fail(NAMES);
			this.fail(node.fromPort ? AFTER_PORT : AFTER_FROM);
		}
		node.to = this.name();
		this.tested(AFTER_TO);
		if (this.kind() === T.LinkPort) node.toPort = this.displayed(this.i++);
		this.tested(node.toPort ? AFTER_TO_PORT : AFTER_TO);
		if (this.kind() === T.LinkLabel) node.linkLabel = linkLabelValue(this.displayed(this.i++));
		this.drawnLinkLabel(node, arrow);
		node.range.end = this.end();
		if (node.linkLabel !== void 0) this.eol();
		else this.eol(node.toPort ? AFTER_TO_PORT : AFTER_TO);
		this.refer(node.from);
		this.refer(node.to);
		node.id = this.id(linkName(from.value, node.to.value));
		this.done(node, "link");
	}
	/**
	* A link's drawn label as the label rule reads it: the arrow's `+'…'`, else the `; label`
	* (the token just read), as `normalise` picks the label.
	*/
	drawnLinkLabel(node, arrow) {
		const label = (arrow === void 0 ? void 0 : arrowFlow(this.cooked(arrow)).label) ?? (node.linkLabel === void 0 ? void 0 : linkLabelValue(this.cooked(this.i - 1)));
		if (label !== void 0) node.drawnLabel = { text: label };
	}
	/** `Evolve: "evolve" Name WARDLEY_NUMBER EOL` */
	evolve() {
		const start = this.range(this.i++).start;
		const name = this.name();
		const target = this.number(T.Decimal);
		const range = {
			start,
			end: this.end()
		};
		this.eol();
		this.refer(name);
		this.done({
			id: this.id(astName("evolve", name.value)),
			type: "Evolve",
			range,
			name,
			target
		}, "evolve");
	}
	/**
	* `Pipeline: "pipeline" Name "{" NEWLINE+ PipelineComponent+ "}" EOL`. A header that fails
	* still opens the block when its line (or the next line's start) has the `{`, so the
	* components and the `}` are read as the block's (pitfall 8). Inside, an error skips its line;
	* a `}` on it closes the block. A line that starts another statement ends an unclosed block.
	*/
	pipeline() {
		const keyword = this.range(this.i++);
		let parent;
		let brace;
		try {
			parent = this.name();
			this.tested([T.LBrace]);
			if (this.kind() !== T.LBrace) {
				const next = this.lineStart(this.i);
				const hint = this.kind() === Kind.Newline && this.kind(next) === T.LBrace ? "a pipeline's `{` goes on the line of its name" : void 0;
				this.fail([T.LBrace], hint);
			}
			brace = this.range(this.i++);
			this.tested(LINE_END);
			if (this.kind() !== Kind.EOF) this.expect(Kind.Newline, "the components of a pipeline start on the line after its `{`");
		} catch (error) {
			if (error !== STOP) throw error;
			this.probe?.freeze();
			brace ??= this.openBrace();
			if (!brace) {
				this.recover();
				return;
			}
			this.skipLine();
		}
		if (parent) this.refer(parent);
		const span = this.st.beginStatement("pipeline", keyword.start);
		const body = this.pipelineBody(parent, brace);
		this.st.endStatement(span, body.end);
		if (!parent) this.orphans.push(...body.children);
		else this.children.push({
			id: this.id(astName("pipeline", parent.value)),
			type: "Pipeline",
			range: {
				start: keyword.start,
				end: body.end
			},
			parent,
			children: body.children
		});
		if (body.closed) this.eol(LINE_END, "the `}` of a pipeline ends its line");
	}
	/**
	* The components of a pipeline and its `}`. `closed`: the cursor is after the `}` (its line
	* end comes next); otherwise the `}` was on a line an error skipped, or there is none (an
	* error says so). `end` is where the block ends.
	*/
	pipelineBody(parent, brace) {
		const children = [];
		let failed = false;
		let end = brace.end;
		this.inPipeline = true;
		try {
			for (;;) {
				this.skipNewlines(IN_PIPELINE);
				const k = this.kind();
				if (k === T.RBrace) {
					if (children.length === 0 && !failed) this.report([T.Component], void 0, [PIPELINE_CHILD]);
					end = this.range(this.i++).end;
					return {
						children,
						closed: true,
						end
					};
				}
				if (k === Kind.EOF || STARTS_SET[k] === 1 && k !== T.Component) {
					this.unclosed(parent, brace);
					return {
						children,
						closed: false,
						end
					};
				}
				this.stmt = this.i;
				try {
					if (k !== T.Component) this.fail([T.Component, T.RBrace], void 0, [PIPELINE_CHILD, "`}`"]);
					children.push(this.pipelineComponent(parent));
					end = this.end();
				} catch (error) {
					if (error !== STOP) throw error;
					this.probe?.freeze();
					failed = true;
					const closed = this.skipLine();
					end = this.end();
					if (closed) return {
						children,
						closed: false,
						end
					};
				}
			}
		} finally {
			this.inPipeline = false;
		}
	}
	/** `PipelineComponent: "component" Name "[" WARDLEY_NUMBER "]" Label? EOL` */
	pipelineComponent(parent) {
		const start = this.range(this.i++).start;
		const name = this.name();
		this.expect(T.LBracket);
		const evolution = this.number(T.Decimal);
		this.expect(T.RBracket);
		this.tested(AFTER_PIPELINE_CHILD);
		const label = this.kind() === T.Label ? this.labelOffset() : void 0;
		const range = {
			start,
			end: this.end()
		};
		this.tested(LINE_END);
		if (this.kind() !== Kind.EOF) this.expect(Kind.Newline);
		this.define(name);
		this.st.statement("component", range);
		const node = {
			id: parent ? this.id(astName("node", childId(parent.value, name.value))) : "",
			type: "PipelineComponent",
			range,
			name,
			evolution
		};
		if (label) node.label = label;
		return node;
	}
	/** The token index of the first token of the line after `j`'s line breaks. */
	lineStart(j) {
		let n = j;
		while (this.kind(n) === Kind.Newline) n++;
		return n;
	}
	/**
	* After a failed pipeline header: the `{` later on its line, or at the start of the next
	* line, with the cursor after it; undefined (cursor unmoved) when there is none.
	*/
	openBrace() {
		let j = this.i;
		while (this.kind(j) !== Kind.Newline && this.kind(j) !== Kind.EOF && this.kind(j) !== T.LBrace) j++;
		if (this.kind(j) !== T.LBrace) j = this.lineStart(j);
		if (this.kind(j) !== T.LBrace) return void 0;
		this.i = j + 1;
		return this.range(j);
	}
	/** Skip to the line break that ends the current line; whether a `}` was skipped. */
	skipLine() {
		let brace = false;
		for (;;) {
			const k = this.kind();
			if (k === Kind.Newline || k === Kind.EOF) return brace;
			if (k === T.RBrace) brace = true;
			this.i++;
		}
	}
	/** A pipeline's `{` with no `}` before the end or before a line that starts a statement. */
	unclosed(parent, brace) {
		const of = parent ? ` of \`pipeline ${parent.value}\`` : "";
		const atEnd = this.kind() === Kind.EOF;
		this.st.diagnostics.error("UNCLOSED_PIPELINE", `Unclosed pipeline: the \`{\`${of} has no \`}\`. Add a line with \`}\` after its components.`, brace, {
			expected: ["`}`"],
			related: [atEnd ? eofRelated(this.src, this.range()) : {
				message: "The next statement starts here.",
				range: this.range()
			}]
		});
	}
	/** `Note: "note" STRING "[" WN "," WN "]" EOL` */
	note() {
		const start = this.range(this.i++).start;
		this.tested([T.String]);
		if (this.kind() !== T.String) this.fail([T.String], void 0, ["a text in quotes, such as `\"Note\"`"]);
		const drawn = this.quoted(this.i);
		const text = stringValue(this.displayed(this.i++));
		const at = this.coordinates();
		const range = {
			start,
			end: this.end()
		};
		this.eol();
		this.done({
			id: `note:${++this.notes}`,
			type: "Note",
			range,
			text,
			drawn,
			...at
		}, "note");
	}
	/** `Annotations: "annotations" "[" C "," C "]" EOL` */
	annotations() {
		const start = this.range(this.i++).start;
		this.expect(T.LBracket);
		const visibility = this.coordinate();
		this.expect(T.Comma);
		const evolution = this.coordinate();
		this.expect(T.RBracket);
		const range = {
			start,
			end: this.end()
		};
		this.eol();
		this.done({
			id: this.id("annotations"),
			type: "Annotations",
			range,
			visibility,
			evolution
		}, "annotations");
	}
	/** `Annotation: "annotation" INT "," "[" C "," C "]" STRING EOL` */
	annotation() {
		const start = this.range(this.i++).start;
		const number = this.number(T.Int, "an annotation has a whole number, such as `annotation 1, [0.5, 0.5] \"Text\"`");
		this.expect(T.Comma);
		this.expect(T.LBracket);
		const visibility = this.coordinate();
		this.expect(T.Comma);
		const evolution = this.coordinate();
		this.expect(T.RBracket);
		this.tested([T.String]);
		if (this.kind() !== T.String) this.fail([T.String], void 0, ["a text in quotes, such as `\"Annotation\"`"]);
		const drawn = this.quoted(this.i);
		const text = stringValue(this.displayed(this.i++));
		const range = {
			start,
			end: this.end()
		};
		this.eol();
		const id = this.id(astName("annotation", String(number.value)));
		this.done({
			id,
			type: "Annotation",
			range,
			number,
			visibility,
			evolution,
			text,
			drawn
		}, "annotation");
	}
	/** `(Accelerator | Deaccelerator): kw Name "[" WN "," WN "]" EOL` */
	accelerator(k) {
		const start = this.range(this.i++).start;
		const name = this.name();
		const at = this.coordinates();
		const range = {
			start,
			end: this.end()
		};
		this.eol();
		const type = k === T.Accelerator ? "Accelerator" : "Deaccelerator";
		const word = k === T.Accelerator ? "accelerator" : "deaccelerator";
		this.refer(name);
		this.done({
			id: this.id(astName(word, name.value)),
			type,
			range,
			name,
			...at
		}, word);
	}
	/** `(ACC_DESCR | ACC_TITLE | TITLE) EOL` */
	text(k) {
		const j = this.i++;
		const { type, word } = TEXT_STATEMENTS[k] ?? TITLE_STATEMENT;
		const range = this.range(j);
		const text = this.texts[word] = textValue(type, this.displayed(j));
		const id = this.id(word);
		if (type === "Title") {
			this.titleAstId = id;
			this.drawnTitle = { text: textValue(type, this.cooked(j)) };
		}
		this.eol(LINE_END, "`title`, `accTitle` and `accDescr` end their line");
		this.done({
			id,
			type,
			range,
			text
		}, word);
	}
	/** D427, after the parse: a node declared after a link still resolves it (`symbols.ts`). */
	unresolved() {
		const { symbols } = this.st;
		resolveSymbols({
			symbols,
			src: this.src,
			defined: this.defined,
			statements: this.children
		});
	}
	model() {
		const { diagnostics } = this.st;
		const resolved = normalise({
			src: this.src,
			view: this.view,
			statements: this.children,
			orphans: this.orphans,
			title: this.texts.title,
			titleAstId: this.titleAstId,
			drawnTitle: this.drawnTitle,
			accTitle: this.texts.accTitle,
			accDescr: this.texts.accDescr,
			frontMatterTitle: this.pre.frontMatter?.title,
			limits: this.opts
		}, diagnostics);
		diagnostics.list.sort((x, y) => x.range.start - y.range.start);
		const warnings = diagnostics.list.filter((d) => d.severity === "warning");
		return Object.freeze({
			...resolved,
			warnings: Object.freeze(warnings)
		});
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/parser/detect.js
/**
* Wardley detection (`/^\s*wardley(?:-beta|(?![\w-]))/i`, D946): after the front matter, with
* directives and `%%` comments removed. Bare `wardley` requires a word/hyphen boundary so
* `wardleyx` is not detected; `wardley-beta` keeps v12's unguarded prefix match
* (`wardley-betaA -> B` is valid v12 syntax, and `wardley-betax` is detected and rejected by the
* parser). The test ignores case and the grammar does not, so `Wardley` and `Wardley-Beta` are
* rejected by the parser.
*/
const HEADER_BETA = "wardley-beta";
const HEADER = "wardley";
const LOWER_Z = 122;
/** Lower case minus upper case, for ASCII letters. */
const CASE_BIT = 32;
const WORD_OR_DASH = /[\w-]/;
function startsWithIgnoringCase(src, at, word) {
	for (let i = 0; i < word.length; i++) {
		const c = src.charCodeAt(at + i);
		const h = word.charCodeAt(i);
		if (c !== h && !(h >= 97 && h <= LOWER_Z && c === h - CASE_BIT)) return false;
	}
	return true;
}
function detectWardley(src, pre = preprocess(src)) {
	const at = diagramStart(src, pre);
	if (startsWithIgnoringCase(src, at, HEADER_BETA)) return true;
	return startsWithIgnoringCase(src, at, HEADER) && !WORD_OR_DASH.test(src.charAt(at + 7));
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/render/paint.js
/**
* v12's literals (`wardleyRenderer.ts`), kept by D426: the strategy overlays, the build
* overlay's stroke, the market circles and the (de)accelerators' fill.
*/
const FIXED = {
	outsource: fixedPaint("#666"),
	buy: fixedPaint("#ccc"),
	build: fixedPaint("#eee"),
	buildStroke: fixedPaint("#000"),
	white: fixedPaint("white")
};
/** `currentColor`, for a paint nothing drawn uses, so that its alias is not declared. */
const UNUSED = "currentColor";
/**
* Every paint the map uses, read before the root is written so that it declares their
* aliases: only the ones something drawn uses.
*/
function paints(theme, layout) {
	const read = (name, used) => used ? theme.color(name) : UNUSED;
	const { nodes } = layout;
	const arrows = layout.accelerators.length + layout.deaccelerators.length > 0;
	const annotated = layout.annotations.length > 0 || layout.annotationsBox !== void 0;
	return {
		background: theme.color("wardleyBackgroundColor"),
		axis: theme.color("wardleyAxisColor"),
		axisText: theme.color("wardleyAxisTextColor"),
		grid: read("wardleyGridColor", layout.grid.length > 0),
		componentFill: read("wardleyComponentFill", nodes.some((n) => n.glyph !== "none")),
		componentStroke: read("wardleyComponentStroke", nodes.length > 0 || arrows),
		componentLabel: read("wardleyComponentLabelColor", nodes.some((n) => n.className !== "anchor")),
		link: read("wardleyLinkStroke", layout.links.length > 0 || layout.pipelines.some((p) => p.joins.length > 0)),
		evolution: read("wardleyEvolutionStroke", layout.trends.length > 0),
		annotationStroke: read("wardleyAnnotationStroke", annotated),
		annotationText: read("wardleyAnnotationTextColor", annotated),
		annotationFill: read("wardleyAnnotationFill", annotated)
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out Wardley map. */
function renderWardley(model, layout, ctx, w) {
	const pen = {
		w,
		paint: paints(ctx.theme, layout),
		layout
	};
	openRoot(model, layout, ctx, w);
	w.open("g", { class: "wardley-map" });
	drawFrame(model, pen);
	drawStages(model, pen);
	drawGrid(pen);
	drawPipelines(pen);
	drawLinks(pen);
	drawTrends(pen);
	drawNodes(pen);
	drawAnnotations(pen);
	drawNotes(pen);
	drawAccelerators(pen, "wardley-accelerators", layout.accelerators);
	drawAccelerators(pen, "wardley-deaccelerators", layout.deaccelerators);
	w.close();
	w.close();
}
/** What makes a run more than text in the font's own style. */
const STYLED = [
	"kind",
	"bold",
	"italic",
	"underline",
	"strike",
	"attrs"
];
/**
* Whether a text was read as plain text and laid out as at most one line of one run in the
* font's own style: then it is written as v12 wrote it.
*/
function plain({ markup, label: { lines } }) {
	const [run, ...more] = lines[0] ?? [];
	if (markup !== "plain" || lines.length > 1 || more.length > 0) return false;
	return !run || STYLED.every((key) => !run[key]);
}
/**
* A placed text. One plain line is written as v12 wrote it: at its anchor, aligned and turned as
* v12 did. Any other text, and every text read as markdown (a markdown string, or every label
* under `markdownAlwaysOn`), goes through `SvgWriter.label()` (#1368), left-aligned
* under a start anchor, the first line's box where v12's line was, and turned about the same
* anchor, which the `<text>` keeps as its `x` and `y`.
*/
function text(w, t, attrs) {
	const font = {
		"font-size": t.font.size,
		"font-weight": t.font.weight === 700 ? "bold" : void 0
	};
	const transform = t.rotate === 0 ? void 0 : rotate(t.rotate, t.at.x, t.at.y);
	if (!plain(t)) {
		const box = t.anchor === "start" ? {
			...t.label,
			left: true
		} : t.label;
		const at = {
			...attrs,
			x: t.at.x,
			y: t.at.y,
			...font,
			transform
		};
		w.label(box, t.x + t.width / 2, t.y + t.height / 2, at);
		return;
	}
	w.open("text", {
		...attrs,
		x: t.at.x,
		y: t.at.y,
		...font,
		"text-anchor": t.anchor,
		"dominant-baseline": t.baseline === "auto" ? void 0 : t.baseline,
		transform
	});
	w.text(t.text);
	w.close();
}
/** A metrics dash pattern as a checked `stroke-dasharray` attribute (core's style check). */
const dashed = (pattern) => checkStyle([`stroke-dasharray:${pattern}`]).shape;
/** The dash patterns, checked once. */
const DASHES = {
	stage: dashed(WARDLEY_METRICS.stage.dash),
	grid: dashed(WARDLEY_METRICS.grid.dash),
	join: dashed(WARDLEY_METRICS.pipeline.joinDash),
	link: dashed(WARDLEY_METRICS.link.dash),
	trend: dashed(WARDLEY_METRICS.trend.dash)
};
/** A straight line's end points as `<line>` attributes. */
const ends = ({ from, to }) => ({
	x1: from.x,
	y1: from.y,
	x2: to.x,
	y2: to.y
});
/** A closed polygon as path data. */
function closed(points, path) {
	const [first, ...rest] = points;
	path.moveTo(first.x, first.y);
	for (const p of rest) path.lineTo(p.x, p.y);
	return path.close().done();
}
/** An arrowhead (v12's marker, `:93-138`) as a filled path. */
function head(w, { triangle, cls, ast, fill }) {
	w.leaf("path", {
		class: cls,
		"data-id": ast,
		d: closed(triangle, w.path()),
		fill,
		stroke: "none"
	});
}
/** The background, the title and the axes (`:140-212`). */
function drawFrame(model, { w, paint, layout }) {
	const { bounds } = layout;
	w.leaf("rect", {
		class: "wardley-background",
		x: bounds.x,
		y: bounds.y,
		width: bounds.width,
		height: bounds.height,
		fill: paint.background
	});
	if (layout.title) {
		const ast = model.titleAstId;
		text(w, layout.title, {
			class: "wardley-title",
			"data-id": ast,
			"data-ast": ast,
			fill: paint.axisText
		});
	}
	const { axes } = layout;
	w.open("g", { class: "wardley-axes" });
	const axis = {
		stroke: paint.axis,
		"stroke-width": WARDLEY_METRICS.axis.stroke
	};
	w.leaf("line", {
		...ends(axes.x),
		...axis
	});
	w.leaf("line", {
		...ends(axes.y),
		...axis
	});
	text(w, axes.xLabel, {
		class: "wardley-axis-label wardley-axis-label-x",
		fill: paint.axisText
	});
	text(w, axes.yLabel, {
		class: "wardley-axis-label wardley-axis-label-y",
		fill: paint.axisText
	});
	w.close();
}
/** The stages: each divider (none before the first), then its label (`:214-271`). */
function drawStages(model, { w, paint, layout }) {
	const evolution = model.evolution?.astId;
	w.open("g", {
		class: "wardley-stages",
		"data-id": evolution,
		"data-ast": evolution
	});
	for (const stage of layout.stages) {
		if (stage.divider) w.leaf("line", {
			...ends(stage.divider),
			stroke: paint.axis,
			"stroke-width": WARDLEY_METRICS.stage.stroke,
			...DASHES.stage,
			opacity: WARDLEY_METRICS.stage.opacity
		});
		text(w, stage.label, {
			class: "wardley-stage-label",
			fill: paint.axisText
		});
	}
	w.close();
}
/** The grid quarters under `showGrid` (`:273-295`). */
function drawGrid({ w, paint, layout }) {
	if (layout.grid.length === 0) return;
	w.open("g", { class: "wardley-grid" });
	for (const line of layout.grid) w.leaf("line", {
		...ends(line),
		stroke: paint.grid,
		"stroke-width": WARDLEY_METRICS.grid.stroke,
		...DASHES.grid
	});
	w.close();
}
/** The pipeline boxes, then their dashed joins (`:306-380`). */
function drawPipelines({ w, paint, layout }) {
	const { pipelines } = layout;
	if (pipelines.length === 0) return;
	const { pipeline } = WARDLEY_METRICS;
	w.open("g", { class: "wardley-pipelines" });
	for (const p of pipelines) w.leaf("rect", {
		class: "wardley-pipeline-box",
		"data-id": p.ast,
		"data-ast": p.ast,
		...p.box,
		fill: "none",
		stroke: paint.axis,
		"stroke-width": pipeline.stroke,
		rx: pipeline.radius,
		ry: pipeline.radius
	});
	w.close();
	if (!pipelines.some((p) => p.joins.length > 0)) return;
	w.open("g", { class: "wardley-pipeline-links" });
	for (const p of pipelines) for (const join of p.joins) w.leaf("line", {
		class: "wardley-pipeline-evolution-link",
		"data-id": p.ast,
		...ends(join),
		stroke: paint.link,
		"stroke-width": pipeline.joinStroke,
		...DASHES.join
	});
	w.close();
}
/** Each link's line and heads, then the labels (`:382-530`). */
function drawLinks({ w, paint, layout }) {
	const { links } = layout;
	if (links.length === 0) return;
	w.open("g", { class: "wardley-links" });
	for (const link of links) {
		w.leaf("line", {
			class: link.dashed ? "wardley-link wardley-link--dashed" : "wardley-link",
			"data-id": link.ast,
			"data-ast": link.ast,
			...ends(link),
			stroke: paint.link,
			"stroke-width": WARDLEY_METRICS.link.stroke,
			...link.dashed ? DASHES.link : {}
		});
		for (const triangle of [link.heads.start, link.heads.end]) if (triangle) head(w, {
			triangle,
			cls: "wardley-link-head",
			ast: link.ast,
			fill: paint.link
		});
	}
	for (const link of links) if (link.label) text(w, link.label, {
		class: "wardley-link-label",
		"data-id": link.ast,
		fill: paint.axisText
	});
	w.close();
}
/** Each `evolve`'s dashed line and head (`:532-582`). */
function drawTrends({ w, paint, layout }) {
	const { trends } = layout;
	if (trends.length === 0) return;
	w.open("g", { class: "wardley-trends" });
	for (const trend of trends) {
		w.leaf("line", {
			class: "wardley-trend",
			"data-id": trend.ast,
			"data-ast": trend.ast,
			...ends(trend),
			stroke: paint.evolution,
			"stroke-width": WARDLEY_METRICS.trend.stroke,
			...DASHES.trend
		});
		head(w, {
			triangle: trend.head,
			cls: "wardley-trend-head",
			ast: trend.ast,
			fill: paint.evolution
		});
	}
	w.close();
}
/**
* v12's overlay class, fill and stroke for each strategy (`:597-644`); without a stroke, the
* component stroke. v12 strokes the build overlay black in every theme (D426 keeps it).
*/
const OVERLAYS = {
	outsource: {
		cls: "wardley-outsource-overlay",
		fill: FIXED.outsource
	},
	buy: {
		cls: "wardley-buy-overlay",
		fill: FIXED.buy
	},
	build: {
		cls: "wardley-build-overlay",
		fill: FIXED.build,
		stroke: FIXED.buildStroke
	},
	market: {
		cls: "wardley-market-overlay",
		fill: FIXED.white
	}
};
/** The nodes, in model order (`:584-823`). */
function drawNodes(pen) {
	const { w, layout } = pen;
	if (layout.nodes.length === 0) return;
	w.open("g", { class: "wardley-nodes" });
	for (const node of layout.nodes) drawNode(pen, node);
	w.close();
}
/**
* One node's group, its parts in v12's order: the strategy overlay, the circle, the market
* marks, the square, the inertia bar and the label.
*/
function drawNode({ w, paint }, node) {
	const { point, overlay, market, inertia } = node;
	const stroke = {
		stroke: paint.componentStroke,
		"stroke-width": WARDLEY_METRICS.node.stroke
	};
	w.open("g", {
		class: `wardley-node wardley-node--${node.className}`,
		"data-id": node.ast,
		"data-ast": node.ast
	});
	if (overlay) {
		const row = OVERLAYS[overlay.strategy];
		w.leaf("circle", {
			class: row.cls,
			cx: point.x,
			cy: point.y,
			r: overlay.radius,
			fill: row.fill,
			stroke: row.stroke ?? paint.componentStroke,
			"stroke-width": WARDLEY_METRICS.node.stroke
		});
	}
	if (node.glyph === "circle") w.leaf("circle", {
		cx: point.x,
		cy: point.y,
		r: node.radius,
		fill: paint.componentFill,
		...stroke
	});
	if (market) {
		const [a, b, c] = market.dots;
		for (const [from, to] of [
			[a, b],
			[b, c],
			[c, a]
		]) w.leaf("line", {
			class: "wardley-market-line",
			...ends({
				from,
				to
			}),
			...stroke
		});
		for (const dot of market.dots) w.leaf("circle", {
			class: "wardley-market-dot",
			cx: dot.x,
			cy: dot.y,
			r: market.radius,
			fill: FIXED.white,
			stroke: paint.componentStroke,
			"stroke-width": WARDLEY_METRICS.node.dotStroke
		});
	}
	if (node.glyph === "square") w.leaf("rect", {
		x: point.x - node.radius,
		y: point.y - node.radius,
		width: node.radius * 2,
		height: node.radius * 2,
		fill: paint.componentFill,
		...stroke
	});
	if (inertia) w.leaf("line", {
		class: "wardley-inertia",
		...ends(inertia.line),
		stroke: paint.componentStroke,
		"stroke-width": inertia.width
	});
	text(w, node.label, {
		class: "wardley-node-label",
		"data-id": node.ast,
		fill: node.className === "anchor" ? paint.axisText : paint.componentLabel
	});
	w.close();
}
/**
* The annotation markers, then the annotation box (`:825-956`). D426: both take the three
* annotation variables, where v12 drew them white with the axis colours.
*/
function drawAnnotations({ w, paint, layout }) {
	const { annotations, annotationsBox: box } = layout;
	if (annotations.length === 0 && !box) return;
	const { annotation } = WARDLEY_METRICS;
	w.open("g", { class: "wardley-annotations" });
	for (const a of annotations) {
		w.open("g", {
			class: "wardley-annotation",
			"data-id": a.ast,
			"data-ast": a.ast
		});
		w.leaf("circle", {
			cx: a.point.x,
			cy: a.point.y,
			r: a.radius,
			fill: paint.annotationFill,
			stroke: paint.annotationStroke,
			"stroke-width": annotation.stroke
		});
		text(w, a.label, {
			"data-id": a.ast,
			fill: paint.annotationText
		});
		w.close();
	}
	if (box) {
		w.open("g", {
			class: "wardley-annotations-box",
			"data-id": box.ast,
			"data-ast": box.ast
		});
		w.leaf("rect", {
			...box.box,
			fill: paint.annotationFill,
			stroke: paint.annotationStroke,
			"stroke-width": annotation.boxStroke,
			rx: annotation.boxRadius,
			ry: annotation.boxRadius
		});
		for (const line of box.lines) text(w, line, { fill: paint.annotationText });
		w.close();
	}
	w.close();
}
/** The notes (`:958-976`). */
function drawNotes({ w, paint, layout }) {
	if (layout.notes.length === 0) return;
	w.open("g", { class: "wardley-notes" });
	for (const note of layout.notes) text(w, note.label, {
		"data-id": note.ast,
		"data-ast": note.ast,
		fill: paint.axisText
	});
	w.close();
}
/** The (de)accelerators: each outline, then its label (`:978-1066`). */
function drawAccelerators({ w, paint }, cls, arrows) {
	if (arrows.length === 0) return;
	w.open("g", { class: cls });
	for (const arrow of arrows) {
		w.leaf("path", {
			"data-id": arrow.ast,
			"data-ast": arrow.ast,
			d: closed(arrow.outline, w.path()),
			fill: FIXED.white,
			stroke: paint.componentStroke,
			"stroke-width": WARDLEY_METRICS.accelerator.stroke
		});
		text(w, arrow.label, {
			"data-id": arrow.ast,
			fill: paint.axisText
		});
	}
	w.close();
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133). */
function openRoot(model, layout, ctx, w) {
	const { theme, config } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "wardley",
		viewBox: layout.bounds,
		maxWidth: wardleyUseMaxWidth(wardleySection(config)),
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/theme/generated/variables.js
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
// node_modules/.pnpm/@mermaid-js+diagram-wardley@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-wardley/dist/plugin.js
/**
* The Wardley map plugin (DESIGN §12.1, spec #430): `layoutKind: 'custom'` with its own
* `WardleyLayout`. `parse` takes the whole source; `layout` measures and places everything on
* v12's canvas; `render` writes the whole `<svg>` document. Text output loads separately (D931). Every text is one literal line (v12's `.text()`), so no label
* extension reads it and there is no `labels` hook.
*
* `theme` is wardley's own table (`theme/table.ts`, D322, D331) over the thirteen `wardley*`
* variables of `theme/vocabulary.ts`. The registry loads it from the package's `mermaid` manifest
* (#497). Its options are v12's `wardley-beta` section (`configSection`, D421), whose generated
* defaults are `configDefaults`.
*/
const wardley = {
	id: "wardley",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configSection: WARDLEY_SECTION,
	configDefaults: wardleyBetaConfigDefaults,
	detector: (text) => detectWardley(text),
	parse: (text, ctx) => {
		const { maxNodes, maxEdges } = ctx.limits ?? resolveLimits(ctx.config);
		return parseWardley(text, {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxEdges
		});
	},
	layout: (model, ctx) => layoutWardley(model, ctx),
	render: (model, layout, ctx, w) => renderWardley(model, layout, ctx, w),
	theme: {
		section: "wardley",
		vars: /* @__PURE__ */ table("wardleyBackgroundColor wbg color backgroundColor wardleyAxisColor wax color axisColor wardleyAxisTextColor wat color axisTextColor wardleyGridColor wgr color gridColor wardleyComponentFill wcf color componentFill wardleyComponentStroke wcs color componentStroke wardleyComponentLabelColor wcl color componentLabelColor wardleyLinkStroke wls color linkStroke wardleyEvolutionStroke wes color evolutionStroke wardleyAnnotationStroke was color annotationStroke wardleyAnnotationTextColor wtc color annotationTextColor wardleyAnnotationFill waf color annotationFill wardleyEvolutionColor wec color -"),
		rules: { light: {
			wardleyBackgroundColor: "canvasBkg",
			wardleyAxisColor: "canvasLineColor",
			wardleyAxisTextColor: "canvasTextColor",
			wardleyGridColor: "lightgrey",
			wardleyComponentFill: "canvasBkg",
			wardleyComponentStroke: "canvasLineColor",
			wardleyComponentLabelColor: "canvasTextColor",
			wardleyLinkStroke: "canvasLineColor",
			wardleyEvolutionColor: "#dc3545",
			wardleyEvolutionStroke: "wardleyEvolutionColor",
			wardleyAnnotationStroke: "canvasLineColor",
			wardleyAnnotationTextColor: "canvasTextColor",
			wardleyAnnotationFill: "canvasBkg"
		} },
		families: {
			classic: { dark: {
				rules: {
					wardleyComponentFill: "mainBkg",
					wardleyAnnotationFill: "mainBkg"
				},
				values: { wardleyEvolutionColor: "#ff6b6b" }
			} },
			redux: { fallback: "classic" },
			indigo: { fallback: "redux" },
			neo: { fallback: "classic" }
		}
	}
};
export { wardley };
