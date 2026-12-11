/**
 * Writes a count the short way: 950 stays "950", 24300 becomes "24.3k" and
 * 25000 becomes "25k". It is a plain function with no hooks, so it runs on
 * the server as well as in the browser.
 */
function shortCount(count: number): string {
  if (count < 1000) {
    return String(Math.round(count));
  }
  const thousands = Math.round(count / 100) / 10;
  return `${thousands % 1 === 0 ? thousands.toFixed(0) : thousands.toFixed(1)}k`;
}

export { shortCount };
