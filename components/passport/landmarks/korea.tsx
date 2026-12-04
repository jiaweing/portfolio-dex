import { arches, ticks, waves } from "./parts";

/* Seoul, Jeju, Busan, Gyeongju and Daegu, drawn in a box 100 wide and 64
   tall */

/** Gwanghwamun, the gate of Gyeongbokgung: a stone base with three arches
    under a two-tier roof */
export const seoul = (
  <>
    <path d="M2 62H98" />
    <path d="M14 62V40H86V62M12 40H88" />
    <path d={arches(26, 74, 3, 62, 47)} />
    <path className="t" d="M14 47H24M76 47H86M14 54H24M76 54H86" />
    <path className="t" d={ticks(28, 72, 6, 40, 34)} />
    <path d="M26 34H74" />
    <path d="M8 31Q14 34 24 32L30 27H70L76 32Q86 34 92 31" />
    <path className="t" d="M24 32H76" />
    <path className="t" d={ticks(37, 63, 4, 27, 22)} />
    <path d="M34 22H66" />
    <path d="M18 19Q24 22 32 20L38 13H62L68 20Q76 22 82 19" />
    <path className="t" d="M32 20H68M38 13L35 10.6M62 13L65 10.6" />
  </>
);

/** Seongsan Ilchulbong, the crater peak over the sea, with the sunrise it
    is named for */
export const jeju = (
  <>
    <path d="M6 54Q16 50 24 40L32 22Q40 18 50 19Q60 18 68 22L76 40Q84 50 94 54" />
    <path
      className="t"
      d="M32 22Q36 26 40 24Q45 27 50 24Q55 27 60 24Q64 26 68 22M36 25L30 44M44 26L40 48M56 26L60 48M64 25L70 44"
    />
    <circle cx={84} cy={13} r={5.5} />
    <path
      className="t"
      d="M84 4V2M93 13H95M90.4 6.6L91.8 5.2M77.6 6.6L76.2 5.2"
    />
    <path d={waves(57, 2, 98, 8)} />
    <path className="t" d={waves(62, 10, 90, 6)} />
  </>
);

/** Gamcheon Culture Village: little painted houses stacked up the hill */
const ROWS: [number, number[]][] = [
  [62, [4, 20, 36, 52, 68, 84]],
  [51, [26, 42, 58, 74]],
  [40, [48, 64, 80]],
  [29, [70, 86]],
];
const houses = ROWS.flatMap(([base, xs]) =>
  xs.map((x) => `M${x} ${base}V${base - 9}H${x + 13}V${base}`)
).join("");
const windows = ROWS.flatMap(([base, xs]) =>
  xs.map((x) => `M${x + 3} ${base - 6}h3v3h-3ZM${x + 8} ${base - 6}h3v3h-3Z`)
).join("");
export const busan = (
  <>
    <path d="M2 62H98" />
    <path d={houses} />
    <path className="t" d={windows} />
    <path className="t" d="M2 50Q28 40 48 30Q70 20 98 16" />
  </>
);

/** Seokgatap, the stone pagoda in the courtyard of Bulguksa */
export const gyeongju = (
  <>
    <path d="M2 62H98" />
    <path d="M30 62V55H70V62M34 55V49H66V55" />
    <path className="t" d="M34 52H66" />
    <path d="M40 49V40H60V49" />
    <path d="M28 40Q30 37 34 37H66Q70 37 72 40Z" />
    <path d="M42 37V31H58V37" />
    <path d="M32 31Q34 28 37 28H63Q66 28 68 31Z" />
    <path d="M44 28V23H56V28" />
    <path d="M36 23Q38 20 41 20H59Q62 20 64 23Z" />
    <path d="M50 20V8" />
    <path className="t" d="M47 16H53M47.6 13H52.4M48.2 10H51.8" />
    <circle className="pp-fill" cx={50} cy={6} r={1.6} />
    <path d="M10 62V55M4 55L10 40L16 55ZM90 62V55M84 55L90 40L96 55Z" />
  </>
);

/** 83 Tower over E-World, with the park's wheel beside it */
export const daegu = (
  <>
    <path d="M2 62H98" />
    <path d="M40 62V55H60V62" />
    <path d="M47.4 55L48.6 23M52.6 55L51.4 23" />
    <path d="M40 23H60L56 15H44Z" />
    <path className="t" d={ticks(45, 55, 5, 21, 17)} />
    <path d="M45 15L47 9H53L55 15M50 9V2" />
    <circle cx={22} cy={38} r={14} />
    <path className="t" d="M22 24V52M8 38H36M12 28L32 48M32 28L12 48" />
    <path d="M22 38L14 62M22 38L30 62" />
  </>
);
