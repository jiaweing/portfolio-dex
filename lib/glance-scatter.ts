/* At a glance on a wide screen: the tiles lie loose on the page in small
   huddles of one or two, the upper tile over the lower one's edge, each
   leaning its own way. The huddles wrap like words in a line, so every
   screen width gets full rows with bare table between them. Sizes and
   spots are in rem. Below a wide screen the tiles keep to their grid and
   only lean a little (components/glance-scatter.css). */

export const TILE_SIZE = {
  small: { w: 11, h: 10.5 },
  wide: { w: 19, h: 10.5 },
  tall: { w: 11, h: 19 },
  big: { w: 21, h: 12 },
  lead: { w: 23, h: 18.5 },
} as const;

export type TileSize = keyof typeof TILE_SIZE;

export interface Spot {
  /** The tile's place in the list of stats */
  tile: number;
  /** Its top left corner inside the huddle */
  x: number;
  y: number;
  /** Its lean, in degrees */
  lean: number;
  /** Where two tiles cross, the higher lies on top */
  layer: number;
}

export interface Huddle {
  w: number;
  h: number;
  /** How far it hangs below the middle of its row */
  drop: number;
  spots: Spot[];
}

// How far a tile lies over the one under it: less than a tile's padding,
// so it never covers a word
const LAP = 0.6;
const { small, wide, big } = TILE_SIZE;
// Where the lower tile of a huddle starts, under a small or wide one
const UNDER = small.h - LAP;

// The huddles in the order they are dealt, by each tile's place in the
// list of stats (StatsBento.tsx)
const HUDDLES: Huddle[] = [
  // ventures built, the year's tile, on its own
  {
    w: 23,
    h: 18.5,
    drop: 0.3,
    spots: [{ tile: 0, x: 0, y: 0, lean: -2, layer: 1 }],
  },
  // companies over years
  {
    w: 14.5,
    h: UNDER + small.h,
    drop: -0.9,
    spots: [
      { tile: 1, x: 0, y: 0, lean: 3.5, layer: 2 },
      { tile: 2, x: 3.5, y: UNDER, lean: -3, layer: 1 },
    ],
  },
  // hackathons, the tall one, on its own
  {
    w: 11,
    h: 19,
    drop: 1.2,
    spots: [{ tile: 4, x: 0, y: 0, lean: 2.5, layer: 1 }],
  },
  // the Google result over first place wins
  {
    w: 19.5,
    h: UNDER + small.h,
    drop: -0.5,
    spots: [
      { tile: 3, x: 0, y: 0, lean: -2, layer: 2 },
      { tile: 5, x: 8.5, y: UNDER, lean: 4, layer: 1 },
    ],
  },
  // photo views beside YouTube views
  {
    w: small.w * 2 - LAP,
    h: 13.5,
    drop: 0.8,
    spots: [
      { tile: 6, x: 0, y: 0, lean: -4, layer: 1 },
      { tile: 7, x: small.w - LAP, y: 3, lean: 3, layer: 2 },
    ],
  },
  // the two YouTube channels
  {
    w: 14.5,
    h: UNDER + small.h,
    drop: -1,
    spots: [
      { tile: 8, x: 3.5, y: 0, lean: -3, layer: 2 },
      { tile: 10, x: 0, y: UNDER, lean: 2.5, layer: 1 },
    ],
  },
  // Instagram over LinkedIn
  {
    w: 0.5 + wide.w,
    h: UNDER + wide.h,
    drop: 0.9,
    spots: [
      { tile: 13, x: 0, y: 0, lean: 4, layer: 2 },
      { tile: 9, x: 0.5, y: UNDER, lean: -2.5, layer: 1 },
    ],
  },
  // Threads, all time over the past 90 days
  {
    w: 0.5 + big.w,
    h: big.h - LAP + small.h,
    drop: -0.4,
    spots: [
      { tile: 11, x: 0.5, y: 0, lean: 2, layer: 2 },
      { tile: 12, x: 0, y: big.h - LAP, lean: -4, layer: 1 },
    ],
  },
];

/** The huddles for these tiles. A tile no huddle names, such as a stat
    added later, lies on its own after the rest, so none is ever left out. */
export function huddlesOf(sizes: TileSize[]): Huddle[] {
  const dealt = new Set<number>();
  const huddles: Huddle[] = [];
  for (const huddle of HUDDLES) {
    const spots = huddle.spots.filter((spot) => spot.tile < sizes.length);
    if (spots.length > 0) {
      huddles.push({ ...huddle, spots });
    }
    for (const spot of spots) {
      dealt.add(spot.tile);
    }
  }
  for (const [tile, size] of sizes.entries()) {
    if (!dealt.has(tile)) {
      huddles.push({
        ...TILE_SIZE[size],
        drop: tile % 2 === 0 ? 0.6 : -0.6,
        spots: [{ tile, x: 0, y: 0, lean: tile % 2 === 0 ? -3 : 3, layer: 1 }],
      });
    }
  }
  return huddles;
}

/* The way in on a wide screen: the tiles pop up as one pile, wait a beat,
   then fly out to their spots one after the other, in a sweep round the
   pile. The same on every visit. */

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Way {
  /** From the tile's spot back to its place in the pile */
  dx: number;
  dy: number;
  /** Its lean in the pile, in degrees */
  lean: number;
  /** Its turn to leave, from 0 */
  turn: number;
}

// Most a tile leans while it waits in the pile, in degrees either way
const PILE_LEAN = 12;
// How far a tile lies off the middle of the pile, so it is a loose heap
const PILE_SPREAD = { x: 30, y: 18 };

const leanOf = (index: number) => (((index * 7919) % 29) / 14 - 1) * PILE_LEAN;

const offOf = (index: number, by: number, most: number) =>
  (((index * by) % 31) / 15 - 1) * most;

/** Each tile's way in, from where it lies and where the pile is */
export function waysIn(boxes: Box[], pile: { x: number; y: number }): Way[] {
  const ways = boxes.map((box, index) => {
    const dx = pile.x + offOf(index, 4937, PILE_SPREAD.x) - (box.x + box.w / 2);
    const dy = pile.y + offOf(index, 3251, PILE_SPREAD.y) - (box.y + box.h / 2);
    return { dx, dy, lean: leanOf(index), turn: 0 };
  });
  const order = ways
    .map((way, index) => ({ index, angle: Math.atan2(-way.dy, -way.dx) }))
    .sort((a, b) => a.angle - b.angle);
  for (const [turn, { index }] of order.entries()) {
    ways[index].turn = turn;
  }
  return ways;
}
