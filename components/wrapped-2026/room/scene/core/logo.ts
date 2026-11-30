import { CanvasTexture, SRGBColorSpace, type Texture } from "three";

/** A logo drawn into the middle of a 256 pixel square, as a texture, or
    nothing if it fails to load */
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
