"use client";

import {
  type ComponentProps,
  type CSSProperties,
  useEffect,
  useRef,
} from "react";

import { cn } from "@/lib/utils";

type Metal = "platinum" | "gold" | "silver" | "bronze";

/* A fine noise drawn by an SVG filter, laid over a face as its grain.
   `gain` and `lift` squeeze the noise toward mid grey so it only textures. */
const grain = (
  size: string,
  frequency: string,
  seed: number,
  gain: number,
  lift: number
) =>
  `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' ${size}%3E%3Cfilter id='n' x='0' y='0' width='100%25' height='100%25'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='${frequency}' numOctaves='2' seed='${seed}' stitchTiles='stitch'/%3E%3CfeColorMatrix values='${gain} 0 0 0 ${lift} ${gain} 0 0 0 ${lift} ${gain} 0 0 0 ${lift} 0 0 0 0 1'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`;

const FINE = "width='240' height='240'";
const BRUSHED = "width='600' height='200'";

/* Metal is bright in both themes, so the words on it keep their own dark
   ink (--metal-ink, --metal-ink-soft) and never follow the page colours.

   The pointer moves three numbers on a plate: --plate-x and --plate-y (0 to
   1, where the pointer is) and --plate-tilt (0 at rest, 1 under the
   pointer). They only feed transform, background-position and opacity, so
   nothing is laid out again. They are registered as numbers so the browser
   can ease them home when the pointer leaves. */
