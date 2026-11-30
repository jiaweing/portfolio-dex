"use client";

import { useEffect, useRef } from "react";
import { ChapterHead } from "../parts";
import type { WrappedData } from "../types";
import { bridge, homeLift, homePerPx, miniPerPx } from "./mini-bridge";
import type { Box, RoomHandle } from "./scene/core/types";
import { isFestive } from "./season";

/* Bonus level: the room, shrunk to a model on the page. It is the very same
   scene the room opens into, not a second model. It only loads once the
   section is close, sways a little on its own and leans toward the pointer.
   Pressing it lifts the model off the page and flies it up until it fills
   the screen in the room's home view; then the room takes over. On the way
   out the room hands it back and it flies home to the page.

   Phones, devices without WebGL and people who turn motion off get a picture
   of the model instead. On phones the picture flies the same way; with
   motion turned off the room simply fades in. */

const FLY_IN_MS = 1150;
const FLY_OUT_MS = 950;
/** The model's own gentle sway, in radians, and how fast */
const SWAY = 0.3;
const SWAY_RATE = 0.21;

const easeInOut = (p: number) =>
  p < 0.5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2;

type Mode = "picture" | "live";

function webgl() {
  try {
    const c = document.createElement("canvas");
    return Boolean(c.getContext("webgl2") ?? c.getContext("webgl"));
  } catch {
    return false;
  }
}

/** Phones and small, slow devices get the picture */
function canRunLive() {
  const touchy = window.matchMedia("(pointer: coarse)").matches;
  const small = window.innerWidth < 820;
  const cores = navigator.hardwareConcurrency ?? 8;
  return !(touchy && small) && cores >= 4 && webgl();
}

/** The page's own faces, for the writing on the model's screens */
function fontsOf(el: Element) {
  const css = getComputedStyle(el);
  return {
    display: css.getPropertyValue("--font-u26-display").trim() || "sans-serif",
    body: css.getPropertyValue("--font-u26-body").trim() || "sans-serif",
    hand: css.getPropertyValue("--font-u26-hand").trim() || "cursive",
  };
}

const stillMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The layer the model flies in: fixed over the page, under the room */
function makeLayer() {
  const layer = document.createElement("div");
  layer.className = "u26 u26-flight";
  layer.setAttribute("aria-hidden", "true");
  const sky = document.createElement("div");
  sky.className = "u26-flight-sky";
  layer.append(sky);
  document.body.append(layer);
  return { layer, sky };
}

const insetOf = (box: Box, e: number) => {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const k = 1 - e;
  const r = 20 * k;
  return `inset(${(box.y * k).toFixed(1)}px ${((vw - box.x - box.w) * k).toFixed(1)}px ${((vh - box.y - box.h) * k).toFixed(1)}px ${(box.x * k).toFixed(1)}px round ${r.toFixed(1)}px)`;
};

const boxOf = (el: Element): Box => {
  const r = el.getBoundingClientRect();
  return { x: r.left, y: r.top, w: r.width, h: r.height };
};

