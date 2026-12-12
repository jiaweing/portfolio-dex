"use client";

import { motion, useDragControls } from "framer-motion";
import {
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useRef,
  useState,
} from "react";

// How far a finger travels before it is clear which way it is going
const TOUCH_SLOP = 6;

// A venture that can be picked up and moved about the page, the way the
// photos can. It stays where it is let go. Letting go after a drag does not
// open the venture; a plain click or tap still does.
//
// touchScrolls is for pieces that fill a phone's screen, where a finger has
// nowhere else to scroll from: a finger that sets off up or down scrolls the
// page and leaves the piece alone, one that sets off sideways carries it.
// The piece must also allow the scroll itself (touch-action: pan-y).
export function DragItem({
  children,
  touchScrolls = false,
}: {
  children: ReactNode;
  touchScrolls?: boolean;
}) {
  const wasDragged = useRef(false);
  // In the hand, from the press until it has slid to a stop. Its strip
  // beside the bio rises with it (venture-scatter.css), so a print carried
  // across the page passes over everything, not under the other strip.
  const [isHeld, setHeld] = useState(false);
  const isDragging = useRef(false);
  const controls = useDragControls();
  // Where a finger came down, until it is clear which way it is going
  const touchFrom = useRef<{ x: number; y: number } | null>(null);
  const letGo = () => {
    touchFrom.current = null;
    if (!isDragging.current) {
      setHeld(false);
    }
  };
  const settle = () => {
    isDragging.current = false;
    setHeld(false);
  };

  const press = (event: PointerEvent) => {
    if (!touchScrolls) {
      return;
    }
    if (event.pointerType === "touch") {
      touchFrom.current = { x: event.clientX, y: event.clientY };
    } else {
      controls.start(event);
    }
  };
  const pull = (event: PointerEvent) => {
    const from = touchFrom.current;
    if (!from) {
      return;
    }
    const across = Math.abs(event.clientX - from.x);
    const down = Math.abs(event.clientY - from.y);
    if (Math.max(across, down) < TOUCH_SLOP) {
      return;
    }
    touchFrom.current = null;
    if (across > down) {
      controls.start(event);
    }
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
      dragControls={controls}
      dragListener={!touchScrolls}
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
      onPointerDown={press}
      onPointerDownCapture={() => {
        wasDragged.current = false;
        setHeld(true);
      }}
      onPointerMove={pull}
      onPointerUp={letGo}
      whileDrag={{ scale: 1.1, zIndex: 9999 }}
      whileHover={{ zIndex: 30 }}
      whileTap={{ scale: 1.06, zIndex: 9999 }}
    >
      {children}
    </motion.div>
  );
}
