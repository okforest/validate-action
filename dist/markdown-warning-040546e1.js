import { c as SMALLER, i as glyphEnd, l as Style, n as UNITS, s as unitsWidth, t as SLICE } from "./table-5029bc73.js";
import { D as LINK_TARGETS, a as decodePercent, i as RE_SCHEME, n as RE_MARKUP, o as isImageDataUrl, r as RE_NETWORK_PATH, t as DEFAULT_SCHEMES } from "./url-policy-bb5e2aa0.js";
import { n as decodeXmlEntities, r as entityAt, t as decodeEntities } from "./entities-03bb0fcb.js";
import { n as PLACEHOLDER, t as INLINE_LIMIT } from "./inline-b1f4a62a.js";
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/svg/url.js
/**
* Link URL checks (R-SEC-4, R-SEC-6, D48, D62).
*
* The stripping of control characters, entity codes and escapes that could hide a scheme is a port
* of @braintree/sanitize-url (https://github.com/braintree/sanitize-url, MIT, (c) 2017 Braintree)
* as the reference implementation reimplements it (src/util/url.ts @ 3a2f075). On top of that the
* scheme must be on an allow-list, checked on both the raw and the percent-decoded form, and
* network paths (`//host`, `\\host`) are refused.
*/
const RE_CTRL = /[\u0000-\u001f\u007f-\u009f\u2000-\u200d\ufeff\ud800-\udfff\ufffe\uffff]/gu;
const RE_NUMERIC_ENTITY = /&#(?:[xX]([0-9a-fA-F]{1,8})|(\d{1,10}));?/g;
const RE_NAMED_ENTITY = /&([a-zA-Z]{2,8});/g;
const NAMED = {
	colon: ":",
	Tab: "	",
	NewLine: "\n",
	sol: "/",
	bsol: "\\",
	period: ".",
	num: "#",
	quest: "?",
	percnt: "%",
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	apos: "'",
	nbsp: "\xA0"
};
const RE_MERMAID_ENTITY = /#(?:([a-zA-Z]{2,8})|(\d{1,10}));/g;
const RE_WS_ESCAPE = /(?:\\|%5[cC])(?:%(?:6[eE]|72|74)|[nrt])/g;
function codePoint(n) {
	return n > 0 && n <= 1114111 ? String.fromCodePoint(n) : "";
}
function decodeOnce(text, mermaid) {
	let out = text.replace(RE_NUMERIC_ENTITY, (_m, hex, dec) => codePoint(hex === void 0 ? Number(dec) : parseInt(hex, 16))).replace(RE_NAMED_ENTITY, (m, name) => NAMED[name] ?? m);
	if (mermaid) out = out.replace(RE_MERMAID_ENTITY, (m, name, dec) => name === void 0 ? codePoint(Number(dec)) : NAMED[name] ?? m);
	return out.replace(RE_CTRL, "").replace(RE_WS_ESCAPE, "");
}
function unwrap(url, deep) {
	let out = (deep ? decodePercent(url) : url).replace(RE_CTRL, "").trim();
	for (let round = 0; round < 32; round++) {
		let next = decodeOnce(out, deep).trim();
		if (deep) next = decodePercent(next);
		if (next === out) return out;
		out = next;
	}
}
const RE_FORBIDDEN_SCHEME = /^(?:javascript|vbscript|data|file)$/i;
function allowed(url, schemes) {
	if (RE_NETWORK_PATH.test(url) || RE_MARKUP.test(url)) return false;
	const scheme = RE_SCHEME.exec(url);
	if (scheme === null) return true;
	const s = scheme[1].toLowerCase();
	return !RE_FORBIDDEN_SCHEME.test(s) && schemes.includes(s);
}
/**
* Checks a link URL. Returns the URL to write, with control characters and entity codes
* removed, or undefined (with a warning) when it is refused. Percent escapes are kept.
*/
function checkUrl(url, options) {
	const stricter = options.securityLevel === "stricter";
	const schemes = stricter ? [] : (options.linkSchemes ?? DEFAULT_SCHEMES).filter((s) => !RE_FORBIDDEN_SCHEME.test(s));
	const kept = typeof url === "string" ? unwrap(url, false) : void 0;
	const decoded = typeof url === "string" ? unwrap(url, true) : void 0;
	if (kept && decoded !== void 0 && allowed(kept, schemes) && allowed(decoded, schemes)) return kept;
	options.warn?.({
		code: "URL_REFUSED",
		message: `The link ${JSON.stringify(String(url).slice(0, 200))} was removed: ${stricter || schemes.length === 0 ? "only relative links are allowed" : `only ${schemes.join(", ")} and relative links are allowed`}.`
	});
}
/**
* Checks an image source (`<image href>`): relative, `http`/`https` (not under `stricter`), or a
* raster data URL. Mail and integrator link schemes are for links, not images.
*/
function checkImageUrl(url, options) {
	const stricter = options.securityLevel === "stricter";
	const schemes = stricter ? [] : ["http", "https"];
	const kept = typeof url === "string" ? unwrap(url, false) : void 0;
	const decoded = typeof url === "string" ? unwrap(url, true) : void 0;
	if (kept && decoded !== void 0) {
		if (isImageDataUrl(kept) && isImageDataUrl(decoded)) return kept;
		if (allowed(kept, schemes) && allowed(decoded, schemes)) return kept;
	}
	options.warn?.({
		code: "URL_REFUSED",
		message: `The image ${JSON.stringify(String(url).slice(0, 200))} was removed: ${stricter ? "only relative and data:image sources are allowed" : "only http, https, relative and data:image (png, jpeg, gif, webp) sources are allowed"}.`
	});
}
/** Keeps the v12 link targets; any other value is dropped with a warning. */
function checkLinkTarget(target, warn) {
	if (target === void 0 || target === "") return void 0;
	if (LINK_TARGETS.has(target)) return target;
	warn?.({
		code: "LINK_TARGET_DROPPED",
		message: `Link target ${JSON.stringify(target.slice(0, 100))} was dropped: use _self, _blank, _parent or _top.`
	});
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/formatting-tag.js
const TAG_STYLE = {
	b: 1,
	strong: 1,
	i: 2,
	em: 2,
	sub: 8,
	sup: 16,
	u: 32,
	ins: 32,
	s: 64,
	strike: 64,
	del: 64
};
const RE_TAG = new RegExp(`<(\\/?)(br|${Object.keys(TAG_STYLE).join("|")})(?:\\s[^<>]*)?\\/?>`, "iy");
function formattingTagAt(source, at) {
	RE_TAG.lastIndex = at;
	return RE_TAG.exec(source);
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/link-label.js
/** ASCII punctuation escapable by `\` in Markdown labels (shared with `label.ts` & `image-label.ts`). */
const RE_ESCAPABLE = /[!-/:-@[-`{-~]/;
/** One HTML attribute: its name, and its value double-quoted, single-quoted or bare. */
const RE_ATTR = /([a-zA-Z_:][\w:.-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'<>`]+)))?/g;
const RE_A_OPEN = /<a(?=[\s>])/iy;
const RE_A_CLOSE = /<\/a\s*>/iy;
const RE_HTML_TAG = /<[a-zA-Z][\w:-]*(?=[\s/>])/y;
const MAX_PARENS = 32;
const ASCII_LINK = {
	code: "ASCII_DROPPED",
	feature: "link",
	message: "Text output has no links (<a>): shown as plain text."
};
/** Builds a per-label link context from `LabelOptions.inline`, or `undefined` when disabled. */
function linkContext(inline) {
	return inline?.link ? {
		cfg: inline.link,
		warn: inline.warn,
		open: false,
		used: false
	} : void 0;
}
/** `LabelBox.onNestedLink` callback when a label used inline links or provider boxes. */
function nestedLinkWarn(ctx, hasProviderBoxes = false) {
	const warn = ctx?.used || hasProviderBoxes ? ctx?.warn : void 0;
	return warn && (() => warn({
		code: "NESTED_LINK",
		message: "Inline label link was flattened inside an enclosing node link."
	}));
}
/** Index right after the closing `>` of a tag starting at `at`, or -1 if unclosed. */
function tagEnd(source, at, bodyStart, marks, stopAt) {
	if (at >= (marks.lastGt ??= source.lastIndexOf(">"))) return -1;
	let quote = "";
	for (let i = bodyStart; i < source.length; i++) {
		const ch = source[i];
		if (quote) {
			if (ch === quote) quote = "";
		} else if (ch === "\"" || ch === "'") quote = ch;
		else if (ch === ">") return i + 1;
		else if (ch === "<" || ch === stopAt) return -1;
	}
	return -1;
}
/** Parses HTML tag attributes into a lowercased null-prototype map (first occurrence wins). */
function parseTagAttrs(body) {
	const attrs = Object.create(null);
	for (const m of body.matchAll(RE_ATTR)) {
		const raw = m[2] ?? m[3] ?? m[4];
		if (raw !== void 0) attrs[m[1].toLowerCase()] ??= raw;
	}
	return attrs;
}
function resolveLink(href, target, title, ctx) {
	const raw = href?.trim();
	if (!raw) return void 0;
	if (ctx.cfg.ascii) {
		ctx.warn?.(ASCII_LINK);
		return;
	}
	const safe = checkUrl(raw, {
		...ctx.cfg,
		warn: ctx.warn
	});
	if (!safe) return void 0;
	const t = checkLinkTarget(target?.trim(), ctx.warn) ?? "_blank";
	ctx.used = true;
	return title ? {
		href: safe,
		target: t,
		title
	} : {
		href: safe,
		target: t
	};
}
function htmlTagEnd(source, i, marks) {
	RE_HTML_TAG.lastIndex = i;
	if (!RE_HTML_TAG.test(source)) return i;
	const end = tagEnd(source, i, RE_HTML_TAG.lastIndex, marks, "]");
	return end > 0 ? end - 1 : i;
}
function skipInBracket(source, i, ch, marks) {
	if (ch === "\\") return i + 1;
	if (ch === "`") {
		const end = source.indexOf("`", i + 1);
		return end > i + 1 ? end : i;
	}
	return ch === "<" ? htmlTagEnd(source, i, marks) : i;
}
function bracketMap(source, marks) {
	const stack = [];
	const links = /* @__PURE__ */ new Map();
	const lastParen = marks.lastParen ??= source.lastIndexOf(")");
	for (let i = 0; i < source.length; i++) {
		const ch = source[i];
		if (ch === "[") stack.push(i);
		else if (ch === "]" && stack.length > 0) {
			const open = stack.pop();
			const tail = i < lastParen && source[i + 1] === "(" ? mdLinkTail(source, i + 2) : void 0;
			if (tail) {
				links.set(open, [
					source.slice(open + 1, i),
					tail[0],
					tail[1],
					tail[2]
				]);
				i = tail[2] - 1;
			}
		} else i = skipInBracket(source, i, ch, marks);
	}
	return links;
}
function skipSpaces(source, from) {
	let i = from;
	while (source[i] === " " || source[i] === "	") i++;
	return i;
}
const escapedAt = (source, i) => source[i] === "\\" && RE_ESCAPABLE.test(source[i + 1] ?? "") ? source[i + 1] : void 0;
function scanDelimited(source, from, end, forbid) {
	let out = "";
	for (let i = from + 1; i < source.length; i++) {
		const ch = source[i];
		if (ch === end) return [out, i + 1];
		if (ch === forbid || ch === "\n" || ch === "\r") return void 0;
		const esc = escapedAt(source, i);
		out += esc ?? ch;
		if (esc !== void 0) i++;
	}
}
function scanBareDest(source, from) {
	let dest = "";
	let depth = 0;
	let i = from;
	for (; i < source.length; i++) {
		const ch = source[i];
		if (/\s/.test(ch) || ch === ")" && depth === 0) break;
		const esc = escapedAt(source, i);
		if (esc !== void 0) {
			dest += esc;
			i++;
			continue;
		}
		depth += +(ch === "(") - +(ch === ")");
		if (depth > MAX_PARENS) return void 0;
		dest += ch;
	}
	return depth === 0 ? [dest, i] : void 0;
}
function mdLinkTail(source, from) {
	const s = skipSpaces(source, from);
	const dest = source[s] === "<" ? scanDelimited(source, s, ">", "<") : scanBareDest(source, s);
	if (!dest || dest[0].trim() === "") return void 0;
	const p = skipSpaces(source, dest[1]);
	const q = source[p];
	let title;
	let end = p;
	if (p > dest[1] && (q === "\"" || q === "'")) {
		const t = scanDelimited(source, p, q);
		if (!t) return void 0;
		title = decodeEntities(t[0]);
		end = skipSpaces(source, t[1]);
	}
	return source[end] === ")" ? [
		decodeXmlEntities(dest[0]),
		title,
		end + 1
	] : void 0;
}
/** Parses Markdown `[label](dest "title")` starting at `[` (`at`), or `undefined`. */
const mdLinkAt = (source, at, marks) => at < (marks.lastParen ??= source.lastIndexOf(")")) ? (marks.links ??= bracketMap(source, marks)).get(at) : void 0;
/** Handles Markdown `[label](dest "title")` at `[` (`i`), resolving its link if allowed. */
function readMdLink(source, i, marks, ctx) {
	if (!ctx || ctx.open) return void 0;
	const found = mdLinkAt(source, i, marks);
	if (!found || found[0] === "") return void 0;
	return [
		found[0],
		resolveLink(found[1], void 0, found[2], ctx),
		found[3]
	];
}
/** Handles `<a …>` and `</a>` at `i`, updating `ctx` and flushing before transitions. */
function scanAnchorAt(source, i, marks, ctx, flush) {
	if (!ctx) return 0;
	if (ctx.open) {
		RE_A_CLOSE.lastIndex = i;
		if (!RE_A_CLOSE.test(source)) return 0;
		flush();
		ctx.open = false;
		ctx.link = void 0;
		return RE_A_CLOSE.lastIndex;
	}
	RE_A_OPEN.lastIndex = i;
	const next = RE_A_OPEN.test(source) ? tagEnd(source, i, i + 2, marks) : -1;
	if (next < 0) return 0;
	const a = parseTagAttrs(source.slice(i + 2, next - 1));
	flush();
	ctx.open = true;
	ctx.link = resolveLink(a.href && decodeXmlEntities(a.href), a.target, a.title && decodeEntities(a.title), ctx);
	return next;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/image-label.js
const MAX_DIM = 4e3;
const RE_IMG_START = /<img(?=[\s/>])/iy;
const RE_DIM = /^\s*(\d+(?:\.\d+)?)(?:px)?\s*$/i;
const RE_DATA_HEAD = /^\s*data:(?:[^,]{0,64},)?/i;
const ASCII_IMAGE = {
	code: "ASCII_DROPPED",
	feature: "image",
	message: "Text output has no images (<img>): shown as alt text or as written."
};
/** Builds a per-label image context when `inline.image` is enabled. */
function imageContext(inline, font, metrics, boxes) {
	return inline?.image ? {
		font,
		metrics,
		cfg: inline.image,
		warn: inline.warn,
		boxes
	} : void 0;
}
function parseDim(raw = "") {
	const n = Number(RE_DIM.exec(raw)?.[1]);
	return n > 0 && n <= MAX_DIM ? n : void 0;
}
function makeImageBox(raw, href, attrs, ctx) {
	const w = parseDim(attrs.width);
	const h = parseDim(attrs.height);
	const side = w ?? h ?? ctx.font.size * 5;
	const width = w ?? side;
	const height = h ?? side;
	return {
		kind: "box",
		text: raw,
		width,
		height,
		baseline: ctx.metrics.ascent + (height - ctx.metrics.lineHeight) / 2,
		node: {
			tag: "image",
			attrs: {
				href,
				width,
				height,
				preserveAspectRatio: "xMidYMid meet",
				"aria-label": attrs.alt || void 0
			},
			children: attrs.title ? [{
				tag: "title",
				children: [attrs.title]
			}] : void 0
		}
	};
}
/** The index in `source` past the first `n` characters drawn from `from`, references decoded. */
function pastDrawn(source, from, n) {
	let at = from;
	for (let drawn = 0; drawn < n && at < source.length;) {
		const entity = source[at] === "&" ? entityAt(source, at) : void 0;
		drawn += entity ? entity[0].length : 1;
		at += entity ? entity[1] : 1;
	}
	return at;
}
/**
* The span of `raw`, an `<img>` tag, that holds the payload of a `data:` URI in its `src` (the
* first one with a value, as `parseTagAttrs` reads it), read with its character references
* decoded. The payload has no break opportunity, so a label that drew it was as wide as the URI
* (#9282, D934).
*/
function payloadOf(raw) {
	for (const m of raw.slice(0, raw.endsWith("/>") ? -2 : -1).matchAll(RE_ATTR)) {
		const value = m[2] ?? m[3] ?? m[4];
		if (value === void 0 || m[1].toLowerCase() !== "src") continue;
		const head = RE_DATA_HEAD.exec(decodeEntities(value))?.[0].length;
		if (head === void 0) return void 0;
		const at = m.index + m[0].lastIndexOf(value);
		const from = pastDrawn(raw, at, head);
		return from < at + value.length ? [from, at + value.length] : void 0;
	}
}
/** `raw` with the payload of its `data:` URI drawn as `…`; a Markdown image is kept as written. */
function shortened(raw) {
	const cut = raw.startsWith("<") ? payloadOf(raw) : void 0;
	return cut ? `${raw.slice(0, cut[0])}…${raw.slice(cut[1])}` : raw;
}
function imgFromAttrs(raw, attrs, next, ctx) {
	if (ctx.cfg.ascii) {
		ctx.warn(ASCII_IMAGE);
		return {
			next,
			text: attrs.alt || shortened(raw)
		};
	}
	if (ctx.boxes >= 32) {
		ctx.warn(INLINE_LIMIT);
		return {
			next,
			text: shortened(raw)
		};
	}
	const src = attrs.src?.trim();
	const href = src ? checkImageUrl(src, {
		...ctx.cfg,
		warn: ctx.warn
	}) : void 0;
	if (!href) return {
		next,
		text: attrs.alt
	};
	ctx.boxes++;
	return {
		next,
		box: makeImageBox(raw, href, attrs, ctx)
	};
}
/**
* Parses an HTML `<img …>` tag starting at `at`, or returns `undefined` if none starts there.
* Without `ctx` (`imageLabels` off), only an `<img>` with a `data:` URI is read, to shorten the
* URI in the text drawn (#9282). In ASCII mode, emits `ASCII_DROPPED` and falls back to `alt`
* (or the raw tag). In SVG mode, validates `src` via `checkImageUrl` and produces an inline
* `<image>` box or `alt` fallback.
*/
function imgTagAt(source, at, marks, ctx) {
	RE_IMG_START.lastIndex = at;
	const next = RE_IMG_START.test(source) ? tagEnd(source, at, at + 4, marks) : -1;
	if (next < 0) return void 0;
	const raw = source.slice(at, next);
	if (!ctx) {
		const cut = payloadOf(raw);
		return cut && {
			next: 0,
			cut: [
				at + cut[0],
				at + cut[1],
				next
			]
		};
	}
	const a = parseTagAttrs(raw.slice(4, raw.endsWith("/>") ? -2 : -1));
	const dec = (v) => v && decodeXmlEntities(v);
	return imgFromAttrs(raw, {
		src: dec(a.src),
		width: a.width,
		height: a.height,
		alt: dec(a.alt),
		title: dec(a.title)
	}, next, ctx);
}
/** Handles Markdown `![alt](url "title")` at `!` (`i`), returning `undefined` when `img` is off. */
function mdImageAt(source, i, marks, img) {
	const found = img && mdLinkAt(source, i + 1, marks);
	if (!found) return void 0;
	const [label, dest, title, next] = found;
	const alt = decodeEntities(label.replace(/\\(.)/g, (m, c) => RE_ESCAPABLE.test(c) ? c : m)) || void 0;
	return imgFromAttrs(source.slice(i, next), {
		src: dest,
		alt,
		title
	}, next, img);
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/label.js
const RE_SLOW = /[<&*_`\\\n\r\t\u00ad\u200b]| {2}/;
const RE_OTHER_SPACE = /[^\S ]/;
const RE_SPACES = /[ \t]+/g;
const SHY = "­";
const ZWJ = "‍";
const RE_SHY = /\u00ad/g;
const CJK = "\\u2e80-\\u9fff\\uf900-\\ufaff\\uff00-\\uff60";
const CLOSE = "、。，．：；！？）］｝」』】〕〉》〙〗ー…‥・ゝゞぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ,.:;!?)\\]}";
const OPEN = "（［｛「『【〔〈《〘〖([{";
const HINT = "\\u200b\\u00ad";
const MARKS = "\\ufe00-\\ufe0f\\u0300-\\u036f";
const RE_PIECE = new RegExp(`\\s*(?:[${OPEN}]*[${CJK}][${MARKS}]*(?:[${CLOSE}][${MARKS}]*)*|[^\\s${CJK}${HINT}]+[${HINT}]*[${CLOSE}]*|[${HINT}]+)\\s*|\\s+`, "g");
/**
* The label's boxes: a whole-label provider's (D695), which is asked first, with the label's role
* (D699), and whose box is then the label's only span, or else those of its inline spans (D177).
*/
const boxesOf = (raw, font, maxWidth, measurer, markup, { inline: spans, role, minWidth, style }) => spans?.label?.(raw, font, measurer, {
	maxWidth,
	markup,
	role,
	minWidth,
	style
}) ?? spans?.extract(raw, font, measurer);
const { Bold, Italic, Mono, Sub, Sup, Underline, Strike } = Style;
/**
* Builds the `MeasuredLabel` box from laid-out lines, indents and widths; a label with inline
* `boxes` may have lines grown around them.
*/
function measuredBox([lines, indents, widths], { ascent, lineHeight }, hasBoxes, left, onNestedLink) {
	let width = 0;
	for (const w of widths) if (w > width) width = w;
	const baselines = hasBoxes ? grownBaselines(lines, ascent, lineHeight) : void 0;
	const res = {
		lines,
		indents,
		widths,
		width,
		height: baselines ? baselines.height : lines.length * lineHeight,
		lineHeight,
		baseline: ascent
	};
	if (left) res.left = true;
	if (baselines) res.baselines = baselines.at;
	if (onNestedLink) res.onNestedLink = onNestedLink;
	return res;
}
/** Wrap one preformatted line without reading markup or collapsing interior spaces. */
function layoutLiteralLine(text, font, maxWidth, measurer, style) {
	const wrapped = wrap([mkPiece(text, style)], font, measurer, maxWidth);
	const runs = wrapped.map((line, i) => finish(line, i < wrapped.length - 1, font, measurer));
	return measuredBox([
		runs,
		runs.map(() => 0),
		runs.map(lineWidth)
	], measurer.metrics(font));
}
/**
* Lays out a label: splits it into lines, applies the markdown and HTML subsets, and wraps
* greedily at `maxWidth` (pass `Infinity` to wrap only at explicit breaks).
*/
function layoutLabel(raw, font, maxWidth, measurer, options = {}) {
	const metrics = measurer.metrics(font);
	const markup = options.markup ?? "plain";
	const spans = boxesOf(raw, font, maxWidth, measurer, markup, options);
	const src = spans?.source ?? raw;
	const text = src.trim();
	if (text === "") return measuredBox([
		[],
		[],
		[]
	], metrics, Boolean(spans));
	const plain = spans ? void 0 : plainLabel(src, text, font, maxWidth, measurer, options);
	if (plain) return measuredBox(plain, metrics);
	const base = options.style ?? 0;
	const lines = [];
	const indents = [];
	const widths = [];
	const tags = {};
	let left = false;
	const img = imageContext(options.inline, font, metrics, spans?.boxes.length ?? 0);
	const link = linkContext(options.inline);
	const env = {
		markup,
		boxes: spans?.boxes,
		img,
		link
	};
	const addLine = ({ source, bullet }) => {
		const pieces = tidy(inline(source, base, tags, env));
		const indent = bullet ? measurer.width(BULLETS[0], font, base) : 0;
		const hang = bullet === void 0 ? 0 : (left = true, measurer.width(BULLETS[bullet], font, base));
		const wrapped = wrap(pieces, font, measurer, maxWidth - indent - hang, options.keepWords);
		if (bullet !== void 0) wrapped[0].unshift({
			text: BULLETS[bullet],
			style: base
		});
		for (let i = 0; i < wrapped.length; i++) {
			const runs = finish(wrapped[i], i < wrapped.length - 1, font, measurer);
			const x = i ? indent + hang : indent;
			lines.push(runs);
			indents.push(x);
			widths.push(x + lineWidth(runs));
		}
	};
	for (const l of markup === "markdown" ? markdownLines(src) : plainLines(text)) addLine(l);
	const hasBoxes = Boolean(spans ?? img?.boxes);
	const warn = nestedLinkWarn(link, Boolean(spans));
	return measuredBox([
		lines,
		indents,
		widths
	], metrics, hasBoxes, left, warn);
}
const RE_MARKED_EMPHASIS = /[<&*_\u00ad\u200b]/;
const RE_MARKED_PLAIN = /[<&\u00ad\u200b]/;
/** Cleans a non-markdown label's source lines for `wrapPlain`, or returns undefined if marked. */
function cleanPlain(text, markup) {
	if (markup === "markdown") return void 0;
	const marked = markup === "emphasis" ? RE_MARKED_EMPHASIS : RE_MARKED_PLAIN;
	const out = [];
	for (const raw of sourceLines(text)) {
		let line = collapsed(raw);
		if (RE_OTHER_SPACE.test(line) || marked.test(line = line.trim())) return void 0;
		out.push(line);
	}
	return out;
}
/** Wraps already-cleaned plain lines through `wrapPlain`. */
function wrapPlainLines(lines, font, maxWidth, measurer, options) {
	if (!lines) return void 0;
	const base = options.style ?? 0;
	const out = [
		[],
		[],
		[]
	];
	const emit = (t, w) => {
		out[0].push(t === "" ? [] : [run(t, base, w, font.size)]);
		out[1].push(0);
		out[2].push(w);
	};
	for (const line of lines) if (line === "") emit("", 0);
	else if (!wrapPlain(line, font, maxWidth, measurer, options, emit)) return void 0;
	return out;
}
/**
* Lays out a label without inline boxes as the general path does, or returns undefined for it:
* a plain label, or a label not markdown whose source lines (`sourceLines`) are plain once `tidy`
* has collapsed and trimmed their spaces. In such a line a backtick and a backslash are text, and
* so are `*` and `_` in the `plain` mode. Each line is laid out by `wrapPlain`. A plain label that
* fits is measured once instead; a line between breaks is not, as `wrap` adds up the widths of
* its words and a measurer need not be additive.
*/
const hasMdSyntax = (text) => RE_BULLET.test(text) || text.includes("](");
function plainLabel(src, text, font, maxWidth, measurer, options) {
	if (RE_SLOW.test(text)) return wrapPlainLines(cleanPlain(text, options.markup), font, maxWidth, measurer, options);
	const md = options.markup === "markdown";
	if (md && hasMdSyntax(text)) return void 0;
	const base = options.style ?? 0;
	const width = measurer.width(text, font, base);
	if (width <= maxWidth) return [
		[[run(text, base, width, font.size)]],
		[0],
		[width]
	];
	if (md && src !== text || RE_OTHER_SPACE.test(text)) return void 0;
	return wrapPlainLines([text], font, maxWidth, measurer, options);
}
/** `line` with its runs of spaces and tabs collapsed: only a tab or two spaces in a row change. */
function collapsed(line) {
	return line.includes("	") || line.includes("  ") ? line.replace(RE_SPACES, " ") : line;
}
/**
* Baselines of lines grown around boxes taller than the font, with the label's height, or
* undefined when every line keeps the font's height.
*/
function grownBaselines(lines, ascent, lineHeight) {
	const descent = lineHeight - ascent;
	const at = [];
	let y = 0;
	let grown = false;
	for (const line of lines) {
		let above = ascent;
		let below = descent;
		for (const r of line) {
			if (r.kind !== "box") continue;
			const box = r;
			above = Math.max(above, box.baseline);
			below = Math.max(below, box.height - box.baseline);
		}
		if (above > ascent || below > descent) grown = true;
		at.push(y + above);
		y += above + below;
	}
	return grown ? {
		at,
		height: y
	} : void 0;
}
const BULLETS = ["• ", "◦ "];
const RE_BULLET = /^([ \t]*)[-*] +(?=\S)/;
const RE_MD_BREAK = /<br\s*\/?>|\r\n?/gi;
/**
* Source lines of a plain or emphasis label: `<br>` and line ends break. A written `\n` is text
* here: the label handler (`labelSource`, D797) has already made it a break where it is one.
*/
function sourceLines(text) {
	return text.replace(RE_MD_BREAK, "\n").split("\n");
}
/** Lines of a plain or emphasis label, as `sourceLines`. */
function plainLines(text) {
	return sourceLines(text).map((source) => ({ source }));
}
/**
* Markdown lines: `<br>` and newlines break, blank lines are dropped, and a line starting with
* `- ` or `* ` is a bullet item, nested one level when indented more than the item before.
*/
function markdownLines(text) {
	const out = [];
	let top;
	const source = text.replace(RE_MD_BREAK, "\n").split("\n");
	let common = 1e400;
	for (const line of source) if (line.trim() !== "") common = Math.min(common, line.length - line.trimStart().length);
	for (const raw of source) {
		if (raw.trim() === "") continue;
		const line = raw.slice(common);
		const m = RE_BULLET.exec(line);
		if (!m) {
			out.push({ source: line });
			continue;
		}
		const indent = m[1].length;
		const nested = top !== void 0 && indent > top;
		if (!nested) top = indent;
		out.push({
			source: line.slice(m[0].length),
			bullet: nested ? 1 : 0
		});
	}
	return out;
}
const RE_WORD$1 = /\w/;
/**
* The length (1, or 2 for bold) of the emphasis mark `ch` at `i` when it opens or closes
* emphasis, given the bits `marked` already open; 0 when it is plain text.
*/
function emphasisAt(source, i, ch, marked) {
	const double = source[i + 1] === ch;
	const len = double ? 2 : 1;
	const prev = source[i - 1] ?? " ";
	const next = source[i + len] ?? " ";
	const can = (marked & (double ? Bold : Italic)) === 0 ? next.trim() !== "" && source.includes(double ? ch + ch : ch, i + len + 1) : prev.trim() !== "";
	const intraWord = ch === "_" && RE_WORD$1.test(prev) && RE_WORD$1.test(next);
	return can && !intraWord ? len : 0;
}
const mkPiece = (text, style, link, box) => {
	const p = {
		text,
		style
	};
	if (box) p.box = box;
	if (link) p.link = link;
	return p;
};
/**
* Splits one line of source into styled pieces: HTML subset tags, inline links, images and
* character references, in the `emphasis` and `markdown` modes emphasis, and in `markdown`
* inline code, Markdown links/images and backslash escapes. Emphasis stays in its line.
*/
function inline(source, base, tags, env, mdLink) {
	const { markup, boxes, img, link } = env;
	const markdown = markup === "markdown";
	const emphasis = markdown || markup === "emphasis";
	const out = [];
	const marks = {};
	let text = "";
	let style = base;
	let marked = 0;
	let cut = [
		0,
		0,
		0
	];
	const curLink = () => mdLink ?? link?.link;
	const boxAt = (ch) => boxes?.[ch.charCodeAt(0) - PLACEHOLDER];
	const flush = () => {
		if (text === "") return;
		out.push(mkPiece(text, style, curLink()));
		text = "";
	};
	const restyle = () => {
		let next = base | marked;
		for (const bit in tags) if (tags[bit] > 0) next |= +bit;
		if (next === style) return;
		flush();
		style = next;
	};
	const pushSource = (src, s) => {
		const active = curLink();
		let chunk = "";
		for (const ch of src) {
			const box = boxAt(ch);
			if (!box) {
				chunk += ch;
				continue;
			}
			if (chunk !== "") out.push(mkPiece(chunk, s, active));
			out.push(mkPiece(ch, s, active, box));
			chunk = "";
		}
		if (chunk !== "") out.push(mkPiece(chunk, s, active));
	};
	const emitImg = (found) => {
		if (!found) return 0;
		if (found.cut && found.cut[0] >= cut[2]) cut = found.cut;
		if (found.box) {
			flush();
			out.push(mkPiece(found.box.text, style, curLink(), found.box));
		} else if (found.text) text += found.text;
		return found.next;
	};
	const scanTag = (i) => {
		const m = formattingTagAt(source, i);
		if (!m) return 0;
		const bit = TAG_STYLE[m[2].toLowerCase()];
		if (bit !== void 0) tags[bit] = Math.max(0, (tags[bit] ?? 0) + (m[1] === "/" ? -1 : 1));
		restyle();
		return i + m[0].length;
	};
	const scanMdLink = (i) => {
		const found = readMdLink(source, i, marks, link);
		if (!found || i < cut[0] && found[2] > cut[0]) return 0;
		flush();
		out.push(...inline(found[0], base | marked, { ...tags }, {
			markup,
			boxes,
			img
		}, found[1]));
		return found[2];
	};
	const scanPlain = (i, ch) => {
		if (ch === "&") {
			const entity = entityAt(source, i);
			if (!entity) return 0;
			text += entity[0];
			return i + entity[1];
		}
		if (ch === "\\" && markdown && RE_ESCAPABLE.test(source[i + 1] ?? "")) {
			text += source[i + 1];
			return i + 2;
		}
		return 0;
	};
	const scanMd = (i, ch) => {
		if (ch === "`") {
			const end = markdown ? source.indexOf("`", i + 1) : -1;
			if (end <= i + 1 || i < cut[0] && end > cut[0]) return 0;
			flush();
			pushSource(source.slice(i + 1, end), style | Mono);
			return end + 1;
		}
		const len = emphasis && (ch === "*" || ch === "_") ? emphasisAt(source, i, ch, marked) : 0;
		if (len === 0) return 0;
		marked ^= len === 2 ? Bold : Italic;
		restyle();
		return i + len;
	};
	const scanBracket = (i, ch) => {
		if (!markdown) return 0;
		if (ch === "!" && source[i + 1] === "[") {
			const next = emitImg(mdImageAt(source, i, marks, img));
			if (next > 0) return next;
			text += "![";
			return i + 2;
		}
		return ch === "[" ? scanMdLink(i) : 0;
	};
	const scanSpecial = (i, ch) => ch === "<" ? scanTag(i) || scanAnchorAt(source, i, marks, link, flush) || emitImg(imgTagAt(source, i, marks, img)) : scanBracket(i, ch) || scanPlain(i, ch) || scanMd(i, ch);
	restyle();
	for (let i = 0; i < source.length;) {
		if (i >= cut[0] && i < cut[1]) {
			[text, i] = [`${text}…`, cut[1]];
			continue;
		}
		const ch = source[i];
		const box = boxAt(ch);
		if (box) {
			flush();
			out.push(mkPiece(ch, style, curLink(), box));
			i++;
			continue;
		}
		const next = scanSpecial(i, ch);
		if (next > 0) i = next;
		else {
			text += ch;
			i++;
		}
	}
	flush();
	return out;
}
/** Collapses white space within and across pieces and trims the line. */
function tidy(pieces) {
	const out = [];
	let space = true;
	for (const piece of pieces) {
		if (piece.box) {
			out.push(piece);
			space = false;
			continue;
		}
		let text = piece.text.replace(RE_SPACES, " ");
		if (space) text = text.replace(/^ /, "");
		if (text === "") continue;
		space = text.endsWith(" ");
		out.push(mkPiece(text, piece.style, piece.link));
	}
	const last = out[out.length - 1];
	if (last && !last.box) last.text = last.text.replace(/ $/, "");
	return out.filter((p) => p.text !== "");
}
function lineWidth(runs) {
	let w = 0;
	for (const run of runs) w += run.width;
	return w;
}
const DASH_AFTER = "‐‒–";
const NO_START = `\\s${HINT}"'/\\u2010-\\u2013${CLOSE}`;
const OPEN_BEFORE = `\\s<${OPEN}`;
const CURRENCY = "€£¥¢°±‰";
const RE_BREAK = new RegExp(`(?<=[^${OPEN_BEFORE}-])-(?=[^\\d$${NO_START}-])|(?:(?<=[^${OPEN_BEFORE}])[${DASH_AFTER}]|…)(?=[^-${NO_START}])|(?=[^${OPEN_BEFORE}—]—).|—(?=[^-—${NO_START}])|\\?(?=[^${NO_START}])|[!"#%&)-,.:;=>\\\\\\]|}~](?=[([{<])|\\$(?=[%${CURRENCY}])|[%${CURRENCY}](?=[$%${CURRENCY}])|[!.,:;)\\]}/](?=[${CURRENCY}¡¿])`, "g");
/**
* Advances a monotonic UAX #14 break cursor `brk` (start at 0) to the next break position in `s`
* strictly after `from`, or `Infinity` when none remain. Scanning once per match keeps wrapping
* linear even on labels with thousands of words or breaks (#1452).
*/
function breakAt(s, from, brk) {
	let at = brk;
	while (at <= from || at === from + 1 && `-${DASH_AFTER}`.includes(s[from])) {
		RE_BREAK.lastIndex = at;
		at = (RE_BREAK.exec(s)?.index ?? 1e400) + 1;
	}
	return at;
}
/** Splits `RE_PIECE` parts at each UAX #14 break opportunity, in one scan of the text. */
function lineBreaks(parts) {
	const out = [];
	for (const part of parts) {
		let brk = 0;
		for (let from = 0, to = 0; from < part.length; from = to) {
			brk = breakAt(part, from, brk);
			out.push(part.slice(from, to = brk < part.length ? brk : part.length));
		}
	}
	return out;
}
/**
* Greedy word wrap. Returns lines of pieces whose trimmed width fits `max` where possible. A word
* breaks at white space, CJK characters, break hints and UAX #14 punctuation opportunities. Each
* piece is measured once; the white space around it and single characters come from `small`. A
* piece wider than `max` is split between characters, or with `keep` left whole on its line.
*/
function wrap(pieces, font, measurer, max, keep = false) {
	const out = [];
	let current = [];
	let width = 0;
	const measure = (text, style) => measurer.width(text, font, style);
	const small = smallWidths(measure);
	const commit = () => {
		out.push(current);
		current = [];
		width = 0;
	};
	const shyFits = (parts, p, style) => {
		let k = p;
		while (k + 1 < parts.length && parts[k].endsWith(SHY)) k++;
		const rest = parts.slice(p, k + 1).join("").trimEnd().replace(RE_SHY, "");
		const part = parts[p];
		return width + measure(part.slice(0, -1) + "-", style) <= max || width + measure(rest, style) <= max;
	};
	const addPart = (parts, p, style, link) => {
		let part = parts[p];
		const core = part.trim();
		let leadLength = part.length;
		let coreWidth = 0;
		let trail = 0;
		if (core !== "") {
			leadLength -= part.trimStart().length;
			coreWidth = measure(core, style);
			trail = small(part.slice(leadLength + core.length), style);
		}
		let lead = small(part.slice(0, leadLength), style);
		if (!(part.endsWith(SHY) ? shyFits(parts, p, style) : width + lead + coreWidth <= max) && width > 0) {
			commit();
			part = part.slice(leadLength);
			lead = 0;
		}
		if (!keep && width === 0 && lead + coreWidth > max) {
			part = split(part, style, small, max, out, link);
			width += measure(part, style);
		} else width += lead + coreWidth + trail;
		current.push(mkPiece(part, style, link));
	};
	for (const piece of pieces) {
		if (piece.box) {
			if (width > 0 && width + piece.box.width > max) commit();
			current.push(piece);
			width += piece.box.width;
			continue;
		}
		const parts = lineBreaks(piece.text.match(RE_PIECE) ?? []);
		for (let p = 0; p < parts.length; p++) addPart(parts, p, piece.style, piece.link);
	}
	if (current.length > 0 || out.length === 0) commit();
	return out;
}
/** Widths of short strings that repeat within a label (spaces, single characters), per style. */
function smallWidths(measure) {
	const byStyle = /* @__PURE__ */ new Map();
	return (text, style) => {
		if (text === "") return 0;
		let widths = byStyle.get(style);
		if (!widths) byStyle.set(style, widths = /* @__PURE__ */ new Map());
		let w = widths.get(text);
		if (w === void 0) widths.set(text, w = measure(text, style));
		return w;
	};
}
/**
* Splits a piece wider than the whole line between glyphs (`glyphEnd`: an emoji sequence, a
* flag or a character with its marks is one), pushing every full line to `out` and returning the
* rest. Zero-width glyphs and the glyph after a ZWJ stay attached. A chunk is as wide as its
* glyphs, so each glyph is measured once.
*/
function split(part, style, charWidth, max, out, link) {
	let chunk = "";
	let chunkWidth = 0;
	let prev = "";
	for (let i = 0, end = 0; i < part.length; i = end) {
		const ch = part.slice(i, end = glyphEnd(part, i));
		const w = charWidth(ch, style);
		if (!(chunk === "" || prev.endsWith(ZWJ) || w === 0 || ch.trim() === "") && chunkWidth + w > max) {
			out.push([mkPiece(chunk, style, link)]);
			chunk = "";
			chunkWidth = 0;
		}
		chunk += ch;
		chunkWidth += w;
		prev = ch;
	}
	return chunk;
}
const spanWidth = (u, size, from, to, width) => unitsWidth(u, size) || width(from, to);
const mustSplit = (keep, line, coreWidth, max) => !keep && line === 0 && coreWidth > max;
const trailWidth = (has, space, style, small) => has === 0 ? 0 : space || small(" ", style);
/**
* `wrap` and `finish` for a plain label: trimmed, one source line, words separated by single
* spaces, no markup, break hints or other white space (`RE_SLOW`, `RE_OTHER_SPACE`). It makes the
* same decisions with the same arithmetic in one scan by index, and slices lines from `text`.
*
* With a table measurer, a slice's width is its {@link SLICE} width, bit for bit what
* `measurer.width` returns for the slice, without slicing the text. Each word's advance
* {@link UNITS} are summed once: a line's units are its words' and the spaces' between them,
* which add up exactly, scaled once by `unitsWidth` as the slice width scales the line's slice.
* Any other measurer measures the same strings `wrap` and `finish` do.
*
* Passes each line and its width to `out`. Returns false where `wrap` would split a word after a
* line it has started (only when the words before it measure 0), which the general path then
* lays out.
*/
function wrapPlain(text, font, max, measurer, options, out) {
	const style = options.style ?? 0;
	const [small, width, table] = plainWidths(text, font, style, measurer);
	const size = table.size(font, style);
	const spaceUnits = table.units(" ", 0, 1, font, style);
	const space = unitsWidth(spaceUnits, size);
	const emit = (from, to) => out(text.slice(from, to), width(from, to));
	let line = 0;
	let start = 0;
	let end = 0;
	let units = 0;
	let gap = 0;
	let part = 0;
	let brk = 0;
	let i = 0;
	while (i < text.length) {
		if (i >= part) part = pieceEnd(text, i);
		brk = breakAt(text, i, brk);
		const next = brk < part ? brk : part;
		const core = next - Number(text.charCodeAt(next - 1) === 32);
		const coreUnits = table.units(text, i, core, font, style);
		const coreWidth = spanWidth(coreUnits, size, i, core, width);
		if (!(line + coreWidth <= max) && line > 0) {
			out(text.slice(start, end), spanWidth(units, size, start, end, width));
			start = i;
			line = 0;
			units = 0;
			gap = 0;
		}
		if (mustSplit(options.keepWords, line, coreWidth, max)) {
			if (end > start) return false;
			start = splitWord(text.slice(i, next), i, style, small, max, emit);
			line = width(start, next);
			units = table.units(text, start, core, font, style);
		} else {
			units += gap + coreUnits;
			line += coreWidth + trailWidth(next - core, space, style, small);
		}
		gap = (next - core) * spaceUnits;
		end = core;
		i = next;
	}
	out(text.slice(start, end), spanWidth(units, size, start, end, width));
	return true;
}
/** The {@link UNITS} `wrapPlain` takes for a measurer without them: none, at size 0. */
const NO_UNITS = {
	units: () => 0,
	size: () => 0
};
/**
* The widths `wrapPlain` takes of `text`: of spaces and characters (`small` in `wrap`), and of
* text[from, to). With a table measurer they are its slice widths, without slicing the text;
* otherwise as in `wrap` and `finish`.
*/
function plainWidths(text, font, style, measurer) {
	const m = measurer;
	const slice = m[SLICE];
	const units = m[UNITS] ?? NO_UNITS;
	if (slice) return [
		(t, s) => slice(t, 0, t.length, font, s),
		(from, to) => slice(text, from, to, font, style),
		units
	];
	return [
		smallWidths((t, s) => measurer.width(t, font, s)),
		(from, to) => measurer.width(text.slice(from, to), font, style),
		units
	];
}
/** Where the `RE_PIECE` match at `at` ends. */
function pieceEnd(text, at) {
	RE_PIECE.lastIndex = at;
	RE_PIECE.test(text);
	return RE_PIECE.lastIndex;
}
/**
* `split`s `word`, wider than the line, and emits its full lines from `from` on. Returns where
* the rest, which starts the next line, begins.
*/
function splitWord(word, from, style, small, max, emit) {
	const full = [];
	const rest = from + word.length - split(word, style, small, max, full).length;
	let at = from;
	for (const [chunk] of full) emit(at, at += chunk.text.length);
	return rest;
}
/** Copies of `line`'s pieces, with neighbours of one style merged; a box stays a piece. */
function mergePieces(line) {
	const merged = [];
	for (const piece of line) {
		const last = merged[merged.length - 1];
		if (last && !last.box && !piece.box && last.style === piece.style && last.link === piece.link) last.text += piece.text;
		else merged.push({ ...piece });
	}
	return merged;
}
/** Trims the white space at both ends of a line's `pieces`, in place; `broken` is a wrapped line. */
function trimEnds(pieces, broken) {
	const first = pieces[0];
	if (first && !first.box) first.text = first.text.trimStart();
	const last = pieces[pieces.length - 1];
	if (last && !last.box) {
		last.text = last.text.trimEnd();
		if (broken && last.text.endsWith(SHY)) last.text = last.text.slice(0, -1) + "-";
	}
}
/**
* Merges same-style pieces, trims the line ends, resolves soft hyphens and measures the runs. A
* zero-width space is kept (D646).
*/
function finish(line, broken, font, measurer) {
	const merged = mergePieces(line);
	trimEnds(merged, broken);
	const runs = [];
	let shift = 0;
	for (const piece of merged) {
		if (piece.box) {
			runs.push({
				...piece.box,
				style: piece.style,
				...piece.link && { link: piece.link }
			});
			shift = 0;
			continue;
		}
		const text = piece.text.replace(RE_SHY, "");
		if (text === "") continue;
		runs.push(run(text, piece.style, measurer.width(text, font, piece.style), font.size, shift, piece.link));
		shift = shiftOf(piece.style);
	}
	return runs;
}
const MONO = "monospace";
/** How far a run in `style` is shifted down from the baseline, in em (D710). */
function shiftOf(style) {
	if (style & Sup) return -.4;
	return style & Sub ? .3 : 0;
}
function runAttrs(style, size, from) {
	const shift = shiftOf(style);
	if (!(style & (Mono | Sub | Sup)) && shift === from) return void 0;
	const attrs = {};
	if (style & Mono) attrs["font-family"] = MONO;
	if (style & (Sub | Sup)) attrs["font-size"] = size / SMALLER;
	if (shift !== from) attrs.dy = (shift - from) * size;
	return attrs;
}
function run(text, style, width, size, from = 0, link) {
	const r = {
		text,
		style,
		width
	};
	if (style & Bold) r.bold = true;
	if (style & Italic) r.italic = true;
	if (style & Underline) r.underline = true;
	if (style & Strike) r.strike = true;
	const attrs = runAttrs(style, size, from);
	if (attrs) r.attrs = attrs;
	if (link) r.link = link;
	return r;
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/label-source.js
const RE_QUOTED_MARKDOWN = /^"`([^`]*)`"$/;
const RE_WRITTEN_BREAK = /\$\$[\s\S]*?\$\$|\\n/gi;
const RE_BLANK_LINES = /\n\s*\n/g;
const RE_BR$1 = /^<br\s*\/?>$/i;
const RE_READ = /[`\\\n]/;
const RE_END = /[\0- >]/;
/** `text` without the blanks and `<br>`s at its end. */
function withoutEndBreaks(text) {
	for (let end = text.length;;) {
		while (text[end - 1] <= " ") end--;
		const open = text.lastIndexOf("<", end - 1);
		if (!RE_BR$1.test(text.slice(open, end))) return text.slice(0, end);
		end = open;
	}
}
/**
* Reads a label as written (D797). A quoted markdown string (`"`…`"`, with no backtick inside
* the outer pair), or a label a parser marked as one, is `markdown`, without its wrapper. Any
* other label is `plain`: tags draw and entities decode, and markdown is text. Bare backticks
* are no markdown string, so they are drawn as written (D798).
*
* In every label a written `\n` breaks the line as `<br>` does, except inside `$$…$$` math.
* Blank lines between written lines, and the breaks at the end, are dropped.
*
* `config` is the render's resolved config (`ctx.config`), passed as it is. With
* `markdownAlwaysOn` set, every label is `markdown`, as a markdown string is; a quoted one is
* still unwrapped, and line breaks are read as without it.
*/
function labelSource(label, options, config) {
	const read = RE_READ.test(label) || RE_END.test(label.slice(-1));
	const quoted = options?.markdown || !read ? void 0 : RE_QUOTED_MARKDOWN.exec(label.trim())?.[1];
	return {
		text: read ? withoutEndBreaks((quoted ?? label).replace(RE_WRITTEN_BREAK, (m) => m[2] ? m : "<br>").replace(RE_BLANK_LINES, "\n")) : label,
		markup: options?.markdown || quoted !== void 0 || config?.markdownAlwaysOn ? "markdown" : "plain"
	};
}
// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/markdown-warning.js
/** The warning a render gives, once, for markdown in a label that is no markdown string. */
const MARKDOWN_NOT_READ = {
	code: "MARKDOWN_NOT_READ",
	message: "Markdown is read only in \"`…`\" or with markdownAlwaysOn: true."
};
/**
* The warning a render gives, once, when a label holds an HTML tag core's SVG text does not
* render (or `<img>` while `imageLabels` is off) and no whole-label HTML provider is registered.
*/
const HTML_NOT_RENDERED = {
	code: "HTML_NOT_RENDERED",
	message: "HTML in labels is not rendered without an HTML labels extension (for <img>, set imageLabels: true): tags are shown as written."
};
const RE_PAIR = /\$\$[\s\S]*?\$\$|`[^`]*`|(?<!\w)(\*\*?|__?)[^\s*_][^\n]*?(?<![\s*_])\1(?!\.?\w)/g;
const hasPair = (text) => (text.includes("*") || text.includes("_")) && (text.match(RE_PAIR)?.some((m) => m > "%" && m < "`") ?? false);
const RE_BR = /<br\s*\/?>/iy;
const RE_BR_OR_NL = /<br\s*\/?>|[\r\n]/i;
const RE_NL = /[\r\n]/;
const RE_WORD = /\w/;
const RE_LINK_DEST = /^(?:mailto:\S|[^:/?#\s]+:\/\/)|[./#]/i;
function mathEnd(text, i, ch) {
	if (ch !== "$" || text[i + 1] !== "$") return -1;
	const end = text.indexOf("$$", i + 2);
	return end >= 0 ? end + 2 : -1;
}
function codeEnd(text, i, ch) {
	if (ch !== "`") return -1;
	const end = text.indexOf("`", i + 1);
	return end > i + 1 && !RE_BR_OR_NL.test(text.slice(i + 1, end)) ? end + 1 : -1;
}
function breakEnd(text, i, ch) {
	if (ch === "\r") return i + (text[i + 1] === "\n" ? 2 : 1);
	if (ch !== "<") return -1;
	RE_BR.lastIndex = i;
	return RE_BR.test(text) ? RE_BR.lastIndex : -1;
}
function prepareForLinks(text) {
	let out = "";
	for (let i = 0; i < text.length;) {
		const ch = text[i];
		if (ch === "\\" && RE_ESCAPABLE.test(text[i + 1] ?? "")) {
			out += ch + text[i + 1];
			i += 2;
			continue;
		}
		const code = codeEnd(text, i, ch);
		if (code > 0) {
			out += text.slice(i, code);
			i = code;
			continue;
		}
		const end = mathEnd(text, i, ch);
		if (end > 0) {
			out += RE_NL.test(text.slice(i, end)) ? "\n" : ".";
			i = end;
			continue;
		}
		const br = breakEnd(text, i, ch);
		if (br > 0) {
			out += "\n";
			i = br;
			continue;
		}
		out += ch;
		i++;
	}
	return out;
}
function linkCheckAt(line, i, marks, escapedBang, images) {
	const found = mdLinkAt(line, i, marks);
	if (!found) return i;
	const isImg = line[i - 1] === "!" && !escapedBang;
	const prev = isImg ? line[i - 2] : line[i - 1];
	const wordPrefix = prev !== void 0 && RE_WORD.test(prev);
	const active = isImg ? images : found[0].trim() !== "";
	return !wordPrefix && active && RE_LINK_DEST.test(found[1]) ? -1 : found[3] - 1;
}
const skipCodeSpan = (line, i) => {
	const end = line.indexOf("`", i + 1);
	return end > i + 1 ? end : i;
};
function hasLinkInLine(line, images) {
	if (!line.includes("](")) return false;
	const marks = {};
	let escaped = -1;
	for (let i = 0; i < line.length; i++) {
		const ch = line[i];
		if (ch === "\\" && RE_ESCAPABLE.test(line[i + 1] ?? "")) escaped = ++i;
		else if (ch === "`") i = skipCodeSpan(line, i);
		else if (ch === "[") {
			const next = linkCheckAt(line, i, marks, escaped === i - 1, images);
			if (next < 0) return true;
			i = next;
		}
	}
	return false;
}
const hasLink = (raw, images) => raw.includes("](") && prepareForLinks(raw).split("\n").some((line) => hasLinkInLine(line, images));
const hasMarkdown = (text, images) => hasPair(text) || hasLink(text, images);
const HTML_ONLY_TAGS = new Set("blockquote button code dd div dl dt font form h1 h2 h3 h4 h5 h6 header hr iframe input kbd label li main mark nav ol p pre script section small span style svg table tbody td th thead tr ul".split(" "));
const RE_HTML = /\$\$[\s\S]*?\$\$|`[^`\r\n]*`|(?<!<)<(\/?)([a-z][a-z0-9]*)(?=[\s/>])([^<>]*)>/gi;
const RE_HTML_MD = /\\[!-/:-@[-`{-~]|\$\$[\s\S]*?\$\$|`[^`\r\n]*`|(?<!<)<(\/?)([a-z][a-z0-9]*)(?=[\s/>])([^<>]*)>/gi;
function linkMetaToken(line, i, marks) {
	const ch = line[i];
	if (ch === "\\" && RE_ESCAPABLE.test(line[i + 1] ?? "")) return [line.slice(i, i + 2), i + 2];
	if (ch === "`") {
		const end = skipCodeSpan(line, i);
		return [line.slice(i, end + 1), end + 1];
	}
	if (ch === "$") {
		const end = mathEnd(line, i, ch);
		return end > 0 ? [line.slice(i, end), end] : void 0;
	}
	if (ch === "[") {
		const found = mdLinkAt(line, i, marks);
		return found ? [found[0], found[3]] : void 0;
	}
}
function stripMdLinkMetaLine(line) {
	if (!line.includes("](")) return line;
	const marks = {};
	let out = "";
	for (let i = 0; i < line.length;) {
		const tok = linkMetaToken(line, i, marks);
		if (tok) {
			out += tok[0];
			i = tok[1];
		} else out += line[i++];
	}
	return out;
}
/** Drops Markdown link destinations and titles while keeping displayed link text for HTML checks. */
const stripMdLinkMeta = (text) => text.split("\n").map(stripMdLinkMetaLine).join("\n");
/** Whether `text` contains an HTML tag outside core's SVG subset (or `<img>` while `!images`). */
function hasHtmlOnlyTag(text, markdown, images) {
	if (!text.includes("<") || !text.includes(">")) return false;
	const scan = markdown && text.includes("](") ? stripMdLinkMeta(text) : text;
	const re = markdown ? RE_HTML_MD : RE_HTML;
	re.lastIndex = 0;
	for (let m = re.exec(scan); m; m = re.exec(scan)) {
		const name = m[2];
		if (name === void 0) continue;
		const tag = name.toLowerCase();
		if (tag === "img" ? images : !HTML_ONLY_TAGS.has(tag)) continue;
		if (!m[1] && m[3] === "" && name !== tag && name !== name.toUpperCase()) continue;
		return true;
	}
	return false;
}
/**
* {@link labelSource} of `label` with `options` and `ctx.config`, giving the render its
* {@link MARKDOWN_NOT_READ} warning when the label is plain and holds emphasis marks, a Markdown
* link, or (when `ctx.config.imageLabels` is true) a Markdown image, and its
* {@link HTML_NOT_RENDERED} warning when the label holds an HTML-only tag (or `<img>` while
* `imageLabels` is off) in SVG output without a whole-label HTML provider. Call it for every
* label, in place of `labelSource`. Both warnings deduplicate once per render through
* `ctx.inline.warn`, which the API always sets.
*/
function readLabel(label, options, ctx) {
	const source = labelSource(label, options, ctx.config);
	const images = ctx.config.imageLabels === true;
	const warn = ctx.inline?.warn ?? ctx.warn;
	if (source.markup === "plain" && hasMarkdown(source.text, images)) warn(MARKDOWN_NOT_READ);
	if (!ctx.inline?.boxer && !ctx.inline?.link?.ascii && hasHtmlOnlyTag(source.text, source.markup === "markdown", images)) warn(HTML_NOT_RENDERED);
	return source;
}
export { RE_ESCAPABLE as a, formattingTagAt as c, checkUrl as d, layoutLiteralLine as i, checkImageUrl as l, labelSource as n, scanAnchorAt as o, layoutLabel as r, tagEnd as s, readLabel as t, checkLinkTarget as u };
