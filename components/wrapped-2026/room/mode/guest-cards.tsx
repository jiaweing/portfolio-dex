"use client";

import "../styles/guest.css";
import dynamic from "next/dynamic";
import { type RefObject, useMemo, useState } from "react";
import type { InkStroke } from "@/components/arc/signature-pad/ink";
import { inkBounds } from "@/components/arc/signature-pad/signature-export";
import { strokePath } from "@/components/arc/signature-pad/stroke-outline";
import { INK_FILL, readOwned, writeOwned } from "@/components/guestbook/owned";
import { nf } from "@/lib/format";
import type { GuestbookEntry } from "@/lib/guestbook";
import { clamp } from "@/lib/math";
import type { Vars } from "../../parts";
import { SECRETS, type SecretId } from "../secrets";
import type { RoomStats } from "../stat-ids";
import { GLYPH_STROKE } from "./glyphs";

/* The cards for the corner by the door: the guestbook, which shows the
   newest signatures and takes a new one through the same API as the
   guestbook page, and the live screen, with everyone's numbers. */

// Only fetched once somebody actually goes to sign
const SignaturePad = dynamic(
  () =>
    import("@/components/arc/signature-pad/signature-pad").then(
      (m) => m.SignaturePad
    ),
  { ssr: false }
);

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

function Signature({ entry }: { entry: GuestbookEntry }) {
  return (
    <li>
      <svg
        aria-label={entry.name ? `Signed by ${entry.name}` : "A signature"}
        role="img"
        viewBox={entry.viewBox.join(" ")}
      >
        {entry.paths.map((p, i) => (
          <path d={p.d} fill={INK_FILL[p.color]} key={`${entry.id}-${i}`} />
        ))}
      </svg>
      {entry.name ? <span>{entry.name}</span> : null}
    </li>
  );
}

/** The newest few, or a word on why there are none */
function Signatures({ recent }: { recent: GuestbookEntry[] | null }) {
  if (recent === null) {
    return <p className="u26-room-body u26-dim">Opening the book...</p>;
  }
  if (recent.length === 0) {
    return (
      <p className="u26-room-body u26-dim">No signatures yet. Be the first.</p>
    );
  }
  return (
    <ul className="u26-room-sigs">
      {recent.slice(0, 6).map((entry) => (
        <Signature entry={entry} key={entry.id} />
      ))}
    </ul>
  );
}

const PEN ="M4 20 L8 19 L19 8 L16 5 L5 16Z M14 7 L17 10 M4 20 H20";
const BARS = "M4.5 20 V12 M9.5 20 V6 M14.5 20 V9 M19.5 20 V3 M3 20 H21";

export function GuestbookCard({
  recent,
  onSigned,
  onClose,
  cardRef,
}: {
  recent: GuestbookEntry[] | null;
  onSigned: () => void;
  onClose: () => void;
  cardRef: RefObject<HTMLElement | null>;
}) {
  const [signing, setSigning] = useState(false);
  const [strokes, setStrokes] = useState<InkStroke[]>([]);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [signed, setSigned] = useState(false);
  const vars: Vars = { "--accent": "var(--pink)" };
  const mine = useMemo(() => {
    const owned = readOwned();
    return (recent ?? []).some((e) => owned[e.id]);
  }, [recent]);

  const submit = async () => {
    if (!strokes.length) {
      return;
    }
    setSaving(true);
    setError(null);
    // Stored signatures are cropped to the ink, as on the guestbook page
    const box = inkBounds(strokes, 12);
    const jitter = () => (Math.random() - 0.5) * 0.3;
    try {
      const res = await fetch("/api/guestbook", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          paths: strokes
            .map((s) => ({ d: strokePath(s), color: s.color }))
            .filter((p) => p.d.length > 0),
          viewBox: [box.x, box.y, box.width, box.height],
          // Somewhere on the wall, clear of its edges
          x: clamp(0.5 + jitter(), 0.05, 0.95),
          y: clamp(0.15 + Math.random() * 0.7, 0.05, 0.95),
        }),
      });
      const data = (await res.json()) as {
        entry?: GuestbookEntry;
        token?: string;
        error?: string;
      };
      if (!(res.ok && data.entry && data.token)) {
        throw new Error(data.error ?? "Could not save your signature");
      }
      // The guestbook page knows it is yours, so you can move it there
      writeOwned({ ...readOwned(), [data.entry.id]: data.token });
      setSigned(true);
      setSigning(false);
      setStrokes([]);
      setName("");
      onSigned();
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not save your signature"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <aside
      aria-labelledby="u26-room-card-title"
      className="u26-card u26-room-card u26-room-guest"
      ref={cardRef}
      style={vars}
    >
      <CardTop kicker="For visitors" onClose={onClose} tag="Guestbook" />
      <CardHead
        glyph={PEN}
        thing="The guestbook"
        title={signing ? "Sign the wall" : "Who came by"}
      />
      {signing ? (
        <>
          <SignaturePad onChange={setStrokes} />
          <input
            aria-label="Your name (optional)"
            className="u26-room-input"
            maxLength={40}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your name (optional)"
            value={name}
          />
          {error ? <p className="u26-room-error">{error}</p> : null}
          <div className="u26-room-card-foot">
            <button
              className="u26-btn u26-btn--accent"
              disabled={!strokes.length || saving}
              onClick={submit}
              type="button"
            >
              {saving ? "Adding..." : "Add to the wall"}
            </button>
            <button
              className="u26-btn"
              onClick={() => setSigning(false)}
              type="button"
            >
              Not now
            </button>
          </div>
        </>
      ) : (
        <>
          <p className="u26-room-body">
            {signed
              ? "Signed. You are on the guestbook wall now, with everyone else."
              : "Leave your mark. It goes up on the guestbook wall with everyone else's."}
          </p>
          <Signatures recent={recent} />
          <div className="u26-room-card-foot">
            {mine || signed ? null : (
              <button
                className="u26-btn u26-btn--accent"
                onClick={() => setSigning(true)}
                type="button"
              >
                Sign it
              </button>
            )}
            <a className="u26-btn" href="/guestbook">
              The whole wall <span aria-hidden="true">→</span>
            </a>
          </div>
        </>
      )}
    </aside>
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
        <p className="u26-room-body u26-dim">
          The numbers are on their way.
        </p>
      )}
    </aside>
  );
}
