// node_modules/.pnpm/@mermaid-js+core@13.0.0/node_modules/@mermaid-js/core/dist/text/entities.js
const NAMED = {
	amp: "&",
	lt: "<",
	gt: ">",
	quot: "\"",
	nbsp: "\xA0",
	shy: "­",
	copy: "©",
	reg: "®",
	deg: "°",
	plusmn: "±",
	times: "×",
	divide: "÷",
	middot: "·",
	sect: "§",
	para: "¶",
	pound: "£",
	yen: "¥",
	cent: "¢",
	laquo: "«",
	raquo: "»",
	apos: "'",
	trade: "™",
	bull: "•",
	hellip: "…",
	ndash: "–",
	mdash: "—",
	lsquo: "‘",
	rsquo: "’",
	ldquo: "“",
	rdquo: "”",
	euro: "€",
	larr: "←",
	rarr: "→",
	uarr: "↑",
	darr: "↓",
	harr: "↔",
	rArr: "⇒",
	lArr: "⇐",
	hArr: "⇔",
	ne: "≠",
	le: "≤",
	ge: "≥",
	infin: "∞",
	check: "✓",
	hearts: "♥",
	colon: ":",
	semi: ";",
	vert: "|",
	verbar: "|",
	lpar: "(",
	rpar: ")",
	lsqb: "[",
	rsqb: "]",
	lcub: "{",
	rcub: "}",
	num: "#",
	excl: "!",
	quest: "?",
	commat: "@",
	equals: "=",
	plus: "+",
	comma: ",",
	period: ".",
	sol: "/",
	bsol: "\\",
	grave: "`",
	lowbar: "_",
	percnt: "%",
	dollar: "$",
	ast: "*"
};
const LEGACY = new Set(Object.keys(NAMED).slice(0, 20));
const RE_ENTITY = /&(?:#(\d+)|#[xX]([\da-fA-F]+)|([A-Za-z][A-Za-z\d]*))(;?)/y;
/**
* Decodes the character reference starting at `at`, if there is one, as HTML does in text
* (D709): a numeric reference or a legacy name needs no `;`. With `xml`, as XML does: every
* reference needs its `;` and a name is read whole. Returns the text and the length it replaces.
*/
function entityAt(source, at, xml) {
	RE_ENTITY.lastIndex = at;
	const m = RE_ENTITY.exec(source);
	if (!m || xml && !m[4]) return void 0;
	const [all, dec, hex, name, semi] = m;
	if (name !== void 0) return namedAt(name, all.length, semi !== "", xml);
	return [numeric(dec !== void 0 ? parseInt(dec, 10) : parseInt(hex, 16)), all.length];
}
/** A named reference: the whole name with its `;`, or else the longest legacy name it starts with. */
function namedAt(name, length, semi, xml) {
	if (semi && Object.hasOwn(NAMED, name)) return [NAMED[name], length];
	for (let n = xml ? 0 : name.length; n > 1; n--) {
		const legacy = name.slice(0, n);
		if (LEGACY.has(legacy)) return [NAMED[legacy], n + 1];
	}
}
const numeric = (code) => String.fromCodePoint(code > 0 && code <= 1114111 && (code < 55296 || code > 57343) ? code : 65533);
function decode(text, xml) {
	return text.replace(/&[#\w]+;?/g, (all) => {
		const entity = entityAt(all, 0, xml);
		return entity ? entity[0] + all.slice(entity[1]) : all;
	});
}
/**
* `text` with every character reference decoded, for text that is drawn without `layoutLabel`.
* A reference `entityAt` does not know stays as written.
*/
function decodeEntities(text) {
	return decode(text, false);
}
/**
* `text` with semicolon-terminated (XML) character references decoded, preserving URL query
* parameters whose names start with legacy HTML entities (such as `&region=` or `&copy=`).
*/
function decodeXmlEntities(text) {
	return decode(text, true);
}
export { decodeXmlEntities as n, entityAt as r, decodeEntities as t };
