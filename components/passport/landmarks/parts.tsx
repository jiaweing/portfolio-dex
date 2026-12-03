/* Drawing helpers for the landmark engravings on the passport stamps.
   Every landmark is drawn in a box 100 wide and 64 tall, ground at 62,
   in strokes of the stamp's ink. Plain lines take the art's own weight;
   `t` lines are the thin hatching, `pp-fill` shapes are solid ink. */

const r = (n: number) => Math.round(n * 10) / 10;

/** A wavy waterline from x0 to x1 at y, `n` crests */
export function waves(y: number, x0: number, x1: number, n: number) {
  const step = (x1 - x0) / n;
  let d = `M${r(x0)} ${r(y)}`;
  for (let i = 0; i < n; i++) {
    const x = x0 + step * i;
    d += `Q${r(x + step / 4)} ${r(y - 1.6)} ${r(x + step / 2)} ${r(y)}`;
    d += `T${r(x + step)} ${r(y)}`;
  }
  return d;
}

type At = number | ((x: number) => number);
const at = (v: At, x: number) => (typeof v === "number" ? v : v(x));

/** A row of `n` round arches between x0 and x1, standing on `base`, their
    crowns at `top`. Either can be a function of x, so a row can follow a
    curve. */
export function arches(
  x0: number,
  x1: number,
  n: number,
  base: At,
  top: At,
  gap = 0.35
) {
  const step = (x1 - x0) / n;
  const w = step * (1 - gap);
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + step * i + (step - w) / 2;
    const mid = x + w / 2;
    const floor = at(base, mid);
    const spring = Math.min(at(top, mid) + w / 2, floor);
    d += `M${r(x)} ${r(floor)}V${r(spring)}A${r(w / 2)} ${r(w / 2)} 0 0 1 ${r(
      x + w
    )} ${r(spring)}V${r(floor)}`;
  }
  return d;
}

/** Short upright strokes: columns, mullions, a row of windows */
export function ticks(
  x0: number,
  x1: number,
  n: number,
  y0: number,
  y1: number
) {
  const step = n > 1 ? (x1 - x0) / (n - 1) : 0;
  let d = "";
  for (let i = 0; i < n; i++) {
    d += `M${r(x0 + step * i)} ${r(y0)}V${r(y1)}`;
  }
  return d;
}

/** Battlements along the top of a wall, from x0 to x1 at y */
export function crenels(x0: number, x1: number, y: number, n: number, h = 2.6) {
  const step = (x1 - x0) / (n * 2 - 1);
  let d = `M${r(x0)} ${r(y + h)}`;
  for (let i = 0; i < n * 2 - 1; i++) {
    const x = x0 + step * i;
    d +=
      i % 2 === 0 ? `V${r(y)}H${r(x + step)}V${r(y + h)}` : `H${r(x + step)}`;
  }
  return d;
}

/** A gabled house: left edge, width, eaves, roof peak and the ground */
export function house(
  x: number,
  w: number,
  eaves: number,
  peak: number,
  base = 62
) {
  return `M${r(x)} ${r(base)}V${r(eaves)}L${r(x + w / 2)} ${r(peak)}L${r(
    x + w
  )} ${r(eaves)}V${r(base)}`;
}

/** Small square windows in a row, `n` of them, each `s` wide */
export function panes(x0: number, x1: number, n: number, y: number, s = 2) {
  const step = n > 1 ? (x1 - x0 - s) / (n - 1) : 0;
  let d = "";
  for (let i = 0; i < n; i++) {
    const x = x0 + step * i;
    d += `M${r(x)} ${r(y)}h${s}v${s}h${-s}Z`;
  }
  return d;
}
