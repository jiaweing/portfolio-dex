/* The colour of a 2025 Wrapped item as Tailwind classes, one table for the
   bento card and one for the story view. Every class is written out in full
   so Tailwind finds it, and an unknown colour falls back to zinc. The story
   table's 500 shades also give the card's colour blob its classes. */

interface CardTheme {
  card: string;
  icon: string;
  text: string;
  subtext: string;
}

interface StoryTheme {
  bg: string;
  text: string;
  subtext: string;
  progress: string;
}

const CARD_THEMES: Record<string, CardTheme> = {
  amber: {
    card: "bg-amber-50/50 dark:bg-amber-900/10 hover:bg-amber-100/50 dark:hover:bg-amber-900/20",
    icon: "bg-amber-100 dark:bg-amber-800",
    text: "text-amber-900 dark:text-amber-100",
    subtext: "text-amber-700/80 dark:text-amber-200/60",
  },
  rose: {
    card: "bg-rose-50/50 dark:bg-rose-900/10 hover:bg-rose-100/50 dark:hover:bg-rose-900/20",
    icon: "bg-rose-100 dark:bg-rose-800",
    text: "text-rose-900 dark:text-rose-100",
    subtext: "text-rose-700/80 dark:text-rose-200/60",
  },
  purple: {
    card: "bg-purple-50/50 dark:bg-purple-900/10 hover:bg-purple-100/50 dark:hover:bg-purple-900/20",
    icon: "bg-purple-100 dark:bg-purple-800",
    text: "text-purple-900 dark:text-purple-100",
    subtext: "text-purple-700/80 dark:text-purple-200/60",
  },
  orange: {
    card: "bg-orange-50/50 dark:bg-orange-900/10 hover:bg-orange-100/50 dark:hover:bg-orange-900/20",
    icon: "bg-orange-100 dark:bg-orange-800",
    text: "text-orange-900 dark:text-orange-100",
    subtext: "text-orange-700/80 dark:text-orange-200/60",
  },
  indigo: {
    card: "bg-indigo-50/50 dark:bg-indigo-900/10 hover:bg-indigo-100/50 dark:hover:bg-indigo-900/20",
    icon: "bg-indigo-100 dark:bg-indigo-800",
    text: "text-indigo-900 dark:text-indigo-100",
    subtext: "text-indigo-700/80 dark:text-indigo-200/60",
  },
  sky: {
    card: "bg-sky-50/50 dark:bg-sky-900/10 hover:bg-sky-100/50 dark:hover:bg-sky-900/20",
    icon: "bg-sky-100 dark:bg-sky-800",
    text: "text-sky-900 dark:text-sky-100",
    subtext: "text-sky-700/80 dark:text-sky-200/60",
  },
  emerald: {
    card: "bg-emerald-50/50 dark:bg-emerald-900/10 hover:bg-emerald-100/50 dark:hover:bg-emerald-900/20",
    icon: "bg-emerald-100 dark:bg-emerald-800",
    text: "text-emerald-900 dark:text-emerald-100",
    subtext: "text-emerald-700/80 dark:text-emerald-200/60",
  },
  slate: {
    card: "bg-slate-50/50 dark:bg-slate-900/10 hover:bg-slate-100/50 dark:hover:bg-slate-900/20",
    icon: "bg-slate-100 dark:bg-slate-800",
    text: "text-slate-900 dark:text-slate-100",
    subtext: "text-slate-700/80 dark:text-slate-200/60",
  },
  yellow: {
    card: "bg-yellow-50/50 dark:bg-yellow-900/10 hover:bg-yellow-100/50 dark:hover:bg-yellow-900/20",
    icon: "bg-yellow-100 dark:bg-yellow-800",
    text: "text-yellow-900 dark:text-yellow-100",
    subtext: "text-yellow-700/80 dark:text-yellow-200/60",
  },
  zinc: {
    card: "bg-zinc-50/50 dark:bg-zinc-900/10 hover:bg-zinc-100/50 dark:hover:bg-zinc-900/20",
    icon: "bg-zinc-100 dark:bg-zinc-800",
    text: "text-zinc-900 dark:text-zinc-100",
    subtext: "text-zinc-700/80 dark:text-zinc-200/60",
  },
  blue: {
    card: "bg-blue-50/50 dark:bg-blue-900/10 hover:bg-blue-100/50 dark:hover:bg-blue-900/20",
    icon: "bg-blue-100 dark:bg-blue-800",
    text: "text-blue-900 dark:text-blue-100",
    subtext: "text-blue-700/80 dark:text-blue-200/60",
  },
  teal: {
    card: "bg-teal-50/50 dark:bg-teal-900/10 hover:bg-teal-100/50 dark:hover:bg-teal-900/20",
    icon: "bg-teal-100 dark:bg-teal-800",
    text: "text-teal-900 dark:text-teal-100",
    subtext: "text-teal-700/80 dark:text-teal-200/60",
  },
  red: {
    card: "bg-red-50/50 dark:bg-red-900/10 hover:bg-red-100/50 dark:hover:bg-red-900/20",
    icon: "bg-red-100 dark:bg-red-800",
    text: "text-red-900 dark:text-red-100",
    subtext: "text-red-700/80 dark:text-red-200/60",
  },
  stone: {
    card: "bg-stone-50/50 dark:bg-stone-900/10 hover:bg-stone-100/50 dark:hover:bg-stone-900/20",
    icon: "bg-stone-100 dark:bg-stone-800",
    text: "text-stone-900 dark:text-stone-100",
    subtext: "text-stone-700/80 dark:text-stone-200/60",
  },
  cyan: {
    card: "bg-cyan-50/50 dark:bg-cyan-900/10 hover:bg-cyan-100/50 dark:hover:bg-cyan-900/20",
    icon: "bg-cyan-100 dark:bg-cyan-800",
    text: "text-cyan-900 dark:text-cyan-100",
    subtext: "text-cyan-700/80 dark:text-cyan-200/60",
  },
  pink: {
    card: "bg-pink-50/50 dark:bg-pink-900/10 hover:bg-pink-100/50 dark:hover:bg-pink-900/20",
    icon: "bg-pink-100 dark:bg-pink-800",
    text: "text-pink-900 dark:text-pink-100",
    subtext: "text-pink-700/80 dark:text-pink-200/60",
  },
  lime: {
    card: "bg-lime-50/50 dark:bg-lime-900/10 hover:bg-lime-100/50 dark:hover:bg-lime-900/20",
    icon: "bg-lime-100 dark:bg-lime-800",
    text: "text-lime-900 dark:text-lime-100",
    subtext: "text-lime-700/80 dark:text-lime-200/60",
  },
  violet: {
    card: "bg-violet-50/50 dark:bg-violet-900/10 hover:bg-violet-100/50 dark:hover:bg-violet-900/20",
    icon: "bg-violet-100 dark:bg-violet-800",
    text: "text-violet-900 dark:text-violet-100",
    subtext: "text-violet-700/80 dark:text-violet-200/60",
  },
};

