import type { MotionProps } from "framer-motion";

/* The Wrapped shimmer: a palette sliding through text on a loop. The 2025
   page title and the announcement banner both run it. */

// Repeats the first colour at the end so the 200% wide shimmer loops seamlessly
export function toStops(colors: string[]) {
  const loop = [...colors, colors[0]];
  return loop.map((color, i) => ({ color, offset: i / (loop.length - 1) }));
}

function toGradient(colors: string[]) {
  const stops = toStops(colors)
    .map(({ color, offset }) => `${color} ${Math.round(offset * 100)}%`)
    .join(", ");
  return `linear-gradient(120deg, ${stops})`;
}

/** The motion props that slide `colors` through the text, every 4 seconds */
export function shimmer(
  colors: string[]
): Pick<MotionProps, "animate" | "style" | "transition"> {
  return {
    animate: { backgroundPosition: ["0% center", "200% center"] },
    style: {
      backgroundImage: toGradient(colors),
      backgroundSize: "200% auto",
      backgroundClip: "text",
      WebkitBackgroundClip: "text",
      color: "transparent",
    },
    transition: {
      duration: 4,
      ease: "linear",
      repeat: Number.POSITIVE_INFINITY,
    },
  };
}
