import { Color, SRGBColorSpace } from "three";

/* Colours handed in from the page, as the inks the effects draw with. */

let pad: CanvasRenderingContext2D | null = null;

/** Any colour the browser can read, oklch() and color-mix() included, as
    an ink. One it cannot read comes out black. */
export function inkOf(css: string) {
  pad ??= document
    .createElement("canvas")
    .getContext("2d", { willReadFrequently: true });
  if (!pad) {
    return new Color(css);
  }
  pad.clearRect(0, 0, 1, 1);
  pad.fillStyle = "#000";
  pad.fillStyle = css;
  pad.fillRect(0, 0, 1, 1);
  const [r, g, b] = pad.getImageData(0, 0, 1, 1).data;
  return new Color().setRGB(r / 255, g / 255, b / 255, SRGBColorSpace);
}

/** The inks for a list of colours, or `fallback` when none are given */
export const inksOf = (
  colors: readonly string[] | undefined,
  fallback: Color[]
) => (colors && colors.length > 0 ? colors.map(inkOf) : fallback);
