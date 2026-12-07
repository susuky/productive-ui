const equal = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const object = value => value && typeof value === "object" && !Array.isArray(value);

// Only fields changed from the editor's original value take part in a save.
// The server runs this immediately before its Yjs transaction so two requests
// cannot both replace the same stale whole-property object.
export function mergeDatabaseProperty(base, local, current) {
  const conflicts = [];
  if (!local) return !current || equal(base, current)
    ? { property: null, conflicts }
    : { property: null, conflicts: [{ path: [], base, local: null, current, deleteRequested: true }] };
  if (!current && base) return { property: local, conflicts: [{ path: [], base, local, current: null, deleted: true }] };
  if (!current) return { property: local, conflicts };
  function merge(before, mine, theirs, path) {
    if (equal(mine, theirs) || equal(theirs, before)) return mine;
    if (equal(mine, before)) return theirs;
    if (object(mine) && object(theirs) && (object(before) || before == null)) {
      const result = {};
      for (const key of new Set([...Object.keys(before || {}), ...Object.keys(mine), ...Object.keys(theirs)])) {
        if (!path.length && key === "aliases") continue;
        const value = merge(before?.[key], mine[key], theirs[key], [...path, key]);
        if (value !== undefined) result[key] = value;
      }
      return result;
    }
    conflicts.push({ path, base: before, local: mine, current: theirs });
    return mine;
  }
  const property = structuredClone(merge(base, local, current, []));
  const aliases = [...new Set([...(base?.aliases || []), ...(current.aliases || []), ...(local.aliases || []),
    ...[base?.name, current.name].filter(name => name && name !== property.name)])].filter(name => name !== property.name);
  if (aliases.length) property.aliases = aliases;
  else delete property.aliases;
  return { property, conflicts };
}

export function resolveDatabaseProperty(property, conflicts, choices) {
  let result = structuredClone(property);
  for (const [index, conflict] of conflicts.entries()) {
    const value = choices[index] === "current" ? conflict.current : conflict.local;
    if (!conflict.path.length) { result = structuredClone(value); continue; }
    let parent = result;
    for (const key of conflict.path.slice(0, -1)) parent = parent[key] ||= {};
    const key = conflict.path.at(-1);
    if (value === undefined) delete parent[key]; else parent[key] = structuredClone(value);
  }
  return result;
}
