/** Runs `work` over `items`, at most `limit` at a time, in order. A failed
    item gives null instead of stopping the rest. */
export async function mapLimit<T, R>(
  items: readonly T[],
  limit: number,
  work: (item: T) => Promise<R>
): Promise<(R | null)[]> {
  const out: (R | null)[] = new Array(items.length).fill(null);
  let next = 0;
  async function lane() {
    while (next < items.length) {
      const i = next++;
      try {
        out[i] = await work(items[i] as T);
      } catch {
        out[i] = null;
      }
    }
  }
  await Promise.all(
    Array.from({ length: Math.min(limit, items.length) }, lane)
  );
  return out;
}

/** One site's numbers from one source: totals plus a value per day */
export interface SiteSeries<N> {
  totals: N;
  days: Map<string, number>;
}
