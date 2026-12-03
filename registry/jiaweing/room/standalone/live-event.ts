import type { LiveName, LiveWhen } from "./live";

/* Stands in for the site's live events. Only their shape is left, for the
   types the scene shares; nothing here ever runs (see live-loader.ts). */

/** What an event asks of the room's light and camera this frame */
export interface LiveFx {
  light: number;
  night: number | null;
  glow: number;
  pace: number;
  cut: boolean;
  shake: number;
}

export interface Live {
  active: () => boolean;
  start: (name: LiveName, time: number, when?: LiveWhen) => void;
  stop: (time: number) => void;
  setSouvenirs: (names: LiveName[]) => void;
  idle: (time: number) => void;
  update: (time: number) => LiveFx | null;
  late: () => void;
}
