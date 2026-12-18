import { r as withConfigPins } from "./pin-f6f7004f.js";
import { t as withPlacementKeys } from "./placement-key-dc66b864.js";
import { n as fromPx } from "./units-eeef7aa2.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { t as tagsOnly } from "./tags-only-d8b2ef21.js";
import { n as fromCorner, r as outlineBox, t as cloudOutline } from "./outline-fd76a2d0.js";
import { n as NUMERIC } from "./readers-92d20c5a.js";
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/layout/metrics.js
/**
* The mindmap layout's metrics table (D108, pitfall 13): every length the builder uses, in px,
* as v12 wrote them. With the cloud and bang outlines (`outline.ts`), it is the only file in
* `layout/` that holds a length literal; the builder converts each through the render's unit
* profile.
*/
const MINDMAP_METRICS = {
	padding: 10,
	maxNodeWidth: 200,
	maxNodeWidthRange: {
		min: 120,
		max: 1200
	},
	minWrap: 1,
	fontWeight: 400,
	boldFontWeight: 700,
	shapes: {
		default: {
			padScale: 1,
			grow: {
				x: 4,
				y: 1
			}
		},
		rounded: {
			pad: 15,
			padScale: 1,
			grow: {
				x: 2,
				y: 2
			}
		},
		rect: {
			pad: 10,
			padScale: 1,
			grow: {
				x: 2,
				y: 2
			},
			themed: {
				x: "nodePaddingX",
				y: "nodePaddingY"
			}
		},
		circle: {
			padScale: 1,
			grow: {
				x: 0,
				y: 0
			},
			themed: {
				x: "circlePadding",
				y: "circlePadding"
			}
		},
		cloud: {
			padScale: 1,
			grow: {
				x: 1,
				y: 1
			}
		},
		bang: {
			padScale: 1,
			grow: {
				x: 5,
				y: 4
			},
			minGrow: 20
		},
		hexagon: {
			padScale: 2,
			grow: {
				x: 1,
				y: 1
			},
			themed: {
				x: "hexagonPaddingX",
				y: "hexagonPaddingY"
			},
			slant: 4
		}
	},
	icon: {
		slot: 50,
		minHeight: 60,
		glyph: 40
	},
	spacing: {
		node: 20,
		rank: 40
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/layout/outline.js
/**
* v12's bang (`bang.ts` under `rendering-util/rendering-elements/shapes/`) as absolute
* elliptical arcs, built as the cloud is (`@mermaid-js/shared/shapes/outline`, which flowchart
* shares). The numbers are v12's proportions of the frame, not lengths; `layout-literals.spec.ts`
* leaves this file out.
*/
/**
* `bang.ts`: fourteen arcs round a `w` × `h` frame (v12's `effectiveWidth` × `effectiveHeight`),
* of radius `0.15 · arcWidth` (`r · 0.8` mid-side). v12 took the radius from its width before the
* least growth (`w = bbox.width + 10 · halfPadding`), so `arcWidth` is that width.
*/
function bangOutline(w, h, arcWidth = w) {
	const r = .15 * arcWidth;
	const s = r * .8;
	return fromCorner(w, h, false, [
		[
			r,
			r,
			1,
			w * .25,
			-h * .1
		],
		[
			r,
			r,
			1,
			w * .25,
			0
		],
		[
			r,
			r,
			1,
			w * .25,
			0
		],
		[
			r,
			r,
			1,
			w * .25,
			h * .1
		],
		[
			r,
			r,
			1,
			w * .15,
			h * .33
		],
		[
			s,
			s,
			1,
			0,
			h * .34
		],
		[
			r,
			r,
			1,
			-w * .15,
			h * .33
		],
		[
			r,
			r,
			1,
			-w * .25,
			h * .15
		],
		[
			r,
			r,
			1,
			-w * .25,
			0
		],
		[
			r,
			r,
			1,
			-w * .25,
			0
		],
		[
			r,
			r,
			1,
			-w * .25,
			-h * .15
		],
		[
			r,
			r,
			1,
			-w * .1,
			-h * .33
		],
		[
			s,
			s,
			1,
			0,
			-h * .34
		],
		[
			r,
			r,
			1,
			w * .1,
			-h * .33
		]
	]);
}
// node_modules/.pnpm/@mermaid-js+diagram-mindmap@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-mindmap/dist/layout/prepare.js
/**
* MindmapModel → LayoutGraph (DESIGN §6.1, spec #294 T3): measures every label with core's
* label layout (D225; modes as in v12, D564) in the font it is drawn in, sizes each shape with v12's
* formulas (D287), reserves the `::icon()` slot (D297), and joins each node to its parent.
* Every length comes from the metrics table through the render's unit profile (pitfall 13).
*/
/**
* A config value the layout can't honour (pitfall 22): it lays out with the default instead, or,
* for a `maxNodeWidth` outside its range, with the nearest limit (D769).
*/
const MINDMAP_CONFIG_IGNORED = "MINDMAP_CONFIG_IGNORED";
/**
* A config length (a number, or a whole numeric string, as v12 takes it) of at least 0, or above
* 0 when `positive`; else the default, with a warning when the key is set.
*/
function lengthOf(ctx, value, fallback, path, positive) {
	const n = typeof value === "string" && NUMERIC.test(value) ? Number(value) : value;
	if (typeof n === "number" && Number.isFinite(n) && (positive ? n > 0 : n >= 0)) return n;
	if (value !== void 0) ctx.warn({
		code: MINDMAP_CONFIG_IGNORED,
		message: `Ignored ${path}: it is not a number ${positive ? "above" : "of at least"} 0; using ${fallback}`,
		path
	});
	return fallback;
}
/**
* `mindmap.maxNodeWidth` (D769): a number above 0 (or a whole numeric string) is clamped to the
* range 120 to 1200, with one warning when that changes it; anything else is `lengthOf`'s.
*/
function wrapWidthOf(ctx, value) {
	const path = "mindmap.maxNodeWidth";
	const width = lengthOf(ctx, value, MINDMAP_METRICS.maxNodeWidth, path, true);
	const { min, max } = MINDMAP_METRICS.maxNodeWidthRange;
	const clamped = Math.min(Math.max(width, min), max);
	if (clamped !== width) ctx.warn({
		code: MINDMAP_CONFIG_IGNORED,
		message: `Adjusted ${path}: ${width} is outside ${min} to ${max}; using ${clamped}`,
		path
	});
	return clamped;
}
/**
* A shape's padding along `axis`, units: the theme's padding variable where the shape has one
* (v12 neo and classic differ, D152), with the fixed or `mindmap.padding`-based padding it
* multiplies; else that padding.
*/
function padOf(b, m, axis) {
	const base = m.pad ?? b.paddingPx * m.padScale;
	const name = m.themed?.[axis];
	return b.px(name === void 0 ? base : b.ctx.theme.padding(name, base), axis);
}
/** A hexagon's slant: the theme's `hexagonSlant` when above 0, else v12 classic's. */
function slantOf(b, m) {
	if (m.slant === void 0) return void 0;
	const f = b.ctx.theme.number("hexagonSlant");
	return Number.isFinite(f) && f > 0 ? f : m.slant;
}
/** The frame round a `label`, with the icon slot when there is one (D297). */
function frameOf(b, shape, label, icon) {
	const m = MINDMAP_METRICS.shapes[shape];
	const pad = (axis) => padOf(b, m, axis);
	const { slot, minHeight, glyph } = MINDMAP_METRICS.icon;
	const iconAcross = b.px(slot, "x");
	const iconDown = b.px(slot, "y");
	let width;
	let height;
	if (shape === "circle") {
		const d = Math.hypot(label.width, label.height) + 2 * pad("x");
		if (!icon) return {
			width: d,
			height: d,
			arcWidth: d,
			labelAt: {
				x: 0,
				y: 0
			}
		};
		return {
			width: d + iconAcross,
			arcWidth: d + iconAcross,
			height: d + iconDown,
			labelAt: {
				x: 0,
				y: iconDown / 2
			},
			icon: {
				at: {
					x: 0,
					y: -label.height / 2
				},
				slot: iconDown,
				glyph: b.px(glyph, "y"),
				...icon
			}
		};
	}
	width = label.width + m.grow.x * pad("x");
	height = label.height + m.grow.y * pad("y");
	const unclamped = width;
	if (m.minGrow !== void 0) {
		width = Math.max(width, label.width + b.px(m.minGrow, "x"));
		height = Math.max(height, label.height + b.px(m.minGrow, "y"));
	}
	const slant = slantOf(b, m);
	if (slant !== void 0) width += 2 * height / slant;
	if (!icon) return {
		width,
		height,
		arcWidth: unclamped,
		labelAt: {
			x: 0,
			y: 0
		}
	};
	return {
		width: width + iconAcross,
		arcWidth: unclamped + iconAcross,
		height: Math.max(height, b.px(minHeight, "y")),
		labelAt: {
			x: iconAcross / 2,
			y: 0
		},
		icon: {
			at: {
				x: -label.width / 2,
				y: 0
			},
			slot: iconAcross,
			glyph: b.px(glyph, "x"),
			...icon
		}
	};
}
/**
* The `::icon()` reference as written (D286), on one line per line written, in the theme's
* font made smaller where it would not fit the glyph square.
*/
function iconText(b, raw) {
	const side = b.px(MINDMAP_METRICS.icon.glyph, "x");
	const text = raw.trim();
	const at = (size) => layoutLabel(text, {
		...b.font,
		size
	}, Number.MAX_SAFE_INTEGER, b.ctx.measurer, { inline: tagsOnly(b.ctx.inline) });
	const full = at(b.font.size);
	const fit = Math.min(1, side / Math.max(full.width, 1), side / Math.max(full.height, 1));
	if (fit >= 1) return {
		text: full,
		size: b.font.size
	};
	const size = b.font.size * fit;
	return {
		text: at(size),
		size
	};
}
function nodeView(b, model, index) {
	const node = model.nodes[index];
	const source = readLabel(node.label, { markdown: node.markdown === true }, b.ctx);
	const font = node.section === void 0 ? b.rootFont : b.font;
	const label = layoutLabel(source.text, font, b.wrap, b.ctx.measurer, {
		...source,
		inline: b.ctx.inline,
		keepWords: b.ctx.units.id !== "cell",
		role: "node"
	});
	const shape = node.shape === "default" && b.rounded ? "rounded" : node.shape;
	const f = frameOf(b, shape, label, node.icon && iconText(b, node.icon.text));
	const base = {
		id: node.ast,
		index,
		shape,
		label,
		labelAt: f.labelAt,
		...f.icon ? { icon: f.icon } : {}
	};
	if (shape === "cloud" || shape === "bang") {
		const outline = shape === "cloud" ? cloudOutline(f.width, f.height) : bangOutline(f.width, f.height, f.arcWidth);
		const box = outlineBox(outline);
		return {
			...base,
			width: box.x1 - box.x0,
			height: box.y1 - box.y0,
			frame: {
				dx: -(box.x0 + box.x1) / 2,
				dy: -(box.y0 + box.y1) / 2,
				width: f.width,
				height: f.height
			},
			outline
		};
	}
	const slant = slantOf(b, MINDMAP_METRICS.shapes[shape]);
	return {
		...base,
		width: f.width,
		height: f.height,
		frame: {
			dx: 0,
			dy: 0,
			width: f.width,
			height: f.height
		},
		...slant === void 0 ? {} : { point: f.height / slant }
	};
}
/**
* The weight the root's label is measured and drawn at: the theme's `mindmapRootFontWeight`
* (D909), or the other labels' where the theme gives none.
*/
function rootFontWeight(theme) {
	const value = theme.value("mindmapRootFontWeight");
	if (value === "bold") return MINDMAP_METRICS.boldFontWeight;
	const n = Number(value);
	return Number.isFinite(n) && n > 0 ? n : MINDMAP_METRICS.fontWeight;
}
/** Measures the model and builds the graph the layout engine gets. */
function prepareMindmap(model, ctx) {
	const units = ctx.units;
	const conf = ctx.config.mindmap ?? {};
	const px = (v, axis) => fromPx(units, v, axis);
	const padding = lengthOf(ctx, conf.padding, MINDMAP_METRICS.padding, "mindmap.padding", false);
	const maxWidth = wrapWidthOf(ctx, conf.maxNodeWidth);
	const font = {
		family: ctx.theme.value("fontFamily"),
		size: ctx.theme.number("fontSize"),
		weight: MINDMAP_METRICS.fontWeight
	};
	const b = {
		ctx,
		font,
		rootFont: {
			...font,
			weight: rootFontWeight(ctx.theme)
		},
		wrap: Math.max(px(maxWidth, "x"), MINDMAP_METRICS.minWrap),
		paddingPx: padding,
		padding: {
			x: px(padding, "x"),
			y: px(padding, "y")
		},
		rounded: ctx.theme.value("mindmapRoundedNodes") === "true",
		px
	};
	const nodes = model.nodes.map((_, i) => nodeView(b, model, i));
	const edges = [];
	model.nodes.forEach((n, i) => {
		if (n.parent === void 0) return;
		const source = nodes[n.parent].id;
		const target = nodes[i].id;
		edges.push({
			id: `edge:${target}`,
			source,
			target,
			child: i
		});
	});
	const graph = {
		direction: "TB",
		twoSided: true,
		nodes: nodes.map((v) => ({
			id: v.id,
			width: v.width,
			height: v.height,
			shape: v.shape
		})),
		edges: edges.map((e) => ({
			id: e.id,
			source: e.source,
			target: e.target,
			minLen: 1
		})),
		groups: [],
		spacing: {
			node: px(MINDMAP_METRICS.spacing.node, "y"),
			rank: px(MINDMAP_METRICS.spacing.rank, "x"),
			edge: units.builder.spacing.edge
		},
		diagramPadding: b.padding.x
	};
	return {
		graph: withPlacementKeys(withConfigPins(graph, ctx.config, (w) => ctx.warn(w), (id) => [`n:${id}`]), ctx.config, (id) => model.nodes.find((n) => n.ast === id)?.id),
		nodes,
		edges
	};
}
export { rootFontWeight as n, MINDMAP_METRICS as r, prepareMindmap as t };
