"use client";

import { ArrowUp } from "lucide-react";
import {
  type ComponentProps,
  type MouseEvent,
  type RefObject,
  useEffect,
  useState,
} from "react";

import { cn } from "@/lib/utils";

type BackToTopProps = Omit<ComponentProps<"button">, "type"> & {
  /** The scroll box to watch and return to the top. Leave out for the page. */
  container?: RefObject<HTMLElement | null>;
  /** Pixels scrolled before the button shows */
  threshold?: number;
  /** Name of the button for screen readers */
  label?: string;
};

/**
 * A round button that appears once the page, or a scroll box, has been
 * scrolled and returns it to the top. It is fixed to the bottom right of
 * the screen by default: pass `absolute` classes to keep it inside a box.
 */
function BackToTop({
  container,
  threshold = 400,
  label = "Back to top",
  className,
  children,
  onClick,
  ...props
}: BackToTopProps) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const box = container?.current ?? null;
    const check = () => {
      setVisible((box ? box.scrollTop : window.scrollY) > threshold);
    };
    const target = box ?? window;
    target.addEventListener("scroll", check, { passive: true });
    // The page can already be scrolled when this mounts, after a reload
    check();
    return () => target.removeEventListener("scroll", check);
  }, [container, threshold]);

  const toTop = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) {
      return;
    }
    const reduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const options: ScrollToOptions = {
      top: 0,
      behavior: reduced ? "auto" : "smooth",
    };
    const box = container?.current ?? null;
    if (box) {
      box.scrollTo(options);
    } else {
      window.scrollTo(options);
    }
  };

  return (
    <button
      aria-label={label}
      className={cn(
        "fixed right-4 bottom-6 z-50 flex size-10 items-center justify-center rounded-full border bg-background text-muted-foreground shadow-sm",
        "transition-all duration-300 hover:text-foreground focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2 active:scale-95 motion-reduce:transition-none",
        // Hidden also takes it out of the tab order and away from screen
        // readers, and the transition keeps it drawn until the fade ends
        visible
          ? "visible translate-y-0 opacity-100"
          : "pointer-events-none invisible translate-y-2 opacity-0",
        className
      )}
      data-slot="back-to-top"
      onClick={toTop}
      type="button"
      {...props}
    >
      {children ?? <ArrowUp aria-hidden="true" className="size-3.5" />}
    </button>
  );
}

export { BackToTop, type BackToTopProps };
