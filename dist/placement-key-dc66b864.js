// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/layout/placement-key.js
/**
* `graph` with `placement.key` set on every node and group whose authored id `keyOf` gives and
* differs from its layout id, when `grid` lays it out (`config.layout`); otherwise `graph` as it
* is. Items with the same key take the map's array entries in graph order, so a diagram lists
* repeated ids (mindmap) in source order.
*/
function withPlacementKeys(graph, config, keyOf) {
	if (config.layout !== "grid") return graph;
	const keyed = (item) => {
		const key = keyOf(item.id);
		return key === void 0 || key === item.id ? item : {
			...item,
			placement: {
				...item.placement,
				key
			}
		};
	};
	return {
		...graph,
		nodes: graph.nodes.map(keyed),
		groups: graph.groups.map(keyed)
	};
}
export { withPlacementKeys as t };
