"use client";

import "./styles/stage.css";
import "./styles/bar.css";
import "./styles/hint.css";
import "./styles/card.css";
import "./styles/tray.css";
import "./styles/fallback.css";
import "./styles/phones.css";
import "./styles/figures.css";
import "./styles/live.css";
import "./styles/secrets.css";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { forgetEggs } from "@/lib/easter-eggs";
import type { WrappedData } from "../types";
import type { BookNow } from "./book-pages";
import { roomItems } from "./items";
import { type LiveName, liveForget, livePick } from "./live";
import type { Arrival } from "./mini-bridge";
import { Card, Done } from "./mode/card";
import { GuestbookBar, StatsCard } from "./mode/guest-cards";
import { LiveAsk } from "./mode/live-ask";
import { LiveCover, ToastNote } from "./mode/live-ui";
import { Meter } from "./mode/meter";
import { Hint, Standby, Tray } from "./mode/panels";
import {
  clearFound,
  clearProgress,
  readFound,
  readSound,
  saveFound,
  saveSound,
} from "./mode/saved";
import { tagFor } from "./mode/tags";
import type { LiveNow, Status, Toast } from "./mode/types";
import { useCardInsets } from "./mode/use-card-insets";
import { useEscape } from "./mode/use-escape";
import { useFigures } from "./mode/use-figures";
import { useLiveEvents } from "./mode/use-live-events";
import { useLiveLock } from "./mode/use-live-lock";
import { useNewYear } from "./mode/use-new-year";
import { useRoomScene } from "./mode/use-room-scene";
import { useRoomStats } from "./mode/use-room-stats";
import { useSecrets } from "./mode/use-secrets";
import type { RoomHandle } from "./scene/core/types";
import { createSound, type Sound } from "./scene/sound";
import { isGuestThing } from "./stat-ids";

/* The room's interface: the way out, the counter, the tray of finds, the
   card for whatever was just picked up, and the canvas the scene draws on.
   The scene itself (and three.js) is fetched here, once the room is open. */

