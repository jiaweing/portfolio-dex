"use client";

import * as React from "react";
import {
  estimateSeconds,
  NO_PACE,
  type PaceStats,
} from "@/lib/tts/neural-audio";

/**
 * Where the in-browser voice is in the text, with the progress bar, clock and
 * highlight position that follow it. The total length starts as a
 * reading-speed guess and becomes a measured one once a sentence is made.
 */
export function useSpeechPosition(
  textRef: React.RefObject<string>,
  rateRef: React.RefObject<number>
) {
  const [progress, setProgress] = React.useState(0);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [totalSeconds, setTotalSeconds] = React.useState(0);
  const [currentCharIndex, setCurrentCharIndex] = React.useState(0);
  const charRef = React.useRef(0);
  const paceRef = React.useRef<PaceStats>(NO_PACE);
  const totalRef = React.useRef(0);

  const updateTotal = React.useCallback(() => {
    const total = estimateSeconds(
      textRef.current,
      paceRef.current,
      rateRef.current
    );
    totalRef.current = total;
    setTotalSeconds(total);
  }, [textRef, rateRef]);

  const setChar = React.useCallback(
    (charIndex: number) => {
      const length = textRef.current.length;
      charRef.current = charIndex;
      setCurrentCharIndex(charIndex);
      const percent = length ? Math.min((charIndex / length) * 100, 100) : 0;
      setProgress(percent);
      setElapsedSeconds((percent / 100) * totalRef.current);
    },
    [textRef]
  );

  return {
    progress,
    elapsedSeconds,
    totalSeconds,
    currentCharIndex,
    charRef,
    paceRef,
    updateTotal,
    setChar,
  };
}
