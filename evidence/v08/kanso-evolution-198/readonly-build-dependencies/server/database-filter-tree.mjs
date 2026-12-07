// The same rule tree drives imported and newly authored filters.
export const filterProperty = (properties, key) => properties.find(p =>
  p.id === key || p.name === key || p.sourcePropertyUrl === key || p.aliases?.includes(key));
export const filterGroup = (filters = [], operator = "and") => ({ type: "group", operator, filters });
export const filterCount = node => !node ? 0 : node.filter ? filterCount(node.filter) :
  Array.isArray(node.filters) ? node.filters.reduce((sum, child) => sum + filterCount(child), 0) : Number(Boolean(node.property));
function unwrap(node) {
  if (!node) return null;
  if (node.filter) return unwrap(node.filter);
  if (Array.isArray(node.filters)) return { ...node, type:"group", filters:node.filters.map(unwrap).filter(Boolean) };
  return node;
}
export function databaseFilterTree(view, legacy = {}) {
  const rules = [];
  if (!legacy.ignoreSourceFilters) {
    const advanced = unwrap(view?.advancedFilter);
    if (advanced) rules.push(advanced);
    rules.push(...(view?.simpleFilters || []).map(unwrap).filter(Boolean));
  }
  const legacyRules = [
    { fieldId: legacy.fieldId ?? view?.filter?.propertyId, op:legacy.filterOp || "default", value:legacy.criterion ?? view?.filter?.value },
    ...(legacy.extraFilters || [])
  ];
  for (const rule of legacyRules) if (rule.fieldId)
    rules.push({type:"local",property:rule.fieldId,operator:rule.op || "default",value:rule.value ?? ""});
  return rules.length === 1 && Array.isArray(rules[0].filters) ? rules[0] : filterGroup(rules);
}

export function filterTreeDefaults(tree, properties) {
  if (!tree) return [];
  if (tree.filter) return filterTreeDefaults(tree.filter, properties);
  if (Array.isArray(tree.filters)) return tree.operator === "or" ? [] : tree.filters.flatMap(rule=>filterTreeDefaults(rule,properties));
  if (tree.resultFilter) return [];
  const field = filterProperty(properties,tree.property);
  if (!field) return [];
  if (tree.type === "local") return typeof tree.value === "string" ? [{fieldId:field.id,op:tree.operator,value:tree.value}] : [];
  const values = Array.isArray(tree.value) ? tree.value : [tree.value];
  const choice = values.length === 1 ? values[0] : null;
  if (!choice || !["exact","is_option"].includes(choice.type) || choice.value == null) return [];
  if (["enum_is","enum_contains","status_is","checkbox_is","number_equals","date_is","string_is"].includes(tree.operator))
    return [{fieldId:field.id,op:"equals",value:String(choice.value)}];
  return [];
}
