"use client";

import { type CSSProperties, useEffect, useRef, useState } from "react";
import type { RoomHandle } from "./scene/core/types";
import { type SkyPhase, skyPhase } from "./season";

/* A 3D room you can look around: drag to turn it, pinch or scroll to get
   closer, and press things to set them off. Day and night, the lights and
   the curtains all work, and it fills whatever box it is put in. three.js
   is only fetched in the browser, once the room is on the page. */

export type RoomTime = "auto" | "day" | "night";

export interface RoomProps {
  className?: string;
  style?: CSSProperties;
  /** "auto" follows the visitor's clock: dawn, day, dusk and night. Default "auto". */
  time?: RoomTime;
  /** Every light in the room, on or off. Set it to control the lights. */
  lights?: boolean;
  /** Where the lights start when `lights` is not set. Default true. */
  defaultLights?: boolean;
  /** The lights changed: the switch by the door was pressed */
  onLightsChange?: (on: boolean) => void;
  /** Dresses the room up for December: decorations, and snow outside */
  festive?: boolean;
  /** The name on the sign over the door. Default "MY ROOM". */
  name?: string;
  /** The thing under the pointer, by id, or null when there is none */
  onHover?: (id: string | null) => void;
  /** A thing in the room was pressed, by id */
  onSelect?: (id: string) => void;
  /** Read out by screen readers */
  label?: string;
}

const skyOf = (time: RoomTime): SkyPhase =>
  time === "auto" ? skyPhase() : time;
const isNight = (time: RoomTime) => skyOf(time) === "night";

const FILL: CSSProperties = {
  position: "relative",
  width: "100%",
  height: "100%",
  minHeight: 240,
  overflow: "hidden",
  userSelect: "none",
  WebkitUserSelect: "none",
};

/** Lets a lost WebGL context go now, instead of whenever the browser
    collects the canvas: a page may only hold a few at once */
function release(canvas: HTMLCanvasElement) {
  canvas
    .getContext("webgl2")
    ?.getExtension("WEBGL_lose_context")
    ?.loseContext();
  canvas.remove();
}

export function Room({
  className,
  style,
  time = "auto",
  lights,
  defaultLights = true,
  onLightsChange,
  festive = false,
  name = "MY ROOM",
  onHover,
  onSelect,
  label = "A 3D room. Drag to look around, press things to set them off.",
}: RoomProps) {
  const holder = useRef<HTMLDivElement>(null);
  const handle = useRef<RoomHandle | null>(null);
  const [own, setOwn] = useState(defaultLights);
  const on = lights ?? own;
  // Motion is only known in the browser: the room waits for it
  const [still, setStill] = useState<boolean | null>(null);

  // What the running room reads as it goes, kept current without rebuilding
  const now = useRef({ time, on, controlled: lights !== undefined });
  const tell = useRef({ onLightsChange, onHover, onSelect });
  useEffect(() => {
    now.current = { time, on, controlled: lights !== undefined };
    tell.current = { onLightsChange, onHover, onSelect };
  });

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setStill(motion.matches);
    sync();
    motion.addEventListener("change", sync);
    return () => motion.removeEventListener("change", sync);
  }, []);

  // Build the room in a canvas of its own, and take it all down again
  useEffect(() => {
    const box = holder.current;
    if (!box || still === null) {
      return;
    }
    const canvas = document.createElement("canvas");
    canvas.style.cssText =
      "position:absolute;inset:0;width:100%;height:100%;display:block";
    box.append(canvas);
    const family = getComputedStyle(box).fontFamily || "sans-serif";
    const found: string[] = [];
    let live = true;
    let made: RoomHandle | null = null;
    /** Something is up off its place, being looked at */
    let holding = false;

    Promise.all([import("./scene"), document.fonts?.ready])
      .then(([scene]) =>
        scene.createRoom({
          canvas,
          data: {},
          fonts: { display: family, body: family, hand: "cursive" },
          dark: isNight(now.current.time),
          still,
          festive,
          name,
          sky: () => skyOf(now.current.time),
          onLights: (next) => {
            if (now.current.controlled) {
              // Controlled: the page decides, so the room goes back to the
              // prop unless the page takes the change on
              requestAnimationFrame(() =>
                handle.current?.setLights(now.current.on)
              );
            } else {
              setOwn(next);
            }
            tell.current.onLightsChange?.(next);
          },
          onHover: (id) => tell.current.onHover?.(id),
          onPick: (id, isFind) => {
            // A find comes up to be looked at; a gadget only switches
            holding = isFind;
            tell.current.onSelect?.(id);
          },
          onPutBack: () => {
            holding = false;
          },
          onFigure: (id) => {
            // All ten found brings out the gold one
            found.push(id);
            made?.setFigures([...found], true);
          },
        })
      )
      .then((room) => {
        if (!live) {
          room.dispose();
          release(canvas);
          return;
        }
        made = room;
        handle.current = room;
        // The time may have changed while the scene was being built
        room.setDark(isNight(now.current.time));
        room.setLights(now.current.on);
      })
      .catch(() => {
        if (!live) {
          release(canvas);
        }
      });

    // Nothing is drawn while the room is scrolled out of sight
    const sight = new IntersectionObserver(([entry]) =>
      made?.setAwake(entry.isIntersecting)
    );
    sight.observe(box);

    // Escape puts down whatever is up and goes back to the start
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && holding) {
        holding = false;
        made?.home();
      }
    };
    document.addEventListener("keydown", onKey);

    return () => {
      live = false;
      sight.disconnect();
      document.removeEventListener("keydown", onKey);
      handle.current = null;
      if (made) {
        made.dispose();
        release(canvas);
      }
    };
  }, [still, festive, name]);

  // Day and night. On "auto" the sky moves on with the clock.
  useEffect(() => {
    const apply = () => {
      handle.current?.setDark(isNight(time));
      handle.current?.redraw();
    };
    apply();
    if (time !== "auto") {
      return;
    }
    const tick = window.setInterval(apply, 60_000);
    return () => window.clearInterval(tick);
  }, [time]);

  useEffect(() => {
    handle.current?.setLights(on);
  }, [on]);

  return (
    <div
      aria-label={label}
      className={className}
      ref={holder}
      role="img"
      style={{ ...FILL, ...style }}
    />
  );
}
