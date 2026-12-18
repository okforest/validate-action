import { t as cellLayout } from "./cell-layout-b898d53a.js";
// node_modules/.pnpm/@mermaid-js+mermaid-base@13.0.0/node_modules/@mermaid-js/mermaid-base/dist/ascii/load-hook.js
/** Resolve a diagram's text-only code in the registry that requested it (D76, D931). */
async function loadAscii(plugin, entry, slot, layouts) {
	if (!plugin.ascii && !entry.loadAscii) return void 0;
	const loadLayout = plugin[cellLayout];
	if (loadLayout && !layouts.has(plugin)) layouts.set(plugin, await loadLayout());
	const registered = plugin.ascii?.bind(plugin) ?? slot.hook;
	if (registered || !entry.loadAscii) return registered;
	const hook = await entry.loadAscii();
	if (typeof hook !== "function") throw new TypeError(`The ascii entry of "${entry.id}" has no ascii function`);
	slot.hook = hook;
	return hook;
}
export { loadAscii };
