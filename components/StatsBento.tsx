"use client";

import { motion, useInView } from "framer-motion";
import { Briefcase, Trophy } from "lucide-react";
import Image from "next/image";
import { useEffect, useMemo, useRef, useState } from "react";
import { SeasonalCardAccent } from "@/components/SeasonalCardAccent";
import type { SnowLook } from "@/components/SeasonalSnow";
import { SpringNumber } from "@/components/spring-number";
import { fadeUpVariants, staggerVariants } from "@/lib/reveal-variants";
import { cn } from "@/lib/utils";
import { HOOK } from "@/lib/wrapped-2026-data";

const containerVariants = staggerVariants(0.04, 0.05);
const itemVariants = fadeUpVariants(10, 0.5);

type StatDef = {
  target: number;
  suffix?: string;
  prefix?: string;
  label: string;
  sublabel: string;
  icon: React.ReactNode;
  wide?: boolean;
  tall?: boolean;
  decimals?: number;
  href?: string;
  /** Its size in the six-column grid from xl, columns by rows */
  xl?: keyof typeof XL_SPAN;
  /** The lead tile, in the year's flat lime */
  tone?: "year";
  /** Its winter look, picked so no two neighbours match on the wide grid */
  snow: SnowLook;
};

// From xl the grid has six columns and every tile names its own size,
// so the rows close up in a set rhythm (spelled out for Tailwind)
const XL_SPAN = {
  "1x1": "xl:col-span-1 xl:row-span-1",
  "1x2": "xl:col-span-1 xl:row-span-2",
  "2x1": "xl:col-span-2 xl:row-span-1",
  "3x1": "xl:col-span-3 xl:row-span-1",
  "3x2": "xl:col-span-3 xl:row-span-2",
} as const;

/** A 16px brand logo; `invert` flips dark marks for the dark theme */
function logo(src: string, alt: string, invert = false) {
  return (
    <Image
      alt={alt}
      className={invert ? "h-4 w-4 dark:invert" : "h-4 w-4"}
      height={16}
      src={src}
      width={16}
    />
  );
}

const YTIcon = logo("/logos/youtube.svg", "YouTube");
const LinkedInIcon = logo("/logos/linkedin.svg", "LinkedIn");
const ThreadsIcon = logo("/logos/threads.svg", "Threads", true);
const TitanIcon = logo("/logos/titan.png", "titan.tf");
const GoogleIcon = logo("/logos/google.svg", "Google");
const InstagramIcon = logo("/logos/instagram.svg", "Instagram", true);
const UnsplashIcon = logo("/logos/unsplash.svg", "Unsplash", true);

// Layout (3-col, grid-flow-dense):
// Row 1: [ventures 2×2] [2 companies]
// Row 2: [ventures 2×2] [10 years]
// Row 3: [0 interviews wide] [5 hackathons tall]
// Row 4: [2 wins][460k   ] [5 hackathons tall]
// Row 5: [100k YT][870sub] [60k LinkedIn     ]
// Row 6: [150sub][600k Threads 2×2]
// Row 7: [320k Threads][600k Threads 2×2]
// Row 8: [15k Instagram]
//
// From xl (6-col, 176px rows, the `xl` sizes):
// Rows 1-2: [ventures 3×2] [2 companies][10 years][5 hackathons 1×2]
//                              [0 interviews 2×1   ]
// Row 3:    [2 wins][460k][100k][870][60k LinkedIn 2×1]
// Row 4:    [185][1.3m Threads 3×1][737k][15k]
//
// `ventures` is the number of ventures on the site, counted from the
// projects themselves, so the tile never falls behind the list it links to
const statsFor = (ventures: number): StatDef[] => [
  // ── Building ─────────────────────────────────────────────
  {
    target: ventures,
    label: "ventures built",
    sublabel: "serial entrepreneur",
    icon: (
      <Image
        alt="Jia Wei"
        className="h-4 w-4 rounded-full object-cover"
        height={16}
        src="/images/avatars/jiawei2.png"
        width={16}
      />
    ),
    wide: true,
    tall: true,
    href: "/projects",
    xl: "3x2",
    tone: "year",
    snow: "cap",
  },
  {
    target: 2,
    label: "companies incorporated",
    sublabel: "in Singapore",
    icon: (
      <span className="flex items-center gap-1">
        {logo("/logos/base7-submark.svg", "Base7", true)}
        {logo("/logos/amajor.svg", "Amajor", true)}
      </span>
    ),
    href: "https://amajor.ai",
    snow: "icicles",
  },
  {
    target: 10,
    label: "years shipping software",
    sublabel: "since titan.tf at 15",
    icon: TitanIcon,
    href: "https://titan.tf",
    snow: "drift",
  },
  // ── Career ───────────────────────────────────────────────
  // How many jobs were applied to is never printed (as on Wrapped): the
  // tile leads with the interviews, from the same data Wrapped reads
  {
    target: HOOK.interviews,
    label: "job interviews",
    sublabel: "lots of applications",
    icon: <Briefcase className="h-4 w-4" />,
    wide: true,
    href: "https://www.linkedin.com/in/jiaweing",
    xl: "2x1",
    snow: "flurry",
  },
  // ── Hackathons ───────────────────────────────────────────
  {
    target: 5,
    label: "hackathons joined",
    sublabel: "Google, Dell, GovTech",
    icon: GoogleIcon,
    tall: true,
    xl: "1x2",
    snow: "frost",
  },
  {
    target: 2,
    label: "first place wins",
    sublabel: "hackathon wins",
    icon: <Trophy className="h-4 w-4" />,
    snow: "drift",
  },
  // ── Photography ──────────────────────────────────────────
  {
    target: 460,
    suffix: "k",
    label: "photo views",
    sublabel: "Unsplash, top 25%",
    icon: UnsplashIcon,
    href: "https://unsplash.com/@jiaweing",
    snow: "cap",
  },
  // ── YouTube ──────────────────────────────────────────────
  {
    target: 100,
    suffix: "k",
    label: "YouTube views",
    sublabel: "across channels",
    icon: YTIcon,
    href: "https://www.youtube.com/@jiaweihq",
    snow: "icicles",
  },
  {
    target: 870,
    suffix: "+",
    label: "YouTube subscribers",
    sublabel: "lifestyle channel",
    icon: YTIcon,
    href: "https://www.youtube.com/@iam_jiawei",
    snow: "cap",
  },
  {
    target: 60,
    suffix: "k",
    label: "LinkedIn impressions",
    sublabel: "past year",
    icon: LinkedInIcon,
    href: "https://www.linkedin.com/in/jiaweing",
    xl: "2x1",
    snow: "frost",
  },
  {
    target: 185,
    suffix: "+",
    label: "YouTube subscribers",
    sublabel: "tech channel",
    icon: YTIcon,
    href: "https://www.youtube.com/@jiaweihq",
    snow: "icicles",
  },
  // ── Social reach ─────────────────────────────────────────
  {
    target: 1.3,
    suffix: "m",
    decimals: 1,
    label: "Threads lifetime views",
    sublabel: "and growing",
    icon: ThreadsIcon,
    wide: true,
    tall: true,
    href: "https://www.threads.net/@jiaweihq",
    xl: "3x1",
    snow: "flurry",
  },
  {
    target: 737,
    suffix: "k",
    label: "Threads views",
    sublabel: "past 90 days",
    icon: ThreadsIcon,
    href: "https://www.threads.net/@jiaweihq",
    snow: "cap",
  },
  {
    target: 15,
    suffix: "k",
    label: "Instagram views",
    sublabel: "past 90 days",
    icon: InstagramIcon,
    href: "https://www.instagram.com/jiaweihq",
    snow: "drift",
  },
];

