import type { InkColor, InkStroke } from "@/components/arc/signature-pad/ink";
import type { WrappedData } from "../../../types";
import type { BookNow, PageSpot } from "../../book-pages";
import type { LiveBeat, LiveName, LiveStep, LiveWhen } from "../../live";
import type { SkyPhase } from "../../season";
import type { SecretId } from "../../secrets";
import type { Fonts } from "../screens/canvas";
import type { Cue } from "../sound/types";

export interface RoomOptions {
  canvas: HTMLCanvasElement;
  /** A tag that follows the thing under the pointer */
  label?: HTMLElement;
  data: WrappedData;
  fonts: Fonts;
  dark: boolean;
  still: boolean;
  /** December: the room is dressed up and it snows outside */
  festive: boolean;
  /** Which sky the window and the doorway show, asked every frame. Left
      out, it follows the visitor's own clock (season.ts). */
  sky?: () => SkyPhase;
  /** The name on the sign over the door; the site's own when left out */
  name?: string;
  /** The miniature on the page: nothing to touch, and the camera
      is placed by `setPose` instead of by the visitor */
  mini?: boolean;
  onHover?: (id: string | null) => void;
  /** `cue` is the gadget's own sound, if it has one */
  onPick?: (id: string, collect: boolean, cue?: Cue) => void;
  /** The find in hand was open and got pressed again: it shuts, and its
      card goes away with it */
  onPutBack?: () => void;
  /** The little figures already found on an earlier visit */
  figures?: string[];
  /** Show every figure's hiding place, for checking them */
  figuresReveal?: boolean;
  /** A hidden figure was picked up */
  onFigure?: (id: string) => void;
  /** The secrets found on earlier visits: what they left is still there */
  secrets?: string[];
  /** One of the room's secrets came out */
  onSecret?: (id: SecretId) => void;
  /** A sound the room makes on its own, not as the answer to a press */
  onCue?: (cue: Cue) => void;
  /** The guestbook changed: another page, the pen picked up, a stroke */
  onBook?: (now: BookNow) => void;
  /** The live events this visitor has seen: each leaves a souvenir */
  souvenirs?: LiveName[];
  /** A live event got going, began to wind up, or is over */
  onLive?: (step: LiveStep, name: LiveName) => void;
  /** A moment of a live event: a word to stamp over the room, a sound */
  onLiveBeat?: (beat: LiveBeat, name: LiveName) => void;
  /** The light switch in the room was pressed: the lights are now on, or off */
  onLights?: (on: boolean) => void;
}

/** Where the miniature sits on the canvas, in CSS pixels */
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Pose {
  /** 0 is the miniature, framed inside `box`; 1 is the room's own home view */
  t: number;
  /** How far the miniature is turned from home, in radians */
  spin: number;
  /** Where the miniature is drawn; the whole canvas when left out */
  box?: Box;
}

export interface RoomHandle {
  /** Step back to the home view, wherever the visitor had turned to */
  home: () => void;
  /** The miniature only: place the camera between the card and the room */
  setPose: (pose: Pose) => void;
  /** Measure the canvas again now and draw at once, after it has moved */
  refit: () => void;
  /** Stop drawing while nobody can see it */
  setAwake: (awake: boolean) => void;
  /** Which figures are found; with all of them, the gold one comes out */
  setFigures: (ids: string[], fresh?: boolean) => void;
  /** Starts a live event: a warning, then it takes the camera for a while */
  playLive: (name: LiveName, when?: LiveWhen) => void;
  /** Ends the live event early and hands the room back */
  stopLive: () => void;
  setSouvenirs: (names: LiveName[]) => void;
  /** Look at one thing and set it off, or pass null to step back */
  select: (id: string | null) => void;
  setDark: (dark: boolean) => void;
  /** Every light in the room on or off, as the switch on the wall does it */
  setLights: (on: boolean) => void;
  /** Draws a fresh frame, after the finds change */
  redraw: () => void;
  /** Room taken by the card, in pixels, so the camera can frame around it */
  setInsets: (left: number, bottom: number) => void;
  celebrate: () => void;
  /** The guestbook, once it is picked up with `select("guestbook")` */
  book: {
    /** Turns on by a page, or a spread where two show; -1 turns back */
    flip: (by: 1 | -1) => void;
    /** Hands the visitor the pen to pick a spot on any page with, or takes
        it back and wipes what was signed */
    sign: (on: boolean) => void;
    /** Picks a clear spot to sign on, for anyone who would rather not */
    pickForMe: () => void;
    /** The spot being signed on, once one is picked */
    spot: () => PageSpot | null;
    ink: (color: InkColor) => void;
    /** Takes back the last stroke */
    undo: () => void;
    /** The name under the signature, as it is typed */
    name: (text: string) => void;
    strokes: () => InkStroke[];
    /** Pixels the interface takes at the bottom of the room */
    setClear: (bottom: number) => void;
  };
  dispose: () => void;
}
