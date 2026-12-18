import { c as checkColor } from "./style-6f851805.js";
// node_modules/.pnpm/@mermaid-js+diagram-gantt@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-gantt/dist/dates/dates.js
const MONTHS = [
	"January",
	"February",
	"March",
	"April",
	"May",
	"June",
	"July",
	"August",
	"September",
	"October",
	"November",
	"December"
];
const WEEKDAYS = [
	"Sunday",
	"Monday",
	"Tuesday",
	"Wednesday",
	"Thursday",
	"Friday",
	"Saturday"
];
const WEEK$1 = 6048e5;
function isValid(date) {
	return !Number.isNaN(date.getTime());
}
function pad$1(value, length) {
	const s = String(value);
	return s.length >= length ? s : "0".repeat(length - s.length) + s;
}
function ordinal(n) {
	const s = [
		"th",
		"st",
		"nd",
		"rd"
	];
	const v = n % 100;
	return n + (s[(v - 20) % 10] || s[v] || s[0]);
}
function utcOffset(date) {
	const offset = -Math.round(date.getTimezoneOffset() / 15) * 15;
	return offset === 0 ? 0 : offset;
}
function zone(date) {
	const offset = utcOffset(date);
	const minutes = Math.abs(offset);
	return (offset >= 0 ? "+" : "-") + pad$1(Math.floor(minutes / 60), 2) + ":" + pad$1(minutes % 60, 2);
}
function isoWeekday(date) {
	return date.getDay() || 7;
}
function addDays(date, days) {
	const next = new Date(date);
	next.setDate(next.getDate() + days);
	return next;
}
function daysInMonth(date) {
	const last = new Date(date.getFullYear(), date.getMonth() + 1, 0);
	last.setHours(23, 59, 59, 999);
	return last.getDate();
}
function setCalendar(date, apply) {
	const next = new Date(date);
	next.setDate(1);
	apply(next);
	next.setDate(Math.min(date.getDate(), daysInMonth(next)));
	return next;
}
function add(date, amount, unit) {
	switch (unit) {
		case "M": return setCalendar(date, (d) => d.setMonth(date.getMonth() + amount));
		case "y": return setCalendar(date, (d) => d.setFullYear(date.getFullYear() + amount));
		case "d": return addDays(date, Math.round(amount));
		case "w": return addDays(date, Math.round(7 * amount));
		case "h": return new Date(date.getTime() + amount * 36e5);
		case "m": return new Date(date.getTime() + amount * 6e4);
		case "s": return new Date(date.getTime() + amount * 1e3);
		case "ms": return new Date(date.getTime() + amount);
	}
}
function weekThursday(date) {
	return addDays(date, 4 - isoWeekday(date));
}
function isoWeek(date) {
	const thursday = weekThursday(date);
	const jan1 = new Date(thursday.getFullYear(), 0, 1);
	const weekday = isoWeekday(jan1);
	const first = addDays(jan1, 4 - weekday + (weekday > 4 ? 7 : 0));
	const zoneDelta = (utcOffset(first) - utcOffset(thursday)) * 6e4;
	const weeks = (thursday.getTime() - first.getTime() - zoneDelta) / WEEK$1;
	return (weeks < 0 ? Math.ceil(weeks) || 0 : Math.floor(weeks)) + 1;
}
const RE_ADVANCED = /Q|wo|ww|w|WW|W|zzz|z|gggg|GGGG|Do|X|x|k{1,2}|S/g;
const RE_FORMAT = /YYYY|YY|M{1,4}|D{1,2}|d{1,4}|H{1,2}|h{1,2}|a|A|m{1,2}|s{1,2}|Z{1,2}|SSS/g;
const DEFAULT_FORMAT = "YYYY-MM-DDTHH:mm:ssZ";
const ADVANCED = /* @__PURE__ */ new Map([
	["Q", (date) => String(Math.ceil((date.getMonth() + 1) / 3))],
	["Do", (date) => "[" + ordinal(date.getDate()) + "]"],
	["GGGG", (date) => String(weekThursday(date).getFullYear())],
	["W", (date) => String(isoWeek(date))],
	["WW", (date) => pad$1(isoWeek(date), 2)],
	["k", (date) => String(date.getHours() || 24)],
	["kk", (date) => pad$1(date.getHours() || 24, 2)],
	["X", (date) => String(Math.floor(date.getTime() / 1e3))],
	["x", (date) => String(date.getTime())]
]);
const UNSUPPORTED = /* @__PURE__ */ new Set([
	"gggg",
	"wo",
	"w",
	"ww",
	"z",
	"zzz"
]);
const hours12 = (date) => date.getHours() % 12 || 12;
const BASIC = /* @__PURE__ */ new Map([
	["YY", (date) => String(date.getFullYear()).slice(-2)],
	["YYYY", (date) => pad$1(date.getFullYear(), 4)],
	["M", (date) => String(date.getMonth() + 1)],
	["MM", (date) => pad$1(date.getMonth() + 1, 2)],
	["MMM", (date) => MONTHS[date.getMonth()].slice(0, 3)],
	["MMMM", (date) => MONTHS[date.getMonth()]],
	["D", (date) => String(date.getDate())],
	["DD", (date) => pad$1(date.getDate(), 2)],
	["d", (date) => String(date.getDay())],
	["dd", (date) => WEEKDAYS[date.getDay()].slice(0, 2)],
	["ddd", (date) => WEEKDAYS[date.getDay()].slice(0, 3)],
	["dddd", (date) => WEEKDAYS[date.getDay()]],
	["H", (date) => String(date.getHours())],
	["HH", (date) => pad$1(date.getHours(), 2)],
	["h", (date) => String(hours12(date))],
	["hh", (date) => pad$1(hours12(date), 2)],
	["a", (date) => date.getHours() < 12 ? "am" : "pm"],
	["A", (date) => date.getHours() < 12 ? "AM" : "PM"],
	["m", (date) => String(date.getMinutes())],
	["mm", (date) => pad$1(date.getMinutes(), 2)],
	["s", (date) => String(date.getSeconds())],
	["ss", (date) => pad$1(date.getSeconds(), 2)],
	["SSS", (date) => pad$1(date.getMilliseconds(), 3)],
	["Z", zone],
	["ZZ", (date) => zone(date).replace(":", "")]
]);
function* formatParts(template) {
	let start = 0;
	let open = template.indexOf("[");
	while (open !== -1) {
		const close = template.indexOf("]", open + 1);
		if (close === -1) break;
		if (close > open + 1) {
			if (start < open) yield {
				text: template.slice(start, open),
				literal: false
			};
			yield {
				text: template.slice(open, close + 1),
				literal: true
			};
			start = close + 1;
		}
		open = template.indexOf("[", close + 1);
	}
	if (start < template.length) yield {
		text: template.slice(start),
		literal: false
	};
}
function format(date, template) {
	if (!isValid(date)) return "Invalid Date";
	const str = template || DEFAULT_FORMAT;
	if (str === "YYYY-MM-DD") return isoDate(date);
	let advanced = "";
	for (const { text, literal } of formatParts(str)) {
		if (!literal && text.match(RE_ADVANCED)?.some((token) => UNSUPPORTED.has(token))) return void 0;
		advanced += literal ? text : text.replace(RE_ADVANCED, (token) => ADVANCED.get(token)?.(date) ?? token);
	}
	let result = "";
	for (const { text, literal } of formatParts(advanced)) result += literal ? text.slice(1, -1) : text.replace(RE_FORMAT, (token) => BASIC.get(token)?.(date) ?? token);
	return result;
}
function isoDate(date) {
	const year = date.getFullYear();
	const month = date.getMonth() + 1;
	const day = date.getDate();
	return (year >= 1e3 && year <= 9999 ? year : pad$1(year, 4)) + (month < 10 ? "-0" : "-") + month + (day < 10 ? "-0" : "-") + day;
}
const RE_TOKENS = /(\[[^[]*\])|([-_:/.,()\s]+)|(A|a|Q|YYYY|YY?|ww?|MM?M?M?|Do|DD?|hh?|HH?|mm?|ss?|S{1,3}|z|ZZ?)/g;
const MATCH_1 = /\d/;
const MATCH_2 = /\d\d/;
const MATCH_3 = /\d{3}/;
const MATCH_4 = /\d{4}/;
const MATCH_1_TO_2 = /\d\d?/;
const MATCH_SIGNED = /[+-]?\d+/;
const MATCH_OFFSET = /[+-]\d\d:?(\d\d)?|Z/;
const MATCH_WORD = /\d*[^-_:/,()\s\d]+/;
function field(name) {
	return (fields, input) => {
		fields[name] = +input;
		return true;
	};
}
const readOffset = (fields, input) => {
	if (input === "Z") {
		fields.offset = 0;
		return true;
	}
	const parts = input.match(/([+-]|\d\d)/g);
	const minutes = +parts[1] * 60 + (+(parts[2] ?? 0) || 0);
	if (minutes === 0) fields.offset = 0;
	else fields.offset = parts[0] === "+" ? -minutes : minutes;
	return true;
};
function monthName(names) {
	return (fields, input) => {
		const index = names.indexOf(input) + 1;
		if (index < 1) return false;
		fields.month = index % 12 || index;
		return true;
	};
}
const READERS = /* @__PURE__ */ new Map([
	["A", {
		re: MATCH_WORD,
		read: (f, input) => (f.afternoon = input === "PM", true)
	}],
	["a", {
		re: MATCH_WORD,
		read: (f, input) => (f.afternoon = input === "pm", true)
	}],
	["Q", {
		re: MATCH_1,
		read: (f, input) => (f.month = (+input - 1) * 3 + 1, true)
	}],
	["S", {
		re: MATCH_1,
		read: (f, input) => (f.milliseconds = +input * 100, true)
	}],
	["SS", {
		re: MATCH_2,
		read: (f, input) => (f.milliseconds = +input * 10, true)
	}],
	["SSS", {
		re: MATCH_3,
		read: (f, input) => (f.milliseconds = +input, true)
	}],
	["s", {
		re: MATCH_1_TO_2,
		read: field("seconds")
	}],
	["ss", {
		re: MATCH_1_TO_2,
		read: field("seconds")
	}],
	["m", {
		re: MATCH_1_TO_2,
		read: field("minutes")
	}],
	["mm", {
		re: MATCH_1_TO_2,
		read: field("minutes")
	}],
	["H", {
		re: MATCH_1_TO_2,
		read: field("hours")
	}],
	["h", {
		re: MATCH_1_TO_2,
		read: field("hours")
	}],
	["HH", {
		re: MATCH_1_TO_2,
		read: field("hours")
	}],
	["hh", {
		re: MATCH_1_TO_2,
		read: field("hours")
	}],
	["D", {
		re: MATCH_1_TO_2,
		read: field("day")
	}],
	["DD", {
		re: MATCH_2,
		read: field("day")
	}],
	["Do", {
		re: MATCH_WORD,
		read: (f, input) => {
			const digits = /\d+/.exec(input);
			if (!digits) return false;
			f.day = +digits[0];
			f.dayGiven = true;
			for (let i = 1; i <= 31; i++) if (ordinal(i) === input) f.day = i;
			return true;
		}
	}],
	["w", {
		re: MATCH_1_TO_2,
		read: field("week")
	}],
	["ww", {
		re: MATCH_2,
		read: field("week")
	}],
	["M", {
		re: MATCH_1_TO_2,
		read: field("month")
	}],
	["MM", {
		re: MATCH_2,
		read: field("month")
	}],
	["MMM", {
		re: MATCH_WORD,
		read: monthName(MONTHS.map((m) => m.slice(0, 3)))
	}],
	["MMMM", {
		re: MATCH_WORD,
		read: monthName(MONTHS)
	}],
	["Y", {
		re: MATCH_SIGNED,
		read: field("year")
	}],
	["YY", {
		re: MATCH_2,
		read: (f, input) => (f.year = +input + (+input > 68 ? 1900 : 2e3), true)
	}],
	["YYYY", {
		re: MATCH_4,
		read: field("year")
	}],
	["Z", {
		re: MATCH_OFFSET,
		read: readOffset
	}],
	["ZZ", {
		re: MATCH_OFFSET,
		read: readOffset
	}]
]);
function compile(template) {
	for (const { text, literal } of formatParts(template)) if (!literal && /[Ll]/.test(text)) return null;
	const tokens = template.match(RE_TOKENS);
	if (!tokens) return null;
	return tokens.map((token) => READERS.get(token) ?? token.replace(/^\[|\]$/g, ""));
}
function applyMeridiem(f) {
	if (f.afternoon === void 0 || f.hours === void 0) return;
	if (f.afternoon) {
		if (f.hours < 12) f.hours += 12;
	} else if (f.hours === 12) f.hours = 0;
}
const or = (value, fallback) => value || fallback;
function resolve(f, now) {
	applyMeridiem(f);
	let day = 1;
	if (f.dayGiven || f.day) day = f.day;
	else if (!f.year && !f.month) day = now.getDate();
	const year = or(f.year ?? 0, now.getFullYear());
	let month = 0;
	if (!(f.year && !f.month)) month = f.month > 0 ? f.month - 1 : now.getMonth();
	const hours = f.hours ?? 0;
	const minutes = f.minutes ?? 0;
	const seconds = f.seconds ?? 0;
	const ms = f.milliseconds ?? 0;
	if (f.offset !== void 0) return new Date(Date.UTC(year, month, day, hours, minutes, seconds, ms + f.offset * 6e4));
	if (f.week) return void 0;
	return new Date(year, month, day, hours, minutes, seconds, ms);
}
function loose(input, template, now) {
	if (template === "x" || template === "X") return /* @__PURE__ */ new Date((template === "X" ? 1e3 : 1) * Number(input));
	const steps = compile(template);
	if (!steps) return void 0;
	const f = {};
	let rest = input;
	let start = 0;
	for (const step of steps) {
		if (typeof step === "string") {
			start += step.length;
			continue;
		}
		const match = step.re.exec(rest.slice(start));
		if (!match || !step.read(f, match[0])) return void 0;
		rest = rest.replace(match[0], "");
	}
	return resolve(f, now);
}
function parseStrict(input, template, now) {
	const date = loose(input, template, now);
	return date && isValid(date) && format(date, template) === input ? date : void 0;
}
const RE_DURATION = /^(\d+(?:\.\d+)?)([Mdhmswy]|ms)$/;
const RE_DIGITS = /^\d+$/;
const YEAR_LIMIT = 1e4;
/** A duration such as `1.5d`, as v12's `parseDuration` reads it; `[NaN, 'ms']` when it is not one. */
function parseDuration(str) {
	const statement = RE_DURATION.exec(str.trim());
	return statement ? [Number.parseFloat(statement[1]), statement[2]] : [NaN, "ms"];
}
/**
* A task start written as a date (not `after …`), read as v12's `getStartDate` reads it: with
* `dateFormat x` or `X`, digits are milliseconds; then a strict parse against the trimmed format;
* then the `Date` constructor, which v12 rejects past the year 10000 either way. `undefined` is
* v12's `Invalid date:` error.
*/
function readStartDate(input, template, now) {
	const str = input.trim();
	const fmt = template.trim();
	if ((fmt === "x" || fmt === "X") && RE_DIGITS.test(str)) return new Date(Number(str));
	const strict = parseStrict(str, fmt, now);
	if (strict) return strict;
	const fallback = new Date(str);
	const year = fallback.getFullYear();
	return isValid(fallback) && year >= -1e4 && year <= YEAR_LIMIT ? fallback : void 0;
}
/**
* A task end written as a date, read as v12's `getEndDate` reads it: a strict parse against the
* trimmed format only. `undefined` means the text is not a date, and v12 tries a duration next.
*/
function readEndDate(input, template, now) {
	return parseStrict(input.trim(), template.trim(), now);
}
// node_modules/.pnpm/@mermaid-js+diagram-gantt@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-gantt/dist/dates/axis.js
const SECOND = 1e3;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;
const WEEK = 7 * DAY;
const MONTH = 30 * DAY;
const MONTH_ESTIMATE = 365 / 12 * DAY;
const YEAR = 365 * DAY;
function startOfDay(d) {
	d.setHours(0, 0, 0, 0);
}
function weekCalendar(weekStart) {
	return {
		floor(d) {
			d.setDate(d.getDate() - (d.getDay() + 7 - weekStart) % 7);
			startOfDay(d);
		},
		offset: (d, step) => d.setDate(d.getDate() + step * 7),
		cycle: 1e400,
		ms: WEEK
	};
}
const CALENDARS = {
	millisecond: {
		floor: () => void 0,
		offset: (d, step) => d.setTime(+d + step),
		cycle: 1e400,
		ms: 1
	},
	second: {
		floor: (d) => d.setTime(+d - d.getMilliseconds()),
		offset: (d, step) => d.setTime(+d + step * SECOND),
		field: (d) => d.getUTCSeconds(),
		cycle: 60,
		ms: SECOND
	},
	minute: {
		floor: (d) => d.setTime(+d - d.getMilliseconds() - d.getSeconds() * SECOND),
		offset: (d, step) => d.setTime(+d + step * MINUTE),
		field: (d) => d.getMinutes(),
		cycle: 60,
		ms: MINUTE
	},
	hour: {
		floor: (d) => d.setTime(+d - d.getMilliseconds() - d.getSeconds() * SECOND - d.getMinutes() * MINUTE),
		offset: (d, step) => d.setTime(+d + step * HOUR),
		field: (d) => d.getHours(),
		cycle: 24,
		ms: HOUR
	},
	day: {
		floor: startOfDay,
		offset: (d, step) => d.setDate(d.getDate() + step),
		field: (d) => d.getDate() - 1,
		cycle: 31,
		ms: DAY
	},
	month: {
		floor(d) {
			d.setDate(1);
			startOfDay(d);
		},
		offset: (d, step) => d.setMonth(d.getMonth() + step),
		field: (d) => d.getMonth(),
		cycle: 12,
		ms: MONTH_ESTIMATE
	},
	year: {
		floor(d) {
			d.setMonth(0, 1);
			startOfDay(d);
		},
		offset: (d, step) => d.setFullYear(d.getFullYear() + step),
		cycle: 1e400,
		ms: YEAR
	}
};
function span(start, end, unit) {
	return Math.floor((+end - +start - (end.getTimezoneOffset() - start.getTimezoneOffset()) * MINUTE) / unit);
}
function mod(a, b) {
	return (a % b + b) % b;
}
function every(unit, step, weekStart) {
	const base = unit === "week" ? weekCalendar(weekStart) : CALENDARS[unit];
	if (step <= 1) return base;
	if (unit === "millisecond") return {
		...base,
		floor: (d) => d.setTime(Math.floor(+d / step) * step),
		offset: (d, n) => d.setTime(+d + n * step)
	};
	if (unit === "year") return {
		...base,
		floor(d) {
			d.setFullYear(Math.floor(d.getFullYear() / step) * step);
			base.floor(d);
		},
		offset: (d, n) => d.setFullYear(d.getFullYear() + n * step)
	};
	if (unit === "week") {
		const epoch = /* @__PURE__ */ new Date(0);
		base.floor(epoch);
		return {
			...base,
			floor(d) {
				base.floor(d);
				base.offset(d, -mod(span(epoch, d, WEEK), step));
			},
			offset: (d, n) => base.offset(d, n * step)
		};
	}
	const field = base.field;
	const test = (d) => field(d) % step === 0;
	return {
		...base,
		floor(d) {
			for (base.floor(d); Number.isFinite(+d) && !test(d); base.floor(d)) d.setTime(+d - 1);
		},
		offset(d, n) {
			for (let i = 0; i < n && Number.isFinite(+d); i++) do
				base.offset(d, 1);
			while (Number.isFinite(+d) && !test(d));
		}
	};
}
function range(calendar, start, stop, limit) {
	const d = /* @__PURE__ */ new Date(start - 1);
	calendar.floor(d);
	calendar.offset(d, 1);
	calendar.floor(d);
	const out = [];
	let previous = -1e400;
	while (+d <= stop && +d > previous) {
		if (out.length >= limit) return void 0;
		previous = +d;
		out.push(previous);
		calendar.offset(d, 1);
		calendar.floor(d);
	}
	return out;
}
function tickStep(start, stop, count) {
	const step = (stop - start) / Math.max(0, count);
	const power = Math.floor(Math.log10(step));
	const error = step / Math.pow(10, power);
	let factor = 1;
	if (error >= Math.sqrt(50)) factor = 10;
	else if (error >= Math.sqrt(10)) factor = 5;
	else if (error >= Math.SQRT2) factor = 2;
	return Math.pow(10, power) * factor;
}
const AUTO = [
	[
		"second",
		1,
		SECOND
	],
	[
		"second",
		5,
		5 * SECOND
	],
	[
		"second",
		15,
		15 * SECOND
	],
	[
		"second",
		30,
		30 * SECOND
	],
	[
		"minute",
		1,
		MINUTE
	],
	[
		"minute",
		5,
		5 * MINUTE
	],
	[
		"minute",
		15,
		15 * MINUTE
	],
	[
		"minute",
		30,
		30 * MINUTE
	],
	[
		"hour",
		1,
		HOUR
	],
	[
		"hour",
		3,
		3 * HOUR
	],
	[
		"hour",
		6,
		6 * HOUR
	],
	[
		"hour",
		12,
		12 * HOUR
	],
	[
		"day",
		1,
		DAY
	],
	[
		"day",
		2,
		2 * DAY
	],
	[
		"week",
		1,
		WEEK
	],
	[
		"month",
		1,
		MONTH
	],
	[
		"month",
		3,
		3 * MONTH
	],
	[
		"year",
		1,
		YEAR
	]
];
function autoTicks(start, stop, count) {
	const target = (stop - start) / count;
	let i = 0;
	while (i < AUTO.length && AUTO[i][2] <= target) i++;
	let calendar;
	if (i === AUTO.length) calendar = every("year", Math.max(1, tickStep(start / YEAR, stop / YEAR, count)), 0);
	else if (i === 0) calendar = every("millisecond", Math.max(tickStep(start, stop, count), 1), 0);
	else {
		const [unit, step] = AUTO[target / AUTO[i - 1][2] < AUTO[i][2] / target ? i - 1 : i];
		calendar = every(unit, step, 0);
	}
	return range(calendar, start, stop, 4 * count + 8) ?? [];
}
const RE_INTERVAL = /^([1-9]\d*)(millisecond|second|minute|hour|day|week|month)$/;
const WEEK_STARTS = [
	"sunday",
	"monday",
	"tuesday",
	"wednesday",
	"thursday",
	"friday",
	"saturday"
];
function intervalTicks(interval, weekday, start, stop, limit) {
	const m = RE_INTERVAL.exec(interval);
	if (!m) return void 0;
	const step = parseInt(m[1], 10);
	const calendar = every(m[2], step, Math.max(0, WEEK_STARTS.indexOf(weekday)));
	if ((stop - start) / (Math.min(step, calendar.cycle) * calendar.ms) > limit) return void 0;
	return range(calendar, start, stop, limit);
}
function pad(value, fill, width) {
	const sign = value < 0 ? "-" : "";
	const digits = String(sign ? -value : value);
	return sign + (digits.length < width ? fill.repeat(width - digits.length) + digits : digits);
}
function floored(date, calendar) {
	const d = /* @__PURE__ */ new Date(+date);
	calendar.floor(d);
	return d;
}
function weekOfYear(date, weekStart) {
	const week = weekCalendar(weekStart);
	const yearStart = floored(date, CALENDARS.year);
	return span(floored(/* @__PURE__ */ new Date(+yearStart - 1), week), floored(date, week), WEEK);
}
function isoThursday(date) {
	const thursday = weekCalendar(4);
	const day = date.getDay();
	const d = floored(day >= 4 || day === 0 ? date : /* @__PURE__ */ new Date(+date - 1), thursday);
	if (!(day >= 4 || day === 0)) {
		thursday.offset(d, 1);
		thursday.floor(d);
	}
	return d;
}
const PERCENT = 37;
const PADS = /* @__PURE__ */ new Map([
	["-", ""],
	["_", " "],
	["0", "0"]
]);
function timeFormat(specifier, date) {
	let out = "";
	let from = 0;
	const n = specifier.length;
	for (let i = 0; i < n; i++) {
		if (specifier.charCodeAt(i) !== PERCENT) continue;
		out += specifier.slice(from, i);
		let c = specifier.charAt(++i);
		let fill = PADS.get(c);
		if (fill !== void 0) c = specifier.charAt(++i);
		else fill = c === "e" ? " " : "0";
		out += directive(c, date, fill);
		from = i + 1;
	}
	return out + specifier.slice(from);
}
function isoWeekNumber(d) {
	const thursday = isoThursday(d);
	const yearStart = floored(thursday, CALENDARS.year);
	return span(floored(yearStart, weekCalendar(4)), thursday, WEEK) + (yearStart.getDay() === 4 ? 1 : 0);
}
function zoneOffset(d) {
	const z = d.getTimezoneOffset();
	const abs = Math.abs(z);
	return (z > 0 ? "-" : "+") + pad(Math.floor(abs / 60), "0", 2) + pad(abs % 60, "0", 2);
}
const dayOfMonth = (d, p) => pad(d.getDate(), p, 2);
const DIRECTIVES = /* @__PURE__ */ new Map([
	["a", (d) => WEEKDAYS[d.getDay()].slice(0, 3)],
	["A", (d) => WEEKDAYS[d.getDay()]],
	["b", (d) => MONTHS[d.getMonth()].slice(0, 3)],
	["B", (d) => MONTHS[d.getMonth()]],
	["c", (d) => timeFormat("%x, %X", d)],
	["d", dayOfMonth],
	["e", dayOfMonth],
	["f", (d, p) => pad(d.getMilliseconds(), p, 3) + "000"],
	["g", (d, p) => pad(isoThursday(d).getFullYear() % 100, p, 2)],
	["G", (d, p) => pad(isoThursday(d).getFullYear() % 1e4, p, 4)],
	["H", (d, p) => pad(d.getHours(), p, 2)],
	["I", (d, p) => pad(d.getHours() % 12 || 12, p, 2)],
	["j", (d, p) => pad(1 + span(floored(d, CALENDARS.year), floored(d, CALENDARS.day), DAY), p, 3)],
	["L", (d, p) => pad(d.getMilliseconds(), p, 3)],
	["m", (d, p) => pad(d.getMonth() + 1, p, 2)],
	["M", (d, p) => pad(d.getMinutes(), p, 2)],
	["p", (d) => d.getHours() >= 12 ? "PM" : "AM"],
	["q", (d) => String(1 + Math.floor(d.getMonth() / 3))],
	["Q", (d) => String(+d)],
	["s", (d) => String(Math.floor(+d / 1e3))],
	["S", (d, p) => pad(d.getSeconds(), p, 2)],
	["u", (d) => String(d.getDay() || 7)],
	["U", (d, p) => pad(weekOfYear(d, 0), p, 2)],
	["V", (d, p) => pad(isoWeekNumber(d), p, 2)],
	["w", (d) => String(d.getDay())],
	["W", (d, p) => pad(weekOfYear(d, 1), p, 2)],
	["x", (d) => timeFormat("%-m/%-d/%Y", d)],
	["X", (d) => timeFormat("%-I:%M:%S %p", d)],
	["y", (d, p) => pad(d.getFullYear() % 100, p, 2)],
	["Y", (d, p) => pad(d.getFullYear() % 1e4, p, 4)],
	["Z", zoneOffset],
	["%", () => "%"]
]);
function directive(c, d, p) {
	return DIRECTIVES.get(c)?.(d, p) ?? c;
}
// node_modules/.pnpm/@mermaid-js+diagram-gantt@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-gantt/dist/layout/metrics.js
/**
* The gantt layout's metrics table (D108, pitfall 13): every length and factor the layout uses
* that is not a `gantt.*` config value. It is the only file in `layout/` that holds a length
* literal. Gantt has no text output (D216), so there is one set, in px: the constants written
* into v12's `ganttRenderer.js` and `styles.js` (fa796a943), and the schema defaults of the
* config keys the layout reads (`config.schema.yaml` `GanttDiagramConfig`).
*/
const GANTT_METRICS = {
	defaults: {
		titleTopMargin: 25,
		barHeight: 20,
		barGap: 4,
		topPadding: 50,
		rightPadding: 75,
		leftPadding: 75,
		gridLineStartPadding: 35,
		fontSize: 11,
		sectionFontSize: 11,
		numberSectionStyles: 4,
		axisFormat: "%Y-%m-%d",
		weekday: "sunday"
	},
	width: 1200,
	barRadius: 3,
	bandOffset: 2,
	bandRightTrim: .5,
	milestoneCentre: .5,
	milestoneScale: .8,
	vertWidth: .08,
	vertOverhang: 2,
	vertLabelGap: 60,
	vertFontSize: 15,
	labelBaselineLift: 2,
	labelGap: 5,
	labelRightRoom: 1.5,
	sectionX: 10,
	sectionLineEm: 1,
	axisBottomGap: 50,
	tickFontSize: 10,
	tickPadding: 3,
	tickLabelEm: 1,
	tickCount: 10,
	tickUnitMs: {
		millisecond: 1,
		second: 1e3,
		minute: 6e4,
		hour: 36e5,
		day: 864e5,
		week: 6048e5,
		month: 2628e6
	},
	maxTicks: 1e4,
	excludeSpanMonths: 72,
	titleFontSize: 18,
	weightNormal: 400,
	weightBold: 700,
	barStrokeWidth: 2,
	todayStrokeWidth: 2,
	bandOpacity: .2,
	tickOpacity: .8,
	milestoneRotation: 45,
	halfTurnDegrees: 180,
	styledSlots: 4
};
// node_modules/.pnpm/@mermaid-js+diagram-gantt@13.0.0_@mermaid-js+core@13.0.0_@mermaid-js+shared@13.0.0_@mermaid-js+core@13.0.0_/node_modules/@mermaid-js/diagram-gantt/dist/render/paint.js
/** v12's precedence: `active` before `done`, either combined with `crit`. */
function stateOf(bar) {
	if (bar.active) return bar.crit ? "activeCrit" : "active";
	if (bar.done) return bar.crit ? "doneCrit" : "done";
	return bar.crit ? "crit" : "task";
}
/** `.task0`–`.task3`, `.active0`… in `styles.js`: each state's fill and stroke. */
const STATE_PAINT = {
	task: {
		fill: "taskBkgColor",
		stroke: "taskBorderColor"
	},
	active: {
		fill: "activeTaskBkgColor",
		stroke: "activeTaskBorderColor"
	},
	done: {
		fill: "doneTaskBkgColor",
		stroke: "doneTaskBorderColor"
	},
	crit: {
		fill: "critBkgColor",
		stroke: "critBorderColor"
	},
	activeCrit: {
		fill: "activeTaskBkgColor",
		stroke: "critBorderColor"
	},
	doneCrit: {
		fill: "doneTaskBkgColor",
		stroke: "critBorderColor"
	}
};
/** `.section0`, `.section1, .section3`, `.section2`. */
const BAND_FILL = {
	0: "sectionBkgColor",
	1: "altSectionBkgColor",
	2: "sectionBkgColor2",
	3: "altSectionBkgColor"
};
/** The single-purpose colours, by role. */
const V = {
	text: "textColor",
	title: "titleColor",
	exclude: "excludeBkgColor",
	grid: "gridColor",
	today: "todayLineColor",
	vert: "vertLineColor",
	inside: "taskTextColor",
	crit: "critTextColor",
	outside: "taskTextOutsideColor",
	dark: "taskTextDarkColor"
};
/**
* A clickable label (`.taskText.clickable`): v12's `taskTextClickableColor`, #003163 in every
* theme, so a constant rather than a theme variable (#385, theming.md).
*/
const CLICKABLE = checkColor("#003163");
const styled = (slot) => slot < GANTT_METRICS.styledSlots;
function barColours(bar) {
	const own = styled(bar.slot) ? STATE_PAINT[stateOf(bar)] : void 0;
	const stroke = bar.kind === "vert" ? V.vert : own?.stroke;
	return {
		fill: own?.fill ?? V.text,
		...stroke ? { stroke } : {}
	};
}
/**
* A task label's fill: v12's cascade over its classes, worked out. The `!important` rules
* first, the more specific and then the later winning: a done task's outside label
* (`.doneText0.taskTextOutsideLeft`), then a clickable one (`.taskText.clickable`), then the
* state rules in sheet order (`activeText`, `doneText`, `doneCritText`, `vertText`,
* `activeCritText`, the last winning). Then `.taskTextOutside0` over `.taskTextOutsideLeft`, and `.taskText0`.
*/
/** A theme variable's name, or {@link CLICKABLE}. */
function labelColour(bar) {
	const own = styled(bar.slot);
	const outside = bar.label.side !== "inside";
	if (own && outside && bar.done) return V.outside;
	if (bar.clickable) return CLICKABLE;
	if (own && bar.active && bar.crit) return V.dark;
	if (bar.kind === "vert") return V.vert;
	if (own && (bar.active || bar.done)) return V.dark;
	if (outside) return own ? V.outside : V.dark;
	return insideColour(own, bar.crit);
}
/** An inside label of a bar in no other state: `.critText0` on a critical bar, else `.taskText0`. */
function insideColour(own, crit) {
	if (!own) return V.text;
	return crit ? V.crit : V.inside;
}
const bandColour = (slot) => BAND_FILL[slot] ?? V.text;
const sectionColour = (slot) => styled(slot) ? V.title : V.text;
function paints(theme, layout) {
	const refs = /* @__PURE__ */ new Map();
	const c = (name) => {
		let ref = refs.get(name);
		if (ref === void 0) refs.set(name, ref = theme.color(name));
		return ref;
	};
	const when = (drawn, name) => drawn ? c(name) : "none";
	const ticks = layout.bottomAxis.ticks.length > 0;
	return {
		bars: layout.bars.map((b) => {
			const { fill, stroke } = barColours(b);
			return {
				fill: c(fill),
				...stroke ? { stroke: c(stroke) } : {}
			};
		}),
		labels: layout.bars.map((b) => {
			const name = labelColour(b);
			return name === CLICKABLE ? CLICKABLE : c(name);
		}),
		bands: layout.bands.map((b) => c(bandColour(b.slot))),
		sections: layout.sections.map((s) => c(sectionColour(s.slot))),
		exclude: when(layout.excludes.length > 0, V.exclude),
		grid: when(ticks, V.grid),
		tickText: when(ticks, V.text),
		today: when(layout.today !== void 0, V.today),
		title: when(layout.title !== void 0, V.title)
	};
}
export { parseStrict as _, sectionColour as a, autoTicks as c, WEEKDAYS as d, add as f, parseDuration as g, isValid as h, paints as i, intervalTicks as l, format as m, barColours as n, stateOf as o, addDays as p, labelColour as r, GANTT_METRICS as s, bandColour as t, timeFormat as u, readEndDate as v, readStartDate as y };
