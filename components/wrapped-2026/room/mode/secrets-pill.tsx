"use client";

import { useEffect, useRef, useState } from "react";
import { SECRET_COUNT, SECRETS, type SecretId } from "../secrets";

/** How many of the room's secrets are out. It only shows once the first
    one is, and a press opens the list: what was found, and a riddle for
    each one that was not. */
export function SecretsPill({ found }: { found: SecretId[] }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const all = found.length >= SECRET_COUNT;

  useEffect(() => {
    if (!open) {
      return;
    }
    // Escape shuts the list, and only the list: the room hears it otherwise
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        e.preventDefault();
        setOpen(false);
      }
    };
    const onDown = (e: PointerEvent) => {
      if (!box.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    window.addEventListener("keydown", onKey, true);
    window.addEventListener("pointerdown", onDown, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      window.removeEventListener("pointerdown", onDown, true);
    };
  }, [open]);

  return (
    <div className="u26-room-secrets" ref={box}>
      <button
        aria-expanded={open}
        aria-label={`Secrets: ${found.length} of ${SECRET_COUNT} found. ${open ? "Hide" : "Show"} the list`}
        className={`u26-room-secrets-pill ${all ? "u26-room-secrets-pill--all" : ""}`}
        onClick={() => setOpen((on) => !on)}
        type="button"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path
            d="M12 2.6 L14.5 9.5 L21.4 12 L14.5 14.5 L12 21.4 L9.5 14.5 L2.6 12 L9.5 9.5Z"
            fill="currentColor"
          />
        </svg>
        <span className="u26-num">
          {found.length}
          <small> / {SECRET_COUNT}</small>
        </span>
      </button>
      {open ? (
        <div className="u26-room-secrets-list">
          <p className="u26-kicker">Secrets of the room</p>
          <ul>
            {SECRETS.map((secret) => {
              const have = found.includes(secret.id);
              return (
                <li data-found={have} key={secret.id}>
                  <b>{have ? secret.name : "? ? ?"}</b>
                  <span className={have ? undefined : "u26-hand"}>
                    {have ? secret.found : secret.hint}
                  </span>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
