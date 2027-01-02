"use client";

import { copied as copiedCue } from "@/components/site-sounds/cue";
import "./share.css";
import "./share-pickers.css";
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
  ALL_CARDS,
  findCard,
  isMainCard,
  MAIN_CARD,
  type ShareCard,
} from "./share-config";
import {
  type CardFormat,
  cardImagePath,
  cardThumbPath,
  FORMAT_ORDER,
  FORMATS,
} from "./share-formats";
import {
  NETWORK_LABEL,
  NETWORKS,
  type Network,
  networkHref,
  shareUrl,
} from "./share-links";

/* The share button and the sheet it opens, in the 2026 print: cream paper and
   ink by day, ink by night, a hard offset shadow in the card's own ink. The
   sheet offers the card as a ready-made image in four formats (square,
   portrait, story and the wide post) to download, or, on a phone, to hand
   straight to the system share sheet as a file. The main sheet ("Share this
   Wrapped") also lets you pick any chapter's card. Then the links: copy, X,
   Threads, WhatsApp, Telegram and LinkedIn. One sheet per button; the sheet
   is a native <dialog>, so it sits above the page, traps focus, and closes
   on Escape. */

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

const fileName = (card: ShareCard, format: CardFormat) =>
  `jiaweing-2026-wrapped-${card.slug}${FORMATS[format].suffix}.png`;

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
  // The sheet takes the ink of the card picked inside it
  const [ink, setInk] = useState(card.ink);

  const show = () => {
    setOpen(true);
    dialog.current?.showModal();
  };

  // Holds the page still behind the open sheet. A class on <html>, not an
  // html:has() rule: that rule made every change anywhere on the page
  // restyle the whole document.
  useEffect(() => {
    if (!open) {
      return;
    }
    const root = document.documentElement;
    root.classList.add("u26-share-locked");
    return () => root.classList.remove("u26-share-locked");
  }, [open]);

  const text = label ?? (variant === "chip" ? "Share" : "Share this Wrapped");

  return (
    <>
      <button
        aria-haspopup="dialog"
        aria-label={
          variant === "chip" && !label ? `Share ${card.title}` : undefined
        }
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
        data-ink={ink}
        onClick={(e) => {
          // A press on the backdrop lands on the dialog itself
          if (e.target === e.currentTarget) {
            e.currentTarget.close();
          }
        }}
        onClose={() => {
          setOpen(false);
          setInk(card.ink);
        }}
        ref={dialog}
      >
        {open ? (
          <ShareSheet
            close={() => dialog.current?.close()}
            initial={card}
            onInk={setInk}
          />
        ) : null}
      </dialog>
    </>
  );
}

