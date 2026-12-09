import { arches, ticks, waves } from "./parts";

/* Manila, Batam, Johor Bahru, Tanjung Pinang, Bangkok, Khao Yai, Hat Yai,
   Penang, Kuala Lumpur, Genting Highlands, Taipei, Taichung, Zhangjiajie
   and Changsha, drawn in a box 100 wide and 64 tall */

/** A jeepney, Manila's painted road king */
export const manila = (
  <>
    <path className="t" d="M2 61H98" />
    <path d="M10 53V36H70V53M8 36H72" />
    <path className="t" d="M12 33H68M14 33V36M40 33V36M66 33V36" />
    <path d="M70 53V43L84 41L89 45V53H70M89 50H93" />
    <path
      className="t"
      d="M14 38H64V45H14ZM22 38V45M30 38V45M38 38V45M46 38V45M54 38V45"
    />
    <path className="t" d="M10 49H89M74 45H86" />
    <path d="M80 41l1 -4l2.4 1l-1 3" />
    <path d="M60 36V29" />
    <path className="pp-fill" d="M60 29L65 30.5L60 32Z" />
    <circle cx={24} cy={54} r={6} />
    <circle cx={78} cy={54} r={6} />
    <path
      className="pp-fill"
      d="M22.4 54a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0ZM76.4 54a1.6 1.6 0 1 0 3.2 0a1.6 1.6 0 1 0 -3.2 0Z"
    />
  </>
);

/** The Barelang Bridge, its cables fanned from two towers */
export const batam = (
  <>
    <path d="M2 44H98" />
    <path className="t" d="M2 47H98" />
    <path d="M26 60L29 12M34 60L31 12M27.6 36H32.4M29 12H31" />
    <path d="M66 60L69 12M74 60L71 12M67.6 36H72.4M69 12H71" />
    <path
      className="t"
      d="M30 15L6 44M30 15L12 44M30 15L18 44M30 15L24 44M30 15L36 44M30 15L42 44M30 15L48 44M70 15L52 44M70 15L58 44M70 15L64 44M70 15L76 44M70 15L82 44M70 15L88 44M70 15L94 44"
    />
    <path d={waves(56, 2, 98, 8)} />
    <path className="t" d={waves(61, 10, 90, 6)} />
  </>
);

/** The Sultan Abu Bakar State Mosque, Johor Bahru */
export const johorBahru = (
  <>
    <path d="M2 62H98" />
    <path d="M14 62V40H86V62M12 40H88" />
    <path className="t" d={arches(16, 84, 8, 62, 49)} />
    <path className="t" d={ticks(16, 84, 18, 40, 37.6)} />
    <path d="M44 40V21H56V40" />
    <path className="t" d={arches(46, 54, 2, 34, 25)} />
    <path d="M44 21Q44 15 50 11Q56 15 56 21Z" />
    <path d="M50 11V5" />
    <path
      className="t"
      d="M51.6 3.4a2 2 0 1 1 -1.6 -1.6a1.4 1.4 0 1 0 1.6 1.6Z"
    />
    <path d="M14 40V26H22V40M14 26Q18 20 22 26M18 23V19" />
    <path d="M78 40V26H86V40M78 26Q82 20 86 26M82 23V19" />
    <path className="t" d={arches(15, 21, 1, 36, 29)} />
    <path className="t" d={arches(79, 85, 1, 36, 29)} />
  </>
);

/** The Sultan Riau Grand Mosque on Penyengat, across the water from
    Tanjung Pinang: a row of small domes and a minaret at each end */
export const tanjungPinang = (
  <>
    <path d="M2 62H98" />
    <path d="M14 62V42H86V62M12 42H88" />
    <path className="t" d={arches(18, 82, 7, 62, 50)} />
    <path d="M42 42Q50 26 58 42M50 34V27" />
    <path
      className="t"
      d="M18 42Q22 36 26 42M28 42Q32 36 36 42M64 42Q68 36 72 42M74 42Q78 36 82 42"
    />
    <path d="M4 62V24H10V62M4 24L7 16L10 24M90 62V24H96V62M90 24L93 16L96 24" />
    <path className="t" d="M4 34H10M4 46H10M90 34H96M90 46H96" />
  </>
);

