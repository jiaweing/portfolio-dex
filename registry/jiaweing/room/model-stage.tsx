"use client";

import { type CSSProperties, useEffect, useRef } from "react";
import type { Mats } from "./scene/kit";
import { addCanvas, FILL, release } from "./stage/dom";
import type { Model, Stage } from "./stage/model-stage";
import { useReducedMotion } from "./stage/use-reduced-motion";

/* A small stage for one 3D model in the room's look: it fills its box with
   a see-through background, turns slowly, and turns by hand with a drag.
   three.js is only fetched in the browser, once the stage is on the page,
   and the model is built again only when `modelKey` changes. */

export interface ModelStageProps {
  /** Makes the model, given the room's paints, the box it is shown in and
      whether the visitor has motion turned off. Fetch heavy code inside
      it with import(), so it stays out of the first load. */
  build: (
    mats: Mats,
    box: HTMLElement,
    still: boolean
  ) => Model | Promise<Model>;
  /** Changes when `build` would make something else: the stage rebuilds */
  modelKey: string;
  /** Turns a second on its own. 0 holds it still. Default 0.35. */
  spin?: number;
  className?: string;
  style?: CSSProperties;
  /** Read out by screen readers */
  label: string;
}

export function ModelStage({
  build,
  modelKey,
  spin = 0.35,
  className,
  style,
  label,
}: ModelStageProps) {
  const holder = useRef<HTMLDivElement>(null);
  const stage = useRef<Stage | null>(null);
  const still = useReducedMotion();
  const make = useRef(build);
  const turn = useRef(spin);
  useEffect(() => {
    make.current = build;
    turn.current = spin;
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: the key says when `build` would make something else, so the model is rebuilt then and not on every render
  useEffect(() => {
    const box = holder.current;
    if (!box || still === null) {
      return;
    }
    // Sideways drags turn the model; up and down still scroll the page
    const canvas = addCanvas(box, "pan-y");
    let live = true;
    let seen = true;
    let made: Stage | null = null;
    import("./stage/model-stage")
      .then(({ createModelStage }) =>
        createModelStage({
          canvas,
          still,
          spin: turn.current,
          build: (...args) => make.current(...args),
        })
      )
      .then((ready) => {
        if (!live) {
          ready.dispose();
          release(canvas);
          return;
        }
        made = ready;
        stage.current = ready;
        ready.setAwake(seen);
      })
      .catch(() => {
        if (!live) {
          release(canvas);
        }
      });

    // Nothing is drawn while it is scrolled out of sight
    const sight = new IntersectionObserver(([entry]) => {
      seen = entry.isIntersecting;
      made?.setAwake(seen);
    });
    sight.observe(box);

    return () => {
      live = false;
      sight.disconnect();
      stage.current = null;
      if (made) {
        made.dispose();
        release(canvas);
      }
    };
  }, [still, modelKey]);

  useEffect(() => {
    stage.current?.setSpin(spin);
  }, [spin]);

  return (
    <div
      aria-label={label}
      className={className}
      ref={holder}
      role="img"
      style={{ ...FILL, minHeight: 160, ...style }}
    />
  );
}
