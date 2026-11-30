"use client";

import { format, parseISO } from "date-fns";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { SlidingNumber } from "@/components/motion-primitives/sliding-number";
import { DIGIT_SPRING } from "@/components/spring-number";
import type { HoverState } from "./grid";

// Rolls the old text up and out and the new text up and in when it changes
function RollingText({ text }: { text: string }) {
  return (
    <AnimatePresence initial={false} mode="wait">
      <motion.span
        animate={{ y: "0%", opacity: 1 }}
        exit={{ y: "-40%", opacity: 0 }}
        initial={{ y: "40%", opacity: 0 }}
        key={text}
        style={{ display: "inline-block" }}
        transition={{ duration: 0.15, ease: "easeOut" }}
      >
        {text}
      </motion.span>
    </AnimatePresence>
  );
}

export function HoverTooltip({ hovered }: { hovered: HoverState }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <AnimatePresence>
      {hovered && (
        <motion.div
          animate={{
            opacity: 1,
            y: 0,
            scale: 1,
            left: hovered.x,
            top: hovered.y - 10,
          }}
          className="pointer-events-none rounded-md border border-border/50 bg-background/60 px-2.5 py-1.5 shadow-md backdrop-blur-md"
          exit={{ opacity: 0, y: 6, scale: 0.95 }}
          initial={{ opacity: 0, y: 6, scale: 0.95 }}
          key="contributions-tooltip"
          style={{
            position: "fixed",
            transform: "translate(-50%, -100%)",
            zIndex: 9999,
            fontSize: 12,
            lineHeight: 1.5,
            whiteSpace: "nowrap",
          }}
          transition={{ duration: 0.12 }}
        >
          <div className="flex items-center gap-1 text-muted-foreground">
            <SlidingNumber
              className="font-medium text-foreground"
              transition={DIGIT_SPRING}
              value={hovered.activity.count}
            />
            <span>
              {hovered.activity.count !== 1 ? "contributions" : "contribution"}
            </span>
            <span>on</span>
            <RollingText
              text={format(parseISO(hovered.activity.date), "MMM")}
            />
            <SlidingNumber
              transition={DIGIT_SPRING}
              value={Number(format(parseISO(hovered.activity.date), "d"))}
            />
            <RollingText
              text={format(parseISO(hovered.activity.date), "yyyy")}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body
  );
}
