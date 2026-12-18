import { t as MermaidError } from "./errors-80307c91.js";
import "./cell-layout-b898d53a.js";
import { r as layered } from "./layered-31339e28.js";
import { n as pathBuilder } from "./path-ffe3e0d9.js";
import { n as firstPartyDetects, t as detectText } from "./detect-text-cb46c649.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { a as asLimitError } from "./limits-ae4e8715.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/theme/generated/variables.js
const ROWS = "primaryColor p color secondaryColor s color tertiaryColor t color background bg color primaryTextColor pt color lineColor l color fontFamily ff font fontSize fs length primaryBorderColor pb color secondaryBorderColor sb color tertiaryBorderColor tb color secondaryTextColor st color tertiaryTextColor tt color textColor tx color mainBkg mb color nodeBorder nb color nodeTextColor nt color clusterBkg cb color clusterBorder cs color titleColor tc color edgeLabelBackground el color arrowheadColor ah color defaultLinkColor dl color border1 b1 color border2 b2 color noteBkgColor nk color noteTextColor nx color noteBorderColor no color errorBkgColor eb color errorTextColor et color strokeWidth sw length clusterStrokeWidth cw length radius r length fontWeight fw weight spacing1 g1 length spacing2 g2 length spacing3 g3 length arrowheadGap ag length arrowheadLength al length arrowheadWidth aw length circleArrowheadSize ocs length circleArrowheadGap ocg length crossArrowheadSize xs length crossArrowheadGap xg length crossArrowheadStrokeWidth xw length nodePaddingX npx padding nodePaddingY npy padding stadiumPaddingX spx padding stadiumPaddingY spy padding hexagonPaddingX hpx padding hexagonPaddingY hpy padding hexagonSlant hs length doubleCircleGap dcg length doubleCirclePadding dcp padding circlePadding cp padding circleMinDiameter cmd length subroutinePaddingX srx padding subroutinePaddingY sry padding cylinderPaddingX cyx padding cylinderPaddingY cyy padding leanPaddingX lnx padding leanPaddingY lny padding oddPaddingX odx padding oddPaddingY ody padding diamondRadius dmr length dropShadow ds filter headingTextColor hdt color seriesTextColor sxt color scaleLabelColor slc color mutedBkg mbk color mutedBorder mbd color linkInkColor lki color lineTextColor ltx color softBorder sfb color frameBorder frb color actorBkg ab color actorBorder ar color badgeBkg bgk color badgeTextColor bgt color calloutBkg clk color calloutTextColor clt color calloutBorder clb color rowBkg rbk color rowAltBkg rab color linkLabelBkg llb color nestedBkg nbk color embedBkg ebk color canvasBkg cvb color canvasLineColor cvl color canvasTextColor cvt color canvasItemBkg cvi color canvasItemBkg3 cv3 color canvasNodeBkg cvn color guideLineColor gdl color useGradient ug flag gradientStart gs color gradientStop ge color".split(" ");
/** Each theme variable's alias and kind: `THEME_VARIABLES` without `usedBy`. */
const THEME_VARIABLE_TABLE = {};
for (let i = 0; i < ROWS.length; i += 3) THEME_VARIABLE_TABLE[ROWS[i]] = {
	alias: ROWS[i + 1],
	kind: ROWS[i + 2]
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/pipeline/manifest.js
/**
* The plugin manifest: the `mermaid` key of a plugin's package.json (DESIGN §12.1, R-PLUG-3,
* D40, D52, D177). `plugin` is the kind. Diagram manifests name a tiny detector loaded eagerly;
* extension manifests have none and are loaded when activated; layout manifests name their
* layouts, registered lazily, and the entry loads when a diagram names one of them.
*/
const FORMATS = /* @__PURE__ */ new Set(["svg", "ascii"]);
const RE_ID = /^[a-z][a-z0-9-]*$/i;
/** A layout name: v12's `elk.sporeOverlap` has dots and capitals. */
const RE_LAYOUT = /^[a-z][a-z0-9.-]*$/i;
const fail = (why) => {
	throw new TypeError(`Invalid mermaid plugin manifest: ${why}`);
};
const optionalString = (m, key) => {
	const v = m[key];
	if (v !== void 0 && (typeof v !== "string" || v === "")) fail(`"${key}" must be a string`);
	return v;
};
/**
* Checks a manifest (the `mermaid` value of a package.json) and returns it typed, with
* `formats` defaulted. Throws `TypeError` naming the problem. Unknown keys are kept out.
*/
function readManifest(value) {
	if (typeof value !== "object" || value === null || Array.isArray(value)) return fail("expected an object");
	const m = value;
	if (m.plugin === "layout") return readLayout(m);
	const id = m.id;
	if (typeof id !== "string" || !RE_ID.test(id)) return fail("\"id\" must be a plugin id");
	const entry = optionalString(m, "entry");
	const exp = optionalString(m, "export");
	const common = {
		id,
		...entry !== void 0 ? { entry } : {},
		...exp !== void 0 ? { export: exp } : {}
	};
	if (m.plugin === "extension") {
		if (m.detector !== void 0) fail(`extension "${id}" must not have a detector`);
		if (m.formats !== void 0) fail(`extension "${id}" has no formats`);
		if (m.ascii !== void 0) fail(`extension "${id}" has no ascii entry`);
		return {
			plugin: "extension",
			...common
		};
	}
	if (m.plugin !== "diagram") return fail("\"plugin\" must be \"diagram\", \"extension\" or \"layout\"");
	const formats = m.formats ?? ["svg"];
	if (!Array.isArray(formats) || formats.length === 0) fail(`"formats" of "${id}" must be a non-empty array`);
	for (const f of formats) if (typeof f !== "string" || !FORMATS.has(f)) fail(`unknown format ${JSON.stringify(f)}`);
	const detector = optionalString(m, "detector");
	const ascii = optionalString(m, "ascii");
	if (ascii !== void 0 && !formats.includes("ascii")) fail(`"${id}" has an ascii entry but no "ascii" in formats`);
	return {
		plugin: "diagram",
		...common,
		formats: [...new Set(formats)],
		...detector !== void 0 ? { detector } : {},
		...ascii !== void 0 ? { ascii } : {}
	};
}
function readLayout(m) {
	const id = m.id;
	if (id !== void 0 && (typeof id !== "string" || !RE_ID.test(id))) fail("\"id\" must be a plugin id");
	const names = m.names;
	if (!Array.isArray(names) || names.length === 0) fail("\"names\" of a layout must be a non-empty array");
	for (const n of names) {
		if (typeof n !== "string" || !RE_LAYOUT.test(n)) fail(`layout name ${JSON.stringify(n)} is not a name`);
		if (n === "layered" || n === "dagre") fail(`layout name "${n}" is built in`);
	}
	const entry = optionalString(m, "entry");
	if (entry === void 0) fail("a layout needs an \"entry\"");
	for (const key of [
		"detector",
		"formats",
		"ascii"
	]) if (m[key] !== void 0) fail(`a layout has no "${key}"`);
	const exp = optionalString(m, "export");
	const config = optionalString(m, "config");
	const supports = offered(m.supports);
	return {
		plugin: "layout",
		...id !== void 0 ? { id } : {},
		names: [...new Set(names)],
		entry,
		...exp !== void 0 ? { export: exp } : {},
		...config !== void 0 ? { config } : {},
		...supports !== void 0 ? { supports } : {}
	};
}
/**
* What a layout offers (`supports`, D784), as the values this Mermaid knows. It is an offer, not
* a requirement: a value from a later Mermaid is left out, so the layout still loads. `pin` is
* the one value known so far. Anything but an array of strings is an invalid manifest.
*/
function offered(offers) {
	if (offers === void 0) return void 0;
	if (!Array.isArray(offers) || offers.some((v) => typeof v !== "string")) fail("\"supports\" must be an array of strings");
	return [...new Set(offers)].filter((v) => v === "pin");
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/config/generated/keys.js
const D_BaseDiagramConfig = {
	"useWidth": 0,
	"useMaxWidth": 0,
	"theme": 0,
	"look": 0,
	"layout": 0,
	"markdownAlwaysOn": 0
};
const D_FlowchartDiagramConfig = {
	...D_BaseDiagramConfig,
	"titleTopMargin": 0,
	"subGraphTitleMargin": {
		"top": 0,
		"bottom": 0
	},
	"groupTitlePosition": 0,
	"arrowMarkerAbsolute": 0,
	"diagramPadding": 0,
	"htmlLabels": "removed",
	"nodeSpacing": 0,
	"rankSpacing": 0,
	"curve": 0,
	"padding": 0,
	"wrappingWidth": 0,
	"minNodeWidth": 0,
	"stepDuration": 0,
	"stepNumbers": 0,
	"inheritDir": 0
};
const D_SwimlaneDiagramConfig = {
	...D_BaseDiagramConfig,
	"lineHops": "open",
	"curve": 0,
	"ignoreCrossLaneEdges": 0,
	"optimizeRanksByCrossings": 0,
	"automaticLaneOrdering": 0
};
const D_AgentflowDiagramConfig = {
	...D_BaseDiagramConfig,
	"curve": 0,
	"groupTitlePosition": 0,
	"titleTopMargin": 0,
	"diagramPadding": 0,
	"nodeSpacing": 0,
	"rankSpacing": 0,
	"wrappingWidth": 0,
	"minNodeWidth": 0
};
const D_SequenceDiagramConfig = {
	...D_BaseDiagramConfig,
	"arrowMarkerAbsolute": 0,
	"hideUnusedParticipants": 0,
	"activationWidth": 0,
	"diagramMarginX": 0,
	"diagramMarginY": 0,
	"actorMargin": 0,
	"width": 0,
	"height": 0,
	"boxMargin": 0,
	"boxTextMargin": 0,
	"noteMargin": 0,
	"messageMargin": 0,
	"messageAlign": 0,
	"mirrorActors": 0,
	"forceMenus": 0,
	"bottomMarginAdj": 0,
	"rightAngles": 0,
	"showSequenceNumbers": 0,
	"actorFontSize": 0,
	"actorFontFamily": 0,
	"actorFontWeight": 0,
	"noteFontSize": 0,
	"noteFontFamily": 0,
	"noteFontWeight": 0,
	"noteAlign": 0,
	"messageFontSize": 0,
	"messageFontFamily": 0,
	"messageFontWeight": 0,
	"wrap": 0,
	"wrapPadding": 0,
	"labelBoxWidth": 0,
	"labelBoxHeight": 0,
	"messageFont": "open",
	"noteFont": "open",
	"actorFont": "open"
};
const D_GanttDiagramConfig = {
	...D_BaseDiagramConfig,
	"titleTopMargin": 0,
	"barHeight": 0,
	"barGap": 0,
	"topPadding": 0,
	"rightPadding": 0,
	"leftPadding": 0,
	"gridLineStartPadding": 0,
	"fontSize": 0,
	"sectionFontSize": 0,
	"numberSectionStyles": 0,
	"axisFormat": 0,
	"tickInterval": 0,
	"topAxis": 0,
	"displayMode": 0,
	"weekday": 0
};
const D_JourneyDiagramConfig = {
	...D_BaseDiagramConfig,
	"diagramMarginX": 0,
	"diagramMarginY": 0,
	"leftMargin": 0,
	"maxLabelWidth": 0,
	"width": 0,
	"height": 0,
	"boxMargin": 0,
	"boxTextMargin": 0,
	"noteMargin": 0,
	"messageMargin": 0,
	"messageAlign": 0,
	"bottomMarginAdj": 0,
	"rightAngles": 0,
	"taskFontSize": 0,
	"taskFontFamily": 0,
	"taskMargin": 0,
	"activationWidth": 0,
	"textPlacement": 0,
	"actorColours": 0,
	"sectionFills": "removed",
	"sectionColours": 0,
	"titleColor": 0,
	"titleFontFamily": 0,
	"titleFontSize": 0
};
const D_TimelineDiagramConfig = {
	...D_BaseDiagramConfig,
	"diagramMarginX": 0,
	"diagramMarginY": 0,
	"leftMargin": 0,
	"width": 0,
	"height": 0,
	"padding": 0,
	"boxMargin": 0,
	"boxTextMargin": 0,
	"noteMargin": 0,
	"messageMargin": 0,
	"messageAlign": 0,
	"bottomMarginAdj": 0,
	"rightAngles": 0,
	"taskFontSize": 0,
	"taskFontFamily": 0,
	"taskMargin": 0,
	"activationWidth": 0,
	"textPlacement": 0,
	"actorColours": 0,
	"sectionFills": "removed",
	"sectionColours": 0,
	"disableMulticolor": 0
};
const D_ClassDiagramConfig = {
	...D_BaseDiagramConfig,
	"curve": 0,
	"groupTitlePosition": 0,
	"titleTopMargin": 0,
	"arrowMarkerAbsolute": 0,
	"dividerMargin": 0,
	"padding": 0,
	"textHeight": 0,
	"nodeSpacing": 0,
	"rankSpacing": 0,
	"diagramPadding": 0,
	"htmlLabels": "removed",
	"hideEmptyMembersBox": 0,
	"hierarchicalNamespaces": 0
};
const D_StateDiagramConfig = {
	...D_BaseDiagramConfig,
	"wrappingWidth": 0,
	"minNodeWidth": 0,
	"curve": 0,
	"groupTitlePosition": 0,
	"titleTopMargin": 0,
	"arrowMarkerAbsolute": 0,
	"dividerMargin": 0,
	"sizeUnit": 0,
	"padding": 0,
	"textHeight": 0,
	"titleShift": 0,
	"noteMargin": 0,
	"nodeSpacing": 0,
	"rankSpacing": 0,
	"forkWidth": 0,
	"forkHeight": 0,
	"miniPadding": 0,
	"fontSizeFactor": 0,
	"fontSize": 0,
	"labelHeight": 0,
	"edgeLengthFactor": 0,
	"compositTitleSize": 0,
	"radius": 0
};
const D_ErDiagramConfig = {
	...D_BaseDiagramConfig,
	"titleTopMargin": 0,
	"diagramPadding": 0,
	"layoutDirection": 0,
	"minEntityWidth": 0,
	"minEntityHeight": 0,
	"entityPadding": 0,
	"wrappingWidth": 0,
	"nodeSpacing": 0,
	"rankSpacing": 0,
	"stroke": 0,
	"fill": 0,
	"fontSize": 0,
	"groupTitlePosition": 0
};
const D_PieDiagramConfig = {
	...D_BaseDiagramConfig,
	"textPosition": 0,
	"donutHole": 0,
	"legendPosition": 0,
	"highlightSlice": 0
};
const D_QuadrantChartConfig = {
	...D_BaseDiagramConfig,
	"chartWidth": 0,
	"chartHeight": 0,
	"titleFontSize": 0,
	"titlePadding": 0,
	"quadrantPadding": 0,
	"xAxisLabelPadding": 0,
	"yAxisLabelPadding": 0,
	"xAxisLabelFontSize": 0,
	"yAxisLabelFontSize": 0,
	"quadrantLabelFontSize": 0,
	"quadrantTextTopPadding": 0,
	"pointTextPadding": 0,
	"pointLabelFontSize": 0,
	"pointRadius": 0,
	"xAxisPosition": 0,
	"yAxisPosition": 0,
	"quadrantInternalBorderStrokeWidth": 0,
	"quadrantExternalBorderStrokeWidth": 0
};
const D_XYChartAxisConfig = {
	"$ref": 0,
	"showLabel": 0,
	"labelFontSize": 0,
	"labelPadding": 0,
	"showTitle": 0,
	"titleFontSize": 0,
	"titlePadding": 0,
	"showTick": 0,
	"tickLength": 0,
	"tickWidth": 0,
	"showAxisLine": 0,
	"axisLineWidth": 0,
	"labelRotation": 0
};
const D_XYChartConfig = {
	...D_BaseDiagramConfig,
	"width": 0,
	"height": 0,
	"titleFontSize": 0,
	"titlePadding": 0,
	"showDataLabel": 0,
	"showDataLabelOutsideBar": 0,
	"showTitle": 0,
	"showLegend": 0,
	"legendFontSize": 0,
	"legendPadding": 0,
	"xAxis": D_XYChartAxisConfig,
	"yAxis": D_XYChartAxisConfig,
	"chartOrientation": "open",
	"plotReservedSpacePercent": 0
};
const D_RequirementDiagramConfig = {
	...D_BaseDiagramConfig,
	"rect_fill": 0,
	"text_color": 0,
	"rect_border_size": 0,
	"rect_border_color": 0,
	"rect_min_width": 0,
	"rect_min_height": 0,
	"curve": 0,
	"fontSize": 0,
	"rect_padding": 0,
	"line_height": 0
};
const D_ArchitectureDiagramConfig = {
	...D_BaseDiagramConfig,
	"padding": 0,
	"iconSize": 0,
	"fontSize": 0,
	"randomize": 0,
	"nodeSeparation": 0,
	"idealEdgeLengthMultiplier": 0,
	"edgeElasticity": 0,
	"numIter": 0,
	"seed": 0
};
const D_MindmapDiagramConfig = {
	...D_BaseDiagramConfig,
	"colorBy": 0,
	"padding": 0,
	"maxNodeWidth": 0,
	"layoutAlgorithm": 0
};
const D_IshikawaDiagramConfig = {
	...D_BaseDiagramConfig,
	"diagramPadding": 0
};
const D_TreemapDiagramConfig = {
	...D_BaseDiagramConfig,
	"padding": 0,
	"diagramPadding": 0,
	"showValues": 0,
	"nodeWidth": 0,
	"nodeHeight": 0,
	"borderWidth": 0,
	"valueFontSize": 0,
	"labelFontSize": 0,
	"valueFormat": 0
};
const D_KanbanDiagramConfig = {
	...D_BaseDiagramConfig,
	"padding": 0,
	"sectionWidth": 0,
	"ticketBaseUrl": 0
};
const D_NodeLabel = {
	"width": 0,
	"height": 0,
	"x": 0,
	"y": 0
};
/** Every config key the schema declares, for unknown-key and removed-key warnings. */
const KEY_TREE = {
	"theme": 0,
	"themeVariables": "open",
	"themeCSS": "removed",
	"look": 0,
	"layout": 0,
	"lineHops": 0,
	"curve": 0,
	"groupTitlePosition": 0,
	"maxTextSize": 0,
	"maxEdges": 0,
	"ascii": {
		"charset": 0,
		"padding": 0,
		"maxWidth": 0
	},
	"darkMode": 0,
	"htmlLabels": "removed",
	"imageLabels": 0,
	"fontFamily": 0,
	"altFontFamily": 0,
	"logLevel": 0,
	"securityLevel": 0,
	"startOnLoad": 0,
	"arrowMarkerAbsolute": 0,
	"secure": 0,
	"legacyMathML": 0,
	"forceLegacyMathML": 0,
	"deterministicIds": 0,
	"deterministicIDSeed": 0,
	"flowchart": D_FlowchartDiagramConfig,
	"swimlane": D_SwimlaneDiagramConfig,
	"agentflow": D_AgentflowDiagramConfig,
	"sequence": D_SequenceDiagramConfig,
	"gantt": D_GanttDiagramConfig,
	"journey": D_JourneyDiagramConfig,
	"timeline": D_TimelineDiagramConfig,
	"class": D_ClassDiagramConfig,
	"state": D_StateDiagramConfig,
	"er": D_ErDiagramConfig,
	"pie": D_PieDiagramConfig,
	"quadrantChart": D_QuadrantChartConfig,
	"xyChart": D_XYChartConfig,
	"requirement": D_RequirementDiagramConfig,
	"architecture": D_ArchitectureDiagramConfig,
	"mindmap": D_MindmapDiagramConfig,
	"ishikawa": D_IshikawaDiagramConfig,
	"treemap": D_TreemapDiagramConfig,
	"kanban": D_KanbanDiagramConfig,
	"gitGraph": {
		...D_BaseDiagramConfig,
		"titleTopMargin": 0,
		"diagramPadding": 0,
		"nodeLabel": { ...D_NodeLabel },
		"mainBranchName": 0,
		"mainBranchOrder": 0,
		"showCommitLabel": 0,
		"showBranches": 0,
		"rotateCommitLabel": 0,
		"parallelCommits": 0,
		"arrowMarkerAbsolute": 0
	},
	"c4": {
		...D_BaseDiagramConfig,
		"diagramMarginX": 0,
		"diagramMarginY": 0,
		"c4ShapeMargin": 0,
		"c4ShapePadding": 0,
		"width": 0,
		"height": 0,
		"boxMargin": 0,
		"c4ShapeInRow": 0,
		"nextLinePaddingX": 0,
		"c4BoundaryInRow": 0,
		"personFontSize": 0,
		"personFontFamily": 0,
		"personFontWeight": 0,
		"external_personFontSize": 0,
		"external_personFontFamily": 0,
		"external_personFontWeight": 0,
		"systemFontSize": 0,
		"systemFontFamily": 0,
		"systemFontWeight": 0,
		"external_systemFontSize": 0,
		"external_systemFontFamily": 0,
		"external_systemFontWeight": 0,
		"system_dbFontSize": 0,
		"system_dbFontFamily": 0,
		"system_dbFontWeight": 0,
		"external_system_dbFontSize": 0,
		"external_system_dbFontFamily": 0,
		"external_system_dbFontWeight": 0,
		"system_queueFontSize": 0,
		"system_queueFontFamily": 0,
		"system_queueFontWeight": 0,
		"external_system_queueFontSize": 0,
		"external_system_queueFontFamily": 0,
		"external_system_queueFontWeight": 0,
		"boundaryFontSize": 0,
		"boundaryFontFamily": 0,
		"boundaryFontWeight": 0,
		"messageFontSize": 0,
		"messageFontFamily": 0,
		"messageFontWeight": 0,
		"containerFontSize": 0,
		"containerFontFamily": 0,
		"containerFontWeight": 0,
		"external_containerFontSize": 0,
		"external_containerFontFamily": 0,
		"external_containerFontWeight": 0,
		"container_dbFontSize": 0,
		"container_dbFontFamily": 0,
		"container_dbFontWeight": 0,
		"external_container_dbFontSize": 0,
		"external_container_dbFontFamily": 0,
		"external_container_dbFontWeight": 0,
		"container_queueFontSize": 0,
		"container_queueFontFamily": 0,
		"container_queueFontWeight": 0,
		"external_container_queueFontSize": 0,
		"external_container_queueFontFamily": 0,
		"external_container_queueFontWeight": 0,
		"componentFontSize": 0,
		"componentFontFamily": 0,
		"componentFontWeight": 0,
		"external_componentFontSize": 0,
		"external_componentFontFamily": 0,
		"external_componentFontWeight": 0,
		"component_dbFontSize": 0,
		"component_dbFontFamily": 0,
		"component_dbFontWeight": 0,
		"external_component_dbFontSize": 0,
		"external_component_dbFontFamily": 0,
		"external_component_dbFontWeight": 0,
		"component_queueFontSize": 0,
		"component_queueFontFamily": 0,
		"component_queueFontWeight": 0,
		"external_component_queueFontSize": 0,
		"external_component_queueFontFamily": 0,
		"external_component_queueFontWeight": 0,
		"wrap": 0,
		"wrapPadding": 0,
		"person_bg_color": 0,
		"person_border_color": 0,
		"external_person_bg_color": 0,
		"external_person_border_color": 0,
		"system_bg_color": 0,
		"system_border_color": 0,
		"system_db_bg_color": 0,
		"system_db_border_color": 0,
		"system_queue_bg_color": 0,
		"system_queue_border_color": 0,
		"external_system_bg_color": 0,
		"external_system_border_color": 0,
		"external_system_db_bg_color": 0,
		"external_system_db_border_color": 0,
		"external_system_queue_bg_color": 0,
		"external_system_queue_border_color": 0,
		"container_bg_color": 0,
		"container_border_color": 0,
		"container_db_bg_color": 0,
		"container_db_border_color": 0,
		"container_queue_bg_color": 0,
		"container_queue_border_color": 0,
		"external_container_bg_color": 0,
		"external_container_border_color": 0,
		"external_container_db_bg_color": 0,
		"external_container_db_border_color": 0,
		"external_container_queue_bg_color": 0,
		"external_container_queue_border_color": 0,
		"component_bg_color": 0,
		"component_border_color": 0,
		"component_db_bg_color": 0,
		"component_db_border_color": 0,
		"component_queue_bg_color": 0,
		"component_queue_border_color": 0,
		"external_component_bg_color": 0,
		"external_component_border_color": 0,
		"external_component_db_bg_color": 0,
		"external_component_db_border_color": 0,
		"external_component_queue_bg_color": 0,
		"external_component_queue_border_color": 0,
		"personFont": "open",
		"external_personFont": "open",
		"systemFont": "open",
		"external_systemFont": "open",
		"system_dbFont": "open",
		"external_system_dbFont": "open",
		"system_queueFont": "open",
		"external_system_queueFont": "open",
		"containerFont": "open",
		"external_containerFont": "open",
		"container_dbFont": "open",
		"external_container_dbFont": "open",
		"container_queueFont": "open",
		"external_container_queueFont": "open",
		"componentFont": "open",
		"external_componentFont": "open",
		"component_dbFont": "open",
		"external_component_dbFont": "open",
		"component_queueFont": "open",
		"external_component_queueFont": "open",
		"boundaryFont": "open",
		"messageFont": "open"
	},
	"c4beta": {
		...D_BaseDiagramConfig,
		"diagramPadding": 0,
		"showStereotypes": 0,
		"hideStereotypes": 0,
		"personWrappingWidth": 0
	},
	"sankey": {
		...D_BaseDiagramConfig,
		"width": 0,
		"height": 0,
		"linkColor": "open",
		"nodeAlignment": 0,
		"showValues": 0,
		"prefix": 0,
		"suffix": 0,
		"nodeWidth": 0,
		"nodePadding": 0,
		"labelStyle": 0,
		"nodeColors": "open"
	},
	"packet": {
		...D_BaseDiagramConfig,
		"rowHeight": 0,
		"bitWidth": 0,
		"bitsPerRow": 0,
		"showBits": 0,
		"bitOrder": 0,
		"paddingX": 0,
		"paddingY": 0
	},
	"block": {
		...D_BaseDiagramConfig,
		"padding": 0
	},
	"eventmodeling": {
		...D_BaseDiagramConfig,
		"padding": 0,
		"curve": 0,
		"rowHeight": 0
	},
	"treeView": {
		...D_BaseDiagramConfig,
		"rowIndent": 0,
		"paddingX": 0,
		"paddingY": 0,
		"lineThickness": 0,
		"showIcons": 0,
		"defaultIconPack": 0,
		"filenameIcons": "open",
		"extensionIcons": "open"
	},
	"radar": {
		...D_BaseDiagramConfig,
		"width": 0,
		"height": 0,
		"marginTop": 0,
		"marginRight": 0,
		"marginBottom": 0,
		"marginLeft": 0,
		"axisScaleFactor": 0,
		"axisLabelFactor": 0,
		"curveTension": 0
	},
	"usecase": {
		...D_BaseDiagramConfig,
		"wrappingWidth": 0,
		"minNodeWidth": 0,
		"curve": 0,
		"actorFontSize": 0,
		"actorFontFamily": 0,
		"actorFontWeight": 0,
		"usecaseFontSize": 0,
		"usecaseFontFamily": 0,
		"usecaseFontWeight": 0,
		"nodeSpacing": 0,
		"rankSpacing": 0,
		"diagramPadding": 0,
		"colorScheme": 0
	},
	"venn": {
		...D_BaseDiagramConfig,
		"width": 0,
		"height": 0,
		"padding": 0,
		"useDebugLayout": 0
	},
	"wardley-beta": {
		...D_BaseDiagramConfig,
		"width": 0,
		"height": 0,
		"padding": 0,
		"nodeRadius": 0,
		"nodeLabelOffset": 0,
		"axisFontSize": 0,
		"labelFontSize": 0,
		"showGrid": 0
	},
	"cynefin": {
		...D_BaseDiagramConfig,
		"width": 0,
		"height": 0,
		"padding": 0,
		"showDomainDescriptions": 0,
		"boundaryAmplitude": 0,
		"seed": 0
	},
	"railroad": {
		...D_BaseDiagramConfig,
		"compactMode": 0,
		"padding": 0,
		"verticalSeparation": 0,
		"horizontalSeparation": 0,
		"arcRadius": 0,
		"fontSize": 0,
		"fontFamily": 0,
		"terminalFill": 0,
		"terminalStroke": 0,
		"terminalTextColor": 0,
		"nonTerminalFill": 0,
		"nonTerminalStroke": 0,
		"nonTerminalTextColor": 0,
		"lineColor": 0,
		"strokeWidth": 0,
		"markerFill": 0,
		"commentFill": 0,
		"commentStroke": 0,
		"commentTextColor": 0,
		"specialFill": 0,
		"specialStroke": 0,
		"ruleNameColor": 0,
		"showMarkers": 0,
		"markerRadius": 0
	},
	"json": {
		"maxValueWidth": 0,
		"collapseDepth": 0,
		"useMaxWidth": 0
	},
	"zenuml": {
		"useMaxWidth": 0,
		"mirrorActors": 0,
		"actorMargin": 0,
		"showSequenceNumbers": 0,
		"markdownAlwaysOn": 0
	},
	"dompurifyConfig": "removed",
	"wrap": 0,
	"fontSize": 0,
	"markdownAutoWrap": 0,
	"markdownAlwaysOn": 0,
	"suppressErrorRendering": 0
};
/** What a removed or moved key turned into, by dotted path. */
const KEY_NOTES = {
	"themeCSS": {
		"status": "removed",
		"since": "13.0.0",
		"reason": "v13 output carries no author stylesheet (R-SEC-2).",
		"replacement": "`themeVariables`, or `--mermaid-*` CSS variables set by the host page"
	},
	"htmlLabels": {
		"status": "removed",
		"since": "13.0.0",
		"reason": "Core draws labels as SVG text only (D5).",
		"replacement": "the HTML labels plugin, which reads the key as `html.labels` (D694, D696)"
	},
	"flowchart.htmlLabels": {
		"status": "removed",
		"since": "13.0.0",
		"reason": "Core draws labels as SVG text only (D5).",
		"replacement": "the HTML labels plugin, which reads the key as `html.labels` (D694, D696)"
	},
	"journey.sectionFills": {
		"status": "removed",
		"since": "13.0.0",
		"reason": "v12's theme rules hid it.",
		"replacement": "`fillType<n>`, n 0 to 7"
	},
	"timeline.sectionFills": {
		"status": "removed",
		"since": "13.0.0",
		"reason": "v12 never read it.",
		"replacement": "`cScale<n>`, `mainBkg` or `borderColorArray` by theme"
	},
	"class.htmlLabels": {
		"status": "removed",
		"since": "13.0.0",
		"reason": "Core draws labels as SVG text only (D5).",
		"replacement": "the HTML labels plugin, which reads the key as `html.labels` (D694, D696)"
	},
	"dompurifyConfig": {
		"status": "removed",
		"since": "13.0.0",
		"reason": "v13 has no HTML sanitizer: output is safe by construction (R-SEC-1).",
		"replacement": "none"
	}
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/config/secure.js
/** Keys only the integrator sets (R-SEC-5, R-SEC-6). */
/**
* Keys diagram text can never set, whatever `secure` says (R-SEC-5, R-SEC-6, DESIGN §9):
* v12's default `secure` list plus v13's integrator options. Some of these are render
* options rather than schema keys; they are listed so diagram text naming them is
* reported as a secure-key attempt rather than an unknown key.
*/
const INTEGRATOR_ONLY_KEYS = Object.freeze([
	"secure",
	"securityLevel",
	"startOnLoad",
	"maxTextSize",
	"maxEdges",
	"suppressErrorRendering",
	"limits",
	"measurer",
	"deterministic",
	"idPrefix",
	"output",
	"linkSchemes",
	"imageLabels"
]);
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/config/fragment.js
/**
* Plugin config fragments (D153, D177, DESIGN §12.1): a plugin's own config keys with their
* defaults, its theme variables, and the legacy keys that alias to its own. Core adds the
* fragments of the registered plugins to the validator, so their keys are known only while
* the plugin is registered. Core never names a plugin: the fragment carries everything.
*/
const CORE_KEYS = new Set(Object.keys(KEY_TREE));
const SECURE = new Set(INTEGRATOR_ONLY_KEYS);
const RE_KEY = /^[A-Za-z_$][\w$-]*$/;
const POLLUTION = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
const isObject = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
function checkTree(tree, at, id) {
	if (tree === 0 || tree === "open" || tree === "removed" || tree === "moved") return;
	if (!isObject(tree)) throw new TypeError(`Config fragment "${id}": bad key tree at "${at}"`);
	for (const [k, child] of Object.entries(tree)) {
		if (POLLUTION.has(k)) throw new TypeError(`Config fragment "${id}": key "${k}" is not allowed`);
		checkTree(child, at === "" ? k : `${at}.${k}`, id);
	}
}
function checkPath(path, what, id) {
	if (!(typeof path === "string" && path.split(".").every((part) => RE_KEY.test(part) && !POLLUTION.has(part)))) throw new TypeError(`Config fragment "${id}": alias ${what} must be a dotted key path`);
}
/**
* Checks a fragment a plugin brings and returns it. Throws `TypeError` naming the problem.
* `taken` lists the theme variables core already defines.
*/
function checkFragment(value, taken = /* @__PURE__ */ new Set()) {
	if (!isObject(value) || typeof value.id !== "string" || value.id === "") throw new TypeError("A config fragment needs a non-empty string id");
	const id = value.id;
	if (!isObject(value.keys)) throw new TypeError(`Config fragment "${id}": keys must be an object`);
	checkTree(value.keys, "", id);
	for (const key of Object.keys(value.keys)) if (CORE_KEYS.has(key)) throw new TypeError(`Config fragment "${id}": "${key}" is a core config key`);
	if (value.defaults !== void 0 && !isObject(value.defaults)) throw new TypeError(`Config fragment "${id}": defaults must be an object`);
	for (const key of Object.keys(value.defaults ?? {})) if (!Object.hasOwn(value.keys, key)) throw new TypeError(`Config fragment "${id}": default "${key}" is not one of its keys`);
	if (value.aliases !== void 0) {
		if (!Array.isArray(value.aliases)) throw new TypeError(`Config fragment "${id}": aliases must be an array`);
		for (const a of value.aliases) {
			if (!isObject(a)) throw new TypeError(`Config fragment "${id}": an alias must be an object`);
			checkPath(a.from, "\"from\"", id);
			checkPath(a.to, "\"to\"", id);
			for (const path of [a.from, a.to]) {
				const head = path.split(".")[0];
				if (SECURE.has(head)) throw new TypeError(`Config fragment "${id}": no alias of "${head}", the integrator's key`);
			}
		}
	}
	if (value.themeVariables !== void 0) {
		if (!isObject(value.themeVariables)) throw new TypeError(`Config fragment "${id}": themeVariables must be an object`);
		for (const [name, rule] of Object.entries(value.themeVariables)) {
			if (typeof rule !== "string") throw new TypeError(`Config fragment "${id}": theme variable "${name}" needs a string`);
			if (taken.has(name) || POLLUTION.has(name)) throw new TypeError(`Config fragment "${id}": theme variable "${name}" is core's; name the plugin's own`);
		}
	}
	return value;
}
/** `tree` with each fragment's keys merged in (objects merge; a fragment's leaf wins). */
function withFragments(tree, fragments) {
	const merged = (a, b) => {
		if (typeof a !== "object" || typeof b !== "object") return b;
		const out = { ...a };
		for (const [k, v] of Object.entries(b)) out[k] = merged(out[k], v);
		return out;
	};
	const out = { ...tree };
	for (const f of fragments) for (const [k, v] of Object.entries(f.keys)) out[k] = merged(out[k], v);
	return out;
}
/**
* Applies the aliases to one config source: returns a copy with each aliased `from` moved to
* its `to`, or `input` itself when no alias applies.
*/
function applyAliases(input, aliases, keep = false) {
	let out;
	for (const a of aliases) {
		const from = a.from.split(".");
		const v = get(out ?? input, from);
		if (v === void 0 || a.when !== void 0 && v !== a.when) continue;
		out ??= copy(input);
		if (!keep) remove(out, from);
		assignAlias(out, a, v);
	}
	return out ?? input;
}
function assignAlias(out, a, v) {
	const to = a.to.split(".");
	if (get(out, to) !== void 0) return;
	const next = a.value === void 0 ? v : a.value;
	set(out, to, isObject(next) ? copy(next) : next);
}
function get(obj, path) {
	let at = obj;
	for (const p of path) {
		if (!isObject(at) || !Object.hasOwn(at, p)) return void 0;
		at = at[p];
	}
	return at;
}
function copy(obj) {
	const out = {};
	for (const [k, v] of Object.entries(obj)) if (!POLLUTION.has(k)) out[k] = isObject(v) ? copy(v) : v;
	return out;
}
function remove(obj, path) {
	let at = obj;
	for (const p of path.slice(0, -1)) {
		const next = at[p];
		if (!isObject(next)) return;
		at = next;
	}
	delete at[path[path.length - 1]];
}
function set(obj, path, value) {
	let at = obj;
	for (const p of path.slice(0, -1)) {
		const next = at[p];
		at = at[p] = isObject(next) ? next : {};
	}
	at[path[path.length - 1]] = value;
}
function aliasSecured(a, covered, secure, initialize) {
	if (covered.has(a.from)) return true;
	if (!initialize) return false;
	const from = a.from.split(".");
	return secure.has(from[0]) && get(initialize, from) !== void 0;
}
/**
* Adds each alias's target top-level key to `secure` when `secure` names its `from` path
* (e.g. `htmlLabels` → `html`) or names the section of an alias `initialize` set
* (e.g. `initialize({ flowchart: { htmlLabels: false }, secure: ['flowchart'] })`).
*/
function expandSecure(secure, aliases, initialize) {
	if (aliases.length === 0) return;
	const init = initialize ? applyAliases(initialize, aliases, true) : void 0;
	const covered = new Set(secure);
	let added = true;
	while (added) {
		added = false;
		for (const a of aliases) {
			const to = a.to.split(".")[0];
			if (secure.has(to) && covered.has(a.to) || !aliasSecured(a, covered, secure, init)) continue;
			covered.add(a.to);
			covered.add(to);
			secure.add(to);
			added = true;
		}
	}
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/hops/hops.js
/**
* Line hops (D537, #78): where two edges cross, the one that gives way draws a small arc (`arc`)
* or a break (`gap`). Moved from the ELK plugin's hop module (itself v12 develop's
* `lineJump.ts`): a pure function over the path data of edges drawn in one coordinate frame.
*
* Crossings are looked for on straight `L` runs only: a corner (`A`, `Q`) or a curve (`C`) is
* drawn off its route points, so a crossing found there would be somewhere the stroke is not
* (v12 skips smoothed curves and rounded corners for the same reason). Unlike v12, the corners
* of an edge that hops keep their rounding: only the run that carries the hop is split. Also
* unlike v12, crossings too close for a hop each share one merged hop instead of drawing none
* (D650, #793).
*/
/** The arc's radius. Fixed, as in v12: a hop reads as one because every hop is the same size. */
const JUMP_RADIUS = 6;
/** Straight run kept between a hop and the end of its run, so it never touches a corner. */
const CORNER_JUMP_CLEARANCE = 2;
/** A hop squeezed below this share of the radius is not drawn: it would not clear the stroke. */
const MIN_USEFUL_RADIUS_RATIO = .6;
/** Crossings at a segment's very end are joins, not crossings. */
const ENDPOINT_EPSILON = 1e-6;
const ARITY = {
	M: 2,
	L: 2,
	C: 6,
	Q: 4,
	A: 7,
	Z: 0
};
/** The commands of `d`, or undefined for anything but absolute M, L, C, Q, A and Z. */
function parsePath(d) {
	const tokens = d.match(/[A-Za-z]|-?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/g) ?? [];
	const out = [];
	let i = 0;
	while (i < tokens.length) {
		const op = tokens[i++];
		if (!(op in ARITY)) return void 0;
		const n = ARITY[op];
		const args = tokens.slice(i, i + n).map(Number);
		if (args.length !== n || args.some((a) => !Number.isFinite(a))) return void 0;
		i += n;
		out.push({
			op,
			args
		});
	}
	return out.length > 0 && out[0].op === "M" ? out : void 0;
}
function runsOf(edge, commands) {
	const runs = [];
	let at = {
		x: 0,
		y: 0
	};
	let start = at;
	commands.forEach((c, index) => {
		if (c.op === "Z") {
			at = start;
			return;
		}
		const end = {
			x: c.args[c.args.length - 2],
			y: c.args[c.args.length - 1]
		};
		if (c.op === "L") runs.push({
			edge,
			index,
			a: at,
			b: end
		});
		if (c.op === "M") start = end;
		at = end;
	});
	return runs;
}
/** Where two runs cross inside both, with each one's parameter; null for joins and parallels. */
function crossing(a, b) {
	const dxA = a.b.x - a.a.x;
	const dyA = a.b.y - a.a.y;
	const dxB = b.b.x - b.a.x;
	const dyB = b.b.y - b.a.y;
	const denom = dxA * dyB - dyA * dxB;
	if (denom === 0) return null;
	const dx = b.a.x - a.a.x;
	const dy = b.a.y - a.a.y;
	const tA = (dx * dyB - dy * dxB) / denom;
	const tB = (dx * dyA - dy * dxA) / denom;
	if (tA <= ENDPOINT_EPSILON || tA >= .999999 || tB <= ENDPOINT_EPSILON || tB >= .999999) return null;
	return {
		point: {
			x: a.a.x + tA * dxA,
			y: a.a.y + tA * dyA
		},
		tA,
		tB
	};
}
const horizontal = (r) => Math.abs(r.b.x - r.a.x) >= Math.abs(r.b.y - r.a.y);
/**
* Which edge gives way at each crossing, per edge and command (v12 `findEdgeIntersections`):
* of a horizontal and a vertical run, the horizontal one hops; otherwise the later edge does.
*/
function hopsOf(lines) {
	const runs = lines.map((commands, edge) => commands ? runsOf(edge, commands) : []);
	const out = /* @__PURE__ */ new Map();
	const add = (run, t, point) => {
		const byCommand = out.get(run.edge) ?? /* @__PURE__ */ new Map();
		out.set(run.edge, byCommand);
		const list = byCommand.get(run.index) ?? [];
		byCommand.set(run.index, list);
		list.push({
			d: t * Math.hypot(run.b.x - run.a.x, run.b.y - run.a.y),
			point,
			r: JUMP_RADIUS
		});
	};
	const between = (first, later) => {
		for (const a of first) for (const b of later) {
			const hit = crossing(a, b);
			if (!hit) continue;
			if (horizontal(a) !== horizontal(b) && horizontal(a)) add(a, hit.tA, hit.point);
			else add(b, hit.tB, hit.point);
		}
	};
	for (let i = 0; i < runs.length; i++) for (let j = i + 1; j < runs.length; j++) between(runs[i], runs[j]);
	return out;
}
/** The hops of one run that are worth drawing, each with the radius it has room for. */
function fitted(hops, length) {
	const min = JUMP_RADIUS * MIN_USEFUL_RADIUS_RATIO;
	const list = [...hops].sort((a, b) => a.d - b.d).filter((h) => {
		h.r = Math.min(h.r, Math.min(h.d, length - h.d) - CORNER_JUMP_CLEARANCE);
		return h.r >= min;
	});
	const room = list.map((h) => h.r);
	for (let k = 0; k < list.length - 1; k++) {
		const gap = list[k + 1].d - list[k].d;
		if (list[k].r + list[k + 1].r > gap) {
			list[k].r = Math.min(list[k].r, gap / 2);
			list[k + 1].r = Math.min(list[k + 1].r, gap / 2);
		}
	}
	const out = [];
	for (let k = 0; k < list.length; k++) {
		const first = list[k];
		if (first.r >= min) {
			out.push(first);
			continue;
		}
		let j = k;
		while (list[j + 1] && list[j + 1].r < min) j++;
		const last = list[j];
		const before = list[k - 1];
		const after = list[j + 1];
		const r = Math.min(room[k], room[j], before ? first.d - before.d - before.r : JUMP_RADIUS, after ? after.d - last.d - after.r : JUMP_RADIUS);
		if (r >= min) out.push({
			d: (first.d + last.d) / 2,
			point: {
				x: (first.point.x + last.point.x) / 2,
				y: (first.point.y + last.point.y) / 2
			},
			r,
			w: (last.d - first.d) / 2 + r
		});
		k = j;
	}
	return out;
}
/** `commands` with the hops on their `L` runs, as path data, or undefined when none fits. */
function withHops(commands, hops, style) {
	const b = pathBuilder();
	let drawn = 0;
	let at = {
		x: 0,
		y: 0
	};
	let start = at;
	commands.forEach((c, index) => {
		const [a0, a1, a2, a3, a4, a5, a6] = c.args;
		const end = c.op === "Z" ? start : {
			x: c.args[c.args.length - 2],
			y: c.args[c.args.length - 1]
		};
		if (c.op === "L") {
			const length = Math.hypot(end.x - at.x, end.y - at.y);
			const ux = (end.x - at.x) / length;
			const uy = (end.y - at.y) / length;
			const sweep = Math.abs(ux) >= Math.abs(uy) ? ux >= 0 : uy >= 0;
			for (const h of fitted(hops.get(index) ?? [], length)) {
				drawn++;
				const w = h.w ?? h.r;
				b.lineTo(h.point.x - ux * w, h.point.y - uy * w);
				const x = h.point.x + ux * w;
				const y = h.point.y + uy * w;
				const turn = w - h.r > ENDPOINT_EPSILON ? Math.atan(uy / ux) * 180 / Math.PI : 0;
				if (style === "arc") b.arcTo(w, h.r, turn, false, sweep, x, y);
				else b.moveTo(x, y);
			}
			b.lineTo(end.x, end.y);
		} else if (c.op === "M") {
			b.moveTo(a0, a1);
			start = end;
		} else if (c.op === "C") b.curveTo(a0, a1, a2, a3, a4, a5);
		else if (c.op === "Q") b.quadTo(a0, a1, a2, a3);
		else if (c.op === "A") b.arcTo(a0, a1, a2, a3 !== 0, a4 !== 0, a5, a6);
		else b.close();
		at = end;
	});
	return drawn > 0 ? b.done() : void 0;
}
/**
* The edges' lines with their hops: one entry per line of `paths` (the path data of edges drawn
* in one coordinate frame, in drawing order), the new path data where the line gives way at a
* crossing, else undefined (also when no crossing on it has room for a hop). A line that is
* not plain absolute path data neither hops nor is hopped over.
*/
function hopPaths(paths, style) {
	const lines = paths.map(parsePath);
	const out = paths.map(() => void 0);
	for (const [edge, byCommand] of hopsOf(lines)) out[edge] = withHops(lines[edge], byCommand, style);
	return out;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/hops/writer.js
/**
* The shared edge-path step for line hops (D537): every edge-drawing diagram draws its edge lines
* through `SvgWriter.outline('edge', 'path', …)` (D302), or `SvgWriter.plainEdge` where they are
* never sketched (#655), so hops are found there, for every diagram, on either writer backing. A
* hop on an early edge can depend on a later one, so the step writes everything through at once
* and only notes each edge line's path data; `finish` then puts the hopped path data in the
* finished markup, in place of the lines that give way.
* Hops never need the tree writer: a render without hops never gets here.
*/
/** Shifts `d` so its initial point is at `(0, 0)`, matching `<animateMotion path="...">`. */
function toOriginPath(d) {
	const commands = parsePath(d);
	if (!commands) return d;
	const x0 = commands[0].args[0];
	const y0 = commands[0].args[1];
	const p = pathBuilder();
	for (const { op, args: n } of commands) if (op === "M") p.moveTo(n[0] - x0, n[1] - y0);
	else if (op === "L") p.lineTo(n[0] - x0, n[1] - y0);
	else if (op === "C") p.curveTo(n[0] - x0, n[1] - y0, n[2] - x0, n[3] - y0, n[4] - x0, n[5] - y0);
	else if (op === "Q") p.quadTo(n[0] - x0, n[1] - y0, n[2] - x0, n[3] - y0);
	else if (op === "A") p.arcTo(n[0], n[1], n[2], n[3] !== 0, n[4] !== 0, n[5] - x0, n[6] - y0);
	else p.close();
	return p.done();
}
/** Rewrites step highlight `d` and `<animateMotion path>` inside one hopped edge's `<g>`. */
function syncStepMarks(chunk, oldD, newD) {
	return chunk.replace(` d="${oldD}"`, ` d="${newD}"`).replace(/<animateMotion path="[^"]*"/, `<animateMotion path="${toOriginPath(newD)}"`);
}
/** Computes hopped path replacements grouped by coordinate frame. */
function computeHops(lines, style) {
	const hopped = /* @__PURE__ */ new Map();
	const byFrame = /* @__PURE__ */ new Map();
	for (const line of lines) {
		const list = byFrame.get(line.frame) ?? [];
		byFrame.set(line.frame, list);
		list.push(line);
	}
	for (const list of byFrame.values()) hopPaths(list.map((l) => l.d), style).forEach((d, i) => {
		if (d !== void 0) hopped.set(list[i], d);
	});
	return hopped;
}
/** Rewrites a step edge's `<g>` tail after its main `d` attribute, returning the rewritten slice and end index. */
function rewriteStepEdge(svg, after, oldD, newD) {
	const groupEnd = svg.indexOf("</g>", after);
	if (groupEnd < 0) return {
		tail: "",
		next: after
	};
	const chunk = svg.slice(after, groupEnd);
	return {
		tail: newD === void 0 ? chunk : syncStepMarks(chunk, oldD, newD),
		next: groupEnd
	};
}
/** Applies hopped edge paths (and any matching step marks inside the same `<g>`) to `svg`. */
function applyHops(svg, lines, hopped) {
	let out = "";
	let at = 0;
	for (const line of lines) {
		const written = ` d="${line.d}"`;
		const i = svg.indexOf(written, at);
		if (i < 0) continue;
		const after = i + written.length;
		const d = hopped.get(line);
		out += svg.slice(at, i) + (d === void 0 ? written : ` d="${d}"`);
		if (line.hasStep) {
			const step = rewriteStepEdge(svg, after, line.d, d);
			out += step.tail;
			at = step.next;
		} else at = after;
	}
	return out + svg.slice(at);
}
/**
* Wraps `w` so edge lines drawn in one coordinate frame hop over each other in `style`. A frame
* is the space under the nearest element with a `transform` (or the root): only lines in the
* same frame are compared, since their numbers are in the same space. Every call goes straight
* through to `w`; `finish` returns `w`'s markup with the hopped lines' new path data. A line an
* outline drawer redraws (hand-drawn) is not in the markup as written, so it keeps its own
* drawing. On the tree backing, `postRender` hooks see the lines before their hops.
*/
function hopWriter(w, style) {
	const lines = [];
	const frames = [0];
	let next = 0;
	let currentEdge;
	let edgeDepth = 0;
	const top = () => frames[frames.length - 1];
	const note = (attrs) => {
		if (typeof attrs?.d === "string") {
			const line = {
				d: attrs.d,
				frame: attrs.transform === void 0 ? top() : ++next
			};
			lines.push(line);
			currentEdge = line;
			edgeDepth = frames.length;
		}
	};
	const markStep = (tag, attrs) => {
		if (currentEdge && tag === "path" && attrs?.class === "edge-step-highlight") currentEdge.hasStep = true;
	};
	const done = (svg) => {
		if (lines.length < 2) return svg;
		const hopped = computeHops(lines, style);
		return hopped.size === 0 ? svg : applyHops(svg, lines, hopped);
	};
	return {
		open(tag, attrs) {
			markStep(tag, attrs);
			frames.push(attrs?.transform === void 0 ? top() : ++next);
			w.open(tag, attrs);
		},
		close() {
			frames.pop();
			if (frames.length < edgeDepth) currentEdge = void 0;
			w.close();
		},
		leaf(tag, attrs) {
			markStep(tag, attrs);
			w.leaf(tag, attrs);
		},
		outline(role, tag, attrs) {
			if (role === "edge" && tag === "path") note(attrs);
			w.outline(role, tag, attrs);
		},
		plainEdge(attrs) {
			note(attrs);
			w.plainEdge(attrs);
		},
		text: (content) => w.text(content),
		label: (box, x, y, attrs) => w.label(box, x, y, attrs),
		path: () => w.path(),
		styleSheet: (css) => w.styleSheet(css),
		linearGradient: (g) => w.linearGradient(g),
		embed: (svg) => w.embed(svg),
		finish: () => done(w.finish()),
		get tree() {
			return w.tree;
		}
	};
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/layout/hops/style.js
/** A value an author may give `lineHops`; anything else the resolver drops counts as unset. */
const VALUES = /* @__PURE__ */ new Set([
	false,
	true,
	"arc",
	"gap"
]);
const lineHopsOf = (o) => o?.lineHops;
const setIn = (layers, pick) => layers.some((l) => VALUES.has(lineHopsOf(pick(l))));
/**
* A render's line-hop style, or `false` for none. `section` is the config section of the engine
* that lays the render out (`elk` for `elk.stress`, `swimlane`; none for a custom layout), whose
* `lineHops` overrides the shared key; `config` holds both resolved, with their defaults.
* `layers` are the author's config layers (`initialize()`, front matter, directives), which tell
* a value the author set from a default. In order: a shared `false` the author set turns hops off
* everywhere; else the engine's key the author set; the shared key the author set; the engine's
* default; the shared default, `false` (D689; D672 had `true`).
*/
function hopStyle(config, layers, section) {
	const own = section === void 0 ? void 0 : lineHopsOf(config[section]);
	if (!own && !config.lineHops) return false;
	const shared = setIn(layers, (l) => l);
	if (shared && config.lineHops === false) return false;
	let v = own ?? config.lineHops;
	if (section !== void 0 && setIn(layers, (l) => l?.[section])) v = own;
	else if (shared) v = config.lineHops;
	if (!v) return false;
	return v === "gap" ? "gap" : "arc";
}
/**
* The draw step's writer wrapper for a render (`drawDiagram`'s `edges`), from `mermaid`'s analysis
* of it (the resolved config, the author's config layers, the plugin), or undefined when it
* draws no hops (see {@link hopStyle}). A graph diagram's layout, through the
* plugin's aliases, names the engine section (`elk` for `elk.stress`). `mermaid` imports it
* statically (D672).
*/
function lineHops({ prepared: { config }, sources, plugin }) {
	const name = String(config.layout);
	const style = hopStyle(config, sources, plugin.layoutKind === "graph" ? (plugin.layoutEngine?.aliases?.[name] ?? name).split(".")[0] : void 0);
	return style ? (w) => hopWriter(w, style) : void 0;
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/errors.js
/** Error message of `e`, whether it is an `Error` or another thrown value. */
const why = (e) => e instanceof Error ? e.message : String(e);
/** Any error as the API rejects with it: a `MermaidError`, LIMIT for a limit, else INTERNAL. */
function toMermaidError(e) {
	if (e instanceof MermaidError) return e;
	const limit = asLimitError(e);
	if (limit) return new MermaidError("LIMIT", limit.message, { cause: limit });
	return new MermaidError("INTERNAL", why(e), { cause: e });
}
/** The error for a diagram type this mermaid has no package for. */
function unsupportedDiagram(type) {
	return new MermaidError("UNSUPPORTED_DIAGRAM", `Diagram type "${type}" is not supported by this version of mermaid.`);
}
/**
* What to do when no detector knows the text (D585, D590): installing a plugin does not enable
* it, so the text may be a plugin's that the app never registered. Node also gets
* `@mermaid-js/plugin-autoload`, which reads `node_modules` and so is Node-only (D589). The npm
* build serves Node and browsers alike, so it asks at run time; a browser build compiles the
* Node clause out, which keeps the CDN core within its budget (R-PERF-8).
*/
function unregisteredPluginHint() {
	return `
To use a plugin's diagram, register it with registerPlugins${!(typeof __MERMAID_BROWSER__ !== "undefined" && __MERMAID_BROWSER__ === true) && globalThis.process?.versions?.node ? " or @mermaid-js/plugin-autoload" : ""}.`;
}
const WARNING_KEYS = [
	"path",
	"source",
	"feature",
	"shapes",
	"astIds"
];
/**
* The package a warning of core's is about, which core never names (D153, as D173), while no
* registered fragment declares the key that package owns (its own fragment, or any that takes
* the key): `@mermaid-js/plugin-hand-drawn` for `LOOK_REMOVED`, `@mermaid-js/plugin-html-labels`
* for a removed `htmlLabels` key (D700), and `@mermaid-js/mermaid-max` for missing HTML labels,
* math or icons (#1719).
*/
function hint(w, fragments, registered) {
	if (w.code.endsWith("_NOT_RENDERED")) return registered ? "" : " Use @mermaid-js/mermaid-max or see the v13 migration guide.";
	const html = w.code === "CONFIG_REMOVED_KEY" && w.path?.endsWith("htmlLabels");
	const key = html ? "html" : w.code === "LOOK_REMOVED" && "handDrawn";
	return !key || fragments.some((f) => key in f.keys) ? "" : ` For ${html ? "HTML labels" : key}, register @mermaid-js/plugin-${html ? "html-labels" : "hand-drawn"}.`;
}
/**
* A deep copy of a warning with only the `Warning` keys (`range`, `related`, `shapes`, `astIds`
* copied so callers cannot mutate cached analyses).
*/
function cloneWarning(w) {
	const out = {
		code: w.code,
		message: w.message
	};
	if (w.range !== void 0) out.range = {
		start: w.range.start,
		end: w.range.end
	};
	if (w.related !== void 0) out.related = w.related.map((r) => ({
		message: r.message,
		range: {
			start: r.range.start,
			end: r.range.end
		}
	}));
	for (const k of WARNING_KEYS) {
		const v = w[k];
		if (v !== void 0) out[k] = Array.isArray(v) ? [...v] : v;
	}
	return out;
}
/**
* A copy of a warning with only the `Warning` keys (text output adds `feature`, `shapes`, `astIds`),
* its message ending with the package it is about ({@link hint}).
*/
const toWarning = (w, fragments, registered) => {
	const suffix = hint(w, fragments, registered);
	return cloneWarning(suffix ? {
		...w,
		message: w.message + suffix
	} : w);
};
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/plugin-kind.js
/**
* What kind of plugin a `registerPlugins` input is (D920): its `kind` tag, else its members.
*/
/**
* Members only a diagram has: an untagged plugin with any of them is checked as a diagram. A
* `loader` makes a lazy diagram or a layout, which `kindOf` tells apart first.
*/
const DIAGRAM_MEMBERS = [
	"detector",
	"parse",
	"render",
	"layoutKind"
];
/**
* A plugin's kind (D920): its `kind` tag, else its members. An untagged plugin with any diagram
* member is a diagram, so `checkDiagram` names what it lacks instead of it passing as an
* extension that never runs.
*/
function kindOf(def) {
	if ("manifest" in def) return "manifest";
	const tag = def.kind;
	if (tag !== void 0) return taggedKind(def, tag);
	if ("loader" in def) return "name" in def && !("id" in def) ? "layout" : "lazy";
	return DIAGRAM_MEMBERS.some((m) => m in def) ? "plugin" : "extension";
}
function taggedKind(def, tag) {
	if (tag === "extension" || tag === "layout") return tag;
	if (tag === "diagram") return "loader" in def ? "lazy" : "plugin";
	throw new TypeError(`Unknown plugin kind ${JSON.stringify(tag)}`);
}
/**
* `registerExternalDiagrams` (D920): throws for a plugin that is not a diagram, naming it by its
* id or name, before any registers.
*/
function refuseNonDiagrams(defs) {
	for (const def of defs) {
		const kind = kindOf(def);
		const m = kind === "manifest" ? readManifest(def.manifest) : void 0;
		if (m ? m.plugin === "diagram" : kind !== "extension" && kind !== "layout") continue;
		const d = m ?? def;
		throw new TypeError(`"${d.id ?? d.name ?? d.names?.[0] ?? m?.plugin ?? kind}" is not a diagram: register it with registerPlugins`);
	}
}
/** Throws unless each of `members` is a function of `p`, which `what` names. */
function needs(what, p, members) {
	for (const m of members) if (typeof p[m] !== "function") throw new TypeError(`${what}: ${m} must be a function`);
}
/** Throws unless `l` has a non-empty string name and a loader function. */
function checkLayout(l) {
	if (typeof l.name !== "string" || l.name === "") throw new TypeError("A layout loader needs a non-empty string name");
	needs(`Layout "${l.name}"`, l, ["loader"]);
}
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/registry.js
/**
* The diagram and layout registry (DESIGN §12, R-PLUG-6, R-LAYOUT-2). One instance per
* `mermaid` API object; nothing here is module-level state.
*/
/** The id of an extension (given, or by manifest) without loading it; else undefined. */
function extensionIdOf(def) {
	try {
		const kind = kindOf(def);
		if (kind === "extension") return def.id;
		if (kind !== "manifest") return void 0;
		const manifest = readManifest(def.manifest);
		return manifest.plugin === "extension" ? manifest.id : void 0;
	} catch {
		return;
	}
}
/** Names the built-in engine answers to silently (DESIGN §6.1): `layered` and v12's `dagre`. */
const FIRST_PARTY_LAYOUTS = /* @__PURE__ */ new Set(["layered", "dagre"]);
const builtIn = (name) => FIRST_PARTY_LAYOUTS.has(name);
/**
* Lazy chunks loaded under a layout name that are no engine: flowchart's lane part, the one
* part `layoutParts` may name (`layoutPart`, first-party only, #651). Never a `layout` (`find`),
* and no loader replaces them (`registerLayouts`; discovery refuses every `LAZY_LAYOUTS` name).
*/
const NOT_ENGINES = /* @__PURE__ */ new Set(["flowchartLanes"]);
/**
* First-party engines loaded on first use (D280, D284), each its own chunk outside core's
* closure (R-PERF-8). A diagram reaches one only when it is its `layoutEngine.default` (D285),
* unless a loader of the same name is registered or the engine is in `PEER_LAYOUTS`.
*/
const LAZY_LAYOUTS = /* @__PURE__ */ new Map([
	["tree", () => import("./tree-501c2ac6.js").then((m) => m.tree)],
	["compass", () => import("./compass-c2afd9e1.js").then((m) => m.compass)],
	["swimlane", () => import("./swimlane-dd770d5d.js")]
]);
/**
* Lazy first-party engines that are peers of `layered` (D327, D502, D535): any graph
* diagram may select one with `layout`, mindmap included, so D285's gate does not apply to them.
* Only `tree` itself keeps the gate: a diagram reaches it only when it is its
* `layoutEngine.default`.
*/
const PEER_LAYOUTS = /* @__PURE__ */ new Set(["compass", "swimlane"]);
/** The engine a render asks for: `layout`, through the diagram's aliases (D284). */
function layoutName(config, plugin) {
	const name = String(config.layout ?? "layered");
	const aliases = plugin.layoutEngine?.aliases;
	return aliases && Object.hasOwn(aliases, name) ? aliases[name] : name;
}
/**
* v12's ELK names, `elk` and `elk.<algorithm>` (D171). Without an ELK engine registered they draw
* with the built-in engine and warn `ELK_NOT_INSTALLED` (D173). Core never names the package.
*/
/** `elk` or `elk.<anything>`: a name only an ELK layout plugin lays out (D171, D173). */
const isElkName = (name) => name === "elk" || name.startsWith("elk.");
function checkDiagram(def, eager) {
	const p = def;
	if (typeof p.id !== "string" || p.id === "") throw new TypeError("A diagram plugin needs a non-empty string id");
	needs(`Diagram "${p.id}"`, p, eager ? [
		"detector",
		"parse",
		"render"
	] : ["detector", "loader"]);
}
/** A loaded diagram plugin: it has `parse` and `render`, and it may have a `layout` method. */
const isDiagramPlugin = (m) => typeof m.parse === "function" && typeof m.render === "function";
/** What a loader resolved to: the plugin or engine itself, or the module that exports it. */
const unwrap = (m) => typeof m === "object" && m !== null && !isDiagramPlugin(m) && ("diagram" in m || "layout" in m || "default" in m) ? m.diagram ?? m.layout ?? m.default : m;
/** Theme variables core defines: a fragment's own must not reuse them. */
const THEME_NAMES = new Set(Object.keys(THEME_VARIABLE_TABLE));
const HOOKS = [
	"postParse",
	"postLayout",
	"postRender",
	"afterMount"
];
function checkExtension(value) {
	const p = value;
	if (typeof value !== "object" || value === null || typeof p.id !== "string" || p.id === "") throw new TypeError("An extension plugin needs a non-empty string id");
	for (const h of HOOKS) if (p[h] !== void 0 && typeof p[h] !== "function") throw new TypeError(`Extension "${p.id}": ${h} must be a function`);
	if ("detector" in p) throw new TypeError(`Extension "${p.id}" must not have a detector`);
	if ("load" in p || "needs" in p) {
		if (typeof p.load !== "function") throw new TypeError(`Extension "${p.id}": load must be a function`);
		if (typeof p.needs !== "function") throw new TypeError(`Extension "${p.id}": needs must be a function`);
	}
	return value;
}
/**
* A layout loader's extension (D174) runs only on renders that layout draws, which is known only
* once the config is resolved: after parse claims are read and while inline providers, glyphs
* and resources are gathered for every render. So it may have hooks and a config fragment, never
* those (DESIGN §12.2).
*/
function checkLayoutExtension(value) {
	const p = checkExtension(value);
	if ("load" in p) throw new TypeError(`A layout extension "${p.id}" must not be lazy: register it with registerPlugins`);
	for (const key of [
		"claims",
		"inline",
		"glyphs",
		"resources"
	]) if (p[key] !== void 0) throw new TypeError(`A layout extension "${p.id}" must not have "${key}": register it with registerPlugins`);
	return p;
}
/** The order entries were handed over in, whichever finished registering first. */
const bySeq = (a, b) => a.seq - b.seq;
function validateLayoutLoaders(loaders) {
	const own = loaders.flatMap((l) => [l.config, l.extension?.config]);
	for (const f of new Set(own)) if (f !== void 0) checkFragment(f, THEME_NAMES);
	for (const l of loaders) if (l.extension !== void 0) checkLayoutExtension(l.extension);
}
/** Why a discovered layout cannot take this name, in diagnostic priority order. */
function layoutConflict(name, duplicate, owner, seq) {
	if (typeof name !== "string" || name === "") return "a layout name is empty";
	if (duplicate) return `layout "${name}" was already discovered`;
	if (FIRST_PARTY_LAYOUTS.has(name) || LAZY_LAYOUTS.has(name)) return `"${name}" is a first-party layout`;
	if (owner && owner.seq < seq) return `layout "${name}" belongs to "${owner.package}"`;
}
var Registry = class {
	/** @internal First-party rows, in v12 order (ADR-6); `slim.ts` fills unloaded slots (D925). */
	entries = [];
	/** Every first-party id and v12 type, for the collision rules (D166). */
	#firstPartyNames = /* @__PURE__ */ new Set();
	/** @internal Explicit `{ replace: true }` registrations, by the first-party id they take over; `slim.ts` checks it (D925). */
	replaced = /* @__PURE__ */ new Map();
	/** Discovered diagrams, in the order handed over; the first one with an id wins it. */
	#discovered = [];
	/** Explicit diagrams, in call order. */
	#external = [];
	/** @internal Detection order, rebuilt after each registration; `slim.ts` clears it after linking replaced slots (D925). */
	order;
	/** Discovered extensions, in the order handed over. */
	#discoveredExtensions = [];
	/** Every discovered (package, kind, id or name) seen so far, registered or not. */
	#claimed = /* @__PURE__ */ new Set();
	/** How many discovered entries were handed over so far: the next one's `seq`. */
	#handed = 0;
	/** Explicit extensions, in call order (a repeated id keeps its place). */
	#explicitExtensions = [];
	#plugins = /* @__PURE__ */ new Map();
	#loading = /* @__PURE__ */ new Map();
	#asciiHooks = /* @__PURE__ */ new Map();
	/** Private cell placement of each loaded plugin object, scoped to this registry. */
	cellLayouts = /* @__PURE__ */ new WeakMap();
	/** Explicitly registered layouts by name, with their extension (D174) and supports (D784). */
	#layoutLoaders = /* @__PURE__ */ new Map();
	/** Whether any ELK name (`elk`, `elk.*`) has a registered or discovered loader. */
	#elkRegistered = false;
	#discoveredLayouts = [];
	#layouts = /* @__PURE__ */ new Map([["layered", layered]]);
	#layoutLoading = /* @__PURE__ */ new Map();
	/** First-party drawing parts injected by `mermaid` (e.g. `flowchartLanes`, #651). */
	#lazyParts;
	#fragmentsById = /* @__PURE__ */ new Map();
	#fragmentList = [];
	#rules;
	/**
	* `firstParty`: the generated table, with loaders (`mermaid`) or without (`mermaid-base`).
	* `names`: every first-party row, for the collision rules (D166), whatever was loadable;
	* `mermaid-base` passes the full detector table.
	* `layoutParts`: first-party drawing-part loaders (e.g. `flowchartLanes` from `mermaid`).
	*/
	constructor(firstParty, names = firstParty, layoutParts) {
		this.#lazyParts = layoutParts;
		for (const e of names) {
			this.#firstPartyNames.add(e.type);
			if (e.id !== void 0) this.#firstPartyNames.add(e.id);
		}
		for (const e of firstParty) this.entries.push({
			...e,
			id: e.id,
			formats: e.formats ?? [],
			rowFormats: e.formats,
			detect: (detects) => detects((text) => e.pattern.test(text))
		});
	}
	/**
	* The config fragments of the registered plugins (D153), in registration order. The array
	* is replaced, never changed, when a fragment is added: compare it by identity.
	*/
	fragments() {
		return this.#fragmentList;
	}
	/** Checks and adds a plugin's fragment; one per id, a later one replaces it. */
	#addFragment(fragment) {
		const f = checkFragment(fragment, THEME_NAMES);
		if (this.#fragmentsById.get(f.id) === f) return;
		this.#fragmentsById.delete(f.id);
		this.#fragmentsById.set(f.id, f);
		this.#fragmentList = Object.freeze([...this.#fragmentsById.values()]);
		const rules = {};
		for (const x of this.#fragmentList) Object.assign(rules, x.themeVariables);
		this.#rules = Object.keys(rules).length > 0 ? Object.freeze(rules) : void 0;
	}
	/** The fragments' theme variables with their defaults, for `createTheme`; undefined if none. */
	themeRules() {
		return this.#rules;
	}
	/** The `{ replace: true }` plugin that took over a first-party row (by its id or its type). */
	#replacementOf(row) {
		return (row.id === void 0 ? void 0 : this.replaced.get(row.id)) ?? this.replaced.get(row.type);
	}
	/** The discovered entry `match` finds, unless an explicit one has its id. */
	#discoveredFor(match) {
		const hit = this.#discovered.find((d) => match(d.value))?.value;
		return hit && !this.#external.some((e) => e.id === hit.id) ? hit : void 0;
	}
	/** First-party (replacements in their slot), then discovered as handed over, then explicit. */
	#detectionOrder() {
		if (this.order) return this.order;
		const out = [];
		const seen = /* @__PURE__ */ new Set();
		for (const e of this.entries) {
			const r = this.#replacementOf(e);
			if (!r) out.push(e);
			else if (!seen.has(r)) out.push(r);
			if (r) seen.add(r);
		}
		const explicit = new Set(this.#external.map((e) => e.id));
		for (const { value } of this.#discovered) if (!explicit.has(value.id)) out.push(value);
		out.push(...this.#external);
		return this.order = out;
	}
	/** The v12 type of every registered entry, in detection order. */
	types() {
		return this.#detectionOrder().map((e) => e.type);
	}
	/** The diagram type of `src`, or throws `MermaidError` (v12 order; first match wins). */
	detect(src, pre, config) {
		const start = diagramStart(src, pre);
		const body = src.slice(start);
		if (body.trimStart().startsWith("---")) throw new MermaidError("SYNTAX", "Diagrams beginning with --- are not valid. If you were trying to use a YAML front-matter, please ensure that you've correctly opened and closed the YAML front-matter with un-indented `---` blocks", {
			source: src,
			offset: start,
			length: 3
		});
		if (/^\s*error\s*$/i.test(body)) return {
			type: "error",
			id: void 0
		};
		let clean;
		const cleaned = () => clean ??= detectText(src, start, pre);
		const detects = firstPartyDetects(src, start, pre);
		for (const e of this.#detectionOrder()) if (e.detect(detects, cleaned, config)) return e;
		throw new MermaidError("UNSUPPORTED_DIAGRAM", `No diagram type detected matching given configuration for text: ${body.slice(0, 200)}${unregisteredPluginHint()}`, {
			source: src,
			offset: start
		});
	}
	/**
	* A first-party type's default layout (D534), for `preload`: `elk` for `flowchart-elk`,
	* `swimlane` for `swimlane`. The type only, never a plugin id (`flowchart` must not load ELK).
	*/
	layoutOf(type) {
		return this.entries.find((x) => x.type === type)?.layout;
	}
	/** The loaded plugin for a detected type, if any. */
	plugin(id) {
		return this.#plugins.get(id);
	}
	#entryFor(typeOrId) {
		const match = (e) => e.type === typeOrId || e.id === typeOrId;
		const explicit = this.#external.find(match);
		if (explicit) return explicit;
		const first = this.entries.find((e) => e.type === typeOrId) ?? this.entries.find(match);
		if (first) return this.#replacementOf(first) ?? first;
		return this.replaced.get(typeOrId) ?? this.#discoveredFor(match);
	}
	/** Loads the plugin `id` (a plugin id or v12 type); undefined if it has no package. */
	async load(typeOrId) {
		const entry = this.#entryFor(typeOrId);
		const id = entry?.id;
		if (!entry || id === void 0 || !entry.load) return void 0;
		const have = this.#plugins.get(id);
		if (have) return have;
		let pending = this.#loading.get(id);
		if (!pending) {
			const owner = this.#entryFor(id);
			pending = entry.load().then((p) => {
				if (this.#entryFor(id) === owner) this.#plugins.set(id, p);
				return p;
			});
			this.#loading.set(id, pending);
			pending.catch(() => this.#loading.delete(id));
		}
		return pending;
	}
	/** Loads the plugin's own text hook or its lazy manifest entry (D76). */
	async loadAscii(typeOrId) {
		const entry = this.#entryFor(typeOrId);
		if (!entry?.id || entry.rowFormats?.includes("ascii") === false) return void 0;
		const slot = this.#asciiHooks.get(entry.id) ?? {};
		this.#asciiHooks.set(entry.id, slot);
		const [plugin, { loadAscii }] = await Promise.all([this.load(entry.id), import("./load-hook-6a2c65da.js")]);
		return plugin && loadAscii(plugin, entry, slot, this.cellLayouts);
	}
	/** The loaded text-output hook of plugin `id`, if any. */
	ascii(id) {
		const plugin = this.#plugins.get(id);
		if (typeof plugin?.ascii === "function") return plugin.ascii.bind(plugin);
		return this.#asciiHooks.get(id)?.hook;
	}
	formats(typeOrId) {
		const entry = this.#entryFor(typeOrId);
		if (!entry?.id) return [];
		const plugin = this.#plugins.get(entry.id);
		const all = plugin?.formats ?? entry.formats;
		const row = entry.rowFormats;
		const declared = row ? all.filter((f) => row.includes(f)) : all;
		return plugin && typeof plugin.ascii !== "function" && !entry.loadAscii ? declared.filter((f) => f !== "ascii") : declared;
	}
	/** @internal Forgets what was loaded for `id`; an eager entry is ready again at once. */
	reset(id) {
		this.order = void 0;
		this.#plugins.delete(id);
		this.#loading.delete(id);
		this.#asciiHooks.delete(id);
		const now = this.#entryFor(id);
		if (!now?.eager) return void 0;
		this.#plugins.set(id, now.eager);
		return now.eager.ascii && now.eager["@mermaid-js/core/cell-layout"] ? this.loadAscii(id) : void 0;
	}
	/** Checks one `registerPlugins` input; loads an extension's entry (its activation). */
	async #resolve(def) {
		const kind = kindOf(def);
		if (kind === "extension") return { extension: checkExtension(def) };
		if (kind === "layout") {
			checkLayout(def);
			return { layouts: [def] };
		}
		if (kind !== "manifest") return { diagram: diagramEntry(def, kind === "plugin") };
		const manifestDef = def;
		const manifest = readManifest(manifestDef.manifest);
		const activation = manifest.plugin === "extension" && manifestDef.detector === void 0 ? manifestDef.load() : void 0;
		const [module, { resolveManifest }] = await Promise.all([activation, import("./manifest-loaders-c9625dae.js")]);
		return resolveManifest(manifest, manifestDef, module, {
			diagramEntry,
			checkExtension
		});
	}
	/** Synchronously registers one eager or lazy extension (and its config fragment) in explicit order. */
	registerExtension(ext) {
		const checked = checkExtension(ext);
		if (checked.config !== void 0) this.#addFragment(checked.config);
		const at = this.#explicitExtensions.findIndex((e) => e.id === checked.id);
		if (at >= 0) this.#explicitExtensions[at] = checked;
		else this.#explicitExtensions.push(checked);
	}
	/**
	* Explicit third-party diagrams, detected after every first-party and discovered type
	* (ADR-6, D166), in call order. A first-party id or v12 type throws `TypeError` unless
	* `replace`, which puts the plugin in the slot of the first-party rows with that id or type.
	* Extensions join the hook order after the discovered ones ({@link extensions}).
	*/
	async registerExternal(defs, lazyLoad, replace = false, diagramsOnly = false) {
		const flat = defs.flat();
		if (diagramsOnly) refuseNonDiagrams(flat);
		for (const def of flat) {
			const r = await this.#resolve(def);
			if ("layouts" in r) {
				this.registerLayouts(r.layouts);
				continue;
			}
			if ("extension" in r) {
				this.registerExtension(r.extension);
				continue;
			}
			const entry = r.diagram;
			const id = entry.id;
			if (this.#firstPartyNames.has(id)) {
				if (!replace) throw new TypeError(`"${id}" is a first-party diagram id or type; pass { replace: true } to replace it`);
				this.replaced.set(id, entry);
			} else {
				const at = this.#external.findIndex((e) => e.id === id);
				if (at >= 0) this.#external[at] = entry;
				else this.#external.push(entry);
			}
			const text = this.reset(id);
			if (text) await text;
			if (!entry.eager && !lazyLoad) await this.load(id);
		}
	}
	/** Extension hook order: discovered as handed over, then explicit in call order. */
	extensions() {
		const explicit = new Set(this.#explicitExtensions.map((e) => e.id));
		return [...this.#discoveredExtensions.filter((d) => !explicit.has(d.value.id)).map((d) => d.value), ...this.#explicitExtensions];
	}
	/**
	* The discovered list: diagrams detected after first-party, in the order they were handed
	* over (the order of `list`, call after call), whichever entry finishes loading first;
	* extensions loaded now; layouts registered lazily. Never throws. Whatever cannot be used
	* gives one `PLUGIN_SKIPPED` warning naming the package: a first-party id or type, an id or
	* layout name an entry handed over earlier holds (also when that entry registers later and
	* displaces it), a repeated entry, a bad manifest, a failing extension entry. A layout
	* package loses only its offending names.
	*/
	async registerDiscovered(list) {
		const warnings = [];
		const skip = (pkg, reason) => void warnings.push({
			code: "PLUGIN_SKIPPED",
			message: `Plugin package "${pkg}" was skipped: ${reason}`,
			package: pkg
		});
		const known = this.#claimed;
		const claim = (key) => {
			if (known.has(key)) throw new TypeError("it was already discovered");
			known.add(key);
		};
		const first = this.#handed;
		this.#handed += list.length;
		const resolved = list.map((item) => {
			const { package: name, kind } = item;
			if (kind !== "plugin" || typeof name !== "string" || name === "") return void 0;
			const p = this.#resolveDiscovered(item.plugin);
			p.catch(() => void 0);
			return p;
		});
		for (const [i, item] of list.entries()) {
			const { package: name, kind } = item;
			const pkg = typeof name === "string" ? name : "";
			const from = {
				package: pkg,
				seq: first + i
			};
			try {
				if (pkg === "") throw new TypeError("it has no package name");
				if (kind !== "layout" && kind !== "plugin") throw new TypeError(`unknown kind ${JSON.stringify(kind)}`);
				if (item.kind === "layout") {
					if (typeof item.loader !== "function") throw new TypeError("its layout loader is missing");
					if (!Array.isArray(item.names) || item.names.length === 0) throw new TypeError("it names no layouts");
					const loaders = item.names.map((n) => ({
						...item,
						name: n
					}));
					this.#discoverLayouts(from, loaders, known, skip);
				} else {
					const text = this.#discoverPlugin(from, await resolved[i], claim, skip, known);
					if (text) await text;
				}
			} catch (e) {
				skip(pkg || "(unnamed)", why(e));
			}
		}
		return warnings;
	}
	/**
	* A discovered plugin, resolved; an extension whose id is registered explicitly is not
	* loaded at all (explicit beats discovered, silently, as for diagrams and layouts).
	*/
	async #resolveDiscovered(def) {
		const id = extensionIdOf(def);
		if (id !== void 0 && this.#explicitExtensions.some((e) => e.id === id)) return { explicit: id };
		return this.#resolve(def);
	}
	#placeDiscovered(list, from, kind, value, skip, beforePlace) {
		const id = value.id;
		const owner = list.find((d) => d.value.id === id);
		if (owner && owner.seq < from.seq) throw new TypeError(`${kind} "${id}" belongs to "${owner.package}"`);
		beforePlace?.();
		if (owner) skip(owner.package, `${kind} "${id}" belongs to "${from.package}"`);
		return [...list.filter((d) => d !== owner), {
			...from,
			value
		}].sort(bySeq);
	}
	#discoverPlugin(from, r, claim, skip, known) {
		const pkg = from.package;
		if ("explicit" in r) return void claim(`${pkg}\0extension\0${r.explicit}`);
		if ("layouts" in r) {
			this.#discoverLayouts(from, r.layouts, known, skip);
			return;
		}
		if ("extension" in r) {
			const id = r.extension.id;
			claim(`${pkg}\0extension\0${id}`);
			if (this.#explicitExtensions.some((e) => e.id === id)) return;
			this.#discoveredExtensions = this.#placeDiscovered(this.#discoveredExtensions, from, "extension", r.extension, skip, () => r.extension.config !== void 0 && this.#addFragment(r.extension.config));
			return;
		}
		const entry = r.diagram;
		const id = entry.id;
		claim(`${pkg}\0diagram\0${id}`);
		if (this.#firstPartyNames.has(id)) throw new TypeError(`"${id}" is a first-party diagram id or type`);
		this.#discovered = this.#placeDiscovered(this.#discovered, from, "diagram", entry, skip);
		return this.reset(id);
	}
	/**
	* One package's layouts (a seam `layout` entry or a layout manifest): each name the package
	* may take is registered lazily; its config fragment joins when at least one name does.
	* Its extension runs on renders laid out by a name it holds, unless an explicit loader of
	* that name replaces it (with its own extension or none).
	*/
	#discoverLayouts(from, loaders, known, skip) {
		const pkg = from.package;
		validateLayoutLoaders(loaders);
		for (const { name, loader, config, extension, supports } of loaders) {
			const key = `${pkg}\0layout\0${String(name)}`;
			const owner = this.#discoveredLayouts.find((d) => d.name === name);
			const reason = layoutConflict(name, known.has(key), owner, from.seq);
			if (reason !== void 0) {
				skip(pkg, reason);
				continue;
			}
			known.add(key);
			if (config !== void 0) this.#addFragment(config);
			if (extension?.config !== void 0) this.#addFragment(extension.config);
			if (owner) skip(owner.package, `layout "${name}" belongs to "${pkg}"`);
			this.#discoveredLayouts = [...this.#discoveredLayouts.filter((d) => d !== owner), {
				...from,
				name,
				value: loader,
				extension,
				supports
			}];
			if (isElkName(name)) this.#elkRegistered = true;
			if (!this.#layoutLoaders.has(name)) this.#forgetLayout(name);
		}
	}
	#forgetLayout(name) {
		this.#layouts.delete(name);
		this.#layoutLoading.delete(name);
	}
	/**
	* Explicit layout loaders (R-LAYOUT-2); they win over discovered ones of the same name.
	* Returns whether any brought an extension.
	*/
	registerLayouts(loaders) {
		let hooked = false;
		for (const l of loaders) if (l.extension !== void 0) {
			checkLayoutExtension(l.extension);
			hooked = true;
		}
		for (const l of loaders) {
			if (l.config !== void 0) this.#addFragment(l.config);
			if (l.extension?.config !== void 0) this.#addFragment(l.extension.config);
		}
		for (const l of loaders) {
			if (NOT_ENGINES.has(l.name)) continue;
			this.#layoutLoaders.set(l.name, l);
			if (isElkName(l.name)) this.#elkRegistered = true;
			this.#forgetLayout(l.name);
		}
		return hooked;
	}
	/**
	* The registered or discovered layout `name`, an explicit loader first: its extension (D174)
	* and what it supports (D784). First-party engines have none.
	*/
	layoutEntry(name) {
		return this.#layoutLoaders.get(name) ?? this.#discoveredLayouts.find((d) => d.name === name);
	}
	#layoutLoader(name) {
		return this.#layoutLoaders.get(name)?.loader ?? this.#discoveredLayouts.find((d) => d.name === name)?.value ?? LAZY_LAYOUTS.get(name) ?? this.#lazyParts?.[name];
	}
	/**
	* The engine for a `layout` name: `ready` when loaded, `missing` when registered but not
	* loaded, `unknown` when nobody registered it, `elk` for an ELK name while no ELK engine
	* is registered at all, and `tidy-tree` for `tidy-tree` when no loader is registered (D888).
	* For the last three the diagram's own default stands in (D282, D888), else the built-in
	* engine. `need` is the engine to load first. A lazy first-party engine is `unknown` to a
	* diagram whose default it is not (D285), except those in `PEER_LAYOUTS` (D502).
	*/
	layout(name, own) {
		const found = this.#find(name, name === own?.default);
		if (found.state === "ready" || found.state === "missing" || !own || own.default === name) return found;
		return {
			...this.#find(own.default, true),
			state: found.state,
			standIn: own.default
		};
	}
	#find(name, declares) {
		const loader = this.#layoutLoader(name);
		if (NOT_ENGINES.has(name) || !declares && !PEER_LAYOUTS.has(name) && loader !== void 0 && loader === LAZY_LAYOUTS.get(name)) return {
			engine: layered,
			state: "unknown"
		};
		const engine = this.#layouts.get(name);
		if (engine) return {
			engine,
			state: "ready"
		};
		if (loader) return {
			engine: layered,
			state: "missing",
			need: name
		};
		if (builtIn(name)) return {
			engine: layered,
			state: "ready"
		};
		if (isElkName(name) && !this.#elkRegistered) return {
			engine: layered,
			state: "elk"
		};
		if (name === "tidy-tree") return {
			engine: layered,
			state: "tidy-tree"
		};
		if (name === "grid") return {
			engine: layered,
			state: "grid"
		};
		return {
			engine: layered,
			state: "unknown"
		};
	}
	/**
	* The part of `plugin`'s drawing that layout `name` brings (`layoutParts`, flowchart's
	* swimlane lanes, #601): its name, and the part once loaded. A render hands the part on only
	* when `name` itself laid it out (ready, no stand-in). First-party only (#651): the part is
	* mermaid's own `flowchartLanes` (never an engine, nor any other name), and only with
	* mermaid's own engine `name`, not a loader registered under it.
	*/
	layoutPart(plugin, name) {
		const part = this.#layoutLoaders.has(name) || plugin.layoutParts?.get(name);
		return part === "flowchartLanes" && this.#lazyParts?.[part] ? [part, this.#layouts.get(part)] : [];
	}
	/** Core's line-hop step (D537), part of core since D672. */
	hops = lineHops;
	/** Loads `name` once; an engine whose loader was replaced while it loaded is dropped. */
	loadLayout(name) {
		const loader = this.#layoutLoader(name);
		if (!loader || this.#layouts.has(name)) return Promise.resolve();
		const inflight = this.#layoutLoading.get(name);
		if (inflight?.loader === loader) return inflight.pending;
		const pending = loader().then((m) => {
			const engine = unwrap(m);
			if (typeof engine !== "function") throw new TypeError(`Layout "${name}" loaded no engine`);
			if (this.#layoutLoader(name) === loader) this.#layouts.set(name, engine);
		}).finally(() => {
			if (this.#layoutLoading.get(name)?.pending === pending) this.#layoutLoading.delete(name);
		});
		this.#layoutLoading.set(name, {
			loader,
			pending
		});
		return pending;
	}
};
/** The registry row of a third-party diagram (checked; `isPlugin`: given eagerly). */
function diagramEntry(def, isPlugin, loadAscii) {
	checkDiagram(def, isPlugin);
	const load = isPlugin ? () => Promise.resolve(def) : async () => unwrap(await def.loader());
	return {
		type: def.id,
		id: def.id,
		formats: def.formats ?? ["svg"],
		detect: (_firstParty, clean, config) => def.detector(clean(), config),
		load,
		...isPlugin ? { eager: def } : {},
		...loadAscii ? { loadAscii } : {}
	};
}
export { readManifest as _, cloneWarning as a, unsupportedDiagram as c, expandSecure as d, isObject as f, KEY_TREE as g, KEY_NOTES as h, layoutName as i, why as l, INTEGRATOR_ONLY_KEYS as m, builtIn as n, toMermaidError as o, withFragments as p, isElkName as r, toWarning as s, Registry as t, applyAliases as u, THEME_VARIABLE_TABLE as v };
