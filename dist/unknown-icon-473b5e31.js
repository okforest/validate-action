import { checkColor } from "./style-6f851805.js";
import { checkStyle } from "./declarations-5fc7eec9.js";
import { scale, transforms } from "./path-ffe3e0d9.js";
/** v12's unknown-icon glyph: a `g` holding the blue square and the white `?`. */
function unknownIcon() {
	const question = {
		fill: checkColor("#fff"),
		...checkStyle(["font-family: ArialMT, Arial", "font-size: 67.75px"]).text
	};
	return {
		tag: "g",
		attrs: {},
		children: [{
			tag: "rect",
			attrs: {
				width: 80,
				height: 80,
				fill: checkColor("#087ebf"),
				"stroke-width": 0
			}
		}, {
			tag: "text",
			attrs: {
				x: 21.16,
				y: 64.67,
				...question
			},
			children: ["?"]
		}]
	};
}
/** v12's unknown-icon glyph, scaled from its 80 px square to `size`. */
function scaledUnknownIcon(size) {
	const glyph = unknownIcon();
	return {
		...glyph,
		attrs: {
			...glyph.attrs,
			transform: transforms(scale(size / 80))
		}
	};
}
export { scaledUnknownIcon, unknownIcon };
