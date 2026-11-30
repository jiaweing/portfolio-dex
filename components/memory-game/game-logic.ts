import type {
  Difficulty,
  GameCard,
  HighScoreEntry,
  HighScores,
  ScoreMode,
} from "./types";
import { STORAGE_KEY } from "./types";

// Scoring functions
export function calculateScore(
  mode: ScoreMode,
  seconds: number,
  moves: number
): number {
  switch (mode) {
    case "time":
      return Math.max(10_000 - seconds * 50, 1000);
    case "moves":
      return Math.max(10_000 - moves * 100, 1000);
    case "combo":
      return Math.max(10_000 - seconds * 25 - moves * 50, 1000);
    default:
      return 0;
  }
}

// LocalStorage helpers
export function getHighScores(): HighScores {
  if (typeof window === "undefined") return {};
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

export function saveHighScore(
  difficulty: Difficulty,
  mode: ScoreMode,
  score: number
): boolean {
  const scores = getHighScores();
  if (!scores[difficulty]) scores[difficulty] = {};

  const existing = scores[difficulty][mode];
  if (!existing || score > existing.score) {
    scores[difficulty][mode] = {
      score,
      date: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scores));
    return true; // New high score!
  }
  return false;
}

export function getHighScore(
  difficulty: Difficulty,
  mode: ScoreMode
): HighScoreEntry | null {
  const scores = getHighScores();
  return scores[difficulty]?.[mode] || null;
}

/** `cards` with `patch` applied to every card that `match` picks */
export function patchCards(
  cards: GameCard[],
  match: (card: GameCard) => boolean,
  patch: Partial<GameCard>
) {
  return cards.map((c) => (match(c) ? { ...c, ...patch } : c));
}

// Shuffle array using Fisher-Yates
export function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
