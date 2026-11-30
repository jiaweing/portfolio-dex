"use client";

import { motion, useInView, useMotionValue, useSpring } from "framer-motion";
import Image from "next/image";
import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import profileData from "@/data/profile.json";
import { useSeasonalEffect } from "@/hooks/use-seasonal-effect";
import { SEASONAL_EMOJI } from "@/lib/seasonal-assets";
import { Quotes } from "./core/quotes";
import { HoldEgg, TapEgg } from "./easter-eggs/EggTriggers";
import { SlidingNumber } from "./motion-primitives/sliding-number";
import { TextShimmer } from "./motion-primitives/text-shimmer";
import { containerVariants, getAge, itemVariants } from "./profile-bio/shared";
import { StackedFavicons } from "./profile-bio/stacked-favicons";
import { SantaAvatar } from "./SantaAvatar";
import { YouTubeLiveBanner } from "./YouTubeLiveBanner";

export function ProfileBio() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-10% 0px" });

  const [currentAge, setCurrentAge] = useState(0);
  const [players, setPlayers] = useState(0);
  const [mau, setMau] = useState(0);

  const ageMotion = useMotionValue(0);
  const ageSpring = useSpring(ageMotion, {
    stiffness: 20,
    damping: 10,
    mass: 1.5,
  });
  const [ageDisplay, setAgeDisplay] = useState(0);

  const playersMotion = useMotionValue(0);
  const playersSpring = useSpring(playersMotion, {
    stiffness: 15,
    damping: 10,
    mass: 1.5,
  });
  const [playersDisplay, setPlayersDisplay] = useState(0);

  const mauMotion = useMotionValue(0);
  const mauSpring = useSpring(mauMotion, {
    stiffness: 20,
    damping: 10,
    mass: 1.5,
  });
  const [mauDisplay, setMauDisplay] = useState(0);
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
      ? "/images/icons/Sun Behind Small Cloud.png"
      : "/images/icons/Umbrella with Rain Drops.png");
  const weatherAdjective = seasonal
    ? seasonal.adjectives[Math.floor(pick * seasonal.adjectives.length)]
    : isSunny
      ? "sunny"
      : "rainy";

  useEffect(() => {
    return ageSpring.on("change", (v) => setAgeDisplay(Math.round(v)));
  }, [ageSpring]);
  useEffect(() => {
    return playersSpring.on("change", (v) => setPlayersDisplay(Math.round(v)));
  }, [playersSpring]);
  useEffect(() => {
    return mauSpring.on("change", (v) => setMauDisplay(Math.round(v)));
  }, [mauSpring]);

  useEffect(() => {
    if (isInView) {
      const age = getAge("2000-08-11");
      setCurrentAge(age);
      setPlayers(470);
      setMau(10);
      ageMotion.set(age);
      playersMotion.set(470);
      mauMotion.set(10);
    }
  }, [isInView]);

  return (
    <motion.div
      animate={isInView ? "show" : "hidden"}
      className="mx-auto max-w-2xl space-y-8 pt-4 text-muted-foreground text-xl leading-relaxed md:text-2xl lg:pt-16"
      initial="hidden"
      ref={ref}
      variants={containerVariants}
    >
      <motion.p variants={itemVariants}>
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
          (Jay,{" "}
          <SlidingNumber
            transition={{
              type: "spring",
              stiffness: 120,
              damping: 20,
              mass: 0.8,
            }}
            value={ageDisplay}
          />
          , from {weatherAdjective}
          <Image
            alt="Singapore Weather Icon"
            className="corner-squircle mx-1 inline-block align-text-bottom transition-transform duration-300 hover:scale-110"
            height={30}
            src={singaporeIcon}
            width={30}
          />
          Singapore)
        </span>
        , a founder, designer & engineer
        <TapEgg className="mx-1 align-text-bottom" effect="flare" id="fire">
          <Image
            alt="Fire"
            className="corner-squircle inline-block align-text-bottom transition-transform duration-300 hover:scale-110"
            height={30}
            src="/images/icons/Fire.png"
            width={30}
          />
        </TapEgg>
      </motion.p>

      <motion.p variants={itemVariants}>
        I&apos;m currently the CEO at{" "}
        <Link
          className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
          href="https://amajor.ai"
          rel="noopener noreferrer"
          target="_blank"
        >
          A Major
        </Link>{" "}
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
        <Link
          className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
          href="https://updatenight.com"
          rel="noopener noreferrer"
          target="_blank"
        >
          Update Night
        </Link>{" "}
        and{" "}
        <Link
          className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
          href="https://ryuhq.com"
          rel="noopener noreferrer"
          target="_blank"
        >
          Ryu
        </Link>{" "}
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
              src: "/logos/ryu.png",
              name: "Ryu",
            },
          ]}
        />
      </motion.p>

      <motion.p variants={itemVariants}>
        I also wear{" "}
        <Link
          className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
          href="https://supply.tf"
          rel="noopener noreferrer"
          target="_blank"
        >
          supply.tf
        </Link>{" "}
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
      </motion.p>

      <motion.p variants={itemVariants}>
        Previously, I scaled{" "}
        <Link
          className="border-muted-foreground/40 border-b border-dashed text-black text-foreground transition-colors duration-300 hover:border-foreground dark:text-white"
          href="https://titan.tf"
          rel="noopener noreferrer"
          target="_blank"
        >
          titan.tf
        </Link>{" "}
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
        <SlidingNumber
          className="text-black text-foreground dark:text-white"
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 20,
            mass: 0.8,
          }}
          value={playersDisplay}
        />
        <span className="text-black text-foreground dark:text-white">k</span>{" "}
        unique players and{" "}
        <SlidingNumber
          className="text-black text-foreground dark:text-white"
          transition={{
            type: "spring",
            stiffness: 120,
            damping: 20,
            mass: 0.8,
          }}
          value={mauDisplay}
        />
        <span className="text-black text-foreground dark:text-white">k</span>{" "}
        monthly active users.
      </motion.p>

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
        <Image
          alt="Milky Way"
          className="corner-squircle mx-1 inline-block align-text-bottom transition-transform duration-300 hover:scale-110"
          height={30}
          src="/images/icons/Milky Way.png"
          width={30}
        />
      </motion.p> */}

      <motion.div variants={itemVariants}>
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
      </motion.div>

      <motion.div className="space-y-1.5" variants={itemVariants}>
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
      </motion.div>

      <motion.div variants={itemVariants}>
        <Quotes />
      </motion.div>
    </motion.div>
  );
}
