"use client";

import { useEffect, useState } from "react";

import { cn } from "@/lib/utils";
import { FloatingPlayer } from "@/registry/jiaweing/floating-player/floating-player";

const SENTENCES = [
  "This player comes from the blog on jiaweing.com.",
  "Every post can be read aloud, and the sentence being spoken is highlighted as it goes.",
  "On a phone the controls shrink to one round button once the inline player scrolls away.",
  "Hold that button, or press the arrow beside it, and the full controls open.",
  "This demo is silent: a timer moves the highlight in place of a voice.",
];

const LETTERS = SENTENCES.reduce((sum, sentence) => sum + sentence.length, 0);

/** Seconds the passage takes at normal speed */
const SECONDS = 24;
const TICK = 100;
const SPEEDS = [0.75, 1, 1.5, 2];

/** Longer sentences take longer to say, so the split follows their length */
function sentenceAt(progress: number) {
  let seen = 0;
  for (const [index, sentence] of SENTENCES.entries()) {
    seen += sentence.length;
    if (progress * LETTERS < seen) {
      return index;
    }
  }
  return SENTENCES.length - 1;
}

export default function FloatingPlayerDemo() {
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [speed, setSpeed] = useState(1);

  const done = progress >= 1;
  const isPlaying = playing && !done;
  const spoken = progress > 0 && !done ? sentenceAt(progress) : -1;

  // No speech here: a timer stands in for the audio and moves the progress
  useEffect(() => {
    if (!isPlaying) {
      return;
    }
    const step = (TICK / 1000 / SECONDS) * speed;
    const id = setInterval(() => {
      setProgress((current) => Math.min(1, current + step));
    }, TICK);
    return () => clearInterval(id);
  }, [isPlaying, speed]);

  const playPause = () => {
    if (done) {
      setProgress(0);
      setPlaying(true);
      return;
    }
    setPlaying(!playing);
  };

  return (
    <div className="relative h-[480px] w-full">
      <p className="max-w-xl p-6 text-base text-muted-foreground leading-7 sm:p-10 sm:text-lg sm:leading-8">
        {SENTENCES.map((sentence, index) => (
          <span
            className={cn(
              "rounded box-decoration-clone px-0.5 transition-colors duration-300",
              index === spoken && "bg-primary/15 text-foreground"
            )}
            key={sentence}
          >
            {sentence}{" "}
          </span>
        ))}
      </p>

      <FloatingPlayer
        className="absolute"
        defaultOpen
        duration={SECONDS}
        onPlayPause={playPause}
        onSeek={setProgress}
        onStop={() => {
          setPlaying(false);
          setProgress(0);
        }}
        playing={isPlaying}
        progress={done ? 0 : progress}
        title="Play this passage"
      >
        <div className="flex items-center justify-between gap-3">
          <span className="font-medium text-muted-foreground text-xs">
            Speed
          </span>
          <div className="flex gap-1">
            {SPEEDS.map((value) => (
              <button
                aria-pressed={value === speed}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs tabular-nums outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring",
                  value === speed
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:text-foreground"
                )}
                key={value}
                onClick={() => setSpeed(value)}
                type="button"
              >
                {value}x
              </button>
            ))}
          </div>
        </div>
      </FloatingPlayer>
    </div>
  );
}
