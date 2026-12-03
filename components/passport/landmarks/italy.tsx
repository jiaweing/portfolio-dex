import { arches, house, panes, ticks, waves } from "./parts";

/* Italy and the Vatican, drawn in a box 100 wide and 64 tall */

/** The Rialto Bridge, a gondola under it */
export const venice = (
  <>
    <path d="M6 44Q50 22 94 44" />
    <path className="t" d="M10 41Q50 20 90 41" />
    <path d="M18 54Q50 26 82 54M6 44V54H18M94 44V54H82" />
    <path
      className="t"
      d="M22 39V36M28 36V32.5M34 33.5V30M66 33.5V30M72 36V32.5M78 39V36"
    />
    <path d="M42 32V24H58V32M40 24L50 18L60 24" />
    <path className="t" d={arches(45, 55, 1, 32, 25)} />
    <path d={waves(57, 2, 98, 8)} />
    <path className="t" d={waves(62, 10, 90, 6)} />
    <path d="M26 55Q50 61 76 53L79 49" />
    <path className="t" d="M79 49l2 -2M78 51l2.6 -1M64 54V46" />
    <path
      className="pp-fill"
      d="M62.6 44.4a1.4 1.4 0 1 0 2.8 0a1.4 1.4 0 1 0 -2.8 0Z"
    />
    <path className="t" d="M66 47L57 59" />
  </>
);

/** Murano glass: a handled vase between a goblet and a bottle */
export const murano = (
  <>
    <path d="M6 62H94" />
    <path d="M42 62Q35 52 40 44Q45 36 46 30Q44 24 42 18H58Q56 24 54 30Q55 36 60 44Q65 52 58 62" />
    <path d="M40 18Q50 15 60 18" />
    <path d="M45 25Q34 22 38 34M55 25Q66 22 62 34" />
    <path
      className="t"
      d="M40 51Q50 47 60 51M40 43Q50 39 60 43M45 32Q50 30 55 32"
    />
    <path className="t" d="M44 56l2 -3l2 3M52 56l2 -3l2 3" />
    <path d="M17 40Q23 53 29 40ZM23 47V62M18 62H28" />
    <path d="M76 62V48Q76 44 79 42V35H82V42Q85 44 85 48V62" />
    <path className="t" d="M77 52H84M77 56H84" />
  </>
);

/** Burano's painted houses and the leaning bell tower */
export const burano = (
  <>
    <path d="M2 52H98" />
    <g transform="rotate(5 74 52)">
      <path d="M70 52V14H78V52" />
      <path className="t" d={arches(70.5, 77.5, 1, 22, 16)} />
      <path className="t" d={ticks(72, 76, 2, 28, 50)} />
      <path d="M69 14L74 6L79 14Z" />
    </g>
    <path d={house(4, 13, 34, 28, 52)} />
    <path d={house(17, 12, 36, 30, 52)} />
    <path d={house(29, 14, 33, 27, 52)} />
    <path d={house(43, 13, 37, 31, 52)} />
    <path d={house(56, 12, 35, 29, 52)} />
    <path d={house(82, 14, 36, 30, 52)} />
    <path className="t" d={panes(6, 15, 2, 39)} />
    <path className="t" d={panes(19, 27, 2, 40)} />
    <path className="t" d={panes(31, 41, 3, 37)} />
    <path className="t" d={panes(45, 54, 2, 41)} />
    <path className="t" d={panes(58, 66, 2, 39)} />
    <path className="t" d={panes(84, 94, 2, 40)} />
    <path
      className="t"
      d="M9 52V46H12V52M22 52V46H25V52M48 52V46H51V52M87 52V46H90V52"
    />
    <path d={waves(57, 4, 96, 8)} />
    <path className="t" d={waves(62, 12, 88, 6)} />
  </>
);

/** Brunelleschi's dome over the Duomo, Giotto's bell tower beside it */
export const florence = (
  <>
    <path d="M2 62H98" />
    <path d="M10 62V12H20V62M9 12H21" />
    <path className="t" d={arches(11.5, 18.5, 1, 22, 15)} />
    <path
      className="t"
      d="M10 26H20M10 40H20M13 30V36M17 30V36M13 44V50M17 44V50"
    />
    <path d="M20 50H92V62" />
    <path className="t" d={panes(24, 88, 9, 54)} />
    <path d="M28 50V43H72V50" />
    <path className="t" d={panes(31, 69, 6, 45.4, 1.6)} />
    <path d="M30 43Q30 16 50 13Q70 16 70 43" />
    <path d="M40 43Q40 20 50 13M60 43Q60 20 50 13" />
    <path className="t" d="M33 30Q50 25 67 30" />
    <path d="M47 13V7H53V13M46.5 7L50 2L53.5 7" />
  </>
);

