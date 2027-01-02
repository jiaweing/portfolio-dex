import type { ComponentProps, CSSProperties } from "react";

import { cn } from "@/lib/utils";
import {
  type PrintTone,
  printClassicType,
  printTokens,
  printToneClasses,
} from "@/registry/jiaweing/lib/print-tokens";

const shadowClasses = {
  none: "",
  sm: "shadow-[3px_3px_0_var(--print-shade)]",
  md: "shadow-[6px_6px_0_var(--print-shade)]",
  lg: "shadow-[9px_9px_0_var(--print-shade)]",
} as const;

type PrintCardProps = ComponentProps<"div"> & {
  /** How far the hard offset shadow falls */
  shadow?: keyof typeof shadowClasses;
};

/** A screen-printed card: cream paper, an ink outline and a hard shadow */
function PrintCard({ className, shadow = "md", ...props }: PrintCardProps) {
  return (
    <div
      className={cn(
        printTokens,
        "relative flex flex-col gap-4 rounded-[14px] border-(--print-line) border-[2.5px] bg-(--print-bg) p-6 text-(--print-fg)",
        shadowClasses[shadow],
        className
      )}
      data-slot="print-card"
      {...props}
    />
  );
}

function PrintCardHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("flex flex-col gap-1.5", className)}
      data-slot="print-card-header"
      {...props}
    />
  );
}

function PrintCardTitle({ className, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      className={cn(
        "font-black text-xl uppercase leading-none tracking-[-0.01em]",
        printClassicType,
        className
      )}
      data-slot="print-card-title"
      {...props}
    />
  );
}

function PrintCardDescription({ className, ...props }: ComponentProps<"p">) {
  return (
    <p
      className={cn("text-(--print-fg-dim) text-sm", className)}
      data-slot="print-card-description"
      {...props}
    />
  );
}

function PrintCardContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn("text-sm leading-relaxed", className)}
      data-slot="print-card-content"
      {...props}
    />
  );
}

function PrintCardFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 border-(--print-line)/40 border-t-[2.5px] border-dashed pt-4",
        className
      )}
      data-slot="print-card-footer"
      {...props}
    />
  );
}

type PrintTagProps = ComponentProps<"span"> & {
  tone?: PrintTone;
  /** Rotation in degrees, like a sticker put on by hand */
  tilt?: number;
};

/** A printed label stuck on at a slight angle */
function PrintTag({
  className,
  tone = "pink",
  tilt = -2,
  style,
  ...props
}: PrintTagProps) {
  return (
    <span
      className={cn(
        printTokens,
        "inline-flex w-fit rotate-(--tag-tilt) items-center gap-1.5 rounded-md border-(--print-rule) border-2 px-2.5 py-1 font-extrabold text-(--print-ink) text-[0.72rem] uppercase leading-none tracking-[0.12em]",
        printToneClasses[tone],
        className
      )}
      data-slot="print-tag"
      style={{ "--tag-tilt": `${tilt}deg`, ...style } as CSSProperties}
      {...props}
    />
  );
}

export {
  PrintCard,
  PrintCardContent,
  PrintCardDescription,
  PrintCardFooter,
  PrintCardHeader,
  PrintCardTitle,
  PrintTag,
  type PrintCardProps,
  type PrintTagProps,
};
