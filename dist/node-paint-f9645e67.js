// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/parser/flow-shapes.js
/**
* v12.2's `shapesDefs`: each shape's short name first, then its aliases and internal aliases.
* The renderer draws the first name of each group.
*/
const SHAPE_GROUPS = /* @__PURE__ */ Object.freeze([
	[
		"rect",
		"proc",
		"process",
		"rectangle",
		"squareRect",
		"note"
	],
	[
		"rounded",
		"event",
		"roundedRect",
		"state"
	],
	[
		"stadium",
		"terminal",
		"pill"
	],
	[
		"fr-rect",
		"subprocess",
		"subproc",
		"framed-rectangle",
		"subroutine"
	],
	[
		"cyl",
		"db",
		"database",
		"cylinder"
	],
	["circle", "circ"],
	[
		"diam",
		"decision",
		"diamond",
		"question"
	],
	[
		"hex",
		"hexagon",
		"prepare"
	],
	[
		"lean-r",
		"lean-right",
		"in-out",
		"lean_right"
	],
	[
		"lean-l",
		"lean-left",
		"out-in",
		"lean_left"
	],
	[
		"trap-b",
		"priority",
		"trapezoid-bottom",
		"trapezoid"
	],
	[
		"trap-t",
		"manual",
		"trapezoid-top",
		"inv-trapezoid",
		"inv_trapezoid"
	],
	[
		"dbl-circ",
		"double-circle",
		"doublecircle"
	],
	[
		"notch-rect",
		"card",
		"notched-rectangle"
	],
	[
		"lin-rect",
		"lined-rectangle",
		"lined-process",
		"lin-proc",
		"shaded-process"
	],
	[
		"sm-circ",
		"start",
		"small-circle",
		"stateStart"
	],
	[
		"fr-circ",
		"stop",
		"framed-circle",
		"stateEnd"
	],
	[
		"fork",
		"join",
		"forkJoin"
	],
	["hourglass", "collate"],
	[
		"brace",
		"comment",
		"brace-l"
	],
	[
		"bolt",
		"com-link",
		"lightning-bolt"
	],
	["doc", "document"],
	["delay", "half-rounded-rectangle"],
	[
		"h-cyl",
		"das",
		"horizontal-cylinder"
	],
	[
		"lin-cyl",
		"disk",
		"lined-cylinder"
	],
	[
		"curv-trap",
		"curved-trapezoid",
		"display"
	],
	[
		"div-rect",
		"div-proc",
		"divided-rectangle",
		"divided-process"
	],
	[
		"tri",
		"extract",
		"triangle"
	],
	[
		"win-pane",
		"internal-storage",
		"window-pane"
	],
	[
		"f-circ",
		"junction",
		"filled-circle"
	],
	[
		"notch-pent",
		"loop-limit",
		"notched-pentagon"
	],
	[
		"flip-tri",
		"manual-file",
		"flipped-triangle"
	],
	[
		"sl-rect",
		"manual-input",
		"sloped-rectangle"
	],
	[
		"docs",
		"documents",
		"st-doc",
		"stacked-document"
	],
	[
		"st-rect",
		"procs",
		"processes",
		"stacked-rectangle"
	],
	[
		"bow-rect",
		"stored-data",
		"bow-tie-rectangle"
	],
	[
		"cross-circ",
		"summary",
		"crossed-circle"
	],
	["tag-doc", "tagged-document"],
	[
		"tag-rect",
		"tagged-rectangle",
		"tag-proc",
		"tagged-process"
	],
	["flag", "paper-tape"],
	["odd", "rect_left_inv_arrow"],
	["lin-doc", "lined-document"],
	["datastore", "data-store"],
	["folder", "directory"]
]);
/** Undocumented shapes v12 accepts by name (`rendering-elements/shapes.ts`). */
const UNDOCUMENTED = "bucket console browser person bang cloud text brace-r braces choice composite rectWithTitle labelRect block_arrow collapsedGroup iconSquare iconCircle icon iconRounded imageSquare anchor kanbanItem mindmapCircle defaultMindmapNode classBox erBox requirementBox usecaseActor usecaseActorHollow usecaseActorAwesome usecaseActorIcon usecaseBusiness usecaseEllipse usecaseJsonTable bpmn-start bpmn-intermediate bpmn-boundary bpmn-end bpmn-gateway bpmn-activity bpmn-data bpmn-data-store bpmn-annotation";
/** Every shape name v12 accepts, aliases included: the groups, then the undocumented ones. */
const FLOW_SHAPE_NAMES = /* @__PURE__ */ Object.freeze([...SHAPE_GROUPS.flat(), ...UNDOCUMENTED.split(" ")]);
const KNOWN = /* @__PURE__ */ Object.freeze(Object.fromEntries(FLOW_SHAPE_NAMES.map((name) => [name, true])));
/** Whether `@{ shape: name }` names a shape v12 accepts. */
function isValidShape(name) {
	return Object.hasOwn(KNOWN, name);
}
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/svg/node-paint.js
/**
* The node paint of one render. `plainShapes` says whether a shape that needs
* {@link NodePaint.plainStroke} is drawn; it is asked only when the theme has a gradient.
*/
function nodePaint(theme, plainShapes) {
	return {
		font: theme.font(),
		fontSize: theme.length("fontSize"),
		fill: theme.color("mainBkg"),
		stroke: theme.outline("nodeBorder"),
		plainStroke: theme.gradient() && plainShapes() ? theme.color("nodeBorder") : void 0,
		text: theme.color("nodeTextColor"),
		strokeWidth: theme.length("strokeWidth"),
		line: theme.color("lineColor"),
		arrow: theme.color("arrowheadColor"),
		shadow: theme.value("dropShadow") === "none" ? void 0 : theme.filter("dropShadow")
	};
}
/**
* An inner line's paint, with the gradient stroke it took from the outline swapped for
* {@link NodePaint.plainStroke} on a shape that uses it (`plain`, D185).
*/
function plainLine(node, line, plain) {
	return node.plainStroke && line.stroke === node.stroke && plain ? {
		...line,
		stroke: node.plainStroke
	} : line;
}
export { isValidShape as i, plainLine as n, SHAPE_GROUPS as r, nodePaint as t };
