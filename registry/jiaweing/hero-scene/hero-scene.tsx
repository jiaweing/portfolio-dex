import {
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
  useId,
} from "react";
import { cn } from "@/lib/utils";
import {
  Cloud,
  CloudSea,
} from "@/registry/jiaweing/hero-scene/hero-scene-clouds";
import { Mountain } from "@/registry/jiaweing/hero-scene/hero-scene-mountain";
import { HERO_SCENE_SKY_CSS } from "@/registry/jiaweing/hero-scene/hero-scene-styles";
import { HERO_SCENE_FRONT_CSS } from "@/registry/jiaweing/hero-scene/hero-scene-styles-front";

type HeroSceneProps = ComponentProps<"div"> & {
  /** A short note on a signpost at the foot of the mountain. A b tag inside it is set large on a line of its own. */
  sign?: ReactNode;
  /** Address of a small picture printed on the flag */
  flagImage?: string;
  /** How many paper planes glide across, from 0 to 3 */
  planes?: number;
  /** Where the summit sits across a wide scene, in percent from the left. A narrow scene always centres it. */
  mountainAt?: number;
};

const NOT_ID = /[^a-zA-Z0-9_-]/g;

// One sheet, sky first: the narrow rules in the front half rely on the order
const HERO_SCENE_CSS = `${HERO_SCENE_SKY_CSS}${HERO_SCENE_FRONT_CSS}`;

// Height in the sky, how far into its flight each plane starts, and how
// long one crossing takes. Different speeds keep them from flying in step.
const PLANES = [
  { top: "24%", delay: "-3s", fly: "31s" },
  { top: "38%", delay: "-17s", fly: "38s" },
  { top: "14%", delay: "-26s", fly: "27s" },
];

function Plane({
  top,
  delay,
  fly,
}: {
  top: string;
  delay: string;
  fly: string;
}) {
  const vars = {
    "--hs-top": top,
    "--hs-delay": delay,
    "--hs-fly": fly,
  } as CSSProperties;
  return (
    <svg
      aria-hidden="true"
      className="hs-plane"
      focusable="false"
      style={vars}
      viewBox="0 0 46 30"
    >
      <path d="M1 13 L45 1 L27 29 L21 18Z" fill="var(--hs-paper-3)" />
      <path d="M45 1 L21 18 L19 27 L27 29" fill="var(--hs-paper-2)" />
    </svg>
  );
}

/**
 * A drawn landscape for the top of a page, printed in four layers: a turning
 * sunburst and its sun, a sea of cloud with paper planes, a mountain of
 * envelopes with a desk built on the summit, and the ground. Whatever is put
 * inside sits in front of the picture. The picture itself is decoration and
 * is hidden from screen readers.
 *
 * Each layer moves by its own depth when a parent sets --px and --py from -1
 * to 1, which is what PointerParallax does. Without one it keeps still.
 */
function HeroScene({
  sign,
  flagImage,
  planes = 3,
  mountainAt = 72,
  className,
  style,
  children,
  ...props
}: HeroSceneProps) {
  // Two scenes on one page must not share the names of their SVG parts
  const id = `hs${useId().replace(NOT_ID, "")}`;
  const vars = { "--hs-at": `${mountainAt}%`, ...style } as CSSProperties;

  return (
    <div
      className={cn(
        "hs-scene relative isolate min-h-80 overflow-clip",
        className
      )}
      data-slot="hero-scene"
      style={vars}
      {...props}
    >
      {/* React 19 lifts this into the head and keeps one copy per page */}
      <style href="jiaweing-hero-scene" precedence="default">
        {HERO_SCENE_CSS}
      </style>

      <div aria-hidden="true" className="hs-art">
        <div className="hs-layer" style={{ "--hs-d": -5 } as CSSProperties}>
          <div className="hs-rays" />
          <div className="hs-sun" />
        </div>
        <div className="hs-layer" style={{ "--hs-d": -11 } as CSSProperties}>
          <CloudSea id={id} />
          <Cloud
            bumps={5}
            className="hs-cloud-a"
            h={74}
            id={id}
            seed={5}
            w={210}
          />
          <Cloud
            bumps={4}
            className="hs-cloud-b"
            h={60}
            id={id}
            seed={9}
            w={170}
          />
          {PLANES.slice(0, Math.max(0, planes)).map((plane) => (
            <Plane
              delay={plane.delay}
              fly={plane.fly}
              key={plane.top}
              top={plane.top}
            />
          ))}
        </div>
        <div className="hs-layer" style={{ "--hs-d": -19 } as CSSProperties}>
          <Mountain flagImage={flagImage} id={id} />
          <Cloud
            bumps={6}
            className="hs-cloud-front"
            h={96}
            id={id}
            seed={14}
            w={300}
          />
          {sign === undefined || sign === null ? null : (
            <div className="hs-sign">{sign}</div>
          )}
        </div>
        <div className="hs-layer" style={{ "--hs-d": -27 } as CSSProperties}>
          <svg
            aria-hidden="true"
            className="hs-ground"
            focusable="false"
            preserveAspectRatio="none"
            viewBox="0 0 1440 120"
          >
            <path d="M0 200 V58 C240 20 420 76 720 50 C1000 26 1220 70 1440 34 V200Z" />
          </svg>
        </div>
      </div>

      {children}
    </div>
  );
}

export { HeroScene, type HeroSceneProps };
