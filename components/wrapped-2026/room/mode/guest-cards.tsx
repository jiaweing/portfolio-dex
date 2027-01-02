"use client";

import "../styles/guest.css";
import { type RefObject, useEffect, useRef, useState } from "react";
import { COLORS, INK, type InkColor } from "@/components/arc/signature-pad/ink";
import { inkBounds } from "@/components/arc/signature-pad/signature-export";
import { strokePath } from "@/components/arc/signature-pad/stroke-outline";
import { readOwned, writeOwned } from "@/components/guestbook/owned";
import { nf } from "@/lib/format";
import type { GuestbookEntry } from "@/lib/guestbook";
import type { Vars } from "../../parts";
import type { BookNow } from "../book-pages";
import { feedSigned, feedSignedElsewhere, guestFeed } from "../guest-feed";
import type { RoomHandle } from "../scene/core/types";
import { SECRETS, type SecretId } from "../secrets";
import type { RoomStats } from "../stat-ids";
import { GLYPH_STROKE } from "./glyphs";
import { useCardFocus } from "./use-card-focus";

/* What goes with the corner by the door. The guestbook is read and signed
   in the room itself, on the book in the visitor's hands, so all it needs
   here is a strip of controls under it: turn the pages, pick up the pen,
   put the book down. The visitor picks the spot by tapping the page, as on
   /guestbook. The live screen has a card, with everyone's numbers. */

function CardTop({
  tag,
  kicker,
  onClose,
}: {
  tag: string;
  kicker: string;
  onClose: () => void;
}) {
  return (
    <div className="u26-room-card-top">
      <span className="u26-tag">{tag}</span>
      <span className="u26-kicker u26-dim">{kicker}</span>
      <button
        aria-label="Close"
        className="u26-room-x"
        onClick={onClose}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path {...GLYPH_STROKE} d="M6 6 L18 18 M18 6 L6 18" strokeWidth="3" />
        </svg>
      </button>
    </div>
  );
}

function CardHead({
  thing,
  title,
  glyph,
}: {
  thing: string;
  title: string;
  glyph: string;
}) {
  return (
    <div className="u26-room-card-head">
      <span aria-hidden="true" className="u26-room-pin">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path {...GLYPH_STROKE} d={glyph} />
        </svg>
      </span>
      <div>
        <p className="u26-hand u26-room-thing">{thing}</p>
        <h2 className="u26-display u26-room-title" id="u26-room-card-title">
          {title}
        </h2>
      </div>
    </div>
  );
}

const BARS = "M4.5 20 V12 M9.5 20 V6 M14.5 20 V9 M19.5 20 V3 M3 20 H21";
const BACK = "M15 5 L8 12 L15 19";
const ON = "M9 5 L16 12 L9 19";
const CROSS = "M6 6 L18 18 M18 6 L6 18";

function Round({
  label,
  glyph,
  disabled = false,
  onClick,
}: {
  label: string;
  glyph: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      aria-label={label}
      className="u26-room-x"
      disabled={disabled}
      onClick={onClick}
      type="button"
    >
      <svg aria-hidden="true" viewBox="0 0 24 24">
        <path {...GLYPH_STROKE} d={glyph} strokeWidth="3" />
      </svg>
    </button>
  );
}

/** Which pages are in view, in words */
const where = (now: BookNow) =>
  now.span === 2
    ? `Pages ${now.page} and ${now.page + 1} of ${now.pages}`
    : `Page ${now.page} of ${now.pages}`;

/** Sends the signature at the spot picked, the way the guestbook page does */
async function send(room: RoomHandle, name: string) {
  const strokes = room.book.strokes();
  const spot = room.book.spot();
  if (!spot) {
    return { status: 400, error: "Pick a spot on a page first" };
  }
  // Stored signatures are cropped to the ink, as on the guestbook page
  const box = inkBounds(strokes, 12);
  const res = await fetch("/api/guestbook", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name,
      paths: strokes
        .map((s) => ({ d: strokePath(s), color: s.color }))
        .filter((p) => p.d.length > 0),
      viewBox: [box.x, box.y, box.width, box.height],
      // The spot they picked, and the page it is on
      ...spot,
    }),
  });
  const data = (await res.json().catch(() => ({}))) as {
    entry?: GuestbookEntry;
    token?: string;
    error?: string;
  };
  return { status: res.status, ...data };
}

