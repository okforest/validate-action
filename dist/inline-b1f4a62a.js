// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/inline.js
/**
* Spans core knows a feature for. A span is claimed when a provider's span covers it, so with an
* icons extension core is quiet and the extension warns about icons it cannot draw (D291).
*/
const FEATURES = [{
	open: "$$",
	close: "$$",
	warning: {
		code: "MATH_NOT_RENDERED",
		message: "Math ($$…$$) is not rendered without a math extension: the TeX is shown as written."
	},
	ascii: {
		code: "ASCII_DROPPED",
		feature: "math",
		message: "Text output has no math ($$…$$): the TeX is shown as written."
	}
}, {
	pattern: /(fa[bdklrs]?):fa-([\w-]+)/,
	warning: {
		code: "ICON_NOT_RENDERED",
		message: "Icons (fa:fa-…) are not rendered without an icons extension: the text is shown as written."
	},
	ascii: {
		code: "ASCII_DROPPED",
		feature: "icon",
		message: "Text output has no icons (fa:fa-…): the text is shown as written."
	}
}];
/** Placeholders are Unicode non-characters, which never occur in interchange text. */
const PLACEHOLDER = 64976;
/** Given once per render when a label's spans are shown as written because of the limits above. */
const INLINE_LIMIT = {
	code: "INLINE_LIMIT",
	message: `A label has more than 32 inline spans, or a character in U+FDD0–U+FDEF: those spans are shown as written.`
};
const hex = (n) => n.toString(16).padStart(4, "0");
const RE_PLACEHOLDER = new RegExp(`[\\u${hex(PLACEHOLDER)}-\\u${hex(65007)}]`);
/** How many of `raw`'s spans may be boxed: none in a label that holds a placeholder character. */
const roomIn = (raw) => RE_PLACEHOLDER.test(raw) ? 0 : 32;
/**
* `by`'s next span from `at`, as a regex: a pattern with `g` added and `y`, `m` dropped (its
* `source` is the whole match), or the pair's `open`, the fewest characters, then `close` (its
* `source` is what is between them). An empty match is no span and moves the search on by a code
* point: by a code unit, a `u` or `v` pattern would find it again inside a surrogate pair.
*/
function finder(by) {
	const { open, close, pattern } = by;
	const re = pattern ? new RegExp(pattern.source, `${pattern.flags.replace(/[gmy]/g, "")}g`) : new RegExp(`${escape(open)}([^]*?)${escape(close)}`, "g");
	return (raw, at) => {
		re.lastIndex = at;
		for (let m = re.exec(raw); m; m = re.exec(raw)) {
			const start = m.index;
			if (m[0]) return {
				by,
				start,
				next: re.lastIndex,
				source: pattern ? m[0] : m[1]
			};
			re.lastIndex = start + (raw.codePointAt(start) > 65535 ? 2 : 1);
		}
	};
}
/** `text` as a regex matching it: every character but a letter, digit, `_` or space escaped. */
const escape = (text) => text.replace(/[^\w\s]/g, "\\$&");
const FINDERS = FEATURES.map(finder);
/** The span that starts first from `at`; on a tie, the first finder's. */
function earliest(finders, raw, at) {
	let found;
	for (const find of finders) {
		const f = find(raw, at);
		if (f && (!found || f.start < found.start)) found = f;
	}
	return found;
}
/**
* Gives `spans` the warning of each feature's span in `raw` that none of `covered` covers: it is
* not drawn (D291). A feature that has warned in this render is not looked for again.
*/
function warnUncovered(raw, covered, spans, ascii) {
	for (const find of FINDERS) for (let s = find(raw, 0); s && !spans.notRendered(s.by.ascii.feature); s = find(raw, s.next)) if (!covered.some((c) => c.start <= s.start && s.next <= c.next)) spans.warn(ascii ? s.by.ascii : s.by.warning);
}
const boxSpan = (text, { width, height, baseline, node, monotone }) => monotone === true ? {
	kind: "box",
	text,
	width,
	height,
	baseline,
	node,
	monotone: true
} : {
	kind: "box",
	text,
	width,
	height,
	baseline,
	node
};
/**
* The inline spans of one render: `providers` in registration order (the span that starts first
* wins; on a tie, the first registered), `warn` for the feature warnings, given once per render,
* the render's icon packs for the providers (D294), and what the render is drawn without
* (`InlineRequest.standIns`, D655).
*
* Text output (`format: 'ascii'`) draws no boxes, provider or not: every span is shown as
* written, with one `ASCII_DROPPED` warning per feature (D179).
*/
function inlineSpans(providers, warn, format = "svg", iconPacks, standIns = [], imageOrOptions) {
	const options = typeof imageOrOptions === "string" ? { image: imageOrOptions } : imageOrOptions;
	const ascii = format === "ascii";
	const finders = ascii ? [] : providers.map(finder);
	const given = /* @__PURE__ */ new Set();
	const notDrawn = /* @__PURE__ */ new Set();
	const scratch = {};
	const once = (w) => {
		let key = `${w.code}\n${w.message}`;
		for (const { warning, ascii: dropped } of FEATURES) if (w.code === warning.code) notDrawn.add(key = dropped.feature);
		if (w.code === "ASCII_DROPPED" && w.feature) notDrawn.add(key = w.feature);
		if (given.has(key)) return;
		given.add(key);
		warn(w);
	};
	const requestFor = (font, measurer) => ({
		font,
		measurer,
		metrics: measurer.metrics(font),
		ex: font.size / 2,
		warn: once,
		iconPacks,
		scratch,
		standIns
	});
	const self = {
		warn: once,
		scratch,
		image: options?.image === void 0 ? void 0 : {
			securityLevel: options.image,
			ascii
		},
		link: {
			securityLevel: options?.securityLevel ?? options?.image ?? "strict",
			linkSchemes: options?.linkSchemes,
			ascii
		},
		notRendered: (feature) => notDrawn.has(feature),
		label(raw, font, measurer, { maxWidth, markup, role, minWidth, style }) {
			if (ascii || !self.boxer || RE_PLACEHOLDER.test(raw)) return void 0;
			const box = self.boxer(raw, {
				...requestFor(font, measurer),
				maxWidth,
				markup,
				role,
				...minWidth !== void 0 && { minWidth },
				...style ? { style } : {}
			});
			if (!box) return void 0;
			return {
				source: String.fromCharCode(PLACEHOLDER),
				boxes: [boxSpan(raw, box)]
			};
		},
		extract(raw, font, measurer) {
			if (finders.length === 0 && !raw.includes("$$") && !raw.includes(":fa-")) return void 0;
			const room = roomIn(raw);
			const spans = [];
			const boxes = [];
			let request;
			let source = "";
			let at = 0;
			for (let found = earliest(finders, raw, at); found; found = earliest(finders, raw, at)) {
				const { by, start, next } = found;
				spans.push(found);
				let box;
				if (boxes.length === room) once(INLINE_LIMIT);
				else box = by.box(found.source, request ??= requestFor(font, measurer));
				if (box) {
					source += raw.slice(at, start) + String.fromCharCode(PLACEHOLDER + boxes.length);
					boxes.push(boxSpan(raw.slice(start, next), box));
				} else source += raw.slice(at, next);
				at = next;
			}
			warnUncovered(raw, spans, self, ascii);
			return boxes.length > 0 ? {
				source: source + raw.slice(at),
				boxes
			} : void 0;
		}
	};
	return self;
}
export { PLACEHOLDER as n, inlineSpans as r, INLINE_LIMIT as t };
