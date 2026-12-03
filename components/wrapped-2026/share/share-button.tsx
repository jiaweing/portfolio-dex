"use client";

import { copied as copiedCue } from "@/components/site-sounds/cue";
import "./share.css";
import { Check, Download, Link2, Share2, X } from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import {
  FaLinkedinIn,
  FaTelegram,
  FaThreads,
  FaWhatsapp,
  FaXTwitter,
} from "react-icons/fa6";
import {
  cardImagePath,
  findCard,
  MAIN_CARD,
  NETWORK_LABEL,
  NETWORKS,
  type Network,
  networkHref,
  type ShareCard,
  shareUrl,
} from "./share-config";

/* The share button and the sheet it opens, in the 2026 print: cream paper and
   ink by day, ink by night, a hard offset shadow in the card's own ink. On a
   phone the button hands straight over to the system share sheet (the Web
   Share API); everywhere else, and on a phone that can't, it opens the menu:
   copy link, X, Threads, WhatsApp, Telegram and LinkedIn. One sheet per
   button; the sheet is a native <dialog>, so it sits above the page, traps
   focus, and closes on Escape. */

const ICONS: Record<Network, ReactNode> = {
  x: <FaXTwitter />,
  threads: <FaThreads />,
  whatsapp: <FaWhatsapp />,
  telegram: <FaTelegram />,
  linkedin: <FaLinkedinIn />,
};

/** A phone or tablet with a system share sheet */
function canShareNatively() {
  return (
    typeof navigator.share === "function" &&
    window.matchMedia("(pointer: coarse)").matches
  );
}

function nativeData(card: ShareCard): ShareData {
  return {
    title: `${card.title} · Jia Wei's 2026 Wrapped`,
    text: card.text,
    url: shareUrl(card, "native"),
  };
}

export function ShareButton({
  slug = MAIN_CARD.slug,
  variant = "chip",
  label,
}: {
  /** Which card to share: "wrapped" for the whole page, or a chapter */
  slug?: string;
  /** "chip" sits beside a chapter's tag; "button" is a full page button */
  variant?: "chip" | "button";
  label?: string;
}) {
  const card = findCard(slug) ?? MAIN_CARD;
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);

  const openMenu = () => {
    setOpen(true);
    dialog.current?.showModal();
  };

  const show = async () => {
    if (!canShareNatively()) {
      openMenu();
      return;
    }
    try {
      await navigator.share(nativeData(card));
    } catch (error) {
      // Closing the system sheet is an AbortError: leave it there. Anything
      // else means the system sheet couldn't open, so offer the menu.
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        openMenu();
      }
    }
  };

  const text = label ?? (variant === "chip" ? "Share" : "Share this Wrapped");

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={variant === "chip" ? `Share ${card.title}` : undefined}
        className={
          variant === "chip" ? "u26-share-chip" : "u26-btn u26-share-trigger"
        }
        data-u26-share={card.slug}
        onClick={show}
        type="button"
      >
        <Share2 aria-hidden="true" strokeWidth={2.6} />
        <span>{text}</span>
      </button>
      <dialog
        aria-labelledby={`u26-share-title-${card.slug}`}
        className="u26-share-sheet"
        data-ink={card.ink}
        onClick={(e) => {
          // A press on the backdrop lands on the dialog itself
          if (e.target === e.currentTarget) {
            e.currentTarget.close();
          }
        }}
        onClose={() => setOpen(false)}
        ref={dialog}
      >
        {open ? (
          <ShareSheet card={card} close={() => dialog.current?.close()} />
        ) : null}
      </dialog>
    </>
  );
}

function ShareSheet({ card, close }: { card: ShareCard; close: () => void }) {
  const [canNative, setCanNative] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setCanNative(canShareNatively());
  }, []);

  useEffect(() => {
    if (!copied) {
      return;
    }
    const id = window.setTimeout(() => setCopied(false), 2200);
    return () => window.clearTimeout(id);
  }, [copied]);

  const copy = async () => {
    const url = shareUrl(card, "copy");
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      // Older browsers: copy through a hidden field
      const field = document.createElement("textarea");
      field.value = url;
      document.body.append(field);
      field.select();
      document.execCommand("copy");
      field.remove();
    }
    copiedCue();
    setCopied(true);
  };

  const native = async () => {
    try {
      await navigator.share(nativeData(card));
    } catch {
      // The person closed the system sheet; nothing to do
    }
  };

  const file = `jiaweing-2026-wrapped-${card.slug}`;

  return (
    <div className="u26-share-body">
      <div className="u26-share-top">
        <div>
          <p className="u26-tag u26-share-tag">Share</p>
          <h2
            className="u26-display u26-share-title"
            id={`u26-share-title-${card.slug}`}
          >
            {card.title}
          </h2>
        </div>
        <button
          aria-label="Close"
          className="u26-share-close"
          onClick={close}
          type="button"
        >
          <X aria-hidden="true" strokeWidth={2.8} />
        </button>
      </div>

      <figure className="u26-share-preview">
        {/* A plain img: the card is a finished PNG in /public */}
        {/* biome-ignore lint/performance/noImgElement: static share card */}
        <img
          alt={card.alt}
          height={630}
          src={cardImagePath(card, "wide")}
          width={1200}
        />
      </figure>

      <p className="u26-share-says">
        <span className="u26-hand">says:</span> {card.text}
      </p>

      {canNative ? (
        <button
          className="u26-share-native"
          data-u26-share-native=""
          onClick={native}
          type="button"
        >
          <Share2 aria-hidden="true" strokeWidth={2.6} />
          Share from this device
        </button>
      ) : null}

      <ul className="u26-share-grid">
        <li>
          <button
            className="u26-share-net"
            data-net="copy"
            onClick={copy}
            type="button"
          >
            <span aria-hidden="true" className="u26-share-icon">
              {copied ? <Check strokeWidth={3} /> : <Link2 strokeWidth={2.6} />}
            </span>
            <span aria-live="polite">
              {copied ? "Link copied" : NETWORK_LABEL.copy}
            </span>
          </button>
        </li>
        {NETWORKS.map((network) => (
          <li key={network}>
            <a
              className="u26-share-net"
              data-net={network}
              href={networkHref(network, card)}
              rel="noopener noreferrer"
              target="_blank"
            >
              <span aria-hidden="true" className="u26-share-icon">
                {ICONS[network]}
              </span>
              {NETWORK_LABEL[network]}
            </a>
          </li>
        ))}
      </ul>

      <div className="u26-share-files">
        <a
          className="u26-share-file"
          download={`${file}-story.png`}
          href={cardImagePath(card, "story")}
        >
          <Download aria-hidden="true" strokeWidth={2.6} />
          Download card
        </a>
        <a
          className="u26-share-file u26-share-file--quiet"
          download={`${file}.png`}
          href={cardImagePath(card, "wide")}
        >
          <Download aria-hidden="true" strokeWidth={2.6} />
          Post image
        </a>
      </div>
      <p className="u26-share-note">
        Download card saves the 1080 x 1920 story for Instagram and TikTok. The
        post image is 1200 x 630.
      </p>
    </div>
  );
}
