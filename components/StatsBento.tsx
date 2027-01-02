"use client";

import { useInView } from "framer-motion";
import { Trophy } from "lucide-react";
import Image from "next/image";
import {
  type CSSProperties,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import "./glance-scatter.css";
import { useGlanceSides } from "@/components/glance-sides";
import { DragItem } from "@/components/projects/drag-item";
import { SeasonalCardAccent } from "@/components/SeasonalCardAccent";
import type { SnowLook } from "@/components/SeasonalSnow";
import { SpringNumber } from "@/components/spring-number";
import {
  huddlesOf,
  type Spot,
  TILE_SIZE,
  type TileSize,
  waysIn,
} from "@/lib/glance-scatter";
import { SIDE_SIZE } from "@/lib/glance-sides";
import { isThirdParty } from "@/lib/links";
import { cn } from "@/lib/utils";

const WIDE = "(min-width: 80rem)";
// On a wide screen the pile the tiles fly out of lies this far below the
// top of the block, in the middle of its first row
const PILE_DOWN = 190;
// How long the way in takes, the last tile's flight included
const WAY_IN_MS = 2400;

interface StatDef {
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
  /** Its size loose on a wide screen; a small tile unless it names one */
  size?: TileSize;
  /** The lead tile, in the year's flat lime */
  tone?: "year";
  /** Its winter look, picked so no two neighbours match on the wide grid */
  snow: SnowLook;
}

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
// Row 2: [ventures 2×2] [10+ years]
// Row 3: [#1 Google wide] [5 hackathons tall]
// Row 4: [2 wins][460k   ] [5 hackathons tall]
// Row 5: [100k YT][870sub] [60k LinkedIn     ]
// Row 6: [185sub][1.4m Threads 2×2]
// Row 7: [837k Threads][1.4m Threads 2×2]
// Row 8: [15k Instagram]
//
// From xl there is no grid: the tiles lie loose in small huddles, each
// at its `size` (lib/glance-scatter.ts names them by their place here)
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
    size: "lead",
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
    suffix: "+",
    label: "years shipping software",
    sublabel: "since titan.tf at 15",
    icon: TitanIcon,
    href: "https://titan.tf",
    snow: "drift",
  },
  // ── Recognition ──────────────────────────────────────────
  // The best result of the hackathons below, in place of any job count
  {
    prefix: "#",
    target: 1,
    label: "in Singapore, top 10 in APAC",
    sublabel: "Google Solution Challenge 2025",
    icon: GoogleIcon,
    wide: true,
    href: "https://vision.hack2skill.com/event/apacsolutionchallenge",
    size: "wide",
    snow: "flurry",
  },
  // ── Hackathons ───────────────────────────────────────────
  {
    target: 5,
    label: "hackathons joined",
    sublabel: "Google, Dell, GovTech",
    icon: GoogleIcon,
    tall: true,
    size: "tall",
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
    size: "wide",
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
    target: 1.4,
    suffix: "m",
    decimals: 1,
    label: "Threads lifetime views",
    sublabel: "and growing",
    icon: ThreadsIcon,
    wide: true,
    tall: true,
    href: "https://www.threads.net/@jiaweihq",
    size: "big",
    snow: "flurry",
  },
  {
    target: 837,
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

/** Where a tile lies, handed to glance-scatter.css as custom properties */
const spotStyle = (spot: Spot, size: TileSize) =>
  ({
    "--n": spot.tile,
    "--x": spot.x,
    "--y": spot.y,
    "--w": TILE_SIZE[size].w,
    "--h": TILE_SIZE[size].h,
    // Its size beside the lists on a very wide screen (glance-sides.css)
    "--sw": SIDE_SIZE[size].w,
    "--sh": SIDE_SIZE[size].h,
    "--r": `${spot.lean}deg`,
    "--z": spot.layer,
  }) as CSSProperties;

/** The number's type size: the lead tile biggest, then wide tiles */
function numberSize(stat: StatDef) {
  if (stat.wide && stat.tall) {
    return "text-6xl md:text-7xl";
  }
  return stat.wide ? "text-5xl md:text-6xl" : "text-3xl md:text-4xl";
}

/** Bigger tiles count up more slowly */
function countStiffness(stat: StatDef) {
  if (stat.wide && stat.tall) {
    return 12;
  }
  return stat.wide || stat.tall ? 15 : 20;
}

/** The tile itself: a link when it has one, else a plain box */
function TileFace({
  stat,
  className,
  children,
}: {
  stat: StatDef;
  className: string;
  children: React.ReactNode;
}) {
  if (!stat.href) {
    return (
      <div className={className} data-tone={stat.tone}>
        {children}
      </div>
    );
  }
  const isExternal = isThirdParty(stat.href);
  return (
    <a
      className={className}
      data-tone={stat.tone}
      draggable={false}
      href={stat.href}
      rel={isExternal ? "noopener noreferrer" : undefined}
      target={isExternal ? "_blank" : undefined}
    >
      {children}
    </a>
  );
}

function StatCard({
  stat,
  seen,
  spot,
}: {
  stat: StatDef;
  /** It has come in, so its number counts up from nought */
  seen: boolean;
  spot: Spot;
}) {
  const { wide, tall } = stat;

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
            numberSize(stat)
          )}
        >
          {stat.prefix && <span>{stat.prefix}</span>}
          <SpringNumber
            decimals={stat.decimals}
            stiffness={countStiffness(stat)}
            value={seen ? stat.target : 0}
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
    "glance-tile group relative flex h-full flex-col justify-between gap-4 overflow-hidden rounded-2xl p-5",
    stat.href && "cursor-pointer"
  );

  // A tile can be picked up and carried anywhere on the page. Letting go
  // after a drag does not follow its link; a plain click or tap still does.
  return (
    <div
      className={cn("gs-item", wide && "col-span-2", tall && "row-span-2")}
      data-seen={seen ? "" : undefined}
      data-tile={spot.tile}
      style={spotStyle(spot, stat.size ?? "small")}
    >
      <DragItem touchScrolls>
        <TileFace className={className} stat={stat}>
          {inner}
        </TileFace>
      </DragItem>
    </div>
  );
}

