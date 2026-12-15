"use client";

import type { RefObject } from "react";
import { isThirdParty } from "@/lib/links";
import type { Vars } from "../../parts";
import type { RoomItem } from "../items";
import { GLYPH_STROKE, GlyphPin } from "./glyphs";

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
  const outside = item.href ? isThirdParty(item.href) : false;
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

/** The card for finding every last thing */
export function Done({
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
