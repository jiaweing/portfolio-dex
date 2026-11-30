/* Facets for filterable lists: the values items carry, their colours and
   counts, and whether an item passes a multi-select filter. */

/** Every distinct value the items carry, sorted A to Z */
export function sortedValues<T>(
  items: T[],
  valuesOf: (item: T) => Iterable<string>
) {
  const values = new Set<string>();
  for (const item of items) {
    for (const value of valuesOf(item)) {
      values.add(value);
    }
  }
  return [...values].sort((a, b) => a.localeCompare(b));
}

/** The first colour given for each name, in item order */
export function firstColors<T>(
  items: T[],
  colorsOf: (
    item: T
  ) => Iterable<readonly [name: string, color?: string | null]>
) {
  const colors: Record<string, string> = {};
  for (const item of items) {
    for (const [name, color] of colorsOf(item)) {
      if (color && !colors[name]) {
        colors[name] = color;
      }
    }
  }
  return colors;
}

/** How many of the items carry each value */
export function countValues<T>(
  items: T[],
  valuesOf: (item: T) => Iterable<string>
) {
  const counts: Record<string, number> = {};
  for (const item of items) {
    for (const value of valuesOf(item)) {
      counts[value] = (counts[value] ?? 0) + 1;
    }
  }
  return counts;
}

/** True when nothing is selected, or when `has` holds for any selected value */
export function matchesSelection(
  selected: string[],
  has: (value: string) => boolean | undefined
) {
  return selected.length === 0 || selected.some(has);
}