const METAL_CSS = `
@property --plate-x { syntax: "<number>"; inherits: true; initial-value: 0.3; }
@property --plate-y { syntax: "<number>"; inherits: true; initial-value: 0.2; }
@property --plate-tilt { syntax: "<number>"; inherits: true; initial-value: 0; }

/* Platinum: cool, bright and polished, with one narrow band of soft colour */
:is(.mtl-plate, .mtl-chip)[data-metal="platinum"] {
  --metal-ink: #0f141b;
  --metal-ink-soft: #364252;
  --metal-edge: #93a2b5;
  --metal-face: linear-gradient(118deg, #f7f9fc 0%, #dde4ed 13%, #ffffff 27%, #c5cfdc 45%, #f4f7fa 58%, #cfd8e4 77%, #fafbfd 100%);
  --metal-grain: none;
  --metal-grain-blend: normal;
  --metal-sheen: linear-gradient(114deg, rgb(255 255 255 / 0) 40%, rgb(110 205 255 / 0.4) 44.5%, rgb(150 250 205 / 0.3) 47.5%, rgb(255 228 140 / 0.32) 50%, rgb(255 170 190 / 0.3) 52.5%, rgb(170 185 255 / 0.36) 55.5%, rgb(255 255 255 / 0) 60%);
  --metal-sheen-blend: multiply;
  --metal-glare: 0.9;
  --metal-chip: linear-gradient(125deg, #ffffff 0%, #c9e6fb 32%, #fdf3cf 50%, #dcd6fb 66%, #ffffff 80%, #b7c4d6 100%);
}

/* Gold: warm foil, with a fine grain */
:is(.mtl-plate, .mtl-chip)[data-metal="gold"] {
  --metal-ink: #281a02;
  --metal-ink-soft: #4a3003;
  --metal-edge: #a36f0e;
  --metal-face: linear-gradient(118deg, #f6d976 0%, #e6b842 16%, #fcebab 33%, #dcaa39 52%, #f5d87c 68%, #dba734 85%, #f2d06c 100%);
  --metal-grain: ${grain(FINE, "0.75", 7, 0.5, 0.25)};
  --metal-grain-blend: soft-light;
  --metal-sheen: linear-gradient(114deg, rgb(255 255 255 / 0) 33%, rgb(255 246 208 / 0.55) 44%, rgb(255 255 255 / 0.85) 50%, rgb(255 240 190 / 0.55) 56%, rgb(255 255 255 / 0) 67%);
  --metal-sheen-blend: normal;
  --metal-glare: 0.7;
  --metal-chip: linear-gradient(125deg, #fcebab 0%, #dfae3d 42%, #f8df8e 60%, #b68012 100%);
}

/* Silver: neutral steel, brushed side to side, with no shine of its own */
:is(.mtl-plate, .mtl-chip)[data-metal="silver"] {
  --metal-ink: #111316;
  --metal-ink-soft: #2e3238;
  --metal-edge: #74787d;
  --metal-face: linear-gradient(180deg, #c9cbce 0%, #b4b7ba 36%, #c3c5c8 56%, #a9acb0 100%);
  --metal-grain: ${grain(BRUSHED, "0.004 0.9", 4, 0.9, 0.05)};
  --metal-grain-blend: soft-light;
  --metal-sheen: linear-gradient(100deg, rgb(255 255 255 / 0) 28%, rgb(255 255 255 / 0.3) 50%, rgb(255 255 255 / 0) 72%);
  --metal-sheen-blend: normal;
  --metal-glare: 0.35;
  --metal-chip: linear-gradient(180deg, #c9cbce 0%, #8f9397 100%);
}

/* Bronze: warm cast copper, with a fine grain and a soft shine */
:is(.mtl-plate, .mtl-chip)[data-metal="bronze"] {
  --metal-ink: #2a1307;
  --metal-ink-soft: #4f2a13;
  --metal-edge: #8a4b24;
  --metal-face: linear-gradient(118deg, #e0a77c 0%, #c98858 18%, #eabf98 34%, #bd7b4c 54%, #dca37a 70%, #b87447 86%, #d89e74 100%);
  --metal-grain: ${grain(FINE, "0.75", 11, 0.5, 0.25)};
  --metal-grain-blend: soft-light;
  --metal-sheen: linear-gradient(114deg, rgb(255 255 255 / 0) 33%, rgb(255 226 200 / 0.4) 44%, rgb(255 245 235 / 0.6) 50%, rgb(255 220 190 / 0.4) 56%, rgb(255 255 255 / 0) 67%);
  --metal-sheen-blend: normal;
  --metal-glare: 0.55;
  --metal-chip: linear-gradient(125deg, #f0c9a6 0%, #c4814f 45%, #e2ad84 62%, #8f4f27 100%);
}

.mtl-plate {
  /* The resting light, also for a browser that skips @property above */
  --plate-x: 0.3;
  --plate-y: 0.2;
  --plate-tilt: 0;
  background-color: var(--metal-edge);
  background-image: linear-gradient(rgb(10 12 16 / var(--metal-dim, 0)), rgb(10 12 16 / var(--metal-dim, 0))), var(--metal-grain), var(--metal-face);
  background-blend-mode: normal, var(--metal-grain-blend), normal;
  /* A lit top edge, the plate's own thickness, then the shadow it casts */
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.85), inset 0 -1px 0 rgb(0 0 0 / 0.14), 0 3px 0 var(--metal-edge), 0 20px 28px -18px rgb(0 0 0 / 0.5);
  transition: --plate-x 0.6s ease, --plate-y 0.6s ease, --plate-tilt 0.6s ease;
}

/* The sheen: a band of light twice the plate's size, slid so its middle
   sits under the pointer */
.mtl-plate::before,
.mtl-plate::after {
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
  content: "";
  background-repeat: no-repeat;
  background-position: calc((1 - var(--plate-x)) * 100%) calc((1 - var(--plate-y)) * 100%);
  background-size: 200% 200%;
}

.mtl-plate::before {
  background-image: var(--metal-sheen);
  mix-blend-mode: var(--metal-sheen-blend);
}

/* The glare: a soft spot of light, there only while the pointer is */
.mtl-plate::after {
  background-image: radial-gradient(closest-side, rgb(255 255 255 / 0.75) 0%, rgb(255 255 255 / 0) 62%);
  opacity: calc(var(--plate-tilt) * var(--metal-glare));
}

.mtl-plate[data-live] {
  --plate-tilt: 1;
  transition: --plate-x 0.1s linear, --plate-y 0.1s linear, --plate-tilt 0.35s ease;
}

/* A mouse tilts the plate a few degrees toward itself. Touch screens and
   visitors who asked for less motion get the plate flat and the sheen
   where it rests. */
@media (hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference) {
  .mtl-plate {
    transform: perspective(60rem)
      rotateX(calc((0.5 - var(--plate-y)) * var(--plate-tilt) * var(--plate-max, 7) * 1deg))
      rotateY(calc((var(--plate-x) - 0.5) * var(--plate-tilt) * var(--plate-max, 7) * 1deg));
  }
}

/* Night: the same metals, a touch dimmer so they don't glare off the page */
.dark .mtl-plate {
  --metal-dim: 0.08;
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.7), inset 0 -1px 0 rgb(0 0 0 / 0.2), 0 3px 0 color-mix(in srgb, var(--metal-edge) 70%, black), 0 22px 30px -18px rgb(0 0 0 / 0.8);
}

/* Platinum stays the brightest thing on the page */
.dark .mtl-plate[data-metal="platinum"] {
  --metal-dim: 0.02;
}

.mtl-chip {
  background: var(--metal-chip);
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.85), inset 0 -1px 0 rgb(0 0 0 / 0.2), 0 1px 1.5px rgb(0 0 0 / 0.35);
}
`;

