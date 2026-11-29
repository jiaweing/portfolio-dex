"use client";

import { useReducedMotion } from "framer-motion";
import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { SeasonalParticles } from "@/components/seasonal-particles";
import { useSeasonalEffect } from "@/hooks/use-seasonal-effect";

export { SEASONAL_EVENT } from "@/hooks/use-seasonal-effect";

const Confetti = dynamic(() => import("react-confetti"), { ssr: false });
const Snowfall = dynamic(() => import("react-snowfall"), { ssr: false });

export function SeasonalEffects() {
  const effect = useSeasonalEffect();
  const still = useReducedMotion();
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () =>
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
          colors={["#a864fd", "#29cdff", "#78ff44", "#ff718d", "#fdff6a"]}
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
