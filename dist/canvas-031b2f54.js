import { r as LimitError } from "./limits-ae4e8715.js";
import { s as junction } from "./draw-8016fe06.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/ascii/ownership.js
/** Holds draw-order spans until title placement and margin trimming fix the final origin. */
var CanvasOwnership = class {
	emit;
	defaultOwner = { role: "border" };
	owner = this.defaultOwner;
	label;
	spans = [];
	constructor(emit) {
		this.emit = emit;
	}
	mark(x, y, width, owner = this.owner) {
		this.spans.push([
			x,
			y,
			width,
			owner
		]);
	}
	finish(left, top, title, titleMarked = false) {
		for (const [x, y, width, owner] of this.spans) if (y >= top && (width === 0 ? x >= left : x + width > left)) this.emit(x - left, y - top + title.length, width, owner);
		if (titleMarked) return;
		for (let y = 0; y < title.length; y++) this.emit(0, y, 1e400, { role: "label" });
	}
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/ascii/canvas.js
/** The content of a cell covered by the right half of a wide grapheme. */
const CONTINUATION = "";
const UNOWNED = Object.freeze({});
const cellIndex = (n) => Number.isSafeInteger(n) && n >= 0;
/** One unit of layout work is one cell, one empty row, or one step along a text route. */
function checkCellWork(work, max) {
	if (work > max || work < 0 || !Number.isSafeInteger(work)) throw new LimitError("maxLayoutWork", max, work, work > max ? `Text rendering needs ${work} cells or route steps, over the work limit of ${max}.` : `Text rendering work must be a non-negative safe integer. Received ${work}.`);
}
/** Shared by the independently sized canvases of one text drawing. */
var CellBudget = class {
	max;
	used = 0;
	constructor(max) {
		this.max = max;
	}
	reserve(cells) {
		checkCellWork(cells, this.max);
		const next = this.used + cells;
		checkCellWork(next, this.max);
		this.used = next;
	}
};
/** Rows × columns of cells, addressed (x = column, y = row) from the top left. */
var Canvas = class {
	maxWork;
	grid = [];
	width = 0;
	ownership;
	constructor(columns = 0, rows = 0, styleCells, maxWork = 1e400) {
		this.maxWork = maxWork;
		if (styleCells) this.ownership = new CanvasOwnership(styleCells);
		this.grow(columns, rows);
	}
	get columns() {
		return this.width;
	}
	get rows() {
		return this.grid.length;
	}
	/** The grapheme at a cell: a space when empty or outside, `''` in a continuation cell. */
	get(x, y) {
		return cellIndex(x) && cellIndex(y) ? this.grid.at(y)?.at(x) ?? " " : " ";
	}
	/**
	* Writes one grapheme `width` cells wide, growing the canvas to fit. A wide grapheme
	* partly overwritten is blanked rather than left torn. Cells left of or above the
	* origin are dropped.
	*/
	set(x, y, grapheme, width = 1, owner) {
		if (!cellIndex(x) || !cellIndex(y)) return;
		this.grow(x + Math.max(width, 1), y + 1);
		const row = this.grid.at(y);
		let head = x;
		while (head > 0 && row[head] === CONTINUATION) head--;
		row.fill(" ", head, x);
		if (head < x) this.ownership?.mark(head, y, x - head, {});
		this.ownership?.mark(x, y, Math.max(width, 1), owner);
		row[x] = grapheme;
		if (width > 1) row.fill(CONTINUATION, x + 1, x + width);
		const end = x + Math.max(width, 1);
		let tail = end;
		while (row[tail] === CONTINUATION) row[tail++] = " ";
		if (tail > end) this.ownership?.mark(end, y, tail - end, {});
	}
	/** Erases the grapheme and any style it owned at this cell. */
	clear(x, y) {
		this.set(x, y, " ", 1, UNOWNED);
	}
	/** Draws a line glyph, merging it with the one already there (`junction`). */
	draw(x, y, glyph) {
		this.set(x, y, junction(this.get(x, y), glyph));
	}
	/** Rows joined with `\n`, trailing spaces trimmed from each. */
	toString() {
		return this.grid.map((row) => {
			let end = row.length;
			while (end > 0 && (row[end - 1] === " " || row[end - 1] === "")) end--;
			return row.slice(0, end).join("");
		}).join("\n");
	}
	grow(columns, rows) {
		if (columns <= this.width && rows <= this.grid.length) return;
		const cells = Math.max(1, columns, this.width) * Math.max(rows, this.grid.length);
		if (typeof this.maxWork === "number") checkCellWork(cells, this.maxWork);
		else this.maxWork.reserve(cells - Math.max(1, this.width) * this.grid.length);
		if (columns > this.width) {
			for (const row of this.grid) while (row.length < columns) row.push(" ");
			this.width = columns;
		}
		while (this.grid.length < rows) this.grid.push(Array(this.width).fill(" "));
	}
};
export { CellBudget as n, checkCellWork as r, Canvas as t };
