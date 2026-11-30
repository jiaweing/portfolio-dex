// The SVG straddles the bottom edge of the page: things pile up above EDGE
// and hang below it, over the top of the revealed footer.
export const HEIGHT = 72;
export const EDGE = 26;

// Deterministic noise so shapes don't jump around between renders
export const rand = (i: number, salt = 0) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43_758.5453;
  return x - Math.floor(x);
};

// A string that dips between pegs, returned as a path plus the low points
export function sagString(
  width: number,
  spacing: number,
  sag: number,
  y = EDGE
) {
  const pegs = Math.ceil(width / spacing) + 1;
  let d = `M 0 ${y}`;
  const lows: { x: number; y: number }[] = [];
  for (let i = 0; i < pegs; i++) {
    const x0 = i * spacing;
    const x1 = x0 + spacing;
    d += ` Q ${x0 + spacing / 2} ${y + sag * 2} ${x1} ${y}`;
    lows.push({ x: x0 + spacing / 2, y: y + sag });
  }
  return { d, lows };
}

// Points spread evenly along a sagging span, for bulbs and flags
export function alongSag(
  width: number,
  spacing: number,
  sag: number,
  perSpan: number
) {
  const points: { x: number; y: number; angle: number }[] = [];
  const pegs = Math.ceil(width / spacing) + 1;
  for (let i = 0; i < pegs; i++) {
    for (let j = 1; j <= perSpan; j++) {
      const t = j / (perSpan + 1);
      const x = i * spacing + t * spacing;
      // Quadratic bezier from peg to peg with control point at 2x sag
      const y = EDGE + 2 * (1 - t) * t * sag * 2;
      const slope = 2 * (1 - 2 * t) * sag * 2;
      points.push({
        x,
        y,
        angle: (Math.atan2(slope, spacing) * 180) / Math.PI,
      });
    }
  }
  return points;
}
