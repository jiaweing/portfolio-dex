"use client";

import { motion } from "framer-motion";
import { type MouseEvent, type ReactNode, useRef, useState } from "react";

// A venture that can be picked up and moved about the page, the way the
// photos can. It stays where it is let go. Letting go after a drag does not
// open the venture; a plain click or tap still does.
export function DragItem({ children }: { children: ReactNode }) {
  const wasDragged = useRef(false);
  // In the hand, from the press until it has slid to a stop. Its strip
  // beside the bio rises with it (venture-scatter.css), so a print carried
  // across the page passes over everything, not under the other strip.
  const [isHeld, setHeld] = useState(false);
  const isDragging = useRef(false);
  const letGo = () => {
    if (!isDragging.current) {
      setHeld(false);
    }
  };
  const settle = () => {
    isDragging.current = false;
    setHeld(false);
  };

  const dropClickAfterDrag = (event: MouseEvent) => {
    if (wasDragged.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  return (
    <motion.div
      className="vs-drag"
      data-held={isHeld ? "" : undefined}
      drag
      dragTransition={{ power: 0.25, timeConstant: 200 }}
      onClickCapture={dropClickAfterDrag}
      onDragEnd={() => {
        // Should the slide never report its end, it still lets go
        window.setTimeout(settle, 1500);
      }}
      onDragStart={() => {
        wasDragged.current = true;
        isDragging.current = true;
      }}
      onDragTransitionEnd={settle}
      onPointerCancel={letGo}
      onPointerDownCapture={() => {
        wasDragged.current = false;
        setHeld(true);
      }}
      onPointerUp={letGo}
      whileDrag={{ scale: 1.1, zIndex: 9999 }}
      whileHover={{ zIndex: 30 }}
      whileTap={{ scale: 1.06, zIndex: 9999 }}
    >
      {children}
    </motion.div>
  );
}
