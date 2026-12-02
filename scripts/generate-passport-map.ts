/* Draws the dotted map behind the passport on /passport and writes it to
   lib/passport-map.json. Run it again only when the region changes:

     bun scripts/generate-passport-map.ts

   The dots come from dotted-map. The places are projected here with the same
   Web Mercator maths, so a pin sits on its real spot and not on the nearest
   dot. */

import { writeFileSync } from "node:fs";
import DottedMap from "dotted-map";

const REGION = { lat: { min: -22, max: 75 }, lng: { min: -30, max: 146 } };
const HEIGHT = 72;

const map = new DottedMap({ height: HEIGHT, region: REGION, grid: "diagonal" });
const { width, height } = map.image;

const mercator = (lat: number) =>
  Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));
const top = mercator(REGION.lat.max);
const bottom = mercator(REGION.lat.min);

/** A place on the map, in the same units as the dots */
const project = (lat: number, lng: number): [number, number] => [
  ((lng - REGION.lng.min) / (REGION.lng.max - REGION.lng.min)) * width,
  ((top - mercator(lat)) / (top - bottom)) * height,
];

const round = (n: number) => Math.round(n * 100) / 100;

const dots = map
  .getPoints()
  .map((p) => `M${round(p.x)} ${round(p.y)}h0`)
  .join("");

writeFileSync(
  "lib/passport-map.json",
  `${JSON.stringify({ width, height, region: REGION, dots }, null, 2)}\n`
);

console.log(
  `${map.getPoints().length} dots, ${width} by ${height}, Singapore at ${project(1.3521, 103.8198).map(round)}`
);
