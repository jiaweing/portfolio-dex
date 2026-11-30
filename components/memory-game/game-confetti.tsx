"use client";

import { useEffect, useState } from "react";
import ReactConfetti from "react-confetti";

// Confetti wrapper using react-confetti
export function GameConfetti() {
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });

  useEffect(() => {
    const handleResize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div className="pointer-events-none fixed inset-0 z-50">
      <ReactConfetti
        colors={["#a864fd", "#29cdff", "#78ff44", "#ff718d", "#fdff6a"]}
        height={windowSize.height}
        numberOfPieces={150}
        recycle={false}
        width={windowSize.width}
      />
    </div>
  );
}
