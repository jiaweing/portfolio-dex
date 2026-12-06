"use client";

import { useInView } from "framer-motion";
import Link from "next/link";
import {
  type CSSProperties,
  type ReactNode,
  Suspense,
  useEffect,
  useRef,
  useState,
} from "react";
import profileData from "@/data/profile.json";
import { useSeasonalEffect } from "@/hooks/use-seasonal-effect";
import { SEASONAL_EMOJI } from "@/lib/seasonal-assets";
import { AnimatedEmoji } from "./animated-emoji";
import { Quotes } from "./core/quotes";
import { HoldEgg, TapEgg } from "./easter-eggs/EggTriggers";
import { TextShimmer } from "./motion-primitives/text-shimmer";
import { getAge } from "./profile-bio/age";
import { StackedFavicons } from "./profile-bio/stacked-favicons";
import { SantaAvatar } from "./SantaAvatar";
import { SpringNumber } from "./spring-number";
import { YouTubeLiveBanner } from "./YouTubeLiveBanner";
import "./profile-bio/bio-rise.css";

/* Each line of the bio fades up in turn. A CSS animation, not a scripted
   one, so the words show from the first paint instead of waiting for the
   page's JavaScript to load and start them. */
const rise = (index: number) =>
  ({ "--bio-rise-index": index }) as CSSProperties;

// An external link in the bio, underlined with a dashed line
function BioLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link
      className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
      href={href}
      rel="noopener noreferrer"
      target="_blank"
    >
      {children}
    </Link>
  );
}

// What the bio's numbers count up to; each keeps its final width from the start
const AGE = getAge("2000-08-11");
const PLAYERS = 470;
const MAU = 10;

