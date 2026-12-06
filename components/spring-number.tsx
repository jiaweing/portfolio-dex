"use client";

import { useMotionValue, useSpring } from "framer-motion";
import { useEffect, useState } from "react";
import { SlidingNumber } from "@/components/motion-primitives/sliding-number";

// The counting number and its reserved width share one grid cell
const CELL = "col-start-1 row-start-1";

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
 * places while counting. `reserve` holds the width of that number from the
 * first frame, so the words after it do not move while it counts up.
 */
export function SpringNumber({
  value,
  stiffness,
  decimals = 0,
  className,
  reserve,
}: {
  value: number;
  stiffness: number;
  decimals?: number;
  className?: string;
  reserve?: number;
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

  const number = (
    <SlidingNumber
      className={
        reserve === undefined ? className : `${CELL} ${className ?? ""}`
      }
      transition={DIGIT_SPRING}
      value={display}
    />
  );
  if (reserve === undefined) {
    return number;
  }
  return (
    <span className="inline-grid">
      <span aria-hidden="true" className={`invisible ${CELL}`}>
        {reserve.toFixed(decimals)}
      </span>
      {number}
    </span>
  );
}
