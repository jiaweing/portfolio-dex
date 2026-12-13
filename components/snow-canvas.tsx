"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { lerp } from "@/lib/math";

/* December's falling snow: one fixed canvas behind the page's text.

   The canvas lives inside the page sheet (the section marked
   data-site-sheet) one layer under everything in it, so flakes show on the
   sheet's open paper and pass behind words, pictures and the bars instead
   of drifting over them.

   Same flakes as react-snowfall's defaults (colour, sizes, speeds, wind and
   how often each flake picks a new drift), drawn the cheap way: the canvas
   size comes from a resize observer, never from reading the layout inside
   the frame loop. Reading offsetWidth every frame forced the browser to restyle
   the page each frame whenever anything else on it was animating. The loop
   also waits until the page is idle, so it never competes with first paint. */

const COLOR = "#dee4fd";
const RADIUS: [number, number] = [0.5, 3];
const SPEED: [number, number] = [1, 3];
const WIND: [number, number] = [-0.5, 2];
const CHANGE_FREQUENCY = 200;
const FRAME_MS = 1000 / 60;

const random = ([min, max]: [number, number]) =>
  Math.random() * (max - min) + min;

interface Flake {
  x: number;
  y: number;
  radius: number;
  speed: number;
  wind: number;
  nextSpeed: number;
  nextWind: number;
  changeEvery: number;
  frames: number;
}

function makeFlake(width: number, height: number): Flake {
  return {
    x: random([0, width]),
    y: random([-height, 0]),
    radius: random(RADIUS),
    speed: random(SPEED),
    wind: random(WIND),
    nextSpeed: random(SPEED),
    nextWind: random(WIND),
    changeEvery: random([CHANGE_FREQUENCY, CHANGE_FREQUENCY * 1.5]),
    frames: 0,
  };
}

function step(f: Flake, width: number, height: number, frames: number) {
  f.x = (f.x + f.wind * frames) % (width + f.radius * 2);
  if (f.x > width + f.radius) {
    f.x = -f.radius;
  }
  f.y = (f.y + f.speed * frames) % (height + f.radius * 2);
  if (f.y > height + f.radius) {
    f.y = -f.radius;
  }
  f.speed = lerp(f.speed, f.nextSpeed, 0.01);
  f.wind = lerp(f.wind, f.nextWind, 0.01);
  if (f.frames++ > f.changeEvery) {
    f.nextSpeed = random(SPEED);
    f.nextWind = random(WIND);
    f.frames = 0;
  }
}

/** Runs `start` once the browser is idle after load */
function whenIdle(start: () => void): () => void {
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (w.requestIdleCallback) {
    const id = w.requestIdleCallback(start, { timeout: 2500 });
    return () => w.cancelIdleCallback?.(id);
  }
  const id = window.setTimeout(start, 1200);
  return () => window.clearTimeout(id);
}

export function SnowCanvas({ count = 50 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const [sheet, setSheet] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setSheet(document.querySelector<HTMLElement>("[data-site-sheet]"));
  }, []);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!(canvas && ctx)) {
      return;
    }
    let width = window.innerWidth;
    let height = window.innerHeight;
    let frame = 0;
    let last = 0;
    const flakes = Array.from({ length: count }, () =>
      makeFlake(width, height)
    );

    // Reports the canvas size after layout, without forcing one
    const observer = new ResizeObserver(([entry]) => {
      width = Math.round(entry.contentRect.width);
      height = Math.round(entry.contentRect.height);
      canvas.width = width;
      canvas.height = height;
    });

    const draw = (now: number) => {
      const frames = last ? (now - last) / FRAME_MS : 1;
      last = now;
      ctx.clearRect(0, 0, width, height);
      ctx.beginPath();
      for (const f of flakes) {
        step(f, width, height, frames);
        ctx.moveTo(f.x + f.radius, f.y);
        ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
      }
      ctx.fillStyle = COLOR;
      ctx.fill();
      frame = requestAnimationFrame(draw);
    };

    const cancelIdle = whenIdle(() => {
      observer.observe(canvas);
      frame = requestAnimationFrame(draw);
    });

    return () => {
      cancelIdle();
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [count, sheet]);

  if (!sheet) {
    return null;
  }
  return createPortal(
    <canvas
      className="pointer-events-none fixed inset-0 -z-10 h-screen w-screen"
      data-snow=""
      ref={ref}
    />,
    sheet
  );
}
