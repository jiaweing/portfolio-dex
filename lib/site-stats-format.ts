/* Number formatting for the site stats. Kept apart from lib/plausible, which
   is server only, so client components can use it too. */

/** 24300 as "24.3k" */
export function shortCount(n: number) {
  if (n < 1000) {
    return String(Math.round(n));
  }
  const k = Math.round(n / 100) / 10;
  return `${k % 1 === 0 ? k.toFixed(0) : k.toFixed(1)}k`;
}
