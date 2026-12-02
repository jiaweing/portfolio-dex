import map from "./passport-map.json";

/* The dotted map behind the passport. The dots are drawn once by
   scripts/generate-passport-map.ts; this places things on them. */

export const MAP = map;

const mercator = (lat: number) =>
  Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

const TOP = mercator(map.region.lat.max);
const BOTTOM = mercator(map.region.lat.min);
const WEST = map.region.lng.min;
const SPAN = map.region.lng.max - map.region.lng.min;

/** Where a place sits on the map, in the same units as the dots */
export function project([lat, lng]: readonly [number, number]) {
  return {
    x: ((lng - WEST) / SPAN) * map.width,
    y: ((TOP - mercator(lat)) / (TOP - BOTTOM)) * map.height,
  };
}
