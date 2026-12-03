import { arches, crenels, house, panes, ticks, waves } from "./parts";

/* Scotland's landmarks, drawn in a box 100 wide and 64 tall */

/** The University of Glasgow's Gilbert Scott tower and its two wings */
export const glasgow = (
  <>
    <path d="M2 62H98" />
    <path d="M8 62V42L12 37H40M60 37H88L92 42V62" />
    <path className="t" d={arches(10, 39, 5, 56, () => 45)} />
    <path className="t" d={arches(61, 90, 5, 56, () => 45)} />
    <path d="M40 62V22H60V62" />
    <path className="t" d={arches(42, 58, 2, 36, () => 25)} />
    <path className="t" d={arches(43, 57, 2, 54, () => 44)} />
    <path d="M38 22H62M40 22L44 17H56L60 22" />
    <path d="M44 17L50 1L56 17" />
    <path className="t" d="M46.2 12H53.8M47.8 7H52.2M50 1V17" />
    <path d="M38.5 22V16M61.5 22V16" />
    <path className="t" d="M37.2 17L38.5 13L39.8 17M60.2 17L61.5 13L62.8 17" />
  </>
);

/** Edinburgh Castle on its crag */
export const edinburgh = (
  <>
    <path d="M2 62C10 56 12 47 22 44L34 42C44 40 56 42 66 41L80 44C88 46 94 54 98 62" />
    <path
      className="t"
      d="M10 58L16 51M18 60L26 49M30 61L38 46M44 61L50 44M58 61L62 44M70 60L74 46M82 60L84 49"
    />
    <path d="M22 44V34H46V42" />
    <path d={crenels(22, 46, 34, 5)} />
    <path d="M46 42V26H72V41" />
    <path d={crenels(46, 72, 26, 6)} />
    <path d="M72 41V30H80V44" />
    <path d={crenels(72, 80, 30, 2)} />
    <path className="t" d={arches(48, 70, 4, 40, () => 31, 0.5)} />
    <path className="t" d={panes(25, 43, 4, 38, 1.8)} />
    <path d="M60 26V15" />
    <path className="pp-fill" d="M60 15H67L65 17.5L67 20H60Z" />
  </>
);

/** Inverness Castle over the River Ness */
export const inverness = (
  <>
    <path d="M2 50Q30 41 60 43Q80 45 98 52" />
    <path d={waves(56, 2, 98, 8)} />
    <path className="t" d={waves(61, 8, 92, 7)} />
    <path d="M30 44V25H64V44" />
    <path d={crenels(30, 64, 25, 7)} />
    <path d="M20 47V20H30V44" />
    <path d={crenels(20, 30, 20, 2)} />
    <path d="M64 44V18H74V46" />
    <path d={crenels(64, 74, 18, 2)} />
    <path className="t" d={arches(33, 61, 5, 40, () => 31)} />
    <path className="t" d={ticks(23, 27, 2, 27, 33)} />
    <path className="t" d={ticks(67, 71, 2, 25, 31)} />
    <path d="M69 18V9" />
    <path className="pp-fill" d="M69 9H75L73 11L75 13H69Z" />
  </>
);

/** The Old Man of Storr, Isle of Skye, under the Storr's cliffs */
export const skye = (
  <>
    <path d="M46 62L50 46L54 34L58 22L62 14L68 10L74 14L78 12L84 20L92 30L98 40" />
    <path className="t" d={ticks(62, 78, 5, 16, 32)} />
    <path className="t" d="M84 22V34M88 26V38M56 30V44" />
    <path d="M30 62L31 46Q31 30 33 20Q35 10 38 6Q42 8 41 18Q40 30 42 46L44 62" />
    <path
      className="t"
      d="M34 16L39 19M33 26L40 30M32 36L41 40M32 46L42 50M32 55L43 58"
    />
    <path d="M18 62L19 50Q20 40 23 36Q26 40 25 50L26 62" />
    <path d="M2 62Q20 58 46 60" />
    <path className="t" d="M2 50H16M5 54H14" />
    <path
      className="t"
      d="M8 14q2 -2 4 0q2 -2 4 0M18 9q1.6 -1.6 3.2 0q1.6 -1.6 3.2 0"
    />
  </>
);

