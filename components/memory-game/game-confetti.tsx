"use client";

import ReactConfetti from "react-confetti";
import { CONFETTI_COLORS, useWindowSize } from "@/components/confetti";

// Confetti wrapper using react-confetti
export function GameConfetti() {
  const windowSize = useWindowSize();

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      <ReactConfetti
        colors={CONFETTI_COLORS}
        height={windowSize.height}
        numberOfPieces={150}
        recycle={false}
        width={windowSize.width}
      />
    </div>
  );
}
