export function sortByManualOrder<T, K>(
  items: readonly T[],
  order: readonly K[],
  keyOf: (item: T) => K,
  missingRank?: number,
): T[];
