"use client";

import {
  type ComponentProps,
  type CSSProperties,
  type PointerEvent,
  useEffect,
  useRef,
} from "react";

import { cn } from "@/lib/utils";

type TiltCardProps = ComponentProps<"div"> & {
  /** The furthest it leans, in degrees */
  max?: number;
  /** Adds a holographic sheen that follows the pointer */
  foil?: boolean;
  /** Perspective distance in pixels. Smaller looks more dramatic. */
  perspective?: number;
};

/**
 * Leans toward the pointer like a card held in the hand. It sets --rx and
 * --ry for the lean and --mx and --my (0 to 1) so anything inside can move
 * with the pointer too. Touch and reduced motion keep it flat.
 */
function TiltCard({
  className,
  max = 9,
  foil = false,
  perspective = 900,
  style,
  children,
  onPointerMove,
  onPointerLeave,
  ...props
}: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useRef(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    reduced.current = query.matches;
    const onChange = (event: MediaQueryListEvent) => {
      reduced.current = event.matches;
    };
    query.addEventListener("change", onChange);
    return () => query.removeEventListener("change", onChange);
  }, []);

  const move = (event: PointerEvent<HTMLDivElement>) => {
    onPointerMove?.(event);
    const el = ref.current;
    if (!el || event.pointerType === "touch" || reduced.current) {
      return;
    }
    const rect = el.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    el.style.setProperty("--rx", ((x - 0.5) * 2 * max).toFixed(2));
    el.style.setProperty("--ry", ((0.5 - y) * 2 * max).toFixed(2));
    el.style.setProperty("--mx", x.toFixed(3));
    el.style.setProperty("--my", y.toFixed(3));
  };

  const leave = (event: PointerEvent<HTMLDivElement>) => {
    onPointerLeave?.(event);
    const el = ref.current;
    if (!el) {
      return;
    }
    for (const name of ["--rx", "--ry", "--mx", "--my"]) {
      el.style.removeProperty(name);
    }
  };

  return (
    <div
      className={cn(
        "relative transition-transform duration-200 ease-out will-change-transform",
        "[transform:perspective(var(--tilt-perspective))_rotateX(calc(var(--ry,0)*1deg))_rotateY(calc(var(--rx,0)*1deg))]",
        className
      )}
      data-slot="tilt-card"
      onPointerLeave={leave}
      onPointerMove={move}
      ref={ref}
      style={
        {
          "--tilt-perspective": `${perspective}px`,
          ...style,
        } as CSSProperties
      }
      {...props}
    >
      {children}
      {foil ? (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] mix-blend-soft-light [background:radial-gradient(60%_60%_at_calc(var(--mx,0.5)*100%)_calc(var(--my,0.2)*100%),rgba(255,255,255,0.6),rgba(255,255,255,0)_60%),repeating-linear-gradient(115deg,rgba(255,255,255,0)_0_9px,rgba(255,255,255,0.18)_9px_11px)]"
          data-slot="tilt-card-foil"
        />
      ) : null}
    </div>
  );
}

export { TiltCard, type TiltCardProps };
