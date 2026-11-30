"use client";

import {
  Check,
  Download,
  Eraser,
  Play,
  Redo2,
  Square,
  Undo2,
  X,
} from "lucide-react";
import type { Transition } from "motion/react";
import { AnimatePresence, motion } from "motion/react";
import { motionTokens } from "../lib/motion-tokens";
import { Choice, IconButton } from "./controls";
import type { InkColor, InkPoint, InkStroke, InkWidth } from "./ink";
import {
  COLORS,
  INK,
  PAD_HEIGHT as PAD_HEIGHT_VALUE,
  PAD_WIDTH as PAD_WIDTH_VALUE,
  SIZES,
  WIDTHS,
} from "./ink";
import {
  signatureToPng as signatureToPngImpl,
  signatureToSvg as signatureToSvgImpl,
} from "./signature-export";
import styles from "./signature-pad.module.css";
import {
  getStrokeOutline as getStrokeOutlineImpl,
  outlineToPath as outlineToPathImpl,
  strokePath as strokePathImpl,
} from "./stroke-outline";
import { useSignaturePad } from "./use-signature-pad";

// The ink model, the stroke geometry, the exports, the state hook and the
// toolbar controls live in the sibling modules; this file keeps the public
// names so every import of it stays the same.
export type {
  InkColor,
  InkPoint,
  InkStroke,
  InkWidth,
  OutlineOptions,
} from "./ink";

/** Pad coordinates. Strokes are stored in this space and scale with the pad. */
export const PAD_WIDTH = PAD_WIDTH_VALUE,
  PAD_HEIGHT = PAD_HEIGHT_VALUE;
export const getStrokeOutline = getStrokeOutlineImpl;
export const outlineToPath = outlineToPathImpl;
export const strokePath = strokePathImpl;
export const signatureToSvg = signatureToSvgImpl;
export const signatureToPng = signatureToPngImpl;

/**
 * A signature field with real ink. Width follows pen pressure, or speed for a mouse or finger, and the ends taper like a nib
 * lifting off. It keeps undo and redo, clears with a wipe across the pad, replays the signature in its original rhythm,
 * and exports a cropped PNG or SVG. A "Sign here" hint rests on the baseline until the first stroke.
 * Keyboard: Mod+Z undoes, Shift+Mod+Z or Mod+Y redoes, and Delete clears.
 */
export interface SignaturePadProps {
  /** Printed under the baseline, such as the signer's name. */
  signer?: string;
  /** Resting hint on the baseline before the first stroke. */
  hint?: string;
  defaultColor?: InkColor;
  defaultWidth?: InkWidth;
  /** Receives the strokes after every change. */
  onChange?: (strokes: InkStroke[]) => void;
  /** File name for exports, without extension. */
  fileName?: string;
  /** Accessible name of the drawing surface. */
  label?: string;
  className?: string;
}

const { spring, duration, ease, blur } = motionTokens;

