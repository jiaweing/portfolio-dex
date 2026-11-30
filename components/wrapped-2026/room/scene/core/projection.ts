import type { Vector2, Vector3 } from "three";

/* Between the page and the camera: a point on the page as the camera's own
   -1 to 1 across the canvas, and a point the camera projected back as page
   pixels. `box` is the canvas on the page. */

/** Sets `out` to where the page point (x, y) falls on the canvas */
export function pageToCamera(out: Vector2, box: DOMRect, x: number, y: number) {
  return out.set(
    ((x - box.left) / box.width) * 2 - 1,
    -((y - box.top) / box.height) * 2 + 1
  );
}

/** Where a point the camera projected lands on the page */
export function cameraToPage(p: Vector3, box: DOMRect) {
  return {
    x: box.left + (p.x * 0.5 + 0.5) * box.width,
    y: box.top + (-p.y * 0.5 + 0.5) * box.height,
  };
}
