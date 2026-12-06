"use client";

import {
  type MotionValue,
  motion,
  motionValue,
  useSpring,
  useTransform,
} from "framer-motion";
import { useEffect } from "react";

const DEFAULT_TRANSITION = {
  type: "spring" as const,
  stiffness: 280,
  damping: 18,
  mass: 0.3,
};

function Digit({
  value,
  place,
  transition,
}: {
  value: number;
  place: number;
  transition?: typeof DEFAULT_TRANSITION;
}) {
  const valueRoundedToPlace = Math.floor(value / place) % 10;
  const initial = motionValue(valueRoundedToPlace);
  const animatedValue = useSpring(initial, transition ?? DEFAULT_TRANSITION);

  useEffect(() => {
    animatedValue.set(valueRoundedToPlace);
  }, [animatedValue, valueRoundedToPlace]);

  return (
    // As wide as the digit it lands on, so a 1 sits snug beside its
    // neighbours instead of in a typewriter's even slot; clipped top and
    // bottom only, so a wider digit sliding through is never cut sideways
    <span className="relative inline-block overflow-y-clip overflow-x-visible leading-none">
      <span className="invisible">{valueRoundedToPlace}</span>
      {Array.from({ length: 10 }, (_, i) => (
        <Number key={i} mv={animatedValue} number={i} />
      ))}
    </span>
  );
}

/* A digit cell is one line tall and the line height is 1, so each step of
   the wheel is exactly 1em. Sliding in em needs no measuring: no resize
   observer per digit and no layout tracking that would make the animation
   library re-measure the page on every React update. */
function Number({ mv, number }: { mv: MotionValue<number>; number: number }) {
  const y = useTransform(mv, (latest) => {
    const placeValue = latest % 10;
    const offset = (10 + number - placeValue) % 10;
    return `${offset > 5 ? offset - 10 : offset}em`;
  });

  return (
    <motion.span
      className="absolute inset-0 flex items-center justify-center"
      style={{ y }}
    >
      {number}
    </motion.span>
  );
}

type SlidingNumberProps = {
  value: number;
  padStart?: boolean;
  decimalSeparator?: string;
  className?: string;
  transition?: typeof DEFAULT_TRANSITION;
};

export function SlidingNumber({
  value,
  padStart = false,
  decimalSeparator = ".",
  className,
  transition,
}: SlidingNumberProps) {
  const absValue = Math.abs(value);
  const [integerPart, decimalPart] = absValue.toString().split(".");
  const integerValue = Math.trunc(absValue);
  const paddedInteger =
    padStart && integerValue < 10 ? `0${integerPart}` : integerPart;
  const integerDigits = paddedInteger.split("");
  const integerPlaces = integerDigits.map(
    (_, i) => 10 ** (integerDigits.length - i - 1)
  );

  return (
    <span className={`inline-flex items-center ${className ?? ""}`}>
      {value < 0 && "-"}
      {integerDigits.map((_, index) => (
        <Digit
          key={`pos-${integerPlaces[index]}`}
          place={integerPlaces[index]!}
          transition={transition}
          value={integerValue}
        />
      ))}
      {decimalPart && (
        <>
          <span>{decimalSeparator}</span>
          {decimalPart.split("").map((_, index) => (
            <Digit
              key={`decimal-${index}`}
              place={10 ** (decimalPart.length - index - 1)}
              transition={transition}
              value={+decimalPart}
            />
          ))}
        </>
      )}
    </span>
  );
}
