import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";

import { cn } from "@/lib/utils";
import {
  printClassicType,
  printTokens,
} from "@/registry/jiaweing/lib/print-tokens";

/**
 * A screen-printed button: an ink outline, a hard offset shadow and a spot
 * ink fill. It lifts toward the pointer on hover and presses flat on click.
 */
const printButtonVariants = cva(
  [
    printTokens,
    "inline-flex shrink-0 cursor-pointer select-none items-center justify-center gap-2 whitespace-nowrap",
    "border-[2.5px] border-[var(--print-rule)] font-extrabold text-[var(--print-ink)] leading-none tracking-[0.01em]",
    "shadow-[5px_5px_0_var(--print-btn-shade,var(--print-shade))]",
    "transition-[translate,box-shadow,background-position] duration-150 ease-out",
    "hover:-translate-x-0.5 hover:-translate-y-0.5 hover:shadow-[7px_7px_0_var(--print-btn-shade,var(--print-shade))]",
    "active:translate-x-[3px] active:translate-y-[3px] active:shadow-[2px_2px_0_var(--print-btn-shade,var(--print-shade))]",
    "outline-none focus-visible:outline-[3px] focus-visible:outline-[var(--print-cyan)] focus-visible:outline-solid focus-visible:outline-offset-[3px]",
    "disabled:pointer-events-none disabled:opacity-50",
    // Classic: a flat theme button that keeps its spot ink, with no lift
    printClassicType,
    "in-data-[style=classic]:translate-none!",
    "[&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
  ].join(" "),
  {
    variants: {
      tone: {
        paper:
          "bg-[var(--print-paper)] in-data-[style=classic]:bg-secondary in-data-[style=classic]:text-secondary-foreground",
        pink: "bg-[var(--print-pink)]",
        lime: "bg-[var(--print-lime)]",
        cyan: "bg-[var(--print-cyan)]",
        amber: "bg-[var(--print-amber)]",
        foil: "bg-[image:var(--print-foil)] [background-position:0%_0] [background-size:200%_100%] hover:[background-position:100%_0] dark:[--print-btn-shade:var(--print-cream)]",
      },
      size: {
        sm: "h-8 rounded-[10px] px-3 text-sm",
        md: "h-11 rounded-xl px-5 text-base",
        lg: "h-14 rounded-[14px] px-7 text-lg",
        icon: "size-11 rounded-xl p-0",
      },
    },
    defaultVariants: {
      tone: "paper",
      size: "md",
    },
  }
);

type PrintButtonProps = ComponentProps<"button"> &
  VariantProps<typeof printButtonVariants>;

function PrintButton({
  className,
  tone,
  size,
  type = "button",
  ...props
}: PrintButtonProps) {
  return (
    <button
      className={cn(printButtonVariants({ tone, size }), className)}
      data-slot="print-button"
      type={type}
      {...props}
    />
  );
}

export { PrintButton, printButtonVariants, type PrintButtonProps };
