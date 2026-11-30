import { CanvasTexture, SRGBColorSpace, type Texture } from "three";
import { HOME_AZ } from "../build";

export const DEG = Math.PI / 180;
export const AZ = HOME_AZ;
export const EL = 31 * DEG;
/** The same angle as the first, on the turn nearest to the second */
export const nearest = (to: number, from: number) =>
  from + Math.atan2(Math.sin(to - from), Math.cos(to - from));
export const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

export function loadLogo(src: string) {
  return new Promise<Texture | undefined>((resolve) => {
    const img = new Image();
    img.onload = () => {
      const el = document.createElement("canvas");
      el.width = 256;
      el.height = 256;
      const ctx = el.getContext("2d");
      if (!ctx) {
        resolve(undefined);
        return;
      }
      const scale = Math.min(256 / img.width, 256 / img.height) || 1;
      const w = (img.width || 256) * scale;
      const h = (img.height || 256) * scale;
      ctx.drawImage(img, (256 - w) / 2, (256 - h) / 2, w, h);
      const tex = new CanvasTexture(el);
      tex.colorSpace = SRGBColorSpace;
      resolve(tex);
    };
    img.onerror = () => resolve(undefined);
    img.src = src;
  });
}

export type Ease = (rate: number) => number;
