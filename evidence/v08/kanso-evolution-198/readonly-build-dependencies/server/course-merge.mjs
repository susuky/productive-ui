const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const object = value => value !== null && typeof value === "object" && !Array.isArray(value);
const derived = new Set(["searchText", "imageCount", "updated"]);
const pointer = key => String(key).replaceAll("~", "~0").replaceAll("/", "~1");

function textChange(base, value) {
  let start = 0, before = base.length, after = value.length;
  while (start < before && start < after && base[start] === value[start]) start++;
  while (before > start && after > start && base[before - 1] === value[after - 1]) { before--; after--; }
  return { start, end: before, text: value.slice(start, after) };
}
function mergeText(base, mine, theirs) {
  const a = textChange(base, mine), b = textChange(base, theirs);
  const overlap = a.start === b.start || (a.start < b.end && b.start < a.end);
  if (overlap) return null;
  let value = base;
  for (const change of [a, b].sort((left, right) => right.start - left.start))
    value = value.slice(0, change.start) + change.text + value.slice(change.end);
  return value;
}

/** Merge edits against the exact material the editor opened. Conflicts keep both values. */
export function mergeCourseContent(baseContent, mineContent, currentContent, choices = {}) {
  const conflicts = [];
  const conflict = (base, mine, theirs, path) => {
    if (choices[path] === "theirs") return theirs;
    if (choices[path] === "mine") return mine;
    conflicts.push({ path: path || "/", base, mine, theirs });
    return mine;
  };
  function merge(base, mine, theirs, path = "") {
    if (equal(mine, theirs) || equal(base, theirs)) return mine;
    if (equal(base, mine)) return theirs;
    if (object(base) && object(mine) && object(theirs)) {
      const result = {};
      for (const key of new Set([...Object.keys(theirs), ...Object.keys(mine), ...Object.keys(base)])) {
        const value = !path && derived.has(key) ? (theirs[key] ?? mine[key]) : merge(base[key], mine[key], theirs[key], path + "/" + pointer(key));
        if (value !== undefined) result[key] = value;
      }
      return result;
    }
    if (Array.isArray(base) && Array.isArray(mine) && Array.isArray(theirs)) {
      const keyed = [base, mine, theirs].every(items => items.every(item => object(item) && typeof item.id === "string") && new Set(items.map(item => item.id)).size === items.length);
      if (keyed) {
        const ids = items => items.map(item => item.id);
        const before = ids(base), left = ids(mine), right = ids(theirs);
        const shared = before.filter(id => left.includes(id) && right.includes(id));
        const leftOrder = left.filter(id => shared.includes(id)), rightOrder = right.filter(id => shared.includes(id));
        let primary = equal(leftOrder, shared) ? right : left;
        if (!equal(leftOrder, shared) && !equal(rightOrder, shared) && !equal(leftOrder, rightOrder))
          primary = conflict(before, left, right, path + "/@order");
        const order = [...primary];
        for (const list of [right, left]) for (let index = 0; index < list.length; index++) {
          const id = list[index];
          if (order.includes(id)) continue;
          const previous = list.slice(0, index).reverse().find(value => order.includes(value));
          order.splice(previous === undefined ? 0 : order.indexOf(previous) + 1, 0, id);
        }
        const maps = [base, mine, theirs].map(items => new Map(items.map(item => [item.id, item])));
        return order.map(id => merge(maps[0].get(id), maps[1].get(id), maps[2].get(id), path + "/" + pointer(id))).filter(item => item !== undefined);
      }
      if (base.length === mine.length && base.length === theirs.length) {
        const reordered = items => {
          if (items.some((item,index) => !equal(item,base[index]) && base.some((old,at) => at !== index && equal(old,item)))) return true;
          for (const key of ["id","heading","title","name","videoId","lessonId"]) {
            const before = base.map(item => object(item) ? item[key] : undefined), after = items.map(item => object(item) ? item[key] : undefined);
            if (before.every(value => typeof value === "string" && value) && new Set(before).size === before.length &&
                after.every(value => before.includes(value)) && new Set(after).size === after.length && !equal(before,after)) return true;
          }
          return false;
        };
        if (reordered(mine) || reordered(theirs)) return conflict(base,mine,theirs,path);
        return base.map((item, index) => merge(item, mine[index], theirs[index], path + "/" + index));
      }
    }
    if (typeof base === "string" && typeof mine === "string" && typeof theirs === "string" && (!path || /\/(?:html|body|content|markdown|text|\d+)$/.test(path))) {
      const text = mergeText(base, mine, theirs);
      if (text !== null) return text;
    }
    return conflict(base, mine, theirs, path);
  }
  let base, mine, theirs, json = true;
  try { base = JSON.parse(baseContent); mine = JSON.parse(mineContent); theirs = JSON.parse(currentContent); }
  catch { base = baseContent; mine = mineContent; theirs = currentContent; json = false; }
  const value = merge(base, mine, theirs);
  return { content: equal(value, theirs) ? currentContent : json ? JSON.stringify(value, null, 2) : value, conflicts };
}
