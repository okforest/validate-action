import { i as num } from "./escape-02d2fbae.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/path.js
/**
* Path data built from numbers, so a `d` attribute never carries free text.
*/
/**
* The last few values this module built (path data from `done()`, and `translate`, `rotate`,
* `scale`), so the stream writer can tell a value it need not escape (`isBuilt`). Each is made
* only of `num()` output (digits, `.`, `-`, `e`/`+` for huge numbers, and `Infinity` for finite
* values above about 1.8e306, whose hundredths overflow), command letters, commas, spaces and
* parentheses. Module-private: only this module writes it, and only with strings it built from
* numbers. `transforms()` must never be recorded: it joins strings its caller supplies (the
* writer passes a caller's `transform` through it for boxed labels).
*/
const BUILT = [
	"",
	"",
	"",
	""
];
let nextBuilt = 0;
function built(value) {
	return BUILT[nextBuilt = nextBuilt + 1 & 3] = value;
}
/**
* Whether `value` equals one of the last four values this module built from numbers, so
* escaping would leave it unchanged. String equality compares content, so an equal string
* from anywhere else is the same characters and just as safe.
*/
function isBuilt(value) {
	return BUILT[nextBuilt] === value || BUILT.includes(value);
}
var Builder = class {
	#d = "";
	moveTo(x, y) {
		this.#d += "M" + num(x) + "," + num(y);
		return this;
	}
	lineTo(x, y) {
		this.#d += "L" + num(x) + "," + num(y);
		return this;
	}
	curveTo(x1, y1, x2, y2, x, y) {
		this.#d += "C" + num(x1) + "," + num(y1) + " " + num(x2) + "," + num(y2) + " " + num(x) + "," + num(y);
		return this;
	}
	quadTo(x1, y1, x, y) {
		this.#d += "Q" + num(x1) + "," + num(y1) + " " + num(x) + "," + num(y);
		return this;
	}
	arcTo(rx, ry, rotation, large, sweep, x, y) {
		this.#d += "A" + num(rx) + "," + num(ry) + " " + num(rotation) + " " + (large ? "1" : "0") + "," + (sweep ? "1" : "0") + " " + num(x) + "," + num(y);
		return this;
	}
	close() {
		this.#d += "Z";
		return this;
	}
	done() {
		return built(this.#d);
	}
};
function pathBuilder() {
	return new Builder();
}
function translate(x, y) {
	return built(`translate(${num(x)},${num(y)})`);
}
function rotate(angle, cx, cy) {
	return built(cx === void 0 || cy === void 0 ? `rotate(${num(angle)})` : `rotate(${num(angle)},${num(cx)},${num(cy)})`);
}
function scale(sx, sy = sx) {
	return built(`scale(${num(sx)},${num(sy)})`);
}
/** Several transforms applied in order, as one attribute value. */
function transforms(...parts) {
	return parts.join(" ");
}
export { transforms as a, scale as i, pathBuilder as n, translate as o, rotate as r, isBuilt as t };
