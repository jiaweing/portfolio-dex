"use client";

import { animate, useReducedMotion } from "motion/react";
import type {
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
} from "react";
import {
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { motionTokens } from "../lib/motion-tokens";
import type { InkColor, InkStroke, InkWidth } from "./ink";
import { PAD_HEIGHT, PAD_WIDTH } from "./ink";
import { download, signatureToPng, signatureToSvg } from "./signature-export";
import {
  getStrokeOutline,
  outlineToPath,
  strokeOptions,
} from "./stroke-outline";

/** `fresh` is the stroke just drawn: it is already on screen from the live path, so it appears without a fade. */
interface History {
  past: InkStroke[][];
  present: InkStroke[];
  future: InkStroke[][];
  fresh: string | null;
}
type Saved = null | "png" | "svg" | "failed";

const { ease } = motionTokens;
const subscribe = () => () => {};
function useReducedFlag() {
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false
  );
  return !!useReducedMotion() && hydrated;
}

/** The state and handlers behind SignaturePad, in the order the component declared them. */
export function useSignaturePad({
  defaultColor,
  defaultWidth,
  onChange,
  fileName,
}: {
  defaultColor: InkColor;
  defaultWidth: InkWidth;
  onChange?: (strokes: InkStroke[]) => void;
  fileName: string;
}) {
  const uid = useId().replace(/[^a-zA-Z0-9-]/g, "");
  const reduced = useReducedFlag();
  const [history, setHistory] = useState<History>({
    past: [],
    present: [],
    future: [],
    fresh: null,
  });
  const [color, setColor] = useState<InkColor>(defaultColor);
  const [width, setWidth] = useState<InkWidth>(defaultWidth);
  const [drawing, setDrawing] = useState(false);
  const [wiping, setWiping] = useState(false);
  const [replay, setReplay] = useState<{
    at: number;
    offsets: number[];
  } | null>(null);
  const [saved, setSaved] = useState<Saved>(null);
  const [status, setStatus] = useState("");

  const padRef = useRef<HTMLDivElement>(null);
  const inkRef = useRef<HTMLDivElement>(null);
  const liveRef = useRef<SVGPathElement>(null);
  const live = useRef<{ id: number; stroke: InkStroke; stamp: number } | null>(
    null
  );
  const replayFrame = useRef(0);
  const savedTimer = useRef(0);
  const wipeAnimation = useRef<{
    stop: () => void;
    complete: () => void;
  } | null>(null);
  const counter = useRef(0);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  });

  const strokes = history.present;
  const empty = strokes.length === 0;
  const replaying = replay !== null;

  useEffect(() => {
    onChangeRef.current?.(strokes);
  }, [strokes]);
  useEffect(
    () => () => {
      cancelAnimationFrame(replayFrame.current);
      window.clearTimeout(savedTimer.current);
    },
    []
  );

  const commit = useCallback(
    (next: InkStroke[], fresh: string | null = null) => {
      setHistory((current) => ({
        past: [...current.past, current.present].slice(-60),
        present: next,
        future: [],
        fresh,
      }));
    },
    []
  );

  const stopReplay = useCallback(() => {
    cancelAnimationFrame(replayFrame.current);
    setReplay(null);
  }, []);
  /** A wipe in flight completes at once, so whatever comes next starts from a clear pad. */
  const settleWipe = useCallback(() => {
    wipeAnimation.current?.complete();
  }, []);

  function toPad(event: { clientX: number; clientY: number }) {
    const box = padRef.current!.getBoundingClientRect();
    return {
      x: ((event.clientX - box.left) / box.width) * PAD_WIDTH,
      y: ((event.clientY - box.top) / box.height) * PAD_HEIGHT,
    };
  }

  function onPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (live.current || (event.pointerType === "mouse" && event.button !== 0))
      return;
    event.preventDefault();
    settleWipe();
    if (replaying) stopReplay();
    padRef.current?.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    const { x, y } = toPad(event);
    const now = event.nativeEvent.timeStamp;
    counter.current += 1;
    const pen = event.pointerType === "pen" && event.pressure > 0;
    live.current = {
      id: event.pointerId,
      stamp: event.nativeEvent.timeStamp,
      stroke: {
        id: `${uid}-${counter.current}`,
        color,
        width,
        at: now,
        points: [{ x, y, p: pen ? event.pressure : -1, t: 0 }],
      },
    };
    setDrawing(true);
    paintLive();
  }
  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    const current = live.current;
    if (!current || current.id !== event.pointerId) return;
    const samples =
      typeof event.nativeEvent.getCoalescedEvents === "function"
        ? event.nativeEvent.getCoalescedEvents()
        : [];
    const list = samples.length ? samples : [event.nativeEvent];
    for (const sample of list) {
      const { x, y } = toPad(sample);
      const pen = sample.pointerType === "pen" && sample.pressure > 0;
      current.stroke.points.push({
        x,
        y,
        p: pen ? sample.pressure : -1,
        t: Math.max(
          current.stroke.points[current.stroke.points.length - 1]!.t,
          sample.timeStamp - current.stamp
        ),
      });
    }
    paintLive();
  }
  function onPointerUp(event: ReactPointerEvent<HTMLDivElement>) {
    const current = live.current;
    if (!current || current.id !== event.pointerId) return;
    live.current = null;
    commit([...strokes, current.stroke], current.stroke.id);
    liveRef.current?.setAttribute("d", "");
    setDrawing(false);
    setStatus(`Stroke added. ${strokes.length + 1} in the signature.`);
  }
  function paintLive() {
    const current = live.current;
    if (!(current && liveRef.current)) return;
    liveRef.current.setAttribute(
      "d",
      outlineToPath(
        getStrokeOutline(
          current.stroke.points,
          strokeOptions(current.stroke, false)
        )
      )
    );
  }

  function undo() {
    if (!history.past.length || live.current) return;
    settleWipe();
    stopReplay();
    setHistory((current) =>
      current.past.length
        ? {
            past: current.past.slice(0, -1),
            present: current.past[current.past.length - 1]!,
            future: [current.present, ...current.future],
            fresh: null,
          }
        : current
    );
    setStatus("Undone");
  }
  function redo() {
    if (!history.future.length || live.current) return;
    settleWipe();
    stopReplay();
    setHistory((current) =>
      current.future.length
        ? {
            past: [...current.past, current.present],
            present: current.future[0]!,
            future: current.future.slice(1),
            fresh: null,
          }
        : current
    );
    setStatus("Redone");
  }

  function clear() {
    if (empty || wiping || live.current) return;
    stopReplay();
    const node = inkRef.current;
    const finish = () => {
      wipeAnimation.current = null;
      commit([]);
      setWiping(false);
      setStatus("Signature cleared. Undo brings it back.");
      // Lift the clip only once the wiped strokes have left, so they never flash back for a frame.
      if (node)
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            node.style.clipPath = "";
          })
        );
    };
    if (!node || reduced) {
      finish();
      return;
    }
    setWiping(true);
    // The ink is cut away behind a squeegee edge that sweeps across the pad; the edge itself is drawn by the sweep element.
    const controls = animate(
      node,
      { clipPath: ["inset(0% 0% 0% 0%)", "inset(0% 0% 0% 100%)"] },
      { duration: 0.56, ease: [...ease.inOut] }
    );
    wipeAnimation.current = {
      stop: () => controls.stop(),
      complete: () => {
        controls.complete();
      },
    };
    controls.then(finish);
  }

  function toggleReplay() {
    if (replaying) {
      stopReplay();
      setStatus("Replay stopped");
      return;
    }
    if (empty || live.current) return;
    settleWipe();
    // Build a timeline: each stroke keeps its own rhythm, and pauses between strokes are capped so the replay never stalls.
    const offsets: number[] = [];
    let cursor = 0;
    strokes.forEach((stroke, index) => {
      if (index > 0) {
        const previous = strokes[index - 1]!;
        const gap =
          stroke.at -
          (previous.at + previous.points[previous.points.length - 1]!.t);
        cursor += Math.min(260, Math.max(90, gap));
      }
      offsets.push(cursor);
      cursor += stroke.points[stroke.points.length - 1]!.t;
    });
    const speed = Math.max(1, cursor / 3200);
    const total = cursor + 120;
    const begin = performance.now();
    const tick = (now: number) => {
      const at = (now - begin) * speed;
      if (at >= total) {
        setReplay(null);
        setStatus("Replay finished");
        return;
      }
      setReplay({ at, offsets });
      replayFrame.current = requestAnimationFrame(tick);
    };
    setReplay({ at: 0, offsets });
    setStatus("Replaying signature");
    replayFrame.current = requestAnimationFrame(tick);
  }
  async function save(kind: "png" | "svg") {
    if (empty) return;
    window.clearTimeout(savedTimer.current);
    try {
      const blob =
        kind === "svg"
          ? new Blob([signatureToSvg(strokes)], { type: "image/svg+xml" })
          : await signatureToPng(strokes);
      download(blob, `${fileName}.${kind}`);
      setSaved(kind);
      setStatus(`Saved ${fileName}.${kind}`);
    } catch {
      setSaved("failed");
      setStatus("Export failed. Try again.");
    }
    savedTimer.current = window.setTimeout(() => setSaved(null), 1800);
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const mod = event.metaKey || event.ctrlKey;
    const key = event.key.toLowerCase();
    if (mod && key === "z") {
      event.preventDefault();
      if (event.shiftKey) redo();
      else undo();
    } else if (mod && key === "y") {
      event.preventDefault();
      redo();
    } else if (
      !mod &&
      (event.key === "Delete" || event.key === "Backspace") &&
      event.currentTarget === event.target
    ) {
      event.preventDefault();
      clear();
    } else if (event.key === "Escape" && replaying) {
      stopReplay();
    }
  }

  return {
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
  };
}
