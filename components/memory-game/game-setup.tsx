"use client";

import { motion } from "framer-motion";
import {
  Clock,
  Gamepad2,
  MousePointerClick,
  Play,
  Trophy,
  Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { getHighScore } from "./game-logic";
import type { CardType, Difficulty, ScoreMode } from "./types";

// Setup screen component
export function GameSetup({
  onStart,
  difficulty,
  setDifficulty,
  scoreMode,
  setScoreMode,
  cardType,
  setCardType,
  availablePairs,
}: {
  onStart: () => void;
  difficulty: Difficulty;
  setDifficulty: (d: Difficulty) => void;
  scoreMode: ScoreMode;
  setScoreMode: (m: ScoreMode) => void;
  cardType: CardType;
  setCardType: (t: CardType) => void;
  availablePairs: number;
}) {
  const difficulties: { value: Difficulty; label: string }[] = [
    { value: 6, label: "Easy (6 pairs)" },
    { value: 8, label: "Medium (8 pairs)" },
    { value: 12, label: "Hard (12 pairs)" },
    { value: 16, label: "Expert (16 pairs)" },
  ];

  const scoreModes: {
    value: ScoreMode;
    label: string;
    icon: React.ReactNode;
    desc: string;
  }[] = [
    {
      value: "time",
      label: "Speed Run",
      icon: <Clock className="h-5 w-5" />,
      desc: "Fastest wins",
    },
    {
      value: "moves",
      label: "Memory Master",
      icon: <MousePointerClick className="h-5 w-5" />,
      desc: "Fewest moves wins",
    },
    {
      value: "combo",
      label: "Combo Mode",
      icon: <Zap className="h-5 w-5" />,
      desc: "Balance both",
    },
  ];

  const highScore = getHighScore(difficulty, scoreMode);

  return (
    <motion.div
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto max-w-md space-y-8 px-4 py-8"
      initial={{ opacity: 0, y: 20 }}
    >
      <div className="text-center">
        <motion.div
          animate={{ scale: 1 }}
          className="mb-4 inline-flex items-center justify-center rounded-full bg-secondary p-4"
          initial={{ scale: 0 }}
          transition={{ type: "spring", stiffness: 200, delay: 0.1 }}
        >
          <Gamepad2 className="h-8 w-8 text-secondary-foreground" />
        </motion.div>
        <h2 className="font-bold text-2xl text-foreground">Memory Game</h2>
        <p className="mt-2 text-muted-foreground">Match cards to win!</p>
      </div>

      {/* Card Type Selection */}
      <div className="grid grid-cols-2 gap-2 rounded-lg bg-secondary/50 p-1">
        <button
          className={cn(
            "rounded-md py-2 font-medium text-sm transition-all",
            cardType === "cover"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
          onClick={() => setCardType("cover")}
        >
          Covers
        </button>
        <button
          className={cn(
            "rounded-md py-2 font-medium text-sm transition-all",
            cardType === "logo"
              ? "bg-background text-foreground shadow-sm"
              : "text-muted-foreground hover:text-foreground"
          )}
          onClick={() => setCardType("logo")}
        >
          Logos
        </button>
      </div>

      {/* Difficulty Selection */}
      <div className="space-y-3">
        <label className="block font-medium text-muted-foreground text-sm">
          Difficulty
        </label>
        <div className="grid grid-cols-3 gap-2">
          {difficulties.map((d) => (
            <button
              className={cn(
                "rounded-lg px-3 py-2 font-medium text-sm transition-all",
                difficulty === d.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80",
                d.value > availablePairs && "cursor-not-allowed opacity-40"
              )}
              disabled={d.value > availablePairs}
              key={d.value}
              onClick={() => setDifficulty(d.value)}
            >
              {d.value} pairs
            </button>
          ))}
        </div>
        {availablePairs < 12 && (
          <p className="text-xs text-zinc-500">
            Only {availablePairs} projects with covers available
          </p>
        )}
      </div>

      {/* Score Mode Selection */}
      <div className="space-y-3">
        <label className="block font-medium text-muted-foreground text-sm">
          Score Mode
        </label>
        <div className="space-y-2">
          {scoreModes.map((mode) => (
            <button
              className={cn(
                "flex w-full items-center gap-3 rounded-lg px-4 py-3 transition-all",
                scoreMode === mode.value
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
              key={mode.value}
              onClick={() => setScoreMode(mode.value)}
            >
              {mode.icon}
              <div className="text-left">
                <div className="font-medium">{mode.label}</div>
                <div
                  className={cn(
                    "text-xs",
                    scoreMode === mode.value ? "text-zinc-600" : "text-zinc-500"
                  )}
                >
                  {mode.desc}
                </div>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* High Score Display */}
      {highScore && (
        <motion.div
          animate={{ opacity: 1 }}
          className="rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4"
          initial={{ opacity: 0 }}
        >
          <div className="flex items-center gap-2 text-yellow-400">
            <Trophy className="h-5 w-5" />
            <span className="font-medium">
              High Score: {highScore.score.toLocaleString()}
            </span>
          </div>
        </motion.div>
      )}

      {/* Start Button */}
      <motion.button
        className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-4 font-bold text-primary-foreground transition-colors hover:bg-primary/90"
        onClick={onStart}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
      >
        <Play className="h-5 w-5" />
        Start Game
      </motion.button>
    </motion.div>
  );
}
