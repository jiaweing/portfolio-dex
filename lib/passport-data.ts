import { wrappedData } from "@/lib/wrapped-data";

/* The passport on /passport. Its places come from two sources:
   - 2025 Wrapped, the 25 places under "Cities Visited" (lib/wrapped-data.ts,
     travel-spend), stamped 2025.
   - The travel vlogs on youtube.com/@iam_jiawei (checked on 4 Dec 2026):
     Bangkok and Khao Yai (first vlog 1 Sep 2024), Tanjung Pinang (27 Oct
     2024), and Seoul, Jeju, Busan, Gyeongju and Daegu (first vlog 1 Jun
     2025). A vlog goes up after the trip, so each stamp shows the year of
     the trip's first vlog.
   Hat Yai is there because Jia Wei listed it on 4 Dec 2026. No vlog shows
   that trip, so its stamp has no date. Penang, Kuala Lumpur and Genting
   Highlands are there because he listed them on 5 Dec 2026, also undated.
   Taipei, Taichung, Zhangjiajie and Changsha are there because he listed
   them on 6 Dec 2026. No vlog shows those trips either. On 11 Dec 2026 he
   said both Taiwan stops were in 2019, so those two are stamped 2019, and
   that Kuala Lumpur and all of China were in 2023, so those say 2023.
   Penang and Genting Highlands stay undated.
   On 11 Dec 2026 he also asked for the stamps in date order, so the pages
   run 2019, 2023, 2024, 2025, and the three undated stamps (Hat Yai,
   Penang, Genting Highlands) share the last page.
   Add a place only when a source shows the trip. */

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

const UK = "United Kingdom";

type Raw = Pick<Stamp, "city" | "country" | "shape" | "ink" | "tilt"> & {
  /** Only when it differs from the rest of the page */
  date?: string;
};

const raw = (
  city: string,
  country: string,
  shape: StampShape,
  ink: StampInk,
  tilt: number,
  date?: string
): Raw => ({ city, country, shape, ink, tilt, date });

const KR = "South Korea";

/** The places, a page each, in date order: the oldest year first, and the
    stamps with no date on the last page. The year on a page goes on every
    stamp that has none of its own. Keep it sorted when a place or a date is
    added (lib/passport-data.test.ts checks it). */