export function GuestbookBar({
  now,
  handle,
  onSigned,
  onClose,
}: {
  /** What the book in the room says it is showing: null until it has */
  now: BookNow | null;
  handle: RefObject<RoomHandle | null>;
  onSigned: () => void;
  onClose: () => void;
}) {
  const [name, setName] = useState("");
  const [ink, setInk] = useState<InkColor>("black");
  const [saving, setSaving] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const strip = useRef<HTMLDivElement>(null);
  const signing = Boolean(now?.signing);
  const placing = Boolean(now?.placing);

  // Picked up: the signatures fresh from the guestbook, so one moved on
  // /guestbook is where it was put
  useEffect(() => {
    guestFeed.want?.();
  }, []);

  // The book is held up clear of this strip, however tall it is
  useEffect(() => {
    const el = strip.current;
    if (!el) {
      return;
    }
    const measure = () => {
      const stage = el.offsetParent;
      if (stage) {
        handle.current?.book.setClear(stage.clientHeight - el.offsetTop);
      }
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(el);
    window.addEventListener("resize", measure);
    return () => {
      sizes.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [handle]);

  // The arrow keys turn the pages, unless they are moving through the name
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || signing) {
        return;
      }
      if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
        e.preventDefault();
        handle.current?.book.flip(e.key === "ArrowRight" ? 1 : -1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [handle, signing]);

  const pickUp = (on: boolean) => {
    setNote(null);
    if (!on) {
      setName("");
    }
    handle.current?.book.sign(on);
  };

  const submit = async () => {
    const room = handle.current;
    if (!(room && now?.strokes)) {
      return;
    }
    setSaving(true);
    setNote(null);
    try {
      const sent = await send(room, name);
      if (sent.entry && sent.token) {
        // The guestbook page knows it is yours, so you can move it there
        writeOwned({ ...readOwned(), [sent.entry.id]: sent.token });
        feedSigned(sent.entry);
        room.book.sign(false);
        room.redraw();
        setName("");
        setNote("Signed. Drag yours to move it.");
        onSigned();
      } else if (sent.status === 409 && sent.error?.includes("already")) {
        // Signed before, from a browser that kept the key to it
        feedSignedElsewhere();
        room.redraw();
        setNote("You have already signed this book.");
      } else {
        setNote(sent.error ?? "Could not save your signature");
      }
    } catch {
      setNote("Could not save your signature");
    } finally {
      setSaving(false);
    }
  };

  const vars: Vars = { "--accent": "var(--pink)" };
  /** What to do next, in a line over the strip */
  const hint = () => {
    if (placing) {
      return "Tap any spot on any page to sign there.";
    }
    if (signing && !now?.strokes) {
      return "Sign here, with your mouse or your finger";
    }
    if (!signing && now?.movable) {
      return "You've signed. Drag yours to move it.";
    }
    return null;
  };
  const line = note ?? hint();
  return (
    <div
      aria-label="The guestbook"
      className="u26-room-book"
      ref={strip}
      role="group"
      style={vars}
    >
      {line ? (
        <p className="u26-tag u26-tag--paper u26-room-book-note" role="status">
          {line}
        </p>
      ) : null}
      {signing ? (
        <div className="u26-card u26-room-book-strip">
          <input
            aria-label="Your name (optional)"
            className="u26-room-input u26-room-book-name"
            maxLength={40}
            onChange={(e) => {
              setName(e.target.value);
              handle.current?.book.name(e.target.value);
            }}
            placeholder="Your name (optional)"
            value={name}
          />
          <div className="u26-room-book-inks">
            {COLORS.map((color) => (
              <button
                aria-label={INK[color].label}
                aria-pressed={ink === color}
                key={color}
                onClick={() => {
                  setInk(color);
                  handle.current?.book.ink(color);
                }}
                style={{ "--dot": INK[color].export } as Vars}
                type="button"
              />
            ))}
          </div>
          <button
            className="u26-btn"
            disabled={!now?.strokes}
            onClick={() => handle.current?.book.undo()}
            type="button"
          >
            Undo
          </button>
          <button
            className="u26-btn u26-btn--accent"
            disabled={!now?.strokes || saving}
            onClick={submit}
            type="button"
          >
            {saving ? "Signing..." : "Sign the book"}
          </button>
          <button
            className="u26-btn"
            onClick={() => pickUp(false)}
            type="button"
          >
            Not now
          </button>
        </div>
      ) : (
        <div className="u26-card u26-room-book-strip">
          <Round
            disabled={!now?.canPrev}
            glyph={BACK}
            label="Turn back a page"
            onClick={() => handle.current?.book.flip(-1)}
          />
          <p className="u26-room-book-where">
            {now ? where(now) : "Opening the book..."}
          </p>
          <Round
            disabled={!now?.canNext}
            glyph={ON}
            label="Turn the page"
            onClick={() => handle.current?.book.flip(1)}
          />
          {now?.mine ? <span className="u26-tag">You signed</span> : null}
          {placing ? (
            <>
              <button
                className="u26-btn u26-btn--accent"
                onClick={() => handle.current?.book.pickForMe()}
                type="button"
              >
                Pick a spot for me
              </button>
              <button
                className="u26-btn"
                onClick={() => pickUp(false)}
                type="button"
              >
                Cancel
              </button>
            </>
          ) : null}
          {now?.ready && !now.mine && !placing ? (
            <button
              className="u26-btn u26-btn--accent"
              onClick={() => pickUp(true)}
              type="button"
            >
              Sign the book
            </button>
          ) : null}
          <a className="u26-btn u26-room-book-wall" href="/#guestbook">
            The wall <span aria-hidden="true">→</span>
          </a>
          <Round glyph={CROSS} label="Put the book down" onClick={onClose} />
        </div>
      )}
    </div>
  );
}

export function StatsCard({
  stats,
  mine,
  onClose,
  cardRef,
}: {
  stats: RoomStats | null;
  /** The secrets this visitor found: the rest keep their names hidden */
  mine: SecretId[];
  onClose: () => void;
  cardRef: RefObject<HTMLElement | null>;
}) {
  const vars: Vars = { "--accent": "var(--cyan)" };
  useCardFocus(cardRef, "stats");
  const rows: [number, string][] = stats
    ? [
        [stats.finds, "finds picked up"],
        [stats.cleared, "cleared the room"],
        [stats.figures, "figures found"],
        [stats.collectors, "found all ten"],
        [stats.signatures, "signed the book"],
      ]
    : [];
  return (
    <aside
      aria-labelledby="u26-room-card-title"
      className="u26-card u26-room-card u26-room-guest"
      ref={cardRef}
      style={vars}
      tabIndex={-1}
    >
      <CardTop kicker="Everyone, everywhere" onClose={onClose} tag="Live" />
      <CardHead
        glyph={BARS}
        thing="The live screen"
        title={
          stats
            ? `${nf.format(stats.visitors)} ${stats.visitors === 1 ? "visitor" : "visitors"} so far`
            : "Tuning in..."
        }
      />
      {stats ? (
        <>
          <dl className="u26-room-stats">
            {rows.map(([value, label]) => (
              <div key={label}>
                <dd className="u26-num">{nf.format(value)}</dd>
                <dt>{label}</dt>
              </div>
            ))}
          </dl>
          <ul className="u26-room-secret-counts">
            {SECRETS.map((s) => (
              <li key={s.id}>
                <span>{mine.includes(s.id) ? s.name : "A secret"}</span>
                <span className="u26-num">
                  {nf.format(stats.secrets[s.id] ?? 0)}
                </span>
              </li>
            ))}
          </ul>
          <p className="u26-room-body u26-dim">
            How many people found each secret. Counted once per browser, and
            nobody's name is kept.
          </p>
        </>
      ) : (
        <p className="u26-room-body u26-dim">The numbers are on their way.</p>
      )}
    </aside>
  );
}
