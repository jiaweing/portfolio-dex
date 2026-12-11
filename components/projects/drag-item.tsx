"use client";

import { motion } from "framer-motion";
import { type MouseEvent, type ReactNode, useRef } from "react";

// A venture that can be picked up and moved about the page, the way the
// photos can. It stays where it is let go. Letting go after a drag does not
// open the venture; a plain click or tap still does.
export function DragItem({ children }: { children: ReactNode }) {
  const wasDragged = useRef(false);

  const dropClickAfterDrag = (event: MouseEvent) => {
    if (wasDragged.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return (
    <motion.div
      className="vs-drag"
      drag
      dragTransition={{ power: 0.25, timeConstant: 200 }}
      onClickCapture={dropClickAfterDrag}
      onDragStart={() => {
        wasDragged.current = true;
      }}
      onPointerDownCapture={() => {
        wasDragged.current = false;
      }}
      whileDrag={{ scale: 1.1, zIndex: 9999 }}
      whileHover={{ zIndex: 30 }}
      whileTap={{ scale: 1.06, zIndex: 9999 }}
    >
      {children}
    </motion.div>
  );
}
