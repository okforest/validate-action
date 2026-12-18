// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/layout/placement.js
const PLACEMENT_KEYS = [
	"row",
	"column",
	"horizontalAlign",
	"verticalAlign"
];
/**
* Copies the grid placement keys of `data` (a flowchart or agentflow `@{ … }`) onto `item`, as
* written: the `grid` engine checks them, and every other engine ignores them (D879).
*/
function copyPlacement(item, data) {
	if (!data) return;
	for (const key of PLACEMENT_KEYS) if (key in data) (item.placement ??= {})[key] = data[key];
}
/**
* The pinned centre (`LayoutNode.pin`) of a node of measured `size` pinned at `values`. With
* `corner` (default {@link PIN_IS_CORNER}) the values are the box's top-left corner.
*/
function pinFor(values, size, corner = true) {
	return corner ? {
		x: values.x + size.width / 2,
		y: values.y + size.height / 2
	} : {
		x: values.x,
		y: values.y
	};
}
/** A node of the graph, with optional `parent`, edge `span`, author `pin`, and grid placement `metadata`. */
function layoutNode(n, span, pin, metadata) {
	const node = {
		id: n.id,
		width: n.w,
		height: n.h,
		shape: n.shape
	};
	if (n.parent !== void 0) node.parent = n.parent;
	if (pin !== void 0) node.pin = pinFor(pin, node);
	if (span !== void 0) node.span = span;
	copyPlacement(node, metadata);
	return node;
}
/** D2's range for `top` and `left` (`maxResultCoordinate`, as TALA's adapter checks them). */
const integer = (v) => Number.isInteger(v) && Math.abs(v) <= 1e9;
/**
* The pin of a node's shape data (`A@{ x: 40, y: 120 }`) or of a `tala.pins` entry: both `x`
* and `y`, each an integer of at most 1,000,000,000 either way, as D2 checks `top` and `left`. Anything else, a half pin included, is a
* `problem` for the caller to report; the node is then not pinned.
*/
function readPin(data) {
	const d = Object(data);
	if (d.x === void 0 && d.y === void 0) return {};
	if (integer(d.x) && integer(d.y)) return { values: {
		x: d.x,
		y: d.y
	} };
	return { problem: "x and y must both be integers from -1e9 to 1e9" };
}
/**
* `graph` with the pins of `config.tala.pins` (D784, not on the cell grid), keyed by node id, set as `pin` on the
* nodes that have none: a pin from the diagram's own syntax wins. `idsOf` gives the
* `LayoutNode.id`s an author's id may be, for a diagram that does not use it as it is. An id that is no node is
* `PIN_UNKNOWN_NODE`, an entry that is no pin `PIN_INVALID`; both are skipped.
*/
function withConfigPins(graph, config, warn, idsOf = (key) => [key]) {
	const pins = config.tala?.pins;
	if (pins === void 0 || graph.grid !== void 0) return graph;
	if (typeof pins !== "object" || pins === null || Array.isArray(pins)) {
		warn({
			code: "PIN_INVALID",
			message: "tala.pins must be a map of { x, y }."
		});
		return graph;
	}
	const byId = new Map(graph.nodes.map((n) => [n.id, n]));
	const pinned = /* @__PURE__ */ new Map();
	for (const [id, entry] of Object.entries(pins)) {
		const node = idsOf(id).map((i) => byId.get(i)).find(Boolean);
		const { values } = readPin(entry);
		if (node === void 0) warn({
			code: "PIN_UNKNOWN_NODE",
			message: `tala.pins names "${id}", which is not a node.`
		});
		else if (values === void 0) warn({
			code: "PIN_INVALID",
			message: `tala.pins "${id}" needs integer x and y.`
		});
		else if (node.pin === void 0) pinned.set(node, pinFor(values, node));
	}
	return pinned.size === 0 ? graph : {
		...graph,
		nodes: graph.nodes.map((n) => pinned.has(n) ? {
			...n,
			pin: pinned.get(n)
		} : n)
	};
}
export { copyPlacement as i, readPin as n, withConfigPins as r, layoutNode as t };
