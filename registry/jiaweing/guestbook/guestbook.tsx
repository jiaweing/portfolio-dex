"use client";

import { PenLine, X } from "lucide-react";
import { motion, useMotionValue } from "motion/react";
import { type CSSProperties, type ReactNode, useRef, useState } from "react";
import {
  type InkStroke,
  SignaturePad,
  strokePath,
} from "@/components/arc/signature-pad/signature-pad";
import { Button } from "@/components/ui/button";
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
} from "@/components/ui/credenza";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export type GuestbookInk = InkStroke["color"];

/** A signature as stored: outline paths cropped to the ink, and a spot on the wall */
export interface GuestbookEntry {
  id: string;
  name?: string;
  paths: { d: string; color: GuestbookInk }[];
  /** The ink's box in pad units: x, y, width, height */
  viewBox: [number, number, number, number];
  /** Centre of the signature, as a fraction of the wall's width */
  x: number;
  /** Centre of the signature, as a fraction of the wall's height */
  y: number;
  /** Tilt in degrees */
  rotation: number;
}

/** What onSign receives: a new entry without an id */
export type GuestbookDraft = Omit<GuestbookEntry, "id">;

export interface GuestbookProps {
  entries: GuestbookEntry[];
  /**
   * Saves a new signature. Throw to show the message in the dialog. Leave it
   * out to make the wall read only.
   */
  onSign?: (draft: GuestbookDraft) => Promise<void> | void;
  /** Called when a signature you can edit is dropped somewhere new */
  onMove?: (id: string, x: number, y: number) => void;
  /** Called when a signature you can edit is removed */
  onRemove?: (id: string) => void;
  /** Which signatures this visitor may drag and remove, usually their own */
  canEdit?: (entry: GuestbookEntry) => boolean;
  /** Hides the sign button, for example once the visitor has signed */
  canSign?: boolean;
  /** Wall height in pixels */
  height?: number;
  /** Width of each signature on the wall, in pixels */
  signatureWidth?: number;
  /** Fill for each ink. Black follows the text colour by default. */
  inks?: Partial<Record<GuestbookInk, string>>;
  /** Shown on an empty wall */
  emptyText?: ReactNode;
  labels?: {
    sign?: string;
    title?: string;
    description?: string;
    name?: string;
    submit?: string;
    saving?: string;
    remove?: string;
  };
  className?: string;
}

const INKS: Record<GuestbookInk, string> = {
  black: "currentColor",
  blue: "#4f7cff",
  violet: "#8b5cf6",
};

const clampToWall = (v: number) => Math.min(0.95, Math.max(0.05, v));

/** Middle of the part of the wall on screen, as a fraction of its height */
function visibleCenter(wall: HTMLElement | null) {
  if (!wall) {
    return 0.5;
  }
  const box = wall.getBoundingClientRect();
  const top = Math.max(box.top, 0);
  const bottom = Math.min(box.bottom, window.innerHeight);
  return ((top + bottom) / 2 - box.top) / box.height;
}

/** Tight box around the ink with `pad` units of margin */
function inkBox(
  strokes: InkStroke[],
  pad: number
): [number, number, number, number] {
  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;
  for (const stroke of strokes) {
    for (const point of stroke.points) {
      minX = Math.min(minX, point.x);
      minY = Math.min(minY, point.y);
      maxX = Math.max(maxX, point.x);
      maxY = Math.max(maxY, point.y);
    }
  }
  return [
    Math.floor(minX - pad),
    Math.floor(minY - pad),
    Math.ceil(maxX - minX + pad * 2),
    Math.ceil(maxY - minY + pad * 2),
  ];
}

function Signature({
  entry,
  editable,
  width,
  inks,
  wallRef,
  removeLabel,
  onMove,
  onRemove,
}: {
  entry: GuestbookEntry;
  editable: boolean;
  width: number;
  inks: Record<GuestbookInk, string>;
  wallRef: React.RefObject<HTMLDivElement | null>;
  removeLabel: string;
  onMove?: (id: string, x: number, y: number) => void;
  onRemove?: (id: string) => void;
}) {
  const dx = useMotionValue(0);
  const dy = useMotionValue(0);
  const ref = useRef<HTMLDivElement>(null);
  const [, , w, h] = entry.viewBox;

  return (
    <motion.div
      animate={{ opacity: 1, scale: 1 }}
      className={cn(
        "group absolute text-foreground",
        editable ? "z-20 cursor-grab active:cursor-grabbing" : "z-10"
      )}
      drag={editable}
      dragConstraints={wallRef}
      dragElastic={0.05}
      dragMomentum={false}
      initial={{ opacity: 0, scale: 0.9 }}
      onDragEnd={() => {
        const wall = wallRef.current?.getBoundingClientRect();
        const self = ref.current?.getBoundingClientRect();
        if (!(wall && self)) {
          return;
        }
        const x = clampToWall(
          (self.left + self.width / 2 - wall.left) / wall.width
        );
        const y = clampToWall(
          (self.top + self.height / 2 - wall.top) / wall.height
        );
        // Commit the new spot, then drop the drag offset so it doesn't double up
        onMove?.(entry.id, x, y);
        dx.set(0);
        dy.set(0);
      }}
      ref={ref}
      style={{
        left: `${entry.x * 100}%`,
        top: `${entry.y * 100}%`,
        x: dx,
        y: dy,
        translateX: "-50%",
        translateY: "-50%",
        rotate: entry.rotation,
      }}
      whileDrag={{ scale: 1.05 }}
    >
      <div
        className={cn(
          "relative rounded-xl px-2 pt-1 pb-1.5 transition-colors",
          editable && "bg-foreground/[0.03] hover:bg-muted/60"
        )}
      >
        <svg
          aria-label={entry.name ? `Signed by ${entry.name}` : "Signature"}
          height={(width * h) / w}
          role="img"
          viewBox={entry.viewBox.join(" ")}
          width={width}
        >
          {entry.paths.map((path, i) => (
            <path
              d={path.d}
              fill={inks[path.color]}
              // biome-ignore lint/suspicious/noArrayIndexKey: paths never reorder
              key={i}
            />
          ))}
        </svg>
        {entry.name && (
          <p className="text-center text-muted-foreground text-xs">
            {entry.name}
          </p>
        )}
        {editable && onRemove && (
          <button
            aria-label={removeLabel}
            className="absolute -top-2 -right-2 hidden size-5 items-center justify-center rounded-full bg-foreground text-background focus-visible:flex group-hover:flex [@media(hover:none)]:flex"
            onClick={() => onRemove(entry.id)}
            onPointerDown={(event) => event.stopPropagation()}
            type="button"
          >
            <X className="size-3" />
          </button>
        )}
      </div>
    </motion.div>
  );
}

