// Notion-compatible formula expressions. Evaluation walks a parsed expression;
// formulas never execute JavaScript or access application globals.
const cache = new Map();
const list = value => Array.isArray(value) ? value : value == null || value === "" ? [] : [value];
const rawDate = value => Array.isArray(value) && value.length === 1 ? rawDate(value[0]) : value?.start ?? value;
const isDay = value => typeof rawDate(value) === "string" && /^\d{4}-\d{2}-\d{2}$/.test(rawDate(value));
const isDate = value => value instanceof Date || value?.start !== undefined || typeof value === "string" && /^\d{4}-\d{2}-\d{2}(?:$|T\d{2}:\d{2})/.test(value);
const date = value => {
  const raw = rawDate(value); if (raw == null || raw === "") return null;
  const d = new Date(raw); if (!Number.isFinite(+d)) return null;
  const day = typeof raw === "string" && /^\d{4}-\d{2}-\d{2}(?=$|T)/.exec(raw)?.[0];
  if (day) { const calendar = new Date(day + "T00:00:00Z"); if (!Number.isFinite(+calendar) || calendar.toISOString().slice(0, 10) !== day) return null; }
  return d;
};
const dayText = value => value.toISOString().slice(0, 10);
const zone = env => env.timeZone || env.currentUser?.timeZone || "Asia/Taipei";
const dateFormats = new Map();
function parts(value, env) {
  const d = date(value); if (!d) return null;
  const tz = isDay(value) ? "UTC" : zone(env);
  let fmt = dateFormats.get(tz);
  if (!fmt) { fmt = new Intl.DateTimeFormat("en-US", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" }); dateFormats.set(tz, fmt); }
  return Object.fromEntries(fmt.formatToParts(d).filter(p => p.type !== "literal").map(p => [p.type, Number(p.value)]));
}
function civil(value, env) {
  const p = parts(value, env); return p ? new Date(Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second)) : null;
}
function instantFromCivil(d, env) {
  // Resolve a wall-clock date after a calendar change in the workspace zone.
  let instant = +d;
  for (let i = 0; i < 3; i++) { const wall = civil(new Date(instant), env); const delta = +d - +wall; if (!delta) break; instant += delta; }
  return new Date(instant);
}
export function formulaText(value) {
  if (value == null) return "";
  if (value?.type === "formula_error") return value.message;
  if (value?.type === "formula_text") return value.segments.map(s => s.text).join("");
  if (Array.isArray(value)) return value.map(formulaText).join(", ");
  if (typeof value === "object") return value.name ?? value.title ?? (value.end ? value.start + " → " + value.end : value.start) ?? "";
  return String(value);
}
const rich = value => value?.type === "formula_text";
const segments = value => rich(value) ? value.segments : [{ text: formulaText(value), styles: [] }];
const styled = value => ({ type: "formula_text", segments: value });
const empty = value => value == null || value === false || value === 0 || value === "" || Array.isArray(value) && !value.length || rich(value) && !formulaText(value) || value?.start === "";
const truth = value => !empty(value);
function checked(value) { if (value?.type === "formula_error") throw new Error(value.message); return value; }
function number(value) {
  checked(value); const v = rich(value) ? formulaText(value) : value;
  const n = Number(v); if (!Number.isFinite(n)) throw new Error("需要數字，收到：" + formulaText(v)); return n;
}
function scalar(value) { checked(value); return rich(value) ? formulaText(value) : rawDate(value); }
function equal(a, b) {
  checked(a); checked(b);
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((v, i) => equal(v, b[i]));
  if (a?.id && b?.id) return a.id === b.id;
  if (isDate(a) && isDate(b)) return +date(a) === +date(b) && (a?.end || "") === (b?.end || "");
  return scalar(a) === scalar(b);
}
function unique(values) { return values.filter((value, index) => values.findIndex(other => equal(value, other)) === index); }
function compare(a, b, env) {
  if (isDate(a) && isDate(b)) {
    const day = isDay(a) || isDay(b);
    a = day ? civil(a, env) : date(a); b = day ? civil(b, env) : date(b);
    if (day) { a?.setUTCHours(0, 0, 0, 0); b?.setUTCHours(0, 0, 0, 0); }
  } else { a = scalar(a); b = scalar(b); }
  return a < b ? -1 : a > b ? 1 : 0;
}
const binary = {
  "+": (a, b) => rich(a) || rich(b) ? styled([...segments(a), ...segments(b)]) : a + b,
  "-": (a, b) => number(a) - number(b), "*": (a, b) => number(a) * number(b),
  "/": (a, b) => { if (number(b) === 0) throw new Error("不能除以零"); return number(a) / number(b); },
  "%": (a, b) => { if (number(b) === 0) throw new Error("不能以零取餘數"); return number(a) % number(b); },
  "^": (a, b) => number(a) ** number(b), "**": (a, b) => number(a) ** number(b),
  "==": equal, "===": equal, "!=": (a, b) => !equal(a, b), "!==": (a, b) => !equal(a, b),
  "<": (a, b, env) => !emptyDate(a, b) && compare(a, b, env) < 0,
  ">": (a, b, env) => !emptyDate(a, b) && compare(a, b, env) > 0,
  "<=": (a, b, env) => !emptyDate(a, b) && compare(a, b, env) <= 0,
  ">=": (a, b, env) => !emptyDate(a, b) && compare(a, b, env) >= 0,
};
function emptyDate(a, b) { return (isDate(a) || isDate(b)) && (a === "" || b === "" || a == null || b == null); }
const numeric = values => values.flat(Infinity).filter(v => v !== "" && v != null).map(number);
function mathAggregate(values, kind) {
  const ns = numeric(values); if (!ns.length) return kind === "sum" ? 0 : "";
  if (kind === "sum") return ns.reduce((a, b) => a + b, 0);
  if (kind === "mean") return mathAggregate(ns, "sum") / ns.length;
  if (kind === "median") { ns.sort((a, b) => a - b); const mid = ns.length >> 1; return ns.length % 2 ? ns[mid] : (ns[mid - 1] + ns[mid]) / 2; }
  return Math[kind](...ns);
}
function dateAdd(raw, amount, unit, env) {
  if (empty(raw)) return "";
  const onlyDay = isDay(raw), d = civil(raw, env); if (!d) throw new Error("日期無效：" + formulaText(raw));
  amount = number(amount); unit = String(unit).replace(/s$/, "");
  if (["month", "quarter", "year"].includes(unit)) {
    const oldDay = d.getUTCDate(); d.setUTCDate(1);
    d.setUTCMonth(d.getUTCMonth() + amount * ({ month: 1, quarter: 3, year: 12 }[unit]));
    const lastDay = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate(); d.setUTCDate(Math.min(oldDay, lastDay));
  } else if (unit === "day" || unit === "week") d.setUTCDate(d.getUTCDate() + amount * (unit === "week" ? 7 : 1));
  else if (unit === "hour" || unit === "minute") {
    const base = onlyDay ? instantFromCivil(d, env) : date(raw);
    return new Date(+base + amount * (unit === "hour" ? 3600000 : 60000)).toISOString();
  } else throw new Error("未知的日期單位：" + unit);
  return onlyDay ? dayText(d) : instantFromCivil(d, env).toISOString();
}
function dateBetween(a, b, unit, env) {
  if (empty(a) || empty(b)) return "";
  unit = String(unit).replace(/s$/, "");
  const day = isDay(a) || isDay(b);
  let da = day ? civil(a, env) : date(a), db = day ? civil(b, env) : date(b);
  if (!da || !db) throw new Error("日期無效");
  if (day) { da.setUTCHours(0, 0, 0, 0); db.setUTCHours(0, 0, 0, 0); }
  if (["year", "quarter", "month"].includes(unit)) {
    const x = civil(a, env), y = civil(b, env), sign = +da >= +db ? 1 : -1;
    let months = (x.getUTCFullYear() - y.getUTCFullYear()) * 12 + x.getUTCMonth() - y.getUTCMonth();
    const anchor = date(dateAdd(b, months, "months", env));
    if (sign > 0 && +anchor > +da || sign < 0 && +anchor < +da) months -= sign;
    return Math.trunc(months / ({ month: 1, quarter: 3, year: 12 }[unit]));
  }
  const ms = { week: 604800000, day: 86400000, hour: 3600000, minute: 60000 }[unit];
  if (!ms) throw new Error("未知的日期單位：" + unit);
  return Math.trunc((+da - +db) / ms);
}
function formatDate(value, pattern, env) {
  if (empty(value)) return "";
  const p = parts(value, env), d = date(value); if (!p || !d) throw new Error("日期無效");
  const locale = env.locale || "en-US", tz = isDay(value) ? "UTC" : zone(env);
  const local = options => new Intl.DateTimeFormat(locale, { ...options, timeZone: tz }).format(d);
  if (pattern === "L") return local({ year: "numeric", month: "2-digit", day: "2-digit" });
  if (pattern === "LL") return local({ year: "numeric", month: "long", day: "numeric" });
  const pad = n => String(n).padStart(2, "0");
  const values = { YYYY: String(p.year), YY: String(p.year).slice(-2), Y: String(p.year), MMMM: local({ month: "long" }), MMM: local({ month: "short" }), MM: pad(p.month), M: String(p.month), DD: pad(p.day), D: String(p.day), dddd: local({ weekday: "long" }), ddd: local({ weekday: "short" }), HH: pad(p.hour), H: String(p.hour), hh: pad(p.hour % 12 || 12), h: String(p.hour % 12 || 12), mm: pad(p.minute), m: String(p.minute), ss: pad(p.second), s: String(p.second), A: p.hour < 12 ? "AM" : "PM", a: p.hour < 12 ? "am" : "pm" };
  return String(pattern).replace(/\[([^\]]*)\]|YYYY|MMMM|dddd|MMM|ddd|YY|MM|DD|HH|hh|mm|ss|Y|M|D|H|h|m|s|A|a/g, (token, literal) => literal ?? values[token]);
}
const styleNames = new Set(["b", "u", "i", "c", "s", ...["gray", "brown", "orange", "yellow", "green", "blue", "purple", "pink", "red"].flatMap(c => [c, c + "_background"])]);
const calls = {
  empty: ([x]) => empty(x), length: ([x]) => rich(x) ? formulaText(x).length : x?.length || 0,
  substring: ([x, a, b]) => formulaText(x).substring(number(a), b === undefined ? undefined : number(b)),
  contains: ([x, search]) => formulaText(x).includes(formulaText(search)),
  test: ([x, pattern]) => new RegExp(formulaText(pattern)).test(formulaText(x)),
  match: ([x, pattern]) => formulaText(x).match(new RegExp(formulaText(pattern), "g")) || [],
  replace: ([x, pattern, next]) => formulaText(x).replace(new RegExp(formulaText(pattern)), formulaText(next)),
  replaceAll: ([x, pattern, next]) => formulaText(x).replace(new RegExp(formulaText(pattern), "g"), formulaText(next)),
  lower: ([x]) => formulaText(x).toLowerCase(), upper: ([x]) => formulaText(x).toUpperCase(), trim: ([x]) => formulaText(x).trim(),
  repeat: ([x, count]) => formulaText(x).repeat(Math.max(0, Math.trunc(number(count)))),
  link: ([label, href]) => styled(segments(label).map(s => ({ ...s, href: formulaText(href) }))),
  style: ([x, ...styles]) => { for (const style of styles) if (!styleNames.has(style)) throw new Error("未知的文字樣式：" + style); return styled(segments(x).map(s => ({ ...s, styles: [...new Set([...s.styles, ...styles])] }))); },
  unstyle: ([x, ...styles]) => { const next = segments(x).map(s => ({ ...s, styles: styles.length ? s.styles.filter(style => !styles.includes(style)) : [] })); return next.every(s => !s.href && !s.styles.length) ? next.map(s => s.text).join("") : styled(next); },
  format: ([x], env) => isDate(x) ? formatDate(x, isDay(x) ? "MMMM D, YYYY" : "MMMM D, YYYY HH:mm", env) : formulaText(x),
  add: ([a, b]) => binary["+"](a, b), subtract: ([a, b]) => binary["-"](a, b), multiply: ([a, b]) => binary["*"](a, b),
  divide: ([a, b]) => binary["/"](a, b), mod: ([a, b]) => binary["%"](a, b), pow: ([a, b]) => binary["^"](a, b),
  min: values => mathAggregate(values, "min"), max: values => mathAggregate(values, "max"), sum: values => mathAggregate(values, "sum"),
  median: values => mathAggregate(values, "median"), mean: values => mathAggregate(values, "mean"),
  abs: ([x]) => Math.abs(number(x)), round: ([x, digits = 0]) => { const scale = 10 ** number(digits); return Math.round((number(x) + Number.EPSILON) * scale) / scale; },
  ceil: ([x]) => Math.ceil(number(x)), floor: ([x]) => Math.floor(number(x)), sqrt: ([x]) => Math.sqrt(number(x)), cbrt: ([x]) => Math.cbrt(number(x)),
  exp: ([x]) => Math.exp(number(x)), ln: ([x]) => Math.log(number(x)), log10: ([x]) => Math.log10(number(x)), log2: ([x]) => Math.log2(number(x)), sign: ([x]) => Math.sign(number(x)),
  pi: () => Math.PI, e: () => Math.E,
  toNumber: ([x]) => { if (isDate(x)) return +(date(x) || 0); if (x === "" || x == null) return 0; const n = typeof x === "boolean" ? Number(x) : Number.parseFloat(formulaText(x)); if (!Number.isFinite(n)) throw new Error("無法轉換成數字：" + formulaText(x)); return n; },
  now: (_, env) => env.now.toISOString(), today: (_, env) => dayText(civil(env.now, env)),
  minute: ([x], env) => parts(x, env)?.minute ?? "", hour: ([x], env) => parts(x, env)?.hour ?? "",
  day: ([x], env) => { const d = civil(x, env); return d ? d.getUTCDay() || 7 : ""; },
  date: ([x], env) => parts(x, env)?.day ?? "", month: ([x], env) => parts(x, env)?.month ?? "", year: ([x], env) => parts(x, env)?.year ?? "",
  week: ([x], env) => { const d = civil(x, env); if (!d) return ""; d.setUTCHours(0, 0, 0, 0); d.setUTCDate(d.getUTCDate() + 4 - (d.getUTCDay() || 7)); return Math.ceil((((+d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 86400000) + 1) / 7); },
  dateAdd: ([x, n, unit], env) => dateAdd(x, n, unit, env), dateSubtract: ([x, n, unit], env) => dateAdd(x, -number(n), unit, env),
  dateBetween: ([a, b, unit], env) => dateBetween(a, b, unit, env), dateRange: ([a, b]) => ({ start: rawDate(a), end: rawDate(b) }),
  dateStart: ([x]) => rawDate(x), dateEnd: ([x]) => x?.end || rawDate(x), timestamp: ([x]) => date(x)?.valueOf() ?? "",
  fromTimestamp: ([x]) => new Date(Math.trunc(number(x) / 60000) * 60000).toISOString(),
  formatDate: ([x, pattern], env) => formatDate(x, pattern, env),
  parseDate: ([x]) => { const text = formulaText(x); if (!/^\d{4}-\d{2}-\d{2}(?:$|T)/.test(text) || !date(text)) throw new Error("需要 ISO 8601 日期"); if (isDay(text) && dayText(date(text)) !== text) throw new Error("日期無效"); return isDay(text) ? text : date(text).toISOString(); },
  formatNumber: ([x, format = "number", decimals], env) => {
    const style = String(format).toLowerCase(), currency = { dollar: "USD", euro: "EUR", pound: "GBP", yen: "JPY", yuan: "CNY", won: "KRW" }[style] || (/^[a-z]{3}$/i.test(style) ? style.toUpperCase() : "");
    const options = currency ? { style: "currency", currency } : style === "percent" ? { style: "percent" } : style === "compact" ? { notation: "compact" } : {};
    if (decimals !== undefined) options.minimumFractionDigits = options.maximumFractionDigits = number(decimals);
    return new Intl.NumberFormat(env.locale || "en-US", options).format(number(x));
  },
  name: ([x]) => x?.name ?? x?.title ?? "", email: ([x]) => x?.email ?? x?.person?.email ?? "",
  at: ([x, index]) => list(x).at(number(index)), first: ([x]) => list(x)[0], last: ([x]) => list(x).at(-1),
  slice: ([x, a, b]) => typeof x === "string" ? x.slice(a, b) : list(x).slice(a, b), concat: xs => xs.every(Array.isArray) ? xs.flat() : xs.map(formulaText).join(""),
  sort: ([x], env) => list(x).slice().sort((a, b) => compare(a, b, env)), reverse: ([x]) => list(x).slice().reverse(),
  join: ([x, joiner]) => list(x).map(formulaText).join(formulaText(joiner)), split: ([x, separator]) => formulaText(x).split(formulaText(separator)),
  unique: ([x]) => unique(list(x)), includes: ([x, item]) => list(x).some(value => equal(value, item)), flat: ([x]) => list(x).flat(),
  id: ([x], env) => x?.id || x?.noteId || (x === undefined ? env.rowId || "" : ""),
  equal: ([a, b]) => equal(a, b), unequal: ([a, b]) => !equal(a, b),
};
const precedence = { or: 1, "||": 1, and: 2, "&&": 2, "==": 3, "!=": 3, "===": 3, "!==": 3, "<": 4, ">": 4, "<=": 4, ">=": 4, "+": 5, "-": 5, "*": 6, "/": 6, "%": 6, "^": 7, "**": 7 };
const lambdaFunctions = new Set(["map", "filter", "some", "every", "find", "findIndex"]);
const arity = {
  if: [2, 3], ifs: [2], let: [3, 3], lets: [3], and: [2], or: [2], not: [1, 1], prop: [1, 2],
  empty: [1, 1], length: [1, 1], substring: [2, 3], contains: [2, 2], test: [2, 2], match: [2, 2], replace: [3, 3], replaceAll: [3, 3],
  lower: [1, 1], upper: [1, 1], repeat: [2, 2], link: [2, 2], style: [2], unstyle: [1], format: [1, 1],
  add: [2, 2], subtract: [2, 2], multiply: [2, 2], mod: [2, 2], pow: [2, 2], divide: [2, 2], min: [1], max: [1], sum: [1], median: [1], mean: [1],
  abs: [1, 1], round: [1, 2], ceil: [1, 1], floor: [1, 1], sqrt: [1, 1], cbrt: [1, 1], exp: [1, 1], ln: [1, 1], log10: [1, 1], log2: [1, 1], sign: [1, 1], pi: [0, 0], e: [0, 0], toNumber: [1, 1],
  now: [0, 0], today: [0, 0], minute: [1, 1], hour: [1, 1], day: [1, 1], date: [1, 1], week: [1, 1], month: [1, 1], year: [1, 1],
  dateAdd: [3, 3], dateSubtract: [3, 3], dateBetween: [3, 3], dateRange: [2, 2], dateStart: [1, 1], dateEnd: [1, 1], timestamp: [1, 1], fromTimestamp: [1, 1], formatDate: [2, 2], parseDate: [1, 1], formatNumber: [1, 3],
  name: [1, 1], email: [1, 1], at: [2, 2], first: [1, 1], last: [1, 1], slice: [2, 3], concat: [1], sort: [1, 2], reverse: [1, 1], join: [2, 2], split: [2, 2], unique: [1, 1], includes: [2, 2], find: [2, 2], findIndex: [2, 2], filter: [2, 2], some: [2, 2], every: [2, 2], map: [2, 2], flat: [1, 1], id: [0, 1], equal: [2, 2], unequal: [2, 2], trim: [1, 1],
};
function tokenize(source, names = []) {
  // Bare named references may have hyphens or a trailing question mark. Other
  // punctuation belongs to the expression grammar; prop("...") handles any label.
  const labels = [...new Set(names)].filter(name => typeof name === "string" && /[-?]/.test(name) && /^[\p{L}_$][\p{L}\p{N}_$]*(?:[\s-]+[\p{L}\p{N}_$]+)*\??$/u.test(name)).sort((a, b) => b.length - a.length);
  const tokens = []; let i = 0;
  while (i < source.length) {
    const start = i, ch = source[i];
    if (/\s/.test(ch)) { i++; continue; }
    if (source.startsWith("//", i)) { const end = source.indexOf("\n", i); i = end < 0 ? source.length : end; continue; }
    if (source.startsWith("/*", i)) { const end = source.indexOf("*/", i + 2); if (end < 0) throw new Error("註解缺少 */"); i = end + 2; continue; }
    if (ch === '"' || ch === "'") {
      i++; let text = "", closed = false;
      while (i < source.length) {
        const c = source[i++]; if (c === ch) { closed = true; break; }
        if (c !== "\\") { text += c; continue; }
        if (i >= source.length) break;
        const next = source[i++], escape = { n: "\n", r: "\r", t: "\t", b: "\b", f: "\f", v: "\v", "0": "\0" };
        if (next === "u" && /^[a-f\d]{4}$/i.test(source.slice(i, i + 4))) { text += String.fromCharCode(parseInt(source.slice(i, i + 4), 16)); i += 4; }
        else text += escape[next] ?? next;
      }
      if (!closed) throw new Error("文字缺少結尾引號（第 " + (start + 1) + " 字）");
      tokens.push({ type: "value", value: text, start }); continue;
    }
    const label = labels.find(name => source.startsWith(name, i) && !/[\p{L}\p{N}_$]/u.test(source[i + name.length] || ""));
    if (label) { i += label.length; tokens.push({ type: "identifier", value: label, start, end: i }); continue; }
    const numeric = /^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i.exec(source.slice(i));
    if (numeric) { i += numeric[0].length; tokens.push({ type: "value", value: Number(numeric[0]), start }); continue; }
    const identifier = /^[\p{L}_$][\p{L}\p{N}_$]*/u.exec(source.slice(i));
    if (identifier) {
      i += identifier[0].length; const word = identifier[0];
      if (word === "true" || word === "false") tokens.push({ type: "value", value: word === "true", start });
      else tokens.push({ type: "identifier", value: word, start, end: i });
      continue;
    }
    const op = /^(?:===|!==|==|!=|>=|<=|&&|\|\||\*\*|[+*/%^!<>=?:.,()[\]-])/.exec(source.slice(i));
    if (!op) throw new Error("無法辨識第 " + (i + 1) + " 字：" + ch);
    i += op[0].length; tokens.push({ type: "operator", value: op[0], start });
  }
  tokens.push({ type: "end", value: "", start: source.length }); return tokens;
}
function parse(expression, names) {
  const tokens = tokenize(expression, names); let index = 0;
  const peek = () => tokens[index], take = () => tokens[index++];
  const at = value => peek().type === "operator" && peek().value === value;
  const expect = value => { const token = take(); if (token.type !== "operator" || token.value !== value) throw new Error("第 " + (token.start + 1) + " 字需要 " + value); };
  function identifier(token) {
    let name = token.value;
    // Visible property labels can contain spaces; operators retain their meaning.
    while (peek().type === "identifier" && !["and", "or", "not"].includes(peek().value) && !["and", "or", "not"].includes(name)) name += " " + take().value;
    return { type: "variable", name };
  }
  function expressionAt(min = 0) {
    const token = take(); let node;
    if (token.type === "value") node = { type: "literal", value: token.value };
    else if (["!", "-", "+"].includes(token.value) || token.value === "not" && !at("(")) node = { type: "unary", op: token.value, value: expressionAt(7) };
    else if (token.value === "(") { node = expressionAt(); expect(")"); }
    else if (token.value === "[") {
      const values = []; if (!at("]")) { do { values.push(expressionAt()); if (!at(",")) break; take(); } while (!at("]")); }
      expect("]"); node = { type: "array", values };
    } else if (token.type === "identifier") node = identifier(token);
    else throw new Error("第 " + (token.start + 1) + " 字需要值或欄位");
    while (true) {
      const next = peek();
      if (at("(")) {
        take(); const args = []; if (!at(")")) { do { args.push(expressionAt()); if (!at(",")) break; take(); } while (true); }
        expect(")");
        const name = node.type === "variable" ? node.name : node.type === "member" ? node.name : "";
        if (!Object.hasOwn(arity, name)) throw new Error("未知的公式函式：" + name);
        const receiver = node.type === "member" ? node.object : null, count = args.length + (receiver ? 1 : 0), [least, most = Infinity] = arity[name];
        if (name === "prop" && args.length !== 1) throw new Error("prop 需要 1 個欄位名稱參數");
        if (count < least || count > most) throw new Error(name + " 需要 " + (least === most ? least : least + "–" + (most === Infinity ? "多個" : most)) + " 個參數");
        node = { type: "call", name, args: receiver ? [receiver, ...args] : args, member: Boolean(receiver) }; continue;
      }
      if (at(".")) {
        take(); const name = take(); if (name.type !== "identifier") throw new Error(". 後需要欄位或函式名稱");
        const member = identifier(name); node = { type: "member", object: node, name: member.name }; continue;
      }
      if (at("[")) { take(); const key = expressionAt(); expect("]"); node = { type: "index", object: node, key }; continue; }
      if (at("?") && min === 0) { take(); const yes = expressionAt(); expect(":"); const no = expressionAt(); node = { type: "conditional", condition: node, yes, no }; continue; }
      const rank = next.type === "operator" || next.type === "identifier" && ["and", "or"].includes(next.value) ? precedence[next.value] : undefined; if (!rank || rank < min) break;
      take(); const right = expressionAt(rank + (["^", "**"].includes(next.value) ? 0 : 1)); node = { type: "binary", op: next.value, left: node, right };
    }
    return node;
  }
  const root = expressionAt(); if (peek().type !== "end") throw new Error("第 " + (peek().start + 1) + " 字出現多餘的 " + peek().value);
  return root;
}
function member(value, field) {
  checked(value);
  if (field === "‣") throw new Error("來源未提供關聯欄位名稱");
  if (typeof value?.get === "function") return value.get(field);
  if (field === "length" && (typeof value === "string" || Array.isArray(value) || rich(value))) return calls.length([value]);
  if (value && typeof value === "object" && Object.hasOwn(value, field) && typeof value[field] !== "function") return value[field];
  throw new Error("找不到欄位：" + field);
}
function run(node, env) {
  switch (node.type) {
    case "literal": return node.value;
    case "array": return node.values.map(n => run(n, env));
    case "variable": {
      if (Object.hasOwn(env.variables || {}, node.name)) return env.variables[node.name];
      const aliases = Object.keys(env.variables || {}).filter(name => name.toLocaleLowerCase() === node.name.toLocaleLowerCase());
      if (aliases.length === 1) return env.variables[aliases[0]];
      if (node.name === "current" || node.name === "index") { if (Object.hasOwn(env, node.name)) return env[node.name]; throw new Error(node.name + " 只能用在清單函式內"); }
      return checked(env.get(node.name));
    }
    case "unary": { const value = run(node.value, env); return node.op === "!" || node.op === "not" ? !truth(value) : node.op === "-" ? -number(value) : number(value); }
    case "binary": {
      const a = checked(run(node.left, env));
      if (node.op === "and" || node.op === "&&") return truth(a) && truth(checked(run(node.right, env)));
      if (node.op === "or" || node.op === "||") return truth(a) || truth(checked(run(node.right, env)));
      const b = checked(run(node.right, env)); return binary[node.op](a, b, env);
    }
    case "conditional": return run(truth(checked(run(node.condition, env))) ? node.yes : node.no, env);
    case "member": return member(run(node.object, env), node.name);
    case "index": { const object = run(node.object, env), key = run(node.key, env); return typeof key === "number" && (Array.isArray(object) || typeof object === "string") ? object.at(key) ?? "" : member(object, key); }
    case "call": {
      const { name, args } = node;
      if (name === "prop") return checked(node.member ? member(run(args[0], env), run(args[1], env)) : env.get(run(args[0], env)));
      if (name === "let" || name === "lets") {
        if (args.length % 2 !== 1) throw new Error(name + " 需要成對的變數和值，最後接結果公式");
        const scoped = { ...env, variables: { ...env.variables } };
        for (let i = 0; i < args.length - 1; i += 2) { if (args[i].type !== "variable") throw new Error("變數名稱不可包含運算式"); scoped.variables[args[i].name] = run(args[i + 1], scoped); }
        return run(args.at(-1), scoped);
      }
      if (name === "if" || name === "ifs") {
        for (let i = 0; i < args.length; i += 2) { if (i === args.length - 1) return run(args[i], env); if (truth(checked(run(args[i], env)))) return run(args[i + 1], env); }
        return "";
      }
      if (name === "and") return args.every(arg => truth(checked(run(arg, env))));
      if (name === "or") return args.some(arg => truth(checked(run(arg, env))));
      if (name === "not") return !truth(checked(run(args[0], env)));
      if (lambdaFunctions.has(name)) return list(checked(run(args[0], env)))[name]((current, index) => {
        const result = checked(run(args[1], { ...env, current, index })); return name === "map" ? result : truth(result);
      }) ?? "";
      if (name === "sort" && args.length === 2) return list(run(args[0], env)).map((current, index) => ({ current, key: run(args[1], { ...env, current, index }) })).sort((a, b) => compare(a.key, b.key, env)).map(item => item.current);
      const result = calls[name](args.map(arg => checked(run(arg, env))), env);
      if (typeof result === "number" && !Number.isFinite(result)) throw new Error(name + " 的計算結果不是有效數字");
      return result;
    }
  }
  throw new Error("公式語法錯誤");
}
export function compileFormula(expression, names = []) {
  const cacheKey = JSON.stringify([expression, names]);
  if (cache.has(cacheKey)) return cache.get(cacheKey);
  const parsed = parse(String(expression), names);
  const evaluate = environment => {
    const env = { now: new Date(), get: name => { throw new Error("找不到公式欄位：" + name); }, ...environment };
    const result = run(parsed, env);
    if (typeof result === "number" && !Number.isFinite(result)) throw new Error("計算結果不是有效數字");
    return result;
  };
  cache.set(cacheKey, evaluate); return evaluate;
}
export function evaluateDatabaseFormula(expression, context = {}) {
  const names = [...(context.symbols || []), ...(context.properties || []).map(field => field.name), ...Object.keys(context.variables || {})];
  return compileFormula(expression, names)(context);
}
export function formulaIssue(expression, names = []) {
  if (!expression) return "請輸入公式";
  try { compileFormula(expression, names); return ""; } catch (error) { return error.message; }
}
export const formulaFunctionNames = Object.keys(arity);