function ShareSheet({
  initial,
  close,
  onInk,
}: {
  initial: ShareCard;
  close: () => void;
  onInk: (ink: ShareCard["ink"]) => void;
}) {
  const [card, setCard] = useState(initial);
  const [format, setFormat] = useState<CardFormat>("square");
  const [canNative, setCanNative] = useState(false);
  const [copied, setCopied] = useState(false);
  // The picked image as a File, fetched ahead so a tap can share it at once:
  // phones only open the share sheet straight from the tap itself
  const [file, setFile] = useState<File | null>(null);
  const picker = isMainCard(initial);
  const src = cardImagePath(card, format);
  const size = FORMATS[format];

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

  useEffect(() => {
    if (!canNative) {
      return;
    }
    let live = true;
    setFile(null);
    fetch(src)
      .then((res) => (res.ok ? res.blob() : Promise.reject(res.status)))
      .then((blob) => {
        const next = new File([blob], fileName(card, format), {
          type: "image/png",
        });
        if (live && navigator.canShare?.({ files: [next] })) {
          setFile(next);
        }
      })
      .catch(() => {
        // No file to share; the link share below still works
      });
    return () => {
      live = false;
    };
  }, [canNative, card, format, src]);

  const pick = (next: ShareCard) => {
    setCard(next);
    onInk(next.ink);
  };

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

  const shareImage = async () => {
    if (!file) {
      return;
    }
    try {
      await navigator.share({
        files: [file],
        text: `${card.text} ${shareUrl(card, "native")}`,
      });
    } catch {
      // The person closed the system sheet; nothing to do
    }
  };

  const native = async () => {
    try {
      await navigator.share(nativeData(card));
    } catch {
      // The person closed the system sheet; nothing to do
    }
  };

  return (
    <div className="u26-share-body">
      <div className="u26-share-top">
        <div>
          <p className="u26-tag u26-share-tag">Share</p>
          <h2
            className="u26-display u26-share-title"
            id={`u26-share-title-${initial.slug}`}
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

      {picker ? (
        <div
          aria-labelledby={`u26-share-cards-${initial.slug}`}
          className="u26-share-cards"
          role="radiogroup"
        >
          <p className="u26-share-label" id={`u26-share-cards-${initial.slug}`}>
            Pick a card
          </p>
          <div className="u26-share-cards-row">
            {ALL_CARDS.map((c) => (
              <label className="u26-share-card" data-ink={c.ink} key={c.slug}>
                <input
                  checked={c.slug === card.slug}
                  name="u26-share-card"
                  onChange={(e) => {
                    pick(c);
                    e.currentTarget.parentElement?.scrollIntoView({
                      block: "nearest",
                      inline: "nearest",
                    });
                  }}
                  type="radio"
                  value={c.slug}
                />
                {/* biome-ignore lint/performance/noImgElement: static thumbnail */}
                <img
                  alt=""
                  decoding="async"
                  height={270}
                  loading="lazy"
                  src={cardThumbPath(c)}
                  width={270}
                />
                <span>{c.title}</span>
              </label>
            ))}
          </div>
        </div>
      ) : null}

      <div
        aria-labelledby={`u26-share-formats-${initial.slug}`}
        className="u26-share-formats"
        role="radiogroup"
      >
        <p className="u26-share-label" id={`u26-share-formats-${initial.slug}`}>
          Format
        </p>
        <div className="u26-share-formats-row">
          {FORMAT_ORDER.map((f) => (
            <label className="u26-share-format" key={f}>
              <input
                checked={f === format}
                name="u26-share-format"
                onChange={() => setFormat(f)}
                type="radio"
                value={f}
              />
              <i
                aria-hidden="true"
                style={{
                  aspectRatio: `${FORMATS[f].width} / ${FORMATS[f].height}`,
                }}
              />
              <span>{FORMATS[f].label}</span>
            </label>
          ))}
        </div>
      </div>

      <figure className="u26-share-preview" data-format={format}>
        {/* A plain img: the card is a finished PNG in /public */}
        {/* biome-ignore lint/performance/noImgElement: static share card */}
        <img
          alt={card.alt}
          decoding="async"
          height={size.height}
          key={src}
          src={src}
          width={size.width}
        />
        <figcaption>
          {size.width} x {size.height}. {size.use}.
        </figcaption>
      </figure>

      <div className="u26-share-files">
        {canNative && file ? (
          <button
            className="u26-share-native"
            data-u26-share-image=""
            onClick={shareImage}
            type="button"
          >
            <Share2 aria-hidden="true" strokeWidth={2.6} />
            Share image
          </button>
        ) : null}
        <a
          className="u26-share-file"
          download={fileName(card, format)}
          href={src}
        >
          <Download aria-hidden="true" strokeWidth={2.6} />
          Download
        </a>
      </div>

      <p className="u26-share-says">
        <span className="u26-hand">says:</span> {card.text}
      </p>

      {canNative ? (
        <button
          className="u26-share-file u26-share-file--quiet"
          data-u26-share-native=""
          onClick={native}
          type="button"
        >
          <Link2 aria-hidden="true" strokeWidth={2.6} />
          Share link from this device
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
    </div>
  );
}
