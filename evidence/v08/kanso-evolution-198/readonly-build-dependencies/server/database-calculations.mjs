import { compileFormula, evaluateDatabaseFormula, formulaIssue, formulaText } from "./formula-engine.mjs";
import { matchesLocalDatabaseFilter } from "./database-view-filter.mjs";
import { filterProperty } from "./database-filter-tree.mjs";
export { evaluateDatabaseFormula, formulaIssue, formulaText } from "./formula-engine.mjs";

const many = (v) => Array.isArray(v) ? v : v === null || v === undefined || v === "" ? [] : [v];
const propertyOf = (properties, name) => properties.find((p) => p.id === name || p.name === name || p.sourcePropertyUrl === name || p.aliases?.includes(name));
const timeValue = (value) => Array.isArray(value) && value.length === 1 ? timeValue(value[0]) : value?.start ?? value;
const asDate = (value) => {
  value = timeValue(value);
  if (value instanceof Date) return value;
  if (typeof value !== "string" || !value) return null;
  const m = /^(\d{4})-(\d\d)-(\d\d)$/.exec(value);
  const d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date(value);
  return Number.isNaN(d.getTime()) ? null : d;
};
const entityKey = (value) => {
  const id = typeof value === "object" && value ? value.id || value.url : value;
  const uuid = typeof id === "string" && id.match(/[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}|[a-f\d]{32}/i);
  return uuid ? uuid[0].replaceAll("-", "").toLowerCase() : id;
};
export function mergeRelationSelection(field, stored, selected, previous, archived = []) {
  const original = many(stored), next = many(selected);
  let before = many(previous);
  if (previous === undefined) {
    const hidden = new Set(archived.map(entityKey));
    before = original.filter((id) => !hidden.has(entityKey(id)));
  }
  const same = (a, b) => a.length === b.length && a.every((id, index) => entityKey(id) === entityKey(b[index]));
  const multiple = field.multiple ?? (Array.isArray(stored) || Array.isArray(selected));
  if (!multiple) return Array.isArray(selected) ? next.slice(0, 1) : next[0] ?? "";
  if (same(before, next)) return stored ?? selected;
  if (!multiple || same(before, original)) return selected;

  // The picker edits the links it displayed. Keep other links already stored on this row.
  const priorIds = new Set(before.map(entityKey)), nextIds = new Set(next.map(entityKey));
  const merged = original.filter((id) => !priorIds.has(entityKey(id)) || nextIds.has(entityKey(id)));
  const known = new Set([...before, ...merged].map(entityKey));
  for (const id of next) {
    const key = entityKey(id);
    if (!known.has(key)) {
      known.add(key);
      merged.push(id);
    }
  }
  return merged;
}

const groupKey = (value) => String(value || "").trim().toLowerCase().replaceAll(/[-\s]+/g, "_");

const dateText = (date) => date.toISOString().slice(0, 10);
const civilFormats = new Map();
function civilDate(value, env) {
  value = timeValue(value);
  const cached = env.civilDates?.get(value);
  if (cached) return cached;
  if (typeof value === "string" && /^\d{4}-\d\d-\d\d$/.test(value)) {
    const day = new Date(value + "T00:00:00Z");
    if (!Number.isFinite(day.valueOf()) || dateText(day) !== value) return null;
    env.civilDates?.set(value, day);
    return day;
  }
  const instant = asDate(value);
  if (!instant) return null;
  const zone = env.timeZone || env.currentUser?.timeZone || "Asia/Taipei";
  if (!civilFormats.has(zone))
    civilFormats.set(zone, new Intl.DateTimeFormat("en-US", { timeZone: zone, year: "numeric", month: "2-digit", day: "2-digit" }));
  const parts = Object.fromEntries(civilFormats.get(zone).formatToParts(instant).map((p) => [p.type, p.value]));
  const day = new Date(Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day)));
  env.civilDates?.set(value, day);
  return day;
}
export function databaseDay(value, context = {}) {
  const day = civilDate(value, context);
  return day ? dateText(day) : "";
}
const formatValue = formulaText;

