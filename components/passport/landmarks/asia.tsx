import { arches, ticks, waves } from "./parts";

/* Manila, Batam and Johor Bahru, drawn in a box 100 wide and 64 tall */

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
