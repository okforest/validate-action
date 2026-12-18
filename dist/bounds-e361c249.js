// node_modules/.pnpm/@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0/node_modules/@mermaid-js/shared/dist/layout/bounds.js
/** The union of the rectangles added so far. */
var RectUnion = class {
	x0 = 1e400;
	y0 = 1e400;
	x1 = -1e400;
	y1 = -1e400;
	add(r) {
		this.x0 = Math.min(this.x0, r.x);
		this.y0 = Math.min(this.y0, r.y);
		this.x1 = Math.max(this.x1, r.x + r.width);
		this.y1 = Math.max(this.y1, r.y + r.height);
	}
	rect() {
		return {
			x: this.x0,
			y: this.y0,
			width: this.x1 - this.x0,
			height: this.y1 - this.y0
		};
	}
};
/** The smallest rectangle holding every one of `rects`; a zero box at the origin for none. */
function unionRects(rects) {
	if (rects.length === 0) return {
		x: 0,
		y: 0,
		width: 0,
		height: 0
	};
	const box = new RectUnion();
	for (const r of rects) box.add(r);
	return box.rect();
}
export { unionRects as n, RectUnion as t };
