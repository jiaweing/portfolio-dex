"use client";

import { motion } from "framer-motion";
import { Clock, MousePointerClick, RotateCcw, Trophy } from "lucide-react";

// Win screen component
export function WinScreen({
  score,
  isNewHighScore,
  moves,
  time,
  onPlayAgain,
  onBackToSetup,
}: {
  score: number;
  isNewHighScore: boolean;
  moves: number;
  time: number;
  onPlayAgain: () => void;
  onBackToSetup: () => void;
}) {
  return (
    <motion.div
      animate={{ opacity: 1, scale: 1 }}
      className="mx-auto max-w-md space-y-6 px-4 py-8 text-center"
      initial={{ opacity: 0, scale: 0.9 }}
    >
      <motion.div
        animate={{ scale: 1, rotate: 0 }}
        className="inline-flex items-center justify-center rounded-full bg-secondary p-6"
        initial={{ scale: 0, rotate: -180 }}
        transition={{ type: "spring", stiffness: 200 }}
      >
        <Trophy className="h-12 w-12 text-secondary-foreground" />
      </motion.div>

      <div>
        <h2 className="font-bold text-3xl text-foreground">You Won!</h2>
        {isNewHighScore && (
          <motion.p
            animate={{ opacity: 1, y: 0 }}
            className="mt-2 font-medium text-lg text-yellow-400"
            initial={{ opacity: 0, y: 10 }}
            transition={{ delay: 0.3 }}
          >
            🎉 New High Score! 🎉
          </motion.p>
        )}
      </div>

      <div className="rounded-xl bg-secondary/50 p-6">
        <div className="font-bold text-5xl text-foreground">
          {score.toLocaleString()}
        </div>
        <div className="mt-2 text-muted-foreground">points</div>
        <div className="mt-4 flex justify-center gap-6 text-muted-foreground text-sm">
          <div>
            <Clock className="mx-auto mb-1 h-4 w-4" />
            {Math.floor(time / 60)}:{(time % 60).toString().padStart(2, "0")}
          </div>
          <div>
            <MousePointerClick className="mx-auto mb-1 h-4 w-4" />
            {moves} moves
          </div>
        </div>
      </div>

      <div className="flex gap-3">
        <button
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-secondary px-4 py-3 font-medium text-secondary-foreground hover:bg-secondary/80"
          onClick={onBackToSetup}
        >
          Settings
        </button>
        <button
          className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 font-medium text-primary-foreground hover:bg-primary/90"
          onClick={onPlayAgain}
        >
          <RotateCcw className="h-4 w-4" />
          Play Again
        </button>
      </div>
    </motion.div>
  );
}
