// Types
export interface GameCard {
  id: string;
  projectId: string;
  image: string;
  title: string;
  isFlipped: boolean;
  isMatched: boolean;
  type: "cover" | "logo";
}

export type Difficulty = 6 | 8 | 12 | 16;
export type ScoreMode = "time" | "moves" | "combo";
export type CardType = "cover" | "logo";
export type GameStatus = "setup" | "playing" | "won";

export interface HighScoreEntry {
  score: number;
  date: string;
}

export interface HighScores {
  [difficulty: number]: {
    [scoreMode: string]: HighScoreEntry;
  };
}

export const STORAGE_KEY = "portfolio-memory-highscores";