/* React 19 lifts a style tag with `href` and `precedence` into the head and
   keeps one copy, however many plates and chips are on the page */
function MetalStyles() {
  return (
    <style href="jiaweing-metal-plate" precedence="default">
      {METAL_CSS}
    </style>
  );
}

const clamp = (value: number) => Math.min(1, Math.max(0, value));

type MetalPlateProps = Omit<ComponentProps<"div">, "ref"> & {
  /** Which metal the plate is made of */
  metal?: Metal;
  /** The furthest it leans toward a mouse, in degrees. 0 keeps it flat. */
  tilt?: number;
};

/**
 * A plate of metal that catches the light. Under a mouse the sheen follows
 * the pointer and the plate tilts a few degrees toward it. The pointer only
 * writes CSS numbers, once a frame, and the plate's box is measured once
 * per visit of the pointer, so moving over it lays nothing out. Touch and
 * reduced motion leave the plate at rest.
 */
function MetalPlate({
  metal = "gold",
  tilt = 7,
  className,
  style,
  children,
  ...props
}: MetalPlateProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const plate = ref.current;
    if (!plate) {
      return;
    }
    const still = window.matchMedia("(prefers-reduced-motion: reduce)");
    let box: DOMRect | null = null;
    let frame = 0;

    const forgetBox = () => {
      box = null;
    };

    const rest = () => {
      cancelAnimationFrame(frame);
      box = null;
      plate.style.removeProperty("--plate-x");
      plate.style.removeProperty("--plate-y");
      plate.removeAttribute("data-live");
    };

    // Reduced motion switched on while the light was live: put the plate
    // back at rest at once, without the slow glide home
    const settle = () => {
      if (!still.matches) {
        return;
      }
      plate.style.transition = "none";
      rest();
      plate.getBoundingClientRect();
      plate.style.removeProperty("transition");
    };

    const move = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || still.matches) {
        return;
      }
      box ??= plate.getBoundingClientRect();
      const x = clamp((event.clientX - box.left) / box.width);
      const y = clamp((event.clientY - box.top) / box.height);
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        plate.style.setProperty("--plate-x", x.toFixed(3));
        plate.style.setProperty("--plate-y", y.toFixed(3));
        plate.setAttribute("data-live", "");
      });
    };

    plate.addEventListener("pointermove", move);
    plate.addEventListener("pointerleave", rest);
    still.addEventListener("change", settle);
    // The page moved under the pointer: measure again on the next move
    window.addEventListener("scroll", forgetBox, { passive: true });
    window.addEventListener("resize", forgetBox);
    return () => {
      rest();
      plate.removeEventListener("pointermove", move);
      plate.removeEventListener("pointerleave", rest);
      still.removeEventListener("change", settle);
      window.removeEventListener("scroll", forgetBox);
      window.removeEventListener("resize", forgetBox);
    };
  }, []);

  return (
    <div
      className={cn(
        "mtl-plate relative isolate overflow-hidden rounded-[calc(var(--radius,0.625rem)+0.375rem)] text-[var(--metal-ink)]",
        className
      )}
      data-metal={metal}
      data-slot="metal-plate"
      ref={ref}
      style={{ "--plate-max": String(tilt), ...style } as CSSProperties}
      {...props}
    >
      <MetalStyles />
      {children}
    </div>
  );
}

type MetalChipProps = Omit<ComponentProps<"span">, "children"> & {
  /** Which metal the chip is made of */
  metal?: Metal;
};

/** A small tab of the same metal, to sit beside a name */
function MetalChip({ metal = "gold", className, ...props }: MetalChipProps) {
  return (
    <>
      <MetalStyles />
      <span
        aria-hidden="true"
        className={cn(
          "mtl-chip inline-block h-2.5 w-3.5 flex-none rounded-[3px]",
          className
        )}
        data-metal={metal}
        data-slot="metal-chip"
        {...props}
      />
    </>
  );
}

export {
  type Metal,
  MetalChip,
  type MetalChipProps,
  MetalPlate,
  type MetalPlateProps,
};
