import { d as resolveLimits, s as checkLimit } from "./limits-ae4e8715.js";
import { i as layoutLiteralLine, r as layoutLabel } from "./markdown-warning-040546e1.js";
import { l as Style } from "./table-5029bc73.js";
import { t as tagsOnly } from "./tags-only-d8b2ef21.js";
import { d as useMaxWidth } from "./readers-92d20c5a.js";
import { n as unionRects, t as RectUnion } from "./bounds-e361c249.js";
import { t as clipSegment } from "./segment-clip-ca8fef49.js";
import { t as growRect } from "./rect-869d5246.js";
import { n as swimlaneInLayers } from "./swimlane-e1df4062.js";
import { t as diagramStart } from "./diagram-start-0789f126.js";
import { t as preprocess } from "./preprocess-49d8d715.js";
import { t as ExpectedTable } from "./expected-292a5c35.js";
import { i as formatExpected } from "./diagnostics-03673152.js";
import { t as Kind } from "./tokens-6abe55eb.js";
import { a as kindSet } from "./cursor-394d3dd4.js";
import { n as skipTo } from "./view-72e02ac1.js";
import { r as STOP } from "./support-37177b07.js";
import { t as RuleParser } from "./rule-parser-f73f6aec.js";
import { f as isBreak, i as textStatements, l as RuleLexer, r as textProbeMode } from "./rule-text-7fcea05e.js";
import { a as isWord, i as isSpace, n as isDigit, r as isLetter, t as isBlank } from "./word-space-9a1d88ed.js";
import { a as isLineEnd } from "./chars-7c544850.js";
import { s as sourceView } from "./source-view-4c83cce3.js";
import { r as rotate } from "./path-ffe3e0d9.js";
import { n as accTitleValue, o as titleValue, t as accDescrValue } from "./common-values-dd46cd35.js";
import { c as paletteSlots, s as openSvgRoot } from "./document-186fb429.js";
import { o as routePath, r as curveResolver, t as DEFAULT_CURVE } from "./route-d0ce65aa.js";
import { t as displayText } from "./display-text-ec08486e.js";
import { n as slotTint, t as slotOutline } from "./tint-2f5b90dd.js";
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/generated/config-defaults.js
/** Defaults of the `eventmodeling` config section. */
const eventmodelingConfigDefaults = {
	"useMaxWidth": true,
	"padding": 30,
	"rowHeight": 32
};
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/layout/metrics.js
const EVENTMODELING_METRICS = {
	laneMinHeight: 70,
	lanePadding: 15,
	laneGap: 10,
	boxPadding: 10,
	boxOverlap: 90,
	boxMinWidth: 80,
	boxMaxWidth: 450,
	boxMinHeight: 80,
	boxMaxHeight: 750,
	contentStartX: 250,
	textWrap: 430,
	boxTextPadding: 10,
	laneLabelX: 30,
	laneLabelY: 30,
	headLength: 10,
	headWidth: 7,
	selfLoopDepth: 25,
	selfLoopWidth: 20,
	selfLoopInset: 10,
	underDrop: 25,
	underStep: 10,
	relationGap: 5,
	detourClearance: 10,
	detourStep: 8,
	detourRunStep: 3,
	detourRunMargin: 2,
	detourReach: 100
};
/**
* Where a cross-lane relation leaves its source and meets its target, as fractions of each box's
* width (v12 `renderer.ts`: `(width * 2) / 3` of the source's, `width / 3` of the target's),
* numerator and denominator, so the arithmetic is v12's. Shares, not lengths.
*/
const SOURCE_ANCHOR = [2, 3];
const TARGET_ANCHOR = [1, 3];
/** `width` times a fraction, multiplied first as v12 did. */
const share = (width, [n, d]) => width * n / d;
/**
* Where the `k`-th of `n` relations that leave one side of a box leaves it (D743): the first at
* v12's ⅔, the others `⅓ / (n + 1)` of the width apart to the right of it, so none reaches the
* corner. Shares, not lengths.
*/
const departure = (width, k, n) => k === 0 ? share(width, SOURCE_ANCHOR) : share(width, SOURCE_ANCHOR) + share(width, TARGET_ANCHOR) * k / (n + 1);
/**
* Where the `k`-th of `n` relations that leave the bottom of a box with a self loop leaves it
* (D743, D659): left of the loop's left leg, so none leaves inside the loop. The last leaves at
* v12's ⅔ when that is left of the leg, else `detourStep` left of the leg; the others `⅓ / (n + 1)`
* of the width apart to the left of it, so their order stays their targets'. Shares, not lengths.
*/
function departureBeforeLoop(width, k, n) {
	const leg = width - EVENTMODELING_METRICS.selfLoopInset - EVENTMODELING_METRICS.selfLoopWidth;
	const twoThirds = share(width, SOURCE_ANCHOR);
	return (twoThirds < leg ? twoThirds : leg - EVENTMODELING_METRICS.detourStep) - share(width, TARGET_ANCHOR) * (n - 1 - k) / (n + 1);
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/layout/geometry.js
/**
* Geometry the event modeling layouts share: the arrowhead at a route's end and the rectangles
* of everything drawn. Its own file so that the swimlane prototype (#1426) and the type's own
* layout both import it.
*/
/**
* The arrowhead with its tip at `tip`, pointing along the unit vector (`ux`, `uy`): base corner,
* tip, base corner. The renderer takes the direction from the drawn path when a curve is set
* (D760).
*/
function headAt(tip, ux, uy) {
	const bx = tip.x - ux * EVENTMODELING_METRICS.headLength;
	const by = tip.y - uy * EVENTMODELING_METRICS.headLength;
	const half = EVENTMODELING_METRICS.headWidth / 2;
	return [
		{
			x: bx - uy * half,
			y: by + ux * half
		},
		tip,
		{
			x: bx + uy * half,
			y: by - ux * half
		}
	];
}
/** Every drawn part as a rectangle: the bounds and the invariants' containment check read it. */
function drawn(lanes, boxes, relations) {
	const out = [];
	for (const lane of lanes) out.push(lane, lane.label);
	for (const box of boxes) {
		out.push(box, box.name);
		if (box.data) out.push(box.data);
	}
	for (const r of relations) for (const p of [...r.points, ...r.head]) out.push({
		x: p.x,
		y: p.y,
		width: 0,
		height: 0
	});
	return out;
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/codes.js
/**
* Event modeling's diagnostic codes, in one place for the parser, the layout and the packages
* that read their results. Each is exported from the package entry.
*
* - The D525 codes (`INVALID_SOURCE`, `UNKNOWN_SOURCE`, `UNKNOWN_DATA`, `UNKNOWN_FRAME`) are
*   warnings on what v12 accepted: none of them changes the output.
* - `DUPLICATE_FRAME` is an error, v12's thrown error: the parse fails (the facet still reads
*   the recovered model).
* - `CONFIG_INVALID` is a layout warning (D226): an invalid `padding` or `useMaxWidth` is
*   replaced by its default, so the output is what the default draws.
*/
/** A `->>` source of the wrong kind (`evt ->> evt`), with v12's validator message. */
const EVENTMODELING_INVALID_SOURCE = "EVENTMODELING_INVALID_SOURCE";
/** A `->>` id that names no earlier frame (a later one, or none); v12 drew no relation. */
const EVENTMODELING_UNKNOWN_SOURCE = "EVENTMODELING_UNKNOWN_SOURCE";
/** A `[[name]]` that names no `data` block; v12 showed no data for it. */
const EVENTMODELING_UNKNOWN_DATA = "EVENTMODELING_UNKNOWN_DATA";
/** A `note` or `gwt` on a frame id no frame has. */
const EVENTMODELING_UNKNOWN_FRAME = "EVENTMODELING_UNKNOWN_FRAME";
/** A frame id used twice (v12's thrown error, with its message). An error. */
const EVENTMODELING_DUPLICATE_FRAME = "EVENTMODELING_DUPLICATE_FRAME";
/**
* An `eventmodeling.padding` that is not a finite number of 0 or more (capped so the bounds stay
* finite), or a `useMaxWidth` that is not a boolean: the default is used (D226: never NaN, one
* warning). Not a D525 code.
*/
const EVENTMODELING_CONFIG_INVALID = "EVENTMODELING_CONFIG_INVALID";
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/config.js
/** The options from the resolved `eventmodeling` section, each checked. */
function eventModelingConfig(section, warn) {
	const fallback = eventmodelingConfigDefaults.padding;
	const given = section?.padding;
	if (given === void 0) return { padding: fallback };
	let n = NaN;
	if (typeof given === "number") n = given;
	else if (typeof given === "string" && given.trim() !== "") n = Number(given);
	if (n >= 0 && Number.isFinite(n * 4)) return { padding: n };
	warn({
		code: EVENTMODELING_CONFIG_INVALID,
		message: `Ignored eventmodeling.padding: ${JSON.stringify(given)} is not a number of 0 or more that keeps the diagram finite; using ${fallback}`,
		path: "eventmodeling.padding"
	});
	return { padding: fallback };
}
/**
* `useMaxWidth` (default true, v12's `setupGraphViewbox`): a boolean as given; anything else
* (a directive can write `"useMaxWidth": "no"`) is the default with one
* `EVENTMODELING_CONFIG_INVALID` (D226).
*/
function eventModelingUseMaxWidth(section, warn) {
	return useMaxWidth(section?.useMaxWidth, "boolean", true, (given) => warn({
		code: EVENTMODELING_CONFIG_INVALID,
		message: `Ignored eventmodeling.useMaxWidth: ${JSON.stringify(given)} is not true or false; using true`,
		path: "eventmodeling.useMaxWidth"
	}));
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/frames.js
/** Each frame id's first frame, by its index in `frames` (a repeated id is an error). */
function firstFrameAt(frames) {
	const at = /* @__PURE__ */ new Map();
	for (const [k, f] of frames.entries()) if (!at.has(f.id)) at.set(f.id, k);
	return at;
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/structure.js
/** The three bands: index of their default lane, its label, and a namespace lane's prefix. */
const BANDS = {
	trigger: [
		0,
		"UI/Automation",
		"UI/A: "
	],
	state: [
		100,
		"Command/Read Model",
		"C/RM: "
	],
	stream: [
		200,
		"Events",
		"Stream: "
	]
};
const BAND_OF = {
	ui: "trigger",
	pcr: "trigger",
	cmd: "state",
	rmo: "state",
	evt: "stream"
};
/** The lanes, boxes and relations of `model` (see the module comment). */
function eventModelStructure(model) {
	const { frames } = model;
	const byKey = /* @__PURE__ */ new Map();
	/** The next namespace index per band. */
	const next = /* @__PURE__ */ new Map();
	const laneOf = [];
	const firstData = /* @__PURE__ */ new Map();
	for (const d of model.dataBlocks) if (!firstData.has(d.name)) firstData.set(d.name, d.data.text);
	const boxes = [];
	for (const [frame, f] of frames.entries()) {
		const band = BAND_OF[f.kind];
		const parts = f.name.split(".");
		const namespace = parts.length === 2 ? parts[0] : void 0;
		const key = namespace === void 0 ? band : `${band} ${namespace}`;
		let lane = byKey.get(key);
		if (!lane) {
			const [first, label, prefix] = BANDS[band];
			if (namespace === void 0) lane = {
				index: first,
				label,
				band
			};
			else {
				const index = next.get(band) ?? first + 1;
				next.set(band, index + 1);
				lane = {
					index,
					label: prefix + namespace,
					band,
					namespace
				};
			}
			byKey.set(key, lane);
		}
		laneOf.push(lane);
		boxes.push({
			frame,
			lane,
			name: parts.length === 2 ? parts[1] ?? "" : f.name,
			...content(f, firstData)
		});
	}
	const lanes = [...byKey.values()].sort((a, b) => a.index - b.index);
	const at = new Map(lanes.map((l, k) => [l, k]));
	return {
		lanes,
		boxes: boxes.map((b) => ({
			...b,
			lane: at.get(b.lane) ?? 0
		})),
		relations: relations(frames, laneOf)
	};
}
/** The box's data: a defined reference wins over the inline data (v12 overwrote it). */
function content(f, firstData) {
	const ref = f.dataRef === void 0 ? void 0 : firstData.get(f.dataRef);
	if (ref !== void 0) return { data: ref };
	return f.data ? { data: f.data.text } : {};
}
/**
* v12's `decidePositionRelation`, frame by frame. An explicit relation's `astId` is the parser's
* id of the first `->>` naming that source in the frame (`frame.sourceAstIds`, so `@n` where the
* parser counted a repeat), and its `id` is the same text. An inferred relation's `id` is
* `relation:<source>-><target>`, with the parser's `@n` rule against every id given before and
* every explicit one, so the drawn `data-id`s stay unique even when a recovered parse holds two
* frames with one id.
*/
function relations(frames, laneOf) {
	const out = [];
	const firstOf = firstFrameAt(frames);
	/**
	* Where the run of boxes in one lane that ends at each frame starts: the nearest earlier box
	* in another lane is the one before the run (v12 scanned back box by box, quadratic when a
	* lane holds many in a row).
	*/
	const runStart = [];
	for (const [target, f] of frames.entries()) {
		runStart.push(target > 0 && laneOf[target - 1] === laneOf[target] ? runStart[target - 1] ?? 0 : target);
		if (f.sources.length > 0) {
			const astOf = /* @__PURE__ */ new Map();
			for (const [k, id] of f.sources.entries()) if (!astOf.has(id)) astOf.set(id, f.sourceAstIds[k] ?? relationId$1(id, f.id));
			const sources = [...astOf.keys()].map((id) => firstOf.get(id)).filter((k) => k !== void 0 && k <= target).sort((a, b) => a - b);
			for (const source of sources) {
				const astId = astOf.get(frames[source]?.id ?? "") ?? "";
				out.push({
					source,
					target,
					inferred: false,
					id: astId,
					astId
				});
			}
			continue;
		}
		if (target === 0 || f.reset) continue;
		const before = target - 1;
		const source = laneOf[before] === laneOf[target] ? (runStart[before] ?? 0) - 1 : before;
		if (source >= 0) out.push({
			source,
			target,
			inferred: true
		});
	}
	const used = new Set(out.flatMap((r) => r.id === void 0 ? [] : [r.id]));
	return out.map((r) => {
		if (r.id !== void 0) return {
			...r,
			id: r.id
		};
		const base = relationId$1(frames[r.source]?.id ?? "", frames[r.target]?.id ?? "");
		let id = base;
		for (let n = 2; used.has(id); n++) id = `${base}@${n}`;
		used.add(id);
		return {
			...r,
			id
		};
	});
}
/** `relation:<source>-><target>`: the parser's id of a first `->> source` in frame `target`. */
function relationId$1(source, target) {
	return `relation:${source}->${target}`;
}
/** `line` with each tab as the blanks up to the next tab stop (linear, R-PARSE-7). */
function expandTabs(line) {
	if (!line.includes("	")) return line;
	let out = "";
	for (const c of line.split("")) out += c === "	" ? " ".repeat(4 - out.length % 4) : c;
	return out;
}
// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/layout/points-box.js
/** Bounding box over a list of points, kept in its own chunk out of `@mermaid-js/shared/layout`. */
/** The smallest rectangle holding every point in `points`. */
function pointsBox(points) {
	const box = new RectUnion();
	for (const p of points) box.add({
		x: p.x,
		y: p.y,
		width: 0,
		height: 0
	});
	return box.rect();
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/layout/detour.js
/**
* Relations between lanes that would meet a box other than their two (D743, amends D521). v12
* drew one segment from ⅔ of the source's width to ⅓ of the target's, through whatever lay
* between; a segment that enters another box, or comes within `relationGap` of it, is redrawn
* here, after the lanes are stacked, from vertical and horizontal pieces:
*
* - it goes up or down at an x that is `detourClearance` clear of every box (and lane label) of
*   the lanes between its two, and at most `detourReach` outside its two boxes: the column;
* - where the column meets the source's or the target's edge, at least `detourClearance` in from
*   its corners, the relation leaves or enters there; else it leaves (or enters) that edge as
*   near the column as it can, and runs across the gap between that box's lane and the next;
* - so a detour is one vertical segment, or one with a jog at one end, or at both; fewer jogs
*   first, then the shortest run across;
* - runs that would share a line of a gap take its middle, then `detourRunStep` away from the
*   target, then toward it, inside the gap; columns keep `detourStep` apart, and a moved end
*   keeps `detourStep` from the other ends on its side of the box.
*
* Relations that clear every box keep their segment, and so does one no detour fits. Every
* lookup reads only the boxes, columns and runs near the relation, so the layout stays linear.
*/
/**
* The segment from `p` to `q` passes through the inside of `r` shrunk by `inset` on each side
* (a negative `inset` grows it) for more than `min` of its length.
*/
function segmentEnters(p, q, r, inset, min = 0) {
	const inner = {
		x0: r.x + inset,
		y0: r.y + inset,
		x1: r.x + r.width - inset,
		y1: r.y + r.height - inset
	};
	const part = clipSegment(p, {
		x: q.x - p.x,
		y: q.y - p.y
	}, inner);
	return part !== void 0 && part[1] - part[0] > min;
}
/**
* Two segments on one line that overlap for more than a point: the other's ends lie within `tol`
* of this one's line and their spans along it overlap by more than `tol`.
*/
function shareRun([a, b], [c, d], tol) {
	const ux = b.x - a.x;
	const uy = b.y - a.y;
	const length = Math.hypot(ux, uy);
	if (length <= tol) return false;
	const off = (p) => Math.abs(ux * (p.y - a.y) - uy * (p.x - a.x)) / length;
	if (off(c) > tol || off(d) > tol) return false;
	const along = (p) => (ux * (p.x - a.x) + uy * (p.y - a.y)) / length;
	const lo = Math.max(0, Math.min(along(c), along(d)));
	return Math.min(length, Math.max(along(c), along(d))) - lo > tol;
}
/**
* Each relation's line: its first route's, or a detour where that meets another box. Where no
* detour fits, the first route's, marked.
*/
function detourRoutes(routes, boxes, lanes) {
	const rows = lanes.map(() => []);
	const bands = lanes.map(() => [1e400, -1e400]);
	for (const [k, b] of boxes.entries()) {
		rows[b.lane]?.push(k);
		const band = bands[b.lane];
		band[0] = Math.min(band[0], b.y);
		band[1] = Math.max(band[1], b.y + b.height);
	}
	const loops = /* @__PURE__ */ new Map();
	for (const r of routes) if (r.route === "self") loops.set(r.source, pointsBox(r.points));
	const scene = {
		boxes,
		lanes,
		rows,
		bands,
		loops,
		taken: {
			runs: /* @__PURE__ */ new Map(),
			columns: /* @__PURE__ */ new Map(),
			ends: /* @__PURE__ */ new Map(),
			arrivals: /* @__PURE__ */ new Map()
		}
	};
	for (const r of routes) {
		addEnd(scene, r.source, r.points[0]);
		addEnd(scene, r.target, r.points[r.points.length - 1]);
	}
	for (const r of routes) if (r.route === "up" || r.route === "down") arrive(scene, r, r.points);
	return routes.map((r) => (r.route === "up" || r.route === "down") && meetsAnother(scene, r) ? reroute(scene, r) : { points: [...r.points] });
}
/** `r`, which meets another box, redrawn: a fan's diagonal where one fits, else a detour. */
function reroute(scene, r) {
	const points = ((scene.taken.arrivals.get(arrivalSide(r))?.size ?? 0) > 1 ? fanDetour(scene, r) : void 0) ?? detour(scene, r);
	if (!points) return {
		points: [...r.points],
		noDetour: true
	};
	arrive(scene, r, points);
	return { points };
}
/** The target side an up or down relation enters: `2 × target`, plus 1 for the bottom. */
const arrivalSide = (r) => 2 * r.target + (r.route === "up" ? 1 : 0);
/** Record `points`' last segment as the one `r` enters its target on. */
function arrive(scene, r, points) {
	const key = arrivalSide(r);
	const list = scene.taken.arrivals.get(key) ?? /* @__PURE__ */ new Map();
	list.set(r, [points[points.length - 2], points[points.length - 1]]);
	scene.taken.arrivals.set(key, list);
}
/**
* A horizontal run across a fan cuts through its inner arrows (#9358). Step away from
* the source row, then go directly to the shared tip. Keep the ordinary detour when
* the diagonal would graze a box, run along another arrow into the same side, or there
* is another lane to cross (D743).
*/
function fanDetour(scene, r) {
	const s = scene.boxes[r.source];
	const t = scene.boxes[r.target];
	if (Math.abs(s.lane - t.lane) !== 1) return void 0;
	const [from, to] = r.points;
	const step = Math.sign(to.y - from.y) * EVENTMODELING_METRICS.detourClearance;
	if (Math.abs(to.y - from.y) <= EVENTMODELING_METRICS.detourClearance) return void 0;
	const bend = {
		x: from.x,
		y: from.y + step
	};
	const points = [
		from,
		bend,
		to
	];
	if (!verticalsFree(scene, points, [from.x]) || meetsAnother(scene, {
		...r,
		points: [bend, to]
	})) return void 0;
	for (const [other, seg] of scene.taken.arrivals.get(arrivalSide(r)) ?? []) if (other !== r && shareRun([bend, to], seg, EVENTMODELING_METRICS.relationGap)) return void 0;
	take(scene, r, [], points);
	return points;
}
/** 0 for an end on a box's top edge, 1 on its bottom; `undefined` for any other. */
function sideOf(box, y) {
	if (y === box.y) return 0;
	return y === box.y + box.height ? 1 : void 0;
}
function endsAt(scene, k, y) {
	const box = scene.boxes[k];
	const side = box && sideOf(box, y);
	if (side === void 0) return void 0;
	const key = 2 * k + side;
	let list = scene.taken.ends.get(key);
	if (!list) {
		list = [];
		scene.taken.ends.set(key, list);
	}
	return list;
}
function addEnd(scene, k, p) {
	if (p) endsAt(scene, k, p.y)?.push(p.x);
}
/**
* Whether `test` holds for a box of lane `lane` that reaches into `lo` to `hi` widened by `pad`
* on each side; boxes are tried in x order and the first that passes stops the search. A lane's
* boxes do not overlap, so their right edges are in x order too.
*/
function someInRow(scene, lane, [lo, hi], pad, test) {
	const row = scene.rows[lane] ?? [];
	const right = (k) => {
		const b = scene.boxes[k];
		return b.x + b.width + pad;
	};
	let a = 0;
	let b = row.length;
	while (a < b) {
		const mid = a + b >> 1;
		if (right(row[mid]) < lo) a = mid + 1;
		else b = mid;
	}
	for (let i = a; i < row.length; i++) {
		const k = row[i];
		if (scene.boxes[k].x - pad > hi) return false;
		if (test(k)) return true;
	}
	return false;
}
/**
* The segment comes within `relationGap` of a box other than its two. In each lane from the
* source's to the target's, only the boxes under the part of the segment at their height are read.
*/
function meetsAnother(scene, { source, target, points }) {
	const [p, q] = points;
	const s = scene.boxes[source];
	const t = scene.boxes[target];
	const gap = EVENTMODELING_METRICS.relationGap;
	for (let lane = Math.min(s.lane, t.lane); lane <= Math.max(s.lane, t.lane); lane++) {
		const [top, bottom] = scene.bands[lane];
		const xs = xsWithin(p, q, [top - gap, bottom + gap]);
		const meets = (k) => k !== source && k !== target && segmentEnters(p, q, scene.boxes[k], -gap);
		if (xs && someInRow(scene, lane, xs, gap, meets)) return true;
	}
	return false;
}
/** The x the segment from `p` to `q` takes while its y is within `ys`; none if it never is. */
function xsWithin(p, q, [lo, hi]) {
	const dy = q.y - p.y;
	if (dy === 0) return p.y < lo || p.y > hi ? void 0 : [Math.min(p.x, q.x), Math.max(p.x, q.x)];
	const ta = Math.max(0, Math.min((lo - p.y) / dy, (hi - p.y) / dy));
	const tb = Math.min(1, Math.max((lo - p.y) / dy, (hi - p.y) / dy));
	if (ta > tb) return void 0;
	const xa = p.x + (q.x - p.x) * ta;
	const xb = p.x + (q.x - p.x) * tb;
	return [Math.min(xa, xb), Math.max(xa, xb)];
}
const SHAPES = [
	"column",
	"jogAtTarget",
	"jogAtSource",
	"jogs"
];
/** The detour with the fewest jogs and the shortest run across that fits; none if none does. */
function detour(scene, r) {
	const s = scene.boxes[r.source];
	const t = scene.boxes[r.target];
	const [from, to] = r.points;
	const ys = [Math.min(from.y, to.y), Math.max(from.y, to.y)];
	const free = reachOf(s, t).flatMap((reach) => freeSpans(scene, s, t, reach, ys));
	for (const c of candidates(free, inner(s), inner(t), from.x, to.x)) {
		const placed = place(scene, r, c);
		if (placed) return placed;
	}
}
/**
* Where a column may run: within `detourReach` of the source or of the target, one span when
* the two meet.
*/
function reachOf(s, t) {
	const around = (b) => [b.x - EVENTMODELING_METRICS.detourReach, b.x + b.width + EVENTMODELING_METRICS.detourReach];
	const [a, b] = [around(s), around(t)].sort((u, v) => u[0] - v[0]);
	return a[1] >= b[0] ? [[a[0], Math.max(a[1], b[1])]] : [a, b];
}
/** Where a column may meet a box's edge: `detourClearance` in from its corners. */
const inner = (b) => [b.x + EVENTMODELING_METRICS.detourClearance, b.x + b.width - EVENTMODELING_METRICS.detourClearance];
const meet = (a, b) => {
	if (!a) return void 0;
	const lo = Math.max(a[0], b[0]);
	const hi = Math.min(a[1], b[1]);
	return lo <= hi ? [lo, hi] : void 0;
};
const clampTo = (v, [lo, hi]) => Math.max(lo, Math.min(hi, v));
/** For each free span, the best x of each shape there, ordered by jogs, then length across. */
function candidates(free, source, target, fromX, toX) {
	const mid = (fromX + toX) / 2;
	const out = [];
	for (const span of free) {
		const room = {
			column: [meet(meet(span, source), target), mid],
			jogAtTarget: [meet(span, source), toX],
			jogAtSource: [meet(span, target), fromX],
			jogs: [span, mid]
		};
		for (const shape of SHAPES) {
			const [within, aim] = room[shape];
			if (!within) continue;
			const x = clampTo(aim, within);
			out.push({
				shape,
				x,
				cost: Math.abs(x - fromX) + Math.abs(x - toX)
			});
		}
	}
	const rank = (c) => SHAPES.indexOf(c.shape);
	return out.sort((a, b) => rank(a) - rank(b) || a.cost - b.cost);
}
/**
* The x of `reach` where a column may run between the two boxes' lanes: clear of every box and
* lane label of the lanes between, and of the columns already taken over `ys`.
*/
function freeSpans(scene, s, t, reach, ys) {
	const blocked = [];
	const c = EVENTMODELING_METRICS.detourClearance;
	const block = (r) => blocked.push([r.x - c, r.x + r.width + c]);
	for (let lane = Math.min(s.lane, t.lane) + 1; lane < Math.max(s.lane, t.lane); lane++) {
		someInRow(scene, lane, reach, c, (k) => {
			block(scene.boxes[k]);
			return false;
		});
		block(scene.lanes[lane].label);
	}
	const step = EVENTMODELING_METRICS.detourStep;
	for (const col of columnsNear(scene, [reach[0] - step, reach[1] + step])) if (col.span[0] < ys[1] && ys[0] < col.span[1]) blocked.push([col.x - step, col.x + step]);
	return complement(blocked, reach);
}
/** The x of `within` outside every span of `blocked` (their insides), as closed spans. */
function complement(blocked, [from, to]) {
	blocked.sort((a, b) => a[0] - b[0]);
	const out = [];
	let x = from;
	for (const [a, b] of blocked) {
		if (a > x) out.push([x, Math.min(a, to)]);
		x = Math.max(x, b);
		if (x > to) return out;
	}
	out.push([x, to]);
	return out;
}
const cellOf = (x) => Math.floor(x / EVENTMODELING_METRICS.boxMinWidth);
/** The columns taken whose x lies within `lo` to `hi`, or in the cells it meets. */
function columnsNear(scene, [lo, hi]) {
	const out = [];
	for (let c = cellOf(lo); c <= cellOf(hi); c++) out.push(...scene.taken.columns.get(c) ?? []);
	return out;
}
/** The gaps a relation's runs may use, next to the source's lane and the target's. */
function gapsOf(scene, s, t) {
	const up = s.lane > t.lane;
	const middle = (k) => {
		const lane = scene.lanes[k];
		return lane.y + lane.height + EVENTMODELING_METRICS.laneGap / 2;
	};
	return {
		source: up ? s.lane - 1 : s.lane,
		target: up ? t.lane : t.lane - 1,
		middle,
		away: up ? 1 : -1
	};
}
/** The candidate's line, with its runs placed and taken, or none if a run or an end does not fit. */
function place(scene, r, c) {
	const s = scene.boxes[r.source];
	const t = scene.boxes[r.target];
	const [from, to] = r.points;
	const start = c.shape === "column" || c.shape === "jogAtTarget" ? c.x : toward(scene, r.source, from, c.x);
	const end = c.shape === "column" || c.shape === "jogAtSource" ? c.x : toward(scene, r.target, to, c.x);
	if (!endFits(scene, r.source, from, start) || !endFits(scene, r.target, to, end)) return void 0;
	const gaps = gapsOf(scene, s, t);
	const runs = [];
	const points = [{
		x: start,
		y: from.y
	}];
	for (const [gap, a, b] of [[
		gaps.source,
		start,
		c.x
	], [
		gaps.target,
		c.x,
		end
	]]) {
		if (a === b) continue;
		const run = freeRun(scene, gap, [Math.min(a, b), Math.max(a, b)], runs);
		if (!run) return void 0;
		runs.push(run);
		const y = gaps.middle(gap) + gaps.away * run.level * EVENTMODELING_METRICS.detourRunStep;
		points.push({
			x: a,
			y
		}, {
			x: b,
			y
		});
	}
	points.push({
		x: end,
		y: to.y
	});
	if (!verticalsFree(scene, points, [from.x, to.x])) return void 0;
	take(scene, r, runs, points);
	return points;
}
/** The line's vertical segments. */
function verticals(points) {
	const out = [];
	for (let k = 1; k < points.length; k++) {
		const p = points[k - 1];
		const q = points[k];
		if (p.x === q.x && p.y !== q.y) out.push({
			x: p.x,
			span: [Math.min(p.y, q.y), Math.max(p.y, q.y)]
		});
	}
	return out;
}
/**
* No vertical segment of the line comes within a step of a column already taken beside it; a leg
* at an anchor the relation kept (spread a little less apart, D743) only may not lie on one.
*/
function verticalsFree(scene, points, kept) {
	return verticals(points).every(({ x, span }) => {
		const beside = (c) => kept.includes(x) ? c.x !== x : Math.abs(c.x - x) >= EVENTMODELING_METRICS.detourStep;
		return columnsNear(scene, [x - EVENTMODELING_METRICS.detourStep, x + EVENTMODELING_METRICS.detourStep]).every((c) => beside(c) || c.span[1] <= span[0] || span[1] <= c.span[0]);
	});
}
/**
* Off the middle of a gap, in run steps: the middle, one away from the target, one toward it;
* only those that keep `detourRunMargin` from the lanes on both sides.
*/
const LEVELS = [
	0,
	1,
	-1
].filter((level) => Math.abs(level) * EVENTMODELING_METRICS.detourRunStep <= EVENTMODELING_METRICS.laneGap / 2 - EVENTMODELING_METRICS.detourRunMargin);
const runKey = (gap, level) => `${gap}|${level}`;
/** The first level of the gap where the span keeps a step from every run there, and from `own`. */
function freeRun(scene, gap, span, own) {
	const apart = (o) => o.span[1] + EVENTMODELING_METRICS.detourStep <= span[0] || span[1] + EVENTMODELING_METRICS.detourStep <= o.span[0];
	for (const level of LEVELS) {
		if (own.some((o) => o.gap === gap && o.level === level && !apart(o))) continue;
		const list = scene.taken.runs.get(runKey(gap, level)) ?? [];
		const i = firstRunAfter(list, span[0]);
		const before = list[i - 1];
		const after = list[i];
		if ((!before || apart(before)) && (!after || apart(after))) return {
			gap,
			level,
			span
		};
	}
}
/** The first run of `list` (in x order) that starts at `x` or later. */
function firstRunAfter(list, x) {
	let a = 0;
	let b = list.length;
	while (a < b) {
		const mid = a + b >> 1;
		if (list[mid].span[0] < x) a = mid + 1;
		else b = mid;
	}
	return a;
}
/**
* Where a relation that jogs leaves (or enters) its box: as near the column as the box's edge
* allows, so the run across stays short and passes no other end of the box; at its anchor when
* that place is too near another end.
*/
function toward(scene, k, at, x) {
	const near = clampTo(x, inner(scene.boxes[k]));
	return endFits(scene, k, at, near) ? near : at.x;
}
/** Whether `x` on box `k`'s edge at `y` lies inside (or within a step of) its self loop. */
function inLoop(scene, k, y, x) {
	const loop = scene.loops.get(k);
	if (!loop || y !== loop.y) return false;
	return x > loop.x - EVENTMODELING_METRICS.detourStep && x < loop.x + loop.width + EVENTMODELING_METRICS.detourStep;
}
/** A moved end keeps `detourStep` from the other ends and any self loop on its side of the box. */
function endFits(scene, k, was, x) {
	if (x === was.x) return true;
	if (inLoop(scene, k, was.y, x)) return false;
	const others = endsAt(scene, k, was.y) ?? [];
	let own = false;
	for (const o of others) {
		if (!own && o === was.x) {
			own = true;
			continue;
		}
		if (Math.abs(o - x) < EVENTMODELING_METRICS.detourStep) return false;
	}
	return true;
}
/** Records the detour's runs, its vertical segments, and its moved ends. */
function take(scene, r, runs, points) {
	for (const run of runs) {
		const key = runKey(run.gap, run.level);
		const list = scene.taken.runs.get(key) ?? [];
		list.splice(firstRunAfter(list, run.span[0]), 0, run);
		scene.taken.runs.set(key, list);
	}
	for (const col of verticals(points)) {
		const cell = cellOf(col.x);
		const list = scene.taken.columns.get(cell) ?? [];
		list.push(col);
		scene.taken.columns.set(cell, list);
	}
	moveEnd(scene, r.source, r.points[0], points[0]);
	moveEnd(scene, r.target, r.points[1], points[points.length - 1]);
}
function moveEnd(scene, k, was, now) {
	const list = endsAt(scene, k, was.y);
	const i = list ? list.indexOf(was.x) : -1;
	if (list && i >= 0) list.splice(i, 1, now.x);
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/layout/self-loop.js
/**
* Self-loop placement and cross-lane departure points (D659, D743, #1457).
*
* Relations leaving one side of a box leave from distinct points, ordered by where they meet
* their targets. When a box has a self loop under its bottom edge, the loop hangs under the
* bottom-right corner by default (D659) with bottom departures left of it. If any departure
* would cross that loop, the loop moves to the bottom-left corner (mirrored, arrowhead on the
* outer leg) — or to the centre of the bottom edge when an incoming upward relation crowds the
* bottom-left corner and no `under` route uses the middle — while bottom departures leave from
* v12's ⅔ rightward. Because every relation runs from an earlier box to a later one, both moved
* positions stay strictly left of every downward departure and its target.
*/
/** The segment from `p` to `q` meets the closed box `r` (including its outline). */
function segmentMeets(p, q, r) {
	return clipSegment(p, {
		x: q.x - p.x,
		y: q.y - p.y
	}, {
		x0: r.x,
		y0: r.y,
		x1: r.x + r.width,
		y1: r.y + r.height
	}) !== void 0;
}
/** Whether a relation between lanes runs up; `undefined` for one within a lane. */
function upward(r, boxes, lanes) {
	const s = boxes[r.source];
	const t = boxes[r.target];
	if (s.lane === t.lane) return void 0;
	return (lanes[s.lane]?.y ?? 0) > (lanes[t.lane]?.y ?? 0);
}
/**
* Plans departure points for all cross-lane relations and `[fromX, toX]` legs for every self
* loop, keeping bottom-side departures from crossing their box's loop (#1457).
*/
function planDepartures(relations, boxes, lanes, underBoxes) {
	const { tops, bottoms, looped } = collectSides(relations, boxes, lanes);
	const departures = freeDepartures(tops, bottoms, looped, boxes);
	const arrivals = collectArrivals(relations, boxes, lanes, looped, departures);
	const loops = /* @__PURE__ */ new Map();
	for (const box of looped) {
		const chosen = chooseLoop(boxes[box], sortOutgoing(bottoms.get(box) ?? []), arrivals.get(box) ?? [], underBoxes.has(box));
		loops.set(box, chosen.legs);
		for (const d of chosen.placed) departures.set(d.k, d.fromX);
	}
	return {
		departures,
		loops
	};
}
const sortOutgoing = (list) => [...list].sort((a, b) => a.targetX - b.targetX || a.k - b.k);
/** Groups cross-lane departures by source box and side, and records looped boxes. */
function collectSides(relations, boxes, lanes) {
	const tops = /* @__PURE__ */ new Map();
	const bottoms = /* @__PURE__ */ new Map();
	const looped = /* @__PURE__ */ new Set();
	for (const [k, r] of relations.entries()) {
		if (r.source === r.target) {
			looped.add(r.source);
			continue;
		}
		const up = upward(r, boxes, lanes);
		if (up === void 0) continue;
		const t = boxes[r.target];
		const side = up ? tops : bottoms;
		const list = side.get(r.source) ?? [];
		list.push({
			k,
			targetX: t.x + share(t.width, TARGET_ANCHOR),
			targetY: up ? t.y + t.height : t.y
		});
		side.set(r.source, list);
	}
	return {
		tops,
		bottoms,
		looped
	};
}
/** Departures for every side without a self loop (all tops, and bottoms of non-looped boxes). */
function freeDepartures(tops, bottoms, looped, boxes) {
	const out = /* @__PURE__ */ new Map();
	const place = (box, list) => {
		const s = boxes[box];
		const ordered = sortOutgoing(list);
		for (const [i, { k }] of ordered.entries()) out.set(k, s.x + departure(s.width, i, ordered.length));
	};
	for (const [box, list] of tops.entries()) place(box, list);
	for (const [box, list] of bottoms.entries()) if (!looped.has(box)) place(box, list);
	return out;
}
/** Incoming `up` relations into looped boxes, using the top departures fixed in pass 1. */
function collectArrivals(relations, boxes, lanes, looped, departures) {
	const arrivals = /* @__PURE__ */ new Map();
	for (const [k, r] of relations.entries()) {
		if (!looped.has(r.target) || upward(r, boxes, lanes) !== true) continue;
		const fromX = departures.get(k);
		if (fromX === void 0) continue;
		const list = arrivals.get(r.target) ?? [];
		list.push({
			fromX,
			fromY: boxes[r.source].y
		});
		arrivals.set(r.target, list);
	}
	return arrivals;
}
function loopLegs(s, side) {
	if (side === "right") {
		const to = s.x + s.width - EVENTMODELING_METRICS.selfLoopInset;
		return [to - EVENTMODELING_METRICS.selfLoopWidth, to];
	}
	if (side === "left") {
		const to = s.x + EVENTMODELING_METRICS.selfLoopInset;
		return [to + EVENTMODELING_METRICS.selfLoopWidth, to];
	}
	const from = s.x + (s.width - EVENTMODELING_METRICS.selfLoopWidth) / 2;
	return [from, from + EVENTMODELING_METRICS.selfLoopWidth];
}
function loopRect(s, [from, to], pad = 0) {
	const lo = Math.min(from, to) - pad;
	const hi = Math.max(from, to) + pad;
	return {
		x: lo,
		y: s.y + s.height,
		width: hi - lo,
		height: EVENTMODELING_METRICS.selfLoopDepth
	};
}
function clearsDowns(s, legs, placed) {
	const box = loopRect(s, legs);
	const bottom = s.y + s.height;
	return placed.every((d) => !segmentMeets({
		x: d.fromX,
		y: bottom
	}, {
		x: d.targetX,
		y: d.targetY
	}, box));
}
function clearsUps(s, legs, ups) {
	const box = loopRect(s, legs, EVENTMODELING_METRICS.headWidth / 2);
	const target = {
		x: s.x + share(s.width, TARGET_ANCHOR),
		y: s.y + s.height
	};
	return ups.every((u) => !segmentMeets({
		x: u.fromX,
		y: u.fromY
	}, target, box));
}
function chooseLoop(s, downs, ups, hasUnder) {
	const rightLegs = loopLegs(s, "right");
	const rightPlaced = downs.map((d, i) => ({
		...d,
		fromX: s.x + departureBeforeLoop(s.width, i, downs.length)
	}));
	if (clearsDowns(s, rightLegs, rightPlaced)) return {
		legs: rightLegs,
		placed: rightPlaced
	};
	const placed = downs.map((d, i) => ({
		...d,
		fromX: s.x + departure(s.width, i, downs.length)
	}));
	const leftLegs = loopLegs(s, "left");
	if (hasUnder || clearsUps(s, leftLegs, ups)) return {
		legs: leftLegs,
		placed
	};
	const centerLegs = loopLegs(s, "center");
	return {
		legs: clearsUps(s, centerLegs, ups) ? centerLegs : leftLegs,
		placed
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/layout/swimlane.js
const laneId = (k) => `lane${k}`;
const boxId = (k) => `box${k}`;
const relationId = (k) => `relation${k}`;
/** The engine's input: lanes as groups with their label as title, boxes, relations. */
function graphOf({ structure, sized, laneLabel }) {
	const pad = EVENTMODELING_METRICS.lanePadding;
	return {
		direction: "LR",
		groups: structure.lanes.map((lane, k) => {
			const label = laneLabel(lane.label);
			return {
				id: laneId(k),
				padding: {
					top: pad,
					right: pad,
					bottom: pad,
					left: pad
				},
				title: {
					width: label.width,
					height: label.height
				}
			};
		}),
		nodes: sized.map((b, k) => ({
			id: boxId(k),
			width: b.width,
			height: b.height,
			parent: laneId(b.lane)
		})),
		edges: structure.relations.map((r, k) => ({
			id: relationId(k),
			source: boxId(r.source),
			target: boxId(r.target),
			minLen: 1
		})),
		spacing: {
			node: 2 * EVENTMODELING_METRICS.boxPadding + EVENTMODELING_METRICS.laneGap,
			rank: 2 * (EVENTMODELING_METRICS.boxPadding + EVENTMODELING_METRICS.lanePadding),
			edge: EVENTMODELING_METRICS.boxPadding
		}
	};
}
/** A centred rectangle of the engine's model as a top-left one. */
const topLeft = (r) => ({
	x: r.x - r.width / 2,
	y: r.y - r.height / 2,
	width: r.width,
	height: r.height
});
/**
* The lanes, each label turned −90° and centred in the title band the engine reserves at the
* lane's left edge (D536, as flowchart's swimlane draws it): `labelAt` is the band's centre and
* `label` the turned label's box.
*/
function lanesOf(input, model) {
	return input.structure.lanes.map((lane, k) => {
		const group = model.groups.get(laneId(k));
		const text = input.laneLabel(lane.label);
		const labelAt = {
			x: group.title.x,
			y: group.title.y
		};
		return {
			index: lane.index,
			band: lane.band,
			...lane.namespace === void 0 ? {} : { namespace: lane.namespace },
			id: `lane:${lane.index}`,
			...topLeft(group),
			labelAt,
			label: {
				x: labelAt.x - text.height / 2,
				y: labelAt.y - text.width / 2,
				width: text.height,
				height: text.width,
				text
			},
			turned: true
		};
	});
}
/** How the relation runs, for the renderer's curve axes: by the lanes of its two boxes. */
function routeOf$1(source, target, self) {
	if (self) return "self";
	if (source.lane === target.lane) return "along";
	return source.lane < target.lane ? "down" : "up";
}
/** The arrowhead at the route's last point, along its last segment. */
function head(points) {
	const tip = points[points.length - 1];
	const from = points[points.length - 2] ?? tip;
	const length = Math.hypot(tip.x - from.x, tip.y - from.y);
	return length > 0 ? headAt(tip, (tip.x - from.x) / length, (tip.y - from.y) / length) : headAt(tip, 0, 1);
}
/**
* Each box's layer: the earliest that is not before the previous frame's layer and is free in
* its own lane. Frames of different lanes share a layer, as the engine's lane-aware layering
* lets an edge between lanes stay in one column, so CartScreen, AddItem and ItemAdded stack;
* time still never runs backwards, and a lane never holds two boxes in one layer.
*/
function frameLayers(sized) {
	const layers = {};
	const nextFree = /* @__PURE__ */ new Map();
	let previous = 0;
	for (const [k, b] of sized.entries()) {
		const layer = Math.max(previous, nextFree.get(b.lane) ?? 0);
		layers[boxId(k)] = layer;
		nextFree.set(b.lane, layer + 1);
		previous = layer;
	}
	return layers;
}
/** Lays the event model out with the swimlane engine, frames in time order. */
function swimlaneEventModel(input) {
	const { structure, sized, config, font, look, padding } = input;
	const model = swimlaneInLayers(graphOf(input), frameLayers(sized), { config });
	const lanes = lanesOf(input, model);
	const boxes = sized.map((b, k) => {
		const rect = topLeft(model.nodes.get(boxId(k)));
		return {
			...b,
			...rect,
			...input.placeText(k, rect)
		};
	});
	const relations = structure.relations.map((r, k) => {
		const points = model.edges.get(relationId(k)).points.map(({ x, y }) => ({
			x,
			y
		}));
		return {
			source: r.source,
			target: r.target,
			inferred: r.inferred,
			id: r.id,
			...r.astId === void 0 ? {} : { astId: r.astId },
			route: routeOf$1(sized[r.source], sized[r.target], r.source === r.target),
			points,
			head: head(points)
		};
	});
	return {
		font,
		...look,
		lanes,
		boxes,
		relations,
		padding,
		bounds: growRect(unionRects(drawn(lanes, boxes, relations)), padding)
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/layout/under.js
/**
* Relations drawn under their row (D659, amends D521): a same-lane relation that skips boxes of
* its lane, and the self loop. Planned before the lanes are stacked, in depths below each lane's
* top, so the lanes that hold them can grow while every box keeps v12's top.
*
* - A relation that skips boxes leaves its source's bottom, drops to a channel `underDrop` below
*   the lowest box bottom it spans, runs across and rises into its target's bottom.
* - Relations whose spans overlap take channels `underStep` apart, shorter spans higher; two
*   that only meet at a box can share one.
* - The ends on one box spread evenly between the ⅓ and ⅔ anchors of the relations between lanes
*   (one end sits at ½): those whose other box is to the left first, then those to the right,
*   each ordered so a deeper channel's legs stay outside a shallower one's run.
* - A self loop hangs `selfLoopDepth` under its box's bottom edge; a relation that runs under a
*   looped box takes a channel `underStep` below it.
*/
/** A box's bottom below its lane's top: boxes sit `lanePadding` below it (v12). */
const bottomOf = (b) => EVENTMODELING_METRICS.lanePadding + b.height;
function planUnder(relations, boxes, laneCount) {
	const rows = Array.from({ length: laneCount }, () => []);
	const place = [];
	for (const [k, b] of boxes.entries()) {
		const row = rows[b.lane];
		place.push(row.length);
		row.push(k);
	}
	const depth = rows.map(() => 0);
	const looped = /* @__PURE__ */ new Set();
	for (const { source, target } of relations) {
		const b = boxes[source];
		if (source !== target || !b) continue;
		looped.add(source);
		depth[b.lane] = Math.max(depth[b.lane] ?? 0, bottomOf(b) + EVENTMODELING_METRICS.selfLoopDepth);
	}
	const arcs = arcsOf(relations, boxes, place);
	const taken = rows.map((row) => row.map(() => 0));
	for (const arc of arcs) {
		arc.depth = channel(arc, rows[arc.lane], taken[arc.lane], boxes, looped);
		depth[arc.lane] = Math.max(depth[arc.lane] ?? 0, arc.depth);
	}
	spreadLegs(arcs, rows, boxes);
	const routes = /* @__PURE__ */ new Map();
	for (const arc of arcs) routes.set(arc.index, {
		from: arc.forward ? arc.left : arc.right,
		to: arc.forward ? arc.right : arc.left,
		depth: arc.depth
	});
	return {
		routes,
		depth
	};
}
/** The same-lane relations that skip a box, shorter spans first (they run higher), then left first. */
function arcsOf(relations, boxes, place) {
	const arcs = [];
	for (const [index, { source, target }] of relations.entries()) {
		const s = boxes[source];
		const t = boxes[target];
		if (!s || !t || s.lane !== t.lane) continue;
		const from = place[source] ?? 0;
		const to = place[target] ?? 0;
		const a = Math.min(from, to);
		const b = Math.max(from, to);
		if (b - a > 1) arcs.push({
			index,
			lane: s.lane,
			a,
			b,
			forward: from < to,
			depth: 0,
			left: 0,
			right: 0
		});
	}
	return arcs.sort((p, q) => p.b - p.a - (q.b - q.a) || p.a - q.a);
}
/**
* The arc's channel: `underDrop` under the lowest box it spans, `underStep` under a self loop it
* runs past and under every channel already taken over one of its gaps; then it takes them.
*/
function channel(arc, row, gaps, boxes, looped) {
	let y = 0;
	for (let p = arc.a; p <= arc.b; p++) {
		const k = row[p];
		const box = boxes[k];
		y = Math.max(y, bottomOf(box) + EVENTMODELING_METRICS.underDrop);
		if (looped.has(k)) y = Math.max(y, bottomOf(box) + EVENTMODELING_METRICS.selfLoopDepth + EVENTMODELING_METRICS.underStep);
	}
	for (let p = arc.a; p < arc.b; p++) {
		const g = gaps[p] ?? 0;
		if (g > 0) y = Math.max(y, g + EVENTMODELING_METRICS.underStep);
	}
	for (let p = arc.a; p < arc.b; p++) gaps[p] = Math.max(gaps[p] ?? 0, y);
	return y;
}
/**
* Each box's ends, evenly between its ⅓ and ⅔ anchors: those whose other box is to the left
* first, shallow to deep, then those to the right, deep to shallow, so no leg crosses the run of
* a shallower channel.
*/
function spreadLegs(arcs, rows, boxes) {
	const ends = /* @__PURE__ */ new Map();
	const add = (k, end) => {
		const list = ends.get(k);
		if (list) list.push(end);
		else ends.set(k, [end]);
	};
	for (const arc of arcs) {
		const row = rows[arc.lane];
		add(row[arc.a], {
			arc,
			right: true
		});
		add(row[arc.b], {
			arc,
			right: false
		});
	}
	const rank = (e) => e.right ? -e.arc.depth : e.arc.depth;
	for (const [k, list] of ends) {
		const box = boxes[k];
		list.sort((p, q) => Number(p.right) - Number(q.right) || rank(p) - rank(q));
		const lo = share(box.width, TARGET_ANCHOR);
		const room = share(box.width, SOURCE_ANCHOR) - lo;
		for (const [i, { arc, right }] of list.entries()) {
			const x = box.x + lo + room * (i + 1) / (list.length + 1);
			if (right) arc.left = x;
			else arc.right = x;
		}
	}
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/layout/layout.js
/**
* A `weight` variable's value: `bold` is v12's bold run style in the normal font, so a theme
* that keeps it measures and draws as before; `normal` is plain; a number is the font's weight.
*/
function weighted(value) {
	if (value === "bold") return {
		style: Style.Bold,
		weight: 400
	};
	const n = Number(value);
	return {
		style: 0,
		weight: Number.isFinite(n) ? n : 400
	};
}
/**
* `label` with `spacing` after each of its characters in its widths, as `letter-spacing` draws
* it. The label itself when there is no spacing.
*/
function spaced(label, spacing) {
	if (spacing === 0) return label;
	const widths = label.widths.map((w, k) => {
		let chars = 0;
		for (const run of label.lines[k] ?? []) chars += [...run.text].length;
		return w + spacing * chars;
	});
	return {
		...label,
		widths,
		width: Math.max(0, ...widths)
	};
}
/** The label and width measurements of one layout, in its font and the theme's text settings. */
function environment(font, { measurer, inline, theme, units, config }) {
	const options = { inline: tagsOnly(inline) };
	const label = (text, wrap, key, style, role) => layoutLabel(text, key, wrap, measurer, {
		...options,
		style,
		role
	});
	const name = weighted(theme.value("emNameFontWeight"));
	const nameFont = {
		...font,
		weight: name.weight
	};
	const lane = weighted(theme.value("emSwimlaneLabelFontWeight"));
	const laneFont = {
		family: font.family,
		size: theme.number("emSwimlaneLabelFontSize"),
		weight: lane.weight
	};
	const laneSpacing = theme.number("emSwimlaneLabelLetterSpacing");
	return {
		data: units?.id === "cell" && config.ascii?.charset === "ascii" ? (text, wrap) => layoutLiteralLine(text, font, wrap, measurer, Style.Mono) : (text, wrap) => label(literal(text), wrap, font, Style.Mono, "node"),
		name: (text, wrap) => label(text, wrap, nameFont, name.style, "node"),
		laneLabel: (text) => spaced(label(text, 1e400, laneFont, lane.style, "group"), laneSpacing),
		monoWidth: (text) => measurer.width(text, font, Style.Mono),
		look: {
			radius: theme.number("emBoxRadius"),
			laneRadius: theme.number("emSwimlaneRadius"),
			...name.weight === 400 ? {} : { nameWeight: name.weight },
			laneFont,
			laneSpacing
		}
	};
}
/** The boxes sized from their text and placed left to right (D521), with each lane's tallest. */
function sizeBoxes(model, structure, env) {
	const laneRight = structure.lanes.map(() => void 0);
	const laneTallest = structure.lanes.map(() => 0);
	const sized = [];
	const texts = [];
	let previous;
	for (const box of structure.boxes) {
		const frame = model.frames[box.frame];
		const text = boxText(env, box.name, box.data);
		const width = clamp(text.width + 2 * EVENTMODELING_METRICS.boxTextPadding, EVENTMODELING_METRICS.boxMinWidth, EVENTMODELING_METRICS.boxMaxWidth);
		const height = clamp(text.height + 2 * EVENTMODELING_METRICS.boxTextPadding, EVENTMODELING_METRICS.boxMinHeight, EVENTMODELING_METRICS.boxMaxHeight);
		const w = width + 2 * EVENTMODELING_METRICS.boxPadding;
		const h = height + 2 * EVENTMODELING_METRICS.boxPadding;
		const right = laneRight[box.lane];
		let x = EVENTMODELING_METRICS.contentStartX;
		if (previous) {
			const stagger = previous.x + previous.width + 2 * EVENTMODELING_METRICS.boxPadding - EVENTMODELING_METRICS.boxOverlap;
			x = right === void 0 ? stagger : Math.max(stagger, right + EVENTMODELING_METRICS.boxPadding);
		}
		laneRight[box.lane] = x + w;
		laneTallest[box.lane] = Math.max(laneTallest[box.lane] ?? 0, h);
		previous = {
			x,
			width: w
		};
		texts.push(text);
		sized.push({
			frame: box.frame,
			ast: frame.astId,
			kind: frame.kind,
			lane: box.lane,
			x,
			width: w,
			height: h,
			...text.clipped ? { clipped: true } : {}
		});
	}
	return {
		sized,
		texts,
		laneTallest
	};
}
/** Lays out an event model in px. */
function layoutEventModel(model, ctx) {
	const font = {
		family: ctx.theme.value("fontFamily"),
		size: ctx.theme.number("fontSize"),
		weight: 400
	};
	const env = environment(font, ctx);
	const { padding } = eventModelingConfig(ctx.config.eventmodeling, ctx.warn ?? ignore);
	const structure = eventModelStructure(model);
	const { sized, texts, laneTallest } = sizeBoxes(model, structure, env);
	if (ctx.config.layout === "swimlane") return swimlaneEventModel({
		structure,
		sized,
		laneLabel: (label) => env.laneLabel(label),
		placeText: (k, rect) => placeText(texts[k], rect),
		config: ctx.config,
		font,
		look: env.look,
		padding
	});
	let maxR = 0;
	for (const b of sized) maxR = Math.max(maxR, b.x + b.width + EVENTMODELING_METRICS.boxPadding);
	const under = planUnder(structure.relations, sized, structure.lanes.length);
	const lanes = [];
	let y = 0;
	for (const [k, lane] of structure.lanes.entries()) {
		const fit = Math.max(EVENTMODELING_METRICS.laneMinHeight, laneTallest[k] ?? 0) + 2 * EVENTMODELING_METRICS.lanePadding;
		const height = Math.max(fit, under.depth[k] + EVENTMODELING_METRICS.lanePadding);
		const text = env.laneLabel(lane.label);
		const labelAt = {
			x: EVENTMODELING_METRICS.laneLabelX,
			y: y + EVENTMODELING_METRICS.laneLabelY
		};
		lanes.push({
			index: lane.index,
			band: lane.band,
			...lane.namespace === void 0 ? {} : { namespace: lane.namespace },
			id: `lane:${lane.index}`,
			x: 0,
			y,
			width: maxR + EVENTMODELING_METRICS.lanePadding,
			height,
			labelAt,
			label: placed(text, labelAt.x, labelAt.y - text.baseline)
		});
		y += height + EVENTMODELING_METRICS.laneGap;
	}
	const boxes = sized.map((b, k) => {
		const top = (lanes[b.lane]?.y ?? 0) + EVENTMODELING_METRICS.lanePadding;
		return {
			...b,
			y: top,
			...placeText(texts[k], {
				...b,
				y: top
			})
		};
	});
	const { departures, loops } = planDepartures(structure.relations, boxes, lanes, underBoxesOf(under.routes, structure.relations));
	const first = structure.relations.map((r, k) => relationOf(r, boxes, lanes, under.routes.get(k), departures.get(k), loops.get(r.source)));
	const lines = detourRoutes(first, boxes, lanes);
	const relations = first.map((r, k) => {
		const { points, noDetour } = lines[k];
		return {
			...r,
			points,
			head: headOf(points),
			...noDetour ? { noDetour } : {}
		};
	});
	return {
		font,
		...env.look,
		lanes,
		boxes,
		relations,
		padding,
		bounds: growRect(union(drawn(lanes, boxes, relations)), padding)
	};
}
/** For a layout run without a `warn` sink (unit tests, the invariants). */
const ignore = () => void 0;
/** The box indices that have an `under` route ending on their bottom edge. */
function underBoxesOf(routes, relations) {
	const out = /* @__PURE__ */ new Set();
	for (const k of routes.keys()) {
		const r = relations[k];
		out.add(r.source);
		out.add(r.target);
	}
	return out;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const placed = (text, x, y) => ({
	x,
	y,
	width: text.width,
	height: text.height,
	text
});
/**
* The name (in its weight) and data (mono, D523), each wrapped at 430, and lines past what the greatest
* box holds left out: the data's from the end first, then the name's.
*/
function boxText(env, name, data) {
	const room = EVENTMODELING_METRICS.boxMaxHeight - 2 * EVENTMODELING_METRICS.boxTextPadding;
	const fullName = env.name(name, EVENTMODELING_METRICS.textWrap);
	const nameLabel = upTo(fullName, room);
	const gap = nameLabel.lineHeight;
	const fullData = data === void 0 || data === "" ? void 0 : dataLabel(env, data);
	const dataLabelFit = fullData === void 0 ? void 0 : upTo(fullData, room - nameLabel.height - gap);
	const shown = dataLabelFit && dataLabelFit.lines.length > 0 ? dataLabelFit : void 0;
	const clipped = nameLabel.lines.length < fullName.lines.length || fullData !== void 0 && (shown?.lines.length ?? 0) < fullData.lines.length;
	return {
		name: nameLabel,
		...shown ? { data: shown } : {},
		gap,
		width: Math.max(nameLabel.width, shown?.width ?? 0),
		height: clipped ? room : nameLabel.height + (shown ? gap + shown.height : 0),
		clipped
	};
}
/** The characters core's label layout reads as markup in plain text, as character references. */
const ESCAPES = {
	"&": "&amp;",
	"<": "&lt;",
	"\\": "&#92;"
};
const MARKUP = /[&<\\]/g;
const BLANKS = /[ \t]/g;
/**
* `text` as written, through core's label layout (D523): `&`, `<` and `\` become character
* references, which the layout decodes back to the characters after it has read tags, entities
* and `\n` breaks, so none is read as markup and each is measured as drawn; each blank is a
* no-break space, so a run of them stays (v12's `&nbsp;`) while a line can still wrap there. No
* core change.
*/
const literal = (text) => text.replace(MARKUP, (m) => ESCAPES[m] ?? m).replace(BLANKS, "\xA0");
/**
* The data as one left-aligned label in mono: each source line laid out on its own, as written
* ({@link literal}), wrapped at 430 less its indentation, which `indents` keeps. Tabs go to
* the next tab stop first (`expandTabs`; the parser's data text has none left). A blank line
* stays a blank line.
*/
function dataLabel(env, text) {
	const lines = [];
	const indents = [];
	const widths = [];
	let lineHeight = 0;
	let baseline = 0;
	for (const written of text.split("\n")) {
		const source = expandTabs(written);
		const body = source.trimStart();
		const lead = source.slice(0, source.length - body.length);
		const indent = lead === "" ? 0 : Math.min(env.monoWidth(lead), EVENTMODELING_METRICS.textWrap / 2);
		const label = env.data(body, EVENTMODELING_METRICS.textWrap - indent);
		lineHeight = label.lineHeight;
		baseline = label.baseline;
		if (label.lines.length === 0) {
			lines.push([]);
			indents.push(0);
			widths.push(0);
			continue;
		}
		for (const [i, line] of label.lines.entries()) {
			lines.push(line);
			indents.push(indent + (label.indents[i] ?? 0));
			widths.push(indent + (label.widths[i] ?? 0));
		}
	}
	return measured({
		lines,
		indents,
		widths,
		lineHeight,
		baseline,
		left: true
	});
}
function measured({ lines, indents, widths, lineHeight, baseline, left }) {
	let width = 0;
	for (const w of widths) width = Math.max(width, w);
	return {
		lines,
		indents,
		widths,
		width,
		height: lines.length * lineHeight,
		lineHeight,
		baseline,
		...left ? { left } : {}
	};
}
/** `label` with only the lines that fit in `room`. */
function upTo(label, room) {
	if (label.height <= room) return label;
	const n = label.lineHeight > 0 ? Math.max(0, Math.floor(room / label.lineHeight)) : 0;
	return measured({
		lines: label.lines.slice(0, n),
		indents: label.indents.slice(0, n),
		widths: label.widths.slice(0, n),
		lineHeight: label.lineHeight,
		baseline: label.baseline,
		left: label.left === true
	});
}
/**
* The text block centred in the box (v12's middle-aligned table cell inside the 10 px inset):
* the name centred on the box, the data starting at the text area's left edge.
*/
function placeText(text, { x, y, width, height }) {
	const inset = EVENTMODELING_METRICS.boxPadding + EVENTMODELING_METRICS.boxTextPadding;
	const top = y + (height - text.height) / 2;
	const name = placed(text.name, x + (width - text.name.width) / 2, top);
	if (!text.data) return { name };
	return {
		name,
		data: placed(text.data, x + inset, top + text.name.height + text.gap)
	};
}
/** A relation's route and first line; {@link detourRoutes} may redraw it and the head follows. */
function relationOf(r, boxes, lanes, below, leaves, legs) {
	const s = boxes[r.source];
	const t = boxes[r.target];
	const [route, points] = bentRoute(r, s, t, lanes[s.lane]?.y ?? 0, below, legs) ?? straightRoute(s, t, upward(r, boxes, lanes), leaves);
	return {
		source: r.source,
		target: r.target,
		inferred: r.inferred,
		id: r.id,
		...r.astId === void 0 ? {} : { astId: r.astId },
		route,
		points
	};
}
/** A self loop, or a relation under its row (D659); `undefined` for any other. */
function bentRoute(r, s, t, laneTop, below, legs) {
	if (r.source === r.target) {
		const [from, end] = legs;
		return ["self", underRow(s, s, from, end, s.y + s.height + EVENTMODELING_METRICS.selfLoopDepth)];
	}
	if (!below) return void 0;
	return ["under", underRow(s, t, below.from, below.to, laneTop + below.depth)];
}
/**
* A relation to the next box of its lane (`along`, D521), or between lanes: v12's segment to ⅓
* of the target's width, from `leaves` on the source's edge (D743; v12's ⅔ when it is the only
* relation leaving that side).
*/
function straightRoute(s, t, up, leaves) {
	if (up === void 0) return ["along", [{
		x: s.x + s.width,
		y: s.y + s.height / 2
	}, {
		x: t.x,
		y: t.y + t.height / 2
	}]];
	return [up ? "up" : "down", [{
		x: leaves ?? s.x + share(s.width, SOURCE_ANCHOR),
		y: up ? s.y : s.y + s.height
	}, {
		x: t.x + share(t.width, TARGET_ANCHOR),
		y: up ? t.y + t.height : t.y
	}]];
}
/** Down from the source's bottom at `from`, across at `channel`, up into the target's at `to`. */
function underRow(s, t, from, to, channel) {
	return [
		{
			x: from,
			y: s.y + s.height
		},
		{
			x: from,
			y: channel
		},
		{
			x: to,
			y: channel
		},
		{
			x: to,
			y: t.y + t.height
		}
	];
}
/** v12's arrowhead (`0 0, 10 3.5, 0 7`, tip at the line's end) along the last segment. */
function headOf(points) {
	const tip = points[points.length - 1];
	const from = points[points.length - 2] ?? tip;
	const dx = tip.x - from.x;
	const dy = tip.y - from.y;
	const length = Math.hypot(dx, dy);
	return headAt(tip, length > 0 ? dx / length : 0, length > 0 ? dy / length : 1);
}
const union = unionRects;
const T = {
	/** `eventmodeling`, before `%%`, a `\s` character or the end (else it is an `Id`). */
	Header: 16,
	Resetframe: 17,
	Readmodel: 18,
	Processor: 19,
	Timeframe: 20,
	Command: 21,
	Entity: 22,
	Event: 23,
	Jsobj: 24,
	Figma: 25,
	Given: 26,
	Json: 27,
	Salt: 28,
	Html: 29,
	Text: 30,
	Data: 31,
	Note: 32,
	When: 33,
	Then: 34,
	Rmo: 35,
	Cmd: 36,
	Evt: 37,
	Pcr: 38,
	Uri: 39,
	/** `->>`. */
	Arrow: 40,
	Gwt: 41,
	Ui: 42,
	Md: 43,
	Tf: 44,
	/** `[[`. */
	OpenRef: 45,
	/** `]]`. */
	CloseRef: 46,
	Rf: 47,
	/** The backtick around a data type. */
	Backtick: 48,
	/** `.`. */
	Dot: 49,
	/** EM_ID: `[_a-zA-Z][\w_]*`, ASCII only. */
	Id: 50,
	/** EM_FID: one to three digits (`1234` is `123` then `4`). */
	FrameId: 51,
	/**
	* EM_DATA_INLINE: `{` to the last `}` on its line, or `"` or `'` to the last of its kind on
	* its line (regex `.`: LF, CR, U+2028 and U+2029 end a line). Greedy: it takes later frames.
	*/
	DataInline: 52,
	/**
	* EM_DATA_BLOCK: `{`, blanks, a line break, then up to a `}` that starts a line and ends at a
	* line break (taken), a `\s` character or the end.
	*/
	DataBlock: 53,
	/** `accDescr: …` to `%%` or the line end, or `accDescr {…}`, with the blanks before it. */
	AccDescr: 54,
	/** `accTitle: …` to `%%` or the line end, with the blanks before it. */
	AccTitle: 55,
	/** `title …` to `%%` or the line end (or `title` alone), with the blanks before it. */
	Title: 56,
	/** A `---` … `---` block in the body (EM_YAML). Hidden in v12: trivia. */
	Yaml: 57,
	/** `/* … *\/` (EM_ML_COMMENT). Hidden in v12: trivia. */
	BlockComment: 58,
	/** `//` to the line end (EM_SL_COMMENT). Hidden in v12: trivia. */
	LineComment: 59
};
/**
* The word keywords in Chevrotain's order (longest first). A word run that equals one is that
* keyword; any other run is an `Id` (the keywords' longer alternative), so the order only
* decides `eventmodeling`, whose lookahead may fail (then `event` matches and the run is an
* `Id`).
*/
const KEYWORDS = /* @__PURE__ */ new Map([
	["resetframe", T.Resetframe],
	["readmodel", T.Readmodel],
	["processor", T.Processor],
	["timeframe", T.Timeframe],
	["command", T.Command],
	["entity", T.Entity],
	["event", T.Event],
	["jsobj", T.Jsobj],
	["figma", T.Figma],
	["given", T.Given],
	["json", T.Json],
	["salt", T.Salt],
	["html", T.Html],
	["text", T.Text],
	["data", T.Data],
	["note", T.Note],
	["when", T.When],
	["then", T.Then],
	["rmo", T.Rmo],
	["cmd", T.Cmd],
	["evt", T.Evt],
	["pcr", T.Pcr],
	["uri", T.Uri],
	["gwt", T.Gwt],
	["ui", T.Ui],
	["md", T.Md],
	["tf", T.Tf],
	["rf", T.Rf]
]);
/** The short form of each kind keyword (parser, facet). */
const KINDS = {
	[T.Ui]: "ui",
	[T.Pcr]: "pcr",
	[T.Processor]: "pcr",
	[T.Cmd]: "cmd",
	[T.Command]: "cmd",
	[T.Rmo]: "rmo",
	[T.Readmodel]: "rmo",
	[T.Evt]: "evt",
	[T.Event]: "evt"
};
/** The kind keywords, short forms first, in the order the facet offers them. */
const KIND_LIST = [
	T.Ui,
	T.Pcr,
	T.Processor,
	T.Cmd,
	T.Command,
	T.Rmo,
	T.Readmodel,
	T.Evt,
	T.Event
];
/** The data types, written between backticks. */
const DATA_TYPES = [
	T.Json,
	T.Jsobj,
	T.Figma,
	T.Salt,
	T.Uri,
	T.Md,
	T.Html,
	T.Text
];
/** Each text statement's keyword (its token holds its text too). */
const TEXT_WORD = {
	[T.Title]: "title",
	[T.AccTitle]: "accTitle",
	[T.AccDescr]: "accDescr"
};
/**
* Trivia for the event modeling parser: the comment and directive kinds and the hidden YAML and `/* *\/`
* and `//` comments. In-text `%%` comments are `Kind.Comment` and `%%{…}%%` directives
* `Kind.Directive`, like the spans v12 removed before lexing. Whitespace (EM_WS, line breaks
* included) writes no token: v12 skipped it.
*/
const EVENTMODELING_TRIVIA = /* @__PURE__ */ kindSet(Kind.Comment, Kind.Directive, T.Yaml, T.BlockComment, T.LineComment);
T.Header, { ...Object.fromEntries([...KEYWORDS].map(([word, kind]) => [kind, word])) }, T.Arrow, T.OpenRef, T.CloseRef, T.Backtick, T.Dot, T.Id, T.FrameId, T.DataInline, T.DataBlock, T.AccDescr, T.AccTitle, T.Title, T.Yaml, Kind.Directive, Kind.Comment, T.BlockComment, T.LineComment, Kind.Error;
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/parser/lexer.js
/**
* Event modeling lexer: the token rules of v12's Chevrotain lexer (`@mermaid-js/parser@2.0.1`,
* built from `event-modeling.langium`, which does not import `common.langium`), in its order, as
* dumped from the 2.0.1 runtime (parser-method §1, D213):
*
*   the keywords, longest first (`eventmodeling` … `rf`, with `->>`, `[[`, `]]`, the backtick and `.`
*   among them), EM_ID, EM_FID, EM_DATA_INLINE, EM_DATA_BLOCK, EM_ACC_DESCR, EM_ACC_TITLE,
*   EM_TITLE, EM_WS (skipped), EM_YAML, EM_DIRECTIVE, EM_SINGLE_LINE_COMMENT, EM_ML_COMMENT,
*   EM_SL_COMMENT (hidden).
*
* Chevrotain facts it reproduces: the first rule in order wins, except that every word keyword
* has EM_ID as its longer alternative, so a word is a keyword only as a whole `[_a-zA-Z]\w*`
* run (`tf01`, `evtA` are names) and a keyword can never be a name. `eventmodeling` is a keyword
* only before `%%`, a `\s` character or the end (`eventmodeling-beta` is the name
* `eventmodeling`, then an error). EM_ID comes before the title and accessibility rules, so they
* match only where blanks start them: `title` after a line break (which EM_WS takes, with the
* blanks after it) is a name, `title` after a blank on its line is EM_TITLE, which takes
* `title` alone before any other character (`a titleBar` is `a`, ` title`, `Bar`). Blanks
* before `%%`, `/*` and `//` are EM_WS's, so those images never start with blanks. EM_DATA_INLINE
* is greedy to the last closer on its line (regex `.`: LF, CR, U+2028 and U+2029 end it) and
* comes before EM_DATA_BLOCK; EM_DATA_BLOCK's optional body is tried first, so the first
* closing `}` after a line break in the body wins, and only without one does a `}` right after
* the opening line break close it. `\s` is JS's; `\w` is ASCII. Where no rule matches it writes
* one `Error` token over the characters up to the next offset where one does, as Chevrotain
* skips them.
*
* Like treemap's and wardley's lexers it lexes the text v12 lexed (pitfall 1): the source view
* (`eventModelingView`) cuts the directives v12 removed (v12 kept the comment lines for this
* type, which lex as EM_SINGLE_LINE_COMMENT), and marks the tag quotes it turned into `'`; every token maps back to its range in the source, which is never
* rewritten, and each removed span is a trivia token in source order. v12 turned CRLF and CR
* into LF; here a CRLF is one line break and a lone CR is one, as LF would be.
*
* Every scan is linear in the text (R-PARSE-7, pitfall 5). In v12, lines of unclosed `{`, of
* unclosed `/*`, of unclosed `accDescr {` and of unclosed `%%{` each rescan to the end, and a
* line of `{`, `"` or `'` with no closer rescans the line from each; here each search for a
* closer serves every later start before what it found, and a line's last closer of each kind
* is found once.
*/
const HEADER$1 = "eventmodeling";
/** EM_DATA_INLINE's openers and their closers, by memo index. */
const OPENERS = [
	123,
	34,
	39
];
const CLOSERS = [
	125,
	34,
	39
];
/** The shared terminals' kinds, and about how many characters one token takes. */
const OPTIONS = {
	accDescr: T.AccDescr,
	accTitle: T.AccTitle,
	title: T.Title,
	yaml: T.Yaml,
	charsPerToken: 4,
	trim: false
};
/**
* Lex the event modeling body `src[from…]`. `view` comes from `eventModelingView` (core's
* view with the comment lines kept).
*/
function lex(src, from, view) {
	return new EventModelingLexer(src, from, view, OPTIONS).run();
}
/** One lex. Offsets are into {@link text}; {@link emit} maps them to the source. */
var EventModelingLexer = class extends RuleLexer {
	lineEnds = {
		from: -1,
		at: -2
	};
	/** By closer, as {@link CLOSERS}. */
	lastOnLine = [
		0,
		1,
		2
	].map(() => ({
		end: -1,
		from: -1,
		last: -1
	}));
	blockClosers = {
		from: -1,
		at: -2
	};
	commentEnds = {
		from: -1,
		at: -2
	};
	/** The end of the rule that matches at `p` (its kind in {@link kind}), or -1. */
	scan(p) {
		const c = this.text.charCodeAt(p);
		if (isLetter(c) || c === 95) return this.word(p);
		const e = this.symbol(p, c);
		if (e !== -2) return e;
		if (isSpace(c)) {
			const t = isBlank(c) ? this.accessibility(p) : -1;
			return t >= 0 ? t : this.match(-1, this.spaces(p));
		}
		return this.hidden(p, c);
	}
	/**
	* The keywords that are symbols, EM_FID and the data rules, at `p` (`c`): the end, -1 when the
	* character starts one of them and none matches, or {@link UNSET} when it starts none.
	*/
	symbol(p, c) {
		const { text } = this;
		if (c === 45) return text.startsWith("->>", p) ? this.match(T.Arrow, p + 3) : this.yaml(p);
		if (c === 91 || c === 93) {
			if (text.charCodeAt(p + 1) !== c) return -1;
			return this.match(c === 91 ? T.OpenRef : T.CloseRef, p + 2);
		}
		if (c === 96) return this.match(T.Backtick, p + 1);
		if (c === 46) return this.match(T.Dot, p + 1);
		if (isDigit(c)) {
			let j = p + 1;
			while (j < p + 3 && isDigit(text.charCodeAt(j))) j++;
			return this.match(T.FrameId, j);
		}
		const closer = OPENERS.indexOf(c);
		if (closer < 0) return -2;
		const e = this.inline(p, closer);
		return e >= 0 || c !== 123 ? e : this.block(p);
	}
	/** The hidden rules after EM_WS: EM_YAML is {@link symbol}'s, then `%%` and `/` comments. */
	hidden(p, c) {
		const d = this.text.charCodeAt(p + 1);
		if (c === 37 && d === 37) {
			const e = this.directive(p);
			return e >= 0 ? e : this.match(Kind.Comment, this.lineEnd(p + 2));
		}
		if (c !== 47) return -1;
		if (d === 42) return this.blockComment(p);
		return d === 47 ? this.match(T.LineComment, this.lineEnd(p + 2)) : -1;
	}
	/**
	* A word run from a letter or `_`: the keyword it equals, else EM_ID (every keyword's longer
	* alternative). `eventmodeling` needs `(?:(?=%%)|(?!\S))` after it.
	*/
	word(p) {
		const { text } = this;
		let j = p + 1;
		while (isWord(text.charCodeAt(j))) j++;
		const word = text.slice(p, j);
		if (word === HEADER$1) {
			const c = text.charCodeAt(j);
			const ok = j >= this.n || isSpace(c) || c === 37 && text.charCodeAt(j + 1) === 37;
			return this.match(ok ? T.Header : T.Id, j);
		}
		return this.match(KEYWORDS.get(word) ?? T.Id, j);
	}
	/**
	* EM_DATA_INLINE from `p`: `\{(.*)\}`, `"(.*)"` or `'(.*)'`, to the last closer of its kind
	* on the line (`which`: its index in {@link CLOSERS}).
	*/
	inline(p, which) {
		const end = this.lineEndOf(p + 1);
		const memo = this.lastOnLine[which];
		if (!memo) return -1;
		if (memo.end !== end || p < memo.from) {
			const closer = CLOSERS[which];
			let last = -1;
			for (let j = end - 1; j > p; j--) if (this.text.charCodeAt(j) === closer) {
				last = j;
				break;
			}
			memo.end = end;
			memo.from = p;
			memo.last = last;
		}
		return memo.last > p ? this.match(T.DataInline, memo.last + 1) : -1;
	}
	/**
	* EM_DATA_BLOCK: `\{[\t ]*\r?\n(?:[\S\s]*?\r?\n)?\}(?:\r?\n|(?!\S))`. The optional group is
	* tried first: the first `}` after a line break inside the body that closes; failing that, a
	* `}` that starts the body.
	*/
	block(p) {
		const b = this.blanks(p + 1);
		const nl = this.newline(b);
		if (nl === 0) return -1;
		const body = b + nl;
		const q = this.blockCloser(body + 1);
		if (q >= 0) return this.match(T.DataBlock, this.closer(q + 1));
		if (this.text.charCodeAt(body) !== 125) return -1;
		const e = this.closer(body + 1);
		return e < 0 ? -1 : this.match(T.DataBlock, e);
	}
	/**
	* The first `}` at or after `q` that follows a line break and is followed by a line break, a
	* `\s` character or the end, or -1. One search serves every start before what it found.
	*/
	blockCloser(q) {
		return this.search(this.blockClosers, q, (from) => {
			const { text } = this;
			for (let k = text.indexOf("}", from); k !== -1; k = text.indexOf("}", k + 1)) if (isBreak(text.charCodeAt(k - 1)) && this.closer(k + 1) >= 0) return k;
			return -1;
		});
	}
	/** EM_ML_COMMENT: `/\*[\s\S]*?\*\/` from `p`. */
	blockComment(p) {
		const close = this.search(this.commentEnds, p + 2, (from) => this.text.indexOf("*/", from));
		return close < 0 ? -1 : this.match(T.BlockComment, close + 2);
	}
	/**
	* A search for the first position at or after `q` that `find` finds, which holds for every
	* start: one search serves every later start up to what it found.
	*/
	search(memo, q, find) {
		const { at } = memo;
		if (at !== -2 && q >= memo.from && (at === -1 || q <= at)) return at;
		memo.from = q;
		memo.at = find(q);
		return memo.at;
	}
	/** The first line terminator of regex `.` (LF, CR, U+2028, U+2029) at or after `q`. */
	lineEndOf(q) {
		return this.search(this.lineEnds, q, (from) => {
			let j = from;
			while (j < this.n && !isLineEnd(this.text.charCodeAt(j))) j++;
			return j;
		});
	}
	/**
	* The length of the line break at `q` (`\r?\n` or a lone CR, which v12 read as LF), or 0. A
	* CR that ends the source is one break on its own, not a CRLF with the appended line break.
	*/
	newline(q) {
		return this.newlineInSource(q);
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/parser/view.js
/**
* The text v12's event modeling lexer read (#600): core's preprocess and source view, with the
* `%%` comment lines kept.
*/
/**
* `src` as v12's event modeling lexer read it: core's preprocess (front matter, directives) and
* the source view over the body with default options (v12 ran every shared rewrite), except
* that the `%%` comment lines stay. v12's event modeling db set `preserveCommentsWhenParsing`, so
* its parser read `withComments` (directives removed, comment lines kept, nothing trimmed), and
* its lexer took them as hidden EM_SINGLE_LINE_COMMENT tokens.
*
* Core's view has no option to keep them (no core change in spec #527), so this takes the view
* of a copy of `src` in which every `%` of each comment span is replaced (a same-length edit,
* which no other rewrite reads: tag quotes and dropped semicolons come out as v12's), and reads
* its text back from `src` through its runs. Every `%`, not the first: a span holds the rest of
* its line, and after a U+2028 or U+2029 in it (a line start to core) a `%%` would open a new
* span. Rounds repeat until the view has no comment span; each removes at least one `%`.
*/
function eventModelingView(src, pre = preprocess(src)) {
	const directives = pre.directives.map((d) => d.range).sort((a, b) => a.start - b.start);
	let copy = src;
	let view = sourceView(copy, pre.bodyStart, directives);
	while (view.holes.some((h) => h.kind === "comment")) {
		const next = uncomment(copy, view.holes, directives);
		if (next === copy) break;
		copy = next;
		view = sourceView(copy, pre.bodyStart, directives);
	}
	if (copy === src) return {
		bodyStart: pre.bodyStart,
		view
	};
	return {
		bodyStart: pre.bodyStart,
		view: {
			...view,
			text: textOf(src, view)
		}
	};
}
/**
* `copy` with every `%` of its comment spans replaced, outside the directives (a comment span
* may start inside a directive v12 removed first: its `^\s*` then matched the line break the
* directive left).
*/
function uncomment(copy, holes, directives) {
	const parts = [];
	let at = 0;
	let d = 0;
	for (const h of holes) {
		if (h.kind !== "comment") continue;
		for (let k = copy.indexOf("%", Math.max(h.start, at)); k !== -1 && k < h.end;) {
			while (d < directives.length && (directives[d]?.end ?? 0) <= k) d++;
			const cut = directives[d];
			if (cut && cut.start <= k) {
				k = copy.indexOf("%", cut.end);
				continue;
			}
			parts.push(copy.slice(at, k), "_");
			at = k + 1;
			k = copy.indexOf("%", at);
		}
	}
	return at === 0 ? copy : parts.join("") + copy.slice(at);
}
/** `src` without the view's removed spans: its runs read from `src`. */
function textOf(src, view) {
	const { runs } = view;
	if (!runs) return src;
	const parts = [];
	for (let k = 0; k < runs.length; k += 2) {
		const from = runs[k + 1] ?? 0;
		const length = (runs[k + 2] ?? view.text.length) - (runs[k] ?? 0);
		parts.push(src.slice(from, from + length));
	}
	return parts.join("");
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/parser/convert.js
/**
* D523: a data token's text: between the braces (`{ … }`, the first and the last) or the quotes
* (`"…"`, `'…'`), without its blank first and last lines, each line's trailing blanks, and the
* indentation its lines share. Tabs are expanded to the next tab stop first (`expandTabs`,
* columns from the start of each line of the text), so tab indentation loses its common indent
* and nests as written.
*/
function dataText(image) {
	const lines = (image.charCodeAt(0) === 123 ? image.slice(1, image.lastIndexOf("}")) : image.slice(1, -1)).split("\n").map(expandTabs);
	let first = 0;
	let last = lines.length - 1;
	while (first <= last && (lines[first] ?? "").trim() === "") first++;
	while (last >= first && (lines[last] ?? "").trim() === "") last--;
	let indent = 1e400;
	for (let k = first; k <= last; k++) {
		const line = lines[k] ?? "";
		const body = line.trimStart();
		if (body !== "") indent = Math.min(indent, line.length - body.length);
	}
	const out = [];
	for (let k = first; k <= last; k++) {
		const line = lines[k] ?? "";
		out.push(line.slice(Math.min(indent, line.length)).trimEnd());
	}
	return out.join("\n");
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/parser/normalise.js
/**
* v12's validator (`event-modeling-validator.ts`), which its render never ran: the kinds a
* frame of each kind may take input from, and how its message names them.
*/
const ALLOWED = {
	cmd: [
		["ui", "pcr"],
		"command",
		"ui or processor"
	],
	evt: [
		["cmd"],
		"event",
		"command"
	],
	rmo: [
		["evt"],
		"read model",
		"event"
	],
	pcr: [
		["rmo"],
		"processor",
		"read model"
	],
	ui: [
		["rmo"],
		"ui",
		"read model"
	]
};
/** v12's validator message for a `target` frame taking input from a `source` keyword. */
function invalidSourceMessage(target, source) {
	const [, label, expected] = ALLOWED[target];
	return `A ${label} can only receive input from a ${expected}, not from '${source}'.`;
}
/** Whether v12's validator allows a `target` frame to take input from a `source` frame. */
function allowsSource(target, source) {
	return ALLOWED[target][0].includes(source);
}
/** One D525 warning kind: every case, reported once at the first (D226). */
var Cases = class {
	list = [];
	add(message, range) {
		this.list.push({
			message,
			range
		});
	}
	report(st, code) {
		const [first, ...rest] = this.list;
		if (!first) return;
		st.diagnostics.warning(code, first.message, first.range, rest.length ? { related: rest } : {});
	}
};
function data(node) {
	return node.type ? {
		text: node.text,
		type: node.type.value
	} : { text: node.text };
}
function normalise(parsed, st, frontMatterTitle) {
	const frames = [];
	const entities = [];
	const dataBlocks = [];
	const notes = [];
	const gwts = [];
	const dataNames = /* @__PURE__ */ new Set();
	const entityNames = /* @__PURE__ */ new Set();
	for (const { node, kind } of parsed.frames) {
		const frame = {
			id: node.frame.value,
			reset: node.reset,
			kind,
			keyword: node.kind.value,
			name: node.name.value,
			sources: node.children.map((s) => s.frame.value),
			sourceAstIds: node.children.map((s) => s.id),
			...node.dataRef && { dataRef: node.dataRef.value },
			...node.data && { data: data(node.data) },
			astId: node.id
		};
		frames.push(frame);
	}
	for (const node of parsed.children) if (node.type === "Entity") {
		entityNames.add(node.name.value);
		entities.push({
			name: node.name.value,
			astId: node.id
		});
	} else if (node.type === "Data") {
		dataNames.add(node.name.value);
		dataBlocks.push({
			name: node.name.value,
			data: data(node.data),
			astId: node.id
		});
	} else if (node.type === "Note") notes.push({
		frame: node.frame.value,
		data: data(node.data),
		astId: node.id
	});
	else if (node.type === "Gwt") {
		const steps = (list) => list.map((s) => ({
			kind: parsed.stepKinds.get(s) ?? "evt",
			keyword: s.kind.value,
			name: s.name.value
		}));
		gwts.push({
			frame: node.frame.value,
			given: steps(node.given),
			when: steps(node.when),
			then: steps(node.then),
			astId: node.id
		});
	}
	const frameAt = firstFrameAt(frames);
	symbols(parsed, st, frameAt, dataNames, entityNames);
	warnings(parsed, st, frames, frameAt, dataNames);
	return {
		frames,
		entities,
		dataBlocks,
		notes,
		gwts,
		...titleOf(parsed.title?.text ?? "", parsed.title?.id, frontMatterTitle),
		accTitle: parsed.accTitle?.text ?? "",
		accDescr: parsed.accDescr?.text ?? "",
		warnings: st.diagnostics.list.filter((d) => d.severity === "warning" && d.code.startsWith("EVENTMODELING_"))
	};
}
/** D218: the in-text title if non-empty, else the front matter's. */
function titleOf(inText, astId, frontMatter) {
	if (inText) return {
		title: inText,
		titleAstId: astId
	};
	return frontMatter ? { title: frontMatter } : {};
}
/**
* D528: frame ids, data names and entity names, defined at their first declaration (a repeat is
* a reference to it) and referenced from `->>`, `note`, `gwt` and `[[ ]]`. A reference to a
* name nothing declares is left out (radar's D358).
*/
function symbols(parsed, st, frameAt, dataNames, entityNames) {
	const seen = /* @__PURE__ */ new Set();
	const declare = (kind, name) => {
		const key = `${kind}:${name.value}`;
		st.symbol(name.value, kind, name.range, seen.has(key) ? "ref" : "def");
		seen.add(key);
	};
	const refer = (kind, name, known) => {
		if (known) st.symbol(name.value, kind, name.range, "ref");
	};
	for (const node of parsed.children) if (node.type === "Frame") {
		declare("frame", node.frame);
		for (const s of node.children) refer("frame", s.frame, frameAt.has(s.frame.value));
		if (node.dataRef) refer("data", node.dataRef, dataNames.has(node.dataRef.value));
	} else if (node.type === "Entity") declare("entity", node.name);
	else if (node.type === "Data") declare("data", node.name);
	else if (node.type === "Note") refer("frame", node.frame, frameAt.has(node.frame.value));
	else if (node.type === "Gwt") {
		refer("frame", node.frame, frameAt.has(node.frame.value));
		for (const s of [
			...node.given,
			...node.when,
			...node.then
		]) refer("entity", s.name, entityNames.has(s.name.value));
	}
}
/** D525: one warning per kind, at its first case, the others in `related`. */
function warnings(parsed, st, frames, frameAt, dataNames) {
	const invalid = new Cases();
	const unknownSource = new Cases();
	const unknownData = new Cases();
	const unknownFrame = new Cases();
	parsed.frames.forEach(({ node, kind }, index) => {
		for (const s of node.children) {
			const id = s.frame.value;
			const at = frameAt.get(id);
			const source = at === void 0 ? void 0 : frames[at];
			if (source && at !== void 0 && at <= index && !allowsSource(kind, source.kind)) invalid.add(invalidSourceMessage(kind, source.keyword), s.frame.range);
			if (at === void 0) {
				if (parsed.failedIds.has(id)) continue;
				unknownSource.add(`Frame ${node.frame.value} names the source frame ${id}, which no frame has, so no relation is drawn from it.`, s.frame.range);
			} else if (at > index) unknownSource.add(`Frame ${node.frame.value} names the source frame ${id}, which comes after it, so no relation is drawn from it: a source must come first.`, s.frame.range);
		}
		if (node.dataRef && !dataNames.has(node.dataRef.value)) unknownData.add(`Frame ${node.frame.value} refers to the data \`${node.dataRef.value}\`, which no \`data\` block defines, so it shows no data from it.`, node.dataRef.range);
	});
	for (const node of parsed.children) {
		if (node.type !== "Note" && node.type !== "Gwt") continue;
		const id = node.frame.value;
		if (!frameAt.has(id) && !parsed.failedIds.has(id)) {
			const what = node.type === "Note" ? "This note" : "This `gwt`";
			unknownFrame.add(`${what} is on frame ${node.frame.value}, which no frame has.`, node.frame.range);
		}
	}
	invalid.report(st, EVENTMODELING_INVALID_SOURCE);
	unknownSource.report(st, EVENTMODELING_UNKNOWN_SOURCE);
	unknownData.report(st, EVENTMODELING_UNKNOWN_DATA);
	unknownFrame.report(st, EVENTMODELING_UNKNOWN_FRAME);
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/parser/parser.js
/**
* Event modeling parser: recursive descent over the significant {@link lex} tokens (gated
* against v12's Langium lexer, #600), producing an {@link EventModel}, the typed AST, symbols,
* statement spans and diagnostics (DESIGN §4.2).
*
* The grammar is v12's `event-modeling.langium`, ported rule for rule (below);
* `grammar/eventmodeling.ebnf` is the normative form, so it accepts and rejects what v12's
* parser does. Whitespace, line breaks included, is not a token: statements are separated by
* nothing, so `eventmodeling tf 01 evt A tf 02 evt B` is two frames. Unlike v12 the parser does
* not stop at the first error: it reports it, skips to the next token that starts a statement
* and carries on, so N errors give N diagnostics (R-PARSE-4). v12's one thrown error, a
* duplicate frame id (`db.ts` `setAst`), is an error with its message; what v12 dropped
* silently gets D525's warnings ({@link normalise}).
*/
const DATA_TYPE_SET = kindSet(...DATA_TYPES);
const FRAMES = [
	T.Tf,
	T.Timeframe,
	T.Rf,
	T.Resetframe
];
const TEXTS = [
	T.Title,
	T.AccTitle,
	T.AccDescr
];
/** The tokens a statement starts with: where recovery stops. */
const STARTS = [
	...FRAMES,
	T.Entity,
	T.Data,
	T.Note,
	T.Gwt,
	...TEXTS
];
const STARTS_SET = kindSet(...STARTS);
const AFTER_STATEMENT = [...STARTS, Kind.EOF];
/** What may follow a `gwt`'s `given` steps, and its `when` steps (R-ERR-2). */
const AFTER_GIVEN = [
	...KIND_LIST,
	T.When,
	T.Then
];
const AFTER_WHEN = [...KIND_LIST, T.Then];
/** Probe lists (constant, so a plain parse allocates none). */
const HEADER = [T.Header];
const DOT = [T.Dot];
const ARROW = [T.Arrow];
const OPEN_REF = [T.OpenRef];
const BACKTICK = [T.Backtick];
const INLINE_DATA = [T.Backtick, T.DataInline];
/** Human names for what the parser expects (R-ERR-2); never a token or rule name (R-ERR-5). */
const EXPECTED = new ExpectedTable([
	["a statement such as `tf 01 evt Name`", STARTS],
	["`eventmodeling`", [T.Header]],
	["a frame id such as `01`", [T.FrameId]],
	["a kind (`ui`, `pcr`, `cmd`, `rmo` or `evt`)", KIND_LIST],
	["a name", [T.Id]],
	["`.` and a name", [T.Dot]],
	["`->>` and a source frame id", [T.Arrow]],
	["`[[data name]]`", [T.OpenRef]],
	["`]]`", [T.CloseRef]],
	["a data type such as `json`", DATA_TYPES],
	["inline data such as `{ … }` or `\"…\"`", [T.DataInline]],
	["a data block: `{`, its lines, then `}` on a line of its own", [T.DataBlock]],
	["`` ` ``", [T.Backtick]],
	["`given`", [T.Given]],
	["`when`", [T.When]],
	["`then`", [T.Then]],
	["the end of the text", [Kind.EOF]]
]);
/** The end of a data token's closer: a block's `}`, inline data's last character. */
function dataEnd(src, start, end, kind) {
	return kind === T.DataBlock ? start + src.slice(start, end).lastIndexOf("}") + 1 : end;
}
/**
* The comment, YAML and data modes, for the token `[start, end)` of `kind` that holds `o`;
* undefined where the token gives none.
*/
function hiddenMode(src, kind, start, end, o) {
	if (kind === T.LineComment) return "comment";
	if (kind === T.BlockComment) return o < end ? "comment" : void 0;
	if (kind === T.Yaml) return o < start + src.slice(start, end).lastIndexOf("---") + 3 ? "yaml" : void 0;
	if (kind === T.DataInline || kind === T.DataBlock) return o < dataEnd(src, start, end, kind) ? "data" : void 0;
}
const GRAMMAR = {
	view: (src, pre) => eventModelingView(src, pre).view,
	lex,
	trivia: EVENTMODELING_TRIVIA,
	probeFollows: kindSet(T.Arrow, T.OpenRef, T.CloseRef, T.Backtick, T.Dot, T.DataInline, T.DataBlock),
	probeMode: /* @__PURE__ */ textProbeMode({
		texts: /* @__PURE__ */ textStatements(T.Title, T.AccTitle, T.AccDescr),
		accDescr: T.AccDescr,
		other: hiddenMode
	})
};
/** v12's text-statement words, which v12 lexes as a name at a line start. */
const TEXT_WORDS = Object.values(TEXT_WORD);
/** Parse an event model. Never throws: problems are error diagnostics. */
function parseEventModel(src, options = {}) {
	return new EventModelParser(src, options).parse();
}
/**
* One parse. Each grammar rule is a method that returns what it read; a rule that fails
* records a diagnostic and throws {@link STOP}, and the statement loop recovers.
*/
var EventModelParser = class extends RuleParser {
	opts;
	children = [];
	frames = [];
	/** The relations (`->>` sources) read so far (the edge cap counts them). */
	relations = 0;
	stepKinds = /* @__PURE__ */ new Map();
	/** Where the statement being read started (its first token). */
	from = 0;
	/** Frame ids read so far, mapped to their first declaration range (duplicates are v12's thrown error). */
	frameIds = /* @__PURE__ */ new Map();
	/** Ids of frames that failed after their id was read. */
	failedIds = /* @__PURE__ */ new Set();
	/** The id of the frame being read, until it completes. */
	pending;
	title;
	accTitle;
	accDescr;
	constructor(src, opts) {
		const given = opts.preprocessed;
		super(src, given ?? preprocess(src), !given, GRAMMAR, opts.probe);
		this.opts = opts;
		const probe = this.probe;
		if (probe && (probe.mode === "comment" || probe.mode === "yaml")) probe.outside(probe.mode);
	}
	parse() {
		this.statement(() => this.header());
		this.document();
		const model = normalise({
			children: this.children,
			frames: this.frames,
			stepKinds: this.stepKinds,
			title: this.title,
			accTitle: this.accTitle,
			accDescr: this.accDescr,
			failedIds: this.failedIds
		}, this.st, this.pre.frontMatter?.title);
		return this.finishModel(model, this.children, this.opts);
	}
	/** A token's text as v12's lexer read it, `#name;` codes as their characters. */
	displayed(j = this.i) {
		return this.readToken(j, displayText);
	}
	/** Consume a token of `kind` and return its text and range, or fail. */
	expectText(kind, hint) {
		const j = this.expect(kind, hint);
		return {
			value: this.displayed(j),
			range: this.range(j)
		};
	}
	/** The current token's text and range; consumes it. */
	text() {
		const range = this.range();
		const value = this.displayed();
		this.i++;
		return {
			value,
			range
		};
	}
	/** The end of the last token read. */
	end() {
		return this.t.end[this.i - 1] ?? 0;
	}
	/** How an error message names the token at `j` (its text as {@link displayed}). */
	found(j = this.i) {
		if (this.kind(j) === Kind.EOF) return "the end of the text";
		const text = this.displayed(j).trim();
		const line = text.split("\n", 1)[0] ?? "";
		return line.length > 24 || line !== text ? `\`${line.slice(0, 24)}…\`` : `\`${line}\``;
	}
	/** Report what was found where one of `want` was expected, then stop the statement. */
	fail(want, hint) {
		if (this.kind() === Kind.Error) this.badCharacters();
		const names = EXPECTED.names(want);
		const why = hint ?? this.explain(want);
		const message = `Expected ${formatExpected(names)}, got ${this.found()}${why ? `; ${why}` : ""}.`;
		this.st.diagnostics.error("UNEXPECTED", message, this.range(), { expected: names });
		throw STOP;
	}
	/** Text no token rule matched: unclosed data, or stray characters. */
	badCharacters() {
		const where = this.range();
		const text = this.displayed();
		const c = text.charAt(0);
		if (c === "\"" || c === "'") {
			this.st.diagnostics.error("UNCLOSED_STRING", `Unclosed quote: the \`${c}\` has no closing \`${c}\` on its line. Inline data in quotes ends on the line it starts.`, where, { expected: [`\`${c}\``] });
			throw STOP;
		}
		if (c === "{") {
			this.st.diagnostics.error("UNCLOSED_DATA", "Unclosed data: the `{` is not closed. Inline data ends with `}` on its line; a data block starts a new line after `{` and ends with `}` on a line of its own.", where, { expected: ["`}`"] });
			throw STOP;
		}
		const shown = text.length > 24 ? `${text.slice(0, 24)}…` : text;
		const why = /^[\w.]*$/.test(text) ? "" : "; names are ASCII letters, digits and `_`, and start with a letter or `_`";
		this.st.diagnostics.error("UNEXPECTED_CHARACTER", `Unexpected character \`${shown}\`${why}.`, where);
		throw STOP;
	}
	explain(want) {
		const k = this.kind();
		const text = k === Kind.EOF ? "" : this.displayed();
		if (want.includes(T.Tf)) return this.explainStatement(k, text);
		if (want.includes(T.Id) && KEYWORDS.has(text)) return `\`${text}\` is a keyword and cannot be a name`;
		if (want.includes(T.Id) && k === T.FrameId) return "a name starts with a letter or `_`";
		if (k === T.FrameId && want.includes(T.Ui)) return "a frame id has one to three digits";
		if (k === T.DataBlock && want.includes(T.DataInline)) return "inline data stays on one line; write a multi-line block as `data Name { … }` and refer to it with `[[Name]]`";
		if (k === T.DataInline && want.includes(T.DataBlock)) return "a block starts a new line after `{`, and its `}` stands on a line of its own";
		if (k === T.Dot && want.includes(T.Then)) return "a `gwt` step names an entity without a `.`";
	}
	/** Why the token `k` (`text`) starts no statement. */
	explainStatement(k, text) {
		if (k === T.Id) {
			const word = TEXT_WORDS.find((w) => text === w);
			if (word) return `\`${word}\` is read only after another statement on the same line, as in \`eventmodeling ${word}${word === "title" ? " My model" : ": …"}\``;
			if (KEYWORDS.has(text.toLowerCase())) return "keywords are written in lower case";
		}
		if (k === T.Header) return "an event model has one `eventmodeling`, at its start";
		if (k === T.DataBlock) return "inline data after a frame stays on one line; write a multi-line block as `data Name { … }` and refer to it with `[[Name]]`";
		if (k === T.Arrow || k === T.OpenRef || k === T.DataInline) return "a frame takes its parts in this order: `->>` sources, then `[[data]]`, then inline data";
		if (k === T.Backtick) return "a data type goes right before its data, as in `` `json` { … } ``";
	}
	/** Run one statement rule; on failure, skip to the next statement start (R-PARSE-4). */
	statement(rule) {
		this.from = this.i;
		super.statement(rule);
	}
	/** Skip to the next statement start after a failure (R-PARSE-4). */
	recover() {
		const { from } = this;
		this.probe?.freeze();
		if (this.pending !== void 0) this.failedIds.add(this.pending);
		this.pending = void 0;
		const resume = this.i > from && this.startsStatement(this.i);
		this.i = skipTo(this.t, resume ? this.i : Math.max(this.i + 1, from + 1), STARTS_SET);
	}
	/**
	* Whether token `j` starts a statement: a statement keyword followed by what that statement
	* takes next. A keyword that is not (`tf 01 evt data tf 02 …`: `data` meant as a name) is
	* skipped with the rest of the broken statement.
	*/
	startsStatement(j) {
		const k = this.kind(j);
		if (STARTS_SET[k] !== 1) return false;
		const next = this.kind(j + 1);
		if (k === T.Data || k === T.Entity) return next === T.Id;
		if (k === T.Title || k === T.AccTitle || k === T.AccDescr) return true;
		return next === T.FrameId;
	}
	/** `'eventmodeling'` */
	header() {
		this.tested(HEADER);
		if (this.kind() !== T.Header) {
			const hint = (this.kind() === Kind.EOF ? "" : this.displayed()).toLowerCase().startsWith("eventmodeling") ? "an event model starts with `eventmodeling`, in lower case and followed by a blank or a line break" : "an event model starts with `eventmodeling`";
			this.fail([T.Header], hint);
		}
		const range = this.range(this.i++);
		this.st.statement("header", range);
		this.children.push({
			id: "eventmodeling",
			type: "Header",
			range
		});
	}
	/** `(AccDescr | AccTitle | Title | Entity | Frame | Data | Note | Gwt)* EOF` */
	document() {
		for (;;) {
			this.tested(AFTER_STATEMENT);
			const k = this.kind();
			if (k === Kind.EOF) return;
			this.statement(() => this.dispatch(k));
		}
	}
	dispatch(k) {
		if (k === T.Tf || k === T.Timeframe || k === T.Rf || k === T.Resetframe) this.frame();
		else if (k === T.Entity) this.entity();
		else if (k === T.Data) this.dataBlock();
		else if (k === T.Note) this.note();
		else if (k === T.Gwt) this.gwt();
		else if (k === T.Title || k === T.AccTitle || k === T.AccDescr) this.textLine(k);
		else this.fail(AFTER_STATEMENT);
	}
	/** Record a finished statement: its node, its span. */
	done(node, kind) {
		this.children.push(node);
		this.st.statement(kind, node.range);
	}
	/** `Kind`: one of the kind keywords; its short form. */
	kindOf() {
		this.tested(KIND_LIST);
		const kind = KINDS[this.kind()];
		if (kind === void 0) this.fail(KIND_LIST);
		return {
			text: this.text(),
			kind
		};
	}
	/** `QualifiedName: ID ('.' ID)*` */
	qualifiedName() {
		const first = this.expectText(T.Id);
		let value = first.value;
		for (;;) {
			this.tested(DOT);
			if (this.kind() !== T.Dot) break;
			this.i++;
			value += `.${this.expectText(T.Id, "a name goes after each `.`").value}`;
		}
		return {
			value,
			range: {
				start: first.range.start,
				end: this.end()
			}
		};
	}
	/** An optional data type between backticks, then a data token of `kind`. */
	data(kind) {
		let type;
		this.tested(BACKTICK);
		if (this.kind() === T.Backtick) {
			this.i++;
			this.tested(DATA_TYPES);
			if (DATA_TYPE_SET[this.kind()] !== 1) this.fail(DATA_TYPES);
			type = this.text();
			this.expect(T.Backtick);
		}
		const token = this.expectText(kind);
		const node = {
			text: dataText(token.value),
			range: token.range
		};
		if (type) node.type = type;
		return node;
	}
	/**
	* A frame keyword, its id, kind and qualified name, then its sources, a data reference and
	* inline data, each optional (see the grammar at the top).
	*/
	frame() {
		const k = this.kind();
		const keyword = this.text();
		const frame = this.expectText(T.FrameId);
		this.pending = frame.value;
		this.duplicate(frame);
		const { text: kindText, kind } = this.kindOf();
		const name = this.qualifiedName();
		const node = {
			id: "",
			type: "Frame",
			range: {
				start: keyword.range.start,
				end: 0
			},
			keyword,
			reset: k === T.Rf || k === T.Resetframe,
			frame,
			kind: kindText,
			name,
			children: []
		};
		for (;;) {
			this.tested(ARROW);
			if (this.kind() !== T.Arrow) break;
			const arrow = this.range(this.i++).start;
			const source = this.expectText(T.FrameId);
			node.children.push({
				id: "",
				type: "Source",
				range: {
					start: arrow,
					end: source.range.end
				},
				frame: source
			});
			const relation = {
				start: arrow,
				end: source.range.end
			};
			checkLimit(this.st.diagnostics, "maxEdges", ++this.relations, this.opts.maxEdges, "relations", relation);
		}
		this.tested(OPEN_REF);
		if (this.kind() === T.OpenRef) {
			this.i++;
			node.dataRef = this.expectText(T.Id);
			this.expect(T.CloseRef);
		}
		this.tested(INLINE_DATA);
		if (this.kind() === T.Backtick || this.kind() === T.DataInline) node.data = this.data(T.DataInline);
		node.range.end = this.end();
		node.id = this.id(`frame:${frame.value}`);
		for (const s of node.children) s.id = this.id(`relation:${s.frame.value}->${frame.value}`);
		if (!this.frameIds.has(frame.value)) this.frameIds.set(frame.value, frame.range);
		this.pending = void 0;
		this.frames.push({
			node,
			kind
		});
		checkLimit(this.st.diagnostics, "maxNodes", this.frames.length, this.opts.maxNodes, "frames", node.range);
		this.done(node, "frame");
	}
	/** v12's thrown error (`db.ts` `setAst`): a frame id read before, tf and rf alike. */
	duplicate(frame) {
		const first = this.frameIds.get(frame.value);
		if (!first) return;
		this.st.diagnostics.error(EVENTMODELING_DUPLICATE_FRAME, `Duplicate event modeling frame ID "${frame.value}". Give each frame its own id.`, frame.range, { related: [{
			message: "First declared here.",
			range: first
		}] });
	}
	/** `'entity' QualifiedName` */
	entity() {
		const start = this.range(this.i++).start;
		const name = this.qualifiedName();
		const range = {
			start,
			end: this.end()
		};
		this.done({
			id: this.id(`entity:${name.value}`),
			type: "Entity",
			range,
			name
		}, "entity");
	}
	/** `'data' ID ('`' DataType '`')? DATA_BLOCK` */
	dataBlock() {
		const start = this.range(this.i++).start;
		const name = this.expectText(T.Id);
		const data = this.data(T.DataBlock);
		const range = {
			start,
			end: this.end()
		};
		this.done({
			id: this.id(`data:${name.value}`),
			type: "Data",
			range,
			name,
			data
		}, "data");
	}
	/** `'note' FID ('`' DataType '`')? DATA_BLOCK` */
	note() {
		const start = this.range(this.i++).start;
		const frame = this.expectText(T.FrameId);
		const data = this.data(T.DataBlock);
		const range = {
			start,
			end: this.end()
		};
		this.done({
			id: this.id(`note:${frame.value}`),
			type: "Note",
			range,
			frame,
			data
		}, "note");
	}
	/** `'gwt' FID 'given' Step+ ('when' Step+)? 'then' Step+` */
	gwt() {
		const start = this.range(this.i++).start;
		const frame = this.expectText(T.FrameId);
		this.expect(T.Given);
		const given = this.steps();
		let when = [];
		this.tested(AFTER_GIVEN);
		if (this.kind() === T.When) {
			this.i++;
			when = this.steps();
		} else if (this.kind() !== T.Then) this.fail(AFTER_GIVEN);
		this.tested(AFTER_WHEN);
		if (this.kind() !== T.Then) this.fail(AFTER_WHEN);
		this.i++;
		const then = this.steps();
		const range = {
			start,
			end: this.end()
		};
		const node = {
			id: this.id(`gwt:${frame.value}`),
			type: "Gwt",
			range,
			frame
		};
		this.done({
			...node,
			given,
			when,
			then
		}, "gwt");
	}
	/** `Step+`, `Step: Kind ID` */
	steps() {
		const out = [];
		do {
			const { text, kind } = this.kindOf();
			const step = {
				kind: text,
				name: this.expectText(T.Id)
			};
			this.stepKinds.set(step, kind);
			out.push(step);
			this.tested(KIND_LIST);
		} while (KINDS[this.kind()] !== void 0);
		return out;
	}
	/** `title …`, `accTitle: …`, `accDescr …` (the last of each wins, as Langium assigns). */
	textLine(k) {
		const token = this.text();
		const lead = token.value.length - token.value.trimStart().length;
		const range = {
			start: token.range.start + lead,
			end: token.range.end
		};
		if (k === T.Title) {
			const node = {
				id: this.id("title"),
				type: "Title",
				range,
				text: titleValue(token.value)
			};
			this.title = node;
			this.done(node, "title");
		} else if (k === T.AccTitle) {
			const node = {
				id: this.id("accTitle"),
				type: "AccTitle",
				range,
				text: accTitleValue(token.value)
			};
			this.accTitle = node;
			this.done(node, "accTitle");
		} else {
			const node = {
				id: this.id("accDescr"),
				type: "AccDescr",
				range,
				text: accDescrValue(token.value)
			};
			this.accDescr = node;
			this.done(node, "accDescr");
		}
	}
};
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/parser/detect.js
/**
* Event modeling detection, as v12's detector saw the text (`/^\s*eventmodeling/`, no boundary,
* case-sensitive): after the front matter, with directives and `%%` comments removed. So
* `eventmodelingX` and `eventmodeling-beta` are detected and then rejected by the parser, as in
* v12.
*/
function detectEventModeling(src, pre = preprocess(src)) {
	return src.startsWith("eventmodeling", diagramStart(src, pre));
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/render/curve.js
/**
* The curve every relation but a self relation is drawn with, or `undefined` for today's look:
* neither `eventmodeling.curve` nor `curve` is set. Resolved once per render, through
* `curveResolver`; an unknown name draws `rounded` and warns `CURVE_UNKNOWN` once.
*/
function relationCurve(config, warn) {
	const own = config.eventmodeling?.curve;
	if (own === void 0 && config.curve === void 0) return void 0;
	return curveResolver(config.curve, DEFAULT_CURVE, warn)(own);
}
/** Whether a relation is drawn from its own points whatever the curve: the self loop (D760). */
const keepsItsRoute = (r) => r.route === "self";
/** The layout's points as route points: `axis` is the direction of the leg that ends there. */
function routeOf(r) {
	return r.points.map((p, i) => ({
		x: p.x,
		y: p.y,
		axis: r.route === "along" || r.route === "under" && i === 2 ? "h" : "v"
	}));
}
/**
* The relation drawn with `kind`: the path, trimmed at the end by the head's length, and the
* way it ends. The head's tip stays at the layout's last point.
*/
function curvedRelation(w, r, kind) {
	return routePath(w, routeOf(r), kind, 0, EVENTMODELING_METRICS.headLength);
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/render/paint.js
/**
* Every paint the diagram uses, read before the root is written so that it declares them. The
* palette is read only for `layout: swimlane` (`slots`), so no other drawing changes.
*/
function paints(theme, slots = false) {
	const boxStroke = theme.number("emBoxStrokeWidth");
	const v12 = {
		...slots ? { laneSlot: paletteSlots(theme) } : {},
		kind: {
			ui: {
				fill: theme.color("emUiFill"),
				stroke: theme.color("emUiStroke")
			},
			pcr: {
				fill: theme.color("emProcessorFill"),
				stroke: theme.color("emProcessorStroke")
			},
			rmo: {
				fill: theme.color("emReadModelFill"),
				stroke: theme.color("emReadModelStroke")
			},
			cmd: {
				fill: theme.color("emCommandFill"),
				stroke: theme.color("emCommandStroke")
			},
			evt: {
				fill: theme.color("emEventFill"),
				stroke: theme.color("emEventStroke")
			}
		},
		laneFill: theme.color("emSwimlaneBackgroundOdd"),
		laneStroke: theme.color("emSwimlaneBackgroundStroke"),
		relation: theme.color("emRelationStroke"),
		arrowhead: theme.color("emArrowhead"),
		text: theme.color("emTextColor")
	};
	return {
		...v12,
		laneText: theme.value("emSwimlaneLabelColor") === theme.value("emTextColor") ? v12.text : theme.color("emSwimlaneLabelColor"),
		boxStrokeWidth: boxStroke === 1 ? void 0 : boxStroke,
		relationStrokeWidth: theme.number("emRelationStrokeWidth")
	};
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/render/render.js
/** Writes the whole `<svg>` document for a laid-out event model. */
function renderEventModel(model, layout, ctx, w) {
	const paint = paints(ctx.theme, layout.lanes.some((l) => l.turned));
	const laneFont = laneLabelFont(layout, ctx.theme);
	const nameWeight = weightAttr(layout.nameWeight, ctx.theme, "emNameFontWeight");
	openRoot(model, layout, ctx, w);
	const font = { "font-size": layout.font.size };
	for (const [k, lane] of layout.lanes.entries()) drawLane(lane, layout.laneRadius, paint.laneSlot?.(k), paint, laneFont, w);
	for (const box of layout.boxes) drawBox(box, layout.radius, nameWeight, paint, font, w);
	const curve = relationCurve(ctx.config, ctx.warn);
	for (const relation of layout.relations) drawRelation(relation, paint, w, curve);
	w.close();
}
/** A placed label, centred on its box, as core's label layout set it. */
function label(w, p, attrs) {
	w.label(p.text, p.x + p.width / 2, p.y + p.height / 2, attrs);
}
/**
* The weight variable `name` as the `font-weight` attribute, a reference a host's CSS can
* override (R-THEME-3); nothing where the layout measured at the font's normal `weight`.
*/
const weightAttr = (weight, theme, name) => weight === void 0 || weight === 400 ? void 0 : theme.font(name);
/**
* The lane label's text attributes: its size, and its weight and letter spacing where the theme
* sets them (a bold label carries its weight in its runs, as in v12).
*/
function laneLabelFont({ laneFont, laneSpacing }, theme) {
	return {
		"font-size": laneFont.size,
		"font-weight": weightAttr(laneFont.weight, theme, "emSwimlaneLabelFontWeight"),
		"letter-spacing": laneSpacing === 0 ? void 0 : laneSpacing
	};
}
/** A lane (`renderD3Swimlane`): the rect from x 0, then the bold label from (30, y + 30). */
function drawLane(lane, radius, slot, paint, font, w) {
	const id = lane.id;
	w.open("g", {
		class: "em-swimlane",
		"data-id": id,
		"data-color-id": slot?.id
	});
	w.outline("group", "rect", {
		"data-id": id,
		x: lane.x,
		y: lane.y,
		rx: radius,
		width: lane.width,
		height: lane.height,
		fill: slot?.fill ?? paint.laneFill,
		stroke: slot?.stroke ?? paint.laneStroke
	});
	const text = lane.label.text;
	if (lane.turned) {
		const { x, y } = lane.labelAt;
		w.label(text, x, y, {
			"data-id": id,
			fill: paint.laneText,
			transform: rotate(-90, x, y),
			...font
		});
		w.close();
		return;
	}
	w.label({
		...text,
		left: true
	}, lane.labelAt.x + text.width / 2, lane.label.y + text.height / 2, {
		"data-id": id,
		fill: paint.laneText,
		...font
	});
	w.close();
}
/** A box (`renderD3Box`): the rect in its kind's colours, the bold name, then the data. */
function drawBox(box, radius, nameWeight, paint, font, w) {
	const id = box.ast;
	const kind = paint.kind[box.kind];
	w.open("g", {
		class: "em-box",
		"data-id": id,
		"data-ast": id
	});
	w.outline("node", "rect", {
		"data-id": id,
		x: box.x,
		y: box.y,
		rx: radius,
		width: box.width,
		height: box.height,
		fill: kind.fill,
		stroke: kind.stroke,
		"stroke-width": paint.boxStrokeWidth
	});
	const ink = {
		"data-id": id,
		fill: paint.text,
		...font
	};
	label(w, box.name, {
		...ink,
		"font-weight": nameWeight
	});
	if (box.data) label(w, box.data, ink);
	w.close();
}
/**
* A relation (`renderD3Relation`): the line, fill `none`, stroke `emRelationStroke`
* `emRelationStrokeWidth` wide (v12 1), and
* v12's marker as an inline polygon in `emArrowhead`. With a curve set (D760) the line is drawn
* by the shared `routePath` and the head follows the end of that path; a self relation, and
* every relation with no curve set, is drawn from the layout's points and head.
*/
function drawRelation(r, paint, w, curve) {
	const routed = curve !== void 0 && !keepsItsRoute(r) ? curvedRelation(w, r, curve) : void 0;
	w.outline("edge", "path", {
		class: "em-relation",
		"data-id": r.id,
		"data-ast": r.astId,
		d: routed?.d ?? polyline(r, w),
		fill: "none",
		stroke: paint.relation,
		"stroke-width": paint.relationStrokeWidth
	});
	const head = routed ? headAt({
		x: routed.ex,
		y: routed.ey
	}, routed.edx, routed.edy) : r.head;
	w.leaf("polygon", {
		"data-id": r.id,
		points: head.flatMap((p) => [p.x, p.y]),
		fill: paint.arrowhead
	});
}
/** The layout's points as one `M…L…` path, as v12 drew them. */
function polyline(r, w) {
	const d = w.path();
	for (const [i, p] of r.points.entries()) if (i === 0) d.moveTo(p.x, p.y);
	else d.lineTo(p.x, p.y);
	return d.done();
}
/** The `<svg>` root with its title and description (R-A11Y-1, D133: `accTitle` only). */
function openRoot(model, layout, ctx, w) {
	const { theme, config } = ctx;
	const font = theme.font();
	openSvgRoot(w, ctx, {
		name: "eventmodeling",
		viewBox: layout.bounds,
		maxWidth: eventModelingUseMaxWidth(config.eventmodeling, ctx.warn),
		title: model.accTitle,
		desc: model.accDescr,
		attrs: { "font-family": font }
	});
}
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/theme/generated/variables.js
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
const THEME_VARIABLE_TABLE = /* @__PURE__ */ table("emUiFill euf color - emUiStroke eus color - emProcessorFill epf color - emProcessorStroke eps color - emReadModelFill erf color - emReadModelStroke ers color - emCommandFill ecf color - emCommandStroke ecs color - emEventFill eef color - emEventStroke ees color - emSwimlaneBackgroundOdd elb color - emSwimlaneBackgroundStroke els color - emRelationStroke erl color - emArrowhead eah color - emTextColor etx color - emBoxRadius ebr length - emBoxStrokeWidth ebw length - emNameFontWeight enw weight - emRelationStrokeWidth erw length - emSwimlaneRadius elr length - emSwimlaneLabelColor elc color - emSwimlaneLabelFontSize elz length - emSwimlaneLabelFontWeight elw weight - emSwimlaneLabelLetterSpacing elp length -");
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/theme/table.js
/** v12's literals (`renderer.ts`): `rx 3`, lines 1 wide, bold names and lane labels. */
const V12_TOKENS = {
	emBoxRadius: 3,
	emSwimlaneRadius: 3,
	emBoxStrokeWidth: 1,
	emRelationStrokeWidth: 1,
	emNameFontWeight: "bold",
	emSwimlaneLabelFontWeight: "bold",
	emSwimlaneLabelLetterSpacing: 0
};
/** The palette slots of the three kinds that take a colour in the indigo family (D909). */
const COMMAND_SLOT = 10;
const EVENT_SLOT = 2;
const READ_MODEL_SLOT = 4;
/**
* The indigo family (D909), over the classic entries. A screen and a processor are the theme's
* box (`mainBkg`, `nodeBorder`); a command, an event and a read model are tint and outline in
* sky, orange and green. Rounder boxes and lanes, lines 1.5 wide, names in the normal weight,
* and small, spaced lane labels in a muted ink on a lane tuned by eye for each page (literals).
*/
const INDIGO = {
	fallback: "redux",
	rules: {
		emUiFill: "mainBkg",
		emUiStroke: "nodeBorder",
		emProcessorFill: "mainBkg",
		emProcessorStroke: "nodeBorder",
		emCommandFill: slotTint(COMMAND_SLOT),
		emCommandStroke: slotOutline(COMMAND_SLOT),
		emEventFill: slotTint(EVENT_SLOT),
		emEventStroke: slotOutline(EVENT_SLOT),
		emReadModelFill: slotTint(READ_MODEL_SLOT),
		emReadModelStroke: slotOutline(READ_MODEL_SLOT),
		emSwimlaneBackgroundOdd: "#fafafc",
		emSwimlaneBackgroundStroke: "#e9eaf4",
		emSwimlaneLabelColor: "#5b5e78"
	},
	tokens: {
		emBoxRadius: 8,
		emBoxStrokeWidth: 1.5,
		emRelationStrokeWidth: 1.5,
		emNameFontWeight: "normal",
		emSwimlaneLabelFontSize: 12,
		emSwimlaneLabelFontWeight: 600,
		emSwimlaneLabelLetterSpacing: .4
	},
	dark: { rules: {
		emSwimlaneBackgroundOdd: "#191a28",
		emSwimlaneBackgroundStroke: "#2a2c45",
		emSwimlaneLabelColor: "#a9acd0"
	} }
};
// node_modules/.pnpm/@mermaid-js+diagram-eventmodeling@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-eventmodeling/dist/plugin.js
/**
* The event modeling plugin (DESIGN §12.1, spec #527): `layoutKind: 'custom'` with its own
* `EventModelLayout`. `parse` takes the whole source; `layout` sizes and places lanes, boxes and
* relations; `render` writes the whole `<svg>` document. SVG and lazy text output (D931).
*
* `theme` is event modeling's own table (`theme/table.ts`, D331, D527). `labels` gives no
* strings: box text is plain (D523), laid out as written and never through `ctx.inline`, so a
* `$$` in data loads no math engine (D176, D178). It is registered from the package's `mermaid`
* manifest (#611); `configDefaults` are the `eventmodeling` section's generated defaults.
*/
const eventmodeling = {
	id: "eventmodeling",
	formats: ["svg", "ascii"],
	layoutKind: "custom",
	configDefaults: eventmodelingConfigDefaults,
	labels: () => [],
	detector: (text) => detectEventModeling(text),
	parse: (text, ctx) => {
		const { maxNodes, maxEdges } = ctx.limits ?? resolveLimits(ctx.config);
		return parseEventModel(text, {
			preprocessed: ctx.preprocessed,
			maxNodes,
			maxEdges
		});
	},
	layout: (model, ctx) => layoutEventModel(model, ctx),
	render: (model, layout, ctx, w) => renderEventModel(model, layout, ctx, w),
	theme: {
		vars: THEME_VARIABLE_TABLE,
		rules: { light: {
			emUiFill: "#ffffff",
			emUiStroke: "#dbdada",
			emProcessorFill: "#edb3f6",
			emProcessorStroke: "#b88cbf",
			emReadModelFill: "#d3f1a2",
			emReadModelStroke: "#a3b732",
			emCommandFill: "#bcd6fe",
			emCommandStroke: "#679ac3",
			emEventFill: "#ffb778",
			emEventStroke: "#c19a0f",
			emSwimlaneBackgroundOdd: "#fafafa",
			emSwimlaneBackgroundStroke: "#f0f0f0",
			emRelationStroke: "canvasLineColor",
			emArrowhead: "emRelationStroke",
			emTextColor: "textColor",
			emSwimlaneLabelColor: "emTextColor",
			emSwimlaneLabelFontSize: "fontSize"
		} },
		families: {
			classic: {
				tokens: V12_TOKENS,
				dark: { rules: {
					emUiFill: "#2d2d2d",
					emUiStroke: "#555555",
					emProcessorFill: "#78517b",
					emProcessorStroke: "#8a6d8c",
					emReadModelFill: "#547c3e",
					emReadModelStroke: "#6d8c5c",
					emCommandFill: "#3e547c",
					emCommandStroke: "#5c6d8c",
					emEventFill: "#7c5f3e",
					emEventStroke: "#8c755c",
					emSwimlaneBackgroundOdd: "lightenHsl(background, 5%)",
					emSwimlaneBackgroundStroke: "lightenHsl(background, 12%)"
				} }
			},
			redux: { fallback: "classic" },
			indigo: INDIGO,
			neo: { fallback: "classic" }
		}
	}
};
export { eventmodeling };