/** Buachaille Etive Mor over Glen Coe, with the climbers' hut below */
export const glenCoe = (
  <>
    <path d="M2 62L22 40L30 44L48 6L58 22L64 20L80 40L98 50" />
    <path
      className="t"
      d="M48 6L44 26L40 38M48 6L53 30L52 42M58 22L60 36M64 20L70 34"
    />
    <path className="t" d="M47 10L50 12M45 16L51 18M43 22L53 24" />
    <path d={house(62, 16, 54, 47)} />
    <path d="M74 50V46H76V52" />
    <path className="t" d="M68 62V57H72V62M64 56h2v2h-2ZM74 56h2v2h-2Z" />
    <path className="t" d="M2 60Q18 56 34 59T58 58" />
    <path className="t" d={ticks(8, 50, 8, 52, 50)} />
  </>
);

/** Ben Lomond over Loch Lomond, a sail on the water */
export const lochLomond = (
  <>
    <path d="M2 42L20 30L34 12L46 24L56 20L74 34L98 38" />
    <path className="t" d="M34 12L32 24L28 32M34 12L40 26M56 20L58 30" />
    <path className="t" d="M40 42L60 32L78 40" />
    <path d="M2 43H98" />
    <path d={waves(49, 4, 96, 8)} />
    <path className="t" d={waves(55, 10, 90, 7)} />
    <path className="t" d={waves(61, 18, 84, 5)} />
    <path d="M58 46L61 50H75L78 46Z" />
    <path d="M68 46V32L76 44Z" />
    <path className="t" d="M66 44L60 36V44" />
  </>
);

/** Portree's painted harbour front, on the Isle of Skye */
export const portree = (
  <>
    <path d="M2 50H98" />
    <path d={house(6, 12, 36, 29, 50)} />
    <path d={house(18, 12, 38, 31, 50)} />
    <path d={house(30, 14, 34, 26, 50)} />
    <path d={house(44, 12, 37, 30, 50)} />
    <path d={house(56, 14, 34, 27, 50)} />
    <path d={house(70, 12, 38, 31, 50)} />
    <path d={house(82, 12, 35, 28, 50)} />
    <path className="t" d={panes(8, 16, 2, 40)} />
    <path className="t" d={panes(20, 28, 2, 42)} />
    <path className="t" d={panes(32, 42, 3, 38)} />
    <path className="t" d={panes(46, 54, 2, 41)} />
    <path className="t" d={panes(58, 68, 3, 38)} />
    <path className="t" d={panes(72, 80, 2, 42)} />
    <path className="t" d={panes(84, 92, 2, 39)} />
    <path className="t" d={ticks(4, 96, 12, 51, 53)} />
    <path d={waves(57, 4, 96, 8)} />
    <path d="M30 58L33 61H45L48 58Z" />
    <path className="t" d="M39 58V52L44 57" />
  </>
);

/** Urquhart Castle on Loch Ness, and a long neck in the water */
export const lochNess = (
  <>
    <path className="t" d="M44 30Q66 20 98 26" />
    <path d="M2 46Q14 40 30 42L44 45" />
    <path d="M10 43V16H24V24L22 28L24 32V42" />
    <path d={crenels(10, 24, 16, 3)} />
    <path className="t" d="M15 22V26M19 22V26M15 31V35" />
    <path d="M24 40V33L28 35L32 30L36 36L40 34V44" />
    <path d={waves(51, 2, 98, 9)} />
    <path className="t" d={waves(58, 6, 94, 8)} />
    <path d="M58 51Q57 37 63 32Q69 29 72 33L68 35Q64 37 64 51" />
    <path className="pp-fill" d="M67.4 32.6a0.9 0.9 0 1 0 0.1 0Z" />
    <path d="M72 51Q77 42 82 51M84 51Q88 45 92 51" />
  </>
);