/** Wat Arun: the tall central prang between two small ones, on its
    terraces by the river */
export const bangkok = (
  <>
    <path d="M2 62H98" />
    <path d="M8 62V56H92M30 56V51H70V56M36 51V47H64V51" />
    <path d="M41 47Q41 22 50 6Q59 22 59 47M50 6V1" />
    <path className="t" d="M42 40H58M43 33H57M45 26H55M47 19H53" />
    <path d="M13 56Q13 42 18 32Q23 42 23 56M18 32V28M77 56Q77 42 82 32Q87 42 87 56M82 32V28" />
    <path className="t" d="M14 48H22M15 41H21M78 48H86M79 41H85" />
  </>
);

/** Haew Suwat, the waterfall in Khao Yai, dropping between two cliffs */
export const khaoYai = (
  <>
    <path d="M2 62V30Q10 24 18 26L34 22L31 54M98 62V28Q90 22 82 25L66 21L69 54M34 22H66" />
    <path className="t" d={ticks(38, 62, 5, 23, 52)} />
    <path className="t" d="M8 40L14 36M10 48L18 44M86 38L92 34M84 46L92 42" />
    <path d="M6 27L10 17L14 27ZM86 24L90 14L94 24Z" />
    <path d={waves(56, 20, 80, 6)} />
    <path className="t" d={waves(61, 26, 74, 4)} />
  </>
);

/** The cable car over the hills of Hat Yai Municipal Park */
export const hatYai = (
  <>
    <path d="M2 62Q20 40 40 50Q60 34 80 44Q90 40 98 46" />
    <path d="M2 14L98 34" />
    <path className="t" d="M2 17L98 37" />
    <path d="M48 23.6V30M40 30H56V44H40Z" />
    <path className="t" d="M42 33H54V38H42ZM48 33V38" />
    <path d="M82 45L84 31M88 45L86 31M83 31H87" />
  </>
);

/** Taipei 101: eight flared tiers on a tapered base, the hills of Xinyi
    behind it */
export const taipei = (
  <>
    <path d="M2 62H98" />
    <path
      className="t"
      d="M2 62Q12 48 22 54Q28 50 36 56M64 56Q72 46 82 52Q90 46 98 54"
    />
    <path d="M38 62L42 44H58L62 62" />
    <path className="t" d="M41.4 50H58.6M40.3 56H59.7" />
    <circle className="t" cx={50} cy={47} r={1.6} />
    <path d="M44 44L42 40H58L56 44M44 40L42 36H58L56 40M44 36L42 32H58L56 36M44 32L42 28H58L56 32M44 28L42 24H58L56 28M44 24L42 20H58L56 24M44 20L42 16H58L56 20M44 16L42 12H58L56 16" />
    <path className="t" d="M50 44V12" />
    <path d="M46 12V8H54V12M48 8V5H52V8M50 5V0" />
  </>
);

/** The wind turbines along the shore at Gaomei Wetlands, Taichung, at
    sunset, with the boardwalk out over the water */
export const taichung = (
  <>
    <path d="M2 46H98" />
    <path d="M38 46A10 10 0 0 1 58 46" />
    <path className="t" d="M42 50H54M45 53H51" />
    <path d="M14 46V15M14 14V2M14 14L3.6 20M14 14L24.4 20" />
    <circle className="pp-fill" cx={14} cy={14} r={1.4} />
    <path d="M30 46V31M30 30L36.6 27.6M30 30L28.8 36.9M30 30L24.6 25.5" />
    <circle className="pp-fill" cx={30} cy={30} r={1.1} />
    <path d="M80 46V19M80 18L86.4 10.3M80 18L83.4 27.4M80 18L70.2 16.3" />
    <circle className="pp-fill" cx={80} cy={18} r={1.3} />
    <path d="M38 62L46 47M62 62L54 47" />
    <path className="t" d="M44.9 51H55.1M42.8 55H57.2M40.6 59H59.4" />
    <path className="t" d={waves(54, 2, 34, 4)} />
    <path className="t" d={waves(54, 66, 98, 4)} />
    <path className="t" d={waves(59, 6, 30, 3)} />
    <path className="t" d={waves(59, 70, 94, 3)} />
  </>
);

