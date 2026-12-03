import { FIGURE_COUNT } from "../../figure-ids";
import { type SkyPhase, skyPhase } from "../../season";
import { HOME_AZ } from "../builders/base";
import type { Live } from "../live-event";
import type { Pose, RoomOptions } from "./types";

/** The room's changing values that more than one of its parts reads or
    writes. They were `let`s inside createRoom; they live here so the parts in
    core/ can share them, read and written at the same moments as before. */
export interface RoomState {
  figFound: Set<string>;
  /** The gold one is out: every figure was found before, or just now */
  goldOut: boolean;
  goldAt: number;
  sparkAt: number;
  dark: boolean;
  night: number;
  sky: SkyPhase;
  partyAt: number;
  fit: number;
  pose: Pose;
  width: number;
  height: number;
  selected: string | null;
  /** The angle to go back to when the card closes */
  backAz: number;
  raf: number;
  time: number;
  dead: boolean;
  asleep: boolean;
  hovered: string | null;
  /** The live events, fetched only when one plays or left a souvenir */
  live: Live | null;
  liveOn: boolean;
}

export function createState(o: RoomOptions): RoomState {
  const figFound = new Set(o.figures ?? []);
  return {
    figFound,
    goldOut: figFound.size >= FIGURE_COUNT,
    goldAt: -1,
    sparkAt: -1,
    dark: o.dark,
    night: o.dark ? 1 : 0,
    // Decided here, on the client, so the server never has to guess the hour
    sky: o.sky?.() ?? skyPhase(),
    partyAt: -1,
    fit: 8,
    pose: { t: 0, spin: 0 },
    width: 1,
    height: 1,
    selected: null,
    backAz: HOME_AZ,
    raf: 0,
    time: 0,
    dead: false,
    asleep: false,
    hovered: null,
    live: null,
    liveOn: false,
  };
}