export function RoomMode({
  data,
  onClose,
  arrival = null,
  leaving = false,
  onReady,
}: {
  data: WrappedData;
  onClose: () => void;
  /** How the visitor came in, when it was from the miniature on the page */
  arrival?: Arrival | null;
  /** On the way back out to the miniature */
  leaving?: boolean;
  onReady?: () => void;
}) {
  const items = useMemo(() => roomItems(data), [data]);
  const ids = useMemo(() => new Set(items.map((i) => i.id)), [items]);

  const [status, setStatus] = useState<Status>("loading");
  const [found, setFound] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [fresh, setFresh] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const [sound, setSound] = useState(true);
  /** The room's lights: the switch on the wall and the button over the room */
  const [lights, setLights] = useState(true);
  /** The same, for a room that is built again while it is open */
  const lightsRef = useRef(lights);
  lightsRef.current = lights;
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const [festive, setFestive] = useState(false);
  const [toast, setToast] = useState<Toast | null>(null);
  const [live, setLive] = useState<LiveNow | null>(null);
  const [book, setBook] = useState<BookNow | null>(null);
  /** Goes up when everything is reset, and the room is built again */
  const [round, setRound] = useState(0);
  const liveRef = useRef<LiveNow | null>(null);
  /** A card is open, so this is no moment to take the camera away */
  const busyRef = useRef(false);

  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const label = useRef<HTMLParagraphElement>(null);
  const card = useRef<HTMLElement>(null);
  const handle = useRef<RoomHandle | null>(null);
  const audio = useRef<Sound | null>(null);
  const foundRef = useRef<string[]>([]);
  const readyRef = useRef(onReady);
  useEffect(() => {
    readyRef.current = onReady;
  }, [onReady]);

  // What was found on an earlier visit
  useEffect(() => {
    const saved = readFound(ids);
    foundRef.current = saved;
    setFound(saved);
    setSound(readSound());
    audio.current = createSound();
    stage.current?.focus({ preventScroll: true });
    return () => audio.current?.dispose();
  }, [ids]);

  useEffect(() => {
    audio.current?.setOn(sound);
  }, [sound]);

  /** Everything that happens when a find is picked up, wherever from */
  const collect = useCallback(
    (id: string) => {
      setTouched(true);
      setSelected(id);
      const have = foundRef.current;
      if (have.includes(id)) {
        setFresh(null);
        audio.current?.pick();
        return;
      }
      const next = [...have, id];
      foundRef.current = next;
      setFound(next);
      setFresh(id);
      saveFound(next);
      handle.current?.redraw();
      if (next.length === ids.size) {
        setDone(true);
        audio.current?.fanfare();
        handle.current?.celebrate();
      } else {
        audio.current?.unlock();
      }
    },
    [ids]
  );

  const { figures, figuresRef, collectFigure, forgetFigures } = useFigures({
    handle,
    audio,
    setToast,
    setTouched,
  });

  useEffect(() => {
    if (!toast) {
      return;
    }
    const t = window.setTimeout(
      () => setToast(null),
      toast.hold ?? (toast.big ? 5200 : 2600)
    );
    return () => window.clearTimeout(t);
  }, [toast]);

  const { secrets, secretsRef, collectSecret, forgetSecrets } = useSecrets({
    handle,
    audio,
    setToast,
  });

  const {
    onLive,
    onBeat,
    call,
    playLive,
    skipLive,
    seen: liveSeenList,
    forgetLive,
  } = useLiveEvents({
    handle,
    audio,
    stage,
    liveRef,
    busyRef,
    setLive,
    setToast,
    setHover,
    status,
    leaving,
  });

  const putBack = useCallback(() => {
    setSelected(null);
    setFresh(null);
    handle.current?.select(null);
  }, []);

  /** Every card away, the "room cleared" one too: a live event has the room */
  const clearCards = useCallback(() => {
    putBack();
    setDone(false);
  }, [putBack]);

  /** The guestbook or the live screen pressed: the camera goes to it, the
      book comes up off its lectern, and the screen's card opens */
  const openGadget = useCallback((id: string) => {
    if (!isGuestThing(id)) {
      return;
    }
    handle.current?.select(id);
    setSelected(id);
    setFresh(null);
  }, []);

  const { stats } = useRoomStats({
    ready: status === "ready",
    found,
    figures,
    secrets,
    total: items.length,
    handle,
  });

  const lock = useLiveLock({
    found: found.length,
    total: items.length,
    figures: figures.length,
    secrets: secrets.length,
    ready: status === "ready",
    quiet: Boolean(toast) || Boolean(live) || leaving,
    audio,
    setToast,
  });

  useRoomScene({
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
    onGadget: openGadget,
    onLive,
    onBeat,
    onBook: setBook,
    setHover,
    setTouched,
    setFestive,
    setStatus,
    setLights,
    lightsRef,
    round,
  });

  // The button and the switch on the wall share one state; a rebuilt room
  // picks it up too
  useEffect(() => {
    if (status === "ready") {
      handle.current?.setLights(lights);
    }
  }, [lights, status]);

  useCardInsets(handle, card, selected, status === "ready");

  // Leaving for the miniature: put the card away and turn back home, so the
  // room fades out on the very view the miniature is waiting in
  useEffect(() => {
    if (!leaving) {
      return;
    }
    setSelected(null);
    setFresh(null);
    handle.current?.home();
  }, [leaving]);

  const pick = useCallback(
    (id: string) => {
      handle.current?.select(id);
      collect(id);
    },
    [collect]
  );

  /** The visitor asks for one, which takes having found everything, or
      for one they have seen again, from the events list: any card goes
      away first, the "room cleared" one too, and neither the day's rest
      nor the once a visit rule applies to being asked */
  const askLive = useCallback(
    (again?: LiveName) => {
      if (liveRef.current || !(lock.unlocked || again)) {
        return;
      }
      clearCards();
      playLive(again ?? livePick(), true);
    },
    [clearCards, playLive, lock.unlocked]
  );

  useNewYear({ status, leaving, liveRef, playLive, clearCards, setToast });

  /** A new name in the book: the chime, and a little confetti */
  const signed = useCallback(() => {
    audio.current?.unlock();
    handle.current?.celebrate();
  }, []);

  const stepBack = selected ? putBack : onClose;
  useEscape(live ? skipLive : stepBack);
  useEffect(() => {
    busyRef.current = Boolean(selected) || done;
  }, [selected, done]);

  const startOver = () => {
    foundRef.current = [];
    setFound([]);
    setDone(false);
    putBack();
    handle.current?.redraw();
    clearFound();
  };

  /** The whole room back to how a first visit finds it: nothing found, no
      figures, no secrets, no events seen and the ask locked. What is saved
      goes first, then the room is built again from nothing. */
  const resetAll = () => {
    clearProgress();
    liveForget();
    // And the three achievements only the room gives out
    forgetEggs(["collector", "secrets", "witness"]);
    foundRef.current = [];
    setFound([]);
    forgetFigures();
    forgetSecrets();
    forgetLive();
    lock.lockAgain();
    clearCards();
    setHover(null);
    setTouched(false);
    setToast({ key: Date.now(), title: "Everything is back in hiding" });
    setStatus("loading");
    setRound((n) => n + 1);
  };

  const toggleSound = () => {
    setSound((on) => {
      saveSound(!on);
      return !on;
    });
  };

  const toggleLights = () => {
    const next = !lights;
    setLights(next);
    setTouched(true);
    audio.current?.play(next ? "lightSwitch" : "lightSwitchOff");
  };

  const current = items.find((i) => i.id === selected);
  const missing = items.filter((i) => !found.includes(i.id));
  const next = () => {
    const at = items.findIndex((i) => i.id === selected);
    const after = [...items.slice(at + 1), ...items.slice(0, at + 1)];
    const target = after.find((i) => !found.includes(i.id)) ?? after[0];
    if (target) {
      pick(target.id);
    }
  };
  const tagText = tagFor(items, hover);

  return (
    <div
      className="u26-room"
      data-book={selected === "guestbook"}
      data-festive={festive}
      data-live={live?.name}
      data-live-step={live?.step}
      data-site-sounds="off"
      data-status={status}
      ref={stage}
      tabIndex={-1}
    >
      <div aria-hidden="true" className="u26-room-sky" />
      <canvas
        aria-label="A small model of my room. Drag to look around, and press things to pick them up."
        className="u26-room-canvas"
        ref={canvas}
        role="img"
      />
      <p
        aria-hidden="true"
        className="u26-tag u26-tag--paper u26-room-label"
        data-on={Boolean(tagText)}
        ref={label}
      >
        {tagText}
      </p>

      <header className="u26-room-bar">
        <div className="u26-room-bar-left">
          <button
            className="u26-home u26-room-back"
            onClick={onClose}
            type="button"
          >
            <span aria-hidden="true">←</span> Back
            <span className="u26-room-back-more">to the Wrapped</span>
          </button>
          {status === "ready" ? (
            <LiveAsk
              onAsk={askLive}
              parts={lock.parts}
              progress={lock.progress}
              unlocked={lock.unlocked}
            />
          ) : null}
        </div>
        {status === "failed" ? null : (
          <Meter
            events={liveSeenList}
            figures={figures.length}
            found={found.length}
            lights={lights}
            onLights={toggleLights}
            onReplay={askLive}
            onReset={status === "ready" && !live ? resetAll : undefined}
            onSound={toggleSound}
            secrets={secrets}
            sound={sound}
            total={items.length}
            unlocked={lock.unlocked}
          />
        )}
      </header>

      <Standby items={items} quiet={arrival === "mini"} status={status} />

      {toast ? <ToastNote key={toast.key} toast={toast} /> : null}

      {live ? <LiveCover call={call} live={live} onSkip={skipLive} /> : null}

      {status === "ready" ? (
        <>
          {touched || found.length > 0 ? null : <Hint />}

          {current ? (
            <Card
              cardRef={card}
              fresh={fresh === current.id}
              item={current}
              key={current.id}
              nextLabel={missing.length > 0 ? "Find the next one" : "Next"}
              onClose={putBack}
              onNext={next}
            />
          ) : null}

          {selected === "guestbook" ? (
            <GuestbookBar
              handle={handle}
              now={book}
              onClose={putBack}
              onSigned={signed}
            />
          ) : null}
          {selected === "stats" ? (
            <StatsCard
              cardRef={card}
              mine={secrets}
              onClose={putBack}
              stats={stats}
            />
          ) : null}

          {done && !selected ? (
            <Done
              onClose={onClose}
              onRestart={startOver}
              total={items.length}
            />
          ) : null}

          <Tray found={found} items={items} onPick={pick} selected={selected} />
        </>
      ) : null}
    </div>
  );
}