/**
 * A wall of hand-drawn signatures on a dotted grid. Visitors sign on a pad
 * with real ink, the signature lands where they are looking, and they can
 * drag their own anywhere on the wall or remove it. Storage is yours: the
 * wall shows `entries` and reports changes through the callbacks.
 */
export function Guestbook({
  entries,
  onSign,
  onMove,
  onRemove,
  canEdit = () => false,
  canSign = true,
  height = 640,
  signatureWidth = 180,
  inks,
  emptyText = "No signatures yet. Be the first.",
  labels,
  className,
}: GuestbookProps) {
  const wallRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [strokes, setStrokes] = useState<InkStroke[]>([]);
  const [name, setName] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fills = { ...INKS, ...inks };
  const text = {
    sign: "Sign the guestbook",
    title: "Sign the guestbook",
    description: "Your signature goes on the wall for everyone to see.",
    name: "Your name (optional)",
    submit: "Add to the wall",
    saving: "Adding...",
    remove: "Remove my signature",
    ...labels,
  };

  const submit = async () => {
    if (!(onSign && strokes.length)) {
      return;
    }
    setSaving(true);
    setError(null);
    const centerY = visibleCenter(wallRef.current);
    const jitter = () => (Math.random() - 0.5) * 0.12;
    try {
      await onSign({
        name: name.trim() || undefined,
        // Taps too small to outline come back empty, so leave them out
        paths: strokes
          .map((stroke) => ({ d: strokePath(stroke), color: stroke.color }))
          .filter((path) => path.d.length > 0),
        viewBox: inkBox(strokes, 12),
        x: clampToWall(0.5 + jitter()),
        y: clampToWall(centerY + jitter()),
        rotation: Math.round((Math.random() - 0.5) * 12),
      });
      setOpen(false);
      setStrokes([]);
      setName("");
    } catch (e) {
      setError(
        e instanceof Error ? e.message : "Could not save your signature"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className={cn(
        "relative h-(--wall-height) w-full overflow-hidden rounded-3xl bg-[radial-gradient(var(--color-border)_1px,transparent_1px)] bg-muted/20 [background-size:18px_18px]",
        className
      )}
      ref={wallRef}
      style={{ "--wall-height": `${height}px` } as CSSProperties}
    >
      {entries.length === 0 && (
        <p className="absolute inset-0 flex items-center justify-center px-6 text-center text-muted-foreground text-sm">
          {emptyText}
        </p>
      )}
      {entries.map((entry) => (
        <Signature
          editable={canEdit(entry)}
          entry={entry}
          inks={fills}
          key={entry.id}
          onMove={onMove}
          onRemove={onRemove}
          removeLabel={text.remove}
          wallRef={wallRef}
          width={signatureWidth}
        />
      ))}

      {onSign && canSign && (
        <div className="pointer-events-none absolute inset-x-0 bottom-5 z-30 flex justify-center">
          <Button
            className="pointer-events-auto shadow-lg"
            onClick={() => setOpen(true)}
          >
            <PenLine />
            {text.sign}
          </Button>
        </div>
      )}

      <Credenza onOpenChange={setOpen} open={open}>
        <CredenzaContent className="sm:max-w-xl">
          {/* A drawer on phones: the title and the button stay put while
              the pad and name scroll between them. On desktop these boxes
              step aside and the dialog's own grid lays the parts out. */}
          <CredenzaHeader className="md:contents">
            <CredenzaTitle>{text.title}</CredenzaTitle>
            <CredenzaDescription>{text.description}</CredenzaDescription>
          </CredenzaHeader>
          <CredenzaBody className="grid gap-4 md:contents">
            {/* Drawing must not drag the phone drawer shut */}
            <div data-vaul-no-drag>
              <SignaturePad onChange={setStrokes} />
            </div>
            <Input
              maxLength={40}
              onChange={(event) => setName(event.target.value)}
              placeholder={text.name}
              value={name}
            />
            {error && <p className="text-destructive text-sm">{error}</p>}
          </CredenzaBody>
          <CredenzaFooter className="md:contents">
            <Button disabled={!strokes.length || saving} onClick={submit}>
              {saving ? text.saving : text.submit}
            </Button>
          </CredenzaFooter>
        </CredenzaContent>
      </Credenza>
    </div>
  );
}