const GROUPS: { date: string; stamps: Raw[] }[] = [
  {
    date: "2023",
    stamps: [
      raw("Taipei", "Taiwan", "rect", "red", -6, "2019"),
      raw("Taichung", "Taiwan", "circle-dots", "teal", 9, "2019"),
      raw("Kuala Lumpur", "Malaysia", "rect-band", "indigo", 7),
      raw("Zhangjiajie", "China", "oval", "green", -10),
      raw("Changsha", "China", "hexagon", "orange", 7),
    ],
  },
  {
    date: "2024",
    stamps: [
      raw("Bangkok", "Thailand", "circle", "magenta", -9),
      raw("Khao Yai", "Thailand", "hexagon", "green", 10),
      raw("Tanjung Pinang", "Indonesia", "oval", "teal", -6),
    ],
  },
  {
    date: "2025",
    stamps: [
      raw("Glasgow", UK, "circle", "blue", -12),
      raw("Edinburgh", UK, "rect", "red", 7),
      raw("Inverness", UK, "triangle", "green", -9),
      raw("Isle of Skye", UK, "oval", "violet", 8),
      raw("Glen Coe", UK, "hexagon", "teal", -15),
    ],
  },
  {
    date: "2025",
    stamps: [
      raw("Loch Lomond", UK, "ticket", "black", 12),
      raw("Portree", UK, "octagon", "orange", 5),
      raw("Loch Ness", UK, "circle-dots", "magenta", -18),
      raw("London", UK, "rect-band", "indigo", -4),
    ],
  },
  {
    date: "2025",
    stamps: [
      raw("Paris", "France", "oval", "red", -7),
      raw("Milan", "Italy", "hexagon", "green", 11),
      raw("Bellagio", "Italy", "rect", "teal", 5),
      raw("Lugano", "Switzerland", "circle", "blue", -14),
    ],
  },
  {
    date: "2025",
    stamps: [
      raw("Venice", "Italy", "triangle", "violet", 7),
      raw("Murano", "Italy", "ticket", "magenta", -13),
      raw("Burano", "Italy", "octagon", "orange", -6),
      raw("Florence", "Italy", "rect-band", "indigo", -3),
    ],
  },
  {
    date: "2025",
    stamps: [
      raw("Pisa", "Italy", "triangle", "blue", 10),
      raw("La Spezia", "Italy", "rect", "green", -6),
      raw("Cinque Terre", "Italy", "oval", "orange", 9),
      raw("Rome", "Italy", "circle", "red", -9),
      raw("Vatican City", "Vatican City State", "octagon", "violet", 8),
    ],
  },
  {
    date: "2025",
    stamps: [
      raw("Seoul", KR, "rect-band", "indigo", -5),
      raw("Jeju", KR, "circle-dots", "orange", 9),
      raw("Busan", KR, "triangle", "blue", -11),
      raw("Gyeongju", KR, "octagon", "red", 6),
      raw("Daegu", KR, "rect", "violet", -8),
    ],
  },
  {
    date: "2025",
    stamps: [
      raw("Manila", "Philippines", "hexagon", "teal", 12),
      raw("Batam", "Indonesia", "ticket", "magenta", -10),
      raw("Johor Bahru", "Malaysia", "circle-dots", "black", 6),
    ],
  },
  {
    date: "",
    stamps: [
      raw("Hat Yai", "Thailand", "rect", "red", -7),
      raw("Penang", "Malaysia", "octagon", "blue", 8),
      raw("Genting Highlands", "Malaysia", "triangle", "green", -6),
    ],
  },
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

/** The stamp pages, a part of the travels each */
export const STAMP_PAGES: Stamp[][] = GROUPS.map(({ date, stamps: group }) =>
  group.map((stamp, i) => {
    const size = SIZE[stamp.shape];
    const [cx, cy] = SLOTS[group.length]?.[i] ?? [50, 70];
    return {
      ...stamp,
      date: stamp.date ?? date,
      w: size.w,
      x: cx - size.w / 2,
      y: cy - (size.w * size.ratio) / 2,
    };
  })
);

export const STAMPS = STAMP_PAGES.flat();

/** The number printed on the first stamp page, after the notice and the
    identity page */
export const FIRST_STAMP_PAGE = 3;

/** The stamp whose landmark stands for a country in the index, where the
    country's first one is not its best known */
const FACES: Record<string, string> = { [UK]: "London", Italy: "Rome" };

export interface CountryEntry {
  country: string;
  /** The place whose landmark is printed beside it */
  face: string;
  places: number;
  /** The numbers of the pages its stamps are on */
  pages: number[];
}

/** Every country in the book, in the order its first stamp comes, for the
    index after the stamps */
export const COUNTRY_INDEX: CountryEntry[] = [
  ...new Set(STAMPS.map((stamp) => stamp.country)),
].map((country) => {
  const own = STAMPS.filter((stamp) => stamp.country === country);
  return {
    country,
    face: FACES[country] ?? own[0].city,
    places: own.length,
    pages: STAMP_PAGES.flatMap((page, i) =>
      page.some((stamp) => stamp.country === country)
        ? [i + FIRST_STAMP_PAGE]
        : []
    ),
  };
});

const years = STAMPS.map((stamp) => stamp.date)
  .filter(Boolean)
  .sort();

/** The first and last year stamped, for the cover, ticket and title */
export const YEARS = { from: years[0] ?? "", to: years.at(-1) ?? "" };

/** Latitude and longitude of every stamped place, for the chart on the
    last page. Plain geography, not from Wrapped. */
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
  Penang: [5.414, 100.329],
  "Kuala Lumpur": [3.139, 101.687],
  "Genting Highlands": [3.423, 101.793],
  Bangkok: [13.756, 100.502],
  "Khao Yai": [14.439, 101.372],
  "Hat Yai": [7.008, 100.474],
  "Tanjung Pinang": [0.918, 104.466],
  Seoul: [37.567, 126.978],
  Jeju: [33.459, 126.942],
  Busan: [35.18, 129.076],
  Gyeongju: [35.79, 129.332],
  Daegu: [35.871, 128.602],
  Taipei: [25.033, 121.565],
  Taichung: [24.148, 120.674],
  Zhangjiajie: [29.117, 110.479],
  Changsha: [28.228, 112.939],
};

/** Home, where every line on the chart starts */
export const HOME_COORDS = [1.352, 103.82] as const;

const EARTH_KM = 6371;
const rad = (degrees: number) => (degrees * Math.PI) / 180;

/** How far a point is from home in a straight line over the globe, in km,
    and which way it lies, in degrees east of north (west is negative) */
export function fromHome([lat, lng]: readonly [number, number]) {
  const [homeLat, homeLng] = HOME_COORDS;
  const a = rad(homeLat);
  const b = rad(lat);
  const turn = rad(lng - homeLng);
  const half =
    Math.sin((b - a) / 2) ** 2 +
    Math.cos(a) * Math.cos(b) * Math.sin(turn / 2) ** 2;
  const bearing = Math.atan2(
    Math.sin(turn) * Math.cos(b),
    Math.cos(a) * Math.sin(b) - Math.sin(a) * Math.cos(b) * Math.cos(turn)
  );
  return {
    km: Math.round(2 * EARTH_KM * Math.asin(Math.sqrt(half))),
    bearing: (bearing * 180) / Math.PI,
  };
}

/** Every stamped place by how far it is from home, the nearest first */
export const BY_DISTANCE = STAMPS.map(({ city, ink }) => ({
  city,
  ink,
  ...fromHome(COORDS[city]),
})).sort((a, b) => a.km - b.km);

const byId = (id: string) => wrappedData.find((item) => item.id === id);

const cities = byId("travel-spend");
const wonders = byId("wonders");

/** The data page. The spend, longest flight and wonders are read from
    2025 Wrapped so the two never disagree. */
export const PASSPORT_FACTS = {
  surname: "Ng",
  givenNames: "Jia Wei",
  home: "Singapore",
  places: String(STAMPS.length),
  countries: new Set(STAMPS.map((stamp) => stamp.country)).size,
  spent: cities?.description?.replace("Spent ", "") ?? "",
  longestFlight: byId("long-flight")?.stat ?? "",
  wonders: wonders ? `${wonders.stat}, ${wonders.description}` : "",
};
