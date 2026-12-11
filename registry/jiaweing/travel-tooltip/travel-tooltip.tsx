"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import { type ReactElement, useState } from "react";

import { cn } from "@/lib/utils";

/* One tooltip shared by a row of triggers, after transitions.dev: it fades
   in over the first trigger, then glides from one to the next, resizing to
   each label while the label cross-fades. Make a handle once per row, give
   each trigger the handle and its label, and render one TravelTooltip. */

type TravelTooltipHandle = TooltipPrimitive.Handle<string>;

/* Base UI pins the popup absolutely inside the positioner, so the positioner
   takes its size from Base UI's variables; without them it has no width and
   the tooltip sits half a label to the right of its trigger. A tooltip above
   its trigger is placed with bottom, one on the left with right, so all four
   insets glide. Set --travel-tip-move on body to change the glide time. */
const STYLES = `
.travel-tip-positioner {
  width: var(--positioner-width);
  height: var(--positioner-height);
  transition:
    top var(--travel-tip-move, 160ms) cubic-bezier(0.22, 1, 0.36, 1),
    right var(--travel-tip-move, 160ms) cubic-bezier(0.22, 1, 0.36, 1),
    bottom var(--travel-tip-move, 160ms) cubic-bezier(0.22, 1, 0.36, 1),
    left var(--travel-tip-move, 160ms) cubic-bezier(0.22, 1, 0.36, 1);
}
.travel-tip-positioner[data-instant] {
  transition: none;
}
.travel-tip-popup {
  width: var(--popup-width, auto);
  transform-origin: var(--transform-origin);
  transition:
    opacity 150ms ease-out,
    scale 150ms ease-out,
    width var(--travel-tip-move, 160ms) cubic-bezier(0.22, 1, 0.36, 1);
}
.travel-tip-popup[data-starting-style] {
  opacity: 0;
  scale: 0.98;
}
.travel-tip-popup[data-ending-style] {
  opacity: 0;
  transition-duration: 50ms;
}
.travel-tip-view {
  position: relative;
}
.travel-tip-view > [data-previous],
.travel-tip-view > [data-current] {
  white-space: nowrap;
  transition:
    opacity var(--travel-tip-move, 160ms) ease-out,
    filter var(--travel-tip-move, 160ms) ease-out;
}
.travel-tip-view > [data-previous] {
  position: absolute;
  inset: 0;
  display: flex;
  align-items: center;
  justify-content: center;
}
.travel-tip-view > [data-previous][data-ending-style],
.travel-tip-view > [data-current][data-starting-style] {
  opacity: 0;
  filter: blur(2px);
}
@media (prefers-reduced-motion: reduce) {
  .travel-tip-positioner,
  .travel-tip-popup,
  .travel-tip-view > * {
    transition: none !important;
  }
}
`;

/** Makes the handle that ties a row of triggers to its one tooltip */
function useTravelTooltip(): TravelTooltipHandle {
  const [handle] = useState(() => TooltipPrimitive.createHandle<string>());
  return handle;
}

interface TravelTriggerProps {
  /** The handle from useTravelTooltip, shared by the whole row */
  handle: TravelTooltipHandle;
  /** The text the tooltip shows over this trigger */
  label: string;
  /** The element the trigger becomes, such as a button or a link */
  render: ReactElement;
  /** Milliseconds before the first tooltip of the row appears */
  delay?: number;
}

/**
 * A trigger in the row. It becomes the element in `render`, so give that
 * element its own accessible name: the tooltip only repeats it for the eye.
 */
function TravelTrigger({
  handle,
  label,
  render,
  delay = 80,
}: TravelTriggerProps) {
  return (
    <TooltipPrimitive.Trigger
      data-slot="travel-tooltip-trigger"
      // A beat before the first appears, so passing over a row is quiet;
      // once one is up, the next trigger takes it at once
      delay={delay}
      handle={handle}
      payload={label}
      render={render}
    />
  );
}

interface TravelTooltipProps {
  /** The same handle the triggers were given */
  handle: TravelTooltipHandle;
  /** Which side of the trigger it sits on */
  side?: TooltipPrimitive.Positioner.Props["side"];
  /** Gap between the trigger and the tooltip, in pixels */
  sideOffset?: number;
  /** Extra classes for the bubble */
  className?: string;
}

/**
 * The one tooltip of the row. Render it once, anywhere near the triggers:
 * it draws itself in a portal over whichever trigger is active.
 */
function TravelTooltip({
  handle,
  className,
  side = "top",
  sideOffset = 6,
}: TravelTooltipProps) {
  return (
    <TooltipPrimitive.Root handle={handle}>
      {({ payload }) => (
        <TooltipPrimitive.Portal>
          {/* The rules live in the portal, so the row the tooltip is
              rendered in gets no extra child */}
          <style>{STYLES}</style>
          <TooltipPrimitive.Positioner
            className="travel-tip-positioner isolate z-50"
            side={side}
            sideOffset={sideOffset}
          >
            <TooltipPrimitive.Popup
              className={cn(
                "travel-tip-popup z-50 flex justify-center rounded-xl bg-foreground px-2 py-1 font-medium text-background text-xs",
                className
              )}
              data-slot="travel-tooltip"
            >
              <TooltipPrimitive.Viewport className="travel-tip-view">
                {payload}
              </TooltipPrimitive.Viewport>
              <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-start]:top-1/2! data-[side=left]:top-1/2! data-[side=right]:top-1/2! data-[side=inline-start]:-right-1 data-[side=left]:-right-1 data-[side=top]:-bottom-2.5 data-[side=inline-end]:-left-1 data-[side=right]:-left-1 data-[side=inline-end]:translate-x-[1.5px] data-[side=inline-start]:translate-x-[-1.5px] data-[side=left]:translate-x-[-1.5px] data-[side=right]:translate-x-[1.5px] data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:-translate-y-1/2 data-[side=right]:-translate-y-1/2" />
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      )}
    </TooltipPrimitive.Root>
  );
}

export {
  TravelTooltip,
  type TravelTooltipHandle,
  type TravelTooltipProps,
  TravelTrigger,
  type TravelTriggerProps,
  useTravelTooltip,
};
