"use client";

import "./room.css";
import {
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { findEgg } from "@/lib/easter-eggs";
import type { Vars } from "../parts";
import type { WrappedData } from "../types";
import { FIGURE_COUNT, FIGURE_IDS } from "./figure-ids";
import { type RoomItem, roomItems } from "./items";
import {
  LIVE_CHANCE,
  LIVE_COPY,
  LIVE_LATEST_MS,
  LIVE_QUIET_MS,
  type LiveName,
  type LiveStep,
  liveForced,
  liveMarkPlayed,
  liveMarkSeen,
  liveNextRoll,
  livePick,
  liveRested,
  liveSeen,
  liveVisit,
} from "./live";
import type { Arrival } from "./mini-bridge";
import { duckMusic } from "./music/bus";
import { MusicToggle } from "./music-toggle";
import type { RoomHandle } from "./scene";
import { createSound, type Sound } from "./scene/sound";
import { isFestive } from "./season";

/* The room's interface: the way out, the counter, the tray of finds, the
   card for whatever was just picked up, and the canvas the scene draws on.
   The scene itself (and three.js) is fetched here, once the room is open. */

type Status = "loading" | "ready" | "failed";

const STORE = "u26-room-found";

// The things that only play, and what their tags say
const TOYS: Record<string, string> = {
  pc: "The PC",
  fan: "The desk fan",
  bigFan: "The big fan",
  smallFan: "The little fan",
  aircon: "The aircon",
  lamp: "The light stick",
  hub: "The Nest Hub",
  console: "The Switch",
  speaker: "The Nest Mini",
  camera: "The camera",
  pocket: "The Pocket 3",
  yellow: "The red panda plush",
  guest: "The other chair",
  plush: "The plush pile",
  neon: "The neon",
  tree: "The tree",
  curtains: "The curtains",
};
const STORE_SOUND = "u26-room-sound";
const STORE_FIGURES = "u26-room-figures";

function readFigures() {
  try {
    const saved = JSON.parse(
      window.localStorage.getItem(STORE_FIGURES) ?? "[]"
    );
    const valid = new Set<string>(FIGURE_IDS);
    return Array.isArray(saved)
      ? saved.filter((id): id is string => valid.has(id))
      : [];
  } catch {
    return [];
  }
}

/** A tiny head: the fringe and the round glasses */
function FigureFace() {
  return (
    <svg aria-hidden="true" className="u26-room-figface" viewBox="0 0 24 24">
      <rect fill="var(--skin)" height="15" rx="5" width="17" x="3.5" y="6" />
      <path
        d="M3 11 C3 4 7 2.5 12 2.5 S21 4 21 11 L18.5 9 L16 10.5 L13.5 8.5 L11 10.5 L8.5 8.5 L6 10.5Z"
        fill="currentColor"
      />
      <g fill="none" stroke="currentColor" strokeWidth="1.3">
        <circle cx="8.6" cy="14" r="2.6" />
        <circle cx="15.4" cy="14" r="2.6" />
        <path d="M11.2 13.6 H12.8" />
      </g>
      <path
        d="M10 18 Q12 19.6 14 18"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeWidth="1.2"
      />
    </svg>
  );
}

interface Toast {
  key: number;
  title: string;
  body?: string;
  /** The last one: an achievement, not just a count */
  big?: boolean;
  /** News of a live event, so no little face beside it */
  live?: boolean;
  /** How long it stays up, when not the usual */
  hold?: number;
}

/** A live event in progress, and how far along it is */
interface LiveNow {
  name: LiveName;
  step: "warn" | "body" | "outro";
  /** The visitor asked for it, so the card does not say they waited */
  asked: boolean;
}

/** The room's music steps back for an event, a little longer than any lasts */
const LIVE_DUCK = { level: 0.4, ms: 34_000 };

function ToastNote({ toast }: { toast: Toast }) {
  return (
    <output
      className={`u26-room-toast ${toast.big ? "u26-room-toast--big" : ""}`}
    >
      {toast.big ? (
        <span className="u26-tag u26-room-toast-tag">Achievement unlocked</span>
      ) : null}
      {toast.live && !toast.big ? (
        <i aria-hidden="true" className="u26-room-live-dot" />
      ) : null}
      {toast.big || toast.live ? null : <FigureFace />}
      <span className="u26-room-toast-title">{toast.title}</span>
      {toast.body ? (
        <span className="u26-room-toast-body">{toast.body}</span>
      ) : null}
    </output>
  );
}

/** Over the room while a live event has it: one big button that skips
    it, its name, and how to skip */
function LiveCover({ live, onSkip }: { live: LiveNow; onSkip: () => void }) {
  return (
    <>
      <button
        aria-label="Skip the live event"
        className="u26-room-live-veil"
        onClick={onSkip}
        type="button"
      />
      {live.step === "body" ? (
        <>
          <p className="u26-room-live-cap">
            <i aria-hidden="true" className="u26-room-live-dot" />
            <span>Live</span>
            <b>{LIVE_COPY[live.name].title}</b>
          </p>
          <p className="u26-hand u26-room-live-skip">
            <span className="u26-room-hint-mouse">
              click anywhere or press Esc to skip
            </span>
            <span className="u26-room-hint-touch">tap anywhere to skip</span>
          </p>
        </>
      ) : null}
    </>
  );
}

/** The way to ask for a live event: a paper pill under the way out, with a
    die on it, since which of them comes is down to chance */
function LiveAsk({ onAsk }: { onAsk: () => void }) {
  return (
    <button
      className="u26-room-ask"
      onClick={onAsk}
      title="Set off one of the room's live events"
      type="button"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <rect
          fill="none"
          height="17"
          rx="4.5"
          stroke="currentColor"
          strokeWidth="2.4"
          transform="rotate(-9 12 12)"
          width="17"
          x="3.5"
          y="3.5"
        />
        <g fill="currentColor" transform="rotate(-9 12 12)">
          <circle cx="8.4" cy="8.4" r="1.5" />
          <circle cx="15.6" cy="8.4" r="1.5" />
          <circle cx="12" cy="12" r="1.5" />
          <circle cx="8.4" cy="15.6" r="1.5" />
          <circle cx="15.6" cy="15.6" r="1.5" />
        </g>
      </svg>
      <span>Make something happen</span>
    </button>
  );
}

/** ?figures=all shows where every figure hides, for checking them */
const revealFigures = () =>
  new URLSearchParams(window.location.search).get("figures") === "all";

const line = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2.2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

// One small drawing for each find, by its id
const GLYPHS: Record<string, ReactNode> = {
  mail: (
    <>
      <rect {...line} height="14" rx="2" width="20" x="2" y="5" />
      <path {...line} d="M2.5 6.5 L12 13.5 L21.5 6.5" />
    </>
  ),
  diploma: (
    <>
      <path d="M1.5 9.5 L12 5 L22.5 9.5 L12 14Z" fill="currentColor" />
      <path {...line} d="M6.5 13 V17 C6.5 19.6 17.5 19.6 17.5 17 V13" />
      <path {...line} d="M22 9.5 V15.5" />
    </>
  ),
  phone: (
    <>
      <rect {...line} height="19" rx="3" width="11.5" x="6.25" y="2.5" />
      <path {...line} d="M9 12 l2.2 2.2 l4 -4.6" />
    </>
  ),
  chair: (
    <>
      <path
        {...line}
        d="M3.5 17.5 L2.5 7.5 L8 11.5 L12 5 L16 11.5 L21.5 7.5 L20.5 17.5Z"
      />
      <path {...line} d="M4.5 20.5 H19.5" />
    </>
  ),
  light: (
    <>
      <circle cx="12" cy="12" fill="currentColor" r="3.2" />
      <path {...line} d="M7.2 7.2 a6.8 6.8 0 0 0 0 9.6" />
      <path {...line} d="M16.8 7.2 a6.8 6.8 0 0 1 0 9.6" />
      <path {...line} d="M3.8 4 a11.4 11.4 0 0 0 0 16" />
      <path {...line} d="M20.2 4 a11.4 11.4 0 0 1 0 16" />
    </>
  ),
  cup: (
    <>
      <path {...line} d="M7 3.5 H17 V9 a5 5 0 0 1 -10 0Z" />
      <path {...line} d="M7 5.5 H3.5 V7 a3.5 3.5 0 0 0 3.5 3.5" />
      <path {...line} d="M17 5.5 H20.5 V7 a3.5 3.5 0 0 1 -3.5 3.5" />
      <path {...line} d="M12 14 V17.5 M7.5 20.5 H16.5 M9 17.5 H15" />
    </>
  ),
  plaque: (
    <>
      <path
        {...line}
        d="M12 2.5 L20 5.5 V11.5 C20 16.5 16.5 20 12 21.5 C7.5 20 4 16.5 4 11.5 V5.5Z"
      />
      <path {...line} d="M8.5 11.8 l2.5 2.5 l4.5 -5" />
    </>
  ),
  medal: (
    <>
      <path {...line} d="M8 2.5 L12 10 L16 2.5" />
      <circle {...line} cx="12" cy="15.5" r="5.5" />
      <circle cx="12" cy="15.5" fill="currentColor" r="1.8" />
    </>
  ),
  bed: (
    <>
      <path {...line} d="M2.5 19.5 V5.5 M2.5 16 H21.5 V19.5" />
      <path {...line} d="M2.5 12 H16.5 a5 5 0 0 1 5 4" />
      <rect {...line} height="3.6" rx="1.8" width="6" x="5" y="8" />
    </>
  ),
  crate: (
    <>
      <path {...line} d="M3 8 L12 3.5 L21 8 V16.5 L12 21 L3 16.5Z" />
      <path {...line} d="M3 8 L12 12.5 L21 8 M12 12.5 V21" />
    </>
  ),
  monitors: (
    <>
      <rect fill="currentColor" height="5" rx="1" width="5" x="3" y="3" />
      <rect {...line} height="4.4" rx="1" width="4.4" x="9.8" y="3.3" />
      <rect fill="currentColor" height="5" rx="1" width="5" x="16" y="3" />
      <rect {...line} height="4.4" rx="1" width="4.4" x="3.3" y="9.8" />
      <rect fill="currentColor" height="5" rx="1" width="5" x="9.5" y="9.5" />
      <rect fill="currentColor" height="5" rx="1" width="5" x="16" y="9.5" />
      <rect fill="currentColor" height="5" rx="1" width="5" x="3" y="16" />
      <rect {...line} height="4.4" rx="1" width="4.4" x="9.8" y="16.3" />
      <rect {...line} height="4.4" rx="1" width="4.4" x="16.3" y="16.3" />
    </>
  ),
  drawers: (
    <>
      <rect {...line} height="18" rx="2" width="17" x="3.5" y="3" />
      <path {...line} d="M3.5 9 H20.5 M3.5 15 H20.5" />
      <path {...line} d="M10 6 H14 M10 12 H14 M10 18 H14" />
    </>
  ),
  posts: (
    <path {...line} d="M4.5 20 V13 M9.5 20 V4 M14.5 20 V10 M19.5 20 V15" />
  ),
  tv: (
    <>
      <rect {...line} height="12" rx="2" width="19" x="2.5" y="7.5" />
      <path {...line} d="M8 2.5 L12 7 L16 2.5" />
    </>
  ),
};

function Glyph({ id }: { id: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      {GLYPHS[id]}
    </svg>
  );
}

function readFound(valid: Set<string>) {
  try {
    const saved = JSON.parse(window.localStorage.getItem(STORE) ?? "[]");
    return Array.isArray(saved)
      ? saved.filter((id): id is string => valid.has(id))
      : [];
  } catch {
    return [];
  }
}

function Card({
  item,
  fresh,
  onClose,
  onNext,
  nextLabel,
  cardRef,
}: {
  item: RoomItem;
  fresh: boolean;
  onClose: () => void;
  onNext: () => void;
  nextLabel: string;
  cardRef: RefObject<HTMLElement | null>;
}) {
  const vars: Vars = { "--accent": item.ink };
  const outside = item.href?.startsWith("http");
  return (
    <aside
      aria-labelledby="u26-room-card-title"
      className={`u26-card u26-room-card ${item.tier === "Legendary" ? "u26-room-card--foil" : ""}`}
      data-fresh={fresh}
      ref={cardRef}
      style={vars}
    >
      <div className="u26-room-card-top">
        <span className="u26-tag">{item.tier}</span>
        <span className="u26-kicker u26-dim">{item.kicker}</span>
        <button
          aria-label="Put it back"
          className="u26-room-x"
          onClick={onClose}
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path {...line} d="M6 6 L18 18 M18 6 L6 18" strokeWidth="3" />
          </svg>
        </button>
      </div>
      <div className="u26-room-card-head">
        <span aria-hidden="true" className="u26-room-pin">
          <Glyph id={item.id} />
        </span>
        <div>
          <p className="u26-hand u26-room-thing">{item.thing}</p>
          <h2 className="u26-display u26-room-title" id="u26-room-card-title">
            {item.title}
          </h2>
        </div>
      </div>
      <p className="u26-room-body">{item.body}</p>
      {item.stats.length > 0 ? (
        <dl className="u26-room-stats">
          {item.stats.map((stat) => (
            <div key={stat.label}>
              <dd className="u26-num">{stat.value}</dd>
              <dt>{stat.label}</dt>
            </div>
          ))}
        </dl>
      ) : null}
      <div className="u26-room-card-foot">
        {item.href ? (
          <a
            className="u26-btn u26-btn--accent"
            href={item.href}
            rel={outside ? "noopener noreferrer" : undefined}
            target={outside ? "_blank" : undefined}
          >
            {item.go} <span aria-hidden="true">{outside ? "↗" : "→"}</span>
          </a>
        ) : null}
        <button className="u26-btn" onClick={onNext} type="button">
          {nextLabel} <span aria-hidden="true">→</span>
        </button>
      </div>
      {fresh ? (
        <span aria-hidden="true" className="u26-room-stamp">
          Unlocked
        </span>
      ) : null}
    </aside>
  );
}

function Meter({
  found,
  total,
  figures,
  sound,
  onSound,
}: {
  found: number;
  total: number;
  /** Little figures found; the count stays a secret until the first */
  figures: number;
  sound: boolean;
  onSound: () => void;
}) {
  const all = found === total && total > 0;
  const meter: Vars = { "--have": found / Math.max(1, total) };
  return (
    <div className="u26-room-bar-right">
      <p
        aria-live="polite"
        className={`u26-room-count ${all ? "u26-room-count--all" : ""}`}
        style={meter}
      >
        <span className="u26-num">
          {found}
          <small> / {total}</small>
        </span>
        <span className="u26-kicker">{all ? "all found" : "found"}</span>
        <i aria-hidden="true" />
      </p>
      {figures > 0 ? (
        <p
          className={`u26-room-figs ${figures >= FIGURE_COUNT ? "u26-room-figs--all" : ""}`}
        >
          <FigureFace />
          <span className="u26-num">
            {figures}
            <small> / {FIGURE_COUNT}</small>
          </span>
          <span className="sr-only">little figures found</span>
        </p>
      ) : null}
      <MusicToggle />
      <button
        aria-label={sound ? "Turn sound effects off" : "Turn sound effects on"}
        aria-pressed={sound}
        className="u26-room-sound"
        onClick={onSound}
        title={sound ? "Sound effects on" : "Sound effects off"}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M3.5 9.5 H7 L12 5 V19 L7 14.5 H3.5Z" fill="currentColor" />
          {sound ? (
            <path
              {...line}
              d="M15.5 9 a4.5 4.5 0 0 1 0 6 M18 6 a8.5 8.5 0 0 1 0 12"
            />
          ) : (
            <path {...line} d="M16 9.5 L21 14.5 M21 9.5 L16 14.5" />
          )}
        </svg>
      </button>
    </div>
  );
}

/** Everything in the room as a plain list, for when it cannot be drawn */
function Plain({ items }: { items: RoomItem[] }) {
  return (
    <div className="u26-room-plain">
      <p className="u26-tag">My room</p>
      <h2 className="u26-display">The room would not open here</h2>
      <p>
        This browser could not draw it in 3D, so here is everything that was
        inside.
      </p>
      <ul>
        {items.map((item) => {
          const vars: Vars = { "--accent": item.ink };
          return (
            <li className="u26-card" key={item.id} style={vars}>
              <span aria-hidden="true" className="u26-room-pin">
                <Glyph id={item.id} />
              </span>
              <div>
                <p className="u26-kicker u26-dim">{item.kicker}</p>
                <h3 className="u26-head">{item.title}</h3>
                <p>{item.body}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/** One slot for each find. A slot also takes you to its find. */
function Tray({
  items,
  found,
  selected,
  onPick,
}: {
  items: RoomItem[];
  found: string[];
  selected: string | null;
  onPick: (id: string) => void;
}) {
  return (
    <nav aria-label="What there is to find" className="u26-room-tray">
      <ol>
        {items.map((item, i) => {
          const have = found.includes(item.id);
          const vars: Vars = { "--accent": item.ink };
          return (
            <li key={item.id}>
              <button
                aria-current={selected === item.id}
                aria-label={
                  have
                    ? `${item.thing}: ${item.title}`
                    : `Find number ${i + 1}, not found yet. Press to be taken to it.`
                }
                className="u26-room-slot"
                data-have={have}
                data-item={item.id}
                onClick={() => onPick(item.id)}
                style={vars}
                title={have ? item.thing : "Not found yet"}
                type="button"
              >
                {have ? (
                  <Glyph id={item.id} />
                ) : (
                  <span aria-hidden="true">?</span>
                )}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

/** How to play, shown until the first thing is touched */
function Hint() {
  return (
    <p className="u26-hand u26-room-hint">
      <span className="u26-room-hint-mouse">
        drag to look around, scroll to zoom
      </span>
      <span className="u26-room-hint-touch">
        drag to look around, pinch to zoom
      </span>
      <b>then pick things up and see what you find</b>
    </p>
  );
}

/** The card for finding every last thing */
function Done({
  total,
  onClose,
  onRestart,
}: {
  total: number;
  onClose: () => void;
  onRestart: () => void;
}) {
  return (
    <div className="u26-card u26-room-card u26-room-done">
      <p className="u26-tag u26-tag--foil">Room cleared</p>
      <h2 className="u26-display">
        {total} of {total}
      </h2>
      <p>You found everything in here. That is the whole year.</p>
      <div className="u26-room-card-foot">
        <button
          className="u26-btn u26-btn--foil"
          onClick={onClose}
          type="button"
        >
          Back to the Wrapped
        </button>
        <button className="u26-btn" onClick={onRestart} type="button">
          Start over
        </button>
      </div>
    </div>
  );
}

/** Tell the camera how much of the screen the card covers */
function useCardInsets(
  handle: RefObject<RoomHandle | null>,
  card: RefObject<HTMLElement | null>,
  selected: string | null,
  ready: boolean
) {
  useEffect(() => {
    const room = handle.current;
    if (!(room && ready)) {
      return;
    }
    const measure = () => {
      const el = card.current;
      if (!(el && selected)) {
        room.setInsets(0, 0);
        return;
      }
      // Layout sizes, so the card's entrance does not skew the reading
      if (window.innerWidth >= 900) {
        room.setInsets(el.offsetLeft + el.offsetWidth, 0);
      } else {
        room.setInsets(0, Math.max(0, window.innerHeight - el.offsetTop));
      }
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [handle, card, selected, ready]);
}

/** Escape puts the card back first, then leaves the room */
function useEscape(act: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        act();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [act]);
}

/** What the tag over the pointer says */
function tagFor(items: RoomItem[], id: string | null) {
  if (!id) {
    return "";
  }
  return items.find((i) => i.id === id)?.thing ?? TOYS[id] ?? "";
}

/** What shows in place of the room while it loads, or if it cannot load */
function Standby({
  status,
  items,
  quiet,
}: {
  status: Status;
  items: RoomItem[];
  /** Flown in from the miniature: it is still on screen, so no veil */
  quiet: boolean;
}) {
  if (status === "loading") {
    if (quiet) {
      return null;
    }
    return (
      <output className="u26-room-veil">
        <span className="u26-hand">tidying up the room...</span>
      </output>
    );
  }
  return status === "failed" ? <Plain items={items} /> : null;
}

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
  const [touched, setTouched] = useState(false);
  const [done, setDone] = useState(false);
  const [festive, setFestive] = useState(false);
  const [figures, setFigures] = useState<string[]>([]);
  const [toast, setToast] = useState<Toast | null>(null);
  const [live, setLive] = useState<LiveNow | null>(null);
  const figuresRef = useRef<string[]>([]);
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
    const figs = readFigures();
    figuresRef.current = figs;
    setFigures(figs);
    setSound(window.localStorage.getItem(STORE_SOUND) !== "off");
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
      try {
        window.localStorage.setItem(STORE, JSON.stringify(next));
      } catch {
        // Private windows may refuse; the count still works for this visit
      }
      handle.current?.setFound(next);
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

  /** A hidden figure picked up: count it, keep it, and on the last one
      bring out the gold one */
  const collectFigure = useCallback((id: string) => {
    const have = figuresRef.current;
    if (have.includes(id)) {
      return;
    }
    const next = [...have, id];
    figuresRef.current = next;
    setFigures(next);
    setTouched(true);
    try {
      window.localStorage.setItem(STORE_FIGURES, JSON.stringify(next));
    } catch {
      // Private windows may refuse; the count still works for this visit
    }
    handle.current?.setFigures(next, true);
    if (next.length >= FIGURE_COUNT) {
      audio.current?.fanfare();
      handle.current?.celebrate();
      findEgg("collector");
      setToast({
        key: Date.now(),
        big: true,
        title: "Collector",
        body: `All ${FIGURE_COUNT} little figures found. The gold one is waiting on the drawers.`,
      });
    } else {
      audio.current?.unlock();
      setToast({
        key: Date.now(),
        title: `Figure ${next.length} of ${FIGURE_COUNT} found`,
      });
    }
  }, []);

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

  /* ---------- Live events ---------- */

  const showLive = useCallback((next: LiveNow | null) => {
    liveRef.current = next;
    setLive(next);
  }, []);

  /** It happened and they were there: the card, the egg and a souvenir */
  const awardLive = useCallback((name: LiveName, asked: boolean) => {
    handle.current?.setSouvenirs(liveMarkSeen(name));
    findEgg("witness");
    audio.current?.fanfare();
    setToast({
      key: Date.now(),
      big: true,
      hold: 7000,
      title: "You were there",
      body: asked ? LIVE_COPY[name].asked : LIVE_COPY[name].seen,
    });
  }, []);

  /** What the scene reports as an event goes along */
  const onLive = useCallback(
    (step: LiveStep, name: LiveName) => {
      const asked = liveRef.current?.asked ?? false;
      if (step === "end") {
        // Skipped before it began: nothing was seen, so nothing is won
        const began = liveRef.current?.step !== "warn";
        showLive(null);
        duckMusic(1, 0);
        if (began) {
          awardLive(name, asked);
        }
        return;
      }
      showLive({ name, step, asked });
      if (step === "body") {
        audio.current?.swell();
      }
    },
    [awardLive, showLive]
  );

  const calm = useRef(0);
  useEffect(() => () => window.clearTimeout(calm.current), []);

  const playLive = useCallback(
    (name: LiveName, asked = false) => {
      const room = handle.current;
      if (!room || liveRef.current || calm.current) {
        return;
      }
      liveVisit.played = true;
      audio.current?.omen();
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        // With motion turned off: no camera and no dipping lights, just word of it
        setToast({
          key: Date.now(),
          live: true,
          hold: 3800,
          title: "Something just happened",
          body: LIVE_COPY[name].calm,
        });
        calm.current = window.setTimeout(() => {
          calm.current = 0;
          awardLive(name, asked);
        }, 4000);
        return;
      }
      showLive({ name, step: "warn", asked });
      duckMusic(LIVE_DUCK.level, LIVE_DUCK.ms);
      setHover(null);
      setToast({
        key: Date.now(),
        live: true,
        hold: 3000,
        title: "Something's happening...",
      });
      room.playLive(name);
    },
    [awardLive, showLive]
  );

  /** Any press or Escape ends it, once it has properly begun */
  const skipLive = useCallback(() => {
    if (liveRef.current?.step === "body") {
      handle.current?.stopLive();
    }
  }, []);

  // When one happens. Only time spent looking at the room counts: the tab in
  // front and the room on screen. Nothing for three minutes, then the dice
  // every 30 to 60 seconds, so it lands somewhere between three and eight
  // minutes in. Once a visit, and not again for a day.
  useEffect(() => {
    const root = stage.current;
    if (!(root && status === "ready") || leaving) {
      return;
    }
    const forced = liveForced();
    if (forced) {
      if (liveVisit.played) {
        return;
      }
      const t = window.setTimeout(
        () => playLive(forced === "any" ? livePick() : forced),
        1500
      );
      return () => window.clearTimeout(t);
    }
    if (liveVisit.played || !liveRested()) {
      return;
    }
    let onScreen = true;
    const watch = new IntersectionObserver(([entry]) => {
      onScreen = entry?.isIntersecting ?? true;
    });
    watch.observe(root);
    let next =
      liveVisit.ms < LIVE_QUIET_MS
        ? LIVE_QUIET_MS
        : liveVisit.ms + liveNextRoll();
    const tick = window.setInterval(() => {
      if (
        liveVisit.played ||
        document.visibilityState !== "visible" ||
        !onScreen
      ) {
        return;
      }
      liveVisit.ms += 1000;
      if (liveVisit.ms < next) {
        return;
      }
      if (busyRef.current) {
        next = liveVisit.ms + 4000;
        return;
      }
      if (Math.random() < LIVE_CHANCE || liveVisit.ms >= LIVE_LATEST_MS) {
        liveMarkPlayed();
        playLive(livePick());
      } else {
        next = liveVisit.ms + liveNextRoll();
      }
    }, 1000);
    return () => {
      window.clearInterval(tick);
      watch.disconnect();
    };
  }, [status, leaving, playLive]);

  // Fetch three.js and the scene, then build the room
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
      import("./scene"),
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
  }, [data, collect, collectFigure, onLive]);

  // Follow the site's light and dark switch
  useEffect(() => {
    const html = document.documentElement;
    const sync = () => handle.current?.setDark(html.classList.contains("dark"));
    const watch = new MutationObserver(sync);
    watch.observe(html, { attributes: true, attributeFilter: ["class"] });
    return () => watch.disconnect();
  }, []);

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

  const putBack = useCallback(() => {
    setSelected(null);
    setFresh(null);
    handle.current?.select(null);
  }, []);

  /** The visitor asks for one: any card goes away first, and neither the
      day's rest nor the once a visit rule applies to being asked */
  const askLive = useCallback(() => {
    if (liveRef.current) {
      return;
    }
    putBack();
    playLive(livePick(), true);
  }, [putBack, playLive]);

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
    handle.current?.setFound([]);
    try {
      window.localStorage.removeItem(STORE);
    } catch {
      // Nothing was saved, so there is nothing to clear
    }
  };

  const toggleSound = () => {
    setSound((on) => {
      try {
        window.localStorage.setItem(STORE_SOUND, on ? "off" : "on");
      } catch {
        // The switch still works for this visit
      }
      return !on;
    });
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
      data-festive={festive}
      data-live={live?.name}
      data-live-step={live?.step}
      data-status={status}
      ref={stage}
      tabIndex={-1}
    >
      <div aria-hidden="true" className="u26-room-sky" />
      <div aria-hidden="true" className="u26-room-space" />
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
        <button
          className="u26-home u26-room-back"
          onClick={onClose}
          type="button"
        >
          <span aria-hidden="true">←</span> Back
          <span className="u26-room-back-more">to the Wrapped</span>
        </button>
        {status === "failed" ? null : (
          <Meter
            figures={figures.length}
            found={found.length}
            onSound={toggleSound}
            sound={sound}
            total={items.length}
          />
        )}
      </header>

      {status === "ready" && !(done && !current) ? (
        <LiveAsk onAsk={askLive} />
      ) : null}

      <Standby items={items} quiet={arrival === "mini"} status={status} />

      {toast ? <ToastNote key={toast.key} toast={toast} /> : null}

      {live ? <LiveCover live={live} onSkip={skipLive} /> : null}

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

          {done && !current ? (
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
