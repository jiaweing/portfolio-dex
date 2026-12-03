import { arches, panes, ticks, waves } from "./parts";

/* London, Paris and the lakes, drawn in a box 100 wide and 64 tall */

/** Big Ben, with the Palace of Westminster either side */
export const london = (
  <>
    <path d="M2 62H98" />
    <path d="M4 62V50H42M58 44H96V62" />
    <path className="t" d={arches(6, 40, 6, 60, 53)} />
    <path className="t" d={arches(60, 94, 7, 58, 48)} />
    <path className="t" d={ticks(62, 94, 9, 44, 40)} />
    <path d="M42 62V24H58V62" />
    <path className="t" d={ticks(45.5, 54.5, 4, 27, 60)} />
    <path d="M40 24V12H60V24" />
    <circle cx={50} cy={18} r={4.4} />
    <path className="t" d="M50 18V15.2M50 18L52.4 19.4" />
    <path d="M41 12L44 8H56L59 12" />
    <path d="M44 8L50 0.5L56 8" />
    <path className="t" d="M42 8V4M58 8V4M47.4 5H52.6" />
  </>
);

/** The Eiffel Tower */
export const paris = (
  <>
    <path d="M8 62H92" />
    <path d="M27 62Q39 45 45 22M73 62Q61 45 55 22" />
    <path d="M36 62Q50 46 64 62" />
    <path d="M31 50H69M40 35H60M45 22H55" />
    <path className="t" d="M32 48H68M41 33.5H59" />
    <path
      className="t"
      d="M33 57L39 50M67 57L61 50M41 48L45 36M59 48L55 36M38 50L44 41M62 50L56 41"
    />
    <path className="t" d="M46 34L53.5 23M54 34L46.5 23" />
    <path d="M45 22L47.5 8H52.5L55 22" />
    <path className="t" d="M46.6 15H53.4" />
    <path d="M47.5 8L48.6 5H51.4L52.5 8M50 5V0.5" />
    <path className="t" d="M12 62q2 -4 4 0q2 -4 4 0M80 62q2 -4 4 0q2 -4 4 0" />
  </>
);

/** Monte San Salvatore over Lake Lugano, a palm on the front */
export const lugano = (
  <>
    <path d="M2 40Q16 30 30 40" />
    <path d="M28 46Q43 15 50 12Q57 15 72 46" />
    <path d="M70 44Q86 34 98 40" />
    <path className="t" d="M44 26L48 30M41 33L49 38M54 22L58 30M56 34L62 40" />
    <path className="t" d="M50 12V9M48.4 10H51.6" />
    <path d="M2 46H98" />
    <path d={waves(52, 26, 98, 6)} />
    <path className="t" d={waves(58, 32, 94, 5)} />
    <path d="M14 62Q16 54 15 46" />
    <path d="M15 46q-6 -1 -10 3M15 46q6 -1 10 3M15 46q-3 -5 -9 -5M15 46q3 -5 9 -5M15 46q0 -4 1 -7" />
    <path d="M60 50L62 53H74L76 50Z" />
  </>
);

/** A lakeside villa at Bellagio, on Lake Como */
export const bellagio = (
  <>
    <path d="M2 34L18 20L30 28L46 10L60 24L72 18L98 32" />
    <path className="t" d="M46 10L42 22M46 10L52 20M72 18L74 26M18 20L16 28" />
    <path d="M2 48H98" />
    <path d="M30 48V34H62V48" />
    <path d="M28 34L46 28L64 34" />
    <path d="M54 34V25H60V34M53 25L57 21L61 25" />
    <path className="t" d={arches(32, 52, 4, 48, 41)} />
    <path className="t" d={panes(32, 50, 4, 36)} />
    <path className="t" d={panes(55, 58, 1, 28)} />
    <path d="M22 48Q18 38 22 26Q26 38 22 48M70 48Q66 36 70 23Q74 36 70 48M78 48Q75 40 78 32Q81 40 78 48" />
    <path d={waves(54, 4, 96, 8)} />
    <path className="t" d={waves(60, 12, 88, 6)} />
    <path d="M10 56L14 59H30L33 56Z" />
  </>
);

/** The Duomo di Milano and its forest of spires */
export const milan = (
  <>
    <path d="M4 62H96" />
    <path d="M12 62V36L50 24L88 36V62" />
    <path className="t" d="M20 40L50 30L80 40" />
    <path d="M12 36V22M24 32V20M36 28V17M64 28V17M76 32V20M88 36V22" />
    <path
      className="t"
      d="M10.8 24L12 19L13.2 24M22.8 22L24 17L25.2 22M34.8 19L36 14L37.2 19M62.8 19L64 14L65.2 19M74.8 22L76 17L77.2 22M86.8 24L88 19L89.2 24"
    />
    <path className="t" d={ticks(18, 82, 9, 30, 24)} />
    <path d="M50 24V6" />
    <path d="M48.4 9L50 3L51.6 9" />
    <path className="pp-fill" d="M49 2.4a1 1 0 1 0 2 0a1 1 0 1 0 -2 0Z" />
    <path className="t" d={arches(16, 84, 5, 62, 50)} />
    <path className="t" d={arches(44, 56, 1, 46, 35)} />
    <path className="t" d={ticks(18, 82, 9, 44, 47)} />
  </>
);