/** The Leaning Tower of Pisa, with the baptistery's dome beside it */
export const pisa = (
  <>
    <path d="M2 62H98" />
    <path d="M6 62V48Q6 37 16 35Q26 37 26 48V62" />
    <path className="t" d={arches(7, 25, 3, 62, 52)} />
    <path className="t" d="M6 48H26M16 35V32" />
    <g transform="rotate(5 50 62)">
      <path d="M38 62V12H62V62" />
      <path d="M37 52H63M37 44H63M37 36H63M37 28H63M37 20H63" />
      <path className="t" d={arches(38, 62, 5, 62, 54)} />
      <path className="t" d={arches(38, 62, 6, 52, 45.5)} />
      <path className="t" d={arches(38, 62, 6, 44, 37.5)} />
      <path className="t" d={arches(38, 62, 6, 36, 29.5)} />
      <path className="t" d={arches(38, 62, 6, 28, 21.5)} />
      <path className="t" d={arches(38, 62, 6, 20, 13.5)} />
      <path d="M41 12V5H59V12M40 5H60" />
      <path className="t" d={arches(41, 59, 4, 12, 6.5)} />
    </g>
  </>
);

/** A lighthouse on the rocks of the Gulf of La Spezia */
export const laSpezia = (
  <>
    <path className="t" d="M40 34Q62 26 98 30" />
    <path d="M2 62Q8 50 18 48L32 46Q40 48 44 62" />
    <path className="t" d="M8 58L14 52M20 60L26 50M30 60L36 50" />
    <path d="M20 47L22 22H30L32 47" />
    <path className="t" d="M21 40H31M21.6 32H30.4" />
    <path d="M19 22H33M22 22V16H30V22M21.5 16Q26 11 30.5 16" />
    <path className="t" d="M33 18L46 14M33 20L46 22" />
    <path d={waves(54, 44, 98, 5)} />
    <path className="t" d={waves(60, 50, 96, 4)} />
    <path d="M60 50L63 53H77L80 50Z" />
    <path d="M70 50V32M70 33L79 48H70M69 35L62 48H69" />
  </>
);

/** Manarola, one of the Cinque Terre: tall painted houses on its rock */
export const cinqueTerre = (
  <>
    <path d="M14 62Q18 51 25 48L70 46Q80 49 84 62" />
    <path
      className="t"
      d="M22 58L28 52M34 60L40 50M48 60L52 49M62 60L66 50M74 60L76 52"
    />
    <path d={house(25, 9, 27, 22, 48)} />
    <path d={house(34, 9, 22, 17, 47)} />
    <path d={house(43, 10, 17, 12, 46)} />
    <path d={house(53, 9, 21, 16, 46)} />
    <path d={house(62, 9, 26, 21, 46)} />
    <path d={house(71, 8, 33, 29, 47)} />
    <path className="t" d={panes(27, 32, 2, 31, 1.6)} />
    <path className="t" d={panes(27, 32, 2, 38, 1.6)} />
    <path className="t" d={panes(36, 41, 2, 26, 1.6)} />
    <path className="t" d={panes(36, 41, 2, 34, 1.6)} />
    <path className="t" d={panes(45, 51, 2, 21, 1.6)} />
    <path className="t" d={panes(45, 51, 2, 30, 1.6)} />
    <path className="t" d={panes(55, 60, 2, 25, 1.6)} />
    <path className="t" d={panes(55, 60, 2, 33, 1.6)} />
    <path className="t" d={panes(64, 69, 2, 30, 1.6)} />
    <path className="t" d={panes(64, 69, 2, 38, 1.6)} />
    <path className="t" d={panes(73, 77, 2, 37, 1.6)} />
    <path d={waves(56, 2, 16, 2)} />
    <path d={waves(57, 84, 98, 2)} />
    <path d="M3 61L5 63H12L14 61Z" />
  </>
);

/** The Colosseum, its outer ring broken down on one side */
const ring = (x: number, base: number, rise: number) =>
  base - rise * (1 - ((x - 49) / 41) ** 2);

export const rome = (
  <>
    <path d="M2 62H98" />
    <path d="M8 62V25Q40 14 70 18L74 24L79 22L83 30L88 30L90 38V62" />
    <path d={`M8 47Q49 ${ring(49, 47, 12)} 90 47`} />
    <path d="M8 37Q46 27 89 37" />
    <path d="M8 29Q40 19 72 22" />
    <path className="t" d={arches(10, 88, 9, 62, (x) => ring(x, 49, 6))} />
    <path
      className="t"
      d={arches(
        10,
        88,
        9,
        (x) => ring(x, 47, 6) - 1,
        (x) => ring(x, 39, 6)
      )}
    />
    <path
      className="t"
      d={arches(
        10,
        70,
        7,
        (x) => ring(x, 37, 6) - 1,
        (x) => ring(x, 31, 6)
      )}
    />
    <path className="t" d={panes(12, 64, 9, 23.5, 1.8)} />
  </>
);

/** St Peter's Basilica, its dome over the facade */
export const vatican = (
  <>
    <path d="M2 62H98" />
    <path d="M32 24Q32 7 50 5Q68 7 68 24" />
    <path className="t" d="M41 24Q41 10 50 5M59 24Q59 10 50 5" />
    <path d="M47.5 5V2.5H52.5V5M50 2.5V0.5" />
    <path d="M30 31V24H70V31" />
    <path className="t" d={ticks(33, 67, 8, 25, 30)} />
    <path d="M8 62V40H92V62M8 40V36H38M62 36H92V40" />
    <path d="M38 36L50 30L62 36Z" />
    <path className="t" d={ticks(10, 90, 14, 36, 33)} />
    <path className="t" d={ticks(12, 88, 12, 42, 62)} />
    <path className="t" d={arches(40, 60, 3, 62, 52)} />
  </>
);