export function RoomMini({ data }: { data: WrappedData }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLSpanElement>(null);
  const mode = useRef<Mode>("picture");
  const enter = useRef<() => void>(() => undefined);

  useEffect(() => {
    const root = section.current;
    const host = stage.current;
    if (!(root && host)) {
      return;
    }
    let dead = false;
    let handle: RoomHandle | null = null;
    let canvas: HTMLCanvasElement | null = null;
    let raf = 0;
    let visible = false;
    let flying = false;
    /** 0 on the page, 1 filling the screen */
    let progress = 0;
    let lean = 0;
    let leanGoal = 0;
    const born = performance.now();
    const sway = (now: number) =>
      SWAY * Math.sin(((now - born) / 1000) * SWAY_RATE) + lean;

    /* ---------- The model on the page ---------- */

    const idle = (now: number) => {
      raf = 0;
      if (dead || flying || !visible || !handle) {
        return;
      }
      lean += (leanGoal - lean) * 0.06;
      handle.setPose({ t: 0, spin: sway(now) });
      raf = requestAnimationFrame(idle);
    };
    const rest = () => {
      if (!raf && visible && handle && !flying) {
        handle.setAwake(true);
        raf = requestAnimationFrame(idle);
      }
    };

    const build = async () => {
      if (handle || dead || !canRunLive() || stillMotion()) {
        return;
      }
      const fonts = fontsOf(root);
      const el = document.createElement("canvas");
      el.className = "u26-mini-canvas";
      try {
        const [scene] = await Promise.all([
          import("./scene"),
          // The room's own interface, ready for when the model is pressed
          import("./room-mode"),
          ...Object.values(fonts).map((family) =>
            document.fonts.load(`700 40px ${family}`).catch(() => undefined)
          ),
        ]);
        if (dead) {
          return;
        }
        host.append(el);
        const made = await scene.createRoom({
          canvas: el,
          data,
          fonts,
          dark: document.documentElement.classList.contains("dark"),
          still: false,
          festive: isFestive(),
          found: [],
          mini: true,
        });
        if (dead) {
          made.dispose();
          el.remove();
          return;
        }
        handle = made;
        canvas = el;
        mode.current = "live";
        host.dataset.live = "true";
        rest();
      } catch {
        el.remove();
      }
    };

    /* ---------- Only when it is near ---------- */

    const near = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          near.disconnect();
          build();
        }
      },
      { rootMargin: "900px 0px" }
    );
    near.observe(root);
    const seen = new IntersectionObserver((entries) => {
      visible = entries.some((e) => e.isIntersecting);
      if (visible) {
        rest();
      } else if (!flying) {
        handle?.setAwake(false);
      }
    });
    seen.observe(host);

    const onMove = (e: PointerEvent) => {
      const r = host.getBoundingClientRect();
      leanGoal = ((e.clientX - r.left) / r.width - 0.5) * 0.7;
    };
    const onLeave = () => {
      leanGoal = 0;
    };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    // Follow the site's light and dark switch
    const html = document.documentElement;
    const theme = new MutationObserver(() =>
      handle?.setDark(html.classList.contains("dark"))
    );
    theme.observe(html, { attributes: true, attributeFilter: ["class"] });

    /* ---------- The flight ---------- */

    let layer: ReturnType<typeof makeLayer> | null = null;
    let picture: HTMLImageElement | null = null;
    let flight = 0;
    let from = 0;
    let spin0 = 0;

    /** Where the picture ends up: the size and place of the room's home view */
    const pictureAt = (box: Box, e: number) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const scale = miniPerPx(box.w, box.h) / homePerPx(vw, vh);
      const dx = vw / 2 - (box.x + box.w / 2);
      const dy = vh / 2 - homeLift(vw) - (box.y + box.h / 2);
      return `translate(${(dx * e).toFixed(1)}px, ${(dy * e).toFixed(1)}px) scale(${(1 + (scale - 1) * e).toFixed(4)})`;
    };

    const draw = (e: number, box: Box, spin: number) => {
      if (!layer) {
        return;
      }
      layer.layer.style.clipPath = insetOf(box, e);
      layer.sky.style.opacity = Math.min(1, e * 1.4).toFixed(3);
      if (handle && canvas && mode.current === "live") {
        handle.setPose({ t: e, spin, box });
      } else if (picture) {
        picture.style.transform = pictureAt(box, e);
      }
    };

    /** Lift the model off the page into the flight layer */
    const liftOff = () => {
      const box = boxOf(host);
      layer = makeLayer();
      layer.layer.style.clipPath = insetOf(box, 0);
      if (handle && canvas && mode.current === "live") {
        handle.setAwake(true);
        handle.setPose({ t: 0, spin: spin0, box });
        layer.layer.append(canvas);
        handle.refit();
      } else {
        const src = host.querySelector<HTMLImageElement>(
          html.classList.contains("dark")
            ? ".u26-mini-pic--dark"
            : ".u26-mini-pic--light"
        );
        picture = document.createElement("img");
        picture.className = "u26-flight-pic";
        picture.alt = "";
        picture.src = src?.currentSrc || src?.src || "";
        Object.assign(picture.style, {
          left: `${box.x}px`,
          top: `${box.y}px`,
          width: `${box.w}px`,
          height: `${box.h}px`,
        });
        layer.layer.append(picture);
      }
      return box;
    };

    /** Back onto the page */
    const land = () => {
      if (handle && canvas && mode.current === "live") {
        host.append(canvas);
        handle.setPose({ t: 0, spin: sway(performance.now()) });
        handle.refit();
      }
      layer?.layer.remove();
      layer = null;
      picture = null;
      flying = false;
      progress = 0;
      rest();
    };

    const flyIn = () => {
      cancelAnimationFrame(flight);
      cancelAnimationFrame(raf);
      raf = 0;
      flying = true;
      spin0 = sway(performance.now());
      const box = liftOff();
      from = progress;
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / FLY_IN_MS);
        progress = from + (1 - from) * easeInOut(p);
        draw(progress, box, spin0);
        if (p < 1) {
          flight = requestAnimationFrame(tick);
          return;
        }
        bridge.landed = true;
        bridge.emit("landed");
      };
      flight = requestAnimationFrame(tick);
      return box;
    };

    let homeBox: Box | null = null;

    const flyOut = () => {
      cancelAnimationFrame(flight);
      if (!layer) {
        land();
        return;
      }
      handle?.setAwake(true);
      from = progress;
      const start = performance.now();
      const tick = (now: number) => {
        const p = Math.min(1, (now - start) / FLY_OUT_MS);
        const e = from * (1 - easeInOut(p));
        progress = e;
        // The page may have moved under it, so find the card again each frame
        const box = boxOf(host);
        homeBox = box;
        draw(e, box, sway(now));
        if (p < 1) {
          flight = requestAnimationFrame(tick);
          return;
        }
        land();
      };
      flight = requestAnimationFrame(tick);
    };

    enter.current = () => {
      if (stillMotion()) {
        bridge.arriving = "fade";
        bridge.landed = true;
        window.location.hash = "room";
        return;
      }
      bridge.arriving = "mini";
      bridge.landed = false;
      homeBox = flyIn();
      window.location.hash = "room";
    };

    const offShown = bridge.on("shown", () => {
      if (layer) {
        handle?.setAwake(false);
      }
    });
    const offLeave = bridge.on("leave", () => {
      if (layer && handle && mode.current === "live") {
        handle.setAwake(true);
        handle.setPose({ t: 1, spin: 0, box: homeBox ?? boxOf(host) });
      }
    });
    const offGone = bridge.on("gone", () => {
      if (flying) {
        flyOut();
      }
    });

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(flight);
      near.disconnect();
      seen.disconnect();
      theme.disconnect();
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
      offShown();
      offLeave();
      offGone();
      layer?.layer.remove();
      handle?.dispose();
      canvas?.remove();
    };
  }, [data]);

  return (
    <section
      aria-labelledby="bonus-title"
      className="u26-band u26-band--alt u26-dots u26-bonus"
      id="bonus"
      ref={section}
    >
      <div className="u26-wrap">
        <ChapterHead center day="Bonus level" id="bonus-title" title="My room">
          The room I work from, shrunk down to fit on the page. Press it to walk
          in and hunt for what is hidden inside.
        </ChapterHead>
        <button
          aria-label="Enter my room"
          className="u26-card u26-mini"
          onClick={() => enter.current()}
          type="button"
        >
          <span className="u26-mini-stage" ref={stage}>
            {/* biome-ignore lint/performance/noImgElement: a fixed picture, swapped by theme in CSS */}
            <img
              alt=""
              className="u26-mini-pic u26-mini-pic--light"
              decoding="async"
              height={800}
              loading="lazy"
              src="/wrapped-2026/room-mini-light.webp"
              width={1280}
            />
            {/* biome-ignore lint/performance/noImgElement: a fixed picture, swapped by theme in CSS */}
            <img
              alt=""
              className="u26-mini-pic u26-mini-pic--dark"
              decoding="async"
              height={800}
              loading="lazy"
              src="/wrapped-2026/room-mini-dark.webp"
              width={1280}
            />
          </span>
          <span className="u26-mini-foot">
            <span className="u26-hand u26-mini-note">
              a tiny model of the real thing
            </span>
            <span className="u26-btn u26-btn--room u26-mini-cta">
              <span aria-hidden="true" className="u26-btn-gem" />
              Enter my room
            </span>
          </span>
        </button>
      </div>
    </section>
  );
}
