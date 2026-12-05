"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import React from "react";

import { cn } from "@/lib/utils";

/* One tooltip shared by a row of triggers, after transitions.dev: it fades
   in over the first icon, then glides from icon to icon, resizing to each
   label while the label cross-fades. Make a handle once per row, give each
   trigger the handle and its label, and render one TravelTooltip. */

type Handle = TooltipPrimitive.Handle<string>;

export function useTravelTooltip(): Handle {
  const [handle] = React.useState(() =>
    TooltipPrimitive.createHandle<string>()
  );
  return handle;
}

/** A trigger in the row. `render` is the element it becomes */
export function TravelTrigger({
  handle,
  label,
  render,
}: {
  handle: Handle;
  label: string;
  render: React.ReactElement;
}) {
  return (
    <TooltipPrimitive.Trigger
      data-slot="tooltip-trigger"
      // A beat before the first appears, so passing over a row is quiet;
      // once one is up, the next trigger takes it at once
      delay={80}
      handle={handle}
      payload={label}
      render={render}
    />
  );
}

export function TravelTooltip({
  handle,
  className,
  side = "top",
  sideOffset = 6,
}: {
  handle: Handle;
  className?: string;
  side?: TooltipPrimitive.Positioner.Props["side"];
  sideOffset?: number;
}) {
  return (
    <TooltipPrimitive.Root handle={handle}>
      {({ payload }) => (
        <TooltipPrimitive.Portal>
          <TooltipPrimitive.Positioner
            className="t-tip-travel isolate z-50"
            side={side}
            sideOffset={sideOffset}
          >
            <TooltipPrimitive.Popup
              className={cn(
                "t-tip z-50 flex justify-center rounded-xl bg-foreground px-2 py-1 font-medium text-background text-xs",
                className
              )}
              data-slot="tooltip-content"
            >
              <TooltipPrimitive.Viewport className="t-tip-view">
                {payload}
              </TooltipPrimitive.Viewport>
              <TooltipPrimitive.Arrow className="z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[2px] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=top]:-bottom-2.5" />
            </TooltipPrimitive.Popup>
          </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
      )}
    </TooltipPrimitive.Root>
  );
}
