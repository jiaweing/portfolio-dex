import { expect, test } from "bun:test";
import { STAMP_PAGES, STAMPS } from "./passport-data";

test("the stamps run in date order, with the undated ones last", () => {
  const dates = STAMPS.map((stamp) => stamp.date);
  const dated = dates.filter(Boolean);
  expect(dated).toEqual([...dated].sort());
  expect(dates.slice(0, dated.length)).toEqual(dated);
});

test("every page has a layout for the number of stamps on it", () => {
  for (const page of STAMP_PAGES) {
    expect([3, 4, 5]).toContain(page.length);
  }
});

test("no place is stamped twice", () => {
  const cities = STAMPS.map((stamp) => stamp.city);
  expect(new Set(cities).size).toBe(cities.length);
});
