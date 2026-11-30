"use client";

import { useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { SlidingNumber } from "@/components/motion-primitives/sliding-number";

/** How each digit of a SlidingNumber slides to its new value */
export const DIGIT_SPRING = {
  type: "spring" as const,
  stiffness: 120,
  damping: 20,
  mass: 0.8,
};

/**
 * Counts from 0 up to `value` on a slow spring, each digit sliding into
 * place. Lower `stiffness` counts up more slowly; `decimals` keeps that many
 * places while counting.
 */
export function SpringNumber({
  value,
  stiffness,
  decimals = 0,
  className,
}: {
  value: number;
  stiffness: number;
  decimals?: number;
  className?: string;
}) {
  const target = useMotionValue(0);
  const spring = useSpring(target, { stiffness, damping: 10, mass: 1.5 });
  const factor = 10 ** decimals;
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    target.set(value);
  }, [value, target]);

  useEffect(
    () =>
      spring.on("change", (v) => setDisplay(Math.round(v * factor) / factor)),
    [spring, factor]
  );

  return (
    <SlidingNumber
      className={className}
      transition={DIGIT_SPRING}
      value={display}
    />
  );
}
