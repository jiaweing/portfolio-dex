"use client";

import {
  type CSSProperties,
  type Ref,
  useEffect,
  useImperativeHandle,
} from "react";
import type { FireworksEffect, ShellAsk } from "./layers/fireworks";
import { OVER } from "./stage/dom";
import { useEffectLayer, useTrigger } from "./stage/use-effect-layer";

/* The fireworks of the 3D room's New Year, over whatever they are put
   in: shells that climb and go off as a ball, a hoop or a willow, bursts
   on the spot with a shock ring, and sparklers along the bottom edge. It
   lies over its parent and takes no clicks, so give the parent a position
   and something dark behind it. */

export type FireworkKind = "ball" | "ring" | "willow";

export interface FireworkShell {
  /** Where it bursts: x across and y down the box, each 0 to 1. Left out,
      it picks a spot in the top half. */
  x?: number;
  y?: number;
  /** A ball with a smaller one inside, a hoop, or a willow with tails */
  kind?: FireworkKind;
  /** Twice the scraps, and a shock ring as it goes off */
  big?: boolean;
}

export interface FireworksHandle {
  /** Sends one shell up */
  fire: (shell?: FireworkShell) => void;
  /** Goes off on the spot, with no climb: scraps every way and a ring.
      x across and y down the box, each 0 to 1; the middle when left out. */
  burst: (at?: { x: number; y: number }) => void;
  /** A volley: this many shells one after another, the last a big willow */
  show: (shells?: number) => void;
}

export interface FireworksProps {
  ref?: Ref<FireworksHandle>;
  /** Sets a volley off each time this becomes a new value that is not
      false, nought or empty: a flag going true, or a count going up */
  trigger?: unknown;
  /** Shells in a volley. Default 6. */
  shells?: number;
  /** Sparklers along the bottom edge, fizzing for as long as it is on the
      page. Default 0. */
  sparklers?: number;
  /** Their colours, as CSS. Default: the inks of the room, in pairs. */
  colors?: readonly string[];
  className?: string;
  style?: CSSProperties;
}

/** Seconds between two shells of a volley */
const GAP = 0.32;

export function Fireworks({
  ref,
  trigger,
  shells = 6,
  sparklers = 0,
  colors,
  className,
  style,
}: FireworksProps) {
  const { holder, run } = useEffectLayer<FireworksEffect>({
    make: async (kit) => {
      const { createFireworks } = await import("./layers/fireworks");
      return createFireworks(kit, { sparklers, colors });
    },
    layerKey: colors?.join(" ") ?? "",
    unit: 60,
    whenStill: "nothing",
  });
  useEffect(() => {
    run((effect) => effect.setSparklers(sparklers));
  }, [run, sparklers]);

  const show = (count = shells) =>
    run((effect, time) => {
      for (let i = 0; i < count; i++) {
        const last = count > 2 && i === count - 1;
        const ask: ShellAsk = { delay: i * GAP + (last ? 0.5 : 0) };
        effect.fire(time, last ? { ...ask, kind: "willow", x: 0.5 } : ask);
      }
    });
  useImperativeHandle(ref, () => ({
    fire: (shell) => run((effect, time) => effect.fire(time, shell)),
    burst: (at) => run((effect, time) => effect.burst(time, at?.x, at?.y)),
    show,
  }));
  useTrigger(trigger, show);

  return (
    <div
      aria-hidden
      className={className}
      ref={holder}
      style={{ ...OVER, ...style }}
    />
  );
}
