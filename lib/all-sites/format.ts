/* Formatting for the all-sites stats view. Client safe. */

import { MONTH_SHORT } from "@/lib/format";
import { shortCount } from "@/lib/site-stats-format";

function parts(date: string) {
  const [y, m, d] = date.split("-").map(Number);
  return { y: y ?? 0, m: MONTH_SHORT[(m ?? 1) - 1] ?? "", d: d ?? 0 };
}

/** "2026-12-03" as "3 Dec" */
export function shortDay(date: string) {
  const { m, d } = parts(date);
  return `${d} ${m}`;
}

/** "3 Dec 2026" */
export function longDay(date: string) {
  const { y, m, d } = parts(date);
  return `${d} ${m} ${y}`;
}

/** "12 Nov to 11 Dec 2026", or with both years when they differ */
export function daySpan(from: string, to: string) {
  const a = parts(from);
  return a.y === parts(to).y
    ? `${shortDay(from)} to ${longDay(to)}`
    : `${longDay(from)} to ${longDay(to)}`;
}

/** 0.0412 as "4.1%" */
export function percent(n: number) {
  return `${(n * 100).toFixed(n < 0.1 ? 1 : 0)}%`;
}

/** Average search position, "8.4" */
export function position(n: number) {
  return n > 0 ? n.toFixed(1) : "";
}

const UNITS = ["B", "KB", "MB", "GB", "TB"];

/** 1_532_000_000 as "1.5 GB" */
export function bytes(n: number) {
  let i = 0;
  let v = n;
  while (v >= 1000 && i < UNITS.length - 1) {
    v /= 1000;
    i++;
  }
  return `${v >= 100 || i === 0 ? Math.round(v) : v.toFixed(1)} ${UNITS[i]}`;
}

/** A search result URL as "host/path", without the scheme */
export function pageLabel(url: string) {
  try {
    const u = new URL(url);
    return `${u.hostname}${u.pathname === "/" ? "" : u.pathname}`;
  } catch {
    return url;
  }
}

/** Like the header's short counts, with millions: 7_075_635 as "7.1M" */
export function count(n: number) {
  if (n < 999_950) {
    return shortCount(n);
  }
  const m = Math.round(n / 100_000) / 10;
  return `${m % 1 === 0 || m >= 100 ? Math.round(m) : m.toFixed(1)}M`;
}
