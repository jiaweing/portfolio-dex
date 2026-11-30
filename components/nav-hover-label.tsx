"use client";

import { AnimatePresence, motion } from "framer-motion";
import type { ReactNode } from "react";

// Label that slides open beside a sidebar rail icon while the rail is hovered.
export function NavHoverLabel({
  show,
  children,
}: {
  show: boolean;
  children: ReactNode;
}) {
  return (
    <AnimatePresence>
      {show && (
        <motion.span
          animate={{ opacity: 1, width: "auto" }}
          className="overflow-hidden whitespace-nowrap font-medium text-sm"
          exit={{ opacity: 0, width: 0 }}
          initial={{ opacity: 0, width: 0 }}
          transition={{ duration: 0.2, ease: "easeInOut" }}
        >
          {children}
        </motion.span>
      )}
    </AnimatePresence>
  );
}
