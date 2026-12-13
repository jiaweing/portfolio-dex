// The Jia Wei Ng logo: a parted fringe over round glasses, drawn from the
// beach portrait. One solid colour. The file copies people download are in
// public/brand/kit/logo, and the site icons in app/ are cut from the same
// three shapes.

export const MARK_VIEWBOX = "34 8 336 362";

/** The fringe. Fill it and stroke it 8 wide in the same colour with round
    joins, which softens the corners */
export const MARK_HAIR =
  "M58 226 C36 192 34 142 52 106 C68 74 100 56 134 54 Q152 40 172 14 Q170 34 178 46 Q198 36 216 18 Q212 34 218 42 C254 32 298 36 322 60 C362 96 370 160 344 226 C298 212 216 172 170 118 C150 162 104 208 58 226 Z";

/** Both lenses, filled with the even-odd rule so the middles stay open */
export const MARK_LENSES =
  "M64 302 a62 62 0 1 0 124 0 a62 62 0 1 0 -124 0 Z M84 302 a42 42 0 1 1 84 0 a42 42 0 1 1 -84 0 Z M212 302 a62 62 0 1 0 124 0 a62 62 0 1 0 -124 0 Z M232 302 a42 42 0 1 1 84 0 a42 42 0 1 1 -84 0 Z";

/** The bridge between the lenses */
export const MARK_BRIDGE =
  "M182 287.1 Q200 274.7 218 287.1 L218 305.1 Q200 292.7 182 305.1 Z";
