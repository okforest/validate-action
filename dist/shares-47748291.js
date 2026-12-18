// node_modules/.pnpm/@mermaid-js+diagram-pie@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-pie/dist/shares.js
/**
* The shares' sum: a value's share is `value / unit / sum`. With `unit` 1, the usual case, that
* is v12's `value / sum` bit for bit.
*/
function pieSum(values) {
	let sum = 0;
	let largest = 0;
	for (const v of values) {
		sum += v;
		if (v > largest) largest = v;
	}
	if (Number.isFinite(sum)) return {
		unit: 1,
		sum
	};
	let scaled = 0;
	for (const v of values) scaled += v / largest;
	return {
		unit: largest,
		sum: scaled
	};
}
export { pieSum as t };
