import { wrappedData } from "@/lib/wrapped-data";

/* The passport on /passport. Every place here is one of the 25 that 2025
   Wrapped lists under "Cities Visited" (lib/wrapped-data.ts, travel-spend).
   2025 Wrapped gives no days or months for them, so each stamp shows the
   year only. 2026 Wrapped (lib/wrapped-2026-data.ts) and the YouTube
   channel (@jiaweihq, checked on 1 Dec 2026) show no trips, so there are
   no 2026 stamps yet. Add one only when a source shows the trip. */

export type StampShape =
  | "circle"
  | "circle-dots"
  | "oval"
  | "rect"
  | "rect-band"
  | "ticket"
  | "triangle"
  | "hexagon"
  | "octagon";

export type StampInk =
  | "red"
  | "blue"
  | "green"
  | "violet"
  | "teal"
  | "magenta"
  | "orange"
  | "black"
  | "indigo";

export interface Stamp {
  city: string;
  /** The smaller line on the stamp */
  country: string;
  /** What the source shows: a year, or a fuller date if one is known */
  date: string;
  shape: StampShape;
  ink: StampInk;
  /** Degrees, clockwise */
  tilt: number;
  /** Left edge and width in % of the page width */
  x: number;
  w: number;
  /** Top edge on a page 100 wide and 140 tall */
  y: number;
}

const Y = "2025";
const UK = "United Kingdom";

/** Three stamp pages, crowded and uneven like a real one */
export const STAMP_PAGES: Stamp[][] = [
  [
    {
      city: "Glasgow",
      country: UK,
      date: Y,
      shape: "circle",
      ink: "blue",
      tilt: -12,
      x: 2,
      w: 40,
      y: 10,
    },
    {
      city: "Edinburgh",
      country: UK,
      date: Y,
      shape: "rect",
      ink: "red",
      tilt: 7,
      x: 43,
      w: 46,
      y: 10,
    },
    {
      city: "Inverness",
      country: UK,
      date: Y,
      shape: "triangle",
      ink: "green",
      tilt: -9,
      x: 59,
      w: 38,
      y: 41,
    },
    {
      city: "Isle of Skye",
      country: UK,
      date: Y,
      shape: "oval",
      ink: "violet",
      tilt: 8,
      x: 9,
      w: 50,
      y: 47,
    },
    {
      city: "Glen Coe",
      country: UK,
      date: Y,
      shape: "hexagon",
      ink: "teal",
      tilt: -15,
      x: 1,
      w: 34,
      y: 82,
    },
    {
      city: "Loch Lomond",
      country: UK,
      date: Y,
      shape: "ticket",
      ink: "black",
      tilt: 12,
      x: 34,
      w: 46,
      y: 79,
    },
    {
      city: "Portree",
      country: UK,
      date: Y,
      shape: "octagon",
      ink: "orange",
      tilt: 5,
      x: 69,
      w: 30,
      y: 78,
    },
    {
      city: "Loch Ness",
      country: UK,
      date: Y,
      shape: "circle-dots",
      ink: "magenta",
      tilt: -22,
      x: 12,
      w: 35,
      y: 100,
    },
    {
      city: "London",
      country: UK,
      date: Y,
      shape: "rect-band",
      ink: "indigo",
      tilt: -4,
      x: 49,
      w: 44,
      y: 107,
    },
  ],
  [
    {
      city: "Paris",
      country: "France",
      date: Y,
      shape: "oval",
      ink: "red",
      tilt: -7,
      x: 5,
      w: 52,
      y: 12,
    },
    {
      city: "Milan",
      country: "Italy",
      date: Y,
      shape: "hexagon",
      ink: "green",
      tilt: 11,
      x: 60,
      w: 36,
      y: 11,
    },
    {
      city: "Bellagio",
      country: "Italy",
      date: Y,
      shape: "rect",
      ink: "teal",
      tilt: 5,
      x: 6,
      w: 46,
      y: 50,
    },
    {
      city: "Lugano",
      country: "Switzerland",
      date: Y,
      shape: "circle",
      ink: "blue",
      tilt: -14,
      x: 53,
      w: 40,
      y: 42,
    },
    {
      city: "Venice",
      country: "Italy",
      date: Y,
      shape: "triangle",
      ink: "violet",
      tilt: 7,
      x: 30,
      w: 40,
      y: 77,
    },
    {
      city: "Murano",
      country: "Italy",
      date: Y,
      shape: "ticket",
      ink: "magenta",
      tilt: -18,
      x: 0,
      w: 38,
      y: 92,
    },
    {
      city: "Burano",
      country: "Italy",
      date: Y,
      shape: "octagon",
      ink: "orange",
      tilt: -6,
      x: 67,
      w: 31,
      y: 80,
    },
    {
      city: "Florence",
      country: "Italy",
      date: Y,
      shape: "rect-band",
      ink: "black",
      tilt: -3,
      x: 33,
      w: 46,
      y: 106,
    },
  ],
  [
    {
      city: "Pisa",
      country: "Italy",
      date: Y,
      shape: "triangle",
      ink: "blue",
      tilt: 10,
      x: 2,
      w: 38,
      y: 12,
    },
    {
      city: "La Spezia",
      country: "Italy",
      date: Y,
      shape: "rect",
      ink: "green",
      tilt: -6,
      x: 39,
      w: 46,
      y: 9,
    },
    {
      city: "Cinque Terre",
      country: "Italy",
      date: Y,
      shape: "oval",
      ink: "orange",
      tilt: 13,
      x: 47,
      w: 50,
      y: 39,
    },
    {
      city: "Rome",
      country: "Italy",
      date: Y,
      shape: "circle",
      ink: "red",
      tilt: -9,
      x: 8,
      w: 42,
      y: 43,
    },
    {
      city: "Vatican City",
      country: "Vatican City State",
      date: Y,
      shape: "octagon",
      ink: "violet",
      tilt: 8,
      x: 65,
      w: 32,
      y: 72,
    },
    {
      city: "Manila",
      country: "Philippines",
      date: Y,
      shape: "hexagon",
      ink: "teal",
      tilt: 14,
      x: 2,
      w: 36,
      y: 86,
    },
    {
      city: "Batam",
      country: "Indonesia",
      date: Y,
      shape: "ticket",
      ink: "magenta",
      tilt: -12,
      x: 33,
      w: 38,
      y: 84,
    },
    {
      city: "Johor Bahru",
      country: "Malaysia",
      date: Y,
      shape: "circle-dots",
      ink: "black",
      tilt: 6,
      x: 42,
      w: 38,
      y: 100,
    },
  ],
];

export const STAMPS = STAMP_PAGES.flat();

const byId = (id: string) => wrappedData.find((item) => item.id === id);

const cities = byId("travel-spend");
const wonders = byId("wonders");

/** The data page, read from 2025 Wrapped so the two never disagree */
export const PASSPORT_FACTS = {
  surname: "Ng",
  givenNames: "Jia Wei",
  home: "Singapore",
  places: cities?.stat ?? String(STAMPS.length),
  countries: new Set(STAMPS.map((stamp) => stamp.country)).size,
  spent: cities?.description?.replace("Spent ", "") ?? "",
  longestFlight: byId("long-flight")?.stat ?? "",
  wonders: wonders ? `${wonders.stat}, ${wonders.description}` : "",
};

/** First times from 2025 Wrapped, in its own words */
export const OBSERVATIONS = [
  "europe-uk",
  "eiffel",
  "catacombs",
  "disneyland",
  "solo-travel",
]
  .map((id) => byId(id)?.title)
  .filter((title): title is string => Boolean(title));
