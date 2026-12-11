"use client";

import { Sparkles, X } from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { type ReactNode, useEffect, useRef, useState } from "react";

import { cn } from "@/lib/utils";
import {
  TravelTooltip,
  TravelTrigger,
  useTravelTooltip,
} from "@/registry/jiaweing/travel-tooltip/travel-tooltip";

interface EffectOption<T extends string = string> {
  /** What onValueChange is called with. Keep each one different. */
  value: T;
  /** The name, shown in the tooltip and read out by screen readers */
  label: string;
  /** Any icon, such as one from lucide-react */
  icon: ReactNode;
}

interface EffectPickerProps<T extends string = string> {
  /** The choices, in the order they sit in the row */
  options: EffectOption<T>[];
  /** The active option, or null for none */
  value: T | null;
  /** Called with the picked value, or null when cleared */
  onValueChange: (value: T | null) => void;
  /** Names the picker for screen readers and the resting tooltip */
  label?: string;
  /** Name of the last button, which clears the choice */
  clearLabel?: string;
  /** The trigger icon while nothing is active */
  icon?: ReactNode;
  /** Which side of the trigger the options slide out on */
  side?: "left" | "right";
  /** Which side of the buttons the tooltip sits on */
  tooltipSide?: "top" | "bottom";
  className?: string;
}

interface Entry<T extends string> {
  key: string;
  value: T | null;
  label: string;
  icon: ReactNode;
}

/* The trigger is found by this attribute rather than a ref, because the
   tooltip trigger owns the button element it renders */
const TRIGGER_SELECTOR = "[data-effect-picker-trigger]";

const focusTrigger = (root: HTMLElement | null) => {
  root?.querySelector<HTMLButtonElement>(TRIGGER_SELECTOR)?.focus();
};

const buttonClass =
  "cursor-pointer rounded-md p-1 text-muted-foreground transition-all hover:scale-125 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring motion-reduce:hover:scale-100 [&_svg]:size-3.5";

/**
 * One small icon that shows the active choice. Press it and the rest slide
 * out beside it, nearest first, with one tooltip that glides along the row.
 * A press outside or Escape folds it away again.
 */
function EffectPicker<T extends string = string>({
  options,
  value,
  onValueChange,
  label = "Effects",
  clearLabel = "Clear effects",
  icon,
  side = "left",
  tooltipSide = "top",
  className,
}: EffectPickerProps<T>) {
  const [open, setOpen] = useState(false);
  const tip = useTravelTooltip();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const active = options.find((option) => option.value === value);
  useEffect(() => {
    if (!open) {
      return;
    }
    const onDown = (event: PointerEvent) => {
      if (
        event.target instanceof Node &&
        !ref.current?.contains(event.target)
      ) {
        setOpen(false);
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape") {
        return;
      }
      // Focus goes back to the trigger only when it was in the row, so
      // Escape pressed elsewhere on the page does not pull focus here
      const inside = ref.current?.contains(document.activeElement) ?? false;
      setOpen(false);
      if (inside) {
        focusTrigger(ref.current);
      }
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const entries: Entry<T>[] = [
    ...options.map((option) => ({
      key: option.value,
      value: option.value,
      label: option.label,
      icon: option.icon,
    })),
    { key: "effect-picker-clear", value: null, label: clearLabel, icon: <X /> },
  ];

  // Options fan out from the trigger, so the nearest one moves first
  const order = (index: number) =>
    side === "left" ? entries.length - 1 - index : index;

  const row = (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          animate={{ width: "auto", opacity: 1 }}
          aria-label={label}
          // The padding leaves room for a hovered icon to grow without
          // being cut by the clip that hides the row while it slides
          className="-my-1 flex items-center gap-1 overflow-hidden p-1"
          exit={{ width: 0, opacity: 0 }}
          initial={{ width: 0, opacity: 0 }}
          role="group"
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 420, damping: 36 }
          }
        >
          {entries.map((entry, index) => (
            <TravelTrigger
              handle={tip}
              key={entry.key}
              label={entry.label}
              render={
                <motion.button
                  animate={{ opacity: 1, x: 0 }}
                  aria-label={entry.label}
                  aria-pressed={entry.value === value}
                  className={cn(
                    buttonClass,
                    entry.value === value
                      ? "bg-muted text-foreground"
                      : "opacity-50 hover:opacity-100"
                  )}
                  initial={
                    reduce
                      ? false
                      : { opacity: 0, x: side === "left" ? 12 : -12 }
                  }
                  onClick={() => {
                    onValueChange(entry.value);
                    setOpen(false);
                    focusTrigger(ref.current);
                  }}
                  transition={{ delay: reduce ? 0 : order(index) * 0.03 }}
                  type="button"
                >
                  {entry.icon}
                </motion.button>
              }
            />
          ))}
        </motion.div>
      ) : null}
    </AnimatePresence>
  );

  return (
    <div
      className={cn("flex items-center", className)}
      data-slot="effect-picker"
      ref={ref}
    >
      {side === "left" ? row : null}
      <TravelTrigger
        handle={tip}
        label={active ? active.label : label}
        render={
          <button
            aria-expanded={open}
            aria-label={label}
            className={cn(
              buttonClass,
              open ? "text-foreground" : "opacity-60 hover:opacity-100"
            )}
            data-effect-picker-trigger=""
            onClick={() => setOpen((current) => !current)}
            type="button"
          >
            <motion.span
              animate={{ rotate: open ? 90 : 0 }}
              className="block"
              transition={
                reduce
                  ? { duration: 0 }
                  : { type: "spring", stiffness: 300, damping: 20 }
              }
            >
              {active ? active.icon : (icon ?? <Sparkles />)}
            </motion.span>
          </button>
        }
      />
      {side === "right" ? row : null}
      <TravelTooltip handle={tip} side={tooltipSide} />
    </div>
  );
}

export { type EffectOption, EffectPicker, type EffectPickerProps };
