/**
 * Match a stable indexOf-based comparator while indexing the order only once.
 * @template T, K
 * @param {ReadonlyArray<T>} items
 * @param {ReadonlyArray<K>} order
 * @param {(item: T) => K} keyOf
 * @param {number} [missingRank]
 * @returns {T[]}
 */
export function sortByManualOrder(items, order, keyOf, missingRank = Infinity) {
  const rank = new Map();
  for (let index = 0; index < order.length; index++) {
    if (!(index in order)) continue;
    const key = order[index];
    // indexOf never finds NaN; keep that behavior for every key domain.
    if (key === key && !rank.has(key)) rank.set(key, index);
  }
  return items.slice().sort((a, b) =>
    (rank.get(keyOf(a)) ?? missingRank) - (rank.get(keyOf(b)) ?? missingRank) || 0);
}
