"use client";

import { motion, useReducedMotion } from "motion/react";
import {
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
} from "react";

import { cn } from "@/lib/utils";

interface DragItemProps {
  /** What gets picked up: a card, a photo, an icon, a link */
  children: ReactNode;
  className?: string;
  /** Springs back to its place when let go. Left off, it stays where it is dropped. */
  snapBack?: boolean;
  /** Keeps it inside this element */
  bounds?: RefObject<Element | null>;
  /** Locks the drag to one direction */
  axis?: "x" | "y";
  /** How much it grows while it is held. 1 keeps its size. */
  lift?: number;
  /** How far it can be pulled past `bounds` before it springs back in, 0 to 1 */
  elastic?: number;
  /** Lets a swipe up or down on a touch screen scroll the page. Touch then drags it sideways only. */
  touchScroll?: boolean;
  /** Leaves it in place, as a plain block */
  disabled?: boolean;
  /** Called with true when a drag starts and false when it ends */
  onDragChange?: (dragging: boolean) => void;
}

// The drag writes its own z-index and touch-action on the element, so these
// rules need !important to have a say
const DRAG_ITEM_CSS = `
.drag-item-root:has(:focus-visible){z-index:30 !important}
.drag-item-root[data-touch-scroll="true"]{touch-action:pan-y !important}
.drag-item-root a{cursor:inherit;-webkit-user-drag:none}
.drag-item-root img{-webkit-user-drag:none}
`;

/**
 * Something that can be picked up and moved about, like a photo on a desk.
 * It lifts while it is held, glides a little when let go, and stays where it
 * lands or springs back home. Letting go after a drag does not click what is
 * inside; a plain click or tap still does.
 */
function DragItem({
  children,
  className,
  snapBack = false,
  bounds,
  axis,
  lift = 1.1,
  elastic = 0.2,
  touchScroll = false,
  disabled = false,
  onDragChange,
}: DragItemProps) {
  const ref = useRef<HTMLDivElement>(null);
  const wasDragged = useRef(false);
  // Less motion: no lift, no glide, and a snap back with no bounce
  const reduced = useReducedMotion() ?? false;

  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) {
      return;
    }
    // A link or a picture inside would start the browser's own drag, which
    // ends ours
    const stop = (event: DragEvent) => {
      event.preventDefault();
    };
    el.addEventListener("dragstart", stop);
    return () => el.removeEventListener("dragstart", stop);
  }, [disabled]);

  const dropClickAfterDrag = (event: MouseEvent) => {
    if (wasDragged.current) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  const held = reduced ? 1 : lift;
  // A press lifts it part of the way, before the drag begins
  const pressed = reduced ? 1 : 1 + (lift - 1) * 0.6;

  return (
    <>
      <style href="jiaweing-drag-item" precedence="default">
        {DRAG_ITEM_CSS}
      </style>
      <motion.div
        className={cn(
          "relative z-[1]",
          !disabled && "drag-item-root cursor-grab active:cursor-grabbing",
          className
        )}
        data-slot="drag-item"
        data-touch-scroll={touchScroll}
        drag={disabled ? false : (axis ?? true)}
        dragConstraints={bounds}
        dragElastic={reduced ? 0 : elastic}
        dragMomentum={!reduced}
        dragSnapToOrigin={snapBack}
        dragTransition={{ power: 0.25, timeConstant: 200 }}
        onClickCapture={dropClickAfterDrag}
        onDragEnd={() => onDragChange?.(false)}
        onDragStart={() => {
          wasDragged.current = true;
          onDragChange?.(true);
        }}
        onPointerDownCapture={() => {
          wasDragged.current = false;
        }}
        ref={ref}
        whileDrag={{ scale: held, zIndex: 9999 }}
        whileHover={disabled ? undefined : { zIndex: 30 }}
        whileTap={disabled ? undefined : { scale: pressed, zIndex: 9999 }}
      >
        {children}
      </motion.div>
    </>
  );
}

export { DragItem, type DragItemProps };
