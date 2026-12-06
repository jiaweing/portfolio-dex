"use client";
import {
  AnimatePresence,
  type AnimatePresenceProps,
  motion,
  type Transition,
  useInView,
  type Variants,
} from "framer-motion";
import { Children, useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export type TextLoopProps = {
  children: React.ReactNode[];
  className?: string;
  interval?: number;
  transition?: Transition;
  variants?: Variants;
  onIndexChange?: (index: number) => void;
  trigger?: boolean;
  mode?: AnimatePresenceProps["mode"];
};

const DEFAULT_VARIANTS: Variants = {
  initial: { y: 20, opacity: 0 },
  animate: { y: 0, opacity: 1 },
  exit: { y: -20, opacity: 0 },
};

/* The line going out and the line coming in share one grid cell, so they
   cross in place with no measuring. Framer's "popLayout" did the same by
   adding a <style> to the page for every swap and removing it after, and
   each of those restyled every element on the page: twice per swap, for as
   long as the page was open. The loop also rests while it is off screen. */
export function TextLoop({
  children,
  className,
  interval = 2,
  transition = { duration: 0.3 },
  variants,
  onIndexChange,
  trigger = true,
  mode = "sync",
}: TextLoopProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const items = Children.toArray(children);
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref);
  const running = trigger && inView;

  useEffect(() => {
    if (!running) {
      return;
    }

    const intervalMs = interval * 1000;
    const timer = setInterval(() => {
      setCurrentIndex((current) => {
        const next = (current + 1) % items.length;
        onIndexChange?.(next);
        return next;
      });
    }, intervalMs);
    return () => clearInterval(timer);
  }, [items.length, interval, onIndexChange, running]);

  return (
    <div
      className={cn("relative inline-grid whitespace-nowrap", className)}
      ref={ref}
    >
      <AnimatePresence initial={false} mode={mode}>
        <motion.div
          animate="animate"
          className="col-start-1 row-start-1"
          exit="exit"
          initial="initial"
          key={currentIndex}
          transition={transition}
          variants={variants || DEFAULT_VARIANTS}
        >
          {items[currentIndex]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