export function matchesDatabaseView(row, view, properties, context = {}) {
  if (!view?.advancedFilter && !view?.simpleFilters?.length) return true;
  let now;
  const today = () => now ||= civilDate(context.now || new Date(), context);
  const offsetDay = (offset) => { const date = new Date(today()); date.setUTCDate(date.getUTCDate() + offset); return date; };
  const relativeDay = (v) => {
    const days = { today: 0, tomorrow: 1, yesterday: -1, one_week_ago: -7, one_week_from_now: 7 };
    return Object.hasOwn(days, v) ? offsetDay(days[v]) : civilDate(v, context);
  };
  function offsetPeriod(count, unit) {
    if (unit !== "month" && unit !== "year") return offsetDay(count * (unit === "week" ? 7 : 1));
    const date = new Date(today()), day = date.getUTCDate();
    date.setUTCDate(1); date.setUTCMonth(date.getUTCMonth() + count * (unit === "year" ? 12 : 1));
    const end = new Date(date); end.setUTCMonth(end.getUTCMonth()+1); end.setUTCDate(0);
    date.setUTCDate(Math.min(day,end.getUTCDate())); return date;
  }
  const empty = value => !many(value).length || value?.start === "" || value?.type === "formula_error";
  function matches(filter, override) {
    if (!filter) return null;
    if (filter.filter) return matches(filter.filter, override);
    if (Array.isArray(filter.filters)) {
      const results = filter.filters.map(f=>matches(f,override)).filter(value=>value!==null);
      if (!results.length) return null;
      return filter.operator === "or" ? results.some(Boolean) : results.every(Boolean);
    }
    const prop = filterProperty(properties, filter.property);
    if (!prop) return null;
    let actual = override === undefined ? row[prop.id] : override;
    if (filter.datePart === "end" && actual && typeof actual === "object" && !Array.isArray(actual)) actual = actual.end || actual.start || "";
    if (filter.resultFilter) {
      const list = many(actual), results = (list.length ? list : [""]).map(item=>matches(filter.resultFilter,item)).filter(value=>value!==null);
      return results.length ? filter.operator === "any" ? results.some(Boolean) : results.every(Boolean) : null;
    }
    if (filter.type === "local") {
      if (!["is_empty","is_not_empty"].includes(filter.operator) && (filter.value == null || String(filter.value).trim() === "")) return null;
      const label = override === undefined && filter.datePart !== "end" ? context.filterLabel?.(actual,prop) ?? formulaText(actual) : formulaText(actual);
      return matchesLocalDatabaseFilter({...row,[prop.id]:actual},prop,filter.operator,filter.value,label,context);
    }
    if (filter.operator === "is_empty") return empty(actual);
    if (filter.operator === "is_not_empty") return !empty(actual);
    const choices = many(filter.value).filter(item=>item?.value !== undefined && item?.value !== null && item?.value !== "");
    if (!choices.length) return null;
    const values = many(actual);
    const evaluate = (choice) => {
      const wanted = choice.value;
      switch (filter.operator) {
        case "status_is":
        case "status_is_not": {
          const equal = choice.type === "is_group" ? (prop.groups?.[groupKey(wanted)] || []).some(option=>(option.name ?? option) === actual) : actual === wanted;
          return filter.operator === "status_is" ? equal : !equal;
        }
        case "checkbox_is": return Boolean(actual) === wanted;
        case "checkbox_is_not": return Boolean(actual) !== wanted;
        case "enum_is_not": return actual !== wanted;
        case "enum_does_not_contain": return !values.includes(wanted);
        case "number_equals": case "number_not_equals": case "number_greater_than": case "number_greater_than_or_equal_to": case "number_less_than": case "number_less_than_or_equal_to": {
          const a=Number(actual), b=Number(wanted);
          if (empty(actual) || !Number.isFinite(a) || !Number.isFinite(b)) return filter.operator==="number_not_equals";
          return ({number_equals:a===b,number_not_equals:a!==b,number_greater_than:a>b,number_greater_than_or_equal_to:a>=b,number_less_than:a<b,number_less_than_or_equal_to:a<=b})[filter.operator];
        }
        case "relation_contains": return values.some(v=>entityKey(v)===entityKey(wanted));
        case "relation_does_not_contain": return !values.some(v=>entityKey(v)===entityKey(wanted));
        case "enum_is": return actual === wanted;
        case "enum_contains": return values.includes(wanted);
        case "string_contains": case "string_does_not_contain": case "string_is": case "string_is_not": case "string_starts_with": case "string_ends_with": {
          const a=formulaText(actual).toLocaleLowerCase(), b=String(wanted).toLocaleLowerCase();
          return ({string_contains:a.includes(b),string_does_not_contain:!a.includes(b),string_is:a===b,string_is_not:a!==b,string_starts_with:a.startsWith(b),string_ends_with:a.endsWith(b)})[filter.operator];
        }
        case "person_contains": case "person_does_not_contain": {
          const user = wanted === "me" ? context.currentUser || view.currentUser : wanted;
          const ids = many(user).flatMap(p=>typeof p==="object"?[p.id,p.name,p.url]:[p]).filter(Boolean).map(entityKey);
          const equal = ids.length > 0 && values.some(p=>(typeof p==="object"?[p.id,p.name,p.url]:[p]).some(id=>ids.includes(entityKey(id))));
          return filter.operator==="person_contains"?equal:!equal;
        }
        case "date_is": case "date_is_not": case "date_is_before": case "date_is_after": case "date_is_on_or_before": case "date_is_on_or_after": {
          const day = civilDate(actual, context), target = relativeDay(wanted);
          if (!day || !target) return false;
          return ({date_is:+day===+target,date_is_not:+day!==+target,date_is_before:day<target,date_is_after:day>target,date_is_on_or_before:day<=target,date_is_on_or_after:day>=target})[filter.operator];
        }
        case "date_is_relative_to":
        case "date_is_within": {
          const day = civilDate(actual, context);
          if (!day) return false;
          if (wanted?.type === "daterange") {
            const start = civilDate(wanted.start_date, context), end = civilDate(wanted.end_date || wanted.start_date, context);
            return !!(start && end) && day >= start && day <= end;
          }
          const preset = /^the_(past|next)_(day|week|month|year)$/.exec(String(wanted));
          const count = Number(choice.count ?? 1);
          if (!Number.isFinite(count) || count < 0) return false;
          const bound = offsetPeriod((choice.direction === "future" || preset?.[1]==="next" ? 1 : -1)*count, preset?.[2] || choice.unit || "day");
          return +day >= Math.min(+today(), +bound) && +day <= Math.max(+today(), +bound);
        }
        default: return true;
      }
    };
    const negative = /(?:_is_not|_not_equals|_does_not_contain)$/.test(filter.operator);
    return negative ? choices.every(evaluate) : choices.some(evaluate);
  }
  return matches(view?.advancedFilter) !== false && (view?.simpleFilters || []).every(filter=>matches(filter)!==false);
}

