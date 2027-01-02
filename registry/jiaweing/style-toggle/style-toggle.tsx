"use client";

import {
  type ComponentProps,
  type CSSProperties,
  useCallback,
  useSyncExternalStore,
} from "react";

import { cn } from "@/lib/utils";

/**
 * A site style, separate from light and dark: a `data-style` attribute on
 * <html>, remembered in localStorage. Your CSS scopes tokens to it, as the
 * wrapped-theme item does with `[data-style="wrapped"]`, and components add their
 * own touches with Tailwind's `in-data-[style=wrapped]:` variant.
 */

const KEY = "site-style";
const EVENT = "site-style-change";

type StyleOption = {
  /** The data-style value */
  value: string;
  /** What a visitor reads in the button's label */
  label: string;
  /** The swatch, any CSS background */
  swatch: string;
};

const DEFAULT_STYLES: StyleOption[] = [
  {
    value: "wrapped",
    label: "Y2K",
    // The year's inks on a strip four times the dot's width, so only a
    // couple of them show at once
    swatch:
      "linear-gradient(90deg in oklch, oklch(0.831 0.139 72) 0%, oklch(0.699 0.226 351.9) 14%, oklch(0.674 0.289 320.6) 29%, oklch(0.649 0.189 276) 43%, oklch(0.878 0.138 202.9) 57%, oklch(0.896 0.184 152.9) 71%, oklch(0.938 0.2 122.8) 86%, oklch(0.831 0.139 72) 100%) 12% 0 / 400% 100%",
  },
  {
    value: "classic",
    label: "Classic",
    swatch:
      "conic-gradient(from 200deg, oklch(0.92 0.004 286) 0 50%, oklch(0.45 0.016 286) 0 100%)",
  },
];

const subscribe = (onChange: () => void) => {
  window.addEventListener(EVENT, onChange);
  return () => window.removeEventListener(EVENT, onChange);
};

const read = () => document.documentElement.dataset.style ?? "";

function apply(value: string) {
  document.documentElement.dataset.style = value;
  try {
    localStorage.setItem(KEY, value);
  } catch {
    // Storage refused: the choice lasts for this page only
  }
  window.dispatchEvent(new CustomEvent(EVENT, { detail: value }));
}

/** The current style and a setter that fades the page across where the
    browser has the View Transitions API */
function useSiteStyle(fallback = DEFAULT_STYLES[0].value) {
  const style = useSyncExternalStore(subscribe, read, () => fallback);
  const setStyle = useCallback((value: string, fade = true) => {
    if (fade && document.startViewTransition) {
      document.startViewTransition(() => apply(value));
    } else {
      apply(value);
    }
  }, []);
  return [style || fallback, setStyle] as const;
}

/**
 * Put this in <head>. It sets the saved style before the first paint, so a
 * page never flashes the other style.
 */
function StyleScript({
  defaultStyle = DEFAULT_STYLES[0].value,
  styles = DEFAULT_STYLES.map((s) => s.value),
}: {
  defaultStyle?: string;
  styles?: string[];
}) {
  const script = `try{var s=localStorage.getItem(${JSON.stringify(KEY)});document.documentElement.dataset.style=${JSON.stringify(styles)}.indexOf(s)>-1?s:${JSON.stringify(defaultStyle)}}catch(e){document.documentElement.dataset.style=${JSON.stringify(defaultStyle)}}`;
  return (
    <script
      // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed string built from your own props
      dangerouslySetInnerHTML={{ __html: script }}
    />
  );
}

type StyleToggleProps = Omit<ComponentProps<"button">, "onClick"> & {
  /** The styles to cycle through, in order */
  styles?: StyleOption[];
  /** Fade the page between styles with the View Transitions API */
  viewTransition?: boolean;
  /** Called after the style changes */
  onStyleChange?: (style: string) => void;
};

/** One button that cycles the site's styles. Its swatch shows the one in use. */
function StyleToggle({
  className,
  styles = DEFAULT_STYLES,
  viewTransition = true,
  onStyleChange,
  ...props
}: StyleToggleProps) {
  const [style, setStyle] = useSiteStyle(styles[0]?.value);
  const index = Math.max(
    0,
    styles.findIndex((s) => s.value === style)
  );
  const current = styles[index];
  const next = styles[(index + 1) % styles.length];

  return (
    <button
      aria-label={`Style: ${current?.label}. Switch to ${next?.label}.`}
      className={cn(
        "inline-flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-md transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-ring focus-visible:outline-offset-2",
        className
      )}
      data-slot="style-toggle"
      onClick={() => {
        if (!next) return;
        setStyle(next.value, viewTransition);
        onStyleChange?.(next.value);
      }}
      title={`Style: ${current?.label}`}
      type="button"
      {...props}
    >
      <span
        aria-hidden="true"
        className="block size-4 rounded-full [background:var(--swatch)] [box-shadow:inset_0_0_0_1.5px_color-mix(in_oklch,currentColor_35%,transparent)]"
        style={{ "--swatch": current?.swatch } as CSSProperties}
      />
    </button>
  );
}

export { StyleScript, StyleToggle, useSiteStyle };
export type { StyleOption };
