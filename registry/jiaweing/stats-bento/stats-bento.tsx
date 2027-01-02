"use client";

import {
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useEffect,
  useRef,
  useState,
} from "react";

import { cn } from "@/lib/utils";

interface StatsBentoItem {
  /** The number the tile springs up to */
  value: number;
  label: string;
  /** Small line next to the icon at the top */
  sublabel?: string;
  icon?: ReactNode;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  /** Makes the whole tile a link. External links open in a new tab. */
  href?: string;
  /** wide spans two columns, tall two rows, hero both */
  size?: "default" | "wide" | "tall" | "hero";
}

type StatsBentoProps = Omit<ComponentProps<"div">, "children"> & {
  items: StatsBentoItem[];
  /** Row height in pixels */
  rowHeight?: number;
};

const container = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.04, delayChildren: 0.05 },
  },
};

const tile = {
  hidden: { opacity: 0, y: 10 },
  show: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: [0.21, 0.47, 0.32, 0.98] as [number, number, number, number],
    },
  },
};

const numberSize = {
  default: "text-3xl md:text-4xl",
  tall: "text-3xl md:text-4xl",
  wide: "text-5xl md:text-6xl",
  hero: "text-6xl md:text-7xl",
};

function SpringNumber({
  value,
  decimals = 0,
  stiffness,
}: {
  value: number;
  decimals?: number;
  stiffness: number;
}) {
  const motionValue = useMotionValue(0);
  const spring = useSpring(motionValue, { stiffness, damping: 10, mass: 1.5 });
  const [display, setDisplay] = useState(0);
  const factor = 10 ** decimals;

  useEffect(() => {
    motionValue.set(value);
  }, [value, motionValue]);

  useEffect(
    () =>
      spring.on("change", (latest) => {
        setDisplay(Math.round(latest * factor) / factor);
      }),
    [spring, factor]
  );

  return <>{display.toFixed(decimals)}</>;
}

const springStiffness = { default: 20, tall: 15, wide: 15, hero: 12 };

function TileValue({
  item,
  active,
  reduced,
}: {
  item: StatsBentoItem;
  active: boolean;
  reduced: boolean;
}) {
  const size = item.size ?? "default";
  const decimals = item.decimals ?? 0;
  const final = item.value.toFixed(decimals);
  return (
    <p
      className={cn(
        "font-semibold text-foreground tabular-nums leading-none",
        numberSize[size]
      )}
    >
      <span className="sr-only">
        {item.prefix}
        {final}
        {item.suffix}
      </span>
      <span aria-hidden="true">
        {item.prefix}
        {reduced ? (
          final
        ) : (
          <SpringNumber
            decimals={decimals}
            stiffness={springStiffness[size]}
            value={active ? item.value : 0}
          />
        )}
        {item.suffix ? (
          <span className="ml-0.5 text-[0.6em]">{item.suffix}</span>
        ) : null}
      </span>
    </p>
  );
}

function StatTile({
  item,
  active,
  reduced,
}: {
  item: StatsBentoItem;
  active: boolean;
  reduced: boolean;
}) {
  const size = item.size ?? "default";
  const wide = size === "wide" || size === "hero";
  const tall = size === "tall" || size === "hero";
  const external = item.href?.startsWith("http");

  const inner = (
    <>
      <span className="flex items-center gap-1.5 text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0">
        {item.icon}
        {item.sublabel ? (
          <span className="text-xs">{item.sublabel}</span>
        ) : null}
      </span>
      <div>
        <TileValue active={active} item={item} reduced={reduced} />
        <p className="mt-2 text-muted-foreground text-sm">{item.label}</p>
      </div>
    </>
  );

  const tileClass =
    "relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-muted/40 p-5 transition-colors hover:bg-muted/70";

  return (
    <motion.div
      className={cn("h-full", wide && "col-span-2", tall && "row-span-2")}
      data-slot="stats-bento-item"
      variants={tile}
    >
      {item.href ? (
        <a
          className={cn(
            tileClass,
            "outline-none focus-visible:ring-2 focus-visible:ring-ring"
          )}
          href={item.href}
          rel={external ? "noopener noreferrer" : undefined}
          target={external ? "_blank" : undefined}
        >
          {inner}
        </a>
      ) : (
        <div className={tileClass}>{inner}</div>
      )}
    </motion.div>
  );
}

/**
 * A bento grid of numbers that spring up from zero when it scrolls into
 * view. Tiles can span two columns, two rows or both.
 */
function StatsBento({
  items,
  rowHeight = 160,
  className,
  style,
  ...props
}: StatsBentoProps) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, margin: "-10% 0px" });
  const reduced = useReducedMotion() ?? false;

  return (
    <div
      data-slot="stats-bento"
      ref={ref}
      style={{ "--stat-row": `${rowHeight}px`, ...style } as CSSProperties}
      {...props}
    >
      <motion.div
        animate={inView || reduced ? "show" : "hidden"}
        className={cn(
          "grid auto-rows-(--stat-row) grid-cols-2 gap-3 [grid-auto-flow:dense] sm:grid-cols-3",
          className
        )}
        initial={reduced ? "show" : "hidden"}
        variants={container}
      >
        {items.map((item, index) => (
          <StatTile
            active={inView}
            item={item}
            key={`${item.label}-${index}`}
            reduced={reduced}
          />
        ))}
      </motion.div>
    </div>
  );
}

export { StatsBento, type StatsBentoItem, type StatsBentoProps };
