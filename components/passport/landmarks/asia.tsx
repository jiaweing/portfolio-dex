import { arches, ticks, waves } from "./parts";

/* Manila, Batam, Johor Bahru, Tanjung Pinang, Bangkok, Khao Yai and Hat
   Yai, drawn in a box 100 wide and 64 tall */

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
