import {
  type Dispatch,
  type RefObject,
  type SetStateAction,
  useEffect,
} from "react";
import type { WrappedData } from "../../types";
import { type LiveBeat, type LiveName, type LiveStep, liveSeen } from "../live";
import type { RoomHandle } from "../scene";
import type { Sound } from "../scene/sound";
import { isFestive } from "../season";
import { revealFigures, type Status } from "./state";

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
  foundRef,
  figuresRef,
  readyRef,
  collect,
  collectFigure,
  onLive,
  onBeat,
  setHover,
  setTouched,
  setFestive,
  setStatus,
}: {
  data: WrappedData;
  canvas: RefObject<HTMLCanvasElement | null>;
  label: RefObject<HTMLParagraphElement | null>;
  stage: RefObject<HTMLDivElement | null>;
  handle: RefObject<RoomHandle | null>;
  audio: RefObject<Sound | null>;
  foundRef: RefObject<string[]>;
  figuresRef: RefObject<string[]>;
  readyRef: RefObject<(() => void) | undefined>;
  collect: (id: string) => void;
  collectFigure: (id: string) => void;
  onLive: (step: LiveStep, name: LiveName) => void;
  onBeat: (beat: LiveBeat) => void;
  setHover: Dispatch<SetStateAction<string | null>>;
  setTouched: Dispatch<SetStateAction<boolean>>;
  setFestive: Dispatch<SetStateAction<boolean>>;
  setStatus: Dispatch<SetStateAction<Status>>;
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
    const css = getComputedStyle(root);
    const fonts = {
      display:
        css.getPropertyValue("--font-u26-display").trim() || "sans-serif",
      body: css.getPropertyValue("--font-u26-body").trim() || "sans-serif",
      hand: css.getPropertyValue("--font-u26-hand").trim() || "cursive",
    };
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dressed = isFestive();
    setFestive(dressed);
    const ready = Promise.all([
      import("../scene"),
      ...Object.values(fonts).map((family) =>
        document.fonts.load(`700 40px ${family}`).catch(() => undefined)
      ),
    ]);
    ready
      .then(([scene]) =>
        scene.createRoom({
          canvas: el,
          label: tag,
          data,
          fonts,
          dark: document.documentElement.classList.contains("dark"),
          still,
          festive: dressed,
          found: foundRef.current,
          figures: figuresRef.current,
          figuresReveal: revealFigures(),
          onFigure: collectFigure,
          souvenirs: liveSeen(),
          onLive,
          onLiveBeat: onBeat,
          onHover: setHover,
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
  }, [data, collect, collectFigure, onLive, onBeat]);

  // Follow the site's light and dark switch
  // biome-ignore lint/correctness/useExhaustiveDependencies: the refs and state setters passed in from RoomMode are stable, so the list is the one it had there
  useEffect(() => {
    const html = document.documentElement;
    const sync = () => handle.current?.setDark(html.classList.contains("dark"));
    const watch = new MutationObserver(sync);
    watch.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);
}