/** On a wide screen, hands every tile its way in from the pile */
function pileUp(box: HTMLElement) {
  if (!window.matchMedia(WIDE).matches) {
    return;
  }
  const items = [...box.querySelectorAll<HTMLElement>(".gs-item")];
  const at = box.getBoundingClientRect();
  const ways = waysIn(
    items.map((item) => {
      const { left, top, width, height } = item.getBoundingClientRect();
      return { x: left, y: top, w: width, h: height };
    }),
    {
      x: at.left + at.width / 2,
      y: at.top + Math.min(at.height / 2, PILE_DOWN),
    }
  );
  for (const [index, item] of items.entries()) {
    const way = ways[index];
    item.style.setProperty("--px", `${Math.round(way.dx)}px`);
    item.style.setProperty("--py", `${Math.round(way.dy)}px`);
    item.style.setProperty("--pr", `${way.lean.toFixed(1)}deg`);
    item.style.setProperty("--d", String(way.turn));
  }
}

export function StatsBento({ ventures }: { ventures: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-20% 0px" });
  const stats = useMemo(() => statsFor(ventures), [ventures]);
  const sizes = useMemo(
    () => stats.map((stat): TileSize => stat.size ?? "small"),
    [stats]
  );
  const huddles = useMemo(() => huddlesOf(sizes), [sizes]);
  // "in" while the tiles come in, "done" once they lie still
  const [shown, setShown] = useState<"in" | "done">();
  // On a very wide screen the tiles lie beside the lists and come in one
  // by one; everywhere else they come in together, as a block
  const seenBeside = useGlanceSides(ref, sizes);

  useEffect(() => {
    if (!isInView) {
      return;
    }
    if (ref.current) {
      pileUp(ref.current);
    }
    setShown("in");
    const timer = window.setTimeout(() => setShown("done"), WAY_IN_MS);
    return () => window.clearTimeout(timer);
  }, [isInView]);

  return (
    <div
      className="gs grid auto-rows-[160px] grid-cols-2 gap-3 [grid-auto-flow:dense] sm:grid-cols-3"
      data-shown={shown}
      ref={ref}
    >
      {huddles.map((huddle) => (
        <div
          className="gs-unit"
          key={huddle.spots[0].tile}
          style={
            {
              "--uw": huddle.w,
              "--uh": huddle.h,
              "--ud": huddle.drop,
            } as CSSProperties
          }
        >
          {huddle.spots.map((spot) => (
            <StatCard
              key={spot.tile}
              seen={shown !== undefined || seenBeside[spot.tile]}
              spot={spot}
              stat={stats[spot.tile]}
            />
          ))}
        </div>
      ))}
    </div>
  );
}
