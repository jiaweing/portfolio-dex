import { describe, expect, test } from "bun:test";
import { parseISO } from "date-fns";

import { longDay } from "./all-sites/format";
import { eachDay } from "./all-sites/range";
import { dayOf, parseDay } from "./day-text";

describe("typed days", () => {
  test("the ways people write a day give the same value", () => {
    for (const text of [
      "2026-12-03",
      "2026-12-3",
      "3 Dec 2026",
      "03 december 2026",
      "Dec 3, 2026",
      "  December 3 2026 ",
      "3 Dec. 2026",
    ]) {
      expect(parseDay(text)).toBe("2026-12-03");
    }
  });

  test("half typed and impossible days give nothing", () => {
    for (const text of [
      "",
      "3",
      "3 Dec",
      "3 Dec 202",
      "2026-12",
      "30 Feb 2026",
      "2026-13-01",
      "03/12/2026",
      "yesterday",
    ]) {
      expect(parseDay(text)).toBeNull();
    }
  });

  test("no day shifts on its way through the field or the calendar", () => {
    for (const day of eachDay({ from: "2025-01-01", to: "2026-12-31" })) {
      expect(parseDay(longDay(day))).toBe(day);
      expect(dayOf(parseISO(day))).toBe(day);
    }
  });
});