const STORY_THEMES: Record<string, StoryTheme> = {
  amber: {
    bg: "bg-amber-950",
    text: "text-amber-100",
    subtext: "text-amber-200/60",
    progress: "bg-amber-500",
  },
  rose: {
    bg: "bg-rose-950",
    text: "text-rose-100",
    subtext: "text-rose-200/60",
    progress: "bg-rose-500",
  },
  purple: {
    bg: "bg-purple-950",
    text: "text-purple-100",
    subtext: "text-purple-200/60",
    progress: "bg-purple-500",
  },
  orange: {
    bg: "bg-orange-950",
    text: "text-orange-100",
    subtext: "text-orange-200/60",
    progress: "bg-orange-500",
  },
  indigo: {
    bg: "bg-indigo-950",
    text: "text-indigo-100",
    subtext: "text-indigo-200/60",
    progress: "bg-indigo-500",
  },
  sky: {
    bg: "bg-sky-950",
    text: "text-sky-100",
    subtext: "text-sky-200/60",
    progress: "bg-sky-500",
  },
  emerald: {
    bg: "bg-emerald-950",
    text: "text-emerald-100",
    subtext: "text-emerald-200/60",
    progress: "bg-emerald-500",
  },
  slate: {
    bg: "bg-slate-950",
    text: "text-slate-100",
    subtext: "text-slate-200/60",
    progress: "bg-slate-500",
  },
  yellow: {
    bg: "bg-yellow-950",
    text: "text-yellow-100",
    subtext: "text-yellow-200/60",
    progress: "bg-yellow-500",
  },
  zinc: {
    bg: "bg-zinc-950",
    text: "text-zinc-100",
    subtext: "text-zinc-200/60",
    progress: "bg-zinc-500",
  },
  blue: {
    bg: "bg-blue-950",
    text: "text-blue-100",
    subtext: "text-blue-200/60",
    progress: "bg-blue-500",
  },
  teal: {
    bg: "bg-teal-950",
    text: "text-teal-100",
    subtext: "text-teal-200/60",
    progress: "bg-teal-500",
  },
  red: {
    bg: "bg-red-950",
    text: "text-red-100",
    subtext: "text-red-200/60",
    progress: "bg-red-500",
  },
  stone: {
    bg: "bg-stone-950",
    text: "text-stone-100",
    subtext: "text-stone-200/60",
    progress: "bg-stone-500",
  },
  cyan: {
    bg: "bg-cyan-950",
    text: "text-cyan-100",
    subtext: "text-cyan-200/60",
    progress: "bg-cyan-500",
  },
  pink: {
    bg: "bg-pink-950",
    text: "text-pink-100",
    subtext: "text-pink-200/60",
    progress: "bg-pink-500",
  },
  lime: {
    bg: "bg-lime-950",
    text: "text-lime-100",
    subtext: "text-lime-200/60",
    progress: "bg-lime-500",
  },
  violet: {
    bg: "bg-violet-950",
    text: "text-violet-100",
    subtext: "text-violet-200/60",
    progress: "bg-violet-500",
  },
};

export const cardTheme = (color = "zinc") =>
  CARD_THEMES[color] || CARD_THEMES.zinc;

export const storyTheme = (color = "zinc") =>
  STORY_THEMES[color] || STORY_THEMES.zinc;