export function databaseDependencies(properties) {
  return [...new Set(properties.filter((p) => p.type === "relation" && p.targetDatabaseId).map((p) => p.targetDatabaseId))];
}

export function withSourceEditTimes(properties, rows, times) {
  if (!times || !Object.keys(times).length) return rows;
  const fields = properties.filter((field) => field.type === "last_edited_time");
  return rows.map((row) => {
    const source = times[row.id];
    if (!source) return row;
    const copy = { ...row };
    for (const field of fields) {
      if (!row[field.id] || Date.parse(source) > Date.parse(row[field.id])) copy[field.id] = source;
    }
    return copy;
  });
}

export function computeDatabaseRows(properties, rows, context = {}) {
  rows = withSourceEditTimes(properties, rows, context.sourceEditTimes);
  const now = context.now || new Date();
  const evaluation = { now, nowText: now.toISOString(), timeZone: context.timeZone, locale: context.locale, currentUser: context.currentUser, civilDates: new Map(), dateFormats: new Map(), formattedDates: new Map() };
  const symbols = [...properties, ...(context.databases instanceof Map ? [...context.databases.values()] : Object.values(context.databases || {})).flatMap(data => data.properties || [])].map(field => field.name);
  const fieldLookups = new Map();
  const resolveProperty = (fields, name) => {
    let lookup = fieldLookups.get(fields);
    if (!lookup) { lookup = new Map(); fieldLookups.set(fields, lookup); }
    if (!lookup.has(name)) lookup.set(name, propertyOf(fields, name));
    return lookup.get(name);
  };
  const archived = new Map();
  function archivedRelations(field) {
    const id = field.targetDatabaseId;
    if (!archived.has(id)) {
      const target = context.databases?.get?.(id) || context.databases?.[id];
      archived.set(id, new Set((target?.trashedRecordIds || []).map(entityKey)));
    }
    return archived.get(id);
  }
  const indexes = new Map();
  function database(id) {
    if (!indexes.has(id)) {
      const data = context.databases?.get?.(id) || context.databases?.[id];
      if (!data) return;
      const byId = new Map();
      for (const row of data.rows || []) {
        for (const key of [row.id, row.noteId, row.note_id, row.legacyNoteId]) if (key) byId.set(entityKey(key), row);
      }
      indexes.set(id, { properties: data.properties || [], byId });
    }
    return indexes.get(id);
  }
  const result = new Map(), active = new Map();
  function value(fields, row, field) {
    if (!field) return;
    const current = row[field.id];
    if (!["formula", "rollup"].includes(field.type)) {
      if (field.type === "relation" && current != null) {
        const removed = archivedRelations(field);
        if (removed.size) return Array.isArray(current)
          ? current.filter((id) => !removed.has(entityKey(id))) : removed.has(entityKey(current)) ? "" : current;
      }
      if (current != null) return current;
      if (field.type === "checkbox") return false;
      return ["relation", "multi_select", "people", "files"].includes(field.type) ? [] : "";
    }
    // Notion exports can provide real formula results without the source formula.
    // Preserve those imported snapshots; an explicit empty expression is still an error.
    if (field.type === "formula" && field.expression == null && typeof field.formula !== "string" &&
      (field.sourcePropertyUrl || field.codeUrl) && Object.hasOwn(row, field.id)) return current;
    let computed = result.get(row);
    if (!computed) result.set(row, computed = new Map());
    if (computed.has(field.id)) return computed.get(field.id);
    let stack = active.get(row);
    if (!stack) active.set(row, stack = new Set());
    if (stack.has(field.id)) throw new Error("公式循環參照：" + (field.name || field.id));
    stack.add(field.id);
    let resolved;
    try {
      if (field.type === "formula") {
        const expression = field.expression ?? (typeof field.formula === "string" ? field.formula : "");
        if (!expression.trim()) throw new Error("請編輯此欄位的公式");
        const read = (fields, row, name) => {
          const source = resolveProperty(fields, name);
          if (!source) throw new Error("找不到公式欄位：" + name);
          const result = value(fields, row, source);
          if (result?.type === "formula_error") throw new Error(result.message);
          if (source.type === "unique_id") return result === "" || result == null ? "" : (source.prefix ? source.prefix + "-" : "") + (typeof result === "object" ? result.number : result);
          if (source.type !== "relation") return result;
          const data = database(source.targetDatabaseId);
          return many(result).flatMap((id) => {
            const linked = data?.byId.get(entityKey(id));
            if (!linked && (data || source.relationUrls?.[entityKey(id)])) return [];
            const name = linked?.title || source.relationLabels?.[entityKey(id)] || (typeof id === "object" && (id.name || id.title));
            if (!name && !linked) throw new Error("尚未載入關聯頁：" + entityKey(id));
            return [{ id: entityKey(id), name: name || "未命名", type: "page", noteId: linked?.noteId || linked?.note_id,
              get: fieldName => linked ? read(data.properties, linked, fieldName) : undefined }];
          });
        };
        resolved = compileFormula(expression, symbols)({ ...evaluation, rowId: row.noteId || row.note_id || row.id, get: name => read(fields, row, name) });
      } else {
        const relation = resolveProperty(fields, field.relationProperty || field.relationPropertyName || field.relationPropertyId || field.relationPropertyUrl);
        if (!relation || relation.type !== "relation") throw new Error("請選擇彙總的關聯欄位");
        const ids = many(value(fields, row, relation)).filter(Boolean);
        const data = database(relation.targetDatabaseId);
        if ((field.aggregation === "count" || field.aggregation === "count_all") && !field.targetProperty && !field.targetPropertyId && !field.targetPropertyName && !field.targetPropertyUrl) resolved = ids.length;
        else {
          if (!data && ids.length) throw new Error("尚未載入彙總資料庫");
          const target = resolveProperty(data?.properties || [], field.targetProperty || field.targetPropertyName || field.targetPropertyId || field.targetPropertyUrl);
          if (!target) throw new Error("請選擇彙總的目標欄位");
          if (target.type === "rollup") throw new Error("請選擇彙總以外的欄位");
          const pageValues = ids.flatMap(id => {
            const linked = data.byId.get(entityKey(id));
            return linked ? [value(data.properties, linked, target)] : [];
          });
          resolved = aggregateRollup(field.aggregation || "show_original", pageValues, target);
        }
      }
    } catch (error) {
      resolved = { type: "formula_error", message: error.message };
      context.onIssue?.(field, error.message, row);
    }
    stack.delete(field.id);
    computed.set(field.id, resolved);
    return resolved;
  }
  const calculated = properties.filter((p) => p.type === "formula" || p.type === "rollup" ||
    (p.type === "relation" && archivedRelations(p).size));
  if (!calculated.length) return rows;
  return rows.map((row) => {
    const copy = { ...row };
    for (const p of calculated) copy[p.id] = value(properties, row, p);
    return copy;
  });
}

