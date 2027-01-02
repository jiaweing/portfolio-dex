"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Clock, Gamepad2, MousePointerClick } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useCameSliding } from "@/components/ui/tab-slide";
import type { Project } from "@/lib/content";
import { findEgg } from "@/lib/easter-eggs";
import { formatClock } from "@/lib/format";
import { cn } from "@/lib/utils";
import { GameConfetti } from "./memory-game/game-confetti";
import {
  calculateScore,
  patchCards,
  saveHighScore,
  shuffleArray,
} from "./memory-game/game-logic";
import { GameSetup } from "./memory-game/game-setup";
import { MemoryCard } from "./memory-game/memory-card";
import type {
  CardType,
  Difficulty,
  GameCard,
  GameStatus,
  ScoreMode,
} from "./memory-game/types";
import { WinScreen } from "./memory-game/win-screen";

// Main MemoryGame component
interface MemoryGameProps {
  projects: Project[];
}

export function MemoryGame({ projects }: MemoryGameProps) {
  // A tab that slides in moves as a whole, so its screen does not rise too
  const came = useCameSliding();
  // Game state
  const [status, setStatus] = useState<GameStatus>("setup");
  const [cardType, setCardType] = useState<CardType>("cover");

  // Filter projects based on card type
  const availableProjects = projects.filter((p) =>
    cardType === "cover" ? p.cover : p.logo
  );
  const availablePairs = availableProjects.length;

  const [difficulty, setDifficulty] = useState<Difficulty>(
    Math.min(8, availablePairs) as Difficulty
  );
  useEffect(() => {
    // Reset difficulty if current selection is invalid for new card type
    if (difficulty > availableProjects.length) {
      setDifficulty(Math.min(6, availableProjects.length) as Difficulty);
    }
  }, [cardType, availableProjects.length, difficulty]);

  const [scoreMode, setScoreMode] = useState<ScoreMode>("combo");
  const [cards, setCards] = useState<GameCard[]>([]);
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [finalScore, setFinalScore] = useState(0);
  const [isNewHighScore, setIsNewHighScore] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const matchTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Initialize game
  const initGame = useCallback(() => {
    // Select random projects for this game
    const shuffledProjects = shuffleArray(availableProjects);
    const selectedProjects = shuffledProjects.slice(0, difficulty);

    // Create pairs of cards
    const gamecards: GameCard[] = [];
    selectedProjects.forEach((project, idx) => {
      // availableProjects is already filtered to ones with this image
      const image = (cardType === "cover" ? project.cover : project.logo) ?? "";
      // Create two cards for each project (a pair)
      for (let i = 0; i < 2; i++) {
        gamecards.push({
          id: `${project.id}-${i}`,
          projectId: project.id,
          image,
          type: cardType,
          title: project.title,
          isFlipped: false,
          isMatched: false,
        });
      }
    });

    // Shuffle all cards
    setCards(shuffleArray(gamecards));
    setFlippedIds([]);
    setMoves(0);
    setElapsedTime(0);
    setIsProcessing(false);
    setStatus("playing");
    setShowConfetti(false);
    setIsNewHighScore(false);
    if (matchTimerRef.current) clearTimeout(matchTimerRef.current);
  }, [difficulty, availableProjects, cardType]);

  // Timer effect
  useEffect(() => {
    if (status === "playing") {
      timerRef.current = setInterval(() => {
        setElapsedTime((t) => t + 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
      if (matchTimerRef.current) clearTimeout(matchTimerRef.current);
    };
  }, [status]);

  const handleCardClick = useCallback(
    (cardId: string) => {
      const card = cards.find((c) => c.id === cardId);
      if (!card || card.isMatched || card.isFlipped) return;

      if (flippedIds.length >= 2) {
        if (matchTimerRef.current) clearTimeout(matchTimerRef.current);

        setCards((prev) =>
          patchCards(prev, (c) => flippedIds.includes(c.id), {
            isFlipped: false,
          })
        );
        setFlippedIds([]);

        setCards((prev) =>
          patchCards(prev, (c) => c.id === cardId, { isFlipped: true })
        );
        setFlippedIds([cardId]);
        return;
      }

      setCards((prev) =>
        patchCards(prev, (c) => c.id === cardId, { isFlipped: true })
      );

      const newFlipped = [...flippedIds, cardId];
      setFlippedIds(newFlipped);

      if (newFlipped.length === 2) {
        setMoves((m) => m + 1);

        const [first, second] = newFlipped;
        const card1 = cards.find((c) => c.id === first)!;
        const card2 = cards.find((c) => c.id === second)!;

        if (card1.projectId === card2.projectId) {
          matchTimerRef.current = setTimeout(() => {
            setCards((prev) =>
              patchCards(prev, (c) => c.projectId === card1.projectId, {
                isMatched: true,
                isFlipped: false,
              })
            );
            setFlippedIds([]);
          }, 300);
        } else {
          matchTimerRef.current = setTimeout(() => {
            setCards((prev) =>
              patchCards(prev, (c) => newFlipped.includes(c.id), {
                isFlipped: false,
              })
            );
            setFlippedIds([]);
          }, 1000);
        }
      }
    },
    [cards, flippedIds]
  );

  // Check for win
  useEffect(() => {
    if (
      status === "playing" &&
      cards.length > 0 &&
      cards.every((c) => c.isMatched)
    ) {
      if (timerRef.current) clearInterval(timerRef.current);

      const score = calculateScore(scoreMode, elapsedTime, moves);
      const isNew = saveHighScore(difficulty, scoreMode, score);

      setFinalScore(score);
      setIsNewHighScore(isNew);
      setShowConfetti(true);
      setStatus("won");
      findEgg("memory");
    }
  }, [cards, status, scoreMode, elapsedTime, moves, difficulty]);

  // Grid columns based on difficulty
  const gridCols =
    difficulty <= 6
      ? "grid-cols-4"
      : difficulty <= 8
        ? "grid-cols-4"
        : difficulty <= 12
          ? "grid-cols-6"
          : "grid-cols-8";

  if (availablePairs < 6) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <Gamepad2 className="mx-auto h-12 w-12 text-muted-foreground" />
        <h2 className="mt-4 font-medium text-foreground text-xl">
          Not Enough Projects
        </h2>
        <p className="mt-2 text-muted-foreground">
          You need at least 6 projects with{" "}
          {cardType === "cover" ? "covers" : "logos"} to play.
        </p>
      </div>
    );
  }

  return (
    <div className="relative min-h-[60vh] w-full">
      <AnimatePresence initial={!came} mode="wait">
        {status === "setup" && (
          <GameSetup
            availablePairs={availablePairs}
            cardType={cardType}
            difficulty={difficulty}
            key="setup"
            onStart={initGame}
            scoreMode={scoreMode}
            setCardType={setCardType}
            setDifficulty={setDifficulty}
            setScoreMode={setScoreMode}
          />
        )}

        {status === "playing" && (
          <motion.div
            animate={{ opacity: 1 }}
            className="px-4 py-6"
            exit={{ opacity: 0 }}
            initial={{ opacity: 0 }}
            key="playing"
          >
            {/* Game Stats Bar */}
            <div className="mx-auto mb-6 flex w-full max-w-5xl items-center justify-between rounded-xl bg-secondary/50 px-4 py-3">
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Clock className="h-4 w-4" />
                  {formatClock(elapsedTime)}
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MousePointerClick className="h-4 w-4" />
                  {moves} moves
                </div>
              </div>
              <button
                className="rounded-lg px-3 py-1.5 text-muted-foreground text-sm hover:bg-secondary hover:text-foreground"
                onClick={() => setStatus("setup")}
              >
                Quit
              </button>
            </div>

            {/* Game Board */}
            <div
              className={cn("mx-auto grid w-full max-w-5xl gap-3", gridCols)}
            >
              {cards.map((card) => (
                <MemoryCard
                  card={card}
                  disabled={isProcessing}
                  key={card.id}
                  onClick={() => handleCardClick(card.id)}
                />
              ))}
            </div>
          </motion.div>
        )}

        {status === "won" && (
          <WinScreen
            isNewHighScore={isNewHighScore}
            key="won"
            moves={moves}
            onBackToSetup={() => setStatus("setup")}
            onPlayAgain={initGame}
            score={finalScore}
            time={elapsedTime}
          />
        )}
      </AnimatePresence>

      {showConfetti && <GameConfetti />}
    </div>
  );
}
