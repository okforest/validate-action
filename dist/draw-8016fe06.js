import { r as graphemes } from "./measurer-004ea04d.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/ascii/glyphs.js
const stroke = (glyphs) => {
	const [h, v, tl, tr, bl, br] = [...glyphs];
	return {
		h,
		v,
		tl,
		tr,
		bl,
		br
	};
};
const sides = (glyphs) => {
	const [up, down, left, right] = [...glyphs];
	return {
		up,
		down,
		left,
		right
	};
};
const unicode = {
	name: "unicode",
	solid: stroke("─│┌┐└┘"),
	dotted: stroke("┄┆┌┐└┘"),
	thick: stroke("━┃┏┓┗┛"),
	rounded: stroke("─│╭╮╰╯"),
	double: stroke("═║╔╗╚╝"),
	tee: sides("┴┬┤├"),
	head: sides("▲▼◄►"),
	circle: "●",
	cross: "✕",
	cardinality: {
		bar: {
			h: "|",
			v: "╪"
		},
		ring: "o",
		many: sides("VΛ}{"),
		parent: "◇"
	}
};
const ascii = {
	name: "ascii",
	solid: stroke("-|++++"),
	dotted: stroke(".:++++"),
	thick: stroke("=I++++"),
	rounded: stroke("-|++++"),
	double: stroke("=I++++"),
	tee: sides("++++"),
	head: sides("^v<>"),
	circle: "o",
	cross: "x",
	cardinality: {
		bar: {
			h: "|",
			v: "="
		},
		ring: "o",
		many: sides("v^}{"),
		parent: "*"
	}
};
const BOX = " ╴╸ ╷┐┑╕╻┒┓  ╖ ╗╶─╾ ┌┬┭ ┎┰┱ ╓╥  ╺╼━ ┍┮┯ ┏┲┳        ═╒  ╤    ╔  ╦╵┘┙╛│┤┥╡╽┧┪     └┴┵ ├┼┽ ┟╁╅     ┕┶┷ ┝┾┿ ┢╆╈     ╘  ╧╞  ╪        ╹┚┛ ╿┦┩ ┃┨┫     ┖┸┹ ┞╀╃ ┠╂╉     ┗┺┻ ┡╄╇ ┣╊╋                      ╜ ╝        ║╢ ╣╙╨          ╟╫                  ╚  ╩        ╠  ╬";
const H1 = 17;
const V1 = 68;
const ARMS = /* @__PURE__ */ new Map();
for (let code = 1; code < 256; code++) {
	const glyph = BOX[code];
	if (glyph !== " ") ARMS.set(glyph, code);
}
for (const [glyphs, code] of [
	["╭", 20],
	["╮", 5],
	["╰", 80],
	["╯", 65],
	["┄┈╌", H1],
	["┅┉╍", 34],
	["┆┊╎", V1],
	["┇┋╏", 136]
]) for (const glyph of glyphs) ARMS.set(glyph, code);
const ASCII_ARMS = /* @__PURE__ */ new Map([
	["-", H1],
	[".", H1],
	["=", 34],
	["|", V1],
	[":", V1],
	["I", 136],
	["+", 85]
]);
/** One arm pointing `d`, of `weight` 1 light, 2 heavy or 3 double, packed as `BOX` reads it. */
const armOf = (d, weight) => weight << 6 - 2 * d;
const SIDE = [
	"up",
	"right",
	"down",
	"left"
];
/** The glyph of `glyphs` for direction `d`. */
const sideOf = (glyphs, d) => glyphs[SIDE[d]];
/** The glyph with the given packed arms (see `BOX`), or undefined when there is none. */
function glyphFor(arms, set) {
	if (set.name === "unicode") {
		const glyph = BOX[arms];
		return glyph === " " ? void 0 : glyph;
	}
	const vertical = arms & 204 ? 1 : 0;
	const horizontal = arms & 51 ? 1 : 0;
	if (vertical && horizontal) return "+";
	const heavy = arms & 170;
	if (horizontal) return heavy ? "=" : "-";
	if (vertical) return heavy ? "I" : "|";
}
/**
* Merges glyph `b`, drawn over glyph `a`, into one glyph. Two line glyphs merge arm by arm,
* each arm keeping the heavier weight (`─` + `│` → `┼`, `━` + `│` → `┿`, `═` + `│` → `╪`,
* `-` + `|` → `+`). Anything else, or a mix Unicode has no glyph for, gives `b`: the
* later writer wins.
*/
function junction(a, b) {
	if (a === b) return a;
	const set = ASCII_ARMS.has(a) || ASCII_ARMS.has(b) ? ascii : unicode;
	const arms = set === ascii ? ASCII_ARMS : ARMS;
	const x = arms.get(a);
	const y = arms.get(b);
	if (x === void 0 || y === void 0) return b;
	let merged = 0;
	for (let shift = 0; shift < 8; shift += 2) merged |= Math.max(x >> shift & 3, y >> shift & 3) << shift;
	return glyphFor(merged, set) ?? b;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/ascii/draw.js
/**
* Writes `text` from (x, y), one row per line. Wide graphemes take two cells; a zero-width
* cluster joins the cell before it. Returns the column after the longest line.
*/
function drawText(canvas, x, y, text) {
	const owners = canvas.ownership;
	const previous = owners?.owner;
	if (owners && (owners.label || previous === owners.defaultOwner)) owners.owner = owners.label ?? { role: "label" };
	let end = x;
	text.split(/\r?\n/).forEach((line, row) => {
		let col = x;
		let last;
		for (const g of graphemes(line)) {
			if (g.width === 0) {
				if (last) canvas.set(last.col, y + row, last.text += g.text, last.width);
				continue;
			}
			canvas.set(col, y + row, g.text, g.width);
			last = {
				col,
				text: g.text,
				width: g.width
			};
			col += g.width;
		}
		end = Math.max(end, col);
	});
	if (owners && previous) owners.owner = previous;
	return end;
}
/**
* Draws `rect`'s border in the one `stroke` (its `h` along the top and bottom, `v` down the
* sides, then the four corners), merging with what is drawn. Unlike {@link drawBox} it takes
* any stroke, such as a dotted one, and has no forms or size floor.
*/
function drawFrame(canvas, stroke, rect) {
	const { x, y } = rect;
	const right = x + rect.width - 1;
	const bottom = y + rect.height - 1;
	for (let i = x + 1; i < right; i++) {
		canvas.draw(i, y, stroke.h);
		canvas.draw(i, bottom, stroke.h);
	}
	for (let j = y + 1; j < bottom; j++) {
		canvas.draw(x, j, stroke.v);
		canvas.draw(right, j, stroke.v);
	}
	canvas.draw(x, y, stroke.tl);
	canvas.draw(right, y, stroke.tr);
	canvas.draw(x, bottom, stroke.bl);
	canvas.draw(right, bottom, stroke.br);
}
/**
* Draws a box frame. The border merges with glyphs already on the canvas (`junction`), so
* a line drawn up to it becomes a tee. Boxes smaller than 2 × 2 are not drawn.
*/
function drawBox(canvas, glyphs, rect, options = {}) {
	const { x, y, width, height } = rect;
	if (width < 2 || height < 2) return;
	const form = options.form ?? "square";
	const right = x + width - 1;
	const bottom = y + height - 1;
	const h = form === "caps" ? 3 : 1;
	const v = form === "double-side" ? 3 : 1;
	const hGlyph = glyphFor(h * 17, glyphs);
	const vGlyph = glyphFor(v * 68, glyphs);
	for (let i = x + 1; i < right; i++) {
		canvas.draw(i, y, hGlyph);
		canvas.draw(i, bottom, hGlyph);
	}
	for (let j = y + 1; j < bottom; j++) {
		canvas.draw(x, j, vGlyph);
		canvas.draw(right, j, vGlyph);
	}
	const round = form === "rounded" ? glyphs.rounded : void 0;
	canvas.draw(x, y, round?.tl ?? glyphFor(h * 16 + v * 4, glyphs));
	canvas.draw(right, y, round?.tr ?? glyphFor(h * 1 + v * 4, glyphs));
	canvas.draw(x, bottom, round?.bl ?? glyphFor(v * 64 + h * 16, glyphs));
	canvas.draw(right, bottom, round?.br ?? glyphFor(v * 64 + h * 1, glyphs));
	const { marks = {}, marker } = options;
	const midX = x + Math.floor((width - 1) / 2);
	const midY = y + Math.floor((height - 1) / 2);
	if (marks.top) canvas.set(midX, y, marks.top);
	if (marks.bottom) canvas.set(midX, bottom, marks.bottom);
	if (marks.left) canvas.set(x, midY, marks.left);
	if (marks.right) canvas.set(right, midY, marks.right);
	if (marker && width > 2) canvas.set(x + 1, y, marker);
}
export { ascii as a, sideOf as c, armOf as i, unicode as l, drawFrame as n, glyphFor as o, drawText as r, junction as s, drawBox as t };
