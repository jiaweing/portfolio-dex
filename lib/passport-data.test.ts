import { expect, test } from "bun:test";
import {
  BY_DISTANCE,
  COORDS,
  COUNTRY_INDEX,
  fromHome,
  HOME_COORDS,
  PASSPORT_FACTS,
  STAMP_PAGES,
  STAMPS,
} from "./passport-data";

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

/* The book opens two pages at a time: the notice and the identity page, the
   stamp pages in pairs, then the index facing the chart inside the back
   cover. An odd stamp page would leave a blank one before the back cover. */
test("the stamp pages come in pairs, so no page is left blank", () => {
  expect(STAMP_PAGES.length % 2).toBe(0);
});

test("the index lists every country once and counts every place", () => {
  expect(COUNTRY_INDEX.length).toBe(PASSPORT_FACTS.countries);
  const places = COUNTRY_INDEX.reduce((sum, entry) => sum + entry.places, 0);
  expect(places).toBe(STAMPS.length);
});

test("the index sends you to the pages the stamps are on", () => {
  const malaysia = COUNTRY_INDEX.find((entry) => entry.country === "Malaysia");
  expect(malaysia).toEqual({
    country: "Malaysia",
    face: "Kuala Lumpur",
    places: 4,
    pages: [3, 11, 12],
  });
});

test("the landmark beside a country is one of its own", () => {
  for (const { country, face } of COUNTRY_INDEX) {
    const stamp = STAMPS.find(({ city }) => city === face);
    expect(stamp?.country).toBe(country);
  }
});

test("every stamped place has coordinates", () => {
  for (const { city } of STAMPS) {
    expect(COORDS[city]).toBeDefined();
  }
});

test("distances and directions from home are right", () => {
  expect(fromHome(HOME_COORDS).km).toBe(0);
  // A quarter of the way round the globe, straight up
  const pole = fromHome([90, 0]);
  expect(pole.km).toBe(9857);
  expect(pole.bearing).toBeCloseTo(0);
  // Seoul is about 4,670 km away to the north east, London about 10,850 km
  // to the north west
  const seoul = fromHome(COORDS.Seoul);
  expect(Math.abs(seoul.km - 4670)).toBeLessThan(25);
  expect(seoul.bearing).toBeCloseTo(27.8, 0);
  const london = fromHome(COORDS.London);
  expect(Math.abs(london.km - 10_850)).toBeLessThan(25);
  expect(london.bearing).toBeCloseTo(-37.5, 0);
});

test("the chart runs from the nearest place to the furthest", () => {
  expect(BY_DISTANCE.length).toBe(STAMPS.length);
  expect(BY_DISTANCE[0].city).toBe("Johor Bahru");
  expect(BY_DISTANCE.at(-1)?.city).toBe("Isle of Skye");
});