/** The sandstone pillars of Zhangjiajie, pines on their tops, rising out
    of the mist */
export const zhangjiajie = (
  <>
    <path d="M2 62H98" />
    <path d="M6 62L7 48L6 38L8 30L7 24Q9 20 11.5 21Q15 20 16 24L15 32L17 42L16 62" />
    <path d="M24 62L25 44L23 34L25 26L24 16Q27 12 29.5 13Q33 12 34 16L33 28L35 40L34 62" />
    <path d="M42 62L43 40L41 28L43 18L42 8Q46 3 49 5Q54 4 55 9L53 22L55 34L54 62" />
    <path d="M64 62L65 46L63 36L65 28L64 22Q67 18 69.5 19Q73 18 74 22L73 32L75 44L74 62" />
    <path d="M84 62L85 50L83 42L85 36Q87 32 90 33Q93 33 94 37L93 46L95 62" />
    <path
      className="t"
      d="M10 21l1.5 -4l1.5 4M28 13l1.5 -4l1.5 4M44.5 5.5l2 -5l2 5M50.5 5l1.5 -3.5l1.5 3.5M68 19l1.5 -4l1.5 4M88 33l1.5 -4l1.5 4"
    />
    <path
      className="t"
      d="M11 28V40M28 20V34M47 14V30M50 34V46M69 26V38M89 40V50"
    />
    <path className="t" d={waves(52, 2, 98, 8)} />
    <path className="t" d={waves(57, 10, 90, 6)} />
  </>
);

/** Aiwan Pavilion on Yuelu Mountain, Changsha: two sweeping eaves among
    the maples */
export const changsha = (
  <>
    <path d="M2 62H98" />
    <path d="M30 62V57H70V62" />
    <path d="M36 57V40M64 57V40" />
    <path className="t" d="M44 57V40M56 57V40M34 59.5H66" />
    <path d="M22 36Q30 41 50 40Q70 41 78 36Q68 36 64 32H36Q32 36 22 36Z" />
    <path className="t" d="M40 33V39M45 33V40M50 33V40M55 33V40M60 33V39" />
    <path d="M40 32V26M60 32V26" />
    <path d="M30 26Q37 29 50 28Q63 29 70 26Q63 26 59 21H41Q37 26 30 26Z" />
    <path className="t" d="M45 22V27.5M50 22V28M55 22V27.5" />
    <path d="M47 21Q50 17 53 21M50 18V13" />
    <circle className="pp-fill" cx={50} cy={11.6} r={1.5} />
    <path d="M12 62V48M4 48Q0 40 6 36Q6 28 13 30Q19 27 20 34Q22 41 17 46Q11 50 4 48Z" />
    <path d="M88 62V48M96 48Q100 40 94 36Q94 28 87 30Q81 27 80 34Q78 41 83 46Q89 50 96 48Z" />
    <path className="t" d="M8 40l3 3M13 34l3 3M84 34l3 3M89 40l3 3" />
  </>
);

/** One storey of the Kek Lok Si pagoda: its wall, then the eave over it
    with the tips turned up */
const storey = (bottom: number, top: number, half: number) => {
  const l = 50 - half;
  const rr = 50 + half;
  return `M${l} ${bottom}V${top}M${rr} ${bottom}V${top}M${l - 3} ${top - 1}Q${
    l - 1
  } ${top + 1} ${l + 1} ${top}H${rr - 1}Q${rr + 1} ${top + 1} ${rr + 3} ${
    top - 1
  }`;
};