export const rollupAggregations = {
  show_original: "原始值", show_unique: "不重複的值", count: "全部數量", count_values: "值的數量", unique: "不重複值的數量",
  count_empty: "空白數量", count_not_empty: "非空白數量", percent_empty: "空白比例", percent_not_empty: "非空白比例",
  sum: "總和", average: "平均", median: "中位數", min: "最小值", max: "最大值", range: "範圍",
  earliest_date: "最早日期", latest_date: "最近日期", date_range: "日期範圍",
};
const numericRollups = new Set(["sum", "average", "median", "min", "max", "range"]);
const dateRollups = new Set(["earliest_date", "latest_date", "date_range"]);
export function availableRollupAggregations(property) {
  const type = property?.type === "formula" ? property.resultType : property?.type;
  if (property?.type === "formula" && (!type || type === "auto")) return Object.entries(rollupAggregations);
  return Object.entries(rollupAggregations).filter(([id]) => numericRollups.has(id) ? type === "number" : dateRollups.has(id) ? ["date", "created_time", "last_edited_time"].includes(type) : true);
}
export function aggregateRollup(kind, pages, target) {
  kind = ({ count_all: "count", count_unique_values: "unique", count_unique: "unique", show_unique_values: "show_unique", count_non_empty: "count_not_empty", percent_non_empty: "percent_not_empty", avg: "average" })[kind] || kind;
  for (const value of pages.flat()) if (value?.type === "formula_error") throw new Error(value.message);
  const absent = value => value == null || value === "" || Array.isArray(value) && !value.length || value?.start === "";
  const values = pages.flatMap(many), nonempty = values.filter(value => !absent(value));
  const distinct = [...new Map(nonempty.map(value => [typeof value === "object" ? value.id || JSON.stringify(value) : typeof value + ":" + value, value])).values()];
  const missing = pages.filter(absent).length;
  if (kind === "show_original") return values;
  if (kind === "show_unique") return distinct;
  if (kind === "count") return pages.length;
  if (kind === "count_values") return nonempty.length;
  if (kind === "unique") return distinct.length;
  if (kind === "count_empty") return missing;
  if (kind === "count_not_empty") return pages.length - missing;
  if (kind === "percent_empty") return pages.length ? missing / pages.length : 0;
  if (kind === "percent_not_empty") return pages.length ? (pages.length - missing) / pages.length : 0;
  if (numericRollups.has(kind)) {
    if (!["number", "formula"].includes(target.type)) throw new Error("這個彙總計算需要數字欄位");
    const numbers = nonempty.map(value => typeof value === "number" ? value : Number(value));
    if (numbers.some(value => !Number.isFinite(value))) throw new Error("彙總欄位包含非數字值");
    if (!numbers.length) return kind === "sum" ? 0 : "";
    if (kind === "sum") return numbers.reduce((a, b) => a + b, 0);
    if (kind === "average") return numbers.reduce((a, b) => a + b, 0) / numbers.length;
    if (kind === "min") return Math.min(...numbers);
    if (kind === "max") return Math.max(...numbers);
    if (kind === "range") return Math.max(...numbers) - Math.min(...numbers);
    numbers.sort((a, b) => a - b); const mid = numbers.length >> 1;
    return numbers.length % 2 ? numbers[mid] : (numbers[mid - 1] + numbers[mid]) / 2;
  }
  if (dateRollups.has(kind)) {
    if (!["date", "created_time", "last_edited_time", "formula"].includes(target.type)) throw new Error("這個彙總計算需要日期欄位");
    const dates = nonempty.map(timeValue).filter(value => asDate(value)).sort((a, b) => +asDate(a) - +asDate(b));
    if (!dates.length) return "";
    if (kind === "earliest_date") return dates[0];
    if (kind === "latest_date") return dates.at(-1);
    const ends = nonempty.map(value => value?.end || timeValue(value)).filter(value => asDate(value)).sort((a, b) => +asDate(a) - +asDate(b));
    return { start: dates[0], end: ends.at(-1) };
  }
  throw new Error("未知的彙總計算：" + kind);
}
