import type { CSSProperties } from "react";

/* The page side of every 3D part: the box it fills, the canvas it draws
   in, and letting that canvas go again. */

/** Fills its parent, which sets the size */
export const FILL: CSSProperties = {
  position: "relative",
  width: "100%",
  height: "100%",
  overflow: "hidden",
  userSelect: "none",
  WebkitUserSelect: "none",
};

/** Lies over its parent without taking a click: for effects. The parent
    needs a position, such as relative. */
export const OVER: CSSProperties = {
  position: "absolute",
  inset: 0,
  overflow: "hidden",
  pointerEvents: "none",
};

/** A canvas that fills `box`, added to it */
export function addCanvas(box: HTMLElement, touch = "auto") {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:${touch}`;
  box.append(canvas);
  return canvas;
}

/** Lets a WebGL context go now, instead of whenever the browser collects
    the canvas: a page may only hold a few at once */
export function release(canvas: HTMLCanvasElement) {
  canvas
    .getContext("webgl2")
    ?.getExtension("WEBGL_lose_context")
    ?.loseContext();
  canvas.remove();
}
