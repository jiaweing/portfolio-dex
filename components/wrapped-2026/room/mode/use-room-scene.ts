import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useEffect,
} from "react";
import { prefersReducedMotion } from "@/lib/motion";
import type { WrappedData } from "../../types";
import type { BookNow } from "../book-pages";
import { type LiveBeat, type LiveName, type LiveStep, liveSeen } from "../live";
import { duckMusic } from "../music/bus";
import { isDark, loadFonts, onThemeChange, pageFonts } from "../page";
import { queryParam } from "../query";
import type { RoomHandle } from "../scene/core/types";
import type { Sound } from "../scene/sound";
import { isFestive } from "../season";
import type { SecretId } from "../secrets";
import type { Status } from "./types";

/** ?figures=all shows where every figure hides, for checking them */
const revealFigures = () => queryParam("figures") === "all";

/** Fetch three.js and the scene, build the room, and keep it in step with
    the site's light and dark switch. Called from RoomMode at the same point
    its two effects used to sit. */
export function useRoomScene({
  data,
  canvas,
  label,
  stage,
  handle,
  audio,
  figuresRef,
  secretsRef,
  readyRef,
  collect,
  collectFigure,
  collectSecret,
  putBack,
  onGadget,
  onLive,
  onBeat,
  onBook,
  setHover,
  setTouched,
  setFestive,
  setStatus,
  setLights,
  lightsRef,
  round,
}: {
  data: WrappedData;
  canvas: RefObject<HTMLCanvasElement | null>;
  label: RefObject<HTMLParagraphElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  handle: RefObject<RoomHandle | null>;
  audio: RefObject<Sound | null>;
  figuresRef: RefObject<string[]>;
  secretsRef: RefObject<SecretId[]>;
  readyRef: RefObject<(() => void) | undefined>;
  collect: (id: string) => void;
  collectFigure: (id: string) => void;
  collectSecret: (id: SecretId) => void;
  /** The find in hand shut again: its card goes away */
  putBack: () => void;
  /** Something that is not a find was pressed: the guestbook and the live
      screen open a card of their own. Must be stable. */
  onGadget?: (id: string) => void;
  onLive: (step: LiveStep, name: LiveName) => void;
  onBeat: (beat: LiveBeat) => void;
  /** The guestbook in the room changed. Must be stable. */
  onBook?: (now: BookNow) => void;
  setHover: Dispatch<SetStateAction<string | null>>;
  setTouched: Dispatch<SetStateAction<boolean>>;
  setFestive: Dispatch<SetStateAction<boolean>>;
  setStatus: Dispatch<SetStateAction<Status>>;
  /** The light switch in the room was pressed */
  setLights: Dispatch<SetStateAction<boolean>>;
  /** Where the lights are now: a room built again starts the same way */
  lightsRef: RefObject<boolean>;
  /** Goes up by one when everything is reset: the room is built again, with
      every figure, secret and keepsake back where it started */
  round: number;
}) {
  // Fetch three.js and the scene, then build the room
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  useEffect(() => {
    const el = canvas.current;
    const tag = label.current;
    const root = stage.current;
    if (!(el && tag && root)) {
      return;
    }
    let live = true;
    let made: RoomHandle | null = null;
    const fonts = pageFonts(root);
    const still = prefersReducedMotion();
    const dressed = isFestive();
    setFestive(dressed);
    const ready = Promise.all([import("../scene"), ...loadFonts(fonts)]);
    ready
      .then(([scene]) =>
        scene.createRoom({
          canvas: el,
          label: tag,
          data,
          fonts,
          dark: isDark(),
          still,
          festive: dressed,
          figures: figuresRef.current,
          figuresReveal: revealFigures(),
          onFigure: collectFigure,
          secrets: secretsRef.current,
          onSecret: collectSecret,
          onCue: (cue) => {
            // The dance wants the floor: the room's music steps back for it
            if (cue === "dance") {
              duckMusic(0.2, 8600);
            }
            audio.current?.play(cue);
          },
          souvenirs: liveSeen(),
          onLive,
          onLiveBeat: onBeat,
          onLights: setLights,
          onBook,
          onHover: setHover,
          onPutBack: putBack,
          onPick: (id, isFind, cue) => {
            // A gadget makes its own sound; a find's chime plays over it
            if (cue) {
              audio.current?.play(cue);
            }
            if (isFind) {
              collect(id);
            } else {
              setTouched(true);
              if (!cue) {
                audio.current?.poke();
              }
              onGadget?.(id);
            }
          },
        })
      )
      .then((room) => {
        if (!live) {
          room.dispose();
          return;
        }
        made = room;
        handle.current = room;
        room.setLights(lightsRef.current);
        setStatus("ready");
        readyRef.current?.();
      })
      .catch(() => {
        if (live) {
          setStatus("failed");
        }
      });
    return () => {
      live = false;
      handle.current = null;
      made?.dispose();
    };
  }, [data, collect, collectFigure, collectSecret, onLive, onBeat, round]);

  // Follow the site's light and dark switch
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  useEffect(() => onThemeChange((dark) => handle.current?.setDark(dark)), []);
}