// Each storey's foot, head and half width, from the ground up
const STOREYS: [number, number, number][] = [
  [57, 50, 12],
  [49, 43, 10.5],
  [42, 36.5, 9],
  [35.5, 30.5, 7.5],
  [29.5, 25, 6],
  [24, 20.5, 4.5],
];

/** The Pagoda of Ten Thousand Buddhas at Kek Lok Si, Penang: Chinese
    storeys at the foot, a Burmese stupa for a crown, on the hill at Air
    Itam */
export const penang = (
  <>
    <path d="M2 62H98" />
    <path
      className="t"
      d="M2 62Q12 46 24 52Q30 48 34 54M66 54Q72 44 84 50Q92 46 98 52"
    />
    <path d="M34 62V57H66V62" />
    <path d={STOREYS.map(([b, t, h]) => storey(b, t, h)).join("")} />
    <path
      className="t"
      d={STOREYS.slice(0, 4)
        .map(([b, t, h]) =>
          arches(50 - h + 2, 50 + h - 2, Math.round(h / 3), b, t + 2)
        )
        .join("")}
    />
    <path d="M45.5 20Q45.5 14.5 50 11.5Q54.5 14.5 54.5 20" />
    <path d="M50 11.5V3" />
    <path className="t" d="M48.6 9H51.4M49 6.4H51" />
    <circle className="pp-fill" cx={50} cy={2.4} r={1.3} />
  </>
);

/** One of the Petronas Twin Towers, stepping in as it rises, around x */
const tower = (x: number) =>
  `M${x - 8} 62V30L${x - 6.5} 28V22L${x - 5} 20.5V15L${x - 3.5} 13.5V10L${
    x - 2
  } 8.5V7H${x + 2}V8.5L${x + 3.5} 10V13.5L${x + 5} 15V20.5L${x + 6.5} 22V28L${
    x + 8
  } 30V62M${x} 7V0`;

/** The Petronas Twin Towers, Kuala Lumpur, with the skybridge between
    them */
export const kualaLumpur = (
  <>
    <path d="M2 62H98" />
    <path d={tower(35) + tower(65)} />
    <path
      className="t"
      d={`${ticks(30, 40, 4, 32, 60)}${ticks(60, 70, 4, 32, 60)}M27 44H43M57 44H73M27 52H43M57 52H73M33.6 3.4H36.4M63.6 3.4H66.4`}
    />
    <path d="M43 36H57M43 38.6H57M46 38.6L43 46M54 38.6L57 46" />
    <path
      className="t"
      d="M4 62V52H12V62M14 62V47H22V62M78 62V49H86V62M88 62V54H96V62M16 50H20M16 54H20M80 52H84M80 56H84"
    />
  </>
);

/** Genting Highlands: the resort's towers on the summit, the Awana
    Skyway climbing to them, and a sea of cloud below. Its stamp is a
    triangle, so the art narrows to a peak to sit inside the inner rule. */
export const genting = (
  <>
    <path d="M16 45Q25 37 32 30Q41 24 50 24Q59 24 68 30Q75 36 84 43" />
    <path d="M37 26.4V15H44V24.6M45 24V8H55V24M56 24.6V14H63V27" />
    <path d="M48 8V6H52V8" />
    <path
      className="t"
      d="M38.6 18H42.4M38.6 21H42.4M46.6 11H53.4M46.6 14H53.4M46.6 17H53.4M46.6 20H53.4M57.6 17H61.4M57.6 20H61.4M57.6 23H61.4"
    />
    <path className="t" d="M82 38L63 28.4" />
    <path d="M74.5 33.4V35.2M72.2 35.2H76.8V38.6H72.2Z" />
    <path d="M9 52Q12 47 17 49Q21 44 27 47Q31 45 34 49H66Q70 45 75 47Q80 43 85 48Q89 47 91 52" />
    <path className="t" d={waves(56, 10, 90, 7)} />
    <path className="t" d={waves(61, 16, 84, 5)} />
  </>
);
