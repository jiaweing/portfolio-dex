"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { WrappedData } from "../types";
import { NoEdgeBlur } from "../u26/no-edge-blur";
import { type Arrival, bridge } from "./mini-bridge";
import { Veil } from "./veil";

/* The door to the room. This is the only part of the immersive mode the page
   loads up front: it watches for #room in the address, and only then fetches
   the room's interface, three.js and the scene. Any link to #room opens it,
   and the browser's back button closes it.

   Walking in from the miniature on the page is gentler: the miniature flies
   up to fill the screen first, the room fades in over it once it is built,
   and on the way out the room steps back to the same view and fades away, so
   the miniature can fly home. */

const HASH = "#room";
/** How long the room takes to turn home before it fades, and to fade */
const TURN_HOME_MS = 420;
const FADE_MS = 300;

const RoomMode = dynamic(() => import("./room-mode").then((m) => m.RoomMode), {
  ssr: false,
  loading: Veil,
});

/**
 * - `closed`: just the page
 * - `waiting`: on the way in from the miniature, which is still flying
 * - `open`: the room is up
 * - `leaving`: fading out, back to the miniature
 */
type Phase = "closed" | "waiting" | "open" | "leaving";

export function RoomGate({
  data,
  fonts,
}: {
  data: WrappedData;
  /** The page's font classes, so the room can use the same faces */
  fonts: string;
}) {
  const [phase, setPhase] = useState<Phase>("closed");
  const [arrival, setArrival] = useState<Arrival | null>(null);
  const [ready, setReady] = useState(false);
  // True when the visitor walked in from the page, so "back" is the way out
  const walkedIn = useRef(false);
  const phaseRef = useRef<Phase>("closed");
  const arrivalRef = useRef<Arrival | null>(null);
  const timer = useRef(0);
  /** What was pressed to come in, so the keyboard is back there on the way out */
  const opener = useRef<Element | null>(null);

  const go = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const shut = useCallback(() => {
    const via = arrivalRef.current;
    arrivalRef.current = null;
    setArrival(null);
    setReady(false);
    go("closed");
    if (via) {
      bridge.arriving = null;
      bridge.landed = false;
      bridge.emit("gone");
    }
  }, [go]);

  useEffect(() => {
    const arrive = () => {
      const now = phaseRef.current;
      if (now === "open" || now === "waiting") {
        return;
      }
      window.clearTimeout(timer.current);
      if (now === "closed") {
        opener.current = document.activeElement;
      }
      const via = bridge.arriving;
      arrivalRef.current = via;
      setArrival(via);
      setReady(false);
      go(via === "mini" && !bridge.landed ? "waiting" : "open");
    };
    const depart = () => {
      const now = phaseRef.current;
      if (now === "closed" || now === "leaving") {
        return;
      }
      const via = arrivalRef.current;
      if (now === "open" && via) {
        // Back to the miniature: turn home, fade, then hand over
        go("leaving");
        bridge.emit("leave");
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(
          shut,
          (via === "mini" ? TURN_HOME_MS : 0) + FADE_MS
        );
        return;
      }
      shut();
    };
    const sync = (e?: HashChangeEvent) => {
      if (window.location.hash !== HASH) {
        depart();
        return;
      }
      if (e) {
        walkedIn.current = !e.oldURL.endsWith(HASH);
      }
      arrive();
    };
    sync();
    window.addEventListener("hashchange", sync);
    const offLanded = bridge.on("landed", () => {
      if (phaseRef.current === "waiting") {
        go("open");
      }
    });
    return () => {
      window.removeEventListener("hashchange", sync);
      offLanded();
      window.clearTimeout(timer.current);
    };
  }, [go, shut]);

  // Once the room is up and has faded in over the miniature, it can rest
  useEffect(() => {
    if (!(ready && phase === "open" && arrival)) {
      return;
    }
    const t = window.setTimeout(() => bridge.emit("shown"), FADE_MS + 40);
    return () => window.clearTimeout(t);
  }, [ready, phase, arrival]);

  const close = useCallback(() => {
    if (walkedIn.current) {
      walkedIn.current = false;
      window.history.back();
      return;
    }
    window.history.replaceState(
      null,
      "",
      window.location.pathname + window.location.search
    );
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);

  const up = phase !== "closed";

  // While the room is open the page behind it stays put and out of reach
  useEffect(() => {
    if (!up) {
      return;
    }
    const html = document.documentElement;
    const before = html.style.overflow;
    html.style.overflow = "hidden";
    // A dialog opened from the room comes up over it (u26/pieces.css)
    html.classList.add("u26-room-up");
    const hushed: HTMLElement[] = [];
    for (const el of Array.from(document.body.children)) {
      if (
        el instanceof HTMLElement &&
        !el.inert &&
        !el.classList.contains("u26-room-root")
      ) {
        el.inert = true;
        hushed.push(el);
      }
    }
    return () => {
      html.style.overflow = before;
      html.classList.remove("u26-room-up");
      for (const el of hushed) {
        el.inert = false;
      }
      const back = opener.current;
      if (back instanceof HTMLElement && back !== document.body) {
        back.focus({ preventScroll: true });
      }
    };
  }, [up]);

  if (!up) {
    return null;
  }
  // From the miniature the room only shows once it is built, and fades
  const shown =
    phase === "open" && (arrival === "mini" ? ready : arrival !== null);
  return createPortal(
    <div
      aria-label="My room"
      aria-modal="true"
      className={`u26 u26-room-root ${fonts}`}
      data-arrival={arrival ?? undefined}
      data-leaving={phase === "leaving" || undefined}
      data-lenis-prevent=""
      data-shown={shown || undefined}
      role="dialog"
    >
      <NoEdgeBlur />
      {phase === "waiting" ? null : (
        <RoomMode
          arrival={arrival}
          data={data}
          leaving={phase === "leaving"}
          onClose={close}
          onReady={() => setReady(true)}
        />
      )}
    </div>,
    document.body
  );
}