export function ProfileBio() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10% 0px" });

  // The numbers count up once the bio scrolls into view
  const age = isInView ? AGE : 0;
  const players = isInView ? PLAYERS : 0;
  const mau = isInView ? MAU : 0;
  // Follows the active seasonal effect, so switching it from the footer updates this too
  const effect = useSeasonalEffect();
  const [isSunny, setIsSunny] = useState(true);
  const [pick, setPick] = useState(0);
  // Randomise after mount so server and client render the same first frame
  useEffect(() => {
    setIsSunny(Math.random() > 0.5);
    setPick(Math.random());
  }, []);
  const seasonal = effect ? SEASONAL_EMOJI[effect] : null;
  const singaporeIcon =
    seasonal?.icon ??
    (isSunny
      ? "/images/icons/Sun Behind Small Cloud.webp"
      : "/images/icons/Umbrella with Rain Drops.webp");
  const weatherAdjective = seasonal
    ? seasonal.adjectives[Math.floor(pick * seasonal.adjectives.length)]
    : isSunny
      ? "sunny"
      : "rainy";

  return (
    <div
      className="mx-auto max-w-2xl space-y-8 pt-4 text-muted-foreground text-xl leading-relaxed md:text-2xl lg:pt-16"
      ref={ref}
    >
      <p className="bio-rise" style={rise(0)}>
        <span className="font-normal text-muted-foreground">Hi, I&apos;m </span>
        <TapEgg className="mr-1 align-middle" id="poke">
          <SantaAvatar
            className="inline-block size-5 align-middle md:size-6.5"
            hatClassName="-top-3 -left-1 size-7"
          />
        </TapEgg>
        <HoldEgg
          className="text-black text-foreground dark:text-white"
          id="hold"
        >
          <TextShimmer
            className="inline-block"
            duration={1.2}
            hoverDuration={0.5}
          >
            Jia Wei Ng
          </TextShimmer>
        </HoldEgg>{" "}
        <span className="whitespace-nowrap text-lg text-muted-foreground">
          (Jay, <SpringNumber reserve={AGE} stiffness={20} value={age} />, from{" "}
          {weatherAdjective}
          <AnimatedEmoji
            alt="Singapore Weather Icon"
            className="corner-squircle mx-1 inline-block align-text-bottom transition-transform duration-300 hover:scale-110"
            src={singaporeIcon}
          />
          Singapore)
        </span>
        , a founder, designer & engineer
        <TapEgg className="mx-1 align-text-bottom" effect="flare" id="fire">
          <AnimatedEmoji
            alt="Fire"
            className="corner-squircle inline-block align-text-bottom transition-transform duration-300 hover:scale-110"
            src="/images/icons/Fire.webp"
          />
        </TapEgg>
      </p>

      <p className="bio-rise" style={rise(1)}>
        I&apos;m currently the CEO at{" "}
        <BioLink href="https://amajor.ai">A Major</BioLink>{" "}
        <StackedFavicons
          isProject
          items={[
            {
              url: "https://amajor.ai",
              src: "/logos/amajor.svg",
              name: "amajor.ai",
              invertDark: true,
            },
          ]}
        />
        , building and scaling{" "}
        <BioLink href="https://updatenight.com">Update Night</BioLink> and{" "}
        <BioLink href="https://ryuhq.com">Ryu</BioLink>{" "}
        <StackedFavicons
          isProject
          items={[
            {
              url: "https://updatenight.com",
              src: "/logos/updatenight.png",
              name: "Update Night",
            },
            {
              url: "https://ryuhq.com",
              src: "/logos/ryu-ghost.png",
              name: "Ryu",
            },
          ]}
        />
      </p>

      <p className="bio-rise" style={rise(2)}>
        I also wear <BioLink href="https://supply.tf">supply.tf</BioLink>{" "}
        <StackedFavicons
          isProject
          items={[
            {
              url: "https://supply.tf",
              src: "/logos/supply.png",
              name: "supply.tf",
            },
          ]}
        />
        , a clothing brand for those who dare to stand out, chase their dreams,
        and refuse to blend in.
      </p>

      <p className="bio-rise" style={rise(3)}>
        Previously, I scaled <BioLink href="https://titan.tf">titan.tf</BioLink>{" "}
        <StackedFavicons
          isProject
          items={[
            {
              url: "https://titan.tf",
              src: "/logos/titan.png",
              name: "titan.tf",
              invertLight: true,
            },
          ]}
        />
        to{" "}
        <SpringNumber
          className="text-black text-foreground dark:text-white"
          reserve={PLAYERS}
          stiffness={15}
          value={players}
        />
        <span className="text-black text-foreground dark:text-white">k</span>{" "}
        unique players and{" "}
        <SpringNumber
          className="text-black text-foreground dark:text-white"
          reserve={MAU}
          stiffness={20}
          value={mau}
        />
        <span className="text-black text-foreground dark:text-white">k</span>{" "}
        monthly active users.
      </p>

      {/* <motion.p variants={itemVariants}>
        I love{" "}
        <Link
          className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
          href="https://en.wikipedia.org/wiki/Psychology"
          rel="noopener noreferrer"
          target="_blank"
        >
          psychology
        </Link>
        ,{" "}
        <Link
          className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
          href="https://en.wikipedia.org/wiki/Outer_space"
          rel="noopener noreferrer"
          target="_blank"
        >
          space
        </Link>
        ,{" "}
        <Link
          className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
          href="https://en.wikipedia.org/wiki/Quantum_mechanics"
          rel="noopener noreferrer"
          target="_blank"
        >
          quantum mechanics
        </Link>
        , strange anomalies and mysteries of the universe
        <AnimatedEmoji
          alt="Milky Way"
          className="corner-squircle mx-1 inline-block align-text-bottom transition-transform duration-300 hover:scale-110"
          src="/images/icons/Milky Way.webp"
        />
      </motion.p> */}

      <div className="bio-rise" style={rise(4)}>
        {/* Temporarily hidden
        <p>
          I livestream{" "}
          <Link
            className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
            href="https://amajor.link/live"
            rel="noopener noreferrer"
            target="_blank"
          >
            every Tuesday and Thursday 2–5PM Singapore time
          </Link>
          <StackedFavicons
            items={[
              {
                url: "https://www.twitch.tv/jiaweihq",
                src: "/logos/twitch.svg",
                name: "Twitch",
              },
              {
                url: "https://amajor.link/jy",
                src: "/logos/youtube.svg",
                name: "YouTube (Tech)",
              },
            ]}
          />
        </p>
        */}
        <Suspense>
          <YouTubeLiveBanner />
        </Suspense>
      </div>

      <div className="bio-rise space-y-1.5" style={rise(5)}>
        <p>
          <span className="chroma-text chroma-text-animate">
            I document my life &amp; build in public at
          </span>
        </p>
        <StackedFavicons
          items={profileData.social
            .filter((s) => s.name !== "LinkedIn" && s.name !== "GitHub")
            .map((s) => ({
              url: s.url,
              src: s.icon,
              name: s.name,
            }))}
        />
      </div>

      <div className="bio-rise" style={rise(6)}>
        <Quotes />
      </div>
    </div>
  );
}
