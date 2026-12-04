/* Snow: each flake falls the same drop over and over, swaying a little as
   it goes. The room's December window and the snowfall component both
   move their flakes with this. */

export interface Flake {
  x: number;
  /** How far down its drop it starts, 0 to 1 */
  y: number;
  /** Drops a second */
  fall: number;
  sway: number;
}

/** Where a flake is `time` seconds in, falling `drop` down from `top`,
    swaying `swing` either side. Written into `out`. */
export function flakeAt(
  f: Flake,
  time: number,
  top: number,
  drop: number,
  out: { x: number; y: number },
  swing = 0.035
) {
  out.y = top - ((f.y + time * f.fall) % 1) * drop;
  out.x = f.x + Math.sin(time * 0.8 + f.sway) * swing;
  return out;
}
