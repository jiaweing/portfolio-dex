import { describe, expect, test } from "bun:test";
import {
  CALENDAR_2026,
  type CalendarDay,
  wrappedCalendar,
} from "./wrapped-2026-contributions";
import { followersOn, SOCIAL_2026 } from "./wrapped-2026-social";
import {
  CONTRIBUTIONS_2026,
  FOLLOWERS_2026,
  roundedTotal,
  timesOver,
} from "./wrapped-2026-totals";

const day = (date: string, count: number, level = 1): CalendarDay => ({
  count,
  date,
  level,
});
const total = (days: CalendarDay[]) => days.reduce((n, d) => n + d.count, 0);

describe("roundedTotal", () => {
  test("goes down to the full hundred, never up", () => {
    expect(roundedTotal(22_436)).toBe("22,400+");
    expect(roundedTotal(22_499)).toBe("22,400+");
    expect(roundedTotal(22_500)).toBe("22,500+");
  });

  test("leaves a small total as it is", () => {
    expect(roundedTotal(0)).toBe("0");
    expect(roundedTotal(99)).toBe("99");
    expect(roundedTotal(100)).toBe("100+");
  });
});

describe("wrappedCalendar", () => {
  test("adds the second account's days to the first", () => {
    const days = wrappedCalendar(
      [day("2026-07-12", 3, 1), day("2026-07-13", 2, 1)],
      [day("2026-07-12", 4, 2)]
    );
    expect(days).toEqual([day("2026-07-12", 7, 2), day("2026-07-13", 2, 1)]);
  });

  test("keeps only the days of 2026", () => {
    const days = wrappedCalendar(
      [day("2025-12-31", 9), day("2026-01-01", 1)],
      [day("2026-01-01", 1)]
    );
    expect(total(days)).toBe(2);
  });

  test("uses the saved calendars when the API gives nothing", () => {
    expect(wrappedCalendar([], [])).toEqual(CALENDAR_2026);
    expect(total(CALENDAR_2026)).toBeGreaterThan(0);
  });
});

describe("timesOver", () => {
  test("keeps a decimal below ten and rounds from ten up", () => {
    expect(timesOver(31, 10)).toBe("3.1");
    expect(timesOver(191, 10)).toBe("19");
  });
});

describe("the final year", () => {
  test("has every day of 2026 and nothing else", () => {
    expect(CALENDAR_2026).toHaveLength(365);
    expect(CALENDAR_2026[0]?.date).toBe("2026-01-01");
    expect(CALENDAR_2026.at(-1)?.date).toBe("2026-12-31");
  });

  test("leaves out the social rows that come after it", () => {
    expect(SOCIAL_2026.at(-1)?.date).toBe("2026-12-31");
  });

  test("the share cards print what the page counts", () => {
    expect(CONTRIBUTIONS_2026).toBe(total(CALENDAR_2026));
    expect(FOLLOWERS_2026).toBe(followersOn(SOCIAL_2026.at(-1)));
  });
});
