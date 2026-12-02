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

type Raw = Pick<Stamp, "city" | "country" | "shape" | "ink" | "tilt">;

const raw = (
  city: string,
  country: string,
  shape: StampShape,
  ink: StampInk,
  tilt: number
): Raw => ({ city, country, shape, ink, tilt });

/** The places, a page each, in the order of the trip */
const GROUPS: Raw[][] = [
  [
    raw("Glasgow", UK, "circle", "blue", -12),
    raw("Edinburgh", UK, "rect", "red", 7),
    raw("Inverness", UK, "triangle", "green", -9),
    raw("Isle of Skye", UK, "oval", "violet", 8),
    raw("Glen Coe", UK, "hexagon", "teal", -15),
  ],
  [
    raw("Loch Lomond", UK, "ticket", "black", 12),
    raw("Portree", UK, "octagon", "orange", 5),
    raw("Loch Ness", UK, "circle-dots", "magenta", -18),
    raw("London", UK, "rect-band", "indigo", -4),
  ],
  [
    raw("Paris", "France", "oval", "red", -7),
    raw("Milan", "Italy", "hexagon", "green", 11),
    raw("Bellagio", "Italy", "rect", "teal", 5),
    raw("Lugano", "Switzerland", "circle", "blue", -14),
  ],
  [
    raw("Venice", "Italy", "triangle", "violet", 7),
    raw("Murano", "Italy", "ticket", "magenta", -13),
    raw("Burano", "Italy", "octagon", "orange", -6),
    raw("Florence", "Italy", "rect-band", "indigo", -3),
  ],
  [
    raw("Pisa", "Italy", "triangle", "blue", 10),
    raw("La Spezia", "Italy", "rect", "green", -6),
    raw("Cinque Terre", "Italy", "oval", "orange", 9),
    raw("Rome", "Italy", "circle", "red", -9),
    raw("Vatican City", "Vatican City State", "octagon", "violet", 8),
  ],
  [
    raw("Manila", "Philippines", "hexagon", "teal", 12),
    raw("Batam", "Indonesia", "ticket", "magenta", -10),
    raw("Johor Bahru", "Malaysia", "circle-dots", "black", 6),
  ],
];

/** How wide each shape is printed, in % of the page, and its height over
    its width (from the stamp artwork in components/passport/stamp.tsx) */
const SIZE: Record<StampShape, { w: number; ratio: number }> = {
  circle: { w: 40, ratio: 1 },
  "circle-dots": { w: 40, ratio: 1 },
  oval: { w: 50, ratio: 170 / 260 },
  rect: { w: 48, ratio: 150 / 240 },
  "rect-band": { w: 48, ratio: 150 / 240 },
  ticket: { w: 48, ratio: 140 / 240 },
  triangle: { w: 42, ratio: 210 / 240 },
  hexagon: { w: 40, ratio: 200 / 230 },
  octagon: { w: 38, ratio: 1 },
};

/** Where the middle of each stamp lands on a page 100 wide and 140 tall,
    by how many stamps share the page. Loose, so every name stays legible. */
const SLOTS: Record<number, [number, number][]> = {
  3: [
    [32, 38],
    [68, 76],
    [34, 113],
  ],
  4: [
    [29, 36],
    [72, 48],
    [30, 92],
    [70, 110],
  ],
  5: [
    [27, 34],
    [73, 40],
    [45, 75],
    [25, 112],
    [74, 110],
  ],
};

/** Six stamp pages, a part of the trip each */
export const STAMP_PAGES: Stamp[][] = GROUPS.map((group) =>
  group.map((stamp, i) => {
    const size = SIZE[stamp.shape];
    const [cx, cy] = SLOTS[group.length]?.[i] ?? [50, 70];
    return {
      ...stamp,
      date: Y,
      w: size.w,
      x: cx - size.w / 2,
      y: cy - (size.w * size.ratio) / 2,
    };
  })
);

export const STAMPS = STAMP_PAGES.flat();

/** Latitude and longitude of every stamped place, for the map behind the
    book. Plain geography, not from Wrapped. */
export const COORDS: Record<string, readonly [number, number]> = {
  Glasgow: [55.864, -4.252],
  Edinburgh: [55.953, -3.188],
  Inverness: [57.478, -4.225],
  "Isle of Skye": [57.274, -6.215],
  "Glen Coe": [56.683, -5.102],
  "Loch Lomond": [56.083, -4.567],
  Portree: [57.413, -6.194],
  "Loch Ness": [57.323, -4.424],
  London: [51.507, -0.128],
  Paris: [48.857, 2.352],
  Milan: [45.464, 9.19],
  Bellagio: [45.987, 9.261],
  Lugano: [46.004, 8.951],
  Venice: [45.441, 12.316],
  Murano: [45.458, 12.352],
  Burano: [45.485, 12.417],
  Florence: [43.77, 11.256],
  Pisa: [43.723, 10.402],
  "La Spezia": [44.103, 9.824],
  "Cinque Terre": [44.146, 9.644],
  Rome: [41.903, 12.496],
  "Vatican City": [41.903, 12.453],
  Manila: [14.6, 120.984],
  Batam: [1.046, 104.031],
  "Johor Bahru": [1.493, 103.741],
};

/** Home, where every line on the map starts */
export const HOME_COORDS = [1.352, 103.82] as const;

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
