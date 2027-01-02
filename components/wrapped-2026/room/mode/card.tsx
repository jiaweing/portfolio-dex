"use client";

import { type RefObject, useRef, useState } from "react";
import { isThirdParty } from "@/lib/links";
import type { Vars } from "../../parts";
import type { RoomItem } from "../items";
import { GLYPH_STROKE, GlyphPin } from "./glyphs";
import { useCardFocus } from "./use-card-focus";

export function Card({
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
  useCardFocus(cardRef, item.id);
  const outside = item.href ? isThirdParty(item.href) : false;
  return (
    <aside
      aria-labelledby="u26-room-card-title"
      className={`u26-card u26-room-card ${item.tier === "Legendary" ? "u26-room-card--foil" : ""}`}
      data-fresh={fresh}
      ref={cardRef}
      style={vars}
      tabIndex={-1}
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
            <path
              {...GLYPH_STROKE}
              d="M6 6 L18 18 M18 6 L6 18"
              strokeWidth="3"
            />
          </svg>
        </button>
      </div>
      <div className="u26-room-card-head">
        <GlyphPin id={item.id} />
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

/** The card for finding every last thing. Starting over takes the finds away
    for good, so it asks first. */
export function Done({
  total,
  onClose,
  onRestart,
}: {
  total: number;
  onClose: () => void;
  onRestart: () => void;
}) {
  const card = useRef<HTMLElement>(null);
  const [asking, setAsking] = useState(false);
  // The question takes the keyboard again, so it is read out too
  useCardFocus(card, asking ? "asking" : "done");

  if (asking) {
    return (
      <aside
        aria-labelledby="u26-room-done-title"
        className="u26-card u26-room-card u26-room-done"
        ref={card}
        tabIndex={-1}
      >
        <h2 className="u26-display" id="u26-room-done-title">
          Start over?
        </h2>
        <p>
          All {total} finds go back into hiding. Your little figures, secrets
          and achievements stay.
        </p>
        <div className="u26-room-card-foot">
          <button
            className="u26-btn u26-btn--foil"
            onClick={() => setAsking(false)}
            type="button"
          >
            Keep my finds
          </button>
          <button
            className="u26-btn"
            onClick={(e) => {
              // The second half of a double press is not an answer
              if (e.detail < 2) {
                onRestart();
              }
            }}
            type="button"
          >
            Start over
          </button>
        </div>
      </aside>
    );
  }

  return (
    <aside
      aria-labelledby="u26-room-done-title"
      className="u26-card u26-room-card u26-room-done"
      ref={card}
      tabIndex={-1}
    >
      <p className="u26-tag u26-tag--foil">Room cleared</p>
      <h2 className="u26-display" id="u26-room-done-title">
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
        <button
          className="u26-btn"
          onClick={() => setAsking(true)}
          type="button"
        >
          Start over
        </button>
      </div>
    </aside>
  );
}
