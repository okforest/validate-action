import { d as resolveLimits, o as checkDepth, s as checkLimit } from "./limits-ae4e8715.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { r as layered, t as V12_SPACING } from "./layered-31339e28.js";
import { r as pxProfile } from "./units-eeef7aa2.js";
import { n as groupPadding, r as labelledEdge, t as graphSpacing } from "./graph-f78233c7.js";
import { l as Style } from "./table-5029bc73.js";
import { i as configNumber, o as fontWeightOf } from "./readers-92d20c5a.js";
import { t as checkStyle } from "./declarations-5fc7eec9.js";
import { t as fontSizePx } from "./font-size-3bf3eb84.js";
import { A as queuePath, D as personSize, E as personNeck, M as queueRx, R as segments, T as personHead, d as cylinderSize, j as queueRim, l as cylinderPath, o as capRy, u as cylinderRim } from "./kit-c3af29a6.js";
import { t as clipSegment } from "./segment-clip-ca8fef49.js";
import { r as layoutLabel, t as readLabel } from "./markdown-warning-040546e1.js";
import { n as unionRects } from "./bounds-e361c249.js";
import { i as isC4Beta, n as stylesByTarget, r as styleColour, t as keysOf } from "./style-keys-d8785e17.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { a as isWord, i as isSpace, n as isDigit, t as isBlank } from "./word-space-9a1d88ed.js";
import { n as TokenWriter, t as Kind } from "./tokens-6abe55eb.js";
import { c as ParseState, l as Probe, n as cook, s as sourceView } from "./source-view-4c83cce3.js";
import { n as skipTo, t as significantTokens } from "./view-72e02ac1.js";
import { a as kindSet, i as inKindSet, r as TokenCursor, t as ProbeCursor } from "./cursor-394d3dd4.js";
import { a as eofNote, c as idEscaper, i as Stop, r as STOP, s as foundText } from "./support-37177b07.js";
import { c as tokenRange, o as probeTested, t as OffsetTokenParser } from "./document-2487827c.js";
import { a as isLineEnd, i as isHex, n as codePointEnd } from "./chars-7c544850.js";
import { s as openSvgRoot } from "./document-186fb429.js";
import { l as checkCssColor } from "./style-6f851805.js";
import { _ as parseColor, l as composite, u as contrastRatio } from "./url-policy-bb5e2aa0.js";
import { n as edgeLabel } from "./graph-22b6df3f.js";
import { i as formatExpected } from "./diagnostics-03673152.js";
import { t as StateLexer } from "./state-lexer-87c41153.js";
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/detect.js
/**
* c4-beta detection on a raw source (spec #730 §Detection): the `c4-beta` header, not followed by
* a word character or a hyphen, where the diagram starts (after front matter, with directives and
* comments skipped: `diagramStart`). It is the pattern of the `c4beta` row of the detector table
* (`tools/gen-config/src/registry.ts`), and it is disjoint from {@link detectC4}'s: a C4 header
* starts with a capital `C`, so no text is both.
*/
const C4_BETA_HEADER = /^c4-beta(?![\w-])/;
/** The longest text the header and the character after it can span. */
const HEADER_SPAN = 8;
function detectC4Beta(src, pre = preprocess(src)) {
	const at = diagramStart(src, pre);
	return C4_BETA_HEADER.test(src.slice(at, at + HEADER_SPAN));
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/codes.js
/**
* Every diagnostic and warning code C4 raises itself, one definition each. Shared codes
* (`UNEXPECTED`, `UNCLOSED_STRING`, `UNCLOSED_ARGUMENTS`, `UNCLOSED_BLOCK`,
* `UNCLOSED_ACC_DESCR`) are core's vocabulary.
*/
/**
* D452: a `$name="value"` argument where an alias, a relation end or a label belongs. It sets
* the field it names (v12 stored the raw argument there); the slot is left empty.
*/
const C4_NAMED_ARGUMENT_MOVED = "C4_NAMED_ARGUMENT_MOVED";
/**
* D452: a `$__proto__` argument (v12 threw a `TypeError`), kept as an unknown name, as the
* reference implementation keeps it (a warning: the reference implementation accepts it).
*/
const C4_NAME_RESERVED = "C4_NAME_RESERVED";
/**
* #681: an unquoted argument that holds a `"`, as `"A \"q\" B"` splits into a quoted `A \` and an
* unquoted `q\" B"`. C4 text has no escape for a quote; the argument is kept as written.
*/
const C4_QUOTE_IN_ARGUMENT = "C4_QUOTE_IN_ARGUMENT";
/** D457: an `offsetX` or `offsetY` that is not a number; it counts as 0. */
const C4_OFFSET_INVALID = "C4_OFFSET_INVALID";
/**
* D457: a relation whose end names no element or boundary (v12 threw at render, with this
* diagnostic's message).
*/
const C4_UNKNOWN_END = "C4_UNKNOWN_END";
/**
* A `$name` for the model's structure that v12 would have let break it (`$parentBoundary` naming
* no boundary, an unknown `$typeC4Shape` or `$nodeType`, `$wrap`, a boundary renamed with its
* statements): the structure is kept (D450, for the maintainer).
*/
const C4_STRUCTURE_KEPT = "C4_STRUCTURE_KEPT";
/**
* D454: a boundary inside itself (reopening an alias inside one of its own boundaries makes the
* parents a cycle, which v12 left undrawn): it is drawn at the top level.
*/
const C4_BOUNDARY_CYCLE = "C4_BOUNDARY_CYCLE";
/**
* A colour that is not one core's colour check allows (`UpdateElementStyle`'s `$bgColor`,
* `$fontColor`, `$borderColor`, `UpdateRelStyle`'s `$textColor`, `$lineColor`, a config
* `<kind>_bg_color` or `_border_color`): it is dropped and the default drawn. One warning per
* render names every dropped value (v12 wrote them raw).
*/
const C4_COLOR_INVALID = "C4_COLOR_INVALID";
/**
* Text output (#545): a `c4.c4ShapePadding` that leaves an element no room for its border on the
* character grid (under two cells across or a row down); the least that does is used.
*/
const C4_CONFIG_IGNORED = "C4_CONFIG_IGNORED";
/** c4-beta: a word after `c4-beta` that is not a diagram kind. */
const C4BETA_UNKNOWN_DIAGRAM_KIND = "C4BETA_UNKNOWN_DIAGRAM_KIND";
/** c4-beta: a line that opens like an element but names no element kind. */
const C4BETA_UNKNOWN_ELEMENT_KIND = "C4BETA_UNKNOWN_ELEMENT_KIND";
/** c4-beta: an id declared twice; the second declaration is left out. */
const C4BETA_DUPLICATE_ID = "C4BETA_DUPLICATE_ID";
/** c4-beta: a technology a person or a software system has no place for (dropped). */
const C4BETA_TECHNOLOGY_DROPPED = "C4BETA_TECHNOLOGY_DROPPED";
/** c4-beta: `instances` on an element that is not a deployment node (dropped). */
const C4BETA_INSTANCES_DROPPED = "C4BETA_INSTANCES_DROPPED";
/** c4-beta: a step number outside a `dynamic` diagram (not drawn). */
const C4BETA_STEP_IGNORED = "C4BETA_STEP_IGNORED";
/** c4-beta: a `style` entry with an unknown key or a value its key does not take (dropped). */
const C4BETA_STYLE_IGNORED = "C4BETA_STYLE_IGNORED";
/**
* c4-beta: a `layout` other than `layered` or v12's `dagre`. c4-beta is laid out by core's
* `layered` engine whatever `layout` names (spec #730, Q2); the diagram is drawn the same.
*/
const C4BETA_LAYOUT_IGNORED = "C4BETA_LAYOUT_IGNORED";
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/generated/config-defaults.js
/** Defaults of the `c4` config section. */
const c4ConfigDefaults = {
	"useMaxWidth": true,
	"diagramMarginX": 50,
	"diagramMarginY": 10,
	"c4ShapeMargin": 50,
	"c4ShapePadding": 20,
	"width": 216,
	"height": 60,
	"boxMargin": 10,
	"c4ShapeInRow": 4,
	"nextLinePaddingX": 0,
	"c4BoundaryInRow": 2,
	"personFontSize": 14,
	"personFontWeight": "normal",
	"external_personFontSize": 14,
	"external_personFontWeight": "normal",
	"systemFontSize": 14,
	"systemFontWeight": "normal",
	"external_systemFontSize": 14,
	"external_systemFontWeight": "normal",
	"system_dbFontSize": 14,
	"system_dbFontWeight": "normal",
	"external_system_dbFontSize": 14,
	"external_system_dbFontWeight": "normal",
	"system_queueFontSize": 14,
	"system_queueFontWeight": "normal",
	"external_system_queueFontSize": 14,
	"external_system_queueFontWeight": "normal",
	"boundaryFontSize": 14,
	"boundaryFontWeight": "normal",
	"messageFontSize": 12,
	"messageFontWeight": "normal",
	"containerFontSize": 14,
	"containerFontWeight": "normal",
	"external_containerFontSize": 14,
	"external_containerFontWeight": "normal",
	"container_dbFontSize": 14,
	"container_dbFontWeight": "normal",
	"external_container_dbFontSize": 14,
	"external_container_dbFontWeight": "normal",
	"container_queueFontSize": 14,
	"container_queueFontWeight": "normal",
	"external_container_queueFontSize": 14,
	"external_container_queueFontWeight": "normal",
	"componentFontSize": 14,
	"componentFontWeight": "normal",
	"external_componentFontSize": 14,
	"external_componentFontWeight": "normal",
	"component_dbFontSize": 14,
	"component_dbFontWeight": "normal",
	"external_component_dbFontSize": 14,
	"external_component_dbFontWeight": "normal",
	"component_queueFontSize": 14,
	"component_queueFontWeight": "normal",
	"external_component_queueFontSize": 14,
	"external_component_queueFontWeight": "normal",
	"wrap": true,
	"wrapPadding": 10,
	"person_bg_color": "#08427B",
	"person_border_color": "#073B6F",
	"external_person_bg_color": "#686868",
	"external_person_border_color": "#8A8A8A",
	"system_bg_color": "#1168BD",
	"system_border_color": "#3C7FC0",
	"system_db_bg_color": "#1168BD",
	"system_db_border_color": "#3C7FC0",
	"system_queue_bg_color": "#1168BD",
	"system_queue_border_color": "#3C7FC0",
	"external_system_bg_color": "#999999",
	"external_system_border_color": "#8A8A8A",
	"external_system_db_bg_color": "#999999",
	"external_system_db_border_color": "#8A8A8A",
	"external_system_queue_bg_color": "#999999",
	"external_system_queue_border_color": "#8A8A8A",
	"container_bg_color": "#438DD5",
	"container_border_color": "#3C7FC0",
	"container_db_bg_color": "#438DD5",
	"container_db_border_color": "#3C7FC0",
	"container_queue_bg_color": "#438DD5",
	"container_queue_border_color": "#3C7FC0",
	"external_container_bg_color": "#B3B3B3",
	"external_container_border_color": "#A6A6A6",
	"external_container_db_bg_color": "#B3B3B3",
	"external_container_db_border_color": "#A6A6A6",
	"external_container_queue_bg_color": "#B3B3B3",
	"external_container_queue_border_color": "#A6A6A6",
	"component_bg_color": "#85BBF0",
	"component_border_color": "#78A8D8",
	"component_db_bg_color": "#85BBF0",
	"component_db_border_color": "#78A8D8",
	"component_queue_bg_color": "#85BBF0",
	"component_queue_border_color": "#78A8D8",
	"external_component_bg_color": "#CCCCCC",
	"external_component_border_color": "#BFBFBF",
	"external_component_db_bg_color": "#CCCCCC",
	"external_component_db_border_color": "#BFBFBF",
	"external_component_queue_bg_color": "#CCCCCC",
	"external_component_queue_border_color": "#BFBFBF"
};
/** Defaults of the `c4beta` config section. */
const c4betaConfigDefaults = {
	"useMaxWidth": true,
	"diagramPadding": 10,
	"showStereotypes": true
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/metrics.js
/**
* The C4 layout's px metrics table (spec #522 §Layout, pitfall 13): every length the grid, the
* shapes, the router and the label placement use that is not a `c4` config key. The config
* lengths (`diagramMarginX`, `c4ShapeMargin`, `c4ShapePadding`, `width`, …) are read by
* `../config.ts`; nothing else in `src/layout/` writes a length.
*
* v12's own constants (`c4Renderer.ts`, `c4LabelHelper.ts`, `styles.js`, `c4ShapeAdapter.ts`) and
* the reference implementation's router constants (`src/diagrams/c4/route.ts`, `render.ts` at
* commit 3a2f075) are marked as such.
*/
const C4_METRICS = {
	/** v12 `c4LabelHelper.ts`: the gap between an element's name, type and description. */
	sectionGap: 3,
	/** v12 `c4LabelHelper.ts`: the least wrap width of an element's text. */
	minWrapWidth: 32,
	/** v12 `styles.js`: the type line's and the description's size, in em of the name's. */
	typeScale: .75,
	descrScale: .82,
	/** v12 `drawInsideBoundary`: the header lines' offsets from the frame's top. */
	boundaryLabelTop: 8,
	boundaryTypeGap: 5,
	boundaryDescrGap: 20,
	/** v12: a boundary's label is `boundaryFontSize + 2`, its description `− 2`, at least `minFontSize`. */
	boundaryLabelGrow: 2,
	boundaryDescrShrink: 2,
	minFontSize: 1,
	/**
	* Room each side of a header wider than the boundary's contents (the reference implementation's
	* `HEAD_LEFT`).
	*/
	boundaryHeadPadX: 16,
	/** v12 `svgDraw.ts`: a boundary's corner radius. */
	boundaryRadius: 2.5,
	/** v12's title row (`extraVertForTitle`), and the title's size (the root's 16 px). */
	titleRow: 60,
	titleFontSize: 16,
	/** v12 `c4ShapeAdapter.ts`: `rx`/`ry` 12 on rounded and `fr-rect` elements. */
	shapeRadius: 12,
	/**
	* The person in the text output's cell layout, drawn as a box: v12 12.2.0's head of radius 13
	* centred 14 below the top, in a row 26 high over the body.
	*/
	personHead: 26,
	personHeadRadius: 13,
	personHeadCentre: 14,
	/** `fr-rect`: the frame lines stand this far inside each side. */
	frameInset: 8,
	/** A self-loop's reach to the right, its label's gap past it, and its label room. */
	loop: 28,
	loopLabelGap: 4,
	loopRoom: 64,
	/** A self-loop's ends: up to this far above and below the middle, and this far clear of the side's ends. */
	loopSpread: 10,
	loopSpreadInset: 4,
	/** A detour lane's first distance from what it goes round, and the step for each lane after. */
	lane: 20,
	laneStep: 7,
	/** The radius of a bent line's corners. */
	corner: 8,
	/** A wide label on an upright lane leans this far out from it. */
	lean: 30,
	/** Label widths that fit the gap between two columns, and where there is room to spare. */
	narrow: 88,
	wide: 160,
	/**
	* Text output: the room across a relation label's text, in px (one cell). The text drawing
	* frames the label itself (`ascii/draw.ts`); the SVG's tag takes the `labelPatch` (D629).
	*/
	textLabelPad: 8,
	/** Parallel stretches closer than this read as one line; a line this close to a frame, as part of it. */
	near: 6,
	frameNear: 3,
	/** The step between the places a line may leave or reach a side, and their least distance from its ends. */
	portStep: 12,
	portInset: 8,
	/**
	* How far a line moves sideways when another runs the opposite way (the reference
	* implementation's `PAIR_SHIFT`).
	*/
	pairShift: 7,
	/** A label may cover this much of a shape's edge, where there is no text. */
	labelEdge: 8,
	/**
	* How far a tag keeps from a shape (SVG output, #955 review): a tag's border a pixel from a
	* shape's reads as touching it.
	*/
	tagClear: 6,
	/**
	* D679: a pixel more than a tag needs at each end of its line, so that a tag that just fits
	* between two shapes is not pushed off its line by rounding.
	*/
	tagSlack: 1,
	/**
	* D679: how far a tag's middle may lie off its own line and still sit on it, in px: float
	* rounding only. Farther, with the line through the tag, the tag straddles its line.
	*/
	onLineTolerance: 1e-6,
	/**
	* v12's arrowhead marker (`M 0 0 L 10 5 L 0 10 z`): 10 long and 10 wide, the one size the
	* renderer draws (`C4_RENDER_METRICS`); labels keep off a square of this half side round its tip.
	*/
	arrow: 10,
	/** The farthest an `UpdateRelStyle` offset moves a label. */
	maxOffset: 2e3,
	/** Places along a relation to try for its label, nearest the middle first. */
	slide: [
		.5,
		.4,
		.6,
		.3,
		.7,
		.2,
		.8
	],
	/** The same, half as far apart, for a label the steps of `slide` found no clear spot for. */
	fineSlide: [
		.5,
		.45,
		.55,
		.4,
		.6,
		.35,
		.65,
		.3,
		.7,
		.25,
		.75,
		.2,
		.8
	],
	/** A label beside a shifted line keeps this far from it. */
	besideGap: 2,
	/** A leaning label moves out by its half height less this. */
	leanSlack: 14,
	/** How far out beside its line a label is tried, in label depths, when the line has no room. */
	besideSteps: 8,
	/** Steps beside the line per label depth in the finer search (`fineSlide`). */
	fineSplit: 2,
	/** The same for a tag (SVG output), whose `tagClear` round each shape the coarser steps overshoot. */
	tagSplit: 4,
	/** What another relation's stretch through a label costs, as a share of the label's area. */
	lineCover: .5,
	/** What each step beside the line past the first costs, as a share of `lineCover`'s cost. */
	besideStepCost: .5,
	/**
	* R-SEC-5, D455: the box and stretch comparisons the router and label placement may make (also
	* capped by the integrator's `limits.maxLayoutWork`, D542); past it, the relations left go
	* straight and their labels sit at their middle.
	*/
	careBudget: 2e6,
	/** The lane steps a detour tries for a free lane. */
	laneTries: 4,
	/** Places a side offers a line, and the steps tried to find them. */
	portCandidates: 4,
	portTries: 9,
	/** Lanes tried across a gap, and the least step between them as a share of the gap. */
	acrossTries: 9,
	laneSplit: 4,
	/** What crossing a line costs an elbow (against its length) and a detour (against its lane steps). */
	elbowCrossingCost: 1e6,
	detourCrossingCost: 8,
	/**
	* What a bend costs a path through the channels between shapes (`./channels.ts`, #774), against
	* its length: a bend fewer is worth about one gap between two columns more.
	*/
	channelBend: 100,
	/** What crossing a line already routed costs that path: half a bend, so it mostly breaks ties. */
	channelCrossing: 50
};
/** CSS numeric weights. */
const FONT_WEIGHT = {
	normal: 400,
	bold: 700
};
/** The twenty element kinds, each base kind then its external twin. */
const C4_ELEMENT_KINDS = [
	"person",
	"system",
	"system_db",
	"system_queue",
	"container",
	"container_db",
	"container_queue",
	"component",
	"component_db",
	"component_queue"
].flatMap((kind) => [kind, `external_${kind}`]);
/** A deployment node's kinds: `Deployment_Node`/`Node`, `Node_L` or `Node_R`. */
const C4_NODE_KINDS = [
	"node",
	"nodeL",
	"nodeR"
];
/** A relation's kinds (`RelIndex` is `rel`; `Rel_Up` and `Rel_U` are `rel_u`, …). */
const C4_RELATION_KINDS = [
	"rel",
	"birel",
	"rel_u",
	"rel_d",
	"rel_l",
	"rel_r",
	"rel_b"
];
const EXTERNAL$1 = "external_";
/** Whether an element kind is an external one (v12's `c4-external` class). */
const isExternal = (kind) => kind.startsWith(EXTERNAL$1);
/** An element kind without its `external_`. */
const baseKind = (kind) => isExternal(kind) ? kind.slice(9) : kind;
/** An element kind's family, and its store when it is a database or a queue. */
function kindParts(kind) {
	const [family, store] = baseKind(kind).split("_");
	return store ? {
		family,
		store
	} : { family };
}
const RE_MARKDOWN_STRING = /^`[^`]*`$/;
/**
* Whether a quoted text, without its quotes, is a markdown string: wholly in backticks, none
* inside, as core reads `"`…`"` (spec #1368). Only a quoted value is tested: bare backticks are
* text as written.
*/
const isMarkdownString = (value) => RE_MARKDOWN_STRING.test(value);
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/config.js
/**
* The `c4` section's default for `key`: the generated section defaults (`gen:config`, from the
* schema's `C4DiagramConfig`), the one place a default lives. A key the schema gives no default
* throws.
*/
function c4Default(key) {
	const value = c4ConfigDefaults[key];
	if (value === void 0) throw new Error(`The c4 config section has no default for ${key}`);
	return value;
}
/**
* A key of the element palette: `<kind>_bg_color` or `<kind>_border_color`. Their schema defaults
* are v12's colours, which the theme table holds as `c4<Group>BgColor` and `c4<Group>BorderColor`
* (D909).
*/
const PALETTE_KEY = /_(?:bg|border)_color$/;
/**
* The plugin's `configDefaults`: the `c4` section's generated defaults without the element
* palette (D909). A palette key is in the resolved config only when an author set it, and then it
* wins over the theme's colour for that kind; left unset, the theme decides
* (`render/paint.ts`).
*/
const C4_PLUGIN_CONFIG_DEFAULTS = Object.fromEntries(Object.entries(c4ConfigDefaults).filter(([key]) => !PALETTE_KEY.test(key)));
/** The `C4DiagramConfig` defaults the layout falls back to. */
const C4_CONFIG_DEFAULTS = {
	diagramMarginX: c4Default("diagramMarginX"),
	diagramMarginY: c4Default("diagramMarginY"),
	c4ShapeMargin: c4Default("c4ShapeMargin"),
	c4ShapePadding: c4Default("c4ShapePadding"),
	width: c4Default("width"),
	nextLinePaddingX: c4Default("nextLinePaddingX"),
	c4ShapeInRow: c4Default("c4ShapeInRow"),
	c4BoundaryInRow: c4Default("c4BoundaryInRow"),
	wrap: c4Default("wrap")
};
/**
* The lengths a value below `LENGTH_MIN` falls back for: the schema's `minimum` for each, checked
* against it in `conformance/src/c4-layout-literals.spec.ts` (`nextLinePaddingX` has none).
*/
const LENGTHS = [
	"diagramMarginX",
	"diagramMarginY",
	"c4ShapeMargin",
	"c4ShapePadding",
	"width"
];
const LENGTH_MIN = 0;
/** The section the layout reads from the resolved config. */
function c4Section(config) {
	const section = config.c4;
	return section !== null && typeof section === "object" ? section : {};
}
/** The `c4beta` section from the resolved config (spec #730 T1; c4-beta reads this alone). */
function c4betaSection(config) {
	const section = config.c4beta;
	return section !== null && typeof section === "object" ? section : {};
}
/**
* The margin round a c4-beta drawing: `c4beta.diagramPadding` when it is a number (or a numeric
* string) of at least 0, else the schema's default (`gen:config`, from `C4BetaDiagramConfig`).
*/
function c4betaDiagramPadding(config) {
	const fallback = c4betaConfigDefaults.diagramPadding;
	if (fallback === void 0) throw new Error("The c4beta config section has no diagramPadding");
	return configNumber(c4betaSection(config).diagramPadding, 0) ?? fallback;
}
/**
* Whether an element of `kind` shows its type line: `c4beta.showStereotypes` is not `false` and
* `c4beta.hideStereotypes`, when it is a list, does not name the kind. A value of another type
* hides nothing (spec #730 T5).
*/
function c4betaStereotypeShown(config) {
	const { showStereotypes, hideStereotypes } = c4betaSection(config);
	const hidden = Array.isArray(hideStereotypes) ? hideStereotypes : [];
	return (kind) => showStereotypes !== false && !hidden.includes(kind);
}
/**
* The width a person's text wraps at when `c4beta.personWrappingWidth` is a number of at least 0;
* undefined otherwise, and the person wraps at the width of every other element (`c4.width` less
* twice `c4.c4ShapePadding`, in `measureSections`).
*/
function c4betaPersonWrappingWidth(config) {
	return configNumber(c4betaSection(config).personWrappingWidth, 0);
}
/** The layout's options from the resolved config. */
function c4LayoutConfig(config) {
	const given = c4Section(config);
	const out = { ...C4_CONFIG_DEFAULTS };
	for (const key of LENGTHS) {
		const n = configNumber(given[key]);
		if (n !== void 0 && n >= LENGTH_MIN) out[key] = n;
	}
	const nextLine = configNumber(given.nextLinePaddingX);
	if (nextLine !== void 0) out.nextLinePaddingX = nextLine;
	for (const key of ["c4ShapeInRow", "c4BoundaryInRow"]) {
		const n = configNumber(given[key]);
		if (n !== void 0 && Number.isInteger(n) && n >= 1) out[key] = n;
	}
	const root = config.wrap;
	const section = typeof given.wrap === "boolean" ? given.wrap : C4_CONFIG_DEFAULTS.wrap;
	const wrap = typeof root === "boolean" ? root : section;
	return {
		...out,
		wrap,
		wrapAll: root === true
	};
}
/**
* The `<prefix>FontFamily`, `FontSize` and `FontWeight` fonts of the `c4` section. A family
* the style check refuses falls back to the theme's, with one warning per key.
*/
function c4Fonts(config, family, warn) {
	const c4 = c4Section(config);
	const font = (prefix) => {
		const size = Number(c4Default(`${prefix}FontSize`));
		const key = `${prefix}FontFamily`;
		const f = c4[key];
		let safe;
		if (typeof f === "string" && f.trim() !== "") {
			safe = checkStyle(["font-family:" + f]).text["font-family"];
			if (safe === void 0) warn({
				code: "STYLE_VALUE_DROPPED",
				message: `Dropped c4.${key} ${JSON.stringify(f)}: it is not a font family Mermaid allows`,
				path: `c4.${key}`
			});
		}
		const s = fontSizePx(c4[`${prefix}FontSize`], size);
		return {
			family: safe ?? family,
			size: s !== void 0 && s > 0 ? s : size,
			weight: fontWeightOf(c4[`${prefix}FontWeight`], FONT_WEIGHT.bold, FONT_WEIGHT.normal)
		};
	};
	const elements = new Map(C4_ELEMENT_KINDS.map((k) => [k, font(k)]));
	return {
		element: (kind) => elements.get(kind) ?? elements.get("person"),
		boundary: font("boundary"),
		message: font("message")
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/cells.js
/**
* The least lengths in cells: a shape's padding round its text (its border and a space across,
* its border down), and the margin round a shape (its border, and a cell for an arrowhead or a
* line clear of a frame, both ways).
*/
const CELL_LEAST = {
	c4ShapePadding: {
		x: 2,
		y: 1
	},
	c4ShapeMargin: {
		x: 2,
		y: 2
	}
};
/** `cells` (a measurer in cells, the API's cell measurer) read as px at `size` a cell. */
function cellPxMeasurer(cells, size) {
	const metrics = {
		ascent: size.y,
		descent: 0,
		lineHeight: size.y
	};
	return {
		id: `c4-cells-${cells.id}`,
		width: (text, font, style) => cells.width(text, font, style) * size.x,
		metrics: () => metrics
	};
}
/**
* `config` on the grid of `units`: the profile's node padding added to `c4ShapePadding`, then
* each length raised to its least (one `C4_CONFIG_IGNORED` for each value set under it).
*/
function cellConfig(config, units, warn) {
	const size = units.pxPerUnit;
	const given = {
		c4ShapePadding: config.c4ShapePadding,
		c4ShapeMargin: config.c4ShapeMargin
	};
	const out = {
		...config,
		c4ShapePadding: given.c4ShapePadding + units.builder.nodePad.y * size.y
	};
	for (const key of ["c4ShapePadding", "c4ShapeMargin"]) {
		const least = Math.max(CELL_LEAST[key].x * size.x, CELL_LEAST[key].y * size.y);
		if (out[key] >= least) continue;
		warn({
			code: C4_CONFIG_IGNORED,
			path: `c4.${key}`,
			message: `c4.${key} ${given[key]} leaves too little room in text output; ${least} is used.`
		});
		out[key] = least;
	}
	return out;
}
/** The shapes' padding totals raised so each keeps its border round its text on the grid. */
function cellRoom(room, size) {
	const x = 2 * CELL_LEAST.c4ShapePadding.x * size.x;
	const y = 2 * CELL_LEAST.c4ShapePadding.y * size.y;
	const least = (p) => ({
		x: Math.max(p.x, x),
		y: Math.max(p.y, y)
	});
	return {
		...room,
		figure: false,
		cylinder: least(room.cylinder),
		queue: least(room.queue),
		subroutine: least(room.subroutine)
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/room.js
/** `units`' `labelPatch` (the px profile's without one) in px. */
function labelRoomOf(units) {
	const { builder, pxPerUnit } = units ?? pxProfile;
	return {
		x: builder.labelPatch.x * pxPerUnit.x,
		y: builder.labelPatch.y * pxPerUnit.y
	};
}
/**
* Classic C4's room: the `labelPatch` where the label is drawn as an edge-label tag; on the cell
* profile (text output, which frames its labels itself) the one-cell `textLabelPad` across.
*/
function classicLabelRoom(units) {
	return units?.id === "cell" ? {
		x: C4_METRICS.textLabelPad,
		y: 0
	} : labelRoomOf(units);
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/shapes.js
/**
* The five C4 shapes as the layout sees them (D446): which one an element is drawn as, its size
* around its text, and its outline as a union of rectangles and ellipses, which the router clips
* relations to (the reference implementation's `route.ts` `hit()` at commit 3a2f075, here with the
* rounded corners as well) and the invariants check ends against.
*
* Sizes follow v12's shapes with `c4.c4ShapePadding` as their padding and `c4.width` as their
* least width (`c4ShapeAdapter.ts`, `drawRect`): a rounded box `max(width, text + 2·pad)` by
* `text + 2·pad`; the person a head over a body in c4model.com's proportions (#683; on the cell
* profile 26 taller for its head); the cylinder `3·ry` taller for its caps; the
* queue `2·rx` wider; `fr-rect` 16 wider for its frame lines. The cylinder, the queue and
* `fr-rect` take their padding from the theme's shape rows instead (v12 `look: neo`, D152): the
* cylinder `cylinderPadding*`, the queue half of it (v12's tilted cylinder padded half what its
* cylinder did, in both looks), `fr-rect` `subroutinePadding*`; in the classic themes each is
* `2·pad`, as the others.
*/
/** v12 `c4ShapeAdapter.ts` `SHAPE_KEYWORDS`: `$shape`, `$sprite` and `$tags` words, any case. */
const KEYWORDS$1 = /* @__PURE__ */ new Map([
	["person", "person"],
	["box", "rounded"],
	["rounded", "rounded"],
	["cylinder", "cyl"],
	["database", "cyl"],
	["db", "cyl"],
	["queue", "h-cyl"],
	["pipe", "h-cyl"],
	["component", "fr-rect"]
]);
const keyword = (value) => value === void 0 ? void 0 : KEYWORDS$1.get(value.toLowerCase());
/** v12 `resolveNodeShape`: `$shape`, else `$sprite`, else a `$tags` word, else the kind. */
function shapeOf(element) {
	const explicit = keyword(element.shape) ?? keyword(element.sprite);
	if (explicit) return explicit;
	for (const tag of element.tags?.split(",") ?? []) {
		const tagged = keyword(tag.trim());
		if (tagged) return tagged;
	}
	const { family, store } = kindParts(element.kind);
	if (family === "person") return "person";
	if (store === "db") return "cyl";
	if (store === "queue") return "h-cyl";
	return "rounded";
}
/**
* The person's head and body in `box`. As a figure (the SVG, #683): the shared person figure's
* head, its radius from the width, at the top and overlapping the body. As a box (`figure`
* false, the text output's cell layout): 12.2.0's head of radius 13 in a 26 px row.
*/
function personParts({ x, y, width: w, height: h }, figure = true) {
	if (!figure) return {
		head: {
			cx: x + w / 2,
			cy: y + C4_METRICS.personHeadCentre,
			r: C4_METRICS.personHeadRadius
		},
		body: {
			x,
			y: y + C4_METRICS.personHead,
			width: w,
			height: h - C4_METRICS.personHead
		}
	};
	const r = personHead(w);
	const top = personNeck(r);
	return {
		head: {
			cx: x + w / 2,
			cy: y + r,
			r
		},
		body: {
			x,
			y: y + top,
			width: w,
			height: h - top
		}
	};
}
/**
* What of a shape a relation label must not cover: its box, or for a person drawn as a figure
* its head's square and its body, so that a label may sit in the empty corners beside the head
* (#955 review). On the cell profile a person is a box with a head row (`person-box`) and blocks
* its whole box, as text output frames it.
*/
function labelBlockers(box) {
	if (box.form !== "person") return [box];
	const { head, body } = personParts(box);
	return [{
		x: head.cx - head.r,
		y: head.cy - head.r,
		width: 2 * head.r,
		height: 2 * head.r
	}, body];
}
/**
* The part of a shape relations leave and reach from the side (D679): a person drawn as a
* figure offers its body, so that a line beside it ends on the body, not the head; any other
* shape (and a person on the cell profile, a box) offers its whole box. Ends are still clipped to
* the real outline.
*/
function portBox(box) {
	if (box.form !== "person") return box;
	return {
		...personParts(box).body,
		form: "rounded"
	};
}
/**
* How far below a shape's top the middle of its {@link portBox} lies, for a shape `h` high and
* `w` wide drawn as `form`: the line a row of shapes holding a person lines up on (D679).
*/
function portMiddle(form, w, h) {
	const port = portBox({
		x: 0,
		y: 0,
		width: w,
		height: h,
		form
	});
	return port.y + port.height / 2;
}
function shapeSize(shape, tw, th, { pad, least, figure, cylinder, queue, subroutine }) {
	const w = Math.max(least, tw + 2 * pad);
	const h = th + 2 * pad;
	switch (shape) {
		case "person":
			if (!figure) return {
				w,
				h: h + C4_METRICS.personHead,
				dx: 0,
				dy: C4_METRICS.personHead / 2
			};
			return {
				w,
				...personSize(w, h),
				dx: 0
			};
		case "cyl": return {
			...cylinderSize(tw, th, cylinder, 0, least),
			dx: 0
		};
		case "h-cyl": {
			const qh = th + queue.y;
			const rx = queueRx(qh);
			return {
				w: Math.max(least, tw + queue.x + 2 * rx),
				h: qh,
				dx: -rx / 2,
				dy: 0
			};
		}
		case "fr-rect": return {
			w: Math.max(least, tw + subroutine.x + 2 * C4_METRICS.frameInset),
			h: th + subroutine.y,
			dx: 0,
			dy: 0
		};
		case "rounded": return {
			w,
			h,
			dx: 0,
			dy: 0
		};
	}
}
const rectPiece = (x0, y0, x1, y1) => ({
	kind: "rect",
	x0,
	y0,
	x1,
	y1
});
const ellipse = (cx, cy, rx, ry) => ({
	kind: "ellipse",
	cx,
	cy,
	rx,
	ry
});
/** A rounded rectangle: two rectangles across and down, and a circle in each corner. */
function roundedPieces({ x, y, width: w, height: h }, radius) {
	const r = Math.min(radius, w / 2, h / 2);
	if (!(r > 0)) return [rectPiece(x, y, x + w, y + h)];
	return [
		rectPiece(x + r, y, x + w - r, y + h),
		rectPiece(x, y + r, x + w, y + h - r),
		ellipse(x + r, y + r, r, r),
		ellipse(x + w - r, y + r, r, r),
		ellipse(x + r, y + h - r, r, r),
		ellipse(x + w - r, y + h - r, r, r)
	];
}
/**
* The outline form of an element drawn as `shape`: on the cell profile (`cell`) a person is
* sized as a box with a head row (`cellRoom`), so its outline is `person-box`.
*/
const outlineForm = (shape, cell) => cell && shape === "person" ? "person-box" : shape;
/** The pieces of `box`'s outline. */
function piecesOf(box) {
	const { x, y, width: w, height: h } = box;
	switch (box.form) {
		case "person":
		case "person-box": {
			const { head, body } = personParts(box, box.form === "person");
			return [...roundedPieces(body, C4_METRICS.shapeRadius), ellipse(head.cx, head.cy, head.r, head.r)];
		}
		case "cyl": {
			const ry = capRy(w);
			return [
				rectPiece(x, y + ry, x + w, y + h - ry),
				ellipse(x + w / 2, y + ry, w / 2, ry),
				ellipse(x + w / 2, y + h - ry, w / 2, ry)
			];
		}
		case "h-cyl": {
			const rx = queueRx(h);
			return [
				rectPiece(x + rx, y, x + w - rx, y + h),
				ellipse(x + rx, y + h / 2, rx, h / 2),
				ellipse(x + w - rx, y + h / 2, rx, h / 2)
			];
		}
		case "frame": return roundedPieces(box, C4_METRICS.boundaryRadius);
		case "header":
		case "fr-rect": return [rectPiece(x, y, x + w, y + h)];
		case "rounded": return roundedPieces(box, C4_METRICS.shapeRadius);
	}
}
/** The sides of a box. */
const sidesOf = (r) => ({
	x0: r.x,
	y0: r.y,
	x1: r.x + r.width,
	y1: r.y + r.height
});
/** How far along the segment from `p` by `d` it first meets the rectangle; Infinity when it misses. */
const hitRect = (box, p, d) => clipSegment(p, d, box)?.[0] ?? 1e400;
function hitEllipse(p, { x: px, y: py }, { x: dx, y: dy }) {
	const ux = dx / p.rx;
	const uy = dy / p.ry;
	const vx = (px - p.cx) / p.rx;
	const vy = (py - p.cy) / p.ry;
	const a = ux * ux + uy * uy;
	const b = 2 * (ux * vx + uy * vy);
	const c = vx * vx + vy * vy - 1;
	const disc = b * b - 4 * a * c;
	if (a === 0 || disc < 0) return 1e400;
	const t = (-b - Math.sqrt(disc)) / (2 * a);
	if (t >= 0 && t <= 1) return t;
	return c <= 0 ? 0 : 1e400;
}
/** Where the segment from `p` to `q`, from outside, first meets `box`'s outline, as a fraction of it. */
function hit(box, p, q) {
	const d = {
		x: q.x - p.x,
		y: q.y - p.y
	};
	let t = 1e400;
	for (const piece of piecesOf(box)) {
		const at = piece.kind === "rect" ? hitRect(piece, p, d) : hitEllipse(piece, p, d);
		if (at < t) t = at;
	}
	return t;
}
/** Where along one axis `at + s·d` lies between lo and hi: every s, none, or an interval of s. */
function axisSpan(lo, hi, at, d) {
	if (d === 0) return at >= lo && at <= hi ? [-1e400, 1e400] : void 0;
	const u = (lo - at) / d;
	const v = (hi - at) / d;
	return [Math.min(u, v), Math.max(u, v)];
}
/** The s for which `p + s·n` is inside `piece`, as an interval; none when the line misses it. */
function spanIn(piece, p, n) {
	if (piece.kind === "rect") {
		const x = axisSpan(piece.x0, piece.x1, p.x, n.x);
		const y = axisSpan(piece.y0, piece.y1, p.y, n.y);
		if (!x || !y) return void 0;
		const lo = Math.max(x[0], y[0]);
		const hi = Math.min(x[1], y[1]);
		return lo <= hi ? [lo, hi] : void 0;
	}
	const [ux, uy] = [n.x / piece.rx, n.y / piece.ry];
	const [vx, vy] = [(p.x - piece.cx) / piece.rx, (p.y - piece.cy) / piece.ry];
	const a = ux * ux + uy * uy;
	const b = 2 * (ux * vx + uy * vy);
	const disc = b * b - 4 * a * (vx * vx + vy * vy - 1);
	if (a === 0 || disc < 0) return void 0;
	return [(-b - Math.sqrt(disc)) / (2 * a), (-b + Math.sqrt(disc)) / (2 * a)];
}
/** How far up from 0 the intervals cover without a gap; 0 when none holds 0. */
function reach(spans) {
	let far = 0;
	for (let grown = true; grown;) {
		grown = false;
		for (const [lo, hi] of spans) if (lo <= far && hi > far) {
			far = hi;
			grown = true;
		}
	}
	return far;
}
/**
* How far `p` can move along the unit vector `n` and stay inside `box`'s outline: against `n`,
* then along it; 0 each way when `p` is not inside.
*/
function insideAlong(box, p, n) {
	const spans = piecesOf(box).flatMap((piece) => {
		const s = spanIn(piece, p, n);
		return s ? [s] : [];
	});
	return [reach(spans.map(([lo, hi]) => [-hi, -lo])), reach(spans)];
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/grid.js
/**
* Gives each group its fill order (#730): its own `direction`, else its parent's, the top level's
* the last one at the top level (TB when none). `order` has parents before children.
*/
function setDirections(order, top) {
	const byIndex = new Map(order.map((g) => [g.index, g]));
	for (const g of order) {
		const direction = g.boundary?.direction ?? (g.index < 0 ? top : byIndex.get(g.parent)?.direction);
		if (direction) g.direction = direction;
	}
}
/**
* The top-level boundaries' parents with every parent cycle broken (D454): on each cycle, the
* boundary first in the model is moved to the top level. Returns the parents and the boundaries
* moved.
*/
function brokenCycles(model) {
	const n = model.boundaries.length;
	const parents = model.boundaries.map((b) => b.parent >= 0 && b.parent < n ? b.parent : -1);
	const state = new Array(n).fill(0);
	const moved = [];
	for (let start = 0; start < n; start++) {
		if (state[start] !== 0) continue;
		const walk = [];
		let at = start;
		while (at >= 0 && state[at] === 0) {
			state[at] = 1;
			walk.push(at);
			at = parents[at];
		}
		if (at >= 0 && state[at] === 1) {
			const cycle = walk.slice(walk.indexOf(at));
			const first = Math.min(...cycle);
			parents[first] = -1;
			moved.push(first);
		}
		for (const i of walk) state[i] = 2;
	}
	return {
		parents,
		moved
	};
}
const FLOWS = {
	TB: {
		columns: false,
		reversed: false
	},
	BT: {
		columns: false,
		reversed: true
	},
	LR: {
		columns: true,
		reversed: false
	},
	RL: {
		columns: true,
		reversed: true
	}
};
/** A group's fill order. */
const flowOf = (group) => FLOWS[group.direction ?? "TB"];
/**
* Places boxes in lines from (0, 0): the members left to right in rows (TB), or top to bottom
* in columns (LR); a reversed flow puts the lines in the opposite order (BT reverses the rows,
* RL mirrors the columns). Returns the width and height they take.
*/
function rows(boxes, layout, flow) {
	if (!flow.columns) return horizontal(boxes, layout, flow.reversed);
	const size = columns(boxes, layout);
	if (flow.reversed) mirror(boxes, size);
	return size;
}
/** A member's port middle below its top: its own middle unless it says otherwise. */
const middleOf = (box) => box.portMiddle ?? box.h / 2;
/**
* The row from `from`: its members line up their tops, or, when one has a port middle of its
* own (a person, D679), their port middles; it is as tall as that makes it.
*/
function lineAt(boxes, from, to) {
	const members = boxes.slice(from, to);
	const middle = members.some((b) => b.portMiddle !== void 0) ? Math.max(...members.map(middleOf)) : void 0;
	return {
		from,
		to,
		middle,
		h: Math.max(0, ...members.map((b) => (middle === void 0 ? 0 : middle - middleOf(b)) + b.h))
	};
}
/**
* The members of each line run left to right, each `gapX` (or its own `gapAfter`) from the
* next, and the lines go down, or up when `reversed`. In a reversed row whose tops line up, a
* box shorter than its row sits at the row's bottom, as mirrored rows did.
*/
function horizontal(boxes, { perRow, gapX, gapY, indent }, reversed = false) {
	const least = boxes.length > perRow ? Math.min(0, indent) : 0;
	const lines = [];
	let width = 0;
	for (let from = 0; from < boxes.length; from += perRow) {
		const to = Math.min(boxes.length, from + perRow);
		width = Math.max(width, placeAcross(boxes, from, to, (from === 0 ? 0 : indent) - least, gapX));
		lines.push(lineAt(boxes, from, to));
	}
	let y = 0;
	for (const line of reversed ? [...lines].reverse() : lines) {
		for (let i = line.from; i < line.to; i++) boxes[i].y = y + offsetIn(line, boxes[i], reversed);
		y += line.h + gapY;
	}
	return [width, boxes.length > 0 ? y - gapY : 0];
}
/** Places a row's members across from `x`; returns where its last one ends. */
function placeAcross(boxes, from, to, x, gapX) {
	let at = x;
	for (let i = from; i < to; i++) {
		const box = boxes[i];
		box.x = at;
		at += box.w + (i + 1 < to ? Math.max(gapX, box.gapAfter ?? 0) : 0);
	}
	return at;
}
/** A member's distance below its row's top. */
function offsetIn(line, box, reversed) {
	if (line.middle !== void 0) return line.middle - middleOf(box);
	return reversed ? line.h - box.h : 0;
}
/** `horizontal` with the axes swapped: members top to bottom, lines going right. */
function columns(boxes, layout) {
	const swapped = boxes.map((box) => ({
		x: box.y,
		y: box.x,
		w: box.h,
		h: box.w
	}));
	const [height, width] = horizontal(swapped, {
		...layout,
		gapX: layout.gapY,
		gapY: layout.gapX
	});
	boxes.forEach((box, i) => {
		box.x = swapped[i].y;
		box.y = swapped[i].x;
	});
	return [width, height];
}
/**
* The columns in the opposite order: the boxes mirrored across within the run's own extent (a
* box narrower than its column ends up at the column's far side).
*/
function mirror(boxes, [width]) {
	for (const box of boxes) box.x = width - box.x - box.w;
}
/**
* Lays out the groups: `order` is parents before children, `order[0]` the top level. `header`
* measures a boundary's header for the width its contents take and sets `head` and `headW`.
*/
function placeGrid(order, s, header) {
	const offsets = /* @__PURE__ */ new Map();
	for (let i = order.length - 1; i >= 0; i--) sizeGroup(order[i], s, header, offsets);
	for (const group of order) {
		const top = group.index < 0;
		const left = group.x + (top ? 0 : s.pad);
		const first = group.y + (top ? 0 : group.head + s.pad);
		const at = offsets.get(group);
		for (const node of group.nodes) {
			node.x += left + at.nodesX;
			node.y += first + at.nodesY;
		}
		for (const kid of group.kids) {
			kid.x += left + at.kidsX;
			kid.y += first + at.kidsY;
			kid.depth = group.depth + 1;
		}
	}
}
/**
* Places a group's elements and then its child boundaries in lines, sizes the group around them
* (the contents of a TB or BT group stack down, those of an LR or RL group side by side), and
* records where each part starts.
*/
function sizeGroup(group, s, header, offsets) {
	const flow = flowOf(group);
	const [gridW, gridH] = rows(group.nodes, {
		perRow: s.shapeInRow,
		gapX: s.shapeGapX,
		gapY: s.shapeGapY,
		indent: s.nextLinePaddingX
	}, flow);
	const [kidsW, kidsH] = rows(group.kids, {
		perRow: s.boundaryInRow,
		gapX: s.groupGapX,
		gapY: s.groupGapY,
		indent: 0
	}, flow);
	const gap = flow.columns ? s.groupGapX : s.groupGapY;
	const nodesSize = flow.columns ? gridW : gridH;
	const kidsSize = flow.columns ? kidsW : kidsH;
	const between = nodesSize > 0 && kidsSize > 0 ? gap : 0;
	offsets.set(group, partOffsets(flow, nodesSize + between, kidsSize + between));
	const contentW = flow.columns ? gridW + between + kidsW : Math.max(gridW, kidsW);
	if (group.index < 0) {
		group.w = contentW;
		group.h = flow.columns ? Math.max(gridH, kidsH) : gridH + between + kidsH;
		return;
	}
	header(group, contentW);
	group.w = Math.max(contentW + 2 * s.pad, group.headW + 2 * s.headPadX);
	group.h = flow.columns ? group.head + s.pad + Math.max(gridH, kidsH) + s.pad : group.head + s.pad + gridH + between + kidsH + s.pad;
}
/**
* The starts of the elements and the child boundaries: the boundaries after the elements in TB
* and LR, before them in BT and RL. `afterNodes` and `afterKids` are each part's size and the
* gap.
*/
function partOffsets(flow, afterNodes, afterKids) {
	const [nodes, kids] = flow.reversed ? [afterKids, 0] : [0, afterNodes];
	return flow.columns ? {
		nodesX: nodes,
		nodesY: 0,
		kidsX: kids,
		kidsY: 0
	} : {
		nodesX: 0,
		nodesY: nodes,
		kidsX: 0,
		kidsY: kids
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/channels.js
/**
* The C4 router's last search before a straight line (#774): an orthogonal path through the
* channels between the shapes, for a relation that no elbow of two bends clears. The lanes run
* down the middle between each two neighbouring shape edges (and a lane out past the drawing on
* each side), so every channel between two shapes holds one. The path through them with the
* least length, bends and crossings of the lines already routed is found with Dijkstra's search.
* Shapes are their boxes, as the router's other clearance checks read them.
*
* Every lane crossing and every step of the search is charged to the router's work budget
* (R-SEC-5): when it is spent the search stops, and the line goes straight.
*/
/** The four ways, as steps along x and y; a way and its reverse are `d` and `d ^ 1`. */
const WAYS = [
	[1, 0],
	[-1, 0],
	[0, 1],
	[0, -1]
];
const wayOf = (dx, dy) => WAYS.findIndex(([x, y]) => x === dx && y === dy);
/**
* The lanes along one axis: the middle between each two neighbouring edges, one lane out past the
* first and the last edge, and the ports' own lines; sorted, each once.
*/
function lanesOf(edges, ports) {
	const sorted = [...new Set(edges)].sort((p, q) => p - q);
	const out = new Set(ports);
	if (sorted.length) {
		out.add(sorted[0] - C4_METRICS.lane);
		out.add(sorted[sorted.length - 1] + C4_METRICS.lane);
	}
	for (let i = 1; i < sorted.length; i++) out.add((sorted[i - 1] + sorted[i]) / 2);
	return [...out].sort((p, q) => p - q);
}
/** The first index in sorted `list` at or past `v` (past it when `past`). */
function lowerBound(list, v, past = false) {
	let lo = 0;
	let hi = list.length;
	while (lo < hi) {
		const mid = lo + hi >> 1;
		if (list[mid] < v || past && list[mid] === v) lo = mid + 1;
		else hi = mid;
	}
	return lo;
}
/** A min-heap of search states by cost, ties in the order pushed, so the search is deterministic. */
var Heap = class {
	items = [];
	seq = 0;
	get size() {
		return this.items.length;
	}
	push(cost, state) {
		const items = this.items;
		items.push([
			cost,
			this.seq++,
			state
		]);
		let i = items.length - 1;
		while (i > 0) {
			const up = i - 1 >> 1;
			if (!before(items[i], items[up])) break;
			[items[i], items[up]] = [items[up], items[i]];
			i = up;
		}
	}
	pop() {
		const items = this.items;
		const top = items[0];
		const last = items.pop();
		if (items.length) {
			items[0] = last;
			let i = 0;
			for (;;) {
				const l = 2 * i + 1;
				const r = l + 1;
				let least = i;
				if (l < items.length && before(items[l], items[least])) least = l;
				if (r < items.length && before(items[r], items[least])) least = r;
				if (least === i) break;
				[items[i], items[least]] = [items[least], items[i]];
				i = least;
			}
		}
		return [top[0], top[2]];
	}
};
const before = (p, q) => p[0] < q[0] || p[0] === q[0] && p[1] < q[1];
/**
* Counts each of `stretches` (at, from, to) across the steps it cuts: a level stretch at y cuts
* the steps down that pass y between its ends, an upright one the steps across.
*/
function mark(count, stretches, [along, other], index, work) {
	work.charge(stretches.length / 3);
	for (let k = 0; k < stretches.length; k += 3) {
		const j = lowerBound(other, stretches[k]) - 1;
		if (j < 0 || j + 1 >= other.length) continue;
		const i1 = lowerBound(along, stretches[k + 2]);
		for (let i = lowerBound(along, stretches[k + 1], true); i < i1; i++) count[index(i, j)]++;
	}
}
function gridOf({ starts, ends, blocks, taken }, work) {
	const ports = [...starts, ...ends];
	const xs = lanesOf(blocks.flatMap((b) => [b.x, b.x + b.width]), ports.map((p) => p.x));
	const ys = lanesOf(blocks.flatMap((b) => [b.y, b.y + b.height]), ports.map((p) => p.y));
	work.charge(xs.length * ys.length + blocks.length);
	if (work.done) return void 0;
	const blocked = new Uint8Array(xs.length * ys.length);
	for (const b of blocks) {
		const i1 = lowerBound(xs, b.x + b.width, true);
		const j0 = lowerBound(ys, b.y);
		const j1 = lowerBound(ys, b.y + b.height, true);
		for (let i = lowerBound(xs, b.x); i < i1; i++) for (let j = j0; j < j1; j++) blocked[i * ys.length + j] = 1;
	}
	for (const p of ports) blocked[lowerBound(xs, p.x) * ys.length + lowerBound(ys, p.y)] = 0;
	const ny = ys.length;
	const down = new Uint16Array(blocked.length);
	const across = new Uint16Array(blocked.length);
	mark(down, taken.level, [xs, ys], (i, j) => i * ny + j, work);
	mark(across, taken.upright, [ys, xs], (j, i) => i * ny + j, work);
	return {
		xs,
		ys,
		blocked,
		down,
		across
	};
}
/** The grid crossings of the path that ends in `state`, from its first, walked back through `from`. */
function walk(state, from) {
	const out = [];
	for (let s = state; s >= 0; s = from[s]) out.push(s >> 2);
	return out.reverse();
}
/** The corners of a path through grid crossings `nodes`, as x, y pairs: its ends and its bends. */
function cornersOf(nodes, { xs, ys }) {
	const at = nodes.map((n) => [xs[Math.floor(n / ys.length)], ys[n % ys.length]]);
	const out = [];
	at.forEach(([x, y], k) => {
		const prev = at[k - 1];
		const next = at[k + 1];
		if (prev && next && (prev[0] === x && x === next[0] || prev[1] === y && y === next[1])) return;
		out.push(x, y);
	});
	return out;
}
/** Steps from `state` (a crossing and the way it was reached) to each open neighbour, not back. */
function relax({ grid, best, from, heap }, state, cost) {
	const { xs, ys, blocked, down, across } = grid;
	const ny = ys.length;
	const n = state >> 2;
	const way = state & 3;
	const i = Math.floor(n / ny);
	const j = n % ny;
	WAYS.forEach(([dx, dy], next) => {
		const ni = i + dx;
		const nj = j + dy;
		if (next === (way ^ 1) || ni < 0 || nj < 0 || ni >= xs.length || nj >= ny) return;
		const m = ni * ny + nj;
		if (blocked[m]) return;
		const bend = next === way ? 0 : C4_METRICS.channelBend;
		const cut = dx ? across[Math.min(i, ni) * ny + j] : down[i * ny + Math.min(j, nj)];
		const total = cost + Math.abs(xs[ni] - xs[i]) + Math.abs(ys[nj] - ys[j]) + bend + cut * C4_METRICS.channelCrossing;
		const t = m * 4 + next;
		if (total < best[t]) {
			best[t] = total;
			from[t] = state;
			heap.push(total, t);
		}
	});
}
/**
* The path with the least length, bends and crossings (each bend costing `M.channelBend`, each
* crossing of a stretch in `taken` `M.channelCrossing`) from one of `starts` to one of `ends`,
* along the lanes between `blocks` (the ends' own shapes among them): it leaves a start the way
* the port faces, and reaches an end against the way its port faces. Undefined when no path is
* clear, or when the work budget is spent.
*/
function channelPath(ground, work) {
	const { starts, ends } = ground;
	const grid = gridOf(ground, work);
	if (!grid) return void 0;
	const ny = grid.ys.length;
	const node = (p) => lowerBound(grid.xs, p.x) * ny + lowerBound(grid.ys, p.y);
	const best = new Float64Array(grid.xs.length * ny * 4).fill(1e400);
	const search = {
		grid,
		best,
		from: new Int32Array(best.length).fill(-1),
		heap: new Heap()
	};
	for (const p of starts) {
		const s = node(p) * 4 + wayOf(p.dx, p.dy);
		best[s] = 0;
		search.heap.push(0, s);
	}
	const goal = /* @__PURE__ */ new Map();
	ends.forEach((p, k) => goal.set(node(p) * 4 + wayOf(-p.dx, -p.dy), k));
	while (search.heap.size) {
		work.charge(1);
		if (work.done) return void 0;
		const [cost, state] = search.heap.pop();
		if (cost > best[state]) continue;
		const end = goal.get(state);
		if (end === void 0) {
			relax(search, state, cost);
			continue;
		}
		const nodes = walk(state, search.from);
		const start = starts.findIndex((p) => node(p) === nodes[0]);
		return {
			points: cornersOf(nodes, grid),
			start,
			end
		};
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/route.js
/**
* The C4 relation router (D455): a straight line where it
* crosses no other shape; past a shape, an orthogonal elbow through a free lane in the gap
* between columns or rows, or a detour lane round the shapes in the way; ports spread along a
* side, reverse pairs shifted apart, self-loops on the right side.
*
* Added in the port (#774): a diagonal line that no elbow clears takes a path through the
* channels between the shapes (`./channels.ts`) instead of going straight through them. Only a
* spent work budget leaves it straight.
*
* Changed in the port: it returns plain data (corners and the label stretch; the renderer draws
* the path, `./path.ts`), lengths come from the metrics table, outlines are `./shapes.ts`'s
* (rounded corners included), and the path's arrowhead trims are left to the renderer.
*/
/** Whether a polyline (x, y pairs) crosses the rectangle. */
function crosses(points, box) {
	for (let i = 2; i < points.length; i += 2) {
		const px = points[i - 2];
		const py = points[i - 1];
		if (hitRect(box, {
			x: px,
			y: py
		}, {
			x: points[i] - px,
			y: points[i + 1] - py
		}) <= 1) return true;
	}
	return false;
}
/**
* The polyline a relation's label should keep off, as x, y pairs: its corners, or a self-loop's
* ends and control points (the box its curve stays in).
*/
function lineOf(points, controls) {
	if (!controls || controls.length < 4) return [...points];
	return [
		points[0],
		points[1],
		...controls,
		points[2],
		points[3]
	];
}
function contains$1(outer, inner) {
	return outer.x <= inner.x && outer.y <= inner.y && outer.x + outer.width >= inner.x + inner.width && outer.y + outer.height >= inner.y + inner.height;
}
const cx = (b) => b.x + b.width / 2;
const cy = (b) => b.y + b.height / 2;
/** Where on the outer box's nearest side a short line to the inner box starts. */
function nearestSide(outer, inner) {
	const left = inner.x - outer.x;
	const right = outer.x + outer.width - inner.x - inner.width;
	const top = inner.y - outer.y;
	const bottom = outer.y + outer.height - inner.y - inner.height;
	const least = Math.min(left, right, top, bottom);
	if (least === left || least === right) return [least === left ? outer.x : outer.x + outer.width, cy(inner)];
	return [cx(inner), least === bottom ? outer.y + outer.height : outer.y];
}
/** The unit normal of a line, to the left of its way in the drawing; a point reads as level. */
function unitNormal([px, py, qx, qy]) {
	const len = Math.hypot(qx - px, qy - py) || 1;
	return {
		x: -(qy - py) / len,
		y: (qx - px) / len
	};
}
/**
* One box holds the other: a short line from the nearest side of the outer box, moved along
* that side by `shift` (the outer box is `a` when `down`).
*/
function nestedLine(outer, inner, down, shift) {
	const [ox, oy] = nearestSide(outer, inner);
	const n = unitNormal([
		ox,
		oy,
		cx(inner),
		cy(inner)
	]);
	const s = down ? shift : -shift;
	const [sx, sy] = [ox + n.x * s, oy + n.y * s];
	const [ix, iy] = [cx(inner) + n.x * s, cy(inner) + n.y * s];
	const t = Math.min(hit(inner, {
		x: sx,
		y: sy
	}, {
		x: ix,
		y: iy
	}), 1);
	const mx = sx + (ix - sx) * t;
	const my = sy + (iy - sy) * t;
	return down ? [
		sx,
		sy,
		mx,
		my
	] : [
		mx,
		my,
		sx,
		sy
	];
}
/**
* The line between the middles of a and b before any shift. Shapes that share a column or a
* row are joined by an upright or level line through the shared span. Each shape offers its
* {@link portBox}: a person beside another shape is joined at its body (D679).
*/
function baseLine(outlineA, outlineB) {
	const a = portBox(outlineA);
	const b = portBox(outlineB);
	const x0 = Math.max(a.x, b.x);
	const x1 = Math.min(a.x + a.width, b.x + b.width);
	const y0 = Math.max(a.y, b.y);
	const y1 = Math.min(a.y + a.height, b.y + b.height);
	if (x0 < x1) return [
		(x0 + x1) / 2,
		cy(a),
		(x0 + x1) / 2,
		cy(b)
	];
	if (y0 < y1) return [
		cx(a),
		(y0 + y1) / 2,
		cx(b),
		(y0 + y1) / 2
	];
	return [
		cx(a),
		cy(a),
		cx(b),
		cy(b)
	];
}
/** The straight line from a to b, shifted sideways by `shift` while it still meets both. */
function apartLine(a, b, shift) {
	let [px, py, qx, qy] = baseLine(a, b);
	const len = Math.hypot(qx - px, qy - py) || 1;
	const nx = -(qy - py) / len * shift;
	const ny = (qx - px) / len * shift;
	let ta = hit(a, {
		x: qx + nx,
		y: qy + ny
	}, {
		x: px + nx,
		y: py + ny
	});
	let tb = hit(b, {
		x: px + nx,
		y: py + ny
	}, {
		x: qx + nx,
		y: qy + ny
	});
	if (ta <= 1 && tb <= 1) {
		px += nx;
		py += ny;
		qx += nx;
		qy += ny;
	} else {
		[px, py, qx, qy] = [
			cx(a),
			cy(a),
			cx(b),
			cy(b)
		];
		ta = Math.min(hit(a, {
			x: qx,
			y: qy
		}, {
			x: px,
			y: py
		}), 1);
		tb = Math.min(hit(b, {
			x: px,
			y: py
		}, {
			x: qx,
			y: qy
		}), 1);
	}
	return [
		qx + (px - qx) * ta,
		qy + (py - qy) * ta,
		px + (qx - px) * tb,
		py + (qy - py) * tb
	];
}
/** The straight line from a to b. */
function connect(a, b, shift) {
	const down = contains$1(a, b);
	if (down || contains$1(b, a)) return nestedLine(down ? a : b, down ? b : a, down, shift);
	return apartLine(a, b, shift);
}
/**
* How far the straight line between a and b can move to either side and still meet both
* outlines: the room the relations between them share (#680). It is how far each point the line
* runs from (a shape's middle, or the middle of the span two shapes share) can move across the
* line and stay inside its {@link portBox} (a person's body, D679), the lesser of the two, less
* `portInset`. Between nested
* boxes, along the side the short line leaves, from the middle of the inner box.
*/
function pairRoom(a, b) {
	const down = contains$1(a, b);
	if (down || contains$1(b, a)) {
		const inner = down ? b : a;
		const middle = {
			x: cx(inner),
			y: cy(inner)
		};
		const [ox, oy] = nearestSide(down ? a : b, inner);
		const n = unitNormal([
			ox,
			oy,
			middle.x,
			middle.y
		]);
		return Math.max(0, Math.min(...insideAlong(inner, middle, n)) - C4_METRICS.portInset);
	}
	const line = baseLine(a, b);
	const n = unitNormal(line);
	const reach = Math.min(...insideAlong(portBox(a), {
		x: line[0],
		y: line[1]
	}, n), ...insideAlong(portBox(b), {
		x: line[2],
		y: line[3]
	}, n));
	return Math.max(0, reach - C4_METRICS.portInset);
}
/** The sides of a box a line leaves or reaches. */
const SIDE = {
	left: 0,
	right: 1,
	top: 2,
	bottom: 3
};
/**
* The router's work counter (R-SEC-5, D455): the box and stretch comparisons it has made, against
* its budget. Once spent, the relations still to route go straight and their labels sit at their
* middle. Counted, never timed (R-ARCH-6), so the result is the same on every machine.
*/
var Work = class {
	budget;
	spent = 0;
	constructor(budget) {
		this.budget = budget;
	}
	charge(n) {
		this.spent += n;
	}
	get done() {
		return this.spent >= this.budget;
	}
};
/**
* What the routes drawn so far take up, so that the next keeps apart from them: upright
* stretches as x, top, bottom; level ones as y, left, right; and where lines leave or reach each
* side of a shape. Each scan is charged to `work`.
*/
var Lanes = class Lanes {
	work;
	upright = [];
	level = [];
	frames = [[], []];
	taken = /* @__PURE__ */ new Map();
	constructor(work) {
		this.work = work;
	}
	/** How far the lanes are filled, and the claims on the two ends of the next route. */
	mark(ends) {
		return {
			upright: this.upright.length,
			level: this.level.length,
			claims: ends.map((box) => [box, this.taken.get(box)?.length ?? 0])
		};
	}
	/** A copy of the lanes as they stood at `mark`, to try another way for the same relation. */
	fork({ upright, level, claims }) {
		const out = new Lanes(this.work);
		out.upright = this.upright.slice(0, upright);
		out.level = this.level.slice(0, level);
		out.frames = this.frames;
		out.taken = new Map(this.taken);
		for (const [box, length] of claims) out.taken.set(box, this.taken.get(box)?.slice(0, length) ?? []);
		this.work.charge((upright + level) / 3 + this.taken.size);
		return out;
	}
	/** Takes on what a fork of these lanes ended up with. */
	adopt(fork) {
		this.upright = fork.upright;
		this.level = fork.level;
		this.taken = fork.taken;
	}
	free(upright, at, a0, a1) {
		const lo = Math.min(a0, a1);
		const hi = Math.max(a0, a1);
		const near = (list, gap) => {
			this.work.charge(list.length / 3);
			for (let i = 0; i < list.length; i += 3) if (Math.abs(list[i] - at) < gap && list[i + 1] < hi && list[i + 2] > lo) return true;
			return false;
		};
		return !near(upright ? this.upright : this.level, C4_METRICS.near) && !near(this.frames[upright ? 0 : 1], C4_METRICS.frameNear);
	}
	/** Whether no upright or level stretch of a path takes another route's lane. */
	freePath(points) {
		for (let i = 2; i < points.length; i += 2) {
			const [px, py, qx, qy] = [
				points[i - 2],
				points[i - 1],
				points[i],
				points[i + 1]
			];
			if (!(px === qx ? this.free(true, px, py, qy) : py !== qy || this.free(false, py, px, qx))) return false;
		}
		return true;
	}
	crossings(points) {
		let count = 0;
		for (let i = 2; i < points.length; i += 2) {
			const upright = points[i] === points[i - 2];
			const at = upright ? points[i] : points[i + 1];
			const lo = Math.min(upright ? points[i - 1] : points[i - 2], upright ? points[i + 1] : points[i]);
			const hi = Math.max(upright ? points[i - 1] : points[i - 2], upright ? points[i + 1] : points[i]);
			const list = upright ? this.level : this.upright;
			this.work.charge(list.length / 3);
			for (let j = 0; j < list.length; j += 3) if (list[j] > lo && list[j] < hi && list[j + 1] < at && list[j + 2] > at) count++;
		}
		return count;
	}
	frame(box) {
		const { x, y, width: w, height: h } = box;
		this.frames[0].push(x, y, y + h, x + w, y, y + h);
		this.frames[1].push(y, x, x + w, y + h, x, x + w);
	}
	take(points) {
		for (let i = 2; i < points.length; i += 2) if (points[i] === points[i - 2]) this.upright.push(points[i], Math.min(points[i - 1], points[i + 1]), Math.max(points[i - 1], points[i + 1]));
		else if (points[i + 1] === points[i - 1]) this.level.push(points[i + 1], Math.min(points[i - 2], points[i]), Math.max(points[i - 2], points[i]));
	}
	/**
	* Where on one side of a shape a line can leave or arrive, between lo and hi: the places clear
	* of the lines already there, nearest `want` first.
	*/
	ports(box, side, want, [lo, hi]) {
		const used = this.taken.get(box) ?? [];
		const out = [];
		for (let k = 0; k < C4_METRICS.portTries && out.length < C4_METRICS.portCandidates; k++) {
			const at = want + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * C4_METRICS.portStep;
			if (at < lo || at > hi) continue;
			let clear = true;
			for (let i = 0; i < used.length; i += 2) if (used[i] === side && Math.abs(used[i + 1] - at) < C4_METRICS.portStep) clear = false;
			if (clear) out.push(at);
		}
		return out.length ? out : [want];
	}
	/** The stretches taken so far (`./channels.ts`'s `Taken`). */
	get stretches() {
		return {
			upright: this.upright,
			level: this.level
		};
	}
	claim(box, side, at) {
		const used = this.taken.get(box);
		if (used) used.push(side, at);
		else this.taken.set(box, [side, at]);
	}
};
/** Whether a polyline crosses none of `others` but the ends `a` and `b`; charged to `work`. */
function clearOf(points, others, [a, b], work) {
	work.charge(others.length);
	for (const o of others) if (o !== a && o !== b && crosses(points, sidesOf(o))) return false;
	return true;
}
/** The length of a path of upright and level stretches. */
function manhattan(points) {
	let length = 0;
	for (let i = 2; i < points.length; i += 2) length += Math.abs(points[i] - points[i - 2]) + Math.abs(points[i + 1] - points[i - 1]);
	return length;
}
/** Whether a path of upright and level stretches keeps `M.near` from every one of `boxes`. */
function keepsApart(points, boxes, work) {
	work.charge(boxes.length);
	return boxes.every((box) => {
		const { x0, y0, x1, y1 } = sidesOf(box);
		for (let i = 2; i < points.length; i += 2) {
			const [px, py, qx, qy] = [
				points[i - 2],
				points[i - 1],
				points[i],
				points[i + 1]
			];
			const dx = Math.max(x0 - Math.max(px, qx), 0, Math.min(px, qx) - x1);
			const dy = Math.max(y0 - Math.max(py, qy), 0, Math.min(py, qy) - y1);
			if (Math.hypot(dx, dy) < C4_METRICS.near) return false;
		}
		return true;
	});
}
/** The route for a line with corners through `points`; `along` is the stretch its label sits on. */
function bent(points, along, label) {
	const n = points.length;
	return {
		kind: "bent",
		points,
		sdx: -Math.sign(points[2] - points[0]),
		sdy: -Math.sign(points[3] - points[1]),
		edx: Math.sign(points[n - 2] - points[n - 4]),
		edy: Math.sign(points[n - 1] - points[n - 3]),
		x0: points[along],
		y0: points[along + 1],
		x1: points[along + 2],
		y1: points[along + 3],
		nx: 0,
		ny: 0,
		lean: 0,
		room: C4_METRICS.wide,
		...label
	};
}
/** Lanes across the gap from lo to hi, the middle first. */
function across$1(lo, hi) {
	const out = [];
	const mid = (lo + hi) / 2;
	const step = Math.max(C4_METRICS.laneStep, (hi - lo) / C4_METRICS.laneSplit);
	for (let k = 0; k < C4_METRICS.acrossTries; k++) {
		const at = mid + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * step;
		if (at >= lo + C4_METRICS.near && at <= hi - C4_METRICS.near) out.push(at);
	}
	return out;
}
/**
* Ports along a side of `box`, clear of its corners: along y on the left and right (on its
* {@link portBox}, a person's body, D679), else along x. A `want` outside the side moves to its
* nearest end.
*/
function portsOn(lanes, box, side, want) {
	const upright = side === SIDE.left || side === SIDE.right;
	const port = upright ? portBox(box) : box;
	const lo = upright ? port.y + C4_METRICS.portInset : port.x + C4_METRICS.portInset;
	const hi = upright ? port.y + port.height - C4_METRICS.portInset : port.x + port.width - C4_METRICS.portInset;
	return lanes.ports(box, side, Math.min(hi, Math.max(lo, want)), [lo, hi]);
}
function elbow(a, b, others, lanes) {
	const ax = cx(a);
	const ay = cy(a);
	const bx = cx(b);
	const by = cy(b);
	let best;
	const rest = others.filter((o) => o !== a && o !== b);
	let apart = true;
	const consider = (points, upright, sides) => {
		if (lanes.work.done) return;
		if (!clearOf(points, others, [a, b], lanes.work)) return;
		if (!lanes.freePath(points) || apart && !keepsApart(points, rest, lanes.work)) return;
		const cost = lanes.crossings(points) * C4_METRICS.elbowCrossingCost + manhattan(points);
		if (!best || cost < best.cost) best = {
			points,
			cost,
			upright,
			sides
		};
	};
	const search = (ports0, ports1, lanesAcross, tryLane) => {
		for (const p0 of ports0) for (const p1 of ports1) {
			const before = best;
			for (const lane of lanesAcross) {
				tryLane(p0, p1, lane);
				if (best !== before) return;
			}
		}
	};
	const sideToSide = () => {
		const right = bx > ax;
		const down = Math.sign(by - ay);
		const sides = right ? [SIDE.right, SIDE.left] : [SIDE.left, SIDE.right];
		search(portsOn(lanes, a, sides[0], ay + down * a.height / 4), portsOn(lanes, b, sides[1], by - down * b.height / 4), across$1(right ? a.x + a.width : b.x + b.width, right ? b.x : a.x), (y0, y1, lane) => {
			const x0 = lane + (ax - lane) * Math.min(hit(a, {
				x: lane,
				y: y0
			}, {
				x: ax,
				y: y0
			}), 1);
			const x1 = lane + (bx - lane) * Math.min(hit(b, {
				x: lane,
				y: y1
			}, {
				x: bx,
				y: y1
			}), 1);
			consider([
				x0,
				y0,
				lane,
				y0,
				lane,
				y1,
				x1,
				y1
			], true, sides);
		});
	};
	const topToBottom = () => {
		const below = by > ay;
		const sideways = Math.sign(bx - ax);
		const sides = below ? [SIDE.bottom, SIDE.top] : [SIDE.top, SIDE.bottom];
		search(portsOn(lanes, a, sides[0], ax + sideways * a.width / 4), portsOn(lanes, b, sides[1], bx - sideways * b.width / 4), across$1(below ? a.y + a.height : b.y + b.height, below ? b.y : a.y), (x0, x1, lane) => {
			const y0 = lane + (ay - lane) * Math.min(hit(a, {
				x: x0,
				y: lane
			}, {
				x: x0,
				y: ay
			}), 1);
			const y1 = lane + (by - lane) * Math.min(hit(b, {
				x: x1,
				y: lane
			}, {
				x: x1,
				y: by
			}), 1);
			consider([
				x0,
				y0,
				x0,
				lane,
				x1,
				lane,
				x1,
				y1
			], false, sides);
		});
	};
	const sweep = () => {
		if (a.x + a.width <= b.x || b.x + b.width <= a.x) sideToSide();
		if (a.y + a.height <= b.y || b.y + b.height <= a.y) topToBottom();
	};
	sweep();
	if (!best) {
		apart = false;
		sweep();
	}
	if (!best) return void 0;
	const { points, upright, sides } = best;
	lanes.take(points);
	lanes.claim(a, sides[0], upright ? points[1] : points[0]);
	lanes.claim(b, sides[1], upright ? points[7] : points[6]);
	return bent(points, 2, { room: upright ? C4_METRICS.narrow : C4_METRICS.wide });
}
const ONE_LOOP = {
	nth: 0,
	count: 1
};
/**
* Where on `a`'s right side its self-loops end: the middle, and how far from it either way. One
* loop alone sits at the middle of the box. Several share the stretch the outline has down the
* side, measured `shapeRadius` in from it (a person's body, not its head) (#680). Both keep
* `loopSpreadInset` clear of the ends.
*/
function loopStretch(a, count) {
	if (count === 1) return [cy(a), Math.max(0, a.height / 2 - C4_METRICS.loopSpreadInset)];
	const [up, down] = insideAlong(a, {
		x: a.x + a.width - C4_METRICS.shapeRadius,
		y: cy(a)
	}, {
		x: 0,
		y: 1
	});
	return [cy(a) + (down - up) / 2, Math.max(0, (up + down) / 2 - C4_METRICS.loopSpreadInset)];
}
/**
* A self-loop on the right side of `a`, its ends on the outline. With several loops on one
* shape (#680), each takes a stretch of the side of its own, the first at the top: their ends
* are spread evenly down the side, and no loop is taller than one alone. Past
* `half / near + 1/2` loops (`half` from {@link loopStretch}), their ends are closer than `near`.
*/
function loop(a, { nth, count }) {
	const [middle, half] = loopStretch(a, count);
	const spread = Math.min(half / (2 * count - 1), C4_METRICS.loopSpread);
	const x = a.x + a.width;
	const y = middle + (4 * nth - 2 * (count - 1)) * spread;
	const far = x + C4_METRICS.loop;
	const endAt = (yy) => far + (cx(a) - far) * Math.min(hit(a, {
		x: far,
		y: yy
	}, {
		x: cx(a),
		y: yy
	}), 1);
	const sx = endAt(y - spread);
	const ex = endAt(y + spread);
	const len = Math.hypot(C4_METRICS.loop, spread) || 1;
	const ux = C4_METRICS.loop / len;
	const uy = spread / len;
	return {
		kind: "loop",
		points: [
			sx,
			y - spread,
			ex,
			y + spread
		],
		controls: [
			far,
			y - spread * 2,
			far,
			y + spread * 2
		],
		sdx: -ux,
		sdy: uy,
		edx: -ux,
		edy: -uy,
		x0: far + C4_METRICS.loopLabelGap,
		y0: y,
		x1: far + C4_METRICS.loopLabelGap,
		y1: y,
		nx: 1,
		ny: 0,
		lean: 0,
		room: C4_METRICS.loopRoom
	};
}
/**
* Routes a relation from a to b. `shift` moves the line sideways, off the others between the
* same two shapes; it stays within their `pairRoom`. `loop` places a self-loop among the others
* on its shape. `others` are the shapes to steer clear of; undefined skips that check (over the
* budget). `lanes` holds what the routes before it take up, so that this one keeps apart from them.
*/
function route(a, b, options) {
	const { shift, others, headers = [], lanes } = options;
	if (a === b) return loop(a, options.loop ?? ONE_LOOP);
	const along = (blocks, on) => {
		const line = connect(a, b, shift);
		return (blocks && around({
			a,
			b,
			others: blocks,
			lanes: on,
			line,
			shift
		})) ?? straight(line, shift, on);
	};
	const mark = lanes.mark([a, b]);
	const plain = along(others, lanes);
	if (!others || lanes.work.done || clearOf(plain.points, headers, [a, b], lanes.work)) return plain;
	const trial = lanes.fork(mark);
	const steered = along([...others, ...headers], trial);
	if (!steersClear(steered, [a, b], [others, headers], lanes.work)) return plain;
	lanes.adopt(trial);
	return steered;
}
/**
* Whether a line steered round headers is worth taking: it crosses no header and no element, and
* where it bends it keeps `M.near` from every element but its ends (#1177). A straight one has
* kept that already (`pastHeaders`).
*/
function steersClear({ kind, points }, ends, [others, headers], work) {
	if (!clearOf(points, headers, ends, work) || !clearOf(points, others, ends, work)) return false;
	const rest = others.filter((o) => !ends.includes(o));
	return kind === "line" || keepsApart(points, rest, work);
}
/**
* The straight line from a to b moved sideways past the headers in its way (#997), where they
* alone block it and it is not already one of a pair: the nearest to the middle, within the room
* the two shapes share, that keeps `M.near` from every other box and off the lanes taken.
*/
function pastHeaders({ a, b, others, lanes, shift }, inTheWay) {
	if (shift !== 0 || others.some((o) => o.form !== "header" && inTheWay(o))) return void 0;
	const room = pairRoom(a, b);
	const rest = others.filter((o) => o !== a && o !== b);
	for (let k = 1; !lanes.work.done && Math.ceil(k / 2) * C4_METRICS.laneStep <= room; k++) {
		const line = connect(a, b, (k & 1 ? 1 : -1) * Math.ceil(k / 2) * C4_METRICS.laneStep);
		lanes.work.charge(rest.length);
		if (rest.every((o) => !crosses(line, grown(o, C4_METRICS.near))) && lanes.freePath(line)) return line;
	}
}
/** The sides of `box`, moved out by `by`. */
function grown(box, by) {
	const { x0, y0, x1, y1 } = sidesOf(box);
	return {
		x0: x0 - by,
		y0: y0 - by,
		x1: x1 + by,
		y1: y1 + by
	};
}
/**
* The way round the shapes in the way of the straight line from a to b: a detour for an upright
* or level line, else an elbow, else a path through the channels between the shapes. Undefined
* when nothing is in the way, when one holds the other, when no path is clear, or once the budget
* is spent.
*/
function around({ a, b, others, lanes, line, shift }) {
	const [sx, sy, ex, ey] = line;
	const inTheWay = (o) => o !== a && o !== b && hitRect(sidesOf(o), {
		x: sx,
		y: sy
	}, {
		x: ex - sx,
		y: ey - sy
	}) <= 1;
	lanes.work.charge(others.length);
	if (contains$1(a, b) || contains$1(b, a) || !others.some(inTheWay)) return void 0;
	const past = pastHeaders({
		a,
		b,
		others,
		lanes,
		line,
		shift
	}, inTheWay);
	if (past) return straight(past, 0, lanes);
	const upright = sx === ex;
	if (upright || sy === ey) return detour({
		a,
		b,
		others,
		lanes,
		upright,
		line,
		inTheWay
	});
	return elbow(a, b, others, lanes) ?? channel(a, b, others, lanes);
}
/** The straight line as a route, its label pushed to the side of `shift`. */
function straight(line, shift, lanes) {
	const [sx, sy, ex, ey] = line;
	const len = Math.hypot(ex - sx, ey - sy) || 1;
	const dx = (ex - sx) / len;
	const dy = (ey - sy) / len;
	if (sx === ex || sy === ey) lanes.take([
		sx,
		sy,
		ex,
		ey
	]);
	return {
		kind: "line",
		points: [
			sx,
			sy,
			ex,
			ey
		],
		sdx: -dx,
		sdy: -dy,
		edx: dx,
		edy: dy,
		x0: sx,
		y0: sy,
		x1: ex,
		y1: ey,
		nx: Math.sign(shift) * -dy,
		ny: Math.sign(shift) * dx,
		lean: 0,
		room: Math.abs(dx) > Math.abs(dy) ? C4_METRICS.narrow : C4_METRICS.wide
	};
}
/** The side of a box a detour leaves from. */
function detourSide(upright, forward) {
	if (upright) return forward ? SIDE.right : SIDE.left;
	return forward ? SIDE.bottom : SIDE.top;
}
/** An upright or level line past shapes: a lane round them on one side. */
function detour({ a, b, others, lanes, upright, line, inTheWay }) {
	const [sx, sy, ex, ey] = line;
	const laneOn = (forward) => {
		let lane = forward ? -1e400 : 1e400;
		const widen = (box) => {
			const edge = upright ? box.x : box.y;
			lane = forward ? Math.max(lane, edge + (upright ? box.width : box.height)) : Math.min(lane, edge);
		};
		widen(a);
		widen(b);
		lanes.work.charge(others.length);
		for (const o of others) if (inTheWay(o)) widen(o);
		return lane;
	};
	const lo = upright ? Math.min(a.y, b.y) : Math.min(a.x, b.x);
	const hi = upright ? Math.max(a.y + a.height, b.y + b.height) : Math.max(a.x + a.width, b.x + b.width);
	const outside = (forward, lane) => {
		lanes.work.charge(others.length);
		for (const o of others) {
			if (o === a || o === b) continue;
			const near = upright ? o.y < hi && o.y + o.height > lo : o.x < hi && o.x + o.width > lo;
			const start = upright ? o.x : o.y;
			const end = start + (upright ? o.width : o.height);
			if (near && (forward ? end > lane : start < lane)) return false;
		}
		return true;
	};
	const ax = cx(a);
	const ay = cy(a);
	const bx = cx(b);
	const by = cy(b);
	const towards = upright ? Math.sign(by - ay) : Math.sign(bx - ax);
	const along = (forward) => {
		const lane = laneOn(forward);
		const sign = forward ? 1 : -1;
		const side = detourSide(upright, forward);
		const p0 = upright ? portsOn(lanes, a, side, ay + towards * a.height / 4)[0] : portsOn(lanes, a, side, ax + towards * a.width / 4)[0];
		const p1 = upright ? portsOn(lanes, b, side, by - towards * b.height / 4)[0] : portsOn(lanes, b, side, bx - towards * b.width / 4)[0];
		const pointsAt = (at) => {
			if (upright) {
				const x0 = at + (ax - at) * Math.min(hit(a, {
					x: at,
					y: p0
				}, {
					x: ax,
					y: p0
				}), 1);
				const x1 = at + (bx - at) * Math.min(hit(b, {
					x: at,
					y: p1
				}, {
					x: bx,
					y: p1
				}), 1);
				return [
					x0,
					p0,
					at,
					p0,
					at,
					p1,
					x1,
					p1
				];
			}
			const y0 = at + (ay - at) * Math.min(hit(a, {
				x: p0,
				y: at
			}, {
				x: p0,
				y: ay
			}), 1);
			const y1 = at + (by - at) * Math.min(hit(b, {
				x: p1,
				y: at
			}, {
				x: p1,
				y: by
			}), 1);
			return [
				p0,
				y0,
				p0,
				at,
				p1,
				at,
				p1,
				y1
			];
		};
		let points = pointsAt(lane + sign * C4_METRICS.lane);
		for (let k = 0; k <= C4_METRICS.laneTries; k++) {
			const at = lane + sign * (C4_METRICS.lane + k * C4_METRICS.laneStep);
			const tried = pointsAt(at);
			if (!clearOf(tried, others, [a, b], lanes.work)) continue;
			points = tried;
			if (lanes.free(upright, at, p0, p1)) return {
				points,
				side,
				p0,
				p1,
				step: k
			};
		}
		return {
			points,
			side,
			p0,
			p1,
			step: C4_METRICS.laneTries + 1
		};
	};
	const natural = upright ? ey > sy : ex < sx;
	const out = outside(natural, laneOn(natural));
	const back = outside(!natural, laneOn(!natural));
	const first = along(natural);
	const other = out === back ? along(!natural) : void 0;
	const cost = (way) => lanes.crossings(way.points) * C4_METRICS.detourCrossingCost + way.step;
	let forward = natural;
	if (back && !out) forward = !natural;
	else if (other && cost(other) < cost(first)) forward = !natural;
	const { points, side, p0, p1 } = forward === natural ? first : other ?? along(!natural);
	const sign = forward ? 1 : -1;
	lanes.take(points);
	lanes.claim(a, side, p0);
	lanes.claim(b, side, p1);
	return bent(points, 2, upright ? {
		nx: sign,
		lean: C4_METRICS.lean,
		room: C4_METRICS.narrow
	} : { room: C4_METRICS.wide });
}
/** Where on `side` of `box` a line towards `to` would leave: a quarter of the way from the middle. */
function portToward(lanes, box, side, to) {
	const at = portsOn(lanes, box, side, side === SIDE.left || side === SIDE.right ? cy(box) + Math.sign(cy(to) - cy(box)) * box.height / 4 : cx(box) + Math.sign(cx(to) - cx(box)) * box.width / 4)[0];
	if (side === SIDE.left) return {
		x: box.x,
		y: at,
		dx: -1,
		dy: 0,
		at
	};
	if (side === SIDE.right) return {
		x: box.x + box.width,
		y: at,
		dx: 1,
		dy: 0,
		at
	};
	if (side === SIDE.top) return {
		x: at,
		y: box.y,
		dx: 0,
		dy: -1,
		at
	};
	return {
		x: at,
		y: box.y + box.height,
		dx: 0,
		dy: 1,
		at
	};
}
/**
* Each stretch of a path but its first and last moved off the lanes other routes took, a lane
* step at a time either way while the path stays clear of the shapes, as a detour's lane moves.
*/
function settle(path, others, ends, lanes) {
	let points = path;
	for (let i = 2; i + 4 < points.length; i += 2) {
		const upright = points[i] === points[i + 2];
		const c = upright ? 0 : 1;
		const at = points[i + c];
		const [s0, s1] = [points[i + 1 - c], points[i + 3 - c]];
		if (lanes.free(upright, at, s0, s1)) continue;
		for (let k = 1; k <= 2 * C4_METRICS.laneTries; k++) {
			const moved = at + (k & 1 ? 1 : -1) * Math.ceil(k / 2) * C4_METRICS.laneStep;
			const tried = [...points];
			tried[i + c] = moved;
			tried[i + 2 + c] = moved;
			if (clearOf(tried, others, ends, lanes.work) && lanes.free(upright, moved, s0, s1)) {
				points = tried;
				break;
			}
		}
	}
	return points;
}
/** The end of the stretch from (px, py) into `box` along `port`'s line, on the box's outline. */
function onOutline(box, port, px, py) {
	const qx = port.dx ? cx(box) : px;
	const qy = port.dx ? py : cy(box);
	const t = Math.min(hit(box, {
		x: px,
		y: py
	}, {
		x: qx,
		y: qy
	}), 1);
	return [px + (qx - px) * t, py + (qy - py) * t];
}
/**
* A path from a to b through the channels between the shapes (`./channels.ts`), for a diagonal
* line that no elbow clears (#774). It may leave and reach any side, at the port an elbow would
* take there; its stretches move off the lanes other routes took; its label sits on its longest
* stretch between two bends. Undefined when no path is clear, or once the budget is spent.
*/
function channel(a, b, others, lanes) {
	const sides = [
		SIDE.left,
		SIDE.right,
		SIDE.top,
		SIDE.bottom
	];
	const starts = sides.map((side) => portToward(lanes, a, side, b));
	const ends = sides.map((side) => portToward(lanes, b, side, a));
	const found = channelPath({
		starts,
		ends,
		blocks: [...others, ...[a, b].filter((o) => !others.includes(o))],
		taken: lanes.stretches
	}, lanes.work);
	if (!found) return void 0;
	const points = settle(found.points, others, [a, b], lanes);
	const n = points.length;
	const start = starts[found.start];
	const end = ends[found.end];
	[points[0], points[1]] = onOutline(a, start, points[2], points[3]);
	[points[n - 2], points[n - 1]] = onOutline(b, end, points[n - 4], points[n - 3]);
	if (!clearOf(points, others, [a, b], lanes.work)) return void 0;
	lanes.take(points);
	lanes.claim(a, sides[found.start], start.at);
	lanes.claim(b, sides[found.end], end.at);
	let along = n > 6 ? 2 : 0;
	const length = (i) => Math.abs(points[i + 2] - points[i]) + Math.abs(points[i + 3] - points[i + 1]);
	for (let i = along; i + (n > 6 ? 6 : 4) <= n; i += 2) if (length(i) > length(along)) along = i;
	return bent(points, along, { room: points[along] === points[along + 2] ? C4_METRICS.narrow : C4_METRICS.wide });
}
/** The corners of a route as points. */
function pointsOf(flat) {
	const out = [];
	for (let i = 0; i + 1 < flat.length; i += 2) out.push({
		x: flat[i],
		y: flat[i + 1]
	});
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/pairs.js
/**
* Where each relation runs among the others between the same two shapes (#680): the sideways
* shift of its line, a self-loop's place among the loops on its shape, and whether its line is
* spaced a tag from the next (#955 review).
*/
function stackOf(count, room, tagStep) {
	const span = Math.max(0, count - 1) * tagStep;
	if (span <= 2 * room) return "column";
	return span / 2 <= 2 * room ? "stagger" : "squeezed";
}
/**
* Where each relation runs among the others between the same two shapes (#680). A self-loop
* gets its place among the loops on its shape. Any other relation moves sideways (along its own
* normal), in either direction: none for the only one, else the group spread in steps of
* `2 * pairShift` about the middle, the first statement's side first. A pair with one relation
* each way keeps `pairShift` to either side of the middle, as before repeated relations were
* kept. Where the lines run more across than up and down and carry tags (each relation's
* `tagStep`: its tag's height, at least a one-line tag's, and a `besideGap` either side), the
* step is at least the largest of the group's, so that each tag can sit on
* its own line (#955 review). Where the room the two shapes share (`pairRoom`) holds fewer
* steps, the steps shrink to fit it: down to half a tag the tags are staggered along their lines
* (D679, {@link stackOf}); past `2 * room / near + 1` relations the lines are closer than `near`
* and read as one band.
*/
function pairPlaces(drawn) {
	const groups = /* @__PURE__ */ new Map();
	const places = drawn.map(({ a, b, tagStep = 0 }) => {
		let g = groups.get(a)?.get(b) ?? groups.get(b)?.get(a);
		if (!g) {
			g = {
				a,
				b,
				count: 0,
				tagStep: 0
			};
			let ends = groups.get(a);
			if (!ends) groups.set(a, ends = /* @__PURE__ */ new Map());
			ends.set(b, g);
		}
		g.tagStep = Math.max(g.tagStep, tagStep);
		return [g, g.count++];
	});
	return drawn.map(({ a }, k) => {
		const [g, nth] = places[k];
		if (g.a === g.b) return {
			shift: 0,
			loop: {
				nth,
				count: g.count
			}
		};
		if (g.count < 2) return { shift: 0 };
		return placeIn(g, nth, a);
	});
}
/**
* The `nth` line between two shapes, drawn from `a`: shifted to its step, and, where the lines
* carry tags, spaced a tag apart or staggered (D679). An even line's tag keeps to the group's
* first shape, an odd one's to the other, so neighbouring tags stand at opposite ends.
*/
function placeIn(g, nth, a) {
	const tagged = g.tagStep > 0 && across(g.a, g.b);
	g.step ??= Math.min(Math.max(2 * C4_METRICS.pairShift, tagged ? g.tagStep : 0), 2 * pairRoom(g.a, g.b) / (g.count - 1));
	const side = ((g.count - 1) / 2 - nth) * g.step;
	const shift = a === g.a ? side : -side;
	return tagged ? {
		shift,
		...tagPlace(g, nth, a)
	} : { shift };
}
/** How a tagged line's tag stands: on its line a tag apart, staggered, or squeezed (D679). */
function tagPlace(g, nth, a) {
	const step = g.step;
	if (step < g.tagStep / 2) return { tagged: true };
	if (step >= g.tagStep) return {
		tagged: true,
		spaced: true
	};
	return {
		tagged: true,
		spaced: true,
		stagger: nth % 2 === 0 === (a === g.a) ? "start" : "end"
	};
}
/** Whether `outer` holds `inner` (a boundary and a shape in it). */
const contains = (outer, inner) => outer.x <= inner.x && outer.y <= inner.y && outer.x + outer.width >= inner.x + inner.width && outer.y + outer.height >= inner.y + inner.height;
/**
* Whether lines between `a` and `b` run more across than up and down, so that tags on lines side
* by side stack by their height: between shapes side by side, not one above the other or nested.
*/
function across(a, b) {
	if (contains(a, b) || contains(b, a)) return false;
	const dx = b.x + b.width / 2 - (a.x + a.width / 2);
	const dy = b.y + b.height / 2 - (a.y + a.height / 2);
	return Math.abs(dx) > Math.abs(dy);
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/label-text.js
/** Field `field` of `item`, whose value is `value`, as drawn; none when it is unset. */
function fieldText(item, field, value) {
	if (value === void 0) return void 0;
	return item.markdown?.includes(field) ? {
		text: value.slice(1, -1),
		markdown: true
	} : { text: value };
}
/** `parts` as one line. */
const joinTexts = (parts) => ({ line: parts });
/** Fixed words that are no label (a type name, the legend's heading): never markdown. */
const fixedText = (text) => ({ line: [text] });
/** The text as written: its parts joined, each field without a markdown string's backticks. */
const writtenText = (t) => "line" in t ? t.line.map((p) => typeof p === "string" ? p : p.text).join("") : t.text;
const RE_MARKDOWN_CHAR = /[*_`\\]/g;
const REFERENCE = {
	"*": "&#42;",
	_: "&#95;",
	"`": "&#96;",
	"\\": "&#92;"
};
const escaped = (text) => text.replace(RE_MARKDOWN_CHAR, (c) => REFERENCE[c] ?? c);
/**
* `t` as the label layout takes it: each field read by `read` (core's handler, which gives the
* render its warnings), the fixed words as written; markdown when a field is, the parts that
* are not then escaped.
*/
function readText(t, read) {
	const sources = ("line" in t ? t.line : [t]).map((p) => typeof p === "string" ? p : read(p));
	const markdown = sources.some((s) => typeof s !== "string" && s.markup === "markdown");
	let text = "";
	for (const s of sources) if (typeof s === "string") text += markdown ? escaped(s) : s;
	else text += markdown && s.markup !== "markdown" ? escaped(s.text) : s.text;
	return {
		text,
		markup: markdown ? "markdown" : "plain"
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/labels.js
/**
* Where each C4 relation's label goes (D455, the reference implementation's `render.ts` at commit
* 3a2f075): measured after routing, then placed along its line where it covers least of what it
* should keep off.
*/
/** A relation's drawn label: C4Dynamic numbers its relations in model order, from 1 (v12). */
function relationLabelText(model, rel, index) {
	const label = fieldText(rel, "label", rel.label) ?? { text: "" };
	return model.c4Type === "C4Dynamic" ? joinTexts([`${index + 1}: `, label]) : label;
}
/** A relation's `[techn]` line, when it has one. */
function relationTechnText(rel) {
	const techn = fieldText(rel, "techn", rel.techn);
	return techn?.text ? joinTexts([
		"[",
		techn,
		"]"
	]) : void 0;
}
/**
* What a label should not cover (the reference implementation's `render.ts`): shapes but their
* edges, arrowheads, boundary headers and the labels placed before it, as x0, y0, x1, y1 runs.
*/
var Taken = class {
	work;
	boxes = [];
	constructor(work) {
		this.work = work;
	}
	add(x0, y0, x1, y1) {
		this.boxes.push(x0, y0, x1, y1);
	}
	/** A square of half side `r` about (x, y). */
	around(x, y, r) {
		this.add(x - r, y - r, x + r, y + r);
	}
	/**
	* A boundary frame's border (D746): its four sides, each a strip `half` either side of the
	* dashed line, so that a label keeps off the border but may sit inside the frame or outside it.
	*/
	border({ x, y, width, height }, half) {
		const [x1, y1] = [x + width, y + height];
		this.add(x - half, y - half, x1 + half, y + half);
		this.add(x - half, y1 - half, x1 + half, y1 + half);
		this.add(x - half, y + half, x + half, y1 - half);
		this.add(x1 - half, y + half, x1 + half, y1 - half);
	}
	/** The area of the box x0, y0, x1, y1 that is taken. */
	covered(x0, y0, x1, y1) {
		const t = this.boxes;
		this.work.charge(t.length / 4);
		let area = 0;
		for (let i = 0; i < t.length; i += 4) {
			const w = Math.min(x1, t[i + 2]) - Math.max(x0, t[i]);
			if (w <= 0) continue;
			const h = Math.min(y1, t[i + 3]) - Math.max(y0, t[i + 1]);
			if (h > 0) area += w * h;
		}
		return area;
	}
};
/**
* Every relation's line, so that a label keeps off the others' (#522 final review): the
* stretches as x0, y0, x1, y1 runs, each with the index of the relation it is part of.
*/
var Lines = class {
	work;
	runs = [];
	owners = [];
	constructor(work) {
		this.work = work;
	}
	/** The polyline (x, y pairs) of relation `owner`. */
	add(owner, line) {
		for (let i = 2; i < line.length; i += 2) {
			this.runs.push(line[i - 2], line[i - 1], line[i], line[i + 1]);
			this.owners.push(owner);
		}
	}
	/** How many stretches of relations other than `own` clip the box x0, y0, x1, y1 (Liang–Barsky). */
	through(own, x0, y0, x1, y1) {
		const t = this.runs;
		this.work.charge(this.owners.length);
		const box = {
			x0,
			y0,
			x1,
			y1
		};
		let count = 0;
		for (let k = 0; k < this.owners.length; k++) {
			if (this.owners[k] === own) continue;
			const i = 4 * k;
			const p = {
				x: t[i],
				y: t[i + 1]
			};
			if (hitRect(box, p, {
				x: t[i + 2] - p.x,
				y: t[i + 3] - p.y
			}) <= 1) count++;
		}
		return count;
	}
};
const offset = (v) => v ? Math.max(-C4_METRICS.maxOffset, Math.min(C4_METRICS.maxOffset, v)) : 0;
/**
* A placed label, for the labels after it: one to cover least of, and with tags one never to
* cover, since a tag is opaque (#955 review).
*/
function keepOff(keep, { x0, y0, x1, y1 }) {
	if (!keep) return;
	keep.taken.add(x0, y0, x1, y1);
	if (keep.tags) keep.blocked.add(x0, y0, x1, y1);
}
/** How much of a label box it must not cover: `blocked`, the frames' borders, its own heads. */
function forbidden(keep, box) {
	const [rest, border] = forbiddenParts(keep, box);
	return rest + border;
}
/** {@link forbidden} in two: what is not the frames' borders, and what is. */
function forbiddenParts(keep, { x0, y0, x1, y1 }) {
	const border = keep.borders?.covered(x0, y0, x1, y1) ?? 0;
	let area = keep.blocked.covered(x0, y0, x1, y1);
	const h = keep.heads;
	keep.work.charge(h.length / 2);
	for (let i = 0; i < h.length; i += 2) {
		const w = Math.min(x1, h[i] + C4_METRICS.arrow) - Math.max(x0, h[i] - C4_METRICS.arrow);
		const t = Math.min(y1, h[i + 1] + C4_METRICS.arrow) - Math.max(y0, h[i + 1] - C4_METRICS.arrow);
		if (w > 0 && t > 0) area += w * t;
	}
	return [area, border];
}
const widthOf = (m) => m?.text.width ?? 0;
const heightOf = (m) => m?.text.height ?? 0;
/**
* A relation's label and `[techn]`, measured as they are drawn: wrapped at `room` (the room its
* line leaves) when every text wraps; none when it has neither.
*/
function measureLabel({ model, config, fonts, measure, labelRoom }, rel, index, room) {
	const wrap = config.wrapAll ? room : 1e400;
	const label = measure(relationLabelText(model, rel, index), fonts.message, wrap, 0, "edge");
	const techn = measure(relationTechnText(rel), fonts.message, wrap, Style.Italic, "edge");
	if (!label && !techn) return void 0;
	return {
		label,
		techn,
		lw: Math.max(widthOf(label), widthOf(techn)) + labelRoom.x,
		lh: heightOf(label) + heightOf(techn) + labelRoom.y
	};
}
/**
* A relation's label and `[techn]`, measured and placed along its line (the reference
* implementation's `render.ts`): on the line, or beside it when another relation runs the opposite
* way, moved by the author's offsets; with `taken`, slid to the spot that covers least of it (and
* added to it). Measured after routing, as the reference implementation does: its wrap width (the
* route's `room`) depends on the line it sits on.
*/
function placeLabel({ rel, index, r, input, keep, place }) {
	const measured = measureLabel(input, rel, index, r.room);
	if (!measured) return {
		cx: r.x0,
		top: r.y0,
		lw: 0,
		lh: 0
	};
	const { label, techn, lw, lh } = measured;
	const { at, dx, dy, crowded } = spotOf({
		rel,
		r,
		lw,
		lh,
		keep,
		place,
		tags: input.tags
	});
	const cx = r.x0 + (r.x1 - r.x0) * at + dx;
	const top = r.y0 + (r.y1 - r.y0) * at + dy - lh / 2;
	keepOff(keep, {
		x0: cx - lw / 2,
		y0: top,
		x1: cx + lw / 2,
		y1: top + lh
	});
	return {
		...label ? { label } : {},
		...techn ? { techn } : {},
		cx,
		top,
		lw,
		lh,
		...crowded ? { crowded: true } : {}
	};
}
/**
* Where a label goes: beside its line when another runs the opposite way, moved by the author's
* offsets; with `keep`, a staggered tag at its end of the line when that is clear (D679), else
* the spot that covers least ({@link clearest}). A tag on one of several lines between two
* shapes (`place.tagged`) that ends up off its line is crowded (D679): there was no room for it.
*/
function spotOf({ rel, r, lw, lh, keep, place, tags }) {
	const beside = Math.abs(r.nx) * (lw / 2) + Math.abs(r.ny) * (lh / 2) + C4_METRICS.besideGap;
	const aside = r.lean ? Math.max(0, Math.min(r.lean, beside - C4_METRICS.leanSlack)) : beside;
	const online = [r.nx * aside, r.ny * aside];
	const given = [online[0] + offset(rel.offsetX), online[1] + offset(rel.offsetY)];
	if (!keep) return {
		at: C4_METRICS.slide[0],
		dx: given[0],
		dy: given[1],
		crowded: false
	};
	const spot = staggeredSpot(r, lw, lh, keep, staggerEnd(rel, place)) ?? acrossBorders({
		r,
		lw,
		lh,
		given,
		online,
		keep
	});
	return crowdedAt(rel, place, r, boxOf(r, spot, lw, lh), tags) ? {
		...spot,
		crowded: true
	} : spot;
}
/**
* The clearest spot ({@link clearest}), off the frames' borders (D746), so that a tag slides off
* a border even where the author's offsets put it. A label does not float far off to clear a
* border (a line through a gap between two frames narrower than the label, or a short line from
* a frame's side): when the spot off the borders is crowded, or lies farther from the line, by
* more than half the label's smaller side, than the spot found with the borders left out, that
* spot is taken instead, when it clears the rest, and is crowded, for it lies across a border.
*/
function acrossBorders(input) {
	const [spot, across] = clearest(input);
	const reach = Math.min(input.lw, input.lh) / 2;
	const off = awayFromLine(input, spot);
	if (!across || !spot.crowded && off <= reach) return spot;
	if (across.crowded || sameSpot(spot, across)) return spot;
	const farther = off > awayFromLine(input, across) + reach;
	return spot.crowded || farther ? {
		...across,
		crowded: true
	} : spot;
}
const sameSpot = (p, q) => p.at === q.at && p.dx === q.dx && p.dy === q.dy;
/** How far the middle of the label at `spot` lies from its own line. */
function awayFromLine({ r, lw, lh }, spot) {
	const box = boxOf(r, spot, lw, lh);
	return distanceToLine(r, (box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2);
}
/** The end a staggered tag keeps to; none when not staggered or moved by the author's offsets. */
const staggerEnd = (rel, place) => movedByAuthor(rel) ? void 0 : place?.stagger;
/** Whether a tag that belongs on its line (`place.tagged`, D679) left it. */
const offItsLine = (place, r, box) => place?.tagged === true && !onOwnLine(r, box);
/**
* Whether a tag straddles its own line (D679): the line runs through the tag but not through
* its middle, so the tag is neither on its line nor beside it. A tag is opaque, so the line
* seems to end at its border.
*/
const straddles = (r, box) => onOwnLine(r, box) && distanceToLine(r, (box.x0 + box.x1) / 2, (box.y0 + box.y1) / 2) > C4_METRICS.onLineTolerance;
/** Whether the author moved a relation's label with `UpdateRelStyle` offsets (D455). */
const movedByAuthor = (rel) => Boolean(rel.offsetX) || Boolean(rel.offsetY);
/**
* Whether a placed tag is crowded: off the line it belongs on, or left straddling its line by
* the placement. A tag the author moved is where the author put it (D455), never crowded.
*/
const crowdedAt = (rel, place, r, box, tags) => tags && !movedByAuthor(rel) && (offItsLine(place, r, box) || straddles(r, box));
/** How far (x, y) lies from the nearest stretch of a relation's own line. */
function distanceToLine(r, x, y) {
	const line = lineOf(r.points, r.controls);
	let least = 1e400;
	for (let i = 2; i < line.length; i += 2) least = Math.min(least, toSegment(x, y, line.slice(i - 2, i + 2)));
	return least;
}
/** How far (x, y) lies from the segment `[px, py, qx, qy]`. */
function toSegment(x, y, [px, py, qx, qy]) {
	const [dx, dy] = [qx - px, qy - py];
	const len2 = dx * dx + dy * dy;
	const t = len2 > 0 ? Math.max(0, Math.min(1, ((x - px) * dx + (y - py) * dy) / len2)) : 0;
	return Math.hypot(x - (px + t * dx), y - (py + t * dy));
}
/**
* How far a tag keeps from each end of its line, from the line's end (D679): the arrowhead's
* length, then `tagClear` beyond it, as from a shape, and a pixel. A line without an arrowhead
* at that end keeps the same room, for a neighbouring line's arrowhead may sit level with it.
*/
const tagEndClear = () => C4_METRICS.arrow + C4_METRICS.tagClear + C4_METRICS.tagSlack;
/** The step between two tagged lines side by side: a one-line tag's height and a `besideGap` either side. */
function tagStepOf({ measure, fonts, labelRoom }) {
	const line = measure(fixedText("X"), fonts.message, 1e400);
	return line ? line.text.height + labelRoom.y + 2 * C4_METRICS.besideGap : 0;
}
/**
* The step a relation's tag needs between its line and the next (D679): its height and a
* `besideGap` either side, at least `base` (a one-line tag's, {@link tagStepOf}).
*/
const stepFor = (base, measured) => Math.max(base, (measured?.lh ?? 0) + 2 * C4_METRICS.besideGap);
/**
* A staggered tag's spot (D679): on its line, `tagEndClear` from the end it keeps to; none for a
* tag not staggered or moved by the author's offsets, one too long for its line, or one whose
* spot is not clear.
*/
function staggeredSpot(r, lw, lh, keep, end) {
	if (!end) return void 0;
	const [dx, dy] = [r.x1 - r.x0, r.y1 - r.y0];
	const len = Math.hypot(dx, dy);
	const t = (tagEndClear() + (Math.abs(dx) * lw + Math.abs(dy) * lh) / len / 2) / len;
	if (!(t <= .5)) return void 0;
	const spot = {
		at: end === "start" ? t : 1 - t,
		dx: 0,
		dy: 0,
		crowded: false
	};
	return isClear(keep, boxOf(r, spot, lw, lh)) ? spot : void 0;
}
/** The label box at a spot on `r`. */
function boxOf(r, { at, dx, dy }, lw, lh) {
	const x = r.x0 + (r.x1 - r.x0) * at + dx;
	const y = r.y0 + (r.y1 - r.y0) * at + dy;
	return {
		x0: x - lw / 2,
		y0: y - lh / 2,
		x1: x + lw / 2,
		y1: y + lh / 2
	};
}
/** Whether a label box covers nothing it should keep off, nor another relation's line. */
function isClear(keep, box) {
	return forbidden(keep, box) === 0 && keep.taken.covered(box.x0, box.y0, box.x1, box.y1) === 0 && keep.lines.through(keep.own, box.x0, box.y0, box.x1, box.y1) === 0;
}
/** Whether a relation's own line runs through its label box. */
const onOwnLine = (r, box) => crosses(lineOf(r.points, r.controls), box);
/**
* Where along the line, and how far off it, a `lw` × `lh` label goes. First on the line (the
* author's offsets, then none; a tag pushed beside its line also tries the line itself), slid to
* the spot that covers least of `taken` (the reference implementation's `render.ts`), each other
* relation's stretch through
* it costing `lineCover` of its area; a tag then also tries the finer steps of `fineSlide` on the
* line, so that one fitting between the shapes stays on it (#955 review); when that spot still
* costs anything, also beside the line on either side, a label's depth further out at each step. When no spot is clear, the search runs again with finer steps along the line
* (`fineSlide`) and beside it (`fineSplit` per depth), so a label wider than the gaps the coarse
* steps try still finds one between them; a label that found a clear spot is not moved. A spot
* that covers `forbidden` is never taken while another does not; when none clears it, the one
* that covers least of it is, and the label is crowded, as it is when the spot taken lies over
* another relation's line.
*
* With the frames' borders to keep off, the same search also finds the spot it would find with
* the borders left out (second), from the same spots: each is tried once, and its cost is
* counted once.
*/
function clearest(input) {
	const search = new SpotSearch(input);
	search.run();
	return search.results();
}
const sameOffset = (p, q) => p[0] === q[0] && p[1] === q[1];
/**
* The offsets a label tries on its line: the author's (`given`), then none of them (`online`).
* Offsets from the diagram are kept unless a spot on the line itself covers less. A tag pushed
* beside its line (another relation runs the opposite way) also tries the line itself, which
* lines spaced a tag apart leave clear.
*/
function onLineOffsets(given, online, tags) {
	const ons = sameOffset(given, online) ? [given] : [given, online];
	if (tags && !ons.some((p) => sameOffset(p, [0, 0]))) ons.push([0, 0]);
	return ons;
}
/**
* Beside the line, on either side, one label depth further out at each step: across the stretch
* the label sits on (a self-loop's has no length: then up and down).
*/
function besideFrame({ r, lw, lh, given, online }) {
	const len = Math.hypot(r.x1 - r.x0, r.y1 - r.y0);
	const [nx, ny] = len > 0 ? [-(r.y1 - r.y0) / len, (r.x1 - r.x0) / len] : [0, 1];
	return {
		nx,
		ny,
		half: Math.abs(nx) * (lw / 2) + Math.abs(ny) * (lh / 2) + C4_METRICS.besideGap,
		depth: Math.abs(nx) * lw + Math.abs(ny) * lh,
		ax: given[0] - online[0],
		ay: given[1] - online[1]
	};
}
/**
* One measure {@link SpotSearch} judges the spots by (with the frames' borders or without), and
* the best spot it has found by it so far. It takes the spots its own search would have tried:
* none once it found a clear one, none in the rest of a pass once stepping out is not worth it.
*/
var Judge = class {
	borders;
	best;
	least = 1e400;
	worst = 1e400;
	crossed = 0;
	clear = false;
	open = true;
	constructor(borders, start) {
		this.borders = borders;
		this.best = start;
	}
	get taking() {
		return this.open && !this.clear;
	}
	/** Whether a spot covering `bad` of what it must not cover is no better than the best. */
	worse(bad) {
		return bad > this.worst || bad === this.worst && bad > 0;
	}
	/** A spot tried: kept when it covers less than the best; the judge is done when it is clear. */
	offer(spot, bad, lines, cost) {
		if (bad < this.worst || cost < this.least) {
			[this.worst, this.least, this.crossed] = [
				bad,
				cost,
				lines
			];
			this.best = spot;
		}
		if (bad === 0 && cost === 0) this.clear = true;
	}
	/** Whether step `k` out is still worth a try: in reach, and cheaper than the best so far. */
	worthStepping(k, split, step) {
		return k < C4_METRICS.besideSteps * split && (this.worst > 0 || k * step < this.least);
	}
	result() {
		return {
			...this.best,
			crowded: this.worst > 0 || this.crossed > 0
		};
	}
};
/** The search {@link clearest} runs, and the best spots its judges have found so far. */
var SpotSearch = class {
	input;
	/** With the borders (when there are any), then, when there are, without them. */
	judges;
	/** What another relation's line through the label costs. */
	perLine;
	ons;
	frame;
	constructor(input) {
		this.input = input;
		const { lw, lh, given, keep } = input;
		const start = {
			at: C4_METRICS.slide[0],
			dx: given[0],
			dy: given[1]
		};
		this.judges = keep.borders ? [new Judge(true, start), new Judge(false, start)] : [new Judge(true, start)];
		this.perLine = C4_METRICS.lineCover * lw * lh;
		this.ons = onLineOffsets(given, input.online, keep.tags);
		this.frame = besideFrame(input);
	}
	/**
	* The coarse pass, then, for each judge that found no clear spot and whose best one is crowded
	* or whose label is a tag, the finer one: a tag keeps `tagClear` from the shapes without
	* floating a depth out.
	*/
	run() {
		const { tags } = this.input.keep;
		this.pass(C4_METRICS.slide, 1);
		for (const j of this.judges) j.open = j.worst > 0 || j.crossed > 0 || tags;
		if (this.judges.some((j) => j.taking)) this.pass(C4_METRICS.fineSlide, tags ? C4_METRICS.tagSplit : C4_METRICS.fineSplit);
	}
	results() {
		return [this.judges[0].result(), this.judges[1]?.result()];
	}
	/** Whether every judge has its spot: a clear one, or none more to take in this pass. */
	settled() {
		return !this.judges.some((j) => j.taking);
	}
	/**
	* One pass: `slides` along the line, then `split` steps beside it per label depth. A tag tries
	* the finer places on its line before any beside it (#955 review): one that fits between the
	* shapes stays on its line, where its bare text sat.
	*/
	pass(slides, split) {
		const finer = this.input.keep.tags && slides !== C4_METRICS.fineSlide;
		if (this.onLine(slides) || finer && this.onLine(C4_METRICS.fineSlide)) return;
		this.beside(slides, split);
	}
	onLine(slides) {
		return this.ons.some(([px, py]) => this.tryAt(slides, px, py, 0));
	}
	/**
	* Beside the line on either side, a step further out each time. Each depth out past the first
	* costs a share of a line through the label: a label keeps by its own line rather than move
	* far from it to clear another's.
	*/
	beside(slides, split) {
		const { nx, ny, half, depth, ax, ay } = this.frame;
		const step = C4_METRICS.besideStepCost * this.perLine / split;
		for (let k = 0; this.stepOut(k, split, step); k++) for (const side of [1, -1]) {
			const d = side * (half + k * depth / split);
			if (this.tryAt(slides, ax + nx * d, ay + ny * d, k / split)) return;
		}
	}
	/** Closes the judges for which step `k` out is not worth it; whether any still takes spots. */
	stepOut(k, split, step) {
		for (const j of this.judges) if (j.taking && !j.worthStepping(k, split, step)) j.open = false;
		return !this.settled();
	}
	/** Each place of `slides` along the line, (px, py) off it; true once every judge is settled. */
	tryAt(slides, px, py, away) {
		return slides.some((t) => this.tryOne(t, px, py, away));
	}
	/** One spot, offered to every judge still taking spots; true once every judge is settled. */
	tryOne(t, px, py, away) {
		const box = this.boxAt(t, px, py);
		const [rest, border] = forbiddenParts(this.input.keep, box);
		const bads = this.judges.map((j) => j.taking && !j.worse(rest + (j.borders ? border : 0)) ? rest + (j.borders ? border : 0) : -1);
		if (bads.every((bad) => bad < 0)) return false;
		const [lines, cost] = bads.includes(0) ? this.costOf(box, away) : [0, 1e400];
		const spot = {
			at: t,
			dx: px,
			dy: py
		};
		for (const [i, bad] of bads.entries()) if (bad > 0) this.judges[i].offer(spot, bad, 0, 1e400);
		else if (bad === 0) this.judges[i].offer(spot, 0, lines, cost);
		return this.settled();
	}
	boxAt(t, px, py) {
		const { r, lw, lh } = this.input;
		const [x, y] = [r.x0 + (r.x1 - r.x0) * t + px, r.y0 + (r.y1 - r.y0) * t + py];
		return {
			x0: x - lw / 2,
			y0: y - lh / 2,
			x1: x + lw / 2,
			y1: y + lh / 2
		};
	}
	/** A clear spot's cost: what it covers of `taken`, the lines through it, how far out it is. */
	costOf(box, away) {
		const { keep } = this.input;
		const lines = keep.lines.through(keep.own, box.x0, box.y0, box.x1, box.y1);
		return [lines, keep.taken.covered(box.x0, box.y0, box.x1, box.y1) + (lines + away * C4_METRICS.besideStepCost) * this.perLine];
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/gaps.js
/**
* Sets `gapAfter` on every element that labelled relations join to the next element of its
* group. The lines between them stand as {@link stackOf} says for the room the two shapes share
* across (half the shorter port box, less `portInset`, as `pairRoom` measures it once they are
* placed): in one column the gap holds the widest tag; staggered it holds the widest tag at each
* end side by side, `tagClear` apart; each with `tagEndClear` at both ends. The grid reads a gap
* only between two members of one row, so one set after a row's last member, or in a group laid
* out in columns (LR, RL), changes nothing.
*/
function widenForLabels(groups, nodes, setup) {
	const between = tagsByPair(setup, nodes);
	for (const g of groups) {
		const row = g.nodes;
		for (let i = 0; i + 1 < row.length; i++) {
			const tags = between.get(row[i])?.get(row[i + 1]);
			if (tags) row[i].gapAfter = gapFor(tags, sharedRoom(row[i], row[i + 1]));
		}
	}
}
/** The room the lines between two row neighbours spread over, either side of their middle. */
function sharedRoom(p, q) {
	const side = (n) => portBox({
		x: 0,
		y: 0,
		width: n.w,
		height: n.h,
		form: n.form
	}).height;
	return Math.max(0, Math.min(side(p), side(q)) / 2 - C4_METRICS.portInset);
}
/**
* The gap the tags (in the order their lines are spread) need, their lines spread over `room`;
* 0 when none is labelled.
*/
function gapFor(tags, room) {
	const widest = (parity) => Math.max(0, ...tags.filter((_, i) => i % 2 === parity).map((t) => t.w));
	const both = Math.max(widest(0), widest(1));
	if (both === 0) return 0;
	const step = Math.max(...tags.map((t) => t.step));
	return (stackOf(tags.length, room, step) === "stagger" ? widest(0) + widest(1) + C4_METRICS.tagClear : both) + 2 * tagEndClear();
}
/**
* The tags on the relations between each two elements, either way, in statement order, by both
* elements: each as wide as it is drawn on a line across a gap (`narrow` where every text
* wraps), 0 without a label, and the step it needs. One pass over the relations, so the rule stays linear in the
* diagram's size.
*/
function tagsByPair(setup, nodes) {
	const first = firstByAlias(nodes);
	const out = /* @__PURE__ */ new Map();
	const mapOf = (p) => {
		let map = out.get(p);
		if (!map) out.set(p, map = /* @__PURE__ */ new Map());
		return map;
	};
	const listOf = (p, q) => {
		const known = out.get(p)?.get(q);
		if (known) return known;
		const list = [];
		mapOf(p).set(q, list);
		mapOf(q).set(p, list);
		return list;
	};
	const base = tagStepOf(setup);
	setup.model.relations.forEach((rel, index) => {
		const a = first.get(rel.from);
		const b = first.get(rel.to);
		if (!a || !b || a === b) return;
		const measured = measureLabel(setup, rel, index, C4_METRICS.narrow);
		listOf(a, b).push({
			w: measured?.lw ?? 0,
			step: stepFor(base, measured)
		});
	});
	return out;
}
/** The element each alias names: the first in the model with it (v12 `getC4Shape`). */
function firstByAlias(nodes) {
	const out = /* @__PURE__ */ new Map();
	for (const n of nodes) if (!out.has(n.element.alias)) out.set(n.element.alias, n);
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/layout.js
/** For a layout run without a `warn` sink (unit tests, the invariants). */
const ignoreWarning$1 = () => void 0;
/** v12 `c4ShapeAdapter.ts` `STEREOTYPE_NAMES`. */
const STEREOTYPES$1 = {
	person: "Person",
	system: "Software System",
	container: "Container",
	component: "Component"
};
/** v12's type line: `[Person]`, `[Software System]`, `[Container: techn]` (external, db and queue as their base). */
function stereotypeText(element) {
	const name = STEREOTYPES$1[kindParts(element.kind).family];
	const techn = fieldText(element, "techn", element.techn);
	return techn?.text ? joinTexts([
		`[${name}: `,
		techn,
		"]"
	]) : fixedText(`[${name}]`);
}
/** A boundary's `[type]` line, when it has a type (v12 `drawInsideBoundary`). */
function boundaryTypeText(boundary) {
	const type = fieldText(boundary, "type", boundary.type);
	return type?.text ? joinTexts([
		"[",
		type,
		"]"
	]) : void 0;
}
/** An element's or a boundary's label and description, as drawn. */
const labelText = (item) => fieldText(item, "label", item.label);
const descrText = (item) => fieldText(item, "descr", item.descr);
/** A label `m` with its box's top-left corner at (x, y). */
function placed(m, x, y) {
	return {
		x,
		y,
		width: m.text.width,
		height: m.text.height,
		text: m.text,
		font: m.font,
		...m.style & Style.Bold ? { bold: true } : {},
		...m.style & Style.Italic ? { italic: true } : {}
	};
}
/**
* The one way C4 text is measured, for both syntaxes: each label through core's label handler
* (#1368; `readLabel` gives the render its `MARKDOWN_NOT_READ` warning), fixed words as written,
* whole words kept, inline spans boxed.
*/
function textMeasure(measurer, ctx) {
	const inline = ctx.inline ? { inline: ctx.inline } : {};
	const read = (field) => readLabel(field.text, { markdown: field.markdown === true }, ctx);
	return (written, font, maxWidth, style = 0, role) => {
		if (written === void 0) return void 0;
		const source = readText(typeof written === "string" ? { text: written } : written, read);
		if (source.text.trim() === "") return void 0;
		return {
			text: layoutLabel(source.text, font, maxWidth, measurer, {
				...inline,
				...source,
				keepWords: true,
				style,
				...role ? { role } : {}
			}),
			font,
			style
		};
	};
}
/** The box a mutable grid box is now at. */
const outlineOf = (g, form) => ({
	x: g.x,
	y: g.y,
	width: g.w,
	height: g.h,
	form
});
/** The config, fonts and measure a layout reads, in px or, for text output, in cells. */
function setupOf$1(ctx) {
	const warn = ctx.warn ?? ignoreWarning$1;
	const units = ctx.units?.id === "cell" ? ctx.units : void 0;
	const config = units ? cellConfig(c4LayoutConfig(ctx.config), units, warn) : c4LayoutConfig(ctx.config);
	const measurer = units ? cellPxMeasurer(ctx.measurer, units.pxPerUnit) : ctx.measurer;
	const family = ctx.theme.value("fontFamily");
	return {
		warn,
		units,
		config,
		family,
		room: units ? cellRoom(shapeRoom(config, ctx.theme), units.pxPerUnit) : shapeRoom(config, ctx.theme),
		fonts: c4Fonts(ctx.config, family, warn),
		measure: textMeasure(measurer, {
			config: ctx.config,
			inline: ctx.inline,
			warn
		})
	};
}
/** Lays out a C4 diagram in px. */
function layoutC4(model, ctx) {
	const setup = setupOf$1(ctx);
	const { units, config, fonts, measure } = setup;
	const nodes = model.elements.map((element, index) => elementNode(element, index, setup, setup.room));
	const order = groupsOf(model, nodes, setup.warn);
	const spacing = gridSpacing(model, config);
	const labelRoom = classicLabelRoom(ctx.units);
	if (!units) widenForLabels(order, nodes, {
		...setup,
		model,
		labelRoom,
		tags: true
	});
	placeGrid(order, spacing, (g, contentW) => header(g, contentW, {
		config,
		fonts,
		measure
	}));
	const { endOf, shapes, frames } = outlinesOf(nodes, order, units !== void 0);
	const relations = routeAll({
		model,
		budget: Math.min(C4_METRICS.careBudget, ctx.limits?.maxLayoutWork ?? 1e400),
		endOf,
		shapes,
		frames,
		order,
		config,
		fonts,
		measure,
		labelRoom,
		tags: units === void 0
	});
	const title = measure(model.title, {
		family: setup.family,
		size: C4_METRICS.titleFontSize,
		weight: FONT_WEIGHT.normal
	}, 1e400);
	const cell = units ? { cell: units.pxPerUnit } : {};
	return assemble({
		nodes,
		order,
		relations,
		...title ? { title } : {},
		config,
		...cell
	});
}
/**
* The groups, parents before children: the top level, then each boundary under its parent (D454:
* a cycle broken, with one warning each), each holding its elements and with its fill order set.
*/
function groupsOf(model, nodes, warn) {
	const { parents, moved } = brokenCycles(model);
	for (const i of moved) {
		const b = model.boundaries[i];
		warn({
			code: C4_BOUNDARY_CYCLE,
			message: `C4 boundary "${b.alias}" is inside itself; it is drawn at the top level`,
			astIds: [b.ast]
		});
	}
	const root = group(-1, void 0, -1);
	const groups = model.boundaries.map((b, i) => group(i, b, parents[i]));
	const groupOf = (i) => i >= 0 ? groups[i] : root;
	for (const g of groups) groupOf(g.parent).kids.push(g);
	for (const node of nodes) groupOf(node.element.parent < groups.length ? node.element.parent : -1).nodes.push(node);
	const order = [root];
	for (const g of order) for (const kid of g.kids) order.push(kid);
	setDirections(order, model.direction);
	return order;
}
/** The grid's gaps and margins, from the config lengths (D454). */
function gridSpacing(model, config) {
	return {
		shapeGapX: 2 * config.c4ShapeMargin,
		shapeGapY: 2 * config.c4ShapeMargin,
		groupGapX: config.diagramMarginX,
		groupGapY: config.c4ShapeMargin + config.diagramMarginY,
		pad: config.c4ShapeMargin,
		nextLinePaddingX: config.nextLinePaddingX,
		headPadX: C4_METRICS.boundaryHeadPadX,
		shapeInRow: model.shapeInRow ?? config.c4ShapeInRow,
		boundaryInRow: model.boundaryInRow ?? config.c4BoundaryInRow
	};
}
/** The outlines the router sees: every shape, every frame, and what a relation end names. */
function outlinesOf(nodes, order, cell) {
	const elementBoxes = /* @__PURE__ */ new Map();
	const shapes = [];
	for (const node of nodes) {
		const box = outlineOf(node, outlineForm(node.form, cell));
		shapes.push(box);
		if (!elementBoxes.has(node.element.alias)) elementBoxes.set(node.element.alias, box);
	}
	const frameBoxes = /* @__PURE__ */ new Map();
	const frames = [];
	for (const g of order) {
		if (g.index < 0) continue;
		const box = outlineOf(g, "frame");
		frames.push(box);
		if (!frameBoxes.has(g.boundary.alias)) frameBoxes.set(g.boundary.alias, box);
	}
	const endOf = (alias) => elementBoxes.get(alias) ?? frameBoxes.get(alias);
	return {
		endOf,
		shapes,
		frames
	};
}
function group(index, boundary, parent) {
	return {
		index,
		...boundary ? { boundary } : {},
		parent,
		depth: -1,
		kids: [],
		nodes: [],
		head: 0,
		headW: 0,
		header: [],
		x: 0,
		y: 0,
		w: 0,
		h: 0
	};
}
/**
* The shapes' padding: `c4ShapePadding` all round, and the cylinder's, the queue's and
* `fr-rect`'s totals from the theme's shape rows (D152), `2·pad` in the classic themes.
*/
function shapeRoom(config, theme) {
	const total = 2 * config.c4ShapePadding;
	const pad = (name, base = total) => theme.padding(name, base);
	return {
		pad: config.c4ShapePadding,
		least: config.width,
		figure: true,
		cylinder: {
			x: pad("cylinderPaddingX"),
			y: pad("cylinderPaddingY")
		},
		queue: {
			x: pad("cylinderPaddingX", 2 * total) / 2,
			y: pad("cylinderPaddingY", 2 * total) / 2
		},
		subroutine: {
			x: pad("subroutinePaddingX"),
			y: pad("subroutinePaddingY")
		}
	};
}
/** An element's name (bold), type line and description, measured in its kind's font. */
function measureSections(texts, { font, config, measure, wrapWidth }) {
	const wrapW = config.wrap ? Math.max(wrapWidth ?? config.width - 2 * config.c4ShapePadding, C4_METRICS.minWrapWidth) : 1e400;
	const sized = (scale) => ({
		...font,
		size: font.size * scale
	});
	return [
		measure(texts.name, font, wrapW, Style.Bold, "node"),
		measure(texts.type, sized(C4_METRICS.typeScale), wrapW, 0, "node"),
		measure(texts.descr, sized(C4_METRICS.descrScale), wrapW, 0, "node")
	];
}
/** The sections placed one under another, centred on `centreX`, the first at `top`. */
function stackSections(sections, centreX, top) {
	let y = top;
	return sections.map((m) => {
		if (!m) return void 0;
		const out = placed(m, centreX - m.text.width / 2, y);
		y += m.text.height + C4_METRICS.sectionGap;
		return out;
	});
}
/** An element's three sections, measured in its kind's font, and its shape's size around them. */
function elementNode(element, index, { config, fonts, measure }, room) {
	const sections = measureSections({
		name: labelText(element),
		type: stereotypeText(element),
		descr: descrText(element)
	}, {
		font: fonts.element(element.kind),
		config,
		measure
	});
	let tw = 0;
	let textH = 0;
	let count = 0;
	for (const s of sections) {
		if (!s) continue;
		tw = Math.max(tw, s.text.width);
		textH += s.text.height;
		count++;
	}
	textH += Math.max(0, count - 1) * C4_METRICS.sectionGap;
	const form = shapeOf(element);
	const size = shapeSize(form, tw, textH, room);
	const port = room.figure && form === "person" ? portMiddle(form, size.w, size.h) : void 0;
	return {
		...port === void 0 ? {} : { portMiddle: port },
		index,
		element,
		form,
		sections,
		textH,
		dx: size.dx,
		dy: size.dy,
		x: 0,
		y: 0,
		w: size.w,
		h: size.h
	};
}
/**
* A boundary's header (v12 `drawInsideBoundary`), wrapped to its contents' width when both wraps
* are on. It is measured once the grid knows that width (the one text measured during the grid,
* from `placeGrid`'s callback), and before the boundary is sized.
*/
function header(g, contentW, { config, fonts, measure }) {
	const b = g.boundary;
	const f = fonts.boundary;
	const wrapW = config.wrapAll ? Math.max(contentW, config.width) : 1e400;
	const label = measure(labelText(b), {
		...f,
		size: f.size + C4_METRICS.boundaryLabelGrow
	}, wrapW, Style.Bold, "group");
	const type = measure(boundaryTypeText(b), f, wrapW, 0, "group");
	const descr = measure(descrText(b), {
		...f,
		size: Math.max(C4_METRICS.minFontSize, f.size - C4_METRICS.boundaryDescrShrink)
	}, wrapW, 0, "group");
	let head = C4_METRICS.boundaryLabelTop + (label?.text.height ?? 0);
	if (type) head += C4_METRICS.boundaryTypeGap + type.text.height;
	if (descr) head += C4_METRICS.boundaryDescrGap + descr.text.height;
	g.header = [
		label,
		type,
		descr
	];
	g.head = head;
	g.headW = Math.max(label?.text.width ?? 0, type?.text.width ?? 0, descr?.text.width ?? 0);
}
/**
* Routes every relation with known ends in model order, then places their labels (the reference
* implementation's `render.ts`).
*/
function routeAll(input) {
	const { model, endOf, shapes, frames, order } = input;
	const base = input.tags ? tagStepOf(input) : 0;
	const drawn = [];
	model.relations.forEach((rel, index) => {
		const a = endOf(rel.from);
		const b = endOf(rel.to);
		const tagStep = base && stepFor(base, measureLabel(input, rel, index, C4_METRICS.narrow));
		if (a && b) drawn.push({
			rel,
			index,
			a,
			b,
			tagStep
		});
	});
	const places = pairPlaces(drawn);
	const work = new Work(input.budget);
	let careful = true;
	const taken = new Taken(work);
	const blocked = new Taken(work);
	keepOffShapes(shapes, input.tags, taken, blocked);
	const headers = input.tags ? headerOutlines(order) : [];
	const borders = new Taken(work);
	for (const f of frames) borders.border(f, input.tags ? C4_METRICS.tagClear : C4_METRICS.besideGap);
	const lanes = new Lanes(work);
	for (const f of frames) lanes.frame(f);
	const routes = drawn.map((d, k) => {
		if (work.done) careful = false;
		const place = places[k] ?? { shift: 0 };
		const routed = route(d.a, d.b, {
			...place,
			...work.done ? {} : {
				others: shapes,
				headers
			},
			lanes
		});
		const r = place.spaced && routed.kind === "line" ? {
			...routed,
			nx: 0,
			ny: 0
		} : routed;
		return arrowsOf(d.rel, r, taken);
	});
	const lines = new Lines(work);
	routes.forEach(({ r }, k) => lines.add(k, lineOf(r.points, r.controls)));
	keepOffHeaders(order, taken, blocked);
	return {
		list: drawn.map(({ rel, index }, k) => {
			const { r, startArrow, endArrow, heads } = routes[k];
			if (work.done) careful = false;
			return {
				rel,
				index,
				route: r,
				startArrow,
				endArrow,
				...placeLabel({
					rel,
					index,
					r,
					input,
					keep: work.done ? void 0 : {
						taken,
						blocked,
						borders,
						heads,
						lines,
						own: k,
						work,
						tags: input.tags
					},
					place: places[k]
				})
			};
		}),
		careful
	};
}
/** A relation's arrowheads on its routed line `r`, their squares added to what labels cover least of. */
function arrowsOf(rel, r, taken) {
	const startArrow = rel.kind === "birel" || rel.kind === "rel_b";
	const endArrow = rel.kind !== "rel_b";
	const p = r.points;
	const n = p.length;
	const heads = [];
	if (startArrow) heads.push(p[0], p[1]);
	if (endArrow) heads.push(p[n - 2], p[n - 1]);
	for (let i = 0; i < heads.length; i += 2) taken.around(heads[i], heads[i + 1], C4_METRICS.arrow);
	return {
		r,
		startArrow,
		endArrow,
		heads
	};
}
/**
* The shapes, for the labels: each whole (with tags, grown by `tagClear`) is blocked, and each
* but its edges is what they cover least of.
*/
function keepOffShapes(shapes, tags, taken, blocked) {
	const parts = shapes.flatMap(labelBlockers);
	const clear = tags ? C4_METRICS.tagClear : 0;
	for (const s of parts) blocked.add(s.x - clear, s.y - clear, s.x + s.width + clear, s.y + s.height + clear);
	for (const s of parts) taken.add(s.x + C4_METRICS.labelEdge, s.y + C4_METRICS.labelEdge, s.x + s.width - C4_METRICS.labelEdge, s.y + s.height - C4_METRICS.labelEdge);
}
/** Every boundary header, blocked for the labels. */
function keepOffHeaders(order, taken, blocked) {
	for (const g of order) {
		const box = headerBox(g);
		if (!box) continue;
		taken.add(box.x, box.y, box.x + box.width, box.y + box.height);
		blocked.add(box.x, box.y, box.x + box.width, box.y + box.height);
	}
}
/** Every boundary header as a plain box, for the lines to steer clear of. */
function headerOutlines(order) {
	return order.flatMap((g) => {
		const box = headerBox(g);
		return box ? [{
			...box,
			form: "header"
		}] : [];
	});
}
/** A boundary's header box, centred under the frame's top edge; none at the top level. */
function headerBox(g) {
	if (g.index < 0) return void 0;
	const [label, type, descr] = g.header;
	if (!label && !type && !descr) return void 0;
	const y = g.y + C4_METRICS.boundaryLabelTop;
	return {
		x: g.x + (g.w - g.headW) / 2,
		y,
		width: g.headW,
		height: g.y + g.head - y
	};
}
/** Everything drawn, in the grid's frame: x0, y0, x1, y1 (zeros when nothing is). */
function extent$1(p) {
	let x0 = 1e400;
	let y0 = 1e400;
	let x1 = -1e400;
	let y1 = -1e400;
	const grow = (x, y, w = 0, h = 0) => {
		x0 = Math.min(x0, x);
		y0 = Math.min(y0, y);
		x1 = Math.max(x1, x + w);
		y1 = Math.max(y1, y + h);
	};
	for (const g of p.order) if (g.index >= 0) grow(g.x, g.y, g.w, g.h);
	for (const n of p.nodes) grow(n.x, n.y, n.w, n.h);
	for (const r of p.relations.list) {
		const pts = [...r.route.points, ...r.route.controls ?? []];
		for (let i = 0; i < pts.length; i += 2) grow(pts[i], pts[i + 1]);
		if (r.label || r.techn) grow(r.cx - r.lw / 2, r.top, r.lw, r.lh);
	}
	return x0 === 1e400 ? [
		0,
		0,
		0,
		0
	] : [
		x0,
		y0,
		x1,
		y1
	];
}
const boxAt = ({ ox, oy }, b) => ({
	x: b.x + ox,
	y: b.y + oy,
	width: b.w,
	height: b.h
});
/** An element's layout, its sections stacked and centred on its text's centre (v12 `c4LabelHelper`). */
function elementOut(n, s) {
	const centreX = n.x + s.ox + n.w / 2 + n.dx;
	const y = n.y + s.oy + n.h / 2 + n.dy - n.textH / 2;
	const [name, type, descr] = stackSections(n.sections, centreX, y);
	return {
		ast: n.element.ast,
		alias: n.element.alias,
		kind: n.element.kind,
		index: n.index,
		shape: n.form,
		box: boxAt(s, n),
		...name ? { name } : {},
		type,
		...descr ? { descr } : {}
	};
}
/** A boundary's layout, its header lines centred at v12's offsets from the frame's top. */
function boundaryOut$1(g, s) {
	const b = g.boundary;
	const centreX = g.x + s.ox + g.w / 2;
	let y = g.y + s.oy + C4_METRICS.boundaryLabelTop;
	const gaps = [
		0,
		C4_METRICS.boundaryTypeGap,
		C4_METRICS.boundaryDescrGap
	];
	const [label, type, descr] = g.header.map((m, k) => {
		if (!m) return void 0;
		y += gaps[k];
		const out = placed(m, centreX - m.text.width / 2, y);
		y += m.text.height;
		return out;
	});
	return {
		ast: b.ast,
		alias: b.alias,
		...b.nodeKind ? { nodeKind: b.nodeKind } : {},
		index: g.index,
		parent: g.parent,
		depth: g.depth,
		box: boxAt(s, g),
		...label ? { label } : {},
		...type ? { type } : {},
		...descr ? { descr } : {},
		head: g.head
	};
}
/** A label box at (`cx`, `top`): the label and `[techn]` stacked in its middle; none without. */
function labelOut(r, cx, top) {
	const { label, techn, lw, lh } = r;
	if (!label && !techn) return {};
	const labelH = label?.text.height ?? 0;
	const textTop = top + (lh - labelH - (techn?.text.height ?? 0)) / 2;
	const at = (m, y) => placed(m, cx - m.text.width / 2, y);
	return {
		...label ? { label: at(label, textTop) } : {},
		...techn ? { techn: at(techn, textTop + labelH) } : {},
		labelBox: {
			x: cx - lw / 2,
			y: top,
			width: lw,
			height: lh
		}
	};
}
/** A relation's layout. */
function relationOut$1(r, { ox, oy }) {
	const at = (q) => ({
		x: q.x + ox,
		y: q.y + oy
	});
	const pts = pointsOf(r.route.points).map(at);
	const c = r.route.controls ? pointsOf(r.route.controls).map(at) : [];
	const first = pts[0];
	const last = pts[pts.length - 1];
	return {
		ast: r.rel.ast,
		index: r.index,
		kind: r.rel.kind,
		from: r.rel.from,
		to: r.rel.to,
		route: r.route.kind,
		points: pts,
		...c.length === 2 ? { controls: [c[0], c[1]] } : {},
		start: {
			...first,
			dx: r.route.sdx,
			dy: r.route.sdy
		},
		end: {
			...last,
			dx: r.route.edx,
			dy: r.route.edy
		},
		startArrow: r.startArrow,
		endArrow: r.endArrow,
		...labelOut(r, r.cx + ox, r.top + oy),
		...r.crowded ? { crowded: true } : {}
	};
}
/** Everything placed, moved onto the canvas: the margins round it and the title row above. */
function assemble(p) {
	const [x0, y0, x1, y1] = extent$1(p);
	const { diagramMarginX: mx, diagramMarginY: my } = p.config;
	const contentW = Math.max(x1 - x0, p.title?.text.width ?? 0);
	const contentH = y1 - y0;
	const titleRow = p.title ? C4_METRICS.titleRow : 0;
	const shift = {
		ox: mx - x0 + (contentW - (x1 - x0)) / 2,
		oy: my + titleRow - y0
	};
	const title = p.title && placed(p.title, mx + (contentW - p.title.text.width) / 2, my + (titleRow - p.title.text.height) / 2);
	const content = {
		x: mx,
		y: my + titleRow,
		width: contentW,
		height: contentH
	};
	return {
		width: contentW + 2 * mx,
		height: titleRow + contentH + 2 * my,
		...title ? { title } : {},
		boundaries: p.order.filter((g) => g.index >= 0).map((g) => boundaryOut$1(g, shift)),
		elements: p.nodes.map((n) => elementOut(n, shift)),
		relations: p.relations.list.map((r) => relationOut$1(r, shift)),
		bounds: title ? unionRects([content, title]) : content,
		careful: p.relations.careful,
		...p.config.wrapAll ? { labelsWrap: true } : {},
		...p.cell ? { cell: p.cell } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/metrics.js
/**
* The lengths the c4-beta layout adds to the C4 metrics table (spec #730 §Layout, pitfall 13).
* Everything else it measures with: `../layout/metrics.ts` (shapes, text sections, headers) and
* the `c4` config (shape padding and margin, least width, wrapping).
*/
const C4_BETA_METRICS = {
	/** The prototype's spacing: between elements in one rank, and between ranks. */
	nodeSpacing: 80,
	rankSpacing: 60,
	/** Between relations that run side by side: v12's. */
	edgeSpacing: V12_SPACING.edgeSpacing,
	/** Room kept past an arrowhead's length (`C4_METRICS.arrow`) before a label may start. */
	arrowGap: 2,
	/** Room between a boundary's header and what it holds. */
	headGap: 16,
	/** Room kept between a boundary's header and a relation that passes along it. */
	headClear: 4,
	/** The legend (v12's): the gap below the drawing, a swatch's side, and its gap to the text. */
	legendGap: 24,
	legendSwatch: 12,
	legendSwatchGap: 6,
	/** The space between legend rows (v12's row height of 18 less a 12 px swatch). */
	legendRowGap: 6,
	/** Text output, in cells: the rows above the drawing that hold the title. */
	cellTitleRows: 3
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/cells.js
/**
* The cell graph of `parts`. A boundary's label sits on its top border, so its group's title is
* one row, and the `[type]` and description rows under it are padding above its content. Text
* output trims the empty margin, so the profile's own `diagramPadding` (0) applies.
*/
function cellGraph(parts, units) {
	const { x: sx, y: sy } = units.pxPerUnit;
	const b = units.builder;
	const parents = new Map(parts.model.elements.map((e) => [e.id, e.parent]));
	const parentOf = (id) => {
		const parent = parents.get(id);
		return parent === void 0 ? {} : { parent };
	};
	const nodes = [...parts.leaves].map(([id, leaf]) => ({
		id,
		...parentOf(id),
		width: Math.round(leaf.w / sx),
		height: Math.round(leaf.h / sy)
	}));
	const groups = [...parts.frames].map(([id, frame]) => {
		const [label, ...below] = frame.header;
		const rows = below.reduce((n, m) => n + (m?.text.lines.length ?? 0), 0);
		const width = Math.max(0, ...frame.header.map((m) => m?.text.width ?? 0));
		return {
			id,
			...parentOf(id),
			padding: groupPadding(b, true, rows),
			title: {
				width: Math.round(width / sx),
				height: label ? 1 : 0
			}
		};
	});
	const edges = parts.edges.map(({ id, from, to, block }) => {
		const size = block && {
			width: Math.round(block.width / sx),
			height: Math.round(block.height / sy)
		};
		return labelledEdge(b, id, from, to, size, 1);
	});
	const px = (key) => C4_BETA_METRICS[key];
	const available = parts.availableWidth;
	return {
		direction: parts.model.direction,
		nodes,
		groups,
		edges,
		...graphSpacing(units, parts.model.direction, px),
		routing: "stepped",
		headRoom: b.headRoom,
		diagramPadding: b.diagramPadding,
		metrics: units.engine,
		...units.grid !== void 0 ? { grid: units.grid } : {},
		...available !== void 0 && Number.isFinite(available) && available > 0 ? { availableWidth: available } : {}
	};
}
/**
* The engine's answer in cells, read in px at `size` a cell: boxes from their first cell's
* edge, route points at the corner of their cell.
*/
function laidInPx(laid, size) {
	const { x: sx, y: sy } = size;
	const rect = (r) => ({
		...r,
		x: (r.x + .5) * sx,
		y: (r.y + .5) * sy,
		width: r.width * sx,
		height: r.height * sy
	});
	const edge = (e) => ({
		...e,
		points: e.points.map((q) => ({
			...q,
			x: q.x * sx,
			y: q.y * sy
		})),
		...e.label ? { label: {
			x: (e.label.x + .5) * sx,
			y: (e.label.y + .5) * sy
		} } : {}
	});
	return {
		...laid,
		width: laid.width * sx,
		height: laid.height * sy,
		nodes: new Map([...laid.nodes].map(([id, n]) => [id, rect(n)])),
		groups: new Map([...laid.groups].map(([id, g]) => [id, {
			...rect(g),
			title: {
				x: (g.title.x + .5) * sx,
				y: (g.title.y + .5) * sy
			}
		}])),
		edges: new Map([...laid.edges].map(([id, e]) => [id, edge(e)]))
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/legend.js
/** The heading of the legend. */
const TITLE = "Legend";
/** The kind rows: one per kind in use, `kindOf` giving the palette kind an element draws with. */
function kindEntries(model, kindOf, nameOf) {
	const rows = /* @__PURE__ */ new Map();
	for (const element of model.elements) {
		if (element.boundary) continue;
		const kind = kindOf(element);
		const name = nameOf(element.kind);
		const label = isExternal(kind) ? `External ${name}` : name;
		if (!rows.has(label)) rows.set(label, {
			label,
			kind,
			of: element.kind
		});
	}
	return [...rows.values()];
}
/** `tag` without the colours the colour check refuses: its items draw the theme's instead. */
function drawable(tag) {
	const { fill, stroke, ...rest } = tag;
	return {
		...rest,
		...fill !== void 0 && styleColour(fill) ? { fill } : {},
		...stroke !== void 0 && styleColour(stroke) ? { stroke } : {}
	};
}
/**
* The tag rows: one per `style` target some element or relation carries, and only for a style
* with a `fill` or a `stroke`: a swatch shows nothing else yet, so another style's row would be an
* empty outline.
*/
function tagEntries(model) {
	const used = /* @__PURE__ */ new Set([...model.elements.flatMap((e) => e.tags), ...model.relations.flatMap((r) => r.tags)]);
	const merged = /* @__PURE__ */ new Map();
	for (const style of model.styles) {
		if (!used.has(style.target)) continue;
		const colours = merged.get(style.target) ?? {
			name: style.target,
			ast: style.ast
		};
		for (const { key, value } of style.entries) if (key === "fill" || key === "stroke") colours[key] = value;
		merged.set(style.target, colours);
	}
	return [...merged].map(([label, tag]) => [label, drawable(tag)]).filter(([, tag]) => tag.fill !== void 0 || tag.stroke !== void 0).map(([label, tag]) => ({
		label,
		tag
	}));
}
/** The rows `model` earns, in drawing order: its kinds, then its tag styles. */
function legendEntries(model, kindOf, nameOf) {
	return model.legend ? [...kindEntries(model, kindOf, nameOf), ...tagEntries(model)] : [];
}
/** `m` drawn from its box's left edge, so rows start at one x whatever the font makes of them. */
const leftAligned = (m) => m && {
	...m,
	text: {
		...m.text,
		left: true
	}
};
/** A row is as high as its swatch or its text, whichever is taller. */
const rowHeight = (label) => Math.max(C4_BETA_METRICS.legendSwatch, label.text.height);
/** The legend of `entries` measured; none when there is no entry or the text cannot be measured. */
function measureLegend(entries, fonts, measure) {
	const title = leftAligned(measure(fixedText(TITLE), fonts.boundary, 1e400, Style.Bold));
	const rows = entries.flatMap((entry) => {
		const label = leftAligned(measure(fixedText(entry.label), fonts.message, 1e400));
		return label ? [{
			entry,
			label
		}] : [];
	});
	if (!title || rows.length === 0) return void 0;
	const labelWidth = Math.max(...rows.map((r) => r.label.text.width));
	const height = rows.reduce((sum, r) => sum + C4_BETA_METRICS.legendRowGap + rowHeight(r.label), title.text.height);
	return {
		title,
		rows,
		width: Math.max(title.text.width, C4_BETA_METRICS.legendSwatch + C4_BETA_METRICS.legendSwatchGap + labelWidth),
		height
	};
}
/** The legend with its top-left corner at (x, y). */
function placeLegend(legend, x, y) {
	let top = y + legend.title.text.height;
	const rows = legend.rows.map(({ entry, label }) => {
		top += C4_BETA_METRICS.legendRowGap;
		const h = rowHeight(label);
		const row = {
			swatch: {
				x,
				y: top + (h - C4_BETA_METRICS.legendSwatch) / 2,
				width: C4_BETA_METRICS.legendSwatch,
				height: C4_BETA_METRICS.legendSwatch
			},
			label: placed(label, x + C4_BETA_METRICS.legendSwatch + C4_BETA_METRICS.legendSwatchGap, top + (h - label.text.height) / 2),
			...entry.kind ? { kind: entry.kind } : {},
			...entry.of ? { of: entry.of } : {},
			...entry.tag ? { tag: entry.tag } : {}
		};
		top += h;
		return row;
	});
	return {
		box: {
			x,
			y,
			width: legend.width,
			height: legend.height
		},
		title: placed(legend.title, x, y),
		rows
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/prepare.js
const STEREOTYPES = {
	person: "Person",
	softwareSystem: "Software System",
	container: "Container",
	component: "Component",
	infrastructureNode: "Infrastructure Node",
	group: "Group",
	deploymentNode: "Deployment Node"
};
/** The name an element kind goes by in the diagram: its type line's, `Software System`. */
const kindName = (kind) => STEREOTYPES[kind];
/** The legacy element kind whose font and colours an element takes. */
function legacyKind(element) {
	const base = BASE_KINDS[element.kind];
	return element.tags.includes(EXTERNAL_TAG) ? `external_${base}` : base;
}
/** The tag that marks an element as outside the system (spec #730 §Model). */
const EXTERNAL_TAG = "external";
const BASE_KINDS = {
	person: "person",
	softwareSystem: "system",
	container: "container",
	component: "component",
	infrastructureNode: "container",
	group: "container",
	deploymentNode: "container"
};
/**
* `[Container: techn]`, `[Person]`: the type line of a leaf. Without the stereotype (`shown`
* false) it is the technology alone, `[techn]`, or nothing.
*/
function stereotypeOf(element, shown = true) {
	const name = shown ? STEREOTYPES[element.kind] : void 0;
	const techn = technologyOf(element);
	if (name === void 0) return techn ? joinTexts([
		"[",
		techn,
		"]"
	]) : fixedText("");
	return techn ? joinTexts([
		`[${name}: `,
		techn,
		"]"
	]) : fixedText(`[${name}]`);
}
/** An element's or a relation's technology as drawn; none when it is empty. */
function technologyOf(item) {
	const techn = fieldText(item, "technology", item.technology);
	return techn?.text ? techn : void 0;
}
/** The header's type line: `[technology]` and `xN`, as written. */
function headerType(element) {
	const techn = technologyOf(element);
	const instances = fieldText(element, "instances", element.instances);
	const parts = techn ? [
		"[",
		techn,
		"]"
	] : [];
	if (instances?.text) parts.push(...techn ? [" x"] : ["x"], instances);
	return parts.length > 0 ? joinTexts(parts) : void 0;
}
/** The shape an element is drawn in: `style <kind or tag> shape:cylinder` wins, else its kind's. */
function shapeOfBeta(model, element) {
	let form = element.kind === "person" ? "person" : "rounded";
	for (const style of model.styles) {
		if (style.target !== element.kind && !element.tags.includes(style.target)) continue;
		for (const entry of style.entries) if (entry.key === "shape" && entry.value === "cylinder") form = "cyl";
	}
	return form;
}
function measureLeaf(model, element, m) {
	const { config, fonts, measure } = m;
	const sections = measureSections({
		name: fieldText(element, "name", element.name),
		type: stereotypeOf(element, m.stereotypeShown(element.kind)),
		descr: fieldText(element, "description", element.description)
	}, {
		font: fonts.element(legacyKind(element)),
		config,
		measure,
		...element.kind === "person" && m.personWrapWidth !== void 0 ? { wrapWidth: m.personWrapWidth } : {}
	});
	const present = sections.filter((s) => s !== void 0);
	const tw = Math.max(0, ...present.map((s) => s.text.width));
	const textH = present.reduce((sum, s) => sum + s.text.height, 0) + Math.max(0, present.length - 1) * C4_METRICS.sectionGap;
	const form = shapeOfBeta(model, element);
	const size = shapeSize(form, tw, textH, m.room);
	return {
		element,
		form,
		sections,
		textH,
		dx: size.dx,
		dy: size.dy,
		w: size.w,
		h: size.h
	};
}
/** A boundary's header (v12 `drawInsideBoundary`'s lines), and its height from the frame's top. */
function measureFrame(element, { config, fonts, measure }) {
	const f = fonts.boundary;
	const wrapW = config.wrapAll ? config.width : 1e400;
	const label = measure(fieldText(element, "name", element.name), {
		...f,
		size: f.size + C4_METRICS.boundaryLabelGrow
	}, wrapW, Style.Bold, "group");
	const type = measure(headerType(element), f, wrapW, 0, "group");
	const descr = measure(fieldText(element, "description", element.description), {
		...f,
		size: Math.max(C4_METRICS.minFontSize, f.size - C4_METRICS.boundaryDescrShrink)
	}, wrapW, 0, "group");
	let height = label?.text.height ?? 0;
	if (type) height += C4_METRICS.boundaryTypeGap + type.text.height;
	if (descr) height += C4_METRICS.boundaryDescrGap + descr.text.height;
	return {
		element,
		header: [
			label,
			type,
			descr
		],
		head: C4_METRICS.boundaryLabelTop + height + C4_BETA_METRICS.headGap
	};
}
/** A relation's label as drawn: `N. ` and the description. */
function edgeLabelText(relation) {
	const description = fieldText(relation, "description", relation.description) ?? { text: "" };
	return relation.step === void 0 ? description : joinTexts([`${relation.step}. `, description]);
}
/** A relation's label (`N.` and the description, bold) and `[technology]` (italic), measured. */
function measureEdge(relation, index, m) {
	const { config, fonts, measure } = m;
	const wrapW = config.wrapAll ? C4_METRICS.wide : 1e400;
	const label = measure(edgeLabelText(relation), fonts.message, wrapW, Style.Bold, "edge");
	const technology = technologyOf(relation);
	const techn = measure(technology ? joinTexts([
		"[",
		technology,
		"]"
	]) : void 0, fonts.message, wrapW, Style.Italic, "edge");
	return {
		index,
		id: `rel:${index}`,
		relation,
		...label ? { label } : {},
		...techn ? { techn } : {}
	};
}
/** No room round a label block: the engine's graph adds the profile's `labelPatch` itself. */
const NO_ROOM = {
	x: 0,
	y: 0
};
/** The size of a relation's label block: the two texts stacked, with `room` round them. */
function labelBlock(edge, room = NO_ROOM) {
	if (!edge.label && !edge.techn) return void 0;
	return {
		width: Math.max(edge.label?.text.width ?? 0, edge.techn?.text.width ?? 0) + room.x,
		height: (edge.label?.text.height ?? 0) + (edge.techn?.text.height ?? 0) + room.y
	};
}
const ignoreWarning = () => void 0;
/** The graph in px: a leaf and a boundary at their measured size, spacing from the metrics. */
function pxGraph(model, { leaves, frames, edges }, config, { diagramPadding, available }) {
	const nodes = [];
	const groups = [];
	const pad = config.c4ShapeMargin;
	for (const element of model.elements) {
		const parent = element.parent === void 0 ? {} : { parent: element.parent };
		const frame = frames.get(element.id);
		const leaf = leaves.get(element.id);
		if (frame) groups.push({
			id: element.id,
			...parent,
			padding: {
				top: C4_METRICS.boundaryLabelTop,
				right: pad,
				bottom: pad,
				left: pad
			},
			title: {
				width: Math.max(0, ...frame.header.map((h) => h?.text.width ?? 0)),
				height: frame.head - C4_METRICS.boundaryLabelTop
			}
		});
		else if (leaf) nodes.push({
			id: element.id,
			...parent,
			width: leaf.w,
			height: leaf.h
		});
	}
	return {
		direction: model.direction,
		nodes,
		groups,
		edges: edges.map((e) => {
			const edge = labelledEdge(pxProfile.builder, e.id, e.relation.from, e.relation.to, labelBlock(e), 1);
			const { start, end } = e.relation;
			if (start === "arrow" || end === "none") edge.heads = {
				source: start === "arrow",
				target: end === "arrow"
			};
			return edge;
		}),
		spacing: {
			node: C4_BETA_METRICS.nodeSpacing,
			rank: C4_BETA_METRICS.rankSpacing,
			edge: C4_BETA_METRICS.edgeSpacing
		},
		routing: "stepped",
		headRoom: C4_METRICS.arrow + C4_BETA_METRICS.arrowGap,
		diagramPadding,
		...available !== void 0 && Number.isFinite(available) && available > 0 ? { availableWidth: available } : {}
	};
}
/** The measuring of a render: with `units` (text output) the text in cells at their size (D459). */
function setupOf(ctx, units) {
	const size = units?.pxPerUnit;
	const warn = ctx.warn ?? ignoreWarning;
	const config = units ? cellConfig(c4LayoutConfig(ctx.config), units, warn) : c4LayoutConfig(ctx.config);
	const family = ctx.theme.value("fontFamily");
	const fonts = c4Fonts(ctx.config, family, warn);
	const room = shapeRoom(config, ctx.theme);
	return {
		measuring: {
			config,
			fonts,
			measure: textMeasure(size ? cellPxMeasurer(ctx.measurer, size) : ctx.measurer, {
				config: ctx.config,
				inline: ctx.inline,
				warn
			}),
			room: size ? cellRoom(room, size) : room,
			stereotypeShown: c4betaStereotypeShown(ctx.config),
			personWrapWidth: c4betaPersonWrappingWidth(ctx.config)
		},
		fonts,
		family
	};
}
/** Every leaf, boundary header and relation label of `model`, measured. */
function measureModel(model, m) {
	const leaves = /* @__PURE__ */ new Map();
	const frames = /* @__PURE__ */ new Map();
	for (const element of model.elements) if (element.boundary) frames.set(element.id, measureFrame(element, m));
	else leaves.set(element.id, measureLeaf(model, element, m));
	const known = new Set(model.elements.map((e) => e.id));
	return {
		leaves,
		frames,
		edges: model.relations.flatMap((relation, index) => known.has(relation.from) && known.has(relation.to) ? [measureEdge(relation, index, m)] : [])
	};
}
/** The engine's graph: in px, or in cells on the grid for text output (`./cells.ts`). */
function graphOf(model, measured, ctx, units, config) {
	if (units === void 0) return pxGraph(model, measured, config, {
		diagramPadding: c4betaDiagramPadding(ctx.config),
		available: ctx.availableWidth
	});
	const edges = measured.edges.map((e) => ({
		id: e.id,
		from: e.relation.from,
		to: e.relation.to,
		block: labelBlock(e)
	}));
	const { availableWidth } = ctx;
	return cellGraph({
		model,
		...measured,
		edges,
		...availableWidth === void 0 ? {} : { availableWidth }
	}, units);
}
/**
* Measures `model` and builds the engine's input. Pure: the model is not changed. With the cell
* profile (`ctx.units`, text output) text is measured in cells, the graph is in cells on the
* grid (`./cells.ts`) and the legend is left out (`legendDropped`): its swatches key colours
* the text does not show.
*/
function prepareC4Beta(model, ctx) {
	const units = ctx.units?.id === "cell" ? ctx.units : void 0;
	const { measuring, fonts, family } = setupOf(ctx, units);
	const measured = measureModel(model, measuring);
	const graph = graphOf(model, measured, ctx, units, measuring.config);
	const title = measuring.measure(model.title, titleFont(family), 1e400);
	const entries = legendEntries(model, legacyKind, kindName);
	const legend = units ? void 0 : measureLegend(entries, fonts, measuring.measure);
	return {
		model,
		graph,
		...measured,
		...title ? { title } : {},
		...legend ? { legend } : {},
		diagramPadding: graph.diagramPadding ?? c4betaDiagramPadding(ctx.config),
		config: measuring.config,
		labelRoom: labelRoomOf(units),
		...units ? { cell: units.pxPerUnit } : {},
		...units && entries.length > 0 ? { legendDropped: true } : {}
	};
}
const titleFont = (family) => ({
	family,
	size: C4_METRICS.titleFontSize,
	weight: FONT_WEIGHT.normal
});
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/headers.js
/** The stretch of x where the segment p-q lies within the band `y0`..`y1`; none if it never does. */
function segmentSpan(p, q, y0, y1) {
	if (p.y === q.y) return p.y >= y0 && p.y <= y1 ? [Math.min(p.x, q.x), Math.max(p.x, q.x)] : void 0;
	const tA = (y0 - p.y) / (q.y - p.y);
	const tB = (y1 - p.y) / (q.y - p.y);
	const lo = Math.max(0, Math.min(tA, tB));
	const hi = Math.min(1, Math.max(tA, tB));
	if (lo > hi) return void 0;
	const xa = p.x + (q.x - p.x) * lo;
	const xb = p.x + (q.x - p.x) * hi;
	return [Math.min(xa, xb), Math.max(xa, xb)];
}
/** What a header in the band `y0`..`y1` must keep clear of: x stretches, cleared by `headClear`. */
function blockedStretches(lines, boxes, band) {
	const [y0, y1] = band;
	const out = [];
	for (const line of lines) for (let i = 1; i < line.length; i++) {
		const span = segmentSpan(line[i - 1], line[i], y0, y1);
		if (span) out.push(span);
	}
	for (const b of boxes) if (b.y < y1 && b.y + b.height > y0) out.push([b.x, b.x + b.width]);
	return out.map(([a, b]) => [a - C4_BETA_METRICS.headClear, b + C4_BETA_METRICS.headClear]);
}
/**
* The centre for a header `width` wide inside `lo`..`hi`: `preferred` when it is clear, else the
* clear centre nearest it; `preferred` again when no stretch is wide enough.
*/
function headerCentre(span, width, blocked, preferred) {
	const [lo, hi] = span;
	const sorted = [...blocked].sort((a, b) => a[0] - b[0]);
	const gaps = [];
	let from = lo;
	for (const [a, b] of sorted) {
		if (a > from) gaps.push([from, Math.min(a, hi)]);
		from = Math.max(from, b);
	}
	if (from < hi) gaps.push([from, hi]);
	let best;
	for (const [a, b] of gaps) {
		if (b - a < width) continue;
		const centre = Math.min(Math.max(preferred, a + width / 2), b - width / 2);
		if (best === void 0 || Math.abs(centre - preferred) < Math.abs(best - preferred)) best = centre;
	}
	return best ?? preferred;
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/scene.js
/** The row above the drawing that holds the title, in px. */
const titleHeight = (p) => p.cell ? C4_BETA_METRICS.cellTitleRows * p.cell.y : C4_METRICS.titleRow;
/** A box from the engine's centre and size. */
const rectOf = (c) => ({
	x: c.x - c.width / 2,
	y: c.y - c.height / 2,
	width: c.width,
	height: c.height
});
const moved = (r, { ox, oy }) => ({
	...r,
	x: r.x + ox,
	y: r.y + oy
});
/** Everything drawn in the engine's frame, as x0, y0, x1, y1 (zeros when nothing is). */
function extent(p, laid) {
	const boxes = [...laid.groups.values(), ...laid.nodes.values()].map(rectOf);
	const points = [];
	for (const edge of p.edges) {
		const e = laid.edges.get(edge.id);
		if (!e) continue;
		points.push(...e.points);
		const block = labelBlock(edge, p.labelRoom);
		if (e.label && block) boxes.push(rectOf({
			...e.label,
			...block
		}));
	}
	if (boxes.length + points.length === 0) return [
		0,
		0,
		0,
		0
	];
	const xs = [...boxes.flatMap((b) => [b.x, b.x + b.width]), ...points.map((q) => q.x)];
	const ys = [...boxes.flatMap((b) => [b.y, b.y + b.height]), ...points.map((q) => q.y)];
	return [
		Math.min(...xs),
		Math.min(...ys),
		Math.max(...xs),
		Math.max(...ys)
	];
}
function leafOut(p, laid, s) {
	return p.model.elements.flatMap((element, index) => {
		const leaf = p.leaves.get(element.id);
		const node = laid.nodes.get(element.id);
		if (!leaf || !node) return [];
		const box = moved(rectOf(node), s);
		const centreX = box.x + box.width / 2 + leaf.dx;
		const top = box.y + box.height / 2 + leaf.dy - leaf.textH / 2;
		const [name, type, descr] = stackSections(leaf.sections, centreX, top);
		return [{
			ast: element.ast,
			alias: element.id,
			kind: legacyKind(element),
			index,
			shape: leaf.form,
			box,
			...name ? { name } : {},
			...type ? { type } : {},
			...descr ? { descr } : {}
		}];
	});
}
function boundaryOut(p, laid, s, relations) {
	const lines = relations.map((r) => r.points);
	const labels = relations.flatMap((r) => r.labelBox ? [r.labelBox] : []);
	const order = p.model.elements.filter((e) => e.boundary);
	const index = new Map(order.map((e, i) => [e.id, i]));
	const depth = /* @__PURE__ */ new Map();
	return order.flatMap((element, i) => {
		const frame = p.frames.get(element.id);
		const group = laid.groups.get(element.id);
		if (!frame || !group) return [];
		const parent = element.parent === void 0 ? -1 : index.get(element.parent) ?? -1;
		const level = parent < 0 ? 0 : depth.get(order[parent].id) + 1;
		depth.set(element.id, level);
		const box = moved(rectOf(group), s);
		const top = box.y + C4_METRICS.boundaryLabelTop;
		const width = Math.max(0, ...frame.header.map((m) => m?.text.width ?? 0));
		const centre = headerCentre([box.x + C4_METRICS.boundaryHeadPadX, box.x + box.width - C4_METRICS.boundaryHeadPadX], width, blockedStretches(lines, labels, [top, box.y + frame.head - C4_BETA_METRICS.headGap]), box.x + box.width / 2);
		let y = top;
		const gaps = [
			0,
			C4_METRICS.boundaryTypeGap,
			C4_METRICS.boundaryDescrGap
		];
		const [label, type, descr] = frame.header.map((m, k) => {
			if (!m) return void 0;
			y += gaps[k];
			const out = placed(m, centre - m.text.width / 2, y);
			y += m.text.height;
			return out;
		});
		return [{
			ast: element.ast,
			alias: element.id,
			index: i,
			parent,
			depth: level,
			box,
			...label ? { label } : {},
			...type ? { type } : {},
			...descr ? { descr } : {},
			head: frame.head
		}];
	});
}
/** The route's corners: points that lie on the line between their neighbours are dropped. */
function corners(points) {
	return points.filter((q, i) => {
		const a = points[i - 1];
		const b = points[i + 1];
		if (!a || !b) return true;
		return (q.x - a.x) * (b.y - q.y) - (q.y - a.y) * (b.x - q.x) !== 0;
	});
}
/** The unit vector from `a` to `b`; (0, 0) for one point. */
function unit(a, b) {
	const d = Math.hypot(b.x - a.x, b.y - a.y);
	return d === 0 ? {
		x: 0,
		y: 0
	} : {
		x: (b.x - a.x) / d,
		y: (b.y - a.y) / d
	};
}
/** An arrowhead at `at` points the way `from` leads to it. */
const endAt = (at, from) => {
	const d = unit(from, at);
	return {
		x: at.x,
		y: at.y,
		dx: d.x,
		dy: d.y
	};
};
/** v12's kind for the heads a relation has: `birel` both ends, `rel_b` the start, else `rel`. */
function relationKind(startArrow, endArrow) {
	if (!startArrow) return "rel";
	return endArrow ? "birel" : "rel_b";
}
function relationOut(edge, laid, s, room) {
	const e = laid.edges.get(edge.id);
	if (!e || e.points.length < 2) return void 0;
	const pts = corners(e.points.map((q) => ({
		x: q.x + s.ox,
		y: q.y + s.oy
	})));
	const n = pts.length;
	const { relation } = edge;
	const startArrow = relation.start === "arrow";
	const endArrow = relation.end === "arrow";
	const block = labelBlock(edge, room);
	const stack = () => {
		const box = moved(rectOf({
			...e.label,
			...block
		}), s);
		const at = (m, y) => m && placed(m, box.x + (box.width - m.text.width) / 2, y);
		const top = box.y + room.y / 2;
		const label = at(edge.label, top);
		const techn = at(edge.techn, top + (edge.label?.text.height ?? 0));
		return {
			...label ? { label } : {},
			...techn ? { techn } : {},
			labelBox: box
		};
	};
	return {
		ast: relation.ast,
		index: edge.index,
		kind: relationKind(startArrow, endArrow),
		from: relation.from,
		to: relation.to,
		route: n === 2 ? "line" : "bent",
		points: pts,
		start: endAt(pts[0], pts[1]),
		end: endAt(pts[n - 1], pts[n - 2]),
		startArrow,
		endArrow,
		...e.label && block ? stack() : {}
	};
}
/** The scene of `laid`, the engine's answer for `p.graph`. */
function placeC4Beta(p, laid) {
	const [x0, y0, x1, y1] = extent(p, laid);
	const margin = p.diagramPadding;
	const contentW = Math.max(x1 - x0, p.title?.text.width ?? 0, p.legend?.width ?? 0);
	const titleRow = p.title ? titleHeight(p) : 0;
	const shift = {
		ox: margin - x0 + (contentW - (x1 - x0)) / 2,
		oy: margin + titleRow - y0
	};
	const title = p.title && placed(p.title, margin + (contentW - p.title.text.width) / 2, margin + (titleRow - p.title.text.height) / 2);
	const content = {
		x: margin,
		y: margin + titleRow,
		width: contentW,
		height: y1 - y0
	};
	const legend = p.legend && placeLegend(p.legend, margin, content.y + content.height + C4_BETA_METRICS.legendGap);
	const legendRow = legend ? C4_BETA_METRICS.legendGap + legend.box.height : 0;
	const drawn = unionRects([content, ...[title, legend?.box].filter((box) => box !== void 0)]);
	const relations = p.edges.flatMap((edge) => relationOut(edge, laid, shift, p.labelRoom) ?? []);
	return {
		width: contentW + 2 * margin,
		height: titleRow + (y1 - y0) + legendRow + 2 * margin,
		...title ? { title } : {},
		boundaries: boundaryOut(p, laid, shift, relations),
		elements: leafOut(p, laid, shift),
		relations,
		...legend ? { legend } : {},
		bounds: drawn,
		careful: true,
		...p.config.wrapAll ? { labelsWrap: true } : {},
		...p.cell ? { cell: p.cell } : {},
		...p.legendDropped ? { legendDropped: true } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/layout.js
/**
* The c4-beta layout (spec #730 §Layout): a `C4BetaModel` measured (`./prepare.ts`), laid out by
* core's `layered` engine, and converted into the `C4Layout` scene legacy C4's painters draw
* (`./scene.ts`). c4-beta stays in the one `c4` plugin and calls the engine directly, as the
* usecase package's fallback does: a custom plugin's `ctx.layout` throws. A `layout` naming
* another engine is ignored, with one warning.
*/
/** Lays `model` out. Pure: the model is not changed, and equal input gives equal output. */
function layoutC4BetaFull(model, ctx) {
	warnLayoutIgnored(ctx);
	const prepared = prepareC4Beta(model, ctx);
	const laid = layered(prepared.graph);
	return {
		prepared,
		laid,
		scene: placeC4Beta(prepared, prepared.cell ? laidInPx(laid, prepared.cell) : laid)
	};
}
/** The engines c4-beta answers to silently: the one it uses, and v12's name for it. */
const OWN_ENGINES = /* @__PURE__ */ new Set([
	void 0,
	"layered",
	"dagre"
]);
/** One {@link C4BETA_LAYOUT_IGNORED} when `layout` names another engine. */
function warnLayoutIgnored({ config, warn }) {
	const name = config.layout;
	if (OWN_ENGINES.has(name)) return;
	warn?.({
		code: C4BETA_LAYOUT_IGNORED,
		message: `c4-beta is laid out with "layered"; layout "${String(name)}" is ignored.`,
		path: "layout"
	});
}
/** The scene of `model`. */
const layoutC4Beta = (...args) => layoutC4BetaFull(...args).scene;
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/parser/mention-ids.js
/** Hands out the ids of one parse. Create one per parse; ids depend on call order. */
var MentionIds = class {
	seen = /* @__PURE__ */ new Map();
	/** `base`, then `base@2`, `base@3`, … for later mentions. */
	next(base) {
		const n = (this.seen.get(base) ?? 0) + 1;
		this.seen.set(base, n);
		return n === 1 ? base : `${base}@${n}`;
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/build.js
/** The keys of a `style` entry, and the values the ones with a fixed set take; the rest take a colour. */
const STYLE_KEYS = {
	fill: void 0,
	stroke: void 0,
	color: void 0,
	line: [
		"solid",
		"dashed",
		"dotted"
	],
	shape: ["cylinder"]
};
/** The colour forms a style value may take (D635), for the `C4_COLOR_INVALID` messages. */
const COLOUR_FORMS = "a colour is a CSS colour name, `currentColor`, `#` and 3, 4, 6 or 8 hex digits, or `rgb(…)`, `rgba(…)`, `hsl(…)` or `hsla(…)`";
/** The words in backticks, joined by commas and `last` before the final one. */
const listed = (words, last) => {
	const quoted = words.map((w) => `\`${w}\``);
	return quoted.length < 2 ? quoted.join("") : `${quoted.slice(0, -1).join(", ")} ${last} ${quoted.at(-1)}`;
};
/** What each style key takes, from {@link STYLE_KEYS}: "`fill`, `stroke` and `color` take a colour; …". */
function styleKeysText() {
	const keys = Object.entries(STYLE_KEYS);
	const colours = keys.filter(([, values]) => !values).map(([key]) => key);
	const fixed = keys.flatMap(([key, values]) => values ? [`\`${key}\` takes ${listed(values, "or")}`] : []);
	return [`${listed(colours, "and")} take a colour`, ...fixed].join("; ");
}
/** Kinds that have no technology. */
const NO_TECHNOLOGY = /* @__PURE__ */ new Set(["person", "softwareSystem"]);
/**
* Build the model of `doc`; `unreadable` are the `style` lines the parser dropped for a value it
* cannot read.
*/
function buildModel(doc, diagnostics, unreadable = []) {
	return new Builder(doc, diagnostics, unreadable).build();
}
var Builder = class {
	doc;
	diagnostics;
	unreadable;
	kind = "context";
	direction = "TB";
	legend = true;
	title;
	accTitle = "";
	accDescr = "";
	elements = [];
	byId = /* @__PURE__ */ new Map();
	styles = [];
	dropped = {
		technology: [],
		instances: [],
		step: [],
		style: []
	};
	constructor(doc, diagnostics, unreadable) {
		this.doc = doc;
		this.diagnostics = diagnostics;
		this.unreadable = unreadable;
	}
	build() {
		const relations = [];
		const elements = [];
		for (const node of this.doc.children) if (node.type === "Element") elements.push(node);
		else if (node.type === "Relation") relations.push(node);
		else this.statement(node);
		this.addElements(elements);
		const model = relations.flatMap((r) => this.relation(r));
		this.warn(C4BETA_TECHNOLOGY_DROPPED, "A person and a software system have no technology; it is not drawn", this.dropped.technology);
		this.warn(C4BETA_INSTANCES_DROPPED, "`instances` belongs to a deployment node; it is not drawn", this.dropped.instances);
		this.warn(C4BETA_STEP_IGNORED, "A step number counts in a `dynamic` diagram; it is not drawn", this.dropped.step);
		this.warn(C4BETA_STYLE_IGNORED, `These style entries are ignored (${styleKeysText()})`, this.dropped.style);
		this.warn(C4_COLOR_INVALID, `These style lines are not drawn, as a value is not a colour (${COLOUR_FORMS})`, this.unreadable);
		return {
			kind: this.kind,
			direction: this.direction,
			legend: this.legend,
			...this.title === void 0 ? {} : { title: this.title },
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			elements: this.elements,
			relations: model,
			styles: this.styles
		};
	}
	/** The statements that are neither elements nor relations; the last of each kind wins. */
	statement(node) {
		if (node.type === "Header" && node.kind) this.kind = node.kind;
		else if (node.type === "Title") this.title = node.text;
		else if (node.type === "AccTitle") this.accTitle = node.text;
		else if (node.type === "AccDescr") this.accDescr = node.text;
		else if (node.type === "Direction") this.direction = node.direction;
		else if (node.type === "Legend") this.legend = node.on;
		else if (node.type === "Style") this.style(node);
	}
	style(node) {
		const kept = node.entries.filter((e) => {
			const values = STYLE_KEYS[e.key];
			const ok = Object.hasOwn(STYLE_KEYS, e.key) && (!values || values.includes(e.value));
			if (!ok) this.dropped.style.push({
				range: e.range,
				what: `\`${e.key}:${e.value}\``
			});
			return ok;
		}).map(({ key, value }) => ({
			key,
			value
		}));
		this.styles.push({
			target: node.target,
			entries: kept,
			ast: node.id
		});
	}
	/** The elements in statement order, a parent before its children, on a stack. */
	addElements(top) {
		const work = top.map((node) => ({
			node,
			parent: void 0
		})).reverse();
		for (let item = work.pop(); item; item = work.pop()) {
			const { node } = item;
			const first = this.byId.get(node.name);
			if (first) this.duplicate(node, first.node);
			else this.add(node, item.parent);
			const parent = first?.element.id ?? node.name;
			for (let k = node.children.length - 1; k >= 0; k--) {
				const child = node.children[k];
				if (child) work.push({
					node: child,
					parent
				});
			}
		}
	}
	duplicate(node, first) {
		this.diagnostics.error(C4BETA_DUPLICATE_ID, `The id \`${node.name}\` is already declared. Every element needs its own id.`, node.idRange, { related: [{
			message: "First declared here.",
			range: first.idRange
		}] });
	}
	add(node, parent) {
		const technology = node.technology ?? "";
		if (technology && NO_TECHNOLOGY.has(node.kind)) this.dropped.technology.push({
			range: node.range,
			what: `\`${node.name}\``
		});
		const keepsInstances = node.kind === "deploymentNode";
		if (node.instances !== void 0 && !keepsInstances) this.dropped.instances.push({
			range: node.range,
			what: `\`${node.name}\``
		});
		const element = {
			id: node.name,
			kind: node.kind,
			name: node.label,
			description: node.description ?? "",
			technology: NO_TECHNOLOGY.has(node.kind) ? "" : technology,
			...keepsInstances && node.instances !== void 0 ? { instances: node.instances } : {},
			...node.markdown ? { markdown: node.markdown.map((f) => f === "label" ? "name" : f) } : {},
			tags: node.tags,
			...parent === void 0 ? {} : { parent },
			boundary: node.children.length > 0 || node.kind === "group" || keepsInstances,
			ast: node.id
		};
		this.elements.push(element);
		this.byId.set(node.name, {
			element,
			node
		});
	}
	/** The relation, or nothing when an end names no element. */
	relation(node) {
		const missing = [[node.from, node.fromRange], [node.to, node.toRange]].filter(([id]) => !this.byId.has(id));
		for (const [id, range] of missing) this.diagnostics.error(C4_UNKNOWN_END, `The relation \`${node.from} --> ${node.to}\` names \`${id}\`, which is no element. Declare it with a statement such as \`person ${id} "Name"\`.`, range);
		if (missing.length > 0) return [];
		const inDynamic = this.kind === "dynamic";
		if (node.step !== void 0 && !inDynamic) this.dropped.step.push({
			range: node.range,
			what: `\`${node.step}:\``
		});
		return [{
			from: node.from,
			to: node.to,
			start: node.start,
			end: node.end,
			description: node.description ?? "",
			technology: node.technology ?? "",
			...node.step !== void 0 && inDynamic ? { step: node.step } : {},
			...node.markdown ? { markdown: [...node.markdown] } : {},
			tags: node.tags,
			ast: node.id
		}];
	}
	/** One warning for every place `what` happened, at the first, with the rest in `related`. */
	warn(code, text, places) {
		const [first, ...rest] = places;
		if (!first) return;
		const named = places.map((p) => p.what);
		const related = rest.map((p) => ({
			message: `Also here: ${p.what}.`,
			range: p.range
		}));
		this.diagnostics.warning(code, `${text}: ${named.join(", ")}.`, first.range, related.length > 0 ? { related } : void 0);
	}
};
const BETA = {
	/** `c4-beta`. */
	Header: 96,
	Context: 97,
	Container: 98,
	Component: 99,
	Dynamic: 100,
	Deployment: 101,
	Person: 102,
	SoftwareSystem: 103,
	Group: 104,
	DeploymentNode: 105,
	InfrastructureNode: 106,
	Instances: 107,
	On: 108,
	Off: 109,
	Tb: 110,
	Bt: 111,
	Lr: 112,
	Rl: 113,
	Direction: 114,
	Legend: 115,
	Style: 116,
	/** `title` and the rest of the line, up to a `%%`. */
	Title: 117,
	/** `accTitle:` and the rest of the line, up to a `%%`. */
	AccTitle: 118,
	/** `accDescr:` and the rest of the line, or `accDescr { … }`. */
	AccDescr: 119,
	ArrowRight: 120,
	ArrowLeft: 121,
	ArrowBoth: 122,
	ArrowUndirected: 123,
	/** `:::name`, the colons included. */
	Tag: 124,
	Colon: 125,
	Comma: 126,
	Lbrace: 127,
	Rbrace: 128,
	/** The digits of `2:` at the start of a line. */
	Step: 129,
	/** `#` and 3, 4, 6 or 8 hex digits. */
	Hex: 130,
	/** `"…"` or `'…'`, the quotes included. */
	String: 131,
	Id: 132,
	/** `rgb(…)`, `rgba(…)`, `hsl(…)` or `hsla(…)`, on one line, with no `(` inside. */
	ColorFunction: 133
};
/** Trivia: comments and the directives core found. Blanks are never tokens. */
const C4BETA_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, Kind.Space);
/** The words the lexer reads as keyword tokens; every other word is an {@link BETA.Id}. */
const BETA_KEYWORDS = /* @__PURE__ */ new Map([
	["c4-beta", BETA.Header],
	["context", BETA.Context],
	["container", BETA.Container],
	["component", BETA.Component],
	["dynamic", BETA.Dynamic],
	["deployment", BETA.Deployment],
	["person", BETA.Person],
	["softwareSystem", BETA.SoftwareSystem],
	["group", BETA.Group],
	["deploymentNode", BETA.DeploymentNode],
	["infrastructureNode", BETA.InfrastructureNode],
	["instances", BETA.Instances],
	["on", BETA.On],
	["off", BETA.Off],
	["TB", BETA.Tb],
	["BT", BETA.Bt],
	["LR", BETA.Lr],
	["RL", BETA.Rl],
	["direction", BETA.Direction],
	["legend", BETA.Legend],
	["style", BETA.Style]
]);
/** Kinds that read as an id wherever an id goes: the words that open no statement. */
const ID_KINDS = /* @__PURE__ */ kindSet(BETA.Id, BETA.Header, BETA.Context, BETA.Container, BETA.Component, BETA.Dynamic, BETA.Deployment, BETA.Person, BETA.SoftwareSystem, BETA.Group, BETA.DeploymentNode, BETA.InfrastructureNode, BETA.Instances, BETA.On, BETA.Off, BETA.Tb, BETA.Bt, BETA.Lr, BETA.Rl);
/** The kinds that open an element. */
const ELEMENT_KINDS$1 = /* @__PURE__ */ kindSet(BETA.Person, BETA.SoftwareSystem, BETA.Container, BETA.Component, BETA.Group, BETA.DeploymentNode, BETA.InfrastructureNode);
/** The kinds a diagram may name after `c4-beta`. */
const DIAGRAM_KINDS = /* @__PURE__ */ kindSet(BETA.Context, BETA.Container, BETA.Component, BETA.Dynamic, BETA.Deployment);
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/lexer.js
/**
* c4-beta lexer: one pass over the body, with no start conditions, that emits the tokens of
* `grammar/c4beta.ebnf` (spec #730). The reference lexer built from that file is the gate: the
* two give the same tokens on every source (`conformance/src/c4beta/grammar`).
*
* `title`, `accTitle:` and `accDescr:` take the rest of the line up to a `%%` as one token, and
* `accDescr { … }` runs to its `}`. A word is an id unless it is a keyword; the lexer gives
* each keyword its own kind and the parser reads the ones that open no statement as ids. Every
* scan is linear in the text it consumes (R-PARSE-7).
*
* Directives core found (`%%{ … }%%`) are trivia tokens of their own. Text no rule matches is a
* `Kind.Error` token of one character, or, for an unclosed string or `accDescr {`, of the rest
* of the line.
*/
/** `<-->` before `<--`, which it starts with. `---` is checked apart: `----` and `--->` are not it. */
const ARROWS$1 = [
	["<-->", BETA.ArrowBoth],
	["-->", BETA.ArrowRight],
	["<--", BETA.ArrowLeft]
];
/** The undirected arrow, unless a `-` or `>` follows it. */
const UNDIRECTED = "---";
const SINGLES = /* @__PURE__ */ new Map([
	[44, BETA.Comma],
	[123, BETA.Lbrace],
	[125, BETA.Rbrace]
]);
/** The scan that starts at each character that is not a word character. */
const SCANS = /* @__PURE__ */ new Map([
	[34, "string"],
	[39, "string"],
	[58, "colon"],
	[35, "hex"],
	[45, "arrow"],
	[60, "arrow"],
	[37, "percent"],
	[44, "single"],
	[123, "single"],
	[125, "single"]
]);
const ACC_TITLE$1 = "accTitle";
const ACC_DESCR$1 = "accDescr";
/** How many digits a hex colour has: 3 or 6, or 4 or 8 with an alpha. */
const HEX_DIGITS = /* @__PURE__ */ new Set([
	3,
	4,
	6,
	8
]);
/** The words that, with a `(` right after them, open a colour function. */
const COLOR_FUNCTIONS = /* @__PURE__ */ new Set([
	"rgb",
	"rgba",
	"hsl",
	"hsla"
]);
/** Lex the c4-beta body `src[from…]`; `directives` are the ranges core found. */
function lex$1(src, from, directives) {
	return new C4BetaLexer(src, from, directives).run();
}
var C4BetaLexer = class {
	src;
	directives;
	w;
	p;
	/** Only blanks, comments or directives since the last line break: where a step may start. */
	lineStart = true;
	nextDirective = 0;
	/** From this offset on there is no `}`: an unclosed `accDescr {` need not look again. */
	noBraceFrom = 1e400;
	/**
	* Before the first token: there any whitespace regex `\s` matches is a blank (a byte-order
	* mark, a no-break space), as the detector's `^\s*c4-beta` reads it. After it, only `[\t ]`.
	*/
	leading = true;
	constructor(src, from, directives) {
		this.src = src;
		this.directives = directives;
		this.p = from;
		this.w = new TokenWriter(Math.max(16, src.length >> 2));
	}
	run() {
		const { src } = this;
		while (this.p < src.length) {
			const c = src.charCodeAt(this.p);
			if (this.blank(c)) this.p++;
			else if (this.directive()) continue;
			else if (c === 10 || c === 13) this.newline(c);
			else this.token(c);
		}
		return this.w.finish(src);
	}
	/** A blank: a tab or space, and before the first token any `\s` but a line break. */
	blank(c) {
		return isBlank(c) || this.leading && isSpace(c) && c !== 10 && c !== 13;
	}
	emit(kind, end) {
		this.w.push(kind, this.p, end);
		this.p = end;
		this.lineStart = false;
		this.leading = false;
	}
	/** A directive at the offset: its own trivia token; the line start stays. */
	directive() {
		const { directives } = this;
		while ((directives[this.nextDirective]?.start ?? this.p) < this.p) this.nextDirective++;
		const d = directives[this.nextDirective];
		if (!d || d.start !== this.p) return false;
		this.w.push(Kind.Directive, d.start, d.end);
		this.p = d.end;
		this.nextDirective++;
		return true;
	}
	newline(c) {
		const crlf = c === 13 && this.src.charCodeAt(this.p + 1) === 10;
		this.w.push(Kind.Newline, this.p, this.p + (crlf ? 2 : 1));
		this.p += crlf ? 2 : 1;
		this.lineStart = true;
	}
	token(c) {
		const scan = SCANS.get(c);
		if (scan) this[scan](c);
		else if (isWord(c)) this.word();
		else this.emit(Kind.Error, codePointEnd(this.src, this.p));
	}
	/** `,`, `{` and `}`. */
	single(c) {
		this.emit(SINGLES.get(c) ?? Kind.Error, this.p + 1);
	}
	/** `%%` starts a comment; a lone `%` is an error. */
	percent() {
		if (this.src.charCodeAt(this.p + 1) === 37) this.comment();
		else this.emit(Kind.Error, this.p + 1);
	}
	/** `:::name` is a tag, any other `:` a colon. */
	colon() {
		const tag = this.tagAt();
		this.emit(tag > 0 ? BETA.Tag : BETA.Colon, tag > 0 ? tag : this.p + 1);
	}
	comment() {
		const end = this.lineEnd(this.p);
		this.w.push(Kind.Comment, this.p, end);
		this.p = end;
	}
	/** The offset of the next line break, or the text's end. */
	lineEnd(at) {
		let i = at;
		while (i < this.src.length) {
			const c = this.src.charCodeAt(i);
			if (c === 10 || c === 13) break;
			i++;
		}
		return i;
	}
	/** The end of text that runs to the line end or to a `%%`, whichever comes first. */
	textEnd(at) {
		const { src } = this;
		let i = at;
		while (i < src.length) {
			const c = src.charCodeAt(i);
			if (c === 10 || c === 13 || c === 37 && src.charCodeAt(i + 1) === 37) break;
			i++;
		}
		return i;
	}
	/** `"…"` or `'…'`, `\` escaping the next character; unclosed, an error to the line end. */
	string(quote) {
		const { src } = this;
		let i = this.p + 1;
		for (; i < src.length; i++) {
			const c = src.charCodeAt(i);
			if (c === quote || c === 10 || c === 13) break;
			if (c === 92 && isLineEnd(src.charCodeAt(i + 1))) break;
			if (c === 92) i++;
		}
		if (src.charCodeAt(i) === quote) this.emit(BETA.String, i + 1);
		else this.emit(Kind.Error, i);
	}
	/** The end of `:::name` at the colon, or 0 when it is a plain `:`. */
	tagAt() {
		const { src, p } = this;
		if (src.charCodeAt(p + 1) !== 58 || src.charCodeAt(p + 2) !== 58) return 0;
		return isWord(src.charCodeAt(p + 3)) ? this.wordEnd(p + 3) : 0;
	}
	/** `#` and 3, 4, 6 or 8 hex digits that no word character follows. */
	hex() {
		const { src, p } = this;
		let i = p + 1;
		while (isHex(src.charCodeAt(i))) i++;
		const ok = HEX_DIGITS.has(i - p - 1) && !isWord(src.charCodeAt(i));
		this.emit(ok ? BETA.Hex : Kind.Error, ok ? i : p + 1);
	}
	/**
	* The end of `rgb(…)`, `rgba(…)`, `hsl(…)` or `hsla(…)` whose name ends at `nameEnd`: its `)`
	* on the same line, with no `(`, `)` or `%%` before it; 0 when it is not one.
	*/
	colorFunctionEnd(nameEnd) {
		const { src } = this;
		if (src.charCodeAt(nameEnd) !== 40) return 0;
		for (let i = nameEnd + 1; i < src.length; i++) {
			const c = src.charCodeAt(i);
			if (c === 41) return i + 1;
			if (c === 40 || c === 10 || c === 13) return 0;
			if (c === 37 && src.charCodeAt(i + 1) === 37) return 0;
		}
		return 0;
	}
	/** `-->`, `<--`, `<-->` and `---`; any other `-` or `<` is an error. */
	arrow() {
		const { src, p } = this;
		const after = src.charCodeAt(p + 3);
		const hit = src.startsWith(UNDIRECTED, p) && after !== 45 && after !== 62 ? [UNDIRECTED, BETA.ArrowUndirected] : ARROWS$1.find(([text]) => src.startsWith(text, p));
		this.emit(hit ? hit[1] : Kind.Error, this.p + (hit ? hit[0].length : 1));
	}
	/** The end of an id's words: letters, digits and `_` joined by single `-`. */
	wordEnd(at) {
		const { src } = this;
		let i = at;
		for (;;) {
			while (isWord(src.charCodeAt(i))) i++;
			if (src.charCodeAt(i) === 45 && isWord(src.charCodeAt(i + 1))) i++;
			else return i;
		}
	}
	word() {
		const { src, p } = this;
		if (this.lineStart && isDigit(src.charCodeAt(p)) && this.step()) return;
		const end = this.wordEnd(p);
		const text = src.slice(p, end);
		const keyword = BETA_KEYWORDS.get(text);
		const call = COLOR_FUNCTIONS.has(text) ? this.colorFunctionEnd(end) : 0;
		if (call > 0) this.emit(BETA.ColorFunction, call);
		else if (text === "title") this.emit(BETA.Title, this.textEnd(end));
		else if (text === ACC_TITLE$1) this.accTitle(end);
		else if (text === ACC_DESCR$1) this.accDescr(end);
		else this.emit(keyword ?? BETA.Id, end);
	}
	/** `2` before a `:`: the step of a relation. */
	step() {
		const { src, p } = this;
		let i = p;
		while (isDigit(src.charCodeAt(i))) i++;
		let j = i;
		while (isBlank(src.charCodeAt(j))) j++;
		if (src.charCodeAt(j) !== 58) return false;
		this.emit(BETA.Step, i);
		return true;
	}
	blanksEnd(at, space) {
		let i = at;
		while (i < this.src.length && space(this.src.charCodeAt(i))) i++;
		return i;
	}
	/** `accTitle` and its `:`; without the `:` the word is an error. */
	accTitle(wordEnd) {
		const colon = this.blanksEnd(wordEnd, isBlank);
		if (this.src.charCodeAt(colon) === 58) this.emit(BETA.AccTitle, this.textEnd(colon + 1));
		else this.emit(Kind.Error, wordEnd);
	}
	/** `accDescr:` and the line, or `accDescr {` to its `}`; else an error. */
	accDescr(wordEnd) {
		const { src } = this;
		const colon = this.blanksEnd(wordEnd, isBlank);
		if (src.charCodeAt(colon) === 58) {
			this.emit(BETA.AccDescr, this.textEnd(colon + 1));
			return;
		}
		const brace = this.blanksEnd(wordEnd, isSpace);
		if (src.charCodeAt(brace) !== 123) this.emit(Kind.Error, wordEnd);
		else {
			const close = brace >= this.noBraceFrom ? -1 : src.indexOf("}", brace);
			if (close < 0) this.noBraceFrom = Math.min(this.noBraceFrom, brace);
			this.emit(close < 0 ? Kind.Error : BETA.AccDescr, close < 0 ? this.lineEnd(brace) : close + 1);
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/probe.js
/**
* What the c4-beta parser accepts where, for the probe (R-LANG-7, D95): the constant lists the
* parser records at its decision points (a parse without a probe allocates none of them), the
* kinds a probe's cursor follows, and the probe's mode.
*/
const END = [Kind.Newline, Kind.EOF];
/** The kinds that open an element. */
const ELEMENT_LIST = [
	BETA.Person,
	BETA.SoftwareSystem,
	BETA.Container,
	BETA.Component,
	BETA.Group,
	BETA.DeploymentNode,
	BETA.InfrastructureNode
];
/** An id: the one kind the parser names, for any word it takes as one. */
const ID_LIST = [BETA.Id];
/** The first line: `c4-beta`. */
const HEADER_LIST = [BETA.Header];
/** After `c4-beta`: the diagram kind, or the line's end. */
const KIND_LIST = [
	BETA.Context,
	BETA.Container,
	BETA.Component,
	BETA.Dynamic,
	BETA.Deployment,
	...END
];
/** What may start a statement at the top level: the first word picks the statement. */
const TOP_LIST = [
	...ELEMENT_LIST,
	BETA.Title,
	BETA.AccTitle,
	BETA.AccDescr,
	BETA.Direction,
	BETA.Legend,
	BETA.Style,
	BETA.Id,
	BETA.Step
];
/** What may start a statement in a body: an element, or the `}` that ends it. */
const BODY_LIST = [...ELEMENT_LIST, BETA.Rbrace];
/** After an element's name: its description, `instances`, tags, a body or the line's end. */
const AFTER_NAME_LIST = [
	BETA.String,
	BETA.Instances,
	BETA.Tag,
	BETA.Lbrace,
	...END
];
/** After its description's technology: `instances`, tags, a body or the line's end. */
const AFTER_TECHNOLOGY_LIST = [
	BETA.Instances,
	BETA.Tag,
	BETA.Lbrace,
	...END
];
/** After `instances "n"` or a tag: more tags, a body or the line's end. */
const AFTER_TAG_LIST = [
	BETA.Tag,
	BETA.Lbrace,
	...END
];
/** The four arrows. */
const ARROW_LIST = [
	BETA.ArrowRight,
	BETA.ArrowLeft,
	BETA.ArrowBoth,
	BETA.ArrowUndirected
];
/** After a relation's end: its label, tags or the line's end. */
const AFTER_END_LIST = [
	BETA.Colon,
	BETA.Tag,
	...END
];
/** After a relation's label: its technology, tags or the line's end. */
const AFTER_LABEL_LIST = [
	BETA.String,
	BETA.Tag,
	...END
];
/** After a relation's technology: tags or the line's end. */
const AFTER_RELATION_LIST = [BETA.Tag, ...END];
const DIRECTION_LIST = [
	BETA.Tb,
	BETA.Bt,
	BETA.Lr,
	BETA.Rl
];
const LEGEND_LIST = [BETA.On, BETA.Off];
/** A style entry's value: a hex colour, a colour function, or a word. */
const VALUE_LIST = [
	BETA.Hex,
	BETA.ColorFunction,
	BETA.Id
];
/** After a style entry: another one, or the line's end. */
const AFTER_ENTRY_LIST = [BETA.Comma, ...END];
/**
* Kinds a probe's cursor follows rather than extends: punctuation, the arrows and a string,
* which its closing quote ends (another text may follow it).
*/
const PROBE_FOLLOWS$1 = /* @__PURE__ */ kindSet(BETA.Colon, BETA.Comma, BETA.Lbrace, BETA.Rbrace, BETA.String, ...ARROW_LIST);
/** The keyword of each statement-value token, also its probe mode. */
const VALUE_WORDS = {
	[BETA.Title]: "title",
	[BETA.AccTitle]: "accTitle",
	[BETA.AccDescr]: "accDescr"
};
/** The keyword of a statement-value token `[start, end)` when `o` is past it, else nothing. */
function valueMode(src, kind, start, end, o) {
	const word = VALUE_WORDS[kind];
	if (word === void 0) return void 0;
	const keywordEnd = start + (/^[\t ]*/.exec(src.slice(start, end))?.[0].length ?? 0) + word.length;
	const block = kind === BETA.AccDescr && /^\s*\{/.test(src.slice(keywordEnd, end));
	return o > keywordEnd && (o < end || !block) ? word : void 0;
}
/**
* The probe's mode at `o`. The lexer has no modes, so the mode names what the offset is in:
* `title`, `accTitle` or `accDescr` past the keyword of that statement, `string` inside a text
* in quotes (closed or not), else `INITIAL` (code).
*/
function probeMode(src, tokens, o) {
	let j = -1;
	for (let k = 0; k < tokens.length && (tokens.start[k] ?? 0) < o; k++) j = k;
	const start = tokens.start[j] ?? 0;
	const end = tokens.end[j] ?? 0;
	if (j < 0 || end < o) return "INITIAL";
	const kind = tokens.kind[j] ?? Kind.EOF;
	const quote = src.charCodeAt(start);
	if (kind === BETA.String && o < end) return "string";
	if (kind === Kind.Error && (quote === 34 || quote === 39)) return "string";
	return valueMode(src, kind, start, end, o) ?? "INITIAL";
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/parser.js
/**
* c4-beta parser: recursive descent over the {@link lex} tokens, producing the typed AST and a
* {@link C4BetaModel} (spec #730). `grammar/c4beta.ebnf` is the normative form:
*
*     diagram:   NEWLINE* "c4-beta" kind? (NEWLINE statement?)*
*     element:   elemKind id STRING (STRING STRING?)? ("instances" STRING)? TAG* body?
*     relation:  (STEP ":")? id arrow id (":" STRING STRING?)? TAG*
*
* It does not stop at the first error: it reports it, skips to the next line break and carries
* on (R-PARSE-4). A failed line that ends in `{` still opens its body, so the `}` that closes it
* is no second error. Bodies nest on a stack of frames, never on the call stack, so a deep
* nesting costs memory and no recursion (R-PARSE-7). What the grammar cannot say (duplicate ids,
* unknown relation ends, dropped fields) is {@link buildModel}'s.
*/
const KIND_NAMES = /* @__PURE__ */ new Map([
	[BETA.Context, "context"],
	[BETA.Container, "container"],
	[BETA.Component, "component"],
	[BETA.Dynamic, "dynamic"],
	[BETA.Deployment, "deployment"]
]);
const ELEMENT_NAMES = /* @__PURE__ */ new Map([
	[BETA.Person, "person"],
	[BETA.SoftwareSystem, "softwareSystem"],
	[BETA.Container, "container"],
	[BETA.Component, "component"],
	[BETA.Group, "group"],
	[BETA.DeploymentNode, "deploymentNode"],
	[BETA.InfrastructureNode, "infrastructureNode"]
]);
const DIRECTIONS$2 = /* @__PURE__ */ new Map([
	[BETA.Tb, "TB"],
	[BETA.Bt, "BT"],
	[BETA.Lr, "LR"],
	[BETA.Rl, "RL"]
]);
const TEXT_TYPES = /* @__PURE__ */ new Map([
	[BETA.Title, "Title"],
	[BETA.AccTitle, "AccTitle"],
	[BETA.AccDescr, "AccDescr"]
]);
/** The statement words, which are never ids. */
const RESERVED = kindSet(BETA.Title, BETA.AccTitle, BETA.AccDescr, BETA.Direction, BETA.Legend, BETA.Style);
const ARROWS = kindSet(BETA.ArrowRight, BETA.ArrowLeft, BETA.ArrowBoth, BETA.ArrowUndirected);
const BOUNDARY$1 = kindSet(Kind.Newline, Kind.EOF);
/** Human names for what the parser expects (R-ERR-2, R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["`c4-beta`", [BETA.Header]],
	["an element such as `person`", [BETA.Person, BETA.SoftwareSystem]],
	["an id", [BETA.Id]],
	["a name in quotes, as in `\"Payments\"`", [BETA.String]],
	["an arrow such as `-->`", [
		BETA.ArrowRight,
		BETA.ArrowLeft,
		BETA.ArrowBoth,
		BETA.ArrowUndirected
	]],
	["`:` and a label", [BETA.Colon]],
	["`:` after a step number", [BETA.Step]],
	["a direction such as `LR`", [
		BETA.Tb,
		BETA.Bt,
		BETA.Lr,
		BETA.Rl
	]],
	["`on` or `off`", [BETA.On, BETA.Off]],
	["`title`, `direction`, `legend` or `style`", [
		BETA.Title,
		BETA.Direction,
		BETA.Legend,
		BETA.Style
	]],
	["`}`", [BETA.Rbrace]],
	["a line break", [Kind.Newline]],
	["the end of the text", [Kind.EOF]]
]);
const STATEMENT_START = [
	BETA.Person,
	BETA.Title,
	BETA.Direction,
	BETA.Legend,
	BETA.Style,
	BETA.Id,
	BETA.Step,
	Kind.EOF
];
const IN_BODY = [BETA.Person, BETA.Rbrace];
const ELEMENT_SHAPE = "an element is `kind id \"name\" \"description\" \"technology\" instances \"n\" :::tag`";
const ONE_PER_LINE = "put each statement on a line of its own";
/** Thrown when a `style` value cannot be read: the line is dropped with a warning, not an error. */
const DROP = new Stop();
/** How much of an unreadable style value a warning quotes. */
const QUOTED_VALUE = 24;
/** Parse a c4-beta diagram. Never throws: problems are error diagnostics. */
function parseC4Beta(src, options = {}) {
	return new C4BetaParser(src, options).parse();
}
var C4BetaParser = class extends OffsetTokenParser {
	options;
	pre;
	full;
	tokens;
	t;
	state = new ParseState();
	children = [];
	/** The bodies being read, innermost last. */
	open = [];
	ids = new MentionIds();
	/** Probe mode only (R-LANG-7). */
	probe;
	depths = [];
	elementCount = 0;
	relationCount = 0;
	styleCount = 0;
	/** The `style` lines dropped for a value the lexer cannot read (`C4_COLOR_INVALID`). */
	unreadable = [];
	constructor(src, options) {
		super(src);
		this.options = options;
		const pre = this.pre = options.preprocessed ?? preprocess(src);
		if (!options.preprocessed) this.state.diagnostics.list.push(...pre.diagnostics);
		this.full = lex$1(src, pre.bodyStart, pre.directives.map((d) => d.range));
		this.tokens = this.t = significantTokens(this.full, C4BETA_TRIVIA);
		if (options.probe !== void 0) {
			const probe = this.probe = new Probe(src, options.probe, PROBE_FOLLOWS$1);
			if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
			else probe.trivia(this.full);
			probe.lexed(probe.offset, probe.offset, probeMode(src, this.full, probe.offset));
		}
	}
	parse() {
		const { state, src } = this;
		this.statement(() => this.header());
		this.document();
		this.unclosed();
		checkDepth(state.diagnostics, this.depths, this.options.maxDepth);
		const ast = {
			id: "doc",
			type: "Document",
			range: {
				start: this.pre.bodyStart,
				end: src.length
			},
			children: this.children
		};
		const built = buildModel(ast, state.diagnostics, this.unreadable);
		state.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
		const warnings = state.diagnostics.list.filter((d) => d.severity === "warning");
		return state.result({
			...built,
			warnings
		}, ast, this.full, this.options, this.probe);
	}
	range(j = this.i) {
		return tokenRange(this.t, j);
	}
	raw(j = this.i) {
		return this.src.slice(this.start(j), this.end(j));
	}
	/**
	* Probe hook: the parser tests token `j` for `kinds` (a constant list), or would accept them
	* there. Records them when it is the probed token.
	*/
	tested(kinds, j = this.i) {
		probeTested(this.probe, this.t, j, kinds, this.pre.bodyStart);
	}
	found() {
		return foundText(this.kind(), this.raw());
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint) {
		this.tested(want);
		if (this.kind() === Kind.Error) {
			this.badCharacters(this.i);
			throw STOP;
		}
		const d = this.state.diagnostics.unexpected("UNEXPECTED", this.range(), EXPECTED.names(want), this.found());
		if (hint) d.message = `${d.message.slice(0, -1)}; ${hint}.`;
		throw STOP;
	}
	/** Report `message` at the current token with `code`, then stop the statement. */
	reject(code, message) {
		this.state.diagnostics.error(code, message, this.range());
		throw STOP;
	}
	/** The error token `j`: an unclosed string or `accDescr {`, or stray characters. */
	badCharacters(j) {
		const where = this.range(j);
		const text = this.raw(j);
		const { diagnostics } = this.state;
		const quote = text.charAt(0);
		if (quote === "\"" || quote === "'") diagnostics.error("UNCLOSED_STRING", `Unclosed text: the \`${quote}\` has no closing \`${quote}\`. Add \`${quote}\` after the text.`, where, { expected: [`\`${quote}\``] });
		else if (text.startsWith("accDescr")) diagnostics.error("UNCLOSED_ACC_DESCR", "Unclosed accessible description: `accDescr` needs a `:` and a line, or a `{` and a closing `}`.", where);
		else if (text.startsWith("accTitle")) diagnostics.error("UNEXPECTED_CHARACTER", "Expected `:` after `accTitle`.", where);
		else {
			const arrow = /^[-<]/.test(text) ? "; an arrow is `-->`, `<--` or `<-->`" : "";
			diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${text}\`${arrow}.`, where);
		}
	}
	/**
	* Skip to the next line break after an error, reporting each lexer error in the skipped text
	* (the token that failed is reported already). A failed line that ends in `{` opens a body
	* that no element owns, so its `}` has an opener.
	*/
	recover(depth) {
		const end = skipTo(this.t, this.i, BOUNDARY$1);
		this.freezeProbe(end);
		let reported = this.kind() === Kind.Error ? this.t.end[this.i] : -1;
		for (let j = this.i + 1; j < end; j++) {
			if (this.kind(j) !== Kind.Error) continue;
			if (this.t.start[j] !== reported) this.badCharacters(j);
			reported = this.t.end[j];
		}
		if (this.open.length === depth && end > this.i && this.kind(end - 1) === BETA.Lbrace) this.open.push({ list: this.open[this.open.length - 1]?.list ?? this.children });
		this.i = end;
	}
	/**
	* Recovery skips the tokens from here to the boundary `end` of the failed line, the boundary
	* included: a cursor in them is on the failed line, where the parser accepts nothing.
	*/
	freezeProbe(end) {
		const probe = this.probe;
		if (!probe) return;
		probe.freeze();
		for (let j = this.i; j <= end; j++) if (probe.isAt(this.t, j, this.pre.bodyStart)) probe.freeze(true);
	}
	/** Run one statement rule; on failure, recover. */
	statement(rule) {
		const depth = this.open.length;
		try {
			rule();
		} catch (error) {
			if (error !== STOP && error !== DROP) throw error;
			if (error === DROP) this.skipLine();
			else this.recover(depth);
		}
	}
	/** Skip a dropped line to its line break, which reports nothing more. */
	skipLine() {
		const end = skipTo(this.t, this.i, BOUNDARY$1);
		this.freezeProbe(end);
		this.i = end;
	}
	expect(kind, hint) {
		this.tested([kind]);
		if (this.kind() !== kind) this.fail([kind], hint);
		return this.i++;
	}
	/** An id: any word but the six that open a statement. */
	idToken() {
		this.tested(ID_LIST);
		if (ID_KINDS[this.kind()] === 1) return this.i++;
		const word = RESERVED[this.kind()] === 1 ? `\`${this.raw().split(/[\s:]/, 1)[0]}\`` : "";
		return this.fail([BETA.Id], word ? `${word} starts a statement, so it cannot be an id` : void 0);
	}
	/** The end of a statement: a line break or the end of the text. */
	eol(hint = ONE_PER_LINE) {
		const k = this.kind();
		if (k === Kind.EOF) return;
		if (k !== Kind.Newline) this.fail([Kind.Newline, Kind.EOF], hint);
		this.i++;
	}
	/**
	* The text inside the quotes of a string token, `\` escapes resolved: `\n` is a line break
	* (#1368: a written `\n` breaks every label), any other character stands for itself.
	*/
	unquote(j) {
		return this.raw(j).slice(1, -1).replace(/\\(.)/g, (_, c) => c === "n" ? "\n" : c);
	}
	quoted(hint) {
		return this.unquote(this.expect(BETA.String, hint));
	}
	place(node) {
		const frame = this.open[this.open.length - 1];
		(frame ? frame.list : this.children).push(node);
	}
	/** `NEWLINE* "c4-beta" kind?` */
	header() {
		while (this.kind() === Kind.Newline) this.i++;
		this.tested(HEADER_LIST);
		if (this.kind() !== BETA.Header) this.fail(HEADER_LIST);
		const start = this.range(this.i++);
		this.tested(KIND_LIST);
		const word = this.kind();
		const kind = KIND_NAMES.get(word);
		if (DIAGRAM_KINDS[word] !== 1 && ID_KINDS[word] === 1) this.reject(C4BETA_UNKNOWN_DIAGRAM_KIND, `Unknown diagram kind \`${this.raw()}\`: use \`context\`, \`container\`, \`component\`, \`dynamic\` or \`deployment\`.`);
		const range = {
			start: start.start,
			end: kind ? this.range(this.i++).end : start.end
		};
		this.children.push({
			id: "header",
			type: "Header",
			range,
			...kind ? { kind } : {}
		});
		this.state.statement("header", range);
		this.eol();
	}
	/** `(statement? NEWLINE)* EOF` */
	document() {
		for (;;) {
			const k = this.kind();
			this.testedAtLineStart(k);
			if (k === Kind.EOF) return;
			if (k === Kind.Newline) this.i++;
			else this.statement(() => this.open.length > 0 ? this.inBody(k) : this.top(k));
		}
	}
	/**
	* Probe hook for what may start a statement: at every line start, a blank line and the last
	* line included. The end of the text after a statement with no line break is mid-line.
	*/
	testedAtLineStart(k) {
		if (k === Kind.EOF && this.kind(this.i - 1) !== Kind.Newline) return;
		this.tested(this.open.length > 0 ? BODY_LIST : TOP_LIST);
	}
	/** The statement at the top level. */
	top(k) {
		if (ID_KINDS[k] === 1 && ARROWS[this.kind(this.i + 1)] === 1) this.relation();
		else if (k === BETA.Step) this.relation();
		else if (ELEMENT_KINDS$1[k] === 1) this.element();
		else if (TEXT_TYPES.has(k)) this.text(k);
		else this.topOther(k);
	}
	topOther(k) {
		if (k === BETA.Direction) this.direction();
		else if (k === BETA.Legend) this.legend();
		else if (k === BETA.Style) this.style();
		else if (k === BETA.Rbrace) this.fail([], "no `{` is open to close");
		else if (k === BETA.Lbrace) this.fail(STATEMENT_START, "a body starts with `{` at the end of its element line");
		else if (ID_KINDS[k] === 1 && ID_KINDS[this.kind(this.i + 1)] === 1) this.reject(C4BETA_UNKNOWN_ELEMENT_KIND, `Unknown element kind \`${this.raw()}\`: use \`person\`, \`softwareSystem\`, \`container\`, \`component\`, \`group\`, \`deploymentNode\` or \`infrastructureNode\`.`);
		else if (ID_KINDS[k] === 1) {
			this.i++;
			this.fail(ARROW_LIST, "a relation is `a --> b`");
		} else this.fail(STATEMENT_START);
	}
	/** The statement inside a body: an element, or the `}` that ends it. */
	inBody(k) {
		if (k === BETA.Rbrace) this.close();
		else if (ELEMENT_KINDS$1[k] === 1 && ARROWS[this.kind(this.i + 1)] !== 1) this.element();
		else this.fail(IN_BODY, "a body holds elements only; relations, styles and the rest go outside");
	}
	/** `}` ends the innermost body. */
	close() {
		const frame = this.open.pop();
		if (frame?.node) frame.node.range.end = this.range().end;
		if (frame?.span) this.state.endStatement(frame.span, this.range().end);
		this.i++;
		this.eol("put the `}` on a line of its own, with nothing after it");
	}
	unclosed() {
		for (const { node } of this.open) {
			if (!node) continue;
			this.state.diagnostics.error("UNCLOSED_BLOCK", `Unclosed body: the \`{\` of \`${node.name}\` has no closing \`}\`.`, node.idRange, eofNote(this.src));
		}
	}
	/** `elemKind id STRING (STRING STRING?)? ("instances" STRING)? TAG* body?` */
	element() {
		const kind = ELEMENT_NAMES.get(this.kind()) ?? "person";
		const first = this.range(this.i++);
		const idAt = this.idToken();
		const name = this.raw(idAt);
		const label = this.quoted(`an element has a name in quotes, as in \`${kind} ${name} "Name"\``);
		const node = {
			id: this.ids.next(`element:${name}`),
			type: "Element",
			range: { ...first },
			kind,
			name,
			idRange: this.range(idAt),
			label,
			tags: [],
			children: []
		};
		marked(node, "label", label);
		this.fields(node);
		node.range.end = this.range(this.i - 1).end;
		this.counted(node);
		this.body(node);
	}
	/** `(STRING STRING?)? ("instances" STRING)? TAG*` after an element's name. */
	fields(node) {
		this.tested(AFTER_NAME_LIST);
		if (this.kind() === BETA.String) {
			node.description = marked(node, "description", this.unquote(this.i++));
			this.tested(AFTER_NAME_LIST);
		}
		if (node.description !== void 0 && this.kind() === BETA.String) {
			node.technology = marked(node, "technology", this.unquote(this.i++));
			this.tested(AFTER_TECHNOLOGY_LIST);
		}
		if (this.kind() === BETA.Instances) {
			this.i++;
			node.instances = marked(node, "instances", this.quoted("`instances` takes a number in quotes, as in `instances \"3\"`"));
			this.tested(AFTER_TAG_LIST);
		}
		while (this.kind() === BETA.Tag) {
			node.tags.push(this.raw(this.i++).slice(3));
			this.tested(AFTER_TAG_LIST);
		}
	}
	counted(node) {
		const { diagnostics } = this.state;
		this.place(node);
		this.state.symbol(node.name, "element", node.idRange, "def");
		checkLimit(diagnostics, "maxNodes", ++this.elementCount, this.options.maxNodes, "elements", node.range);
		if (this.open.length > 0) this.depths.push({
			depth: this.open.length,
			range: node.idRange
		});
	}
	/** The `{` of an element, then its line break, or `}` at once; else the end of the line. */
	body(node) {
		if (this.kind() !== BETA.Lbrace) {
			this.state.statement("element", node.range);
			return this.eol(ELEMENT_SHAPE);
		}
		this.i++;
		if (this.kind() === BETA.Rbrace) {
			node.range.end = this.range(this.i++).end;
			this.state.statement("element", node.range);
			return this.eol();
		}
		if (this.kind() !== Kind.EOF) this.expect(Kind.Newline, "start the body on the next line");
		const span = this.state.beginStatement("element", node.range.start);
		this.open.push({
			list: node.children,
			node,
			span
		});
	}
	/** `(STEP ":")? id arrow id (":" STRING STRING?)? TAG*` */
	relation() {
		const first = this.range();
		let step;
		if (this.kind() === BETA.Step) {
			step = Number(this.raw(this.i++));
			this.expect(BETA.Colon);
		}
		const left = this.idToken();
		const arrow = this.kind();
		if (ARROWS[arrow] !== 1) this.fail(ARROW_LIST, "a relation is `a --> b`");
		this.tested(ARROW_LIST);
		this.i++;
		const right = this.idToken();
		this.tested(AFTER_END_LIST);
		const [from, to] = arrow === BETA.ArrowLeft ? [right, left] : [left, right];
		const node = {
			id: this.ids.next(`rel:${this.raw(from)}->${this.raw(to)}`),
			type: "Relation",
			range: { ...first },
			from: this.raw(from),
			fromRange: this.range(from),
			to: this.raw(to),
			toRange: this.range(to),
			start: arrow === BETA.ArrowBoth ? "arrow" : "none",
			end: arrow === BETA.ArrowUndirected ? "none" : "arrow",
			tags: [],
			...step === void 0 ? {} : { step }
		};
		this.labels(node);
		node.range.end = this.range(this.i - 1).end;
		this.place(node);
		this.state.symbol(node.from, "element", node.fromRange, "ref");
		this.state.symbol(node.to, "element", node.toRange, "ref");
		this.state.statement("relation", node.range);
		checkLimit(this.state.diagnostics, "maxEdges", ++this.relationCount, this.options.maxEdges, "relations", node.range);
		this.eol();
	}
	/** `(":" STRING STRING?)? TAG*` */
	labels(node) {
		if (this.kind() === BETA.Colon) {
			this.i++;
			node.description = marked(node, "description", this.quoted("a relation label is quoted, as in `a --> b : \"Uses\"`"));
			this.tested(AFTER_LABEL_LIST);
			if (this.kind() === BETA.String) {
				node.technology = marked(node, "technology", this.unquote(this.i++));
				this.tested(AFTER_RELATION_LIST);
			}
		}
		while (this.kind() === BETA.Tag) {
			node.tags.push(this.raw(this.i++).slice(3));
			this.tested(AFTER_RELATION_LIST);
		}
	}
	/** `title …`, `accTitle: …` and `accDescr …`: the value is what follows the keyword. */
	text(k) {
		const j = this.i++;
		const type = TEXT_TYPES.get(k) ?? "Title";
		const range = this.range(j);
		const text = textValue(type, this.raw(j));
		const word = type.charAt(0).toLowerCase() + type.slice(1);
		this.children.push({
			id: this.ids.next(word),
			type,
			range,
			text
		});
		this.state.statement(word, range);
		this.eol();
	}
	direction() {
		const start = this.range(this.i++);
		this.tested(DIRECTION_LIST);
		const direction = DIRECTIONS$2.get(this.kind());
		if (!direction) this.fail([BETA.Tb], "write `direction TB`, `BT`, `LR` or `RL`");
		const range = {
			start: start.start,
			end: this.range(this.i++).end
		};
		this.children.push({
			id: this.ids.next("direction"),
			type: "Direction",
			range,
			direction
		});
		this.state.statement("direction", range);
		this.eol();
	}
	legend() {
		const start = this.range(this.i++);
		this.tested(LEGEND_LIST);
		if (this.kind() !== BETA.On && this.kind() !== BETA.Off) this.fail([BETA.On], "write `legend on` or `legend off`");
		const on = this.kind() === BETA.On;
		const range = {
			start: start.start,
			end: this.range(this.i++).end
		};
		this.children.push({
			id: this.ids.next("legend"),
			type: "Legend",
			range,
			on
		});
		this.state.statement("legend", range);
		this.eol();
	}
	/** `style id entry ("," entry)*` */
	style() {
		const start = this.range(this.i++);
		const target = this.raw(this.idToken());
		const entries = [this.entry()];
		while (this.kind() === BETA.Comma) {
			this.i++;
			entries.push(this.entry());
		}
		const range = {
			start: start.start,
			end: this.range(this.i - 1).end
		};
		this.children.push({
			id: `style:${++this.styleCount}`,
			type: "Style",
			range,
			target,
			entries
		});
		this.state.statement("style", range);
		this.eol();
	}
	/** `id ":" (HEX | COLOR_FUNCTION | id)` */
	entry() {
		const key = this.idToken();
		this.expect(BETA.Colon, "a style entry is `key:value`, as in `fill:#1f2937`");
		this.tested(VALUE_LIST);
		const k = this.kind();
		if (this.unreadableValue()) this.dropStyle(key);
		const value = k === BETA.Hex || k === BETA.ColorFunction ? this.i++ : this.idToken();
		this.tested(AFTER_ENTRY_LIST);
		return {
			key: this.raw(key),
			value: this.raw(value),
			range: {
				start: this.range(key).start,
				end: this.range(value).end
			}
		};
	}
	/**
	* A style value the lexer cannot read: stray characters (`#12`, `(`), or a word they follow
	* with no blank between (`rgb(1, 2` with no `)`). An unclosed text is an error as elsewhere.
	*/
	unreadableValue() {
		const glued = ID_KINDS[this.kind()] === 1 && this.t.start[this.i + 1] === this.t.end[this.i];
		return this.strayAt(this.i) || glued && this.strayAt(this.i + 1);
	}
	/** Token `j` is stray characters, not an unclosed text. */
	strayAt(j) {
		const c = this.src.charCodeAt(this.t.start[j] ?? 0);
		return this.kind(j) === Kind.Error && c !== 34 && c !== 39;
	}
	/** Drop the `style` line whose entry `key` has an unreadable value: one warning names it. */
	dropStyle(key) {
		const start = this.range(key).start;
		const end = this.valueEnd(this.range().start);
		const text = this.src.slice(start, end);
		const quoted = text.length > QUOTED_VALUE ? `${text.slice(0, QUOTED_VALUE)}…` : text;
		this.unreadable.push({
			range: {
				start,
				end
			},
			what: `\`${quoted}\``
		});
		throw DROP;
	}
	/** The end of a style value from `at`: a blank or `,` outside parentheses, `%%` or the line end. */
	valueEnd(at) {
		const { src } = this;
		let depth = 0;
		let i = at;
		for (; i < src.length; i++) {
			const c = src.charCodeAt(i);
			if (c === 10 || c === 13 || c === 37 && src.charCodeAt(i + 1) === 37) break;
			if (c === 40) depth++;
			else if (c === 41) depth--;
			else if (depth <= 0 && (isBlank(c) || c === 44)) break;
		}
		return i;
	}
};
/**
* `value`, field `field` of `node` as written in quotes, listed in the node's `markdown` when it
* is a quoted markdown string (`"`…`"` or `'`…`'`, spec #1368).
*/
function marked(node, field, value) {
	if (isMarkdownString(value)) (node.markdown ??= []).push(field);
	return value;
}
/** The text of a `title`, `accTitle:` or `accDescr` token, as the statement means it. */
function textValue(type, raw) {
	if (type === "Title") return raw.slice(5).trim();
	const rest = raw.slice(raw.search(/[:{]/));
	if (!rest.startsWith("{")) return rest.slice(1).trim();
	return rest.slice(1, -1).split(/\r\n|\r|\n/).map((line) => line.trim()).join("\n").trim();
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/render/metrics.js
/**
* The C4 renderer's px lengths (pitfall 13): what the drawing adds to the layout. Every other
* length is the layout's (`../layout/metrics.ts`, the `c4` config).
*/
const C4_RENDER_METRICS = {
	/** v12 `styles.js`: an element's outline is 2px. */
	elementStroke: 2,
	/** v12 `svgDraw.ts`: a boundary's frame and a relation's line are 1px. */
	boundaryStroke: 1,
	relationStroke: 1,
	/** v12 `svgDraw.ts`: a boundary's dash (a deployment node's frame is solid). */
	boundaryDash: "7 7",
	/** v12's `edge-pattern-dashed` and `edge-pattern-dotted` dashes, which a c4-beta `line:` key names. */
	relationDashed: "3",
	relationDotted: "2",
	/** v12's arrowhead marker: the layout's size (`C4_METRICS.arrow`), the room labels keep off. */
	arrowLength: C4_METRICS.arrow,
	arrowWidth: C4_METRICS.arrow
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/render/paint.js
/** The theme variable's suffix for each part: `c4<Group>BgColor`, `c4<Group>BorderColor`. */
const PART_VARIABLE = {
	bg: "BgColor",
	border: "BorderColor"
};
/**
* The theme variable a kind's `part` is drawn with when the config sets no colour for it (D909):
* `external_system_db` and `bg` give `c4ExternalSystemBgColor`. A `_db` and a `_queue` kind take
* their group's variable, as v12's defaults gave the three one colour.
*/
function paletteVariable(kind, part) {
	return `c4${kind.replace(/_(?:db|queue)$/, "").split("_").map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join("")}${PART_VARIABLE[part]}`;
}
/** Checks author and config colours, collecting what it drops; reads theme colours once. */
var Colours = class {
	ctx;
	dropped = [];
	read = /* @__PURE__ */ new Map();
	constructor(ctx) {
		this.ctx = ctx;
	}
	/** The theme variable `name` as paint, read once. */
	theme(name) {
		let paint = this.read.get(name);
		if (paint === void 0) this.read.set(name, paint = this.ctx.theme.color(name));
		return paint;
	}
	/** The theme variable `name` as a colour, for measuring; undefined if it is not one. */
	themeRgba(name) {
		return parseColor(this.ctx.theme.value(name));
	}
	/**
	* `value` if the colour check allows it; else undefined, and `where` noted when one was given.
	* An empty value is not given: v12 reads an empty positional slot (`UpdateElementStyle(a,,,…)`)
	* as "the default", so it draws the default with no warning (#774).
	*/
	checked(value, where, ast) {
		if (value === void 0 || value === "") return void 0;
		const colour = typeof value === "string" ? checkCssColor(value) : void 0;
		const given = JSON.stringify(value);
		if (colour === void 0 && !this.dropped.some((d) => d.where === where && d.value === given)) this.dropped.push({
			where,
			value: given,
			...ast ? { ast } : {}
		});
		return colour;
	}
};
/**
* The text colour on an explicit fill: the theme's `name` when it reaches `TEXT_CONTRAST` on that
* fill (composited over the page's `background` when translucent), else whichever of the theme's
* `background` and `textColor` reads better on it (D592, D853). With no fill (or one that is not
* a colour that can be measured) the theme's `name` stands.
*/
function textOn(colours, fill, name) {
	const ink = inkOn(colours, fill);
	if (ink === void 0 || ink(name) >= 4.5) return colours.theme(name);
	return colours.theme(ink("background") >= ink("textColor") ? "background" : "textColor");
}
/**
* The contrast of a theme variable on `fill` (composited over the page's `background` when
* translucent); undefined with no fill, or one that is not a colour that can be measured.
*/
function inkOn(colours, fill) {
	const given = fill === void 0 ? void 0 : parseColor(String(fill));
	const page = given && given[3] < 1 ? colours.themeRgba("background") : void 0;
	const on = given && page ? composite(given, page) : given;
	if (on === void 0) return void 0;
	return (name) => {
		const c = colours.themeRgba(name);
		return c ? contrastRatio(c, on) : 1e400;
	};
}
/**
* A legacy C4 element's text with no `$fontColor` (D909): the theme's `c4ElementTextColor`; on a
* fill an author chose (`chosen`: a `$bgColor` or a config colour) where that does not reach
* `TEXT_CONTRAST`, whichever of it and `c4ElementAltTextColor` reads better. Both are v12's
* `#FFFFFF` in every theme but the `indigo` family's, so there the text is white on any fill, as
* v12 drew it.
*/
function elementText(colours, chosen) {
	const ink = inkOn(colours, chosen);
	const own = "c4ElementTextColor";
	const alt = "c4ElementAltTextColor";
	if (ink === void 0 || ink(own) >= 4.5 || ink(own) >= ink(alt)) return colours.theme(own);
	return colours.theme(alt);
}
/** Where an `Update…Style` argument was given: `$<name> of <owner>`. */
const named = (name, owner) => `$${name} of ${owner}`;
/** Every paint the layout's items need, read in drawing order. */
function paints(model, layout, ctx) {
	const colours = new Colours(ctx);
	const boundaries = boundaryPaints$1(model, layout, colours);
	const elements = elementPaints$1(model, layout, ctx, colours);
	const relations = relationPaints$1(model, layout, colours);
	const title = layout.title ? colours.theme("c4TitleColor") : void 0;
	if (colours.dropped.length > 0) ctx.warn(colourWarning(colours.dropped));
	return {
		elements,
		boundaries,
		relations,
		...title ? { title } : {}
	};
}
function boundaryPaints$1(model, layout, colours) {
	const out = /* @__PURE__ */ new Map();
	for (const b of layout.boundaries) {
		const { alias, ast, bgColor, borderColor } = model.boundaries[b.index];
		const bg = colours.checked(bgColor, named("bgColor", alias), ast);
		const fill = bg ?? "none";
		const stroke = colours.checked(borderColor, named("borderColor", alias), ast) ?? colours.theme("c4BoundaryColor");
		const header = b.label ?? b.type ?? b.descr;
		out.set(b.index, {
			fill,
			stroke,
			...header ? { text: textOn(colours, bg, "c4BoundaryColor") } : {}
		});
	}
	return out;
}
/**
* The palette of an element kind: each key checked once, for the kinds drawn. A config key is
* set only when an author set it (the plugin's defaults leave the palette out, D909) and then it
* wins; an unset or a refused one draws the theme's colour for the kind.
*/
function kindPalette(ctx, colours) {
	const section = c4Section(ctx.config);
	const palette = /* @__PURE__ */ new Map();
	return (kind) => {
		let got = palette.get(kind);
		if (!got) {
			const set = (part) => colours.checked(section[`${kind}_${part}_color`], `c4.${kind}_${part}_color`);
			const chosenBg = set("bg");
			got = {
				bg: chosenBg ?? colours.theme(paletteVariable(kind, "bg")),
				border: set("border") ?? colours.theme(paletteVariable(kind, "border")),
				...chosenBg ? { chosenBg } : {}
			};
			palette.set(kind, got);
		}
		return got;
	};
}
function elementPaints$1(model, layout, ctx, colours) {
	const kindPaint = kindPalette(ctx, colours);
	const out = /* @__PURE__ */ new Map();
	for (const e of layout.elements) {
		const { alias, ast, bgColor, borderColor, fontColor } = model.elements[e.index];
		const { bg, border, chosenBg } = kindPaint(e.kind);
		const styled = colours.checked(bgColor, named("bgColor", alias), ast);
		out.set(e.index, {
			fill: styled ?? bg,
			stroke: colours.checked(borderColor, named("borderColor", alias), ast) ?? border,
			text: colours.checked(fontColor, named("fontColor", alias), ast) ?? elementText(colours, styled ?? chosenBg)
		});
	}
	return out;
}
function relationPaints$1(model, layout, colours) {
	const out = /* @__PURE__ */ new Map();
	for (const r of layout.relations) {
		const { from, to, ast, lineColor, textColor } = model.relations[r.index];
		const owner = `${from} -> ${to}`;
		const stroke = colours.checked(lineColor, named("lineColor", owner), ast) ?? colours.theme("c4RelationColor");
		const given = colours.checked(textColor, named("textColor", owner), ast);
		const text = r.label || r.techn ? given ?? colours.theme("c4EdgeLabelColor") : void 0;
		const head = colours.theme("textColor");
		out.set(r.index, {
			stroke,
			head,
			...text ? {
				text,
				labelBkg: colours.theme("c4EdgeLabelBackground")
			} : {}
		});
	}
	return out;
}
/** The one `C4_COLOR_INVALID` of a render, naming every dropped value. */
function colourWarning(dropped) {
	const astIds = [...new Set(dropped.flatMap((d) => d.ast ? [d.ast] : []))];
	const config = dropped.find((d) => d.ast === void 0);
	return {
		code: C4_COLOR_INVALID,
		message: `Not a colour, so the default is drawn instead: ${dropped.map((d) => `${d.where} ${d.value}`).join(", ")}`,
		...config ? { path: config.where } : {},
		...astIds.length > 0 ? { astIds } : {}
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/layout/path.js
/**
* A relation's path as plain commands, for the renderer's `PathBuilder` (the reference
* implementation's `route.ts` `path()` and its self-loop, at commit 3a2f075): a line; upright and
* level stretches with corners rounded to at most `corner`; or a self-loop's cubic. `startTrim` and
* `endTrim` stop the line short of its ends, under the arrowheads the renderer draws there.
*/
function c4RelationPath(rel, startTrim = 0, endTrim = 0) {
	const p = rel.points;
	const first = p[0];
	const last = p[p.length - 1];
	const from = {
		x: first.x - rel.start.dx * startTrim,
		y: first.y - rel.start.dy * startTrim
	};
	const to = {
		x: last.x - rel.end.dx * endTrim,
		y: last.y - rel.end.dy * endTrim
	};
	if (rel.route === "loop" && rel.controls) {
		const [c1, c2] = rel.controls;
		return [{
			op: "M",
			...from
		}, {
			op: "C",
			x1: c1.x,
			y1: c1.y,
			x2: c2.x,
			y2: c2.y,
			...to
		}];
	}
	const out = [{
		op: "M",
		...from
	}];
	for (let i = 1; i < p.length - 1; i++) {
		const prev = p[i - 1];
		const at = p[i];
		const next = p[i + 1];
		const ix = Math.sign(at.x - prev.x);
		const iy = Math.sign(at.y - prev.y);
		const ox = Math.sign(next.x - at.x);
		const oy = Math.sign(next.y - at.y);
		const r = Math.min(C4_METRICS.corner, Math.abs(at.x - prev.x + at.y - prev.y) / 2, Math.abs(next.x - at.x + next.y - at.y) / 2);
		out.push({
			op: "L",
			x: at.x - ix * r,
			y: at.y - iy * r
		});
		out.push({
			op: "Q",
			x1: at.x,
			y1: at.y,
			x: at.x + ox * r,
			y: at.y + oy * r
		});
	}
	out.push({
		op: "L",
		...to
	});
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/render/text.js
/**
* C4 text: a laid-out label (`PlacedLabel`) drawn in the font it was measured in (pitfall 16),
* centred in its box as v12 centred every line, with core's label writer (`<br>` breaks and
* entities are the layout's). The family is the theme's variable when the label was measured
* in the theme font, else the checked config family as written.
*/
/** The font attributes of `label`, beside the root's family. */
function fontAttrs(scene, label) {
	const { font } = label;
	const family = font.family === scene.family ? void 0 : checkStyle(["font-family:" + font.family]).text["font-family"];
	let weight;
	if (font.weight >= FONT_WEIGHT.bold) weight = "bold";
	else if (font.weight !== FONT_WEIGHT.normal) weight = String(font.weight);
	return {
		"font-family": family,
		"font-size": font.size,
		"font-weight": weight
	};
}
/** A label as a `<text>`, centred in its box. */
function drawText(scene, { label, cls, fill, dataId }) {
	scene.w.label(label.text, label.x + label.width / 2, label.y + label.height / 2, {
		class: cls,
		"data-id": dataId,
		fill,
		...fontAttrs(scene, label)
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/render/relations.js
/** v12's relation kinds; any other kind a `$type` set draws as `rel`. */
const RELATION_KINDS = new Set(C4_RELATION_KINDS);
/** The relation's kind as its class names it: v12's, else `rel`. */
const kindOf = (kind) => RELATION_KINDS.has(kind) ? kind : "rel";
/** One relation: `g.c4-relation` holding its title, line, arrowheads and text. */
function drawRelation(scene, rel) {
	const { w, view, paint } = scene;
	const colours = paint.relations.get(rel.index);
	const dataId = `${rel.from}->${rel.to}`;
	w.open("g", {
		class: "c4-relation",
		"data-id": dataId
	});
	const descr = view.relationTitle(rel.index);
	if (descr) {
		w.open("title");
		w.text(descr);
		w.close();
	}
	w.plainEdge({
		class: `c4-rel c4-rel-${kindOf(rel.kind)}`,
		"data-id": dataId,
		"data-ast": rel.ast,
		d: linePath(w, rel),
		fill: "none",
		stroke: colours.stroke,
		"stroke-width": C4_RENDER_METRICS.relationStroke,
		"stroke-dasharray": colours.dash
	});
	if (rel.startArrow) arrowhead(w, rel.start, colours.head);
	if (rel.endArrow) arrowhead(w, rel.end, colours.head);
	const lines = [rel.label, rel.techn].filter((l) => l !== void 0);
	const box = rel.labelBox;
	if (colours.text && colours.labelBkg && box && lines.length > 0) edgeLabel(w, stacked(lines), {
		x: box.x + box.width / 2,
		y: box.y + box.height / 2
	}, dataId, {
		fill: colours.labelBkg,
		stroke: colours.stroke,
		text: {
			fill: colours.text,
			...fontAttrs(scene, lines[0])
		},
		patch: labelRoomOf(scene.ctx.units)
	});
	w.close();
}
/**
* The label and `[techn]` as one block, each line centred as when they were drawn apart: the
* lines one under the other (same font, so the same line height and baseline), as wide as the
* wider. C4 text is plain (no bullets), so every line is centred. Per-line baselines (an inline
* box grew a line) carry over, moved down by the lines above.
*/
function stacked(parts) {
	const first = parts[0].text;
	const baselines = [];
	let top = 0;
	for (const { text } of parts) {
		text.lines.forEach((_, i) => baselines.push(top + (text.baselines?.[i] ?? i * text.lineHeight + text.baseline)));
		top += text.height;
	}
	return {
		lines: parts.flatMap((p) => p.text.lines),
		lineHeight: first.lineHeight,
		baseline: first.baseline,
		height: top,
		width: Math.max(...parts.map((p) => p.text.width)),
		...parts.some((p) => p.text.baselines) ? { baselines } : {}
	};
}
/** The line, from outline to outline, stopped under the arrowheads at its ends. */
function linePath(w, rel) {
	const path = w.path();
	const trim = (arrow) => arrow ? C4_RENDER_METRICS.arrowLength : 0;
	for (const c of c4RelationPath(rel, trim(rel.startArrow), trim(rel.endArrow))) if (c.op === "Q") path.quadTo(c.x1, c.y1, c.x, c.y);
	else if (c.op === "C") path.curveTo(c.x1, c.y1, c.x2, c.y2, c.x, c.y);
	else if (c.op === "M") path.moveTo(c.x, c.y);
	else path.lineTo(c.x, c.y);
	return path.done();
}
/**
* v12's arrowhead (`M 0 0 L 10 5 L 0 10 z`) inline: its tip on the outline at `end` (v12's
* `refX 9` put it 1 px past), pointing the way the end does.
*/
function arrowhead(w, end, fill) {
	const half = C4_RENDER_METRICS.arrowWidth / 2;
	const bx = end.x - end.dx * C4_RENDER_METRICS.arrowLength;
	const by = end.y - end.dy * C4_RENDER_METRICS.arrowLength;
	const d = w.path().moveTo(end.x, end.y).lineTo(bx - end.dy * half, by + end.dx * half).lineTo(bx + end.dy * half, by - end.dx * half).close().done();
	w.leaf("path", {
		class: "marker",
		d,
		fill,
		stroke: "none"
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/render/shapes.js
/** The main outline's class (v12's shapes write `label-container`; its `g.label` is a sibling). */
const CONTAINER$1 = "label-container";
/** Draws `shape` filling `box`: the outline painted `paint`, inner lines stroked as `line`. */
function drawShape(w, { shape, box, paint, line }) {
	const { x, y, width: W, height: H } = box;
	const outline = {
		class: CONTAINER$1,
		...paint
	};
	const inner = {
		...line,
		fill: "none"
	};
	switch (shape) {
		case "rounded":
			w.outline("node", "rect", {
				...outline,
				x,
				y,
				width: W,
				height: H,
				rx: C4_METRICS.shapeRadius
			});
			return;
		case "person": {
			const { head, body } = personParts(box);
			w.outline("node", "rect", {
				...outline,
				...body,
				rx: C4_METRICS.shapeRadius
			});
			w.outline("node", "circle", {
				...outline,
				cx: head.cx,
				cy: head.cy,
				r: head.r
			});
			return;
		}
		case "cyl": {
			const rx = W / 2;
			const ry = Math.min(capRy(W), H / 2);
			const barrel = {
				left: x,
				right: x + W,
				top: y + ry,
				bottom: y + H - ry,
				rx,
				ry
			};
			w.outline("node", "path", {
				...outline,
				d: cylinderPath(w, barrel)
			});
			w.outline("divider", "path", {
				...inner,
				d: cylinderRim(w, barrel)
			});
			return;
		}
		case "h-cyl": {
			const ry = H / 2;
			const rx = Math.min(queueRx(H), W / 2);
			const barrel = {
				left: x + rx,
				right: x + W - rx,
				top: y,
				bottom: y + H,
				rx,
				ry
			};
			w.outline("node", "path", {
				...outline,
				d: queuePath(w, barrel)
			});
			w.outline("divider", "path", {
				...inner,
				d: queueRim(w, barrel)
			});
			return;
		}
		case "fr-rect": {
			w.outline("node", "rect", {
				...outline,
				x,
				y,
				width: W,
				height: H
			});
			const left = x + C4_METRICS.frameInset;
			const right = x + W - C4_METRICS.frameInset;
			const d = segments(w, [
				left,
				y,
				left,
				y + H,
				right,
				y,
				right,
				y + H
			]);
			w.outline("divider", "path", {
				...inner,
				d
			});
		}
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out C4 diagram. */
function renderC4(model, layout, ctx, w) {
	drawScene({
		name: "c4",
		maxWidth: c4Section(ctx.config).useMaxWidth,
		accTitle: model.accTitle.trim(),
		accDescr: model.accDescr.trim(),
		relationTitle: (index) => model.relations[index].descr?.trim()
	}, layout, paints(model, layout, ctx), ctx, w);
}
/**
* Writes the document for a laid-out scene and the paints its items need (read before the root).
* Legacy C4 and c4-beta both end here.
*/
function drawScene(view, layout, paint, ctx, w) {
	const scene = {
		w,
		ctx,
		view,
		layout,
		paint,
		family: ctx.theme.value("fontFamily")
	};
	openRoot(scene);
	if (layout.title && scene.paint.title) drawText(scene, {
		label: layout.title,
		cls: "c4-title",
		fill: scene.paint.title
	});
	if (layout.boundaries.length > 0) {
		w.open("g", { class: "c4-boundaries" });
		for (const b of layout.boundaries) drawBoundary(scene, b);
		w.close();
	}
	if (layout.elements.length > 0) {
		w.open("g", { class: "c4-elements" });
		for (const e of layout.elements) drawElement(scene, e);
		w.close();
	}
	if (layout.relations.length > 0) {
		w.open("g", { class: "c4-relations" });
		for (const r of layout.relations) drawRelation(scene, r);
		w.close();
	}
	drawLegend(scene);
	w.close();
}
/** c4-beta's legend (spec #730 T3): `g.c4-legend` with its heading and, per row, a swatch and text. */
function drawLegend(scene) {
	const { w, layout, paint } = scene;
	if (!layout.legend || !paint.legend) return;
	const { text, rows } = paint.legend;
	w.open("g", { class: "c4-legend" });
	drawText(scene, {
		label: layout.legend.title,
		cls: "c4-legend-title",
		fill: text
	});
	layout.legend.rows.forEach((row, i) => {
		const { fill, stroke } = rows[i];
		const { x, y, width, height } = row.swatch;
		w.leaf("rect", {
			class: "c4-legend-swatch",
			x,
			y,
			width,
			height,
			fill,
			stroke,
			"stroke-width": C4_RENDER_METRICS.elementStroke
		});
		drawText(scene, {
			label: row.label,
			cls: "c4-legend-label",
			fill: text
		});
	});
	w.close();
}
/** The `<svg>` root with its accessible title and description (R-A11Y-1, D453). */
function openRoot({ w, ctx, view, layout }) {
	const font = ctx.theme.font();
	openSvgRoot(w, ctx, {
		name: view.name,
		viewBox: {
			width: layout.width,
			height: layout.height
		},
		maxWidth: view.maxWidth !== false,
		title: view.accTitle,
		desc: view.accDescr,
		attrs: { "font-family": font }
	});
}
/** v12 `drawBoundary`: the frame (`rx` 2.5, dashed but for a deployment node) and the header. */
function drawBoundary(scene, b) {
	const { w, paint } = scene;
	const colours = paint.boundaries.get(b.index);
	const frame = b.nodeKind ? {
		cls: "c4-boundary c4-deployment-node",
		dash: void 0
	} : {
		cls: "c4-boundary",
		dash: C4_RENDER_METRICS.boundaryDash
	};
	w.open("g", {
		class: frame.cls,
		"data-id": b.alias,
		"data-ast": b.ast
	});
	w.leaf("rect", {
		x: b.box.x,
		y: b.box.y,
		width: b.box.width,
		height: b.box.height,
		rx: C4_METRICS.boundaryRadius,
		fill: colours.fill,
		stroke: colours.stroke,
		"stroke-width": C4_RENDER_METRICS.boundaryStroke,
		"stroke-dasharray": frame.dash
	});
	const fill = colours.text;
	if (fill) {
		const dataId = b.alias;
		if (b.label) drawText(scene, {
			label: b.label,
			cls: "c4-boundary-label",
			fill,
			dataId
		});
		if (b.type) drawText(scene, {
			label: b.type,
			cls: "c4-boundary-type",
			fill,
			dataId
		});
		if (b.descr) drawText(scene, {
			label: b.descr,
			cls: "c4-boundary-descr",
			fill,
			dataId
		});
	}
	w.close();
}
/** v12's element classes: `node c4-shape c4-<kind>`, and `c4-external` for an external kind. */
const elementClass = (kind) => `node c4-shape c4-${kind}${isExternal(kind) ? " c4-external" : ""}`;
/** An element: its `g.node`, its outline, then its text in a `g.label`. */
function drawElement(scene, e) {
	const { w, paint } = scene;
	const colours = paint.elements.get(e.index);
	w.open("g", {
		class: elementClass(e.kind),
		"data-id": e.alias,
		"data-ast": e.ast
	});
	const line = {
		stroke: colours.stroke,
		"stroke-width": C4_RENDER_METRICS.elementStroke
	};
	drawShape(w, {
		shape: e.shape,
		box: e.box,
		paint: {
			...line,
			fill: colours.fill
		},
		line
	});
	w.open("g", {
		class: "label",
		"data-id": e.alias
	});
	const fill = colours.text;
	if (e.name) drawText(scene, {
		label: e.name,
		cls: "c4-name",
		fill
	});
	if (e.type) drawText(scene, {
		label: e.type,
		cls: "c4-type",
		fill
	});
	if (e.descr) drawText(scene, {
		label: e.descr,
		cls: "c4-descr",
		fill
	});
	w.close();
	w.close();
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/paint.js
/** A relation line's dash by `line` value; `solid` has none. Spec #730 grammar: `line(solid|dashed|dotted)`. */
const DASH = {
	dashed: C4_RENDER_METRICS.relationDashed,
	dotted: C4_RENDER_METRICS.relationDotted
};
/** Checks style colours, collecting each value it drops once. */
var StyleColours = class {
	dropped = [];
	check(said) {
		if (!said) return void 0;
		const paint = styleColour(said.value);
		const seen = (d) => d.ast === said.ast && d.key === said.key && d.value === said.value;
		if (paint === void 0 && !this.dropped.some(seen)) this.dropped.push(said);
		return paint;
	}
};
/** The one `C4_COLOR_INVALID` of a render, naming every dropped value. */
function styleColourWarning(dropped) {
	const named = dropped.map((d) => `\`${d.key}:${d.value}\` in \`style ${d.target}\``);
	return {
		code: C4_COLOR_INVALID,
		message: `Not a colour, so the theme colour is drawn instead (${COLOUR_FORMS}): ${named.join(", ")}.`,
		astIds: [...new Set(dropped.map((d) => d.ast))]
	};
}
/** A style's colours through the colour check: `stroke` is `fill` when only a `fill` is given. */
function coloursOf(keys, checker) {
	const check = (key) => checker.check(keys[key]);
	const fill = check("fill");
	const stroke = check("stroke") ?? fill;
	const color = check("color");
	return {
		...fill ? { fill } : {},
		...stroke ? { stroke } : {},
		...color ? { color } : {}
	};
}
const PERSON = {
	color: "c4PersonColor",
	border: "c4PersonBorder"
};
const SYSTEM = {
	color: "c4SoftwareSystemColor",
	border: "c4SoftwareSystemBorder"
};
const CONTAINER = {
	color: "c4ContainerColor",
	border: "c4ContainerBorder"
};
const COMPONENT = {
	color: "c4ComponentColor",
	border: "c4ComponentBorder"
};
const INFRASTRUCTURE = {
	color: "c4InfrastructureNodeColor",
	border: "c4InfrastructureNodeBorder"
};
const EXTERNAL = {
	color: "c4ExternalColor",
	border: "c4ExternalBorder"
};
/** The rows by element kind; a group or a deployment node drawn as a shape takes a container's. */
const ROWS = {
	person: PERSON,
	softwareSystem: SYSTEM,
	container: CONTAINER,
	component: COMPONENT,
	infrastructureNode: INFRASTRUCTURE,
	group: CONTAINER,
	deploymentNode: CONTAINER
};
/** An element's text variable and outline from the theme; an external element's win over its kind's. */
function themed(colours, kind, external) {
	const rows = external ? EXTERNAL : ROWS[kind];
	return {
		color: rows.color,
		text: colours.theme(rows.color),
		stroke: colours.theme(rows.border)
	};
}
/** The styles an element or boundary takes: its kind's, then each tag's. */
function elementStyle(st, ast) {
	const element = st.elementAt.get(ast);
	return coloursOf(keysOf(st.styles, element ? [element.kind, ...element.tags] : []), st.checker);
}
/** One boundary's paint; the theme's colour is read only for a boundary, as a theme read puts its variable on the root. */
function boundaryPaint(st, b) {
	const s = elementStyle(st, b.ast);
	const frame = st.colours.theme("c4BoundaryColor");
	const header = b.label ?? b.type ?? b.descr;
	return {
		fill: s.fill ?? "none",
		stroke: s.stroke ?? frame,
		...header ? { text: s.color ?? textOn(st.colours, s.fill, "c4BoundaryColor") } : {}
	};
}
function boundaryPaints(st, layout) {
	return new Map(layout.boundaries.map((b) => [b.index, boundaryPaint(st, b)]));
}
function elementPaints(st, layout) {
	return new Map(layout.elements.map((e) => {
		const element = st.elementAt.get(e.ast);
		const base = themed(st.colours, element.kind, isExternal(legacyKind(element)));
		const s = elementStyle(st, e.ast);
		return [e.index, {
			fill: s.fill ?? st.colours.theme("background"),
			stroke: s.stroke ?? base.stroke,
			text: s.color ?? textOn(st.colours, s.fill, base.color)
		}];
	}));
}
/** The dash `keys` name, as an attribute of a paint; none for a solid line. */
function dashOf(keys) {
	const dash = DASH[keys.line?.value ?? ""];
	return dash ? { dash } : {};
}
/**
* The text and the tag under it, for a relation that has a label or a technology: a style's
* `color` as written, else `c4EdgeLabelColor`, on `c4EdgeLabelBackground` (D713, D714, D715).
*/
function labelOf(colours, r, color) {
	if (!r.label && !r.techn) return {};
	return {
		text: color ?? colours.theme("c4EdgeLabelColor"),
		labelBkg: colours.theme("c4EdgeLabelBackground")
	};
}
/** One relation's paint: the theme's, then its tags' `stroke`, `color` and `line`. */
function relationPaint(st, r) {
	const { colours } = st;
	const line = colours.theme("c4RelationColor");
	const keys = keysOf(st.styles, st.relationAt.get(r.ast)?.tags ?? []);
	const s = coloursOf(keys, st.checker);
	return {
		stroke: s.stroke ?? line,
		head: s.stroke ?? colours.theme("textColor"),
		...labelOf(colours, r, s.color),
		...dashOf(keys)
	};
}
function relationPaints(st, layout) {
	return new Map(layout.relations.map((r) => [r.index, relationPaint(st, r)]));
}
/** The paints `layout`'s items need. */
function betaPaints(model, layout, ctx) {
	const colours = new Colours(ctx);
	const st = {
		elementAt: new Map(model.elements.map((e) => [e.ast, e])),
		relationAt: new Map(model.relations.map((r) => [r.ast, r])),
		styles: stylesByTarget(model),
		colours,
		checker: new StyleColours()
	};
	const boundaries = boundaryPaints(st, layout);
	const elements = elementPaints(st, layout);
	const relations = relationPaints(st, layout);
	const title = layout.title ? colours.theme("c4TitleColor") : void 0;
	const legend = layout.legend && legendPaints(layout.legend, st);
	if (st.checker.dropped.length > 0) ctx.warn(styleColourWarning(st.checker.dropped));
	return {
		elements,
		boundaries,
		relations,
		...title ? { title } : {},
		...legend ? { legend } : {}
	};
}
/** A kind row: the colours of its kind's elements, or its kind style. */
function kindSwatch(row, st) {
	const kind = row.of;
	const base = themed(st.colours, kind, isExternal(row.kind));
	const s = coloursOf(keysOf(st.styles, [kind]), st.checker);
	return {
		fill: s.fill ?? st.colours.theme("background"),
		stroke: s.stroke ?? base.stroke
	};
}
/** A tag row's `key` as a style said it: the statement it came from names a refused value once. */
function tagSaid(st, tag, key) {
	const value = tag[key];
	if (value === void 0) return void 0;
	const ast = keysOf(st.styles, [tag.name])[key]?.ast ?? tag.ast;
	return {
		key,
		value,
		target: tag.name,
		ast
	};
}
/** A tag row: the style's own colours (`stroke` falls back to `fill`, then to the text colour). */
function tagSwatch(tag, st, text) {
	const fill = st.checker.check(tagSaid(st, tag, "fill"));
	const stroke = st.checker.check(tagSaid(st, tag, "stroke"));
	return {
		fill: fill ?? "none",
		stroke: stroke ?? fill ?? text
	};
}
/**
* The legend's paints: a kind row takes its kind's colours, or its kind style, as the elements do;
* a tag row the style's own colours through the colour check (`stroke` falls back to `fill`, and
* with neither the swatch is an outline in the text colour).
*/
function legendPaints(legend, st) {
	const text = st.colours.theme("textColor");
	return {
		text,
		rows: legend.rows.map((row) => row.kind ? kindSwatch(row, st) : tagSwatch(row.tag, st, text))
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/beta/render.js
function renderC4Beta(model, layout, ctx, w) {
	drawScene({
		name: "c4beta",
		maxWidth: c4betaSection(ctx.config).useMaxWidth,
		accTitle: model.accTitle.trim(),
		accDescr: model.accDescr.trim(),
		relationTitle: () => void 0
	}, layout, betaPaints(model, layout, ctx), ctx, w);
}
const T = {
	/**
	* `direction[ \t]+TB\b`, tried first in INITIAL: a token that starts with `direction`, through
	* the value (#730; 12.2.0's `.*direction\s+TB[^\n]*` took the rest of the line, from wherever
	* in it the token started).
	*/
	DirectionTB: 16,
	/** `direction[ \t]+BT\b`. */
	DirectionBT: 17,
	/** `direction[ \t]+RL\b`. */
	DirectionRL: 18,
	/** `direction[ \t]+LR\b`. */
	DirectionLR: 19,
	/** `title\s[^\n;]+` (the `\s` is not a line break, #683 the `#`), or `title` right before one (D452). */
	Title: 20,
	/** `accDescription\s[^\n;]+` (#683: v12's stopped at a `#`). */
	AccDescription: 21,
	/** `accTitle\s*:\s*` (the blanks may span line breaks). */
	AccTitle: 22,
	/** `[^\n]*` after `accTitle:`: the rest of the line, maybe empty. */
	AccTitleValue: 23,
	/** `accDescr\s*:\s*`. */
	AccDescr: 24,
	/** `[^\n]*` after `accDescr:`. */
	AccDescrValue: 25,
	/** `accDescr\s*\{\s*` (jison returns no token for it). */
	AccDescrBlockStart: 26,
	/** `[^\}]*` inside `accDescr {`, line breaks included; also its empty match at the end. */
	AccDescrBlockValue: 27,
	/** The `}` closing `accDescr {` (jison returns no token for it). */
	AccDescrBlockEnd: 28,
	/** `C4Context` (word-bounded, as every keyword below). */
	C4Context: 29,
	C4Container: 30,
	C4Component: 31,
	C4Dynamic: 32,
	C4Deployment: 33,
	PersonExt: 34,
	Person: 35,
	SystemQueueExt: 36,
	SystemDbExt: 37,
	SystemExt: 38,
	SystemQueue: 39,
	SystemDb: 40,
	System: 41,
	Boundary: 42,
	EnterpriseBoundary: 43,
	SystemBoundary: 44,
	ContainerQueueExt: 45,
	ContainerDbExt: 46,
	ContainerExt: 47,
	ContainerQueue: 48,
	ContainerDb: 49,
	Container: 50,
	ContainerBoundary: 51,
	ComponentQueueExt: 52,
	ComponentDbExt: 53,
	ComponentExt: 54,
	ComponentQueue: 55,
	ComponentDb: 56,
	Component: 57,
	/** `Deployment_Node` or `Node`. */
	Node: 58,
	NodeL: 59,
	NodeR: 60,
	Rel: 61,
	BiRel: 62,
	/** `Rel_Up` or `Rel_U`. */
	RelU: 63,
	/** `Rel_Down` or `Rel_D`. */
	RelD: 64,
	/** `Rel_Left` or `Rel_L`. */
	RelL: 65,
	/** `Rel_Right` or `Rel_R`. */
	RelR: 66,
	RelB: 67,
	RelIndex: 68,
	UpdateElementStyle: 69,
	UpdateRelStyle: 70,
	UpdateLayoutConfig: 71,
	/**
	* `<<EOF>>` right after a macro keyword: never reached, as in v12 (the line break v12 appended
	* is an error first).
	*/
	EofInStruct: 72,
	/**
	* An empty argument: `(`, blanks and `,` opening the arguments; `,,`; or blanks and `""`
	* (each covers the characters it matched).
	*/
	AttributeEmpty: 73,
	/**
	* An argument's text: inside quotes (`[^"]*`, line breaks included), or unquoted
	* (`[^,)\n]+`, with its leading blanks; D452: v12's `[^,]+` ran over `)` and line breaks).
	* Also the empty match of a quoted argument left open at the end of the text.
	*/
	Str: 74,
	/** `[^=]*` after `$`: a named argument's name, up to the next `=` (maybe empty). */
	StrKey: 75,
	/** `[^"]+` inside `$name="…"`. */
	StrValue: 76,
	/** `{` in INITIAL. */
	LBrace: 77,
	/** `}` in INITIAL. */
	RBrace: 78,
	/** jison's `<<EOF>>` `EOF`: zero-width, at the end of the text, in INITIAL only. */
	Eof: 79,
	/** `(` opening the arguments (jison returns no token for it). */
	ArgsOpen: 80,
	/** `)` closing a macro (jison returns no token for it). */
	ArgsClose: 81,
	/** `,` between arguments (jison returns no token for it). */
	Comma: 82,
	/** Blanks and the `"` opening a quoted argument (jison returns no token for it). */
	QuoteOpen: 83,
	/** The `"` closing a quoted argument (jison returns no token for it). */
	QuoteClose: 84,
	/** Blanks and the `$` starting a named argument (jison returns no token for it). */
	KeyStart: 85,
	/** `=`, blanks and `"` after a named argument's name (jison returns no token for it). */
	KeyEquals: 86,
	/** The `"` closing a named argument's value (jison returns no token for it). */
	ValueClose: 87
};
/**
* The INITIAL keywords by spelling, each with its kind: the five headers, then the macros in
* `c4Diagram.jison`'s order. Each is word-bounded (jison appends `\b`) and made of word
* characters only, so a keyword matches exactly when the word run at a token start is one.
*/
const KEYWORDS = /* @__PURE__ */ new Map([
	["C4Context", T.C4Context],
	["C4Container", T.C4Container],
	["C4Component", T.C4Component],
	["C4Dynamic", T.C4Dynamic],
	["C4Deployment", T.C4Deployment],
	["Person_Ext", T.PersonExt],
	["Person", T.Person],
	["SystemQueue_Ext", T.SystemQueueExt],
	["SystemDb_Ext", T.SystemDbExt],
	["System_Ext", T.SystemExt],
	["SystemQueue", T.SystemQueue],
	["SystemDb", T.SystemDb],
	["System", T.System],
	["Boundary", T.Boundary],
	["Enterprise_Boundary", T.EnterpriseBoundary],
	["System_Boundary", T.SystemBoundary],
	["ContainerQueue_Ext", T.ContainerQueueExt],
	["ContainerDb_Ext", T.ContainerDbExt],
	["Container_Ext", T.ContainerExt],
	["ContainerQueue", T.ContainerQueue],
	["ContainerDb", T.ContainerDb],
	["Container", T.Container],
	["Container_Boundary", T.ContainerBoundary],
	["ComponentQueue_Ext", T.ComponentQueueExt],
	["ComponentDb_Ext", T.ComponentDbExt],
	["Component_Ext", T.ComponentExt],
	["ComponentQueue", T.ComponentQueue],
	["ComponentDb", T.ComponentDb],
	["Component", T.Component],
	["Deployment_Node", T.Node],
	["Node", T.Node],
	["Node_L", T.NodeL],
	["Node_R", T.NodeR],
	["Rel", T.Rel],
	["BiRel", T.BiRel],
	["Rel_Up", T.RelU],
	["Rel_U", T.RelU],
	["Rel_Down", T.RelD],
	["Rel_D", T.RelD],
	["Rel_Left", T.RelL],
	["Rel_L", T.RelL],
	["Rel_Right", T.RelR],
	["Rel_R", T.RelR],
	["Rel_Back", T.RelB],
	["RelIndex", T.RelIndex],
	["UpdateElementStyle", T.UpdateElementStyle],
	["UpdateRelStyle", T.UpdateRelStyle],
	["UpdateLayoutConfig", T.UpdateLayoutConfig]
]);
/** The header kinds (`C4Context` … `C4Deployment`): every other keyword opens a macro. */
const HEADERS = /* @__PURE__ */ new Set([
	T.C4Context,
	T.C4Container,
	T.C4Component,
	T.C4Dynamic,
	T.C4Deployment
]);
/** The longest keyword's length: a word run is read no further than one past it. */
const KEYWORD_MAX = Math.max(...[...KEYWORDS.keys()].map((k) => k.length));
T.DirectionTB, T.DirectionBT, T.DirectionRL, T.DirectionLR, T.Title, T.AccDescription, T.AccTitle, T.AccTitleValue, T.AccDescr, T.AccDescrValue, T.AccDescrBlockValue, T.C4Context, T.C4Container, T.C4Component, T.C4Dynamic, T.C4Deployment, T.PersonExt, T.Person, T.SystemQueueExt, T.SystemDbExt, T.SystemExt, T.SystemQueue, T.SystemDb, T.System, T.Boundary, T.EnterpriseBoundary, T.SystemBoundary, T.ContainerQueueExt, T.ContainerDbExt, T.ContainerExt, T.ContainerQueue, T.ContainerDb, T.Container, T.ContainerBoundary, T.ComponentQueueExt, T.ComponentDbExt, T.ComponentExt, T.ComponentQueue, T.ComponentDb, T.Component, T.Node, T.NodeL, T.NodeR, T.Rel, T.BiRel, T.RelU, T.RelD, T.RelL, T.RelR, T.RelB, T.RelIndex, T.UpdateElementStyle, T.UpdateRelStyle, T.UpdateLayoutConfig, T.EofInStruct, T.AttributeEmpty, T.Str, T.StrKey, T.StrValue, T.LBrace, T.RBrace, T.Eof, Kind.Newline, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/parser/lexer.js
const DOLLAR = 36;
const S = {
	INITIAL: 0,
	MACRO: 1,
	ATTRIBUTE: 2,
	STRING: 3,
	STRING_KV: 4,
	STRING_KV_KEY: 5,
	STRING_KV_VALUE: 6,
	ACC_TITLE: 7,
	ACC_DESCR: 8,
	ACC_DESCR_MULTILINE: 9
};
/**
* Start condition names by number, for the probe's lexer mode (R-LANG-7): jison's names are
* the keys of {@link S}, lower-cased but `INITIAL`.
*/
const S_NAMES = (() => {
	const out = [];
	for (const [key, n] of Object.entries(S)) out[n] = key === "INITIAL" ? key : key.toLowerCase();
	return out;
})();
/** The four `direction` rules, in order: the two letters of the value, and the kind. */
const DIRECTIONS$1 = [
	["TB", T.DirectionTB],
	["BT", T.DirectionBT],
	["RL", T.DirectionRL],
	["LR", T.DirectionLR]
];
const DIRECTION = "direction";
/** `title\s[^\n;]+` and `accDescription\s[^\n;]+`, in order (#683: v12's had `#` in the class). */
const TITLES = [["title", T.Title], ["accDescription", T.AccDescription]];
const LOWER_T = 116;
const ACC_TITLE = "accTitle";
const ACC_DESCR = "accDescr";
/**
* The token each state's rules give on the empty text at the end, by state. ATTRIBUTE,
* STRING_KV_KEY and STRING_KV_VALUE match nothing there; STRING_KV never gets there (`[^=]*`
* takes the line break v12 appended).
*/
const END_KINDS = {
	[S.INITIAL]: T.Eof,
	[S.MACRO]: T.EofInStruct,
	[S.STRING]: T.Str,
	[S.ACC_TITLE]: T.AccTitleValue,
	[S.ACC_DESCR]: T.AccDescrValue,
	[S.ACC_DESCR_MULTILINE]: T.AccDescrBlockValue
};
/** Stands for the `#` of an entity v12 encoded: no rule stops at it, as at v12's placeholder. */
const ENTITY = "ﬂ";
/** Stands for the entity's `;`. */
const ENTITY_END = "¶";
/** How v12's lexer read its text (see `StateLexerOptions`). */
const OPTIONS = {
	charsPerToken: 5,
	crlf: "fold",
	dropSpace: true
};
/**
* Lex the C4 body `src[from…]`. `view` comes from {@link sourceView} with default options
* (v12's c4 ran every shared rewrite). The stream ends in `Kind.EOF`; trivia is in it. With a
* `probe`, the start condition at the probe's offset is recorded as its mode (R-LANG-7).
*/
function lex(src, from, view, probe) {
	return new C4Lexer(src, from, view, OPTIONS).run(probe);
}
/**
* The view's text as v12's lexer read it, of the same length: tag quotes v12 turned into `'`
* are `'`, and the `#` and `;` of each `#name;` entity are {@link ENTITY} and
* {@link ENTITY_END} (v12's placeholder holds neither, and `title` and `accDescription` stop
* at a `;`).
*/
function rewritten(view, offsets) {
	const { text, mask } = view;
	let out = text.includes("#") ? text.replace(/#(\w+);/g, (_m, name) => `${ENTITY}${name}${ENTITY_END}`) : text;
	if (mask && out.includes("\"")) out = out.replace(/"/g, (q, i) => ((mask[offsets ? offsets.source(i) : i] ?? 0) & 1) !== 0 ? "'" : q);
	return out;
}
/**
* One lex. Offsets are into {@link text}, v12's text; {@link emit} maps them to the source.
* Each start condition is a method named after it.
*/
var C4Lexer = class extends StateLexer {
	viewText(view) {
		return rewritten(view, this.offsets);
	}
	run(probe) {
		const start = this.p;
		this.trim();
		if (this.p > start) this.emit(Kind.Space, start, this.p);
		if (probe) probe.lexed(this.source(start), this.source(this.p), S_NAMES[S.INITIAL] ?? "");
		this.loop(probe, S_NAMES);
		this.end();
		this.trivia(this.src.length + 1);
		return this.w.finish(this.src);
	}
	/**
	* At the end jison tries the current state's rules once more on the empty text; the ones
	* that match it give one zero-width token, then jison ends with `$end`.
	*/
	end() {
		const kind = END_KINDS[this.state];
		if (kind !== void 0) this.emit(kind, this.len, this.len);
	}
	/** The end of the run of U+0020 (`[ ]*`) from `q`. */
	spaceRun(q) {
		let j = q;
		while (this.text.charCodeAt(j) === 32) j++;
		return j;
	}
	/**
	* #681: the end of the text a quoted value takes, `[^"]*` from `q` (`end`, the next quote or
	* the end of the text), unless a line in it starts a statement: that is where an unclosed
	* string stops, at the line break before it. v12 read on to the next quote, so a quote left
	* open swallowed the statements after it, up to the quote of one of them.
	*/
	stringEnd(q, end) {
		for (let l = this.text.indexOf("\n", q); l !== -1 && l < end; l = this.text.indexOf("\n", l + 1)) if (this.startsMacro(l + 1)) return l;
		return end;
	}
	/** Whether a macro's name and its `(` follow the blanks at `q`. */
	startsMacro(q) {
		const { text } = this;
		const s = this.blanks(q);
		let e = s;
		while (e <= s + KEYWORD_MAX && isWord(text.charCodeAt(e))) e++;
		const kind = KEYWORDS.get(text.slice(s, e));
		return kind !== void 0 && !HEADERS.has(kind) && text.charCodeAt(e) === 40;
	}
	/** The first `c` at or after `q`, or the end of the text. */
	find(c, q) {
		const e = this.text.indexOf(c, q);
		return e === -1 ? this.n : e;
	}
	/**
	* `direction[ \t]+(TB|BT|RL|LR)\b` at `p` (its first character `c`): emits the token and says so.
	* Only a token that starts with the word is one, so a label that holds it stays text (#730).
	*/
	directionToken(c, p) {
		if (c !== 100 || !this.startsWith(DIRECTION, p)) return false;
		const value = this.blanks(p + 9);
		if (value === p + 9 || isWord(this.text.charCodeAt(value + 2))) return false;
		const word = this.text.slice(value, value + 2);
		const rule = DIRECTIONS$1.find(([name]) => name === word);
		if (!rule) return false;
		this.emit(rule[1], p, value + 2);
		return true;
	}
	/** Whether `word` is at `q`. */
	startsWith(word, q) {
		return this.text.startsWith(word, q);
	}
	/** The end of `[^\n;]+` from `q` (`q` when it matches nothing). */
	titleText(q) {
		let j = q;
		for (let c = this.text.charCodeAt(j); j < this.n; c = this.text.charCodeAt(++j)) if (c === 10 || c === 59) break;
		return j;
	}
	step(c) {
		switch (this.state) {
			case S.INITIAL:
				this.initial(c);
				return;
			case S.MACRO:
				this.macro(c);
				return;
			case S.ATTRIBUTE:
				this.attribute(c);
				return;
			case S.STRING:
				this.string(c);
				return;
			case S.STRING_KV:
				this.begin(T.StrKey, this.find("=", this.p), S.STRING_KV_KEY);
				return;
			case S.STRING_KV_KEY:
				this.stringKvKey(c);
				return;
			case S.STRING_KV_VALUE:
				this.stringKvValue(c);
				return;
			case S.ACC_TITLE:
				this.pop(T.AccTitleValue, this.lineEnd(this.p));
				return;
			case S.ACC_DESCR:
				this.pop(T.AccDescrValue, this.lineEnd(this.p));
				return;
			default: this.accDescrMultiline(c);
		}
	}
	initial(c) {
		const { text, p } = this;
		if (this.directionToken(c, p)) return;
		if ((c === LOWER_T || c === 97) && this.title(p)) return;
		if (this.startsWith("acc", p) && this.accessibility(p)) return;
		if (c === 37 && text.charCodeAt(p + 1) === 37) {
			this.emit(Kind.Comment, p, this.lineEnd(p + 2));
			return;
		}
		if (isSpace(c)) {
			const b = this.spaces(p);
			let l = b - 1;
			while (l >= p && text.charCodeAt(l) !== 10) l--;
			if (l >= p) this.emit(Kind.Newline, p, l + 1);
			else this.emit(Kind.Space, p, b);
			return;
		}
		if (isWord(c)) {
			let e = p + 1;
			while (e < this.n && e <= p + KEYWORD_MAX && isWord(text.charCodeAt(e))) e++;
			const kind = KEYWORDS.get(text.slice(p, e));
			if (kind !== void 0) {
				if (HEADERS.has(kind)) this.emit(kind, p, e);
				else this.begin(kind, e, S.MACRO);
				return;
			}
		}
		if (c === 123) this.emit(T.LBrace, p, p + 1);
		else if (c === 125) this.emit(T.RBrace, p, p + 1);
		else this.emit(Kind.Error, p, p + 1);
	}
	/**
	* The `title` and `accDescription` rules at `p`; whether one matched. D452: a `title` right
	* before a line break is a title of its own, with no text (v12's `\s` took the line break and
	* the next line as the title).
	*/
	title(p) {
		for (const [word, kind] of TITLES) {
			const q = p + word.length;
			if (kind === T.Title && this.text.charCodeAt(q) === 10 && this.startsWith(word, p)) {
				this.emit(kind, p, q);
				return true;
			}
			if (this.startsWith(word, p) && isSpace(this.text.charCodeAt(q))) {
				const e = this.titleText(q + 1);
				if (e > q + 1) {
					this.emit(kind, p, e);
					return true;
				}
			}
		}
		return false;
	}
	/** The `accTitle` and `accDescr` rules at `p` (after `acc`); whether one matched. */
	accessibility(p) {
		const { text } = this;
		const title = this.startsWith(ACC_TITLE, p);
		if (!title && !this.startsWith(ACC_DESCR, p)) return false;
		const b = this.spaces(p + 8);
		const c = text.charCodeAt(b);
		if (c === 58) {
			if (title) this.begin(T.AccTitle, this.spaces(b + 1), S.ACC_TITLE);
			else this.begin(T.AccDescr, this.spaces(b + 1), S.ACC_DESCR);
			return true;
		}
		if (c === 123 && !title) {
			this.begin(T.AccDescrBlockStart, this.spaces(b + 1), S.ACC_DESCR_MULTILINE);
			return true;
		}
		return false;
	}
	/** `(` (with blanks and `,`: an empty first argument) opens the arguments; `)` closes. */
	macro(c) {
		const { p } = this;
		if (c === 40) {
			const e = this.spaceRun(p + 1);
			if (this.text.charCodeAt(e) === 44) this.begin(T.AttributeEmpty, e + 1, S.ATTRIBUTE);
			else this.begin(T.ArgsOpen, p + 1, S.ATTRIBUTE);
			return;
		}
		if (c === 41) this.close();
		else this.error(c);
	}
	/**
	* No rule matches at `p`: a one-character error, lexing on in the same state. At a line break
	* the error is zero-width and the macro's states are left, so the line break lexes as one and
	* the parser goes on at the next line (jison had stopped at the error).
	*/
	error(c) {
		const { p } = this;
		if (c !== 10) {
			this.emit(Kind.Error, p, p + 1);
			return;
		}
		this.emit(Kind.Error, p, p);
		this.stack.length = 0;
		this.state = S.INITIAL;
	}
	/** `)` in a macro state or the arguments: jison pops two states. */
	close() {
		this.pop(T.ArgsClose, this.p + 1);
		this.popState();
	}
	attribute(c) {
		const { text, p } = this;
		if (c === 41) {
			this.close();
			return;
		}
		if (c === 44) {
			if (text.charCodeAt(p + 1) === 44) this.emit(T.AttributeEmpty, p, p + 2);
			else this.emit(T.Comma, p, p + 1);
			return;
		}
		const q = this.blanks(p);
		if (text.charCodeAt(q) === 34) {
			if (text.charCodeAt(q + 1) === 34) this.emit(T.AttributeEmpty, p, q + 2);
			else this.begin(T.QuoteOpen, q + 1, S.STRING);
			return;
		}
		const e = this.spaceRun(p);
		if (text.charCodeAt(e) === DOLLAR) {
			this.begin(T.KeyStart, e + 1, S.STRING_KV);
			return;
		}
		if (c === 10) {
			this.leaveArguments();
			return;
		}
		this.emit(T.Str, p, this.unquoted(p));
	}
	/** The end of `[^,)\n]+` from `p` (at least one past `p`). */
	unquoted(p) {
		const { text } = this;
		let j = p + 1;
		for (let c = text.charCodeAt(j); j < this.n; c = text.charCodeAt(++j)) if (c === 44 || c === 41 || c === 10) break;
		return j;
	}
	/**
	* `"` closes; `[^"]*` is the text, line breaks included, up to the line break before a line
	* that starts a statement (#681); the arguments end there, open.
	*/
	string(c) {
		if (c === 34) {
			this.pop(T.QuoteClose, this.p + 1);
			return;
		}
		const end = this.stringEnd(this.p, this.find("\"", this.p));
		if (end > this.p) this.emit(T.Str, this.p, end);
		if (this.text.charCodeAt(end) === 10) this.leaveArguments();
	}
	/** A line break ended the arguments: the macro stays open, for the parser to report. */
	leaveArguments() {
		this.stack.length = 0;
		this.state = S.INITIAL;
	}
	/** `=[ ]*"` opens the value (jison pops `string_kv_key` and begins `string_kv_value`). */
	stringKvKey(c) {
		const { p } = this;
		const e = c === 61 ? this.spaceRun(p + 1) : p;
		if (c === 61 && this.text.charCodeAt(e) === 34) {
			this.emit(T.KeyEquals, p, e + 1);
			this.state = S.STRING_KV_VALUE;
			return;
		}
		this.error(c);
	}
	/** `[^"]+` is the value; `"` closes it and the named argument (two pops). */
	stringKvValue(c) {
		if (c === 34) {
			this.pop(T.ValueClose, this.p + 1);
			this.popState();
		} else {
			const end = this.stringEnd(this.p, this.find("\"", this.p));
			if (end > this.p) this.emit(T.StrValue, this.p, end);
			if (this.text.charCodeAt(end) === 10) this.leaveArguments();
		}
	}
	/** `}` closes; `[^\}]*` is the text, line breaks included. */
	accDescrMultiline(c) {
		if (c === 125) this.pop(T.AccDescrBlockEnd, this.p + 1);
		else this.emit(T.AccDescrBlockValue, this.p, this.find("}", this.p));
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/parser/limits.js
/** The integrator's limits on a C4 diagram (R-SEC-5, #721). */
/** A boundary's range runs to its `}`: its macro and arguments, where a cap is reported. */
function opening(s) {
	const { start } = s.range;
	return {
		start,
		end: s.args[s.args.length - 1]?.range.end ?? start + s.macro.length
	};
}
/**
* Reports each cap once, at the first statement over it. Read from the statements in source
* order once the parse is done (the caller keeps the diagnostics in source order), and only
* those that made an element, a boundary or a relation: a statement that names an alias or a
* pair again updates the one there is. Depth 0 is the top level; a statement between a
* boundary's braces sits one deeper than the boundary. Walked with a stack of its own, so the
* nesting it measures cannot overflow the call stack.
*/
function checkLimits(statements, model, limits, diagnostics) {
	const made = new Set([...model.elements, ...model.boundaries].map((n) => n.ast));
	const relations = new Set(model.relations.map((r) => r.ast));
	const rows = [];
	let nodes = 0;
	let edges = 0;
	const open = [{
		list: statements,
		next: 0
	}];
	for (let top = open[0]; top; top = open[open.length - 1]) {
		const s = top.list[top.next++];
		if (!s) {
			open.pop();
			continue;
		}
		const range = s.type === "Boundary" ? opening(s) : s.range;
		if (made.has(s.id)) {
			rows.push({
				depth: open.length - 1,
				range
			});
			checkLimit(diagnostics, "maxNodes", ++nodes, limits.maxNodes, "elements and boundaries", range);
		} else if (relations.has(s.id)) checkLimit(diagnostics, "maxEdges", ++edges, limits.maxEdges, "relations", s.range);
		if (s.type === "Boundary") open.push({
			list: s.children,
			next: 0
		});
	}
	checkDepth(diagnostics, rows, limits.maxDepth);
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/parser/slots.js
/**
* Each macro's argument slots, in order, and where a `$name="…"` argument goes. `SLOT_TABLES`
* maps every macro keyword to its table: the parser takes an element macro's table from it
* (`MACROS`), and the language facet completes and hovers from it (`facet/`). The builder reads
* each statement's arguments by the same tables (`build.ts` `rest()`): an element's as the
* parser hands it, the others by name (`BOUNDARY`, `NODE`, `REL`, `ELEMENT_STYLE`, `REL_STYLE`);
* a typed boundary is read as `BOUNDARY` once its type is spliced in. `nameRoute` routes every
* `$name` for the builder and for hover. The slots are v12's (`c4Db.ts`); D452 and D457 changed
* what some do, not where they are.
*/
/** The fields a named argument sets on an element or a boundary; any other name is `extra`. */
const ELEMENT_FIELDS = /* @__PURE__ */ new Set([
	"label",
	"descr",
	"techn",
	"type",
	"sprite",
	"tags",
	"link",
	"bgColor",
	"fontColor",
	"borderColor",
	"shadowing",
	"shape",
	"legendText",
	"legendSprite"
]);
/** The text fields a named argument sets on a relation (`offsetX`/`offsetY` are numbers). */
const RELATION_FIELDS = /* @__PURE__ */ new Set([
	"label",
	"descr",
	"techn",
	"sprite",
	"tags",
	"link",
	"textColor",
	"lineColor"
]);
const OFFSETS = /* @__PURE__ */ new Set(["offsetX", "offsetY"]);
/** The names that set an item's structure rather than a field, by item type (as v12). */
const STRUCTURAL = {
	element: /* @__PURE__ */ new Set([
		"alias",
		"parentBoundary",
		"typeC4Shape",
		"wrap"
	]),
	boundary: /* @__PURE__ */ new Set([
		"alias",
		"parentBoundary",
		"nodeType",
		"wrap"
	]),
	relation: /* @__PURE__ */ new Set([
		"type",
		"from",
		"to",
		"wrap"
	])
};
function nameRoute(item, name, setAfter) {
	if (item === "relation" && OFFSETS.has(name)) return "offset";
	if (STRUCTURAL[item].has(name)) return setAfter.has(name) ? "again" : "structure";
	return (item === "relation" ? RELATION_FIELDS : ELEMENT_FIELDS).has(name) ? "field" : "extra";
}
const slot = (name, role = "text") => ({
	name,
	role
});
const blank = (name) => ({
	name,
	role: "text",
	blank: true
});
const ALIAS = slot("alias", "alias");
const LABEL = slot("label");
const FROM = slot("from", "reference");
const TO = slot("to", "reference");
const TAIL = [
	slot("sprite"),
	slot("tags"),
	slot("link")
];
/** No names set after the arguments: `Update…Style` set theirs last (`old[key] = value`). */
const NO_NAMES = /* @__PURE__ */ new Set();
/** `addPersonOrSystem`/`addContainer`/`addComponent` set these after the arguments. */
const ELEMENT_LAST = /* @__PURE__ */ new Set([
	"typeC4Shape",
	"parentBoundary",
	"wrap"
]);
const BOUNDARY_LAST = /* @__PURE__ */ new Set(["parentBoundary", "wrap"]);
const NODE_LAST = /* @__PURE__ */ new Set([
	"parentBoundary",
	"wrap",
	"nodeType"
]);
const RELATION_LAST = /* @__PURE__ */ new Set(["wrap"]);
const table$1 = (names, slots, required, setAfter = NO_NAMES) => ({
	slots,
	required,
	setAfter,
	names
});
/** `Person(alias, label, descr?, sprite?, tags?, link?)` and the systems. */
const ELEMENT = table$1("element", [
	ALIAS,
	LABEL,
	blank("descr"),
	...TAIL
], 2, ELEMENT_LAST);
/** Containers and components: `techn?` before `descr?`. */
const TECHN_ELEMENT = table$1("element", [
	ALIAS,
	LABEL,
	blank("techn"),
	blank("descr"),
	...TAIL
], 2, ELEMENT_LAST);
/** `Boundary(alias, label, type?, tags?, link?)`. */
const BOUNDARY = table$1("boundary", [
	ALIAS,
	LABEL,
	slot("type"),
	slot("tags"),
	slot("link")
], 2, BOUNDARY_LAST);
/**
* `Enterprise_Boundary`, `System_Boundary` and `Container_Boundary` as written: their type is
* spliced in as the third argument (v12's `splice(2, 0, …)`), so they are read as
* {@link BOUNDARY}.
*/
const TYPED_BOUNDARY = table$1("boundary", BOUNDARY.slots.filter((s) => s.name !== "type"), 2, BOUNDARY_LAST);
/** Deployment nodes: `type?, descr?, sprite?` (dropped, as v12), `tags?, link?`. */
const NODE = table$1("boundary", [
	ALIAS,
	LABEL,
	slot("type"),
	blank("descr"),
	{
		...slot("sprite"),
		dropped: true
	},
	...TAIL.slice(1)
], 2, NODE_LAST);
/** `Rel(from, to, label, techn?, descr?, sprite?, tags?, link?)`. */
const REL = table$1("relation", [
	FROM,
	TO,
	LABEL,
	blank("techn"),
	blank("descr"),
	...TAIL
], 3, RELATION_LAST);
/** `RelIndex(index, …)`: the index first, dropped (v12's `splice(0, 1)`), then {@link REL}. */
const REL_INDEX = table$1("relation", [slot("index"), ...REL.slots], 4, RELATION_LAST);
/** `UpdateElementStyle(elementName, bgColor?, …)`: on the element, else the boundary. */
const ELEMENT_STYLE = table$1("styled", [
	slot("elementName", "reference"),
	slot("bgColor"),
	slot("fontColor"),
	slot("borderColor"),
	slot("shadowing"),
	slot("shape"),
	slot("sprite"),
	slot("techn"),
	slot("legendText"),
	slot("legendSprite")
], 1);
/** `UpdateRelStyle(from, to, textColor?, lineColor?, offsetX?, offsetY?)`. */
const REL_STYLE = table$1("relation", [
	FROM,
	TO,
	slot("textColor"),
	slot("lineColor"),
	slot("offsetX"),
	slot("offsetY")
], 2);
/** `UpdateLayoutConfig(c4ShapeInRow?, c4BoundaryInRow?)`: by position, a name changes nothing. */
const LAYOUT = table$1("none", [slot("c4ShapeInRow"), slot("c4BoundaryInRow")], 0);
/** Each macro keyword kind's table, as written. */
const SLOT_TABLES = /* @__PURE__ */ new Map([
	[T.Person, ELEMENT],
	[T.PersonExt, ELEMENT],
	[T.System, ELEMENT],
	[T.SystemDb, ELEMENT],
	[T.SystemQueue, ELEMENT],
	[T.SystemExt, ELEMENT],
	[T.SystemDbExt, ELEMENT],
	[T.SystemQueueExt, ELEMENT],
	[T.Container, TECHN_ELEMENT],
	[T.ContainerDb, TECHN_ELEMENT],
	[T.ContainerQueue, TECHN_ELEMENT],
	[T.ContainerExt, TECHN_ELEMENT],
	[T.ContainerDbExt, TECHN_ELEMENT],
	[T.ContainerQueueExt, TECHN_ELEMENT],
	[T.Component, TECHN_ELEMENT],
	[T.ComponentDb, TECHN_ELEMENT],
	[T.ComponentQueue, TECHN_ELEMENT],
	[T.ComponentExt, TECHN_ELEMENT],
	[T.ComponentDbExt, TECHN_ELEMENT],
	[T.ComponentQueueExt, TECHN_ELEMENT],
	[T.Boundary, BOUNDARY],
	[T.EnterpriseBoundary, TYPED_BOUNDARY],
	[T.SystemBoundary, TYPED_BOUNDARY],
	[T.ContainerBoundary, TYPED_BOUNDARY],
	[T.Node, NODE],
	[T.NodeL, NODE],
	[T.NodeR, NODE],
	[T.Rel, REL],
	[T.BiRel, REL],
	[T.RelU, REL],
	[T.RelD, REL],
	[T.RelL, REL],
	[T.RelR, REL],
	[T.RelB, REL],
	[T.RelIndex, REL_INDEX],
	[T.UpdateElementStyle, ELEMENT_STYLE],
	[T.UpdateRelStyle, REL_STYLE],
	[T.UpdateLayoutConfig, LAYOUT]
]);
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/parser/build.js
/**
* The C4 model as v12's DB (`c4Db.ts`) builds it, statement by statement: what each macro's
* arguments set, by slot or by name, the merges, and the D452/D457 changes (see `model.ts`).
* Aliases and relation pairs are indexed by `Map`, so each statement costs the same however many
* came before it (R-PARSE-7). The parser hands each macro's arguments here and places the AST
* nodes; this module holds no grammar.
*/
const ELEMENT_KINDS = new Set(C4_ELEMENT_KINDS);
const NODE_KINDS = new Set(C4_NODE_KINDS);
/** v12's `parseInt` (no radix, as `c4Db.ts` called it: `0x10` reads 16). */
const toInt = (text) => parseInt(text);
/** `%`, `>`, `@` and `#` percent-encoded. */
const esc = /* @__PURE__ */ idEscaper();
/** One parse's model, built statement by statement. */
var C4Builder = class {
	src;
	st;
	/** D458's AST ids. */
	ids = new MentionIds();
	styles = 0;
	elements = [];
	boundaries = [];
	relations = [];
	shapeInRow;
	boundaryInRow;
	topDirection;
	/** Each relation's statement, for the unknown-end check. */
	relationAt = [];
	elementIndex = /* @__PURE__ */ new Map();
	boundaryIndex = /* @__PURE__ */ new Map();
	/** The relations between each pair of ends, by statement order (a pair can have several). */
	relationIndex = /* @__PURE__ */ new Map();
	/** Relation ends and style targets, resolved to a namespace at the end. */
	refs = [];
	/** Each item's `extra` names, by name: where in `extra` each is. */
	extraIndex = /* @__PURE__ */ new Map();
	/** How many items each boundary holds (elements and boundaries with it as parent). */
	held = [];
	constructor(src, st) {
		this.src = src;
		this.st = st;
	}
	/** Set named value `s.name`: structure, a known field, else `extra`. */
	set(s) {
		const { item, name, value } = s;
		if (name === "__proto__") this.st.diagnostics.warning(C4_NAME_RESERVED, "`$__proto__` sets no field; it is kept as an unknown name (mermaid@12 failed on it).", s.at);
		const route = nameRoute(item.type, name, s.last);
		if (route === "again") return;
		if (route === "structure") return this.structure(s);
		if (route === "field") {
			item.bag[name] = value;
			this.mark(item.bag, name, s.arg);
			return;
		}
		const extra = item.bag.extra;
		let names = this.extraIndex.get(item.bag);
		if (!names) this.extraIndex.set(item.bag, names = /* @__PURE__ */ new Map());
		const i = names.get(name);
		if (i === void 0) {
			names.set(name, extra.length);
			extra.push({
				name,
				value
			});
		} else extra[i] = {
			name,
			value
		};
	}
	/**
	* A name for the structure, as v12 took it (`bag[key] = value`). Where v12's value would break
	* the model, the structure is kept with a warning.
	*/
	structure(s) {
		const { item, name, value } = s;
		if (name === "wrap") this.kept(s, "changes nothing", "wrapping follows the `c4.wrap` config");
		else if (item.type === "relation") {
			if (name === "type") item.bag.kind = value;
			else {
				this.namedRef(s, "end");
				this.relationEnds(item.index, name === "from" ? value : item.bag.from, name === "to" ? value : item.bag.to);
			}
		} else if (name === "alias") {
			const owner = (item.type === "element" ? this.elementIndex : this.boundaryIndex).get(value);
			this.namedRef(s, item.type, owner === void 0 ? "def" : "ref");
			this.rename(item, value, s);
		} else if (name === "parentBoundary") {
			if (value !== "global") this.namedRef(s, "boundary");
			const parent = this.boundaryIndex.get(value) ?? (value === "global" ? -1 : void 0);
			if (parent === void 0) this.kept(s, "changes nothing", `no boundary has the alias \`${value}\``);
			else this.setParent(item.bag, parent);
		} else if (item.type === "element") {
			if (ELEMENT_KINDS.has(value)) item.bag.kind = value;
			else this.kept(s, "changes nothing", `\`${value}\` is not an element kind`);
		} else if (NODE_KINDS.has(value)) item.bag.nodeKind = value;
		else this.kept(s, "changes nothing", `\`${value}\` is not a deployment node kind (\`node\`, \`nodeL\`, \`nodeR\`)`);
	}
	/** The structure is kept where v12 broke it: one warning, saying what happens instead. */
	kept(s, what, why) {
		this.st.diagnostics.warning(C4_STRUCTURE_KEPT, `\`$${s.name}="${s.value}"\` ${what}: ${why}.`, s.at);
	}
	/** `$alias`: the item takes the new alias, and statements after it find it by that one. */
	rename(item, alias, s) {
		const index = item.type === "element" ? this.elementIndex : this.boundaryIndex;
		if (index.get(item.bag.alias) === item.index) index.delete(item.bag.alias);
		const other = index.get(alias);
		if (other === void 0 || other > item.index) index.set(alias, item.index);
		item.bag.alias = alias;
		if (item.type === "boundary" && (s.last !== NO_NAMES || (this.held[item.index] ?? 0) > 0)) this.kept(s, "renames the boundary, and its statements stay in it", "mermaid@12 left them outside the diagram");
	}
	setParent(bag, parent) {
		if (bag.parent >= 0) this.held[bag.parent] = (this.held[bag.parent] ?? 1) - 1;
		if (parent >= 0) this.held[parent] = (this.held[parent] ?? 0) + 1;
		bag.parent = parent;
	}
	/** The relations between `from` and `to` written so far, in statement order. */
	between(from, to) {
		let ends = this.relationIndex.get(from);
		if (!ends) this.relationIndex.set(from, ends = /* @__PURE__ */ new Map());
		let list = ends.get(to);
		if (!list) ends.set(to, list = []);
		return list;
	}
	/** A relation's ends, re-indexed: it is found by the new pair from now on. */
	relationEnds(i, from, to) {
		const r = this.relations[i];
		const old = this.between(r.from, r.to);
		const was = old.indexOf(i);
		if (was !== -1) old.splice(was, 1);
		r.from = from;
		r.to = to;
		const next = this.between(from, to);
		const at = next.findIndex((other) => other > i);
		next.splice(at === -1 ? next.length : at, 0, i);
	}
	/** A named argument: on a relation an offset is a number; any other name sets its field. */
	named(item, arg, last) {
		const name = arg.name ?? "";
		if (nameRoute(item.type, name, last) === "offset" && item.type === "relation") this.offset(item.bag, name, arg.value, arg.range);
		else this.set({
			item,
			name,
			value: arg.value,
			at: arg.range,
			arg,
			last
		});
	}
	/** D457: an offset as v12's renderer read it, 0 when it is not a number. */
	offset(r, field, text, at) {
		const n = toInt(text);
		if (Number.isNaN(n)) this.st.diagnostics.warning(C4_OFFSET_INVALID, `\`${field}\` takes a whole number of pixels; \`${text}\` counts as 0.`, at);
		r[field === "offsetX" ? "offsetX" : "offsetY"] = Number.isNaN(n) ? 0 : n;
	}
	/** D452: a named argument where an alias, a relation end or a label belongs. */
	moved(arg, slot) {
		const name = arg.name ?? "";
		this.st.diagnostics.warning(C4_NAMED_ARGUMENT_MOVED, `\`$${name}\` is written where the ${slot} belongs: it sets \`${name}\`, and the ${slot} is empty.`, arg.range);
	}
	/** The label slot: positional text, empty when left out, a named argument moved (D452). */
	label(item, arg, last) {
		item.bag.label = "";
		this.mark(item.bag, "label", void 0);
		if (arg === void 0) return;
		if (arg.name === void 0) {
			item.bag.label = arg.value;
			this.mark(item.bag, "label", arg);
			return;
		}
		this.moved(arg, "label");
		this.named(item, arg, last);
	}
	/** A text slot with v12's empty default (`descr`, `techn`): kept when left out. */
	text(item, field, arg, last) {
		if (arg === void 0) item.bag[field] ??= "";
		else this.slot(item, field, arg, last);
	}
	/** Any other slot: positional text sets its field, a named argument the field it names. */
	slot(item, field, arg, last) {
		if (arg === void 0) return;
		if (arg.name === void 0) {
			item.bag[field] = arg.value;
			this.mark(item.bag, field, arg);
		} else this.named(item, arg, last);
	}
	/**
	* Field `field` of `bag` was just set from `arg` (none: from no argument): listed in the bag's
	* `markdown` when `arg` is a quoted markdown string, else no longer (spec #1368).
	*/
	mark(bag, field, arg) {
		const was = bag.markdown;
		if (was === void 0 && !arg?.markdown) return;
		const next = (was ?? []).filter((f) => f !== field);
		if (arg?.markdown) next.push(field);
		if (next.length > 0) bag.markdown = next;
		else delete bag.markdown;
	}
	/** An alias as written, or undefined for a named argument there (moved, D452). */
	alias(arg, slot) {
		if (arg === void 0) return "";
		if (arg.name === void 0) return arg.value;
		this.moved(arg, slot);
	}
	definition(name, arg, kind, first) {
		if (arg === void 0 || arg.name !== void 0 || name === "") return;
		this.st.symbol(name, kind, arg.range, first ? "def" : "ref");
	}
	ref(name, arg) {
		if (arg === void 0 || arg.name !== void 0 || name === "") return;
		this.refs.push({
			name,
			range: arg.range
		});
	}
	/**
	* The range of a named argument's value, when the source writes it as `value` between the
	* quotes of `$name="…"` (blanks around it aside); else the whole argument, which the service
	* drops.
	*/
	valueRange(arg) {
		const { start, end } = arg.range;
		const text = this.src.slice(start, end);
		const open = text.indexOf("\"");
		if (open < 0 || !text.endsWith("\"")) return arg.range;
		let from = start + open + 1;
		let to = end - 1;
		while (from < to && /\s/.test(this.src.charAt(from))) from++;
		while (to > from && /\s/.test(this.src.charAt(to - 1))) to--;
		return this.src.slice(from, to) === arg.value ? {
			start: from,
			end: to
		} : arg.range;
	}
	/** An alias a named argument gives: an occurrence at its value. */
	namedRef(s, kind, role = "ref") {
		if (s.value === "" || s.arg === void 0) return;
		const range = this.valueRange(s.arg);
		if (kind === "end") this.refs.push({
			name: s.value,
			range
		});
		else this.st.symbol(s.value, kind, range, role);
	}
	/** Whether the statement's `$alias` renames its item (to another alias). */
	renames(args, alias) {
		return args.some((a) => a.name === "alias" && a.value !== alias);
	}
	/**
	* Slots `from` to `to` of `table` (to its end when omitted), each read into its field:
	* `blank` ones keep v12's empty default, `dropped` ones are read and ignored.
	*/
	rest(item, args, { table, from, to }) {
		const { slots, setAfter } = table;
		for (let k = from; k < (to ?? slots.length); k++) {
			const s = slots[k];
			if (!s || s.dropped) continue;
			if (s.blank) this.text(item, s.name, args[k], setAfter);
			else this.slot(item, s.name, args[k], setAfter);
		}
	}
	/** `Person(alias, label, descr?, sprite?, tags?, link?)`; containers take `techn` first. */
	element(parts) {
		const { kind, args } = parts;
		const written = this.alias(args[0], "alias");
		const alias = written ?? "";
		let i = written === void 0 ? void 0 : this.elementIndex.get(alias);
		const first = i === void 0;
		if (i === void 0) {
			i = this.elements.length;
			this.elements.push({
				ast: "",
				alias,
				kind,
				label: "",
				parent: -1,
				extra: []
			});
			if (written !== void 0) this.elementIndex.set(alias, i);
		}
		const item = {
			type: "element",
			bag: this.elements[i],
			index: i
		};
		const ast = this.ids.next(`element:${esc(alias)}`);
		if (first) item.bag.ast = ast;
		const { table } = parts;
		if (written === void 0 && args[0]) this.named(item, args[0], table.setAfter);
		if (!(first && this.renames(args, alias))) this.definition(alias, args[0], "element", first);
		this.label(item, args[1], table.setAfter);
		this.rest(item, args, {
			table,
			from: 2
		});
		item.bag.kind = kind;
		this.setParent(item.bag, parts.parent);
		return {
			ast,
			alias
		};
	}
	/**
	* A boundary or deployment node: `Boundary(alias, label, type?, tags?, link?)`;
	* `Enterprise_Boundary`, `System_Boundary` and `Container_Boundary` splice their type in as the
	* third argument (an author's third shifts to `tags`); nodes take `type?, descr?, sprite?`
	* (the sprite dropped, as v12 did), `tags?, link?`. Returns the boundary's index too: the
	* parent of the statements in its braces.
	*/
	boundary(parts) {
		const { macro } = parts;
		const args = [...parts.args];
		if (macro.splice !== void 0) args.splice(2, 0, {
			value: macro.splice,
			range: {
				start: parts.end,
				end: parts.end
			}
		});
		const table = macro.nodeKind === void 0 ? BOUNDARY : NODE;
		const last = table.setAfter;
		const name = this.alias(args[0], "alias");
		const alias = name ?? "";
		let i = name === void 0 ? void 0 : this.boundaryIndex.get(alias);
		const first = i === void 0;
		if (i === void 0) {
			i = this.boundaries.length;
			this.boundaries.push({
				ast: "",
				alias,
				label: "",
				parent: -1,
				extra: []
			});
			if (name !== void 0) this.boundaryIndex.set(alias, i);
		}
		const item = {
			type: "boundary",
			bag: this.boundaries[i],
			index: i
		};
		const ast = this.ids.next(`boundary:${esc(alias)}`);
		if (first) item.bag.ast = ast;
		if (name === void 0 && args[0]) this.named(item, args[0], last);
		if (!(first && this.renames(args, alias))) this.definition(alias, args[0], "boundary", first);
		this.label(item, args[1], last);
		if (args[2] === void 0) {
			item.bag.type = macro.type;
			this.mark(item.bag, "type", void 0);
		}
		this.rest(item, args, {
			table,
			from: 2
		});
		if (macro.nodeKind !== void 0) item.bag.nodeKind = macro.nodeKind;
		this.setParent(item.bag, parts.parent);
		return {
			ast,
			alias: item.bag.alias,
			index: i
		};
	}
	/**
	* `Rel(from, to, label, techn?, descr?, sprite?, tags?, link?)`. Undefined when v12 dropped
	* it: without its three first arguments.
	*/
	relation(parts) {
		const { args } = parts;
		if (args[0] === void 0 || args[1] === void 0 || args[2] === void 0) return void 0;
		const fromWritten = this.alias(args[0], "start of the relation");
		const toWritten = this.alias(args[1], "end of the relation");
		const from = fromWritten ?? "";
		const to = toWritten ?? "";
		const known = fromWritten !== void 0 && toWritten !== void 0;
		const i = this.relations.length;
		const ast = this.ids.next(`rel:${esc(from)}->${esc(to)}`);
		this.relations.push({
			ast,
			kind: parts.kind,
			from,
			to,
			label: "",
			extra: []
		});
		this.relationAt.push(parts.at);
		if (known) this.between(from, to).push(i);
		const item = {
			type: "relation",
			bag: this.relations[i],
			index: i
		};
		if (fromWritten === void 0) this.named(item, args[0], REL.setAfter);
		if (toWritten === void 0) this.named(item, args[1], REL.setAfter);
		this.ref(from, args[0]);
		this.ref(to, args[1]);
		this.label(item, args[2], REL.setAfter);
		this.rest(item, args, {
			table: REL,
			from: 3
		});
		return {
			ast,
			alias: from,
			from,
			to
		};
	}
	/** The next `style:<n>` AST id. */
	styleId() {
		return `style:${++this.styles}`;
	}
	/**
	* `UpdateElementStyle`: `name`, then `bgColor?`, `fontColor?`, `borderColor?`, `shadowing?`,
	* `shape?`, `sprite?`, `techn?`, `legendText?`, `legendSprite?`; on the element with that
	* alias, else the boundary; nothing when there is none yet (as v12).
	*/
	elementStyle(args) {
		const target = args[0];
		if (!target || target.name !== void 0) return;
		this.ref(target.value, target);
		const i = this.elementIndex.get(target.value);
		const j = i === void 0 ? this.boundaryIndex.get(target.value) : void 0;
		let item;
		if (i !== void 0) item = {
			type: "element",
			bag: this.elements[i],
			index: i
		};
		else if (j !== void 0) item = {
			type: "boundary",
			bag: this.boundaries[j],
			index: j
		};
		if (!item) return;
		this.rest(item, args, {
			table: ELEMENT_STYLE,
			from: 1
		});
	}
	/**
	* `UpdateRelStyle(from, to, textColor?, lineColor?, offsetX?, offsetY?)`: on every relation
	* between them, nothing when there is none yet (as v12). A positional offset slot reads a
	* number; a named argument sets the field it names in any slot (D808).
	*/
	relStyle(args) {
		const [from, to] = args;
		if (!from || !to || from.name !== void 0 || to.name !== void 0) return;
		this.ref(from.value, from);
		this.ref(to.value, to);
		for (const i of [...this.relationIndex.get(from.value)?.get(to.value) ?? []]) {
			const item = {
				type: "relation",
				bag: this.relations[i],
				index: i
			};
			this.rest(item, args, {
				table: REL_STYLE,
				from: 2,
				to: 4
			});
			this.relStyleOffsets(item, args);
		}
	}
	/** The offset slots of `UpdateRelStyle` on `item`. */
	relStyleOffsets(item, args) {
		for (let k = 4; k < REL_STYLE.slots.length; k++) {
			const arg = args[k];
			if (arg === void 0) continue;
			if (arg.name !== void 0 && !OFFSETS.has(arg.name)) this.named(item, arg, REL_STYLE.setAfter);
			else this.offset(item.bag, arg.name ?? REL_STYLE.slots[k]?.name ?? "", arg.value, arg.range);
		}
	}
	/**
	* `UpdateLayoutConfig(c4ShapeInRow?, c4BoundaryInRow?)`: by position, a name changes nothing
	* (as v12); a value is kept when its integer prefix is at least 1.
	*/
	layout(args) {
		const value = (a) => a === void 0 || a.name === "__proto__" ? NaN : toInt(a.value);
		const shapes = value(args[0]);
		const bounds = value(args[1]);
		if (shapes >= 1) this.shapeInRow = shapes;
		if (bounds >= 1) this.boundaryInRow = bounds;
	}
	/**
	* D457: a relation whose end names no element or boundary, v12's render error, here a
	* diagnostic. `excused` aliases (a statement that failed may have defined them) are not
	* reported: one error, one diagnostic. Then the references, each in its namespace.
	*/
	finish(excused) {
		const known = (alias) => this.elementIndex.has(alias) || this.boundaryIndex.has(alias) || excused(alias);
		this.relations.forEach((r, i) => {
			if (known(r.from) && known(r.to)) return;
			this.st.diagnostics.error(C4_UNKNOWN_END, `C4 rel "${r.from}" -> "${r.to}" references an unknown shape or boundary`, this.relationAt[i] ?? {
				start: 0,
				end: 0
			});
		});
		for (const { name, range } of this.refs) {
			const shape = this.elementIndex.has(name) || !this.boundaryIndex.has(name);
			this.st.symbol(name, shape ? "element" : "boundary", range, "ref");
		}
	}
	/** A `direction` statement: boundary `index`'s (-1: the top level's, none when it failed). */
	direction(index, direction) {
		if (index === -1) this.topDirection = direction;
		else if (this.boundaries[index]) this.boundaries[index].direction = direction;
	}
	/** The model's items, row counts and top-level direction. */
	model() {
		return {
			elements: this.elements,
			boundaries: this.boundaries,
			relations: this.relations,
			...this.shapeInRow !== void 0 && { shapeInRow: this.shapeInRow },
			...this.boundaryInRow !== void 0 && { boundaryInRow: this.boundaryInRow },
			...this.topDirection !== void 0 && { direction: this.topDirection }
		};
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/parser/parser.js
/**
* C4 parser: a linear descent over the {@link lex} tokens (gated against v12's jison lexer,
* #538), producing a {@link C4Model}, the typed AST, symbols, statement spans and diagnostics
* (DESIGN §4.3). One method per rule of `grammar/c4.ebnf`, the normative form:
*
* ```
* diagram   = { NEWLINE } header NEWLINE statement { separator statement } [ NEWLINE ] EOF
* separator = NEWLINE | (nothing, between an other statement and a diagram statement)
* statement = other | element | relation | style | boundary
* boundary  = macro arguments ( "{" NEWLINE | NEWLINE "{" [ NEWLINE ] )
*             diagramStatement { separator statement } [ NEWLINE ] "}"
* arguments = "(" argument { argument } ")"     (commas carry nothing, as in v12)
* argument  = text | '"' text '"' | "$" name '="' value '"' | empty
* ```
*
* Boundaries nest without recursion (an explicit stack), so depth costs no stack. Unlike jison
* the parser does not stop at the first error: it reports it, skips to the next line and carries
* on (R-PARSE-4); a boundary whose statement failed still opens at its `{`, so its `}` closes it.
* What each statement adds to the model is `build.ts`'s (v12's DB with D452's and D457's
* changes).
*
* Symbols (D458): each alias of an element or a boundary is an `element` or `boundary` symbol
* (separate namespaces); the first statement with it defines it, a later one refers to it, and
* so do relation ends and `Update…Style` targets (a shape first, as v12 looks them up).
*
* With a probe (R-LANG-7, D95) the parser records what it would accept at the probed token: a
* header on the first line, a statement start after each line break (a macro, a title or
* accessibility line, a boundary's `}`), an argument or `)` in the arguments; the lexer records
* its jison start condition as the mode. Recovery stops the recording.
*/
/** The mark of a quoted value that is a markdown string (spec #1368), else nothing. */
const markdownString = (value) => isMarkdownString(value) ? { markdown: true } : {};
/** Parse a C4 diagram. Never throws: problems are error diagnostics. */
function parseC4(src, options = {}) {
	return new C4Parser(src, options).parse();
}
/**
* Trivia, and text jison matched without returning a token that the parser needs no more than
* jison did: the commas between arguments, `accDescr {` and its `}` (an empty block is no
* statement, as in v12).
*/
const SKIPPED = kindSet(Kind.Comment, Kind.Directive, Kind.Space, T.Comma, T.AccDescrBlockStart, T.AccDescrBlockEnd);
/** An element macro: its kind, and its keyword's slots from `SLOT_TABLES` (the one map of them). */
const element = (keyword, kind) => {
	const table = SLOT_TABLES.get(keyword);
	if (!table) throw new Error(`no slot table for the element keyword ${keyword}`);
	return [keyword, {
		role: "element",
		kind,
		table
	}];
};
const rel = (kind) => ({
	role: "relation",
	kind
});
const deployment = (nodeKind) => ({
	role: "boundary",
	boundary: {
		type: "node",
		nodeKind
	}
});
/** Each macro keyword's statement, as `c4Diagram.jison`'s `diagramStatement` maps it. */
const MACROS = new Map([
	element(T.Person, "person"),
	element(T.PersonExt, "external_person"),
	element(T.System, "system"),
	element(T.SystemDb, "system_db"),
	element(T.SystemQueue, "system_queue"),
	element(T.SystemExt, "external_system"),
	element(T.SystemDbExt, "external_system_db"),
	element(T.SystemQueueExt, "external_system_queue"),
	element(T.Container, "container"),
	element(T.ContainerDb, "container_db"),
	element(T.ContainerQueue, "container_queue"),
	element(T.ContainerExt, "external_container"),
	element(T.ContainerDbExt, "external_container_db"),
	element(T.ContainerQueueExt, "external_container_queue"),
	element(T.Component, "component"),
	element(T.ComponentDb, "component_db"),
	element(T.ComponentQueue, "component_queue"),
	element(T.ComponentExt, "external_component"),
	element(T.ComponentDbExt, "external_component_db"),
	element(T.ComponentQueueExt, "external_component_queue"),
	[T.Boundary, {
		role: "boundary",
		boundary: { type: "system" }
	}],
	[T.EnterpriseBoundary, {
		role: "boundary",
		boundary: {
			type: "system",
			splice: "ENTERPRISE"
		}
	}],
	[T.SystemBoundary, {
		role: "boundary",
		boundary: {
			type: "system",
			splice: "SYSTEM"
		}
	}],
	[T.ContainerBoundary, {
		role: "boundary",
		boundary: {
			type: "container",
			splice: "CONTAINER"
		}
	}],
	[T.Node, deployment("node")],
	[T.NodeL, deployment("nodeL")],
	[T.NodeR, deployment("nodeR")],
	[T.Rel, rel("rel")],
	[T.BiRel, rel("birel")],
	[T.RelU, rel("rel_u")],
	[T.RelD, rel("rel_d")],
	[T.RelL, rel("rel_l")],
	[T.RelR, rel("rel_r")],
	[T.RelB, rel("rel_b")],
	[T.RelIndex, {
		role: "relation",
		kind: "rel",
		index: true
	}],
	[T.UpdateElementStyle, { role: "elementStyle" }],
	[T.UpdateRelStyle, { role: "relStyle" }],
	[T.UpdateLayoutConfig, { role: "layout" }]
]);
/** The other statements: title and accessibility. */
const OTHER = kindSet(T.Title, T.AccDescription, T.AccTitle, T.AccDescr, T.AccDescrBlockValue);
const DIRECTIONS_LIST = [
	T.DirectionTB,
	T.DirectionBT,
	T.DirectionRL,
	T.DirectionLR
];
const DIRECTIONS = kindSet(...DIRECTIONS_LIST);
/** The fill order each `direction` token names. */
const DIRECTION_OF = /* @__PURE__ */ new Map([
	[T.DirectionTB, "TB"],
	[T.DirectionBT, "BT"],
	[T.DirectionRL, "RL"],
	[T.DirectionLR, "LR"]
]);
/** Where the text ends: jison's `EOF`, or the stream's end (the lexer ended in a value). */
const ENDS = kindSet(T.Eof, Kind.EOF);
const HEADER_KINDS = [...HEADERS];
/** What may start a statement: a macro, a `direction`, then a title or accessibility line. */
const STATEMENT_KINDS = [
	...MACROS.keys(),
	...DIRECTIONS_LIST,
	T.Title,
	T.AccDescription,
	T.AccTitle,
	T.AccDescr,
	T.AccDescrBlockStart
];
/** What may start a statement in a boundary: those and its `}`. */
const BOUNDARY_STATEMENT_KINDS = [...STATEMENT_KINDS, T.RBrace];
/**
* What may start a boundary's first statement: no title or accessibility line goes there, a
* `direction` may.
*/
const BOUNDARY_FIRST_KINDS = [
	...MACROS.keys(),
	...DIRECTIONS_LIST,
	T.RBrace
];
/** What may come next in the arguments. */
const ARGUMENT_KINDS = [
	T.ArgsClose,
	T.Str,
	T.AttributeEmpty,
	T.QuoteOpen,
	T.KeyStart
];
/**
* Kinds a probe's cursor follows rather than extends when the token ends at the offset: the
* punctuation of the arguments and braces, and the openers that take the blanks after them.
*/
const PROBE_FOLLOWS = kindSet(T.ArgsOpen, T.ArgsClose, T.Comma, T.AttributeEmpty, T.QuoteOpen, T.QuoteClose, T.KeyStart, T.KeyEquals, T.ValueClose, T.LBrace, T.RBrace, T.AccTitle, T.AccDescr, T.AccDescrBlockStart, T.AccDescrBlockEnd);
const DIAGRAM_STATEMENT = 0;
const OTHER_STATEMENT = 1;
/** A boundary's opening, which took its line break. */
const OPENED = 2;
const HEADER = ["`C4Context`, `C4Container`, `C4Component`, `C4Dynamic` or `C4Deployment`"];
const STATEMENT = [
	"an element such as `Person(alias, \"Label\")`",
	"a relation such as `Rel(from, to, \"Label\")`",
	"a boundary such as `Boundary(alias, \"Label\") {`",
	"a `title`, `accTitle:` or `accDescr` line"
];
const LINE_BREAK = ["a line break"];
const ONE_LINE_HINT = "each statement goes on a line of its own";
const NO_SEMICOLON_HINT = "C4 has no `;`: each statement goes on a line of its own";
const DIRECTION_HINT = "write `direction TB`, `BT`, `LR` or `RL`, alone on a line";
const BLANK_BEFORE_PAREN_HINT = "write the `(` right after the macro name, with no blank";
const NAMED_HINT = "a named argument is written `$name=\"value\"`";
/** An accessible description as v12's `setAccDescription` kept it: line indents dropped. */
const accText = (text) => text.replace(/\n\s+/g, "\n");
/**
* One parse. Each grammar rule is a method; a rule that fails records a diagnostic and throws
* {@link STOP}, and the statement loop recovers.
*/
var C4Parser = class {
	src;
	options;
	pre;
	view;
	st = new ParseState();
	cursor;
	/** Probe mode only (R-LANG-7). */
	probe;
	builder;
	doc;
	c4Type;
	title;
	accTitle = "";
	accDescr = "";
	frames = [];
	/** The source of each statement that failed: an alias in one is not reported unknown. */
	failed = [];
	constructor(src, options) {
		this.src = src;
		this.options = options;
		const pre = this.pre = options.preprocessed ?? preprocess(src);
		if (!options.preprocessed) this.st.diagnostics.list.push(...pre.diagnostics);
		this.view = sourceView(src, pre.bodyStart, pre.directives.map((d) => d.range));
		if (options.probe === void 0) this.cursor = new TokenCursor(lex(src, pre.bodyStart, this.view), SKIPPED);
		else {
			const probe = this.probe = new Probe(src, options.probe, PROBE_FOLLOWS);
			if (pre.frontMatter && probe.offset < pre.bodyStart) probe.outside("frontMatter");
			this.cursor = new ProbeCursor(lex(src, pre.bodyStart, this.view, probe), probe, SKIPPED);
		}
		this.builder = new C4Builder(src, this.st);
		this.doc = {
			id: "doc",
			type: "Document",
			range: {
				start: pre.bodyStart,
				end: src.length
			},
			children: []
		};
	}
	parse() {
		this.guarded(() => this.header());
		this.body();
		this.endChecks();
		const { st } = this;
		const built = this.builder.model();
		checkLimits(this.doc.children, built, this.options, st.diagnostics);
		st.diagnostics.list.sort((a, b) => a.range.start - b.range.start);
		const title = this.title ?? this.pre.frontMatter?.title;
		const model = {
			...this.c4Type !== void 0 && { c4Type: this.c4Type },
			...built,
			...title !== void 0 && { title },
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			warnings: st.diagnostics.list.filter((d) => d.severity === "warning")
		};
		return st.result(model, this.doc, this.cursor.tokens, this.options, this.probe);
	}
	range(j) {
		const t = this.cursor.tokens;
		return {
			start: t.start[j] ?? 0,
			end: t.end[j] ?? 0
		};
	}
	/** Token `j`'s text as v12's parser read it (entities as `&…;`, CRLF as LF). */
	text(j) {
		const r = this.range(j);
		return cook(this.src, r.start, r.end, this.view);
	}
	/** The kind of the next stream token after `j` that is not a comment or directive. */
	rawNext(j) {
		const t = this.cursor.tokens;
		for (let i = j + 1; i < t.length; i++) {
			const k = t.kind[i] ?? Kind.EOF;
			if (k !== Kind.Comment && k !== Kind.Directive) return k;
		}
		return Kind.EOF;
	}
	/** `r` without the blanks at its ends (by the source). */
	trimmed(r) {
		let { start, end } = r;
		while (start < end && /\s/.test(this.src.charAt(start))) start++;
		while (end > start && /\s/.test(this.src.charAt(end - 1))) end--;
		return {
			start,
			end
		};
	}
	/**
	* A line break, and one after a `%%` comment right after it: the comment keeps its line break
	* (D452), where v12's ate it. Two line breaks with anything else between them (an empty
	* `accDescr {}`, which is no statement) stay two, as in v12.
	*/
	lineBreaks() {
		const { cursor: c } = this;
		if (c.kind !== Kind.Newline) return false;
		let from = c.next();
		while (c.at(Kind.Newline) && this.commentBetween(from, c.pos)) from = c.next();
		return true;
	}
	/** Whether only trivia, a `%%` comment among it, lies between tokens `a` and `b`. */
	commentBetween(a, b) {
		const t = this.cursor.tokens;
		let comment = false;
		for (let i = a + 1; i < b; i++) {
			const k = t.kind[i];
			if (k === Kind.Comment) comment = true;
			else if (k !== Kind.Space && k !== Kind.Directive) return false;
		}
		return comment;
	}
	/** What the message says was found at the cursor. */
	found() {
		const { cursor: c } = this;
		if (inKindSet(ENDS, c.kind)) return "the end of the text";
		if (c.kind === Kind.Newline || c.start === c.end) return "a line break";
		const text = this.src.slice(c.start, c.end).split("\n")[0] ?? "";
		return `\`${text.length > 40 ? `${text.slice(0, 40)}…` : text}\``;
	}
	/** Report what was found where `names` were expected, then stop the statement. */
	fail(names, hint) {
		const { cursor: c } = this;
		const why = hint === void 0 ? "" : `; ${hint}`;
		const message = `Expected ${formatExpected(names)}, got ${this.found()}${why}.`;
		this.st.diagnostics.error("UNEXPECTED", message, c.range, { expected: names });
		throw STOP;
	}
	/** The hint for an unexpected character at the cursor. */
	hint() {
		const { cursor: c } = this;
		if (c.kind !== Kind.Error) return void 0;
		const ch = this.src.charAt(c.start);
		if (ch === ";") return NO_SEMICOLON_HINT;
		if (c.start === c.end) return "write the `(` on the line of the macro name";
		if (/\s/.test(ch)) return BLANK_BEFORE_PAREN_HINT;
		if (this.src.startsWith("direction", c.start)) return DIRECTION_HINT;
	}
	unclosed(code, what, open, close) {
		this.st.diagnostics.error(code, `Unclosed ${what}: this ${what} has no closing \`${close}\`. Add \`${close}\` after it.`, open);
		throw STOP;
	}
	/**
	* Skip to the next line after an error (R-PARSE-4), and past its line break. A `{` skipped over
	* opens a boundary (its `}` then closes it: one error, one diagnostic), a `}` closes one. `from`
	* is where the failed statement started: a boundary's that opened no frame still opens at a `{`
	* ending its line or starting the next; a macro name alone on its line takes the next line's
	* `(…)` with it.
	*/
	recover(from) {
		const { cursor: c } = this;
		c.recovering();
		const role = MACROS.get(c.tokens.kind[from.pos] ?? 0)?.role;
		let boundary = role === "boundary" && this.frames.length === from.frames;
		const parenLine = role !== void 0 && this.zeroWidthAfter(from.pos);
		while (!inKindSet(ENDS, c.kind) && c.kind !== Kind.Newline) {
			if (c.kind === T.LBrace) {
				this.openFrame(-1, void 0, c.range);
				boundary = false;
			} else if (c.kind === T.RBrace && this.frames.length > 0) this.closeFrame(c.range);
			c.next();
		}
		if (boundary && /\{\s*$/.test(this.src.slice(from.start, c.start))) {
			this.openFrame(-1, void 0, {
				start: c.start,
				end: c.start
			});
			boundary = false;
		}
		this.lineBreaks();
		if (parenLine && c.kind === Kind.Error && this.src.charAt(c.start) === "(") {
			while (!inKindSet(ENDS, c.kind) && !c.at(Kind.Newline)) c.next();
			this.lineBreaks();
		}
		if (boundary && c.kind === T.LBrace) {
			this.openFrame(-1, void 0, c.range);
			c.next();
			this.lineBreaks();
		}
	}
	/** Whether the significant token after token `j` is a zero-width error (a line break). */
	zeroWidthAfter(j) {
		const t = this.cursor.tokens;
		for (let i = j + 1; i < t.length; i++) {
			const k = t.kind[i] ?? Kind.EOF;
			if (inKindSet(SKIPPED, k)) continue;
			return k === Kind.Error && t.start[i] === t.end[i];
		}
		return false;
	}
	/** Run one rule; on failure, skip to the next line. Whether it ran through. */
	guarded(rule) {
		const { cursor: c } = this;
		const from = {
			pos: c.pos,
			start: c.start,
			frames: this.frames.length
		};
		try {
			rule();
			return true;
		} catch (error) {
			if (error !== STOP) throw error;
			this.recover(from);
			return false;
		}
	}
	/**
	* `{ NEWLINE } header NEWLINE`. A line break comes before the header only after an empty `%%`
	* comment: v12 cut every other comment line and the leading blank lines before lexing, and its
	* comment rule ate the line breaks after this one, which D452 leaves in place (#1697).
	*/
	header() {
		const { cursor: c } = this;
		c.tested(HEADER_KINDS);
		while (c.kind === Kind.Newline) {
			c.next();
			c.tested(HEADER_KINDS);
		}
		const k = c.kind;
		if (HEADERS.has(k)) {
			this.c4Type = this.text(c.pos);
			this.st.statement("header", c.range);
			c.next();
			if (!this.lineBreaks()) this.fail(LINE_BREAK, ONE_LINE_HINT);
			return;
		}
		this.fail(HEADER);
	}
	/** The statements after the header, to the end: at least one. */
	body() {
		const { cursor: c } = this;
		if (inKindSet(ENDS, c.kind) && !this.st.diagnostics.hasErrors) this.st.diagnostics.unexpected("UNEXPECTED", c.range, STATEMENT, this.found());
		while (!inKindSet(ENDS, c.kind)) {
			const start = c.start;
			if (!this.guarded(() => this.separator(this.statement()))) this.failed.push({
				start,
				end: c.start
			});
		}
		if (this.c4Type !== void 0) c.tested(this.statementKinds());
		if (c.kind === Kind.EOF && !this.st.diagnostics.hasErrors) this.st.diagnostics.unexpected("UNEXPECTED", c.range, LINE_BREAK, this.found());
	}
	/**
	* After a statement: a line break, a `}` closing the boundary, the end, or (after an other
	* statement) a diagram statement on the same line, as v12's grammar allows. A boundary's
	* opening took its line break already.
	*/
	separator(after) {
		const { cursor: c } = this;
		const k = c.kind;
		if (after === OPENED || this.lineBreaks()) return;
		if (inKindSet(ENDS, k) || k === T.RBrace && this.frames.length > 0) return;
		if (after === OTHER_STATEMENT && MACROS.has(k)) return;
		this.fail(LINE_BREAK, MACROS.has(k) || inKindSet(OTHER, k) ? ONE_LINE_HINT : this.hint());
	}
	/** What may start a statement here. */
	statementKinds() {
		const frame = this.frames[this.frames.length - 1];
		if (!frame) return STATEMENT_KINDS;
		return frame.count === 0 ? BOUNDARY_FIRST_KINDS : BOUNDARY_STATEMENT_KINDS;
	}
	/** One statement; what may come after it. */
	statement() {
		const { cursor: c } = this;
		c.tested(this.statementKinds());
		const k = c.kind;
		const frame = this.frames[this.frames.length - 1];
		if (k === T.RBrace && frame) {
			if (frame.count === 0) this.st.diagnostics.error("UNEXPECTED", "Empty boundary: a boundary holds at least one element, relation or style.", c.range);
			this.closeFrame(c.range);
			c.next();
			return DIAGRAM_STATEMENT;
		}
		if (inKindSet(DIRECTIONS, k)) return this.direction();
		if (frame) frame.count++;
		if (inKindSet(OTHER, k)) {
			if (frame?.count === 1) this.st.diagnostics.error("UNEXPECTED", "A boundary starts with an element, a relation or a style; move this line below one.", c.range);
			this.other();
			return OTHER_STATEMENT;
		}
		const macro = MACROS.get(k);
		if (macro) return this.macro(macro);
		if (HEADERS.has(k)) this.fail(STATEMENT, "the `C4…` header comes once, on the first line");
		if (k === T.LBrace) {
			const at = c.range;
			this.st.diagnostics.unexpected("UNEXPECTED", at, STATEMENT, this.found());
			this.openFrame(-1, void 0, at);
			c.next();
			return this.lineBreaks() ? OPENED : DIAGRAM_STATEMENT;
		}
		this.fail(STATEMENT, k === T.RBrace ? "this `}` closes no boundary" : this.hint());
	}
	/**
	* `direction TB|BT|RL|LR` (#730): the fill order of the boundary whose braces hold it, else of
	* the top level. It is no statement of the boundary (a boundary still needs an element, a
	* relation or a style) and has no AST node. A boundary that failed to parse takes none.
	*/
	direction() {
		const { cursor: c } = this;
		const frame = this.frames[this.frames.length - 1];
		if (!frame || frame.boundary >= 0) this.builder.direction(frame ? frame.boundary : -1, DIRECTION_OF.get(c.kind) ?? "TB");
		this.st.statement("direction", c.range);
		c.next();
		return DIAGRAM_STATEMENT;
	}
	/** `title`, `accDescription`, `accTitle:`, `accDescr:` or `accDescr { … }`. */
	other() {
		const { cursor: c } = this;
		const j = c.pos;
		const k = c.kind;
		const start = c.start;
		if (k === T.Title) {
			this.title = this.text(j).substring(6).trim();
			this.st.statement("title", c.range);
			c.next();
			return;
		}
		if (k === T.AccDescription) {
			this.accDescr = accText(this.text(j).substring(15));
			this.st.statement("accDescr", c.range);
			c.next();
			return;
		}
		if (k === T.AccDescrBlockValue) {
			const open = this.blockStart(j);
			if (this.rawNext(j) !== T.AccDescrBlockEnd) this.unclosed("UNCLOSED_ACC_DESCR", "`accDescr {`", open, "}");
			this.accDescr = accText(this.text(j).trim());
			this.st.statement("accDescr", {
				start: open.start,
				end: c.end + 1
			});
			c.next();
			return;
		}
		c.next();
		const value = k === T.AccTitle ? T.AccTitleValue : T.AccDescrValue;
		if (c.kind !== value || this.rawNext(c.pos) === Kind.EOF) this.fail(["the text of the line"]);
		const text = this.text(c.pos).trim();
		if (k === T.AccTitle) this.accTitle = text;
		else this.accDescr = accText(text);
		this.st.statement(k === T.AccTitle ? "accTitle" : "accDescr", {
			start,
			end: c.end
		});
		c.next();
	}
	/** The range of the `accDescr {` before the block value at `j`. */
	blockStart(j) {
		const t = this.cursor.tokens;
		for (let i = j - 1; i >= 0; i--) if (t.kind[i] === T.AccDescrBlockStart) return this.range(i);
		return this.range(j);
	}
	/** A macro statement: its arguments, then what it adds to the model. */
	macro(macro) {
		const { cursor: c, builder: b } = this;
		const name = this.src.slice(c.start, c.end);
		const start = c.start;
		c.next();
		const args = this.args(name);
		const at = {
			start,
			end: this.lastEnd()
		};
		const written = [...args];
		switch (macro.role) {
			case "element": {
				const { kind, table } = macro;
				const { ast, alias } = b.element({
					kind,
					table,
					args,
					parent: this.current()
				});
				this.place({
					id: ast,
					type: "Element",
					range: at,
					macro: name,
					alias,
					args: written
				});
				this.st.statement("element", at);
				return DIAGRAM_STATEMENT;
			}
			case "boundary":
				this.boundary({
					macro: macro.boundary,
					name,
					args,
					at
				});
				return OPENED;
			case "relation":
				this.relation({
					kind: macro.kind,
					index: macro.index === true,
					name,
					args,
					at
				});
				return DIAGRAM_STATEMENT;
			case "elementStyle":
			case "relStyle":
			case "layout": {
				const node = {
					id: b.styleId(),
					type: "Style",
					range: at,
					macro: name,
					args: written
				};
				this.place(node);
				this.st.statement("style", at);
				if (macro.role === "elementStyle") b.elementStyle(args);
				else if (macro.role === "relStyle") b.relStyle(args);
				else b.layout(args);
				return DIAGRAM_STATEMENT;
			}
		}
	}
	/** The end of the last significant token read. */
	lastEnd() {
		const t = this.cursor.tokens;
		for (let i = this.cursor.pos - 1; i >= 0; i--) if (!inKindSet(SKIPPED, t.kind[i] ?? 0)) return t.end[i] ?? 0;
		return 0;
	}
	/** `arguments`: `(`, at least one argument, `)`. */
	args(name) {
		const { cursor: c } = this;
		const out = [];
		const open = c.range;
		if (c.kind === T.AttributeEmpty) {
			out.push({
				value: "",
				range: {
					start: c.end - 1,
					end: c.end - 1
				}
			});
			c.next();
		} else if (c.kind === T.ArgsOpen) c.next();
		else this.fail(["`(`"], this.hint() ?? `\`${name}\` takes its arguments in \`( )\``);
		for (;;) {
			c.tested(ARGUMENT_KINDS);
			const k = c.kind;
			if (k === T.ArgsClose) {
				if (out.length === 0) this.fail(["an argument"], `\`${name}()\` needs at least an alias`);
				c.next();
				return out;
			}
			if (k === T.Str) {
				out.push(this.unquoted());
				c.next();
			} else if (k === T.AttributeEmpty) {
				out.push({
					value: "",
					range: this.trimmed(c.range)
				});
				c.next();
			} else if (k === T.QuoteOpen) out.push(this.quoted());
			else if (k === T.KeyStart) out.push(this.named());
			else if (k === Kind.Newline || inKindSet(ENDS, k)) this.unclosed("UNCLOSED_ARGUMENTS", `\`${name}(\``, open, ")");
			else this.fail(["an argument", "`)`"], this.hint());
		}
	}
	/** An unquoted argument (the current token); a `"` in it is warned about (#681). */
	unquoted() {
		const { cursor: c } = this;
		const arg = {
			value: this.text(c.pos).trim(),
			range: this.trimmed(c.range)
		};
		if (arg.value.includes("\"")) this.quoteInArgument(arg.range);
		return arg;
	}
	/** #681: a `"` inside an unquoted argument, which C4 text does not escape. */
	quoteInArgument(at) {
		this.st.diagnostics.warning(C4_QUOTE_IN_ARGUMENT, "This argument holds a `\"`, which does not escape a quote: a quoted text ends at the next `\"`. Write `'` or `#quot;` for a quote inside the text.", at);
	}
	/** `"text"`: no escapes, line breaks included. */
	quoted() {
		const { cursor: c } = this;
		const open = c.range;
		const start = c.end - 1;
		c.next();
		let value = "";
		if (c.kind === T.Str) {
			value = this.text(c.pos).trim();
			c.next();
		}
		if (c.kind !== T.QuoteClose) this.unclosed("UNCLOSED_STRING", "string", open, "\"");
		const end = c.end;
		c.next();
		return {
			value,
			range: {
				start,
				end
			},
			...markdownString(value)
		};
	}
	/** `$name="value"`. */
	named() {
		const { cursor: c } = this;
		const open = c.range;
		const start = c.end - 1;
		c.next();
		if (c.kind !== T.StrKey) this.fail(["a name"], NAMED_HINT);
		const name = this.text(c.pos).trim();
		c.next();
		if (c.kind !== T.KeyEquals) this.fail(["`=\"`"], NAMED_HINT);
		c.next();
		if (c.kind === T.ValueClose) this.fail(["a value"], "a named argument takes a value that is not empty");
		if (c.kind !== T.StrValue) this.unclosed("UNCLOSED_STRING", "named argument", open, "\"");
		const value = this.text(c.pos).trim();
		c.next();
		if (c.kind !== T.ValueClose) this.unclosed("UNCLOSED_STRING", "named argument", open, "\"");
		const end = c.end;
		c.next();
		return {
			name,
			value,
			range: {
				start,
				end
			},
			...markdownString(value)
		};
	}
	/** The boundary statements are in now (-1: the top level). */
	current() {
		return this.frames[this.frames.length - 1]?.current ?? -1;
	}
	/** Add `node` to the open boundary's children (a failed boundary's go to the one around it). */
	place(node) {
		(this.frames[this.frames.length - 1]?.children ?? this.doc.children).push(node);
	}
	/** A boundary's statement and its `{`: `{` NEWLINE, or NEWLINE `{` [NEWLINE]. */
	boundary(parts) {
		const { cursor: c } = this;
		const { macro, name, args, at } = parts;
		const parent = this.current();
		const { ast, alias, index } = this.builder.boundary({
			macro,
			args,
			end: at.end,
			parent
		});
		const node = {
			id: ast,
			type: "Boundary",
			range: { ...at },
			macro: name,
			alias,
			args: [...args],
			children: []
		};
		this.place(node);
		if (c.kind === T.LBrace) {
			const brace = c.range;
			c.next();
			this.openFrame(index, node, brace, at.start);
			if (!this.lineBreaks()) this.fail(LINE_BREAK, "a boundary's `{` ends its line; its statements go on the lines after it");
			return;
		}
		if (c.kind === Kind.Newline && c.peek() === T.LBrace) {
			c.next();
			const brace = c.range;
			c.next();
			this.openFrame(index, node, brace, at.start);
			this.lineBreaks();
			return;
		}
		this.fail(["`{`"], "a boundary's statements go between `{` and `}`");
	}
	openFrame(boundary, node, open, start = open.start) {
		const span = this.st.beginStatement("boundary", start);
		const around = this.frames[this.frames.length - 1]?.children ?? this.doc.children;
		const children = node?.children ?? around;
		const current = boundary >= 0 ? boundary : this.current();
		this.frames.push({
			boundary,
			current,
			node,
			children,
			span,
			open,
			count: 0
		});
	}
	closeFrame(close) {
		const frame = this.frames.pop();
		if (!frame) return;
		this.st.endStatement(frame.span, close.end);
		if (frame.node) frame.node.range = {
			start: frame.node.range.start,
			end: close.end
		};
	}
	/** A relation statement; `RelIndex` drops its first argument (v12's `splice(0, 1)`). */
	relation(parts) {
		const { name, args, at } = parts;
		this.st.statement("relation", at);
		const added = this.builder.relation({
			kind: parts.kind,
			args: parts.index ? args.slice(1) : args,
			at
		});
		if (!added) return;
		const node = {
			id: added.ast,
			type: "Relation",
			range: at,
			macro: name,
			from: added.from,
			to: added.to,
			args: [...args]
		};
		this.place(node);
	}
	endChecks() {
		for (let k = this.frames.length - 1; k >= 0; k--) {
			const frame = this.frames[k];
			if (!frame) continue;
			this.st.diagnostics.error("UNCLOSED_BLOCK", "Unclosed boundary: the `{` has no closing `}`. Add `}` on a line after its statements.", frame.open, eofNote(this.src));
		}
		while (this.frames.length > 0) this.closeFrame({
			start: this.src.length,
			end: this.src.length
		});
		const words = /* @__PURE__ */ new Set();
		for (const r of this.failed) for (const w of this.src.slice(r.start, r.end).split(/[\s,()"{}$=]+/)) words.add(w);
		this.builder.finish((alias) => alias !== "" && words.has(alias));
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/parser/detect.js
/**
* C4 detection on a raw source (D451): one of the five headers, word-bounded, at the start of the
* text v12's detector saw (after the front matter, with directives and `%%` comments removed:
* `diagramStart`). v12 anchored only `C4Context`, so any text mentioning another header was C4.
* Exported for callers holding a raw source (conformance, editors).
*/
const C4_HEADER = /^C4(?:Context|Container|Component|Dynamic|Deployment)\b/;
function detectC4(src, pre = preprocess(src)) {
	const at = diagramStart(src, pre);
	return C4_HEADER.test(src.slice(at, at + 13));
}
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("c4RelationColor c4r color - c4BoundaryColor c4b color - c4TitleColor c4t color - c4EdgeLabelBackground c4elb color - c4EdgeLabelColor c4elc color - c4PersonColor c4pec color - c4PersonBorder c4peb color - c4SoftwareSystemColor c4ssc color - c4SoftwareSystemBorder c4ssb color - c4ContainerColor c4coc color - c4ContainerBorder c4cob color - c4ComponentColor c4cmc color - c4ComponentBorder c4cmb color - c4InfrastructureNodeColor c4inc color - c4InfrastructureNodeBorder c4inb color - c4ExternalColor c4exc color - c4ExternalBorder c4exb color - c4PersonBgColor c4pbg color - c4PersonBorderColor c4pbd color - c4ExternalPersonBgColor c4xpbg color - c4ExternalPersonBorderColor c4xpbd color - c4SystemBgColor c4sbg color - c4SystemBorderColor c4sbd color - c4ExternalSystemBgColor c4xsbg color - c4ExternalSystemBorderColor c4xsbd color - c4ContainerBgColor c4cbg color - c4ContainerBorderColor c4cbd color - c4ExternalContainerBgColor c4xcbg color - c4ExternalContainerBorderColor c4xcbd color - c4ComponentBgColor c4mbg color - c4ComponentBorderColor c4mbd color - c4ExternalComponentBgColor c4xmbg color - c4ExternalComponentBorderColor c4xmbd color - c4ElementTextColor c4etx color - c4ElementAltTextColor c4eta color -");
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/theme/table.js
/**
* c4-beta's element colours in light themes (spec #730 T2, D592): the prototype's literals, in
* the order person, software system, container, component, infrastructure node, external. A kind's
* `Color` is its text and its `Border` its outline (v12's #7868 named the first `...Bkg`). The
* container, component and external `Color` are the prototype's hue darkened until the text reads
* at 4.5:1 on the `base` theme's `#f4f4f4`, the least white of the light themes (`#438dd5`, `#85bbf0` and `#999999` read at 3.5, 2.0 and 2.9).
*/
const ELEMENT_LIGHT = {
	c4PersonColor: "#08427b",
	c4PersonBorder: "#073b6f",
	c4SoftwareSystemColor: "#1168bd",
	c4SoftwareSystemBorder: "#3c7fc0",
	c4ContainerColor: "#296eb8",
	c4ContainerBorder: "#3c7fc0",
	c4ComponentColor: "#216ec8",
	c4ComponentBorder: "#5591ce",
	c4InfrastructureNodeColor: "#6b6b6b",
	c4InfrastructureNodeBorder: "#5a5a5a",
	c4ExternalColor: "#6c6c6c",
	c4ExternalBorder: "#8a8a8a"
};
/**
* The same hues under the dark trait (D333(b)): the prototype's lightened values, raised until
* a `Color` reads at 4.5:1 and a `Border` at 3:1 on the dark themes' `#333333` page (a person's
* `#0b5cab` is 1.9:1 there), with the blue borders stepped apart from deep royal (`Person`) to
* light sky (`Component`) so every element kind and legend swatch reads distinctly (#1545).
*/
const ELEMENT_DARK = {
	c4PersonColor: "#449ff4",
	c4PersonBorder: "#0a7fe5",
	c4SoftwareSystemColor: "#51a0ec",
	c4SoftwareSystemBorder: "#3d84c7",
	c4ContainerColor: "#60a0dc",
	c4ContainerBorder: "#62a3e0",
	c4ComponentColor: "#6eaeed",
	c4ComponentBorder: "#96c7f7",
	c4InfrastructureNodeColor: "#9e9e9e",
	c4InfrastructureNodeBorder: "#8d8d8d",
	c4ExternalColor: "#bfbfbf",
	c4ExternalBorder: "#b0b0b0"
};
/**
* Legacy C4's element colours (D909): v12's `c4` config defaults (`C4DiagramConfig`, which the
* schema still documents; `conformance/src/c4-layout-literals.spec.ts` holds the two together),
* as v12 wrote them, by group: a `_db` and a `_queue` kind share their group's pair. They are the
* rule of every theme but the `indigo` family's, light and dark alike, as v12 drew them.
*/
const LEGACY_ELEMENTS = {
	c4PersonBgColor: "#08427B",
	c4PersonBorderColor: "#073B6F",
	c4ExternalPersonBgColor: "#686868",
	c4ExternalPersonBorderColor: "#8A8A8A",
	c4SystemBgColor: "#1168BD",
	c4SystemBorderColor: "#3C7FC0",
	c4ExternalSystemBgColor: "#999999",
	c4ExternalSystemBorderColor: "#8A8A8A",
	c4ContainerBgColor: "#438DD5",
	c4ContainerBorderColor: "#3C7FC0",
	c4ExternalContainerBgColor: "#B3B3B3",
	c4ExternalContainerBorderColor: "#A6A6A6",
	c4ComponentBgColor: "#85BBF0",
	c4ComponentBorderColor: "#78A8D8",
	c4ExternalComponentBgColor: "#CCCCCC",
	c4ExternalComponentBorderColor: "#BFBFBF",
	c4ElementTextColor: "#FFFFFF",
	c4ElementAltTextColor: "#FFFFFF"
};
const OWN = [
	"Person",
	"System",
	"Container",
	"Component"
];
/** One rule for the `part` (`BgColor`, `BorderColor`) of every own group, or of every external one. */
const forGroups = (external, part, rule) => Object.fromEntries(OWN.map((g) => [`c4${external ? "External" : ""}${g}${part}`, rule]));
/**
* How much of its border colour each group's fill takes (D909). v12 told the four groups apart
* by four blues, the person the darkest and the component the lightest; here they are four
* nuances of one fill, in the same order.
*/
const NUANCE = {
	Person: 24,
	System: 12,
	Container: 0,
	Component: -1
};
/** The fill of every own group, or of every external one: `fill` with its nuance of `border`. */
const nuances = (external, fill, border) => Object.fromEntries(OWN.map((g) => {
	const part = NUANCE[g];
	const rule = part < 0 ? `mix(${fill}, background, 50%)` : `mix(${fill}, ${border}, ${part}%)`;
	return [`c4${external ? "External" : ""}${g}BgColor`, part === 0 ? fill : rule];
}));
/**
* The `indigo` family's legacy C4 (D909): an own element is the theme's box (`mainBkg` inside
* `nodeBorder`), an external one a neutral grey, each group in its nuance of that fill, and the
* text the page's ink, with the page's `background` for a fill an author chose that the ink does
* not read on. Boundaries are a muted ink.
*/
const INDIGO = {
	...nuances(false, "mainBkg", "nodeBorder"),
	...forGroups(false, "BorderColor", "nodeBorder"),
	...nuances(true, "#f5f5f7", "#8b8d9c"),
	...forGroups(true, "BorderColor", "#8b8d9c"),
	c4ElementTextColor: "textColor",
	c4ElementAltTextColor: "background",
	c4BoundaryColor: "#5b5e78"
};
const INDIGO_DARK = {
	...nuances(true, "#1d1e2b", "#7d7f92"),
	...forGroups(true, "BorderColor", "#7d7f92"),
	c4BoundaryColor: "#b9bbd0"
};
/**
* C4's theme table (`DiagramPlugin.theme`, D331, D456; `v13/docs/agents/runs/414/CONTRACT.md`).
* v12 C4 is "fixed style": its relations and boundaries are `#444444` literals
* (`svgDraw.ts:30-31, 141-142, 167-205`), its title takes the page's `textColor` (the root
* `fill` of v12's style sheet), and its element palette is config. The light rules are those
* values for boundaries, so light themes draw what v12 drew; under a dark theme or `darkMode`
* (the `dark` trait, never a theme name) boundaries take `nodeBorder`, which v12 left dark on
* dark (D333(b)). Relations take the page's `textColor` in every theme (D714), and a relation
* label's tag the edge-label variables (D713, D715). The title's `textColor` is already the
* page's ink in both.
* Every family but `indigo` takes the same rules: v12 C4 has no theme-name branch, gradient or
* shadow (D227). The `c4<Kind>Color` and `c4<Kind>Border` rows are c4-beta's alone; legacy C4's
* are `LEGACY_ELEMENTS`, under the config palette an author sets (D456, D909).
*/
const theme = {
	vars: THEME_VARIABLE_TABLE,
	rules: {
		light: {
			c4RelationColor: "textColor",
			c4BoundaryColor: "#444444",
			c4TitleColor: "textColor",
			c4EdgeLabelBackground: "edgeLabelBackground",
			c4EdgeLabelColor: "contrast(c4EdgeLabelBackground, textColor, contrast(c4EdgeLabelBackground, #000000, #ffffff))",
			...ELEMENT_LIGHT,
			...LEGACY_ELEMENTS
		},
		dark: {
			c4BoundaryColor: "nodeBorder",
			c4TitleColor: "textColor",
			...ELEMENT_DARK
		}
	},
	families: { indigo: {
		rules: INDIGO,
		dark: { rules: INDIGO_DARK }
	} }
};
// node_modules/.pnpm/@mermaid-js+diagram-c4@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-c4/dist/plugin.js
/**
* Every text the layout hands to core's label layout (D176), as written: each element's name,
* type line and description, each boundary's label, `[type]` and description, each
* relation's label (C4Dynamic's number included) and `[techn]`, and the title: the layout's
* own text helpers, so the two cannot drift.
*/
function c4Labels(model) {
	const out = [];
	for (const e of model.elements) out.push(labelText(e), stereotypeText(e), descrText(e));
	for (const b of model.boundaries) out.push(labelText(b), boundaryTypeText(b), descrText(b));
	model.relations.forEach((r, i) => out.push(relationLabelText(model, r, i), relationTechnText(r)));
	out.push(model.title);
	return texts(out);
}
/**
* c4-beta's texts as drawn: names, type lines (technology and instances), descriptions, relation
* labels and technologies, and the title.
*/
function c4BetaLabels(model) {
	const out = [];
	for (const e of model.elements) {
		out.push(fieldText(e, "name", e.name), fieldText(e, "description", e.description));
		out.push(stereotypeOf(e), fieldText(e, "instances", e.instances));
	}
	for (const r of model.relations) out.push(edgeLabelText(r), fieldText(r, "technology", r.technology));
	out.push(model.title);
	return texts(out);
}
/** The texts that are not empty. */
const texts = (all) => all.map((t) => typeof t === "string" || t === void 0 ? t : writtenText(t)).filter((t) => t !== void 0 && t.trim() !== "");
/**
* The C4 plugin (DESIGN §12.1, spec #522): `layoutKind: 'custom'` with its own `C4Layout`.
* `parse` takes the whole source; `layout` measures everything, places the grid and routes the
* relations (#540); `render` writes the whole `<svg>` document (#541); `theme` is the diagram's
* own table (`theme/table.ts`, D456). The registry loads it from the package's `mermaid`
* manifest (#542); `configDefaults` are the `c4` section's generated defaults (`gen:config`)
* without the element palette, which the theme holds unless an author sets a key (D909).
* Text output is the lazily loaded `./ascii` entry (#545); in a text render the layout runs on
* the cell profile (`layout/cells.ts`).
*
* It is also the plugin of `c4-beta` (spec #730, `aliases`): `parse` routes on the header, and
* `layout` and `render` on the model it made. c4-beta lays out with core's `layered` engine
* (`beta/layout.ts`) and draws with the painters above; its text output is the same `./ascii` entry,
* on the cell profile and the engine's grid mode (`beta/cells.ts`).
*/
const c4 = {
	id: "c4",
	aliases: ["c4beta"],
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	theme,
	configDefaults: C4_PLUGIN_CONFIG_DEFAULTS,
	detector: (text) => detectC4(text) || detectC4Beta(text),
	parse: (text, ctx) => {
		const { maxNodes, maxEdges, maxDepth } = ctx.limits ?? resolveLimits(ctx.config);
		const options = {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxEdges,
			maxDepth
		};
		return detectC4Beta(text, ctx.preprocessed) ? parseC4Beta(text, options) : parseC4(text, options);
	},
	labels: (model) => isC4Beta(model) ? c4BetaLabels(model) : c4Labels(model),
	layout: (model, ctx) => {
		return isC4Beta(model) ? layoutC4Beta(model, ctx) : layoutC4(model, ctx);
	},
	render: (model, layout, ctx, w) => isC4Beta(model) ? renderC4Beta(model, layout, ctx, w) : renderC4(model, layout, ctx, w)
};
export { c4 };
