import { selectAll, compile } from "css-select";

const children = node => node.childNodes || [];
const adapter = {
  isTag: node => Boolean(node.tagName),
  getName: node => node.tagName,
  getParent: node => node.parentNode || null,
  getSiblings: node => node.parentNode ? children(node.parentNode) : [node],
  getChildren: children,
  getAttributeValue: (node, name) => node.attrs?.find(attr => attr.name === name)?.value,
  hasAttrib: (node, name) => node.attrs?.some(attr => attr.name === name),
  getText: node => node.nodeName === "#text" ? node.value : children(node).map(adapter.getText).join(""),
  removeSubsets(nodes) {
    const roots = new Set(nodes);
    return [...roots].filter(node => {
      for (let parent = node.parentNode; parent; parent = parent.parentNode)
        if (roots.has(parent)) return false;
      return true;
    });
  },
};

const selectorResults = new WeakMap();
export function sourceSelector(entries) {
  let document = entries[0]?.node;
  while (document?.parentNode) document = document.parentNode;
  const matches = document && selectorResults.get(document) || new Map();
  if (document) selectorResults.set(document, matches);
  return (value, scope = document) => {
    if (scope !== document) {
      try { return selectAll(value, scope, {adapter, context:[scope]}); } catch { return []; }
    }
    if (!matches.has(value)) {
      try { matches.set(value, selectAll(value, document, { adapter })); }
      catch { matches.set(value, []); }
    }
    return matches.get(value);
  };
}

// Resolve the author's selectors against the source DOM before changing its shape.
// Only elements that an initializer actually selects need a new ID in a class-only copy.
export function blockSelectors(entries, within, ids, unique, escapeId) {
  const owned = new Map(within.map(entry => [entry.node, entry]));
  const addedIds = new Map();
  const find = sourceSelector(entries), predicates = new Map();
  const couldSelectOwned = value => {
    if (value.includes(":scope")) return true;
    try {
      if (!predicates.has(value)) predicates.set(value, compile(value, {adapter}));
      return [...owned.keys()].some(predicates.get(value));
    } catch { return true; }
  };
  function copiedSelector(entry) {
    let id = ids.get(entry.info.attrs.id) || addedIds.get(entry);
    if (!id) {
      id = unique(entry.info.attrs.class?.trim().split(/\s+/)[0] || entry.info.tag);
      addedIds.set(entry, id);
    }
    return "#" + escapeId(id);
  }
  return {
    addedIds,
    indexed(value, index) {
      const found = find(value);
      if (!found?.[index]) return null;
      const entry = owned.get(found[index]);
      return {
        owned: Boolean(entry),
        copy: entry && unique ? copiedSelector(entry) : null,
        remainingIndex: index - found.slice(0, index).filter(node => owned.has(node)).length,
      };
    },
    project(value, all, mapped) {
      if (mapped == null && !couldSelectOwned(value)) return {copy: null};
      const found = find(value);
      if (!found?.length) return { copy: mapped };
      const selected = (all ? found : found.slice(0, 1)).map(node => owned.get(node)).filter(Boolean);
      if (!selected.length) return { copy: null };
      if (!unique) return { copy: value }; // Removal only needs to know which initializer owns the element.
      if (mapped != null && !value.includes(":not(") && !value.includes(".")) return { copy: mapped };
      const copied = selected.map(copiedSelector).join(", ");
      // Excluding just the new elements keeps other matching elements and later dynamic additions in scope.
      return { copy: copied, original: ":is(" + value + "):not(" + copied + ")" };
    },
  };
}