/** A tile's size from xl; one cell unless it names another */
const xlSpan = (stat: StatDef) => XL_SPAN[stat.xl ?? "1x1"];

function StatCard({ stat, value }: { stat: StatDef; value: number }) {
  const { wide, tall } = stat;
  const hero = wide && tall;

  const isExternal = stat.href?.startsWith("http");

  const inner = (
    <>
      <SeasonalCardAccent className="z-0" snow={stat.snow} />
      <span className="glance-quiet relative z-[1] flex items-center gap-1.5 text-muted-foreground">
        <span className="glance-icon flex">{stat.icon}</span>
        <span className="text-xs">{stat.sublabel}</span>
      </span>
      <div className="relative z-[1]">
        <p
          className={cn(
            "glance-loud font-semibold text-foreground leading-none",
            hero
              ? "text-6xl md:text-7xl"
              : wide
                ? "text-5xl md:text-6xl"
                : "text-3xl md:text-4xl"
          )}
        >
          {stat.prefix && <span>{stat.prefix}</span>}
          <SpringNumber
            decimals={stat.decimals}
            stiffness={hero ? 12 : wide || tall ? 15 : 20}
            value={value}
          />
          {stat.suffix && (
            <span className="ml-0.5 text-[0.6em]">{stat.suffix}</span>
          )}
        </p>
        <p className="glance-quiet mt-2 text-muted-foreground text-sm">
          {stat.label}
        </p>
      </div>
    </>
  );

  const className = cn(
    "glance-tile group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl bg-muted/30 p-5 transition-colors hover:bg-muted/50",
    stat.href && "cursor-pointer"
  );

  return (
    <motion.div
      className={cn(
        "h-full",
        wide && "col-span-2",
        tall && "row-span-2",
        xlSpan(stat)
      )}
      variants={itemVariants}
    >
      {stat.href ? (
        <a
          className={className}
          data-tone={stat.tone}
          href={stat.href}
          rel={isExternal ? "noopener noreferrer" : undefined}
          target={isExternal ? "_blank" : undefined}
        >
          {inner}
        </a>
      ) : (
        <div className={className} data-tone={stat.tone}>
          {inner}
        </div>
      )}
    </motion.div>
  );
}

export function StatsBento({ ventures }: { ventures: number }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10% 0px" });
  const stats = useMemo(() => statsFor(ventures), [ventures]);
  const [values, setValues] = useState<number[]>(stats.map(() => 0));

  useEffect(() => {
    if (isInView) {
      setValues(stats.map((s) => s.target));
    }
  }, [isInView, stats]);

  return (
    <div ref={ref}>
      <motion.div
        animate={isInView ? "show" : "hidden"}
        className="grid auto-rows-[160px] grid-cols-2 gap-3 [grid-auto-flow:dense] sm:grid-cols-3 xl:auto-rows-[176px] xl:grid-cols-6"
        initial="hidden"
        variants={containerVariants}
      >
        {stats.map((stat, i) => (
          <StatCard key={stat.label + i} stat={stat} value={values[i]} />
        ))}
      </motion.div>
    </div>
  );
}
