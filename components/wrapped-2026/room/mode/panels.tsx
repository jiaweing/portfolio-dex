"use client";

import type { Vars } from "../../parts";
import type { RoomItem } from "../items";
import { Glyph } from "./glyphs";
import type { Status } from "./state";

/** Everything in the room as a plain list, for when it cannot be drawn */
export function Plain({ items }: { items: RoomItem[] }) {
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
export function Tray({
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
export function Hint() {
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

/** What shows in place of the room while it loads, or if it cannot load */
export function Standby({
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
