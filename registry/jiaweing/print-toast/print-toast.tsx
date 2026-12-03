"use client";

import type { ReactNode } from "react";
import { Toaster, type ToasterProps, toast } from "sonner";

import { cn } from "@/lib/utils";
import {
  type PrintTone,
  printClassicType,
  printTokens,
  printToneClasses,
} from "@/registry/jiaweing/lib/print-tokens";

interface PrintToastOptions {
  title: ReactNode;
  description?: ReactNode;
  /** The spot ink on the badge at the left */
  tone?: PrintTone;
  /** A short word or emoji printed on the badge */
  badge?: ReactNode;
  /** A button on the right. The toast closes after it runs. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in milliseconds */
  duration?: number;
  id?: string | number;
}

type PrintToastCardProps = Omit<PrintToastOptions, "duration" | "id"> & {
  onDismiss?: () => void;
  className?: string;
};

/** The printed card a toast shows. Also usable on its own. */
function PrintToastCard({
  title,
  description,
  tone = "lime",
  badge = "!",
  action,
  onDismiss,
  className,
}: PrintToastCardProps) {
  return (
    <div
      className={cn(
        printTokens,
        "pointer-events-auto flex w-full items-center gap-3 rounded-2xl border-[2.5px] border-[var(--print-line)] bg-[var(--print-bg)] p-3 pr-3.5 text-[var(--print-fg)] shadow-[5px_5px_0_var(--print-shade)] sm:w-[356px]",
        className
      )}
      data-slot="print-toast"
    >
      <span
        aria-hidden="true"
        className={cn(
          "grid size-9 shrink-0 place-items-center rounded-[10px] border-2 border-[var(--print-rule)] font-black text-[var(--print-ink)] text-sm",
          printToneClasses[tone]
        )}
      >
        {badge}
      </span>
      <div className="min-w-0 flex-1">
        <p
          className={cn(
            "truncate font-extrabold text-sm leading-tight",
            printClassicType
          )}
        >
          {title}
        </p>
        {description ? (
          <p className="mt-0.5 text-[var(--print-fg-dim)] text-xs leading-snug">
            {description}
          </p>
        ) : null}
      </div>
      {action ? (
        <button
          className="in-data-[style=classic]:translate-none! shrink-0 cursor-pointer rounded-lg border-2 border-[var(--print-rule)] bg-[var(--print-paper)] in-data-[style=classic]:bg-secondary px-2.5 py-1 font-extrabold in-data-[style=classic]:font-semibold in-data-[style=classic]:text-secondary-foreground text-[var(--print-ink)] text-xs shadow-[2px_2px_0_var(--print-rule)] transition-[translate,box-shadow] duration-150 hover:-translate-x-px hover:-translate-y-px hover:shadow-[3px_3px_0_var(--print-rule)] active:translate-x-px active:translate-y-px active:shadow-none"
          onClick={() => {
            action.onClick();
            onDismiss?.();
          }}
          type="button"
        >
          {action.label}
        </button>
      ) : null}
    </div>
  );
}

/**
 * Shows a printed toast. Needs a sonner Toaster on the page, either
 * PrintToaster below or the one you already have.
 */
function printToast({ duration, id, ...options }: PrintToastOptions) {
  return toast.custom(
    (toastId) => (
      <PrintToastCard {...options} onDismiss={() => toast.dismiss(toastId)} />
    ),
    { duration, id }
  );
}

/** A sonner Toaster set up for printed toasts */
function PrintToaster({ position = "bottom-right", ...props }: ToasterProps) {
  return <Toaster gap={14} position={position} {...props} />;
}

export {
  PrintToastCard,
  PrintToaster,
  printToast,
  type PrintToastCardProps,
  type PrintToastOptions,
};
