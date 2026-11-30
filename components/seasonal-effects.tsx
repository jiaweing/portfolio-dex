"use client";

import { useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import {
  CONFETTI_COLORS,
  Confetti,
  useWindowSize,
} from "@/components/confetti";
import { SeasonalParticles } from "@/components/seasonal-particles";
import { useSeasonalEffect } from "@/hooks/use-seasonal-effect";

const Snowfall = dynamic(() => import("react-snowfall"), { ssr: false });

export function SeasonalEffects() {
  const effect = useSeasonalEffect();
  const still = useReducedMotion();
  const windowSize = useWindowSize();

  if (
    effect === "embers" ||
    effect === "eggs" ||
    effect === "hearts" ||
    effect === "blossoms"
  ) {
    return <SeasonalParticles effect={effect} />;
  }

  // Falling snow is all motion: with reduced motion asked for, it stays off
  if (effect === "snow" && !still) {
    return (
      <Snowfall
        snowflakeCount={50}
        style={{
          position: "fixed",
          width: "100vw",
          height: "100vh",
          zIndex: 50,
          top: 0,
          left: 0,
          pointerEvents: "none",
        }}
      />
    );
  }

  if (effect === "confetti") {
    return (
      <div
        style={{
          position: "fixed",
          inset: 0,
          pointerEvents: "none",
          zIndex: 100,
        }}
      >
        <Confetti
          colors={CONFETTI_COLORS}
          height={windowSize.height}
          numberOfPieces={50}
          recycle={true}
          width={windowSize.width}
        />
      </div>
    );
  }

  return null;
}
