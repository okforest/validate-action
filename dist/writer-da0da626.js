import { C as GRADIENT_ATTRS, E as HREF_TAGS, F as isAllowedAttr, N as TEXT_HOLDERS, P as WRITABLE_TAGS, S as BLANK_REL, k as PLAIN_ATTRS, w as GRADIENT_FIXED } from "./url-policy-bb5e2aa0.js";
import { i as num, n as esc, r as escAttr } from "./escape-02d2fbae.js";
import { a as transforms, n as pathBuilder, o as translate, t as isBuilt } from "./path-ffe3e0d9.js";
import { C as styleScope, c as checkColor, h as hash36, x as rootStyleAttr } from "./style-6f851805.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/encode.js
/**
* Turning one attribute value into its unescaped string form. Both writer backings and the
* `SvgTree` view call this, so they agree byte for byte.
*/
/**
* `names` as a record without a prototype: exactly those strings read as `true`, and no name a
* prototype would give (`constructor`, `__proto__`, `toString`) reads as anything. Taken once; a
* later change to `names` does not reach it.
*/
function recordOf(names) {
	const r = Object.create(null);
	for (const n of names) r[n] = true;
	return r;
}
/** `WRITABLE_TAGS`, for a check with one property load. */
const WRITABLE = recordOf(WRITABLE_TAGS);
function checkTag(tag) {
	if (typeof tag !== "string" || !WRITABLE[tag]) throw new TypeError(`<${tag}> is not an allowed SVG element`);
}
/**
* The name checks for attribute `name` on `<tag>`, one by one. A name in `PLAIN_ATTRS` passes
* all of them on every element, so callers that found it there skip this.
*/
function checkName(tag, name) {
	if (GRADIENT_ATTRS.has(name)) throw new TypeError(`${name} is not allowed on <${tag}>`);
	if (!isAllowedAttr(name)) throw new TypeError(`${name} is not an allowed SVG attribute`);
	if (name === "href" && !HREF_TAGS.has(tag)) throw new TypeError(`href is not allowed on <${tag}>`);
	if (name === "xmlns" && tag !== "svg") throw new TypeError(`xmlns is only allowed on <svg>`);
}
/** The attribute's value as written (before escaping), or undefined to skip it. */
function formatValue(tag, name, value) {
	if (value === void 0) return void 0;
	if (!PLAIN_ATTRS.has(name)) checkName(tag, name);
	return formatChecked(name, value);
}
function formatFixed(value, digits) {
	if (!Number.isFinite(value)) throw new RangeError(`Cannot write the number ${value} into SVG`);
	if (value === 0) return "0";
	const raw = value.toFixed(digits);
	if (raw.includes("e")) return raw;
	let end = raw.length;
	while (end > 0 && raw[end - 1] === "0") end--;
	if (end > 0 && raw[end - 1] === ".") end--;
	const s = raw.slice(0, end);
	return s === "-0" || s === "" ? "0" : s;
}
/**
* Formats a semicolon-separated timing/value list: 6 decimals by default, falling back to 16
* decimals whenever rounding would collapse two distinct consecutive numbers or push an interior
* `(0, 1)` boundary onto `0` or `1` (e.g. step 1 or step 3,000,000 of 3,000,000), keeping pure
* decimal SVG animation syntax without scientific notation.
*/
function formatKeyList(numbers) {
	const short = numbers.map((n) => formatFixed(n, 6));
	for (let i = 0; i < numbers.length; i++) {
		const n = numbers[i];
		const s = short[i];
		const boundaryCollapsed = n !== 0 && s === "0" || n !== 1 && s === "1";
		const pairCollapsed = i > 0 && n !== numbers[i - 1] && s === short[i - 1];
		if (boundaryCollapsed || pairCollapsed) return numbers.map((v) => formatFixed(v, 16)).join(";");
	}
	return short.join(";");
}
/** Formats a positive SVG animation duration, preserving small decimals like `0.003` and large safe integers. */
function formatDuration(value) {
	if (!Number.isFinite(value) || value <= 0) throw new RangeError(`Cannot write duration ${value} into SVG`);
	if (value >= 1e21) return String(value);
	const short = formatFixed(value, 6);
	return short === "0" ? formatFixed(value, 16) : short;
}
/** `formatValue` for a defined value whose name has passed the name checks. */
function formatChecked(name, value) {
	if (typeof value === "number") return name === "dur" ? formatDuration(value) : num(value);
	if (typeof value === "string") return value;
	if (Array.isArray(value)) {
		const list = value;
		for (const v of list) if (typeof v !== "number") throw new TypeError(`${name} takes numbers`);
		const numbers = list;
		if (name === "viewBox") return numbers.map(num).join(" ");
		if (name === "values" || name === "keyTimes" || name === "keyPoints") return formatKeyList(numbers);
		if (name === "points") {
			let out = "";
			for (let i = 0; i + 1 < numbers.length; i += 2) out += (i === 0 ? "" : " ") + num(numbers[i]) + "," + num(numbers[i + 1]);
			return out;
		}
	}
	throw new TypeError(`Unsupported value for ${name}`);
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/tree.js
/**
* The compact tree backing (ADR-3): flat parallel arrays (tag, attribute slice, parent,
* first child, next sibling), wrapped by the `SvgTree` view that `postRender` hooks edit.
* Used only when a `postRender` hook is registered; otherwise the writer streams.
*/
const NONE = -1;
const TEXT = "#text";
const DOC = "#document";
/** Checked markup kept as written: an embedded diagram's root (ADR-15). */
const RAW = "#raw";
var CompactTree = class {
	root = 0;
	#tags = [DOC];
	#texts = [""];
	#attrStart = [0];
	#attrLen = [0];
	#parents = [NONE];
	#firstChild = [NONE];
	#lastChild = [NONE];
	#nextSibling = [NONE];
	#attrNames = [];
	#attrValues = [];
	#node(n) {
		if (!Number.isInteger(n) || n < 0 || n >= this.#tags.length) throw new RangeError(`No such SVG node: ${n}`);
		return n;
	}
	#link(parent, tag, text) {
		const n = this.#tags.length;
		this.#tags.push(tag);
		this.#texts.push(text);
		this.#attrStart.push(this.#attrNames.length);
		this.#attrLen.push(0);
		this.#parents.push(parent);
		this.#firstChild.push(NONE);
		this.#lastChild.push(NONE);
		this.#nextSibling.push(NONE);
		const last = this.#lastChild[parent];
		if (last === NONE) this.#firstChild[parent] = n;
		else this.#nextSibling[last] = n;
		this.#lastChild[parent] = n;
		return n;
	}
	/** Appends without the view's checks on `parent`; used by the writer. */
	appendElement(parent, tag, attrs) {
		checkTag(tag);
		const n = this.#link(parent, tag, "");
		if (attrs) {
			let blank = false;
			for (const name in attrs) {
				const value = formatValue(tag, name, attrs[name]);
				if (value === void 0) continue;
				if (name === "target" && value === "_blank") blank = true;
				this.#attrNames.push(name);
				this.#attrValues.push(value);
				this.#attrLen[n] = this.#attrLen[n] + 1;
			}
			if (blank && tag === "a") this.#writeAttr(n, "rel", BLANK_REL);
		}
		return n;
	}
	/** The tag of node `n` as stored, for the writer's checks. */
	tagOf(n) {
		return this.#tags[n];
	}
	/** Appends a `<style>` holding a theme style sheet; used by the writer only. */
	appendStyleSheet(parent, css) {
		const n = this.#link(parent, "style", "");
		this.#link(n, TEXT, css);
	}
	/** Appends an embedded diagram's checked root `<svg>`, written as is; used by the writer only. */
	appendRaw(parent, markup) {
		this.#link(parent, RAW, markup);
	}
	/** Appends a text node unless the text escapes to nothing. */
	appendTextNode(parent, text) {
		if (!TEXT_HOLDERS.has(this.#tags[parent])) throw new TypeError(`<${this.#tags[parent]}> cannot hold text`);
		if (esc(text) === "") return;
		this.#link(parent, TEXT, text);
	}
	#findAttr(n, name) {
		const start = this.#attrStart[n];
		const end = start + this.#attrLen[n];
		for (let i = start; i < end; i++) if (this.#attrNames[i] === name) return i;
		return NONE;
	}
	#writeAttr(n, name, value) {
		const at = this.#findAttr(n, name);
		if (value === void 0) {
			if (at === NONE) return;
			const end = this.#attrStart[n] + this.#attrLen[n];
			for (let i = at; i + 1 < end; i++) {
				this.#attrNames[i] = this.#attrNames[i + 1];
				this.#attrValues[i] = this.#attrValues[i + 1];
			}
			this.#attrLen[n] = this.#attrLen[n] - 1;
			return;
		}
		if (at !== NONE) {
			this.#attrValues[at] = value;
			return;
		}
		const start = this.#attrStart[n];
		const len = this.#attrLen[n];
		if (start + len !== this.#attrNames.length) {
			const names = this.#attrNames.slice(start, start + len);
			const values = this.#attrValues.slice(start, start + len);
			this.#attrStart[n] = this.#attrNames.length;
			this.#attrNames.push(...names);
			this.#attrValues.push(...values);
		}
		this.#attrNames.push(name);
		this.#attrValues.push(value);
		this.#attrLen[n] = len + 1;
	}
	#isElement(n) {
		const tag = this.#tags[n];
		return tag !== TEXT && tag !== DOC && tag !== RAW;
	}
	find(match) {
		const out = [];
		const test = typeof match === "function" ? (n) => match(n, this) : (n) => (match.tag === void 0 || this.#tags[n] === match.tag) && (match["data-id"] === void 0 || this.getAttr(n, "data-id") === match["data-id"]) && (match.class === void 0 || (this.getAttr(n, "class") ?? "").split(/\s+/).includes(match.class));
		const stack = [];
		let c = this.#firstChild[0];
		while (c !== NONE || stack.length > 0) {
			if (c === NONE) {
				c = this.#nextSibling[stack.pop()];
				continue;
			}
			if (this.#isElement(c) && test(c)) out.push(c);
			stack.push(c);
			c = this.#firstChild[c];
		}
		return out;
	}
	tag(node) {
		const n = this.#node(node);
		return this.#isElement(n) ? this.#tags[n] : void 0;
	}
	textOf(node) {
		const n = this.#node(node);
		return this.#tags[n] === TEXT ? this.#texts[n] : void 0;
	}
	getAttr(node, name) {
		const n = this.#node(node);
		const at = this.#findAttr(n, name);
		return at === NONE ? void 0 : this.#attrValues[at];
	}
	setAttr(node, name, value) {
		const n = this.#node(node);
		if (!this.#isElement(n)) throw new TypeError("Only elements have attributes");
		const tag = this.#tags[n];
		let text = formatValue(tag, name, value);
		if (name === "rel" && text !== void 0 && this.getAttr(node, "target") === "_blank") text = BLANK_REL;
		this.#writeAttr(n, name, text);
		if (tag === "a" && name === "target" && text === "_blank") this.#writeAttr(n, "rel", BLANK_REL);
	}
	append(parent, tag, attrs) {
		const p = this.#node(parent);
		if (this.#tags[p] === TEXT || this.#tags[p] === RAW) throw new TypeError("Text nodes have no children");
		return this.appendElement(p, tag, attrs);
	}
	appendText(parent, text) {
		this.appendTextNode(this.#node(parent), text);
	}
	remove(node) {
		const n = this.#node(node);
		if (n === 0) throw new TypeError("The document node cannot be removed");
		const p = this.#parents[n];
		if (p === NONE) return;
		let prev = NONE;
		let c = this.#firstChild[p];
		while (c !== NONE && c !== n) {
			prev = c;
			c = this.#nextSibling[c];
		}
		if (c === NONE) return;
		const next = this.#nextSibling[n];
		if (prev === NONE) this.#firstChild[p] = next;
		else this.#nextSibling[prev] = next;
		if (this.#lastChild[p] === n) this.#lastChild[p] = prev;
		this.#parents[n] = NONE;
		this.#nextSibling[n] = NONE;
	}
	children(node) {
		const out = [];
		for (let c = this.#firstChild[this.#node(node)]; c !== NONE; c = this.#nextSibling[c]) out.push(c);
		return out;
	}
	parent(node) {
		const p = this.#parents[this.#node(node)];
		return p === NONE ? void 0 : p;
	}
	serialize() {
		let out = "";
		const stack = [];
		let c = this.#firstChild[0];
		for (;;) {
			if (c === NONE) {
				const done = stack.pop();
				if (done === void 0) break;
				out += "</" + this.#tags[done] + ">";
				c = this.#nextSibling[done];
				continue;
			}
			const tag = this.#tags[c];
			if (tag === TEXT || tag === RAW) {
				out += tag === RAW ? this.#texts[c] : esc(this.#texts[c]);
				c = this.#nextSibling[c];
				continue;
			}
			out += "<" + tag;
			const start = this.#attrStart[c];
			const end = start + this.#attrLen[c];
			for (let i = start; i < end; i++) out += " " + this.#attrNames[i] + "=\"" + escAttr(this.#attrValues[i]) + "\"";
			const first = this.#firstChild[c];
			if (first === NONE) {
				out += "/>";
				c = this.#nextSibling[c];
			} else {
				out += ">";
				stack.push(c);
				c = first;
			}
		}
		return out;
	}
};
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/writer.js
/**
* The typed SVG writer (DESIGN §7.1, ADR-3): the only way to produce markup. One API,
* two backings with byte-identical output: streaming into a string (default) and the
* compact tree used when a `postRender` hook is registered.
*/
const AST = "data-ast";
/** `attrs` without `data-ast`, for a render that draws none. */
const withoutAst = (attrs) => attrs?.[AST] === void 0 ? attrs : {
	...attrs,
	[AST]: void 0
};
const NO_ATTRS = Object.freeze({});
/**
* The stream writer's `PLAIN_ATTRS` in a null-prototype record: each holds its keyword list (`k`,
* undefined when empty, six at most) and prefix (`p`, ` name="`). Made once at load.
*/
const PLAIN = Object.create(null);
const ATTR_KIND = {
	d: 1,
	transform: 1,
	style: 2,
	stroke: 3,
	fill: 3
};
for (const [n, k] of PLAIN_ATTRS) PLAIN[n] = {
	k: k.size ? [...k] : void 0,
	p: ` ${n}="`,
	t: ATTR_KIND[n] ?? 0
};
/** `TEXT_HOLDERS`, for a check with one property load. */
const HOLDERS = recordOf(TEXT_HOLDERS);
/** `outline` on either backing: the drawer's replacement, or the plain leaf. */
function writeOutline(w, draw, role, tag, attrs) {
	if (!draw?.(role, tag, attrs ?? NO_ATTRS, w)) w.leaf(tag, attrs);
}
/** `url(#id)`, the value an outline that refers to the gradient carries. */
const refOf = (g) => g === void 0 ? void 0 : `url(#${g.id})`;
const FIXED = Object.entries(GRADIENT_FIXED).map(([k, v]) => ` ${k}="${v}"`).join("");
/** A `<linearGradient>`'s two stops, `from` at 0 and `to` at 1, and its end tag. */
const stopsAndEnd = (from, to) => `<stop offset="0" stop-color="${escAttr(from)}"/><stop offset="1" stop-color="${escAttr(to)}"/></linearGradient>`;
/**
* The render's user-space gradients (D391), keyed by their written ends and stops, so equal
* ones share an id. A hash that two different gradients share is hashed again, so ids stay
* unique within the render.
*/
var UserGradients = class {
	scope;
	ids = /* @__PURE__ */ new Map();
	taken = /* @__PURE__ */ new Set();
	markup = "";
	constructor(scope) {
		this.scope = scope;
	}
	ref(g) {
		for (const c of [g.from, g.to]) if (checkColor(c) !== c) throw new TypeError(`${JSON.stringify(c)} is not a stop colour`);
		const y = num(g.y ?? 0);
		const ends = ` x1="${num(g.x1)}" y1="${y}" x2="${num(g.x2)}" y2="${y}"`;
		const key = ends + g.from + " " + g.to;
		let id = this.ids.get(key);
		if (id === void 0) {
			let k = key;
			while (this.taken.has(id = `${this.scope}-g-${hash36(k)}`)) k += " ";
			this.ids.set(key, id);
			this.taken.add(id);
			this.markup += `<linearGradient id="${id}" gradientUnits="userSpaceOnUse"${ends}>` + stopsAndEnd(g.from, g.to);
		}
		return `url(#${id})`;
	}
};
/**
* `svg` with the gradients' `<defs>` as the root's first child: the render's gradient (D182)
* when an element refers to it, then the user-space ones (D391). Both backings escape `>` in
* attribute values, so the first `>` ends the root's start tag.
*/
function withDefs(svg, g, user) {
	if (g === void 0 && !user) return svg;
	const end = svg.indexOf(">");
	if (end < 0 || svg[end - 1] === "/") throw new Error("SvgWriter: the gradient is referred to by an empty root");
	const defs = "<defs>" + (g ? `<linearGradient id="${escAttr(g.id)}"${FIXED}>` + stopsAndEnd(g.start, g.stop) : "") + (user?.markup ?? "") + "</defs>";
	return svg.slice(0, end + 1) + defs + svg.slice(end + 1);
}
/** The writer's user-space gradients, made on the first `linearGradient()` call. */
const usersOf = (idPrefix) => new UserGradients(styleScope(idPrefix ? idPrefix() : "mermaid"));
function checkSheetParent(top, depth) {
	if (top !== "svg" || depth !== 1) throw new TypeError("A theme style sheet must be a child of the root <svg>");
}
function textDecoration(span) {
	if (span.underline) return span.strike ? "underline line-through" : "underline";
	return span.strike ? "line-through" : span.attrs?.["text-decoration"];
}
function spanAttrs(span, pos) {
	if (!span.bold && !span.italic && !span.underline && !span.strike && !span.attrs) return pos;
	return {
		...pos,
		...span.attrs,
		"font-weight": span.bold ? "bold" : span.attrs?.["font-weight"],
		"font-style": span.italic ? "italic" : span.attrs?.["font-style"],
		"text-decoration": textDecoration(span)
	};
}
const isBox = (span) => span.kind === "box";
function openLink(w, link, underline) {
	w.open("a", {
		href: link.href,
		target: link.target,
		"text-decoration": underline ? "underline" : void 0,
		cursor: "pointer"
	});
	if (link.title) {
		w.open("title");
		w.text(link.title);
		w.close();
	}
}
/** Switches the open inline `<a>` to match `link`, returning the now-open link. */
function switchLink(w, open, link) {
	if (open === link || open && link && open.href === link.href && open.target === link.target && open.title === link.title) return open;
	if (open) w.close();
	if (link) openLink(w, link, true);
	return link;
}
function writeChildren(w, children, flattenA, inText) {
	let nested = false;
	for (const child of children) if (typeof child === "string") w.text(child);
	else if (writeFragmentInner(w, child, flattenA, inText)) nested = true;
	return nested;
}
const LINK_ATTRS = /* @__PURE__ */ new Set([
	"href",
	"target",
	"rel",
	"cursor"
]);
function openFlattened(w, attrs, inText) {
	let kept;
	for (const k in attrs) {
		const v = attrs[k];
		if (v !== void 0 && !LINK_ATTRS.has(k)) (kept ??= {})[k] = v;
	}
	if (!kept) return false;
	w.open(inText ? "tspan" : "g", kept);
	return true;
}
function writeFragmentInner(w, node, flattenA, inText = false) {
	const drop = flattenA && node.tag === "a";
	const children = node.children;
	if (!children?.length) {
		if (!drop) w.leaf(node.tag, node.attrs);
		return drop;
	}
	const wrapped = drop ? openFlattened(w, node.attrs, inText) : (w.open(node.tag, node.attrs), true);
	const nested = writeChildren(w, children, flattenA, inText || TEXT_HOLDERS.has(node.tag));
	if (wrapped) w.close();
	return drop || nested;
}
/** Replays `node` into `w` through `open`/`leaf`/`text`/`close`, so the allow-list holds. */
function writeFragment(w, node) {
	writeFragmentInner(w, node, false);
}
function lineWidth(line) {
	let width = 0;
	for (const span of line) width += span.width ?? 0;
	return width;
}
const leftEdge = (box, cx) => box.left === true && box.width !== void 0 ? cx - box.width / 2 : void 0;
const indentAt = (box, i) => box.indents?.[i] ?? 0;
const anchorOf = (left) => left === void 0 ? "middle" : "start";
function writeLinkedTspan(w, span, pos, inAnchor, state) {
	if (inAnchor) state.nested ||= span.link !== void 0;
	else state.anchor = switchLink(w, state.anchor, span.link);
	w.open("tspan", spanAttrs(span, pos));
	w.text(span.text);
	w.close();
}
function writeInlineBox(w, x, y, span, { class: cls, fill, style, "data-id": id, cursor, transform } = NO_ATTRS, inAnchor) {
	const at = translate(x, y);
	w.open("g", {
		class: cls,
		fill,
		style,
		"data-id": id,
		cursor,
		transform: transform === void 0 ? at : transforms(transform, at)
	});
	const linked = span.link !== void 0 && !inAnchor;
	if (linked) openLink(w, span.link, false);
	const inner = writeFragmentInner(w, span.node, linked || inAnchor);
	if (linked) w.close();
	w.close();
	return inner || span.link !== void 0 && inAnchor;
}
function writeTextLine(w, line, x, y, inAnchor) {
	if (line.length === 0) {
		w.open("tspan", {
			x,
			y
		});
		w.text(" ");
		w.close();
		return false;
	}
	const state = {
		anchor: void 0,
		nested: false
	};
	for (let j = 0; j < line.length; j++) writeLinkedTspan(w, line[j], j === 0 ? {
		x,
		y
	} : void 0, inAnchor, state);
	if (state.anchor) w.close();
	return state.nested;
}
function writeBoxedLine(w, line, x0, y, state) {
	let x = x0;
	let placed = false;
	state.anchor = void 0;
	for (const span of line) {
		if (isBox(span)) {
			state.anchor = switchLink(w, state.anchor, void 0);
			if (state.open) {
				w.close();
				state.open = false;
			}
			state.nested = writeInlineBox(w, x, y - span.baseline, span, state.attrs, state.inAnchor) || state.nested;
			placed = false;
			x += span.width;
			continue;
		}
		if (!state.open) {
			w.open("text", state.textAttrs);
			state.textAttrs = {
				...state.textAttrs,
				id: void 0,
				[AST]: void 0
			};
			state.open = true;
		}
		writeLinkedTspan(w, span, placed ? void 0 : {
			x,
			y
		}, state.inAnchor, state);
		placed = true;
		x += span.width ?? 0;
	}
	if (state.anchor) w.close();
}
/**
* A label with inline boxes: every line is placed from its measured widths, with
* `text-anchor: start`, so the text after a box starts where the box ends. Text runs and inline
* `<g>` boxes are interleaved in DOM reading order (#9293) so assistive technology announces
* surrounding text and inline formulas, icons or images in sequence; consecutive text runs
* without an intervening box share one `<text>`, and each box is translated to its top-left
* corner with its baseline on the line's, carrying the label's paint, interaction ID and cursor.
*/
function writeBoxed(w, box, cx, cy, attrs, inAnchor) {
	const top = cy - box.height / 2;
	const left = leftEdge(box, cx);
	const baselines = box.baselines;
	const state = {
		anchor: void 0,
		nested: false,
		open: false,
		textAttrs: {
			...attrs,
			"text-anchor": "start",
			"xml:space": "preserve"
		},
		attrs,
		inAnchor
	};
	for (let i = 0; i < box.lines.length; i++) {
		const line = box.lines[i];
		const y = top + (baselines ? baselines[i] : i * box.lineHeight + box.baseline);
		writeBoxedLine(w, line, left === void 0 ? cx - lineWidth(line) / 2 : left + indentAt(box, i), y, state);
	}
	if (state.open) w.close();
	if (state.nested) box.onNestedLink?.();
}
const plainSingle = (only, inAnchor) => only !== void 0 && !isBox(only) && !spanAttrs(only, void 0) && (!only.link || inAnchor);
const canFastMulti = (attrs) => !attrs || !("text-anchor" in attrs) && !("xml:space" in attrs);
function isPlainLines(lines) {
	for (const line of lines) if (line.length > 0 && (line.length !== 1 || !plainSingle(line[0], false))) return false;
	return true;
}
function writeLabel(w, box, cx, cy, attrs, inAnchor) {
	const lines = box.lines;
	if (lines.length === 0) return;
	const only = lines.length === 1 && lines[0].length === 1 ? lines[0][0] : void 0;
	if (plainSingle(only, inAnchor)) {
		const left = leftEdge(box, cx);
		if (only.link) box.onNestedLink?.();
		w.open("text", {
			...attrs,
			x: left === void 0 ? cx : left + indentAt(box, 0),
			y: cy - box.height / 2 + box.baseline,
			"text-anchor": anchorOf(left)
		});
		w.text(only.text);
		w.close();
		return;
	}
	if (lines.some((line) => line.some(isBox))) return writeBoxed(w, box, cx, cy, attrs, inAnchor);
	const left = leftEdge(box, cx);
	const top = cy - box.height / 2;
	w.open("text", {
		...attrs,
		"text-anchor": anchorOf(left),
		"xml:space": "preserve"
	});
	let nested = false;
	for (let i = 0; i < lines.length; i++) {
		const x = left === void 0 ? cx : left + indentAt(box, i);
		const y = top + i * box.lineHeight + box.baseline;
		if (writeTextLine(w, lines[i], x, y, inAnchor)) nested = true;
	}
	w.close();
	if (nested) box.onNestedLink?.();
}
var Stream = class {
	gradient;
	draw;
	idPrefix;
	dataAst;
	out = "";
	stack = [];
	pending = false;
	ref;
	referred = false;
	user;
	constructor(gradient, draw, idPrefix, dataAst) {
		this.gradient = gradient;
		this.draw = draw;
		this.idPrefix = idPrefix;
		this.dataAst = dataAst;
		this.ref = refOf(gradient);
	}
	linearGradient(g) {
		return (this.user ??= usersOf(this.idPrefix)).ref(g);
	}
	stringAttr(known, raw) {
		const t = known ? known.t : 0;
		if (t === 1) return isBuilt(raw) ? raw : escAttr(raw);
		if (t === 2) return rootStyleAttr(raw) || escAttr(raw);
		if (t === 3 && this.ref !== void 0 && raw === this.ref) this.referred = true;
		return known?.k?.includes(raw) ? raw : escAttr(raw);
	}
	attrChunk(tag, name, raw) {
		const known = PLAIN[name];
		if (known === void 0) checkName(tag, name);
		const prefix = known?.p ?? ` ${name}="`;
		if (typeof raw === "number") return prefix + (name === "dur" ? formatDuration(raw) : num(raw)) + "\"";
		if (typeof raw === "string") return prefix + this.stringAttr(known, raw) + "\"";
		return prefix + formatChecked(name, raw) + "\"";
	}
	attrs(tag, attrs) {
		if (!attrs) return "";
		let s = "";
		const blank = tag === "a" && attrs.target === "_blank";
		const dataAst = this.dataAst;
		let rel = false;
		for (const name in attrs) {
			const raw = attrs[name];
			if (raw === void 0 || !dataAst && name === AST) continue;
			if (blank && name === "rel") {
				rel = true;
				s += ` rel="${BLANK_REL}"`;
			} else s += this.attrChunk(tag, name, raw);
		}
		if (blank && !rel) s += ` rel="${BLANK_REL}"`;
		return s;
	}
	flush() {
		if (this.pending) {
			this.out += ">";
			this.pending = false;
		}
	}
	/** Writes `<tag` and its attributes, after the pending start tag's `>`. */
	begin(tag, attrs) {
		checkTag(tag);
		const a = this.attrs(tag, attrs);
		this.flush();
		this.out += "<" + tag + a;
	}
	open(tag, attrs) {
		this.begin(tag, attrs);
		this.pending = true;
		this.stack.push(tag);
	}
	close() {
		const tag = this.stack.pop();
		if (tag === void 0) throw new Error("SvgWriter.close() without a matching open()");
		if (this.pending) {
			this.out += "/>";
			this.pending = false;
		} else this.out += "</" + tag + ">";
	}
	leaf(tag, attrs) {
		this.begin(tag, attrs);
		this.out += "/>";
	}
	outline(role, tag, attrs) {
		writeOutline(this, this.draw, role, tag, attrs);
	}
	plainEdge(attrs) {
		this.leaf("path", attrs);
	}
	text(content) {
		const top = this.stack[this.stack.length - 1];
		if (top === void 0 || !HOLDERS[top]) throw new TypeError(`<${top ?? "document"}> cannot hold text`);
		const e = esc(content);
		if (e === "") return;
		this.flush();
		this.out += e;
	}
	writePlainMulti(lines, box, x, y, attrs) {
		const left = leftEdge(box, x);
		const a = this.attrs("text", attrs);
		const top = y - box.height / 2;
		let body = "";
		for (let i = 0; i < lines.length; i++) {
			const lx = num(left === void 0 ? x : left + indentAt(box, i));
			const ly = num(top + i * box.lineHeight + box.baseline);
			const line = lines[i];
			const text = line.length === 0 ? " " : esc(line[0].text);
			body += `<tspan x="${lx}" y="${ly}"` + (text === "" ? "/>" : `>${text}</tspan>`);
		}
		this.flush();
		this.out += `<text${a} text-anchor="${anchorOf(left)}" xml:space="preserve">${body}</text>`;
	}
	label(box, x, y, attrs) {
		const lines = box.lines;
		if (lines.length === 0) return;
		if (lines.length > 1 && canFastMulti(attrs) && isPlainLines(lines)) {
			this.writePlainMulti(lines, box, x, y, attrs);
			return;
		}
		writeLabel(this, box, x, y, attrs, this.stack.includes("a"));
	}
	path() {
		return pathBuilder();
	}
	styleSheet(css) {
		checkSheetParent(this.stack[this.stack.length - 1], this.stack.length);
		this.flush();
		this.out += "<style>" + esc(css) + "</style>";
	}
	embed(svg) {
		if (this.stack.length === 0) throw new TypeError("An embedded <svg> must be inside the root");
		this.flush();
		this.out += svg;
	}
	finish() {
		if (this.stack.length > 0) throw new Error(`SvgWriter.finish() with <${this.stack[this.stack.length - 1]}> still open`);
		return withDefs(this.out, this.referred ? this.gradient : void 0, this.user);
	}
};
var Tree = class {
	gradient;
	draw;
	idPrefix;
	dataAst;
	compact = new CompactTree();
	stack = [0];
	user;
	constructor(gradient, draw, idPrefix, dataAst) {
		this.gradient = gradient;
		this.draw = draw;
		this.idPrefix = idPrefix;
		this.dataAst = dataAst;
	}
	linearGradient(g) {
		return (this.user ??= usersOf(this.idPrefix)).ref(g);
	}
	get tree() {
		return this.compact;
	}
	get current() {
		return this.stack[this.stack.length - 1];
	}
	open(tag, attrs) {
		const own = this.dataAst ? attrs : withoutAst(attrs);
		this.stack.push(this.compact.appendElement(this.current, tag, own));
	}
	close() {
		if (this.stack.length === 1) throw new Error("SvgWriter.close() without a matching open()");
		this.stack.pop();
	}
	leaf(tag, attrs) {
		this.compact.appendElement(this.current, tag, this.dataAst ? attrs : withoutAst(attrs));
	}
	plainEdge(attrs) {
		this.leaf("path", attrs);
	}
	outline(role, tag, attrs) {
		writeOutline(this, this.draw, role, tag, attrs);
	}
	text(content) {
		this.compact.appendTextNode(this.current, content);
	}
	label(box, x, y, attrs) {
		writeLabel(this, box, x, y, attrs, this.stack.some((id) => this.compact.tagOf(id) === "a"));
	}
	path() {
		return pathBuilder();
	}
	styleSheet(css) {
		checkSheetParent(this.compact.tagOf(this.current), this.stack.length - 1);
		this.compact.appendStyleSheet(this.current, css);
	}
	embed(svg) {
		if (this.stack.length === 1) throw new TypeError("An embedded <svg> must be inside the root");
		this.compact.appendRaw(this.current, svg);
	}
	finish() {
		if (this.stack.length > 1) throw new Error("SvgWriter.finish() with an element still open");
		const svg = this.compact.serialize();
		const ref = refOf(this.gradient);
		const t = this.compact;
		return withDefs(svg, ref !== void 0 && t.find((n) => t.getAttr(n, "stroke") === ref || t.getAttr(n, "fill") === ref).length > 0 ? this.gradient : void 0, this.user);
	}
};
/** The default backing: writes straight into a string buffer. */
function streamWriter(options) {
	return new Stream(options?.gradient, options?.outline, options?.idPrefix, options?.dataAst !== false);
}
/** The tree backing, for when a `postRender` hook is registered. */
function treeWriter(options) {
	return new Tree(options?.gradient, options?.outline, options?.idPrefix, options?.dataAst !== false);
}
export { treeWriter as n, writeFragment as r, streamWriter as t };