export function SignaturePad({
  signer,
  hint = "Sign here",
  defaultColor = "black",
  defaultWidth = "medium",
  onChange,
  fileName = "signature",
  label = "Signature pad",
  className,
}: SignaturePadProps) {
  const {
    uid,
    reduced,
    history,
    color,
    setColor,
    width,
    setWidth,
    drawing,
    wiping,
    replay,
    saved,
    status,
    setStatus,
    padRef,
    inkRef,
    liveRef,
    strokes,
    empty,
    replaying,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    undo,
    redo,
    clear,
    toggleReplay,
    save,
    onKeyDown,
  } = useSignaturePad({ defaultColor, defaultWidth, onChange, fileName });

  // During replay each stroke shows only the part drawn so far, and the nib rides its newest point.
  let nib: InkPoint | null = null,
    nibColor: InkColor = color;
  const visible: { stroke: InkStroke; d: string | null }[] = [];
  for (let index = 0; index < strokes.length; index++) {
    const stroke = strokes[index]!;
    if (replay === null) {
      visible.push({ stroke, d: null });
      continue;
    }
    const local = replay.at - (replay.offsets[index] ?? 0);
    const lastT = stroke.points[stroke.points.length - 1]!.t;
    if (local < 0) {
      visible.push({ stroke, d: "" });
      continue;
    }
    if (local >= lastT) {
      visible.push({ stroke, d: null });
      continue;
    }
    nib =
      stroke.points.findLast((point) => point.t <= local) ?? stroke.points[0]!;
    nibColor = stroke.color;
    visible.push({ stroke, d: strokePath(stroke, local) });
  }
  const showHint = empty && !drawing && !wiping;
  const hintHidden = reduced
    ? { opacity: 0 }
    : { opacity: 0, y: 6, scale: 0.97, filter: `blur(${blur.soft}px)` };
  const t: Transition = reduced
    ? { duration: duration.instant }
    : spring.snappy;

  return (
    <div
      className={[styles.root, className].filter(Boolean).join(" ")}
      data-ink={color}
    >
      <div
        aria-describedby={`${uid}-keys`}
        aria-label={`${label}. ${empty ? "Empty." : `${strokes.length} ${strokes.length === 1 ? "stroke" : "strokes"}.`} Draw with a pointer, pen, or finger.`}
        aria-roledescription="signature pad"
        className={styles.pad}
        data-drawing={drawing ? "" : undefined}
        onKeyDown={onKeyDown}
        onPointerCancel={onPointerUp}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        ref={padRef}
        role="img"
        tabIndex={0}
      >
        <div aria-hidden="true" className={styles.guide}>
          <X className={styles.mark} size={14} strokeWidth={1.75} />
          <span className={styles.baseline} />
          {signer && <span className={styles.signer}>{signer}</span>}
          <AnimatePresence initial={false}>
            {showHint && (
              <motion.span
                animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
                className={styles.hint}
                exit={{
                  ...hintHidden,
                  transition: {
                    duration: duration.fast,
                    ease: [...ease.standard],
                  },
                }}
                initial={hintHidden}
                key="hint"
                transition={
                  reduced
                    ? { duration: duration.instant }
                    : { duration: duration.standard, ease: [...ease.enter] }
                }
              >
                {hint}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <div className={styles.ink} ref={inkRef}>
          <svg
            aria-hidden="true"
            preserveAspectRatio="none"
            viewBox={`0 0 ${PAD_WIDTH} ${PAD_HEIGHT}`}
          >
            <AnimatePresence initial={false}>
              {visible.map(({ stroke, d }) => (
                <motion.path
                  animate={{ opacity: 1 }}
                  className={styles.stroke}
                  d={d ?? strokePath(stroke)}
                  data-color={stroke.color}
                  exit={{
                    opacity: 0,
                    transition: {
                      duration: wiping ? 0 : duration.standard,
                      ease: [...ease.standard],
                    },
                  }}
                  initial={history.fresh === stroke.id ? false : { opacity: 0 }}
                  key={stroke.id}
                  transition={{
                    duration: duration.standard,
                    ease: [...ease.standard],
                  }}
                />
              ))}
            </AnimatePresence>
            <path className={styles.stroke} data-color={color} ref={liveRef} />
            {nib && (
              <circle
                className={styles.nib}
                cx={nib.x}
                cy={nib.y}
                data-color={nibColor}
                r={WIDTHS[width].size * 0.9}
              />
            )}
          </svg>
        </div>
        {wiping && (
          <motion.span
            animate={{ x: "100%", opacity: [0, 1, 1, 0] }}
            aria-hidden="true"
            className={styles.sweep}
            initial={{ x: "0%", opacity: 0 }}
            transition={{
              duration: 0.56,
              ease: [...ease.inOut],
              opacity: { duration: 0.56, times: [0, 0.12, 0.85, 1] },
            }}
          />
        )}
      </div>

      <div className={styles.toolbar}>
        <div className={styles.group}>
          <Choice
            label="Ink color"
            layoutId={`${uid}-color`}
            name={(option) => INK[option].label}
            onChange={(next) => {
              setColor(next);
              setStatus(`${INK[next].label} selected`);
            }}
            options={COLORS}
            reduced={reduced}
            render={(option) => (
              <span className={styles.swatch} data-color={option} />
            )}
            value={color}
          />
          <span aria-hidden="true" className={styles.divider} />
          <Choice
            label="Stroke width"
            layoutId={`${uid}-width`}
            name={(option) => WIDTHS[option].label}
            onChange={(next) => {
              setWidth(next);
              setStatus(`${WIDTHS[next].label} nib selected`);
            }}
            options={SIZES}
            reduced={reduced}
            render={(option) => (
              <span
                className={styles.weight}
                style={{
                  width: WIDTHS[option].size + 2,
                  height: WIDTHS[option].size + 2,
                }}
              />
            )}
            value={width}
          />
        </div>
        <div className={styles.group}>
          <IconButton
            disabled={!history.past.length || wiping}
            label="Undo"
            onClick={undo}
          >
            <Undo2 aria-hidden="true" size={18} strokeWidth={1.75} />
          </IconButton>
          <IconButton
            disabled={!history.future.length || wiping}
            label="Redo"
            onClick={redo}
          >
            <Redo2 aria-hidden="true" size={18} strokeWidth={1.75} />
          </IconButton>
          <IconButton
            disabled={empty || wiping}
            label={replaying ? "Stop replay" : "Replay signature"}
            onClick={toggleReplay}
            pressed={replaying}
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                animate={{ opacity: 1, scale: 1 }}
                className={styles.swap}
                exit={{ opacity: 0, scale: 0.6 }}
                initial={{ opacity: 0, scale: 0.6 }}
                key={replaying ? "stop" : "play"}
                transition={t}
              >
                {replaying ? (
                  <Square aria-hidden="true" size={15} strokeWidth={1.75} />
                ) : (
                  <Play aria-hidden="true" size={17} strokeWidth={1.75} />
                )}
              </motion.span>
            </AnimatePresence>
          </IconButton>
          <IconButton
            disabled={empty || wiping}
            label="Clear signature"
            onClick={clear}
          >
            <Eraser aria-hidden="true" size={18} strokeWidth={1.75} />
          </IconButton>
        </div>
      </div>

      <div className={styles.exports}>
        <span className={styles.exportLabel}>Save as</span>
        {(["png", "svg"] as const).map((kind) => (
          <button
            aria-label={`Download ${kind.toUpperCase()}`}
            className={styles.export}
            disabled={empty}
            key={kind}
            onClick={() => save(kind)}
            type="button"
          >
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                className={styles.exportContent}
                exit={{
                  opacity: 0,
                  y: reduced ? 0 : -4,
                  transition: { duration: duration.instant },
                }}
                initial={{
                  opacity: 0,
                  y: reduced ? 0 : 4,
                  filter: reduced ? "blur(0px)" : `blur(${blur.subtle}px)`,
                }}
                key={
                  saved === kind
                    ? "done"
                    : saved === "failed"
                      ? "failed"
                      : "idle"
                }
                transition={
                  reduced
                    ? { duration: duration.instant }
                    : { duration: duration.fast, ease: [...ease.enter] }
                }
              >
                {saved === kind ? (
                  <>
                    <Check aria-hidden="true" size={15} strokeWidth={1.75} />
                    Saved
                  </>
                ) : (
                  <>
                    <Download aria-hidden="true" size={15} strokeWidth={1.75} />
                    {kind.toUpperCase()}
                  </>
                )}
              </motion.span>
            </AnimatePresence>
          </button>
        ))}
      </div>
      <p className={styles.srOnly} id={`${uid}-keys`}>
        Press Control or Command Z to undo, add Shift to redo, and Delete to
        clear.
      </p>
      <p aria-live="polite" className={styles.srOnly} role="status">
        {status}
      </p>
    </div>
  );
}

export default SignaturePad;
