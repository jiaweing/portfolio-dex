import {
  type Color,
  MeshBasicMaterial,
  OctahedronGeometry,
  Vector3,
} from "three";
import { clamp, hash } from "../lib/math";
import {
  drawBang,
  drawClimb,
  type Kind,
  RISE,
  SHELL_INKS,
  type Shell,
} from "../scene/effects/shells";
import { INK } from "../scene/kit";
import {
  type Burst,
  createCloud,
  createRings,
  drawBurst,
  drawJet,
  type Jet,
  type Shock,
} from "../scene/live-event/fx";
import type { Effect, EffectKit } from "../stage/effect-stage";
import { inksOf } from "../stage/inks";

/* The fireworks of the room's New Year, over any box: shells that climb
   on a bright head and go off as a ball, a hoop or a willow, bursts on the
   spot with a shock ring, and sparklers along the bottom edge. */

export interface FireworksOptions {
  /** Sparklers along the bottom edge, fizzing for as long as it is up */
  sparklers: number;
  colors?: readonly string[];
}

export interface ShellAsk {
  /** Where it bursts: x across and y down the box, 0 to 1. Left out, it
      picks a spot in the top half. */
  x?: number;
  y?: number;
  kind?: Kind;
  /** A big one: twice the scraps, and a shock ring as it goes off */
  big?: boolean;
  /** Seconds before it sets off */
  delay?: number;
}

export interface FireworksEffect extends Effect {
  /** Sends one shell up */
  fire: (time: number, ask?: ShellAsk) => void;
  /** Goes off on the spot, with no climb: scraps every way and a ring */
  burst: (time: number, x?: number, y?: number) => void;
  setSparklers: (count: number) => void;
}

interface Bang {
  burst: Burst;
  shock: Shock;
}

export function createFireworks(
  { scene, camera, view }: EffectKit,
  o: FireworksOptions
): FireworksEffect {
  const own = inksOf(o.colors, []);
  const sparks = createCloud(
    new OctahedronGeometry(1, 0),
    new MeshBasicMaterial(),
    1600
  );
  scene.add(sparks.mesh);
  const rings = createRings(scene, 8);
  /** No two of these go off the same way */
  const salt = Math.random() * 100;
  let made = 0;
  let shells: Shell[] = [];
  let bangs: Bang[] = [];
  let jets: Jet[] = [];
  let sparklers = o.sparklers;

  /** Two inks for the next thing to go off */
  const pair = (i: number): Color[] =>
    own.length > 0
      ? [own[i % own.length], own[(i + 1) % own.length]]
      : SHELL_INKS[i % SHELL_INKS.length];
  /** How big things are, for a box this size: 1 at about 540 pixels */
  const grown = () => clamp(Math.min(view.w, view.h) / 9, 0.3, 1.4);
  const spot = (x: number, y: number) =>
    new Vector3((x - 0.5) * view.w, (1 - y) * view.h, 0);

  const layJets = () => {
    const tall = Math.min(1.9, view.h * 0.4);
    jets = Array.from({ length: Math.max(0, sparklers) }, (_, at) => ({
      from: new Vector3(-view.w / 2 + (view.w * (at + 0.5)) / sparklers, 0, 0),
      along: new Vector3(0, tall, 0),
      n: 12,
      spread: 0.5,
      size: 0.1,
      rate: 1.5,
      inks: own.length > 0 ? own : [INK.amber, INK.paper3, INK.pink],
      seed: 7 + at * 31,
    }));
  };
  layJets();

  /** What a shell of each kind is made of: a willow is wider, of finer
      stuff, and hangs and falls with a tail behind every scrap */
  const cut = (kind: Kind, big: boolean, key: number) => {
    const size = grown();
    const reach = (big ? 3 : 1.7 + hash(key * 1.9 + 4)) * size;
    if (kind === "willow") {
      return {
        reach: reach * 1.4,
        size: 0.19 * size ** 0.5,
        life: 2.9,
        drop: 3.4 * size,
        tails: 3,
      };
    }
    return {
      reach,
      size: (big ? 0.3 : 0.23) * size ** 0.5,
      life: 2,
      drop: 0.9 * size,
      tails: 1,
    };
  };

  return {
    fire(time, ask = {}) {
      const i = made++;
      const key = i + salt;
      const x = ask.x ?? 0.12 + 0.76 * hash(key * 5.1 + 1);
      const y = ask.y ?? 0.1 + 0.34 * hash(key * 7.7 + 3);
      const kind = ask.kind ?? (i % 4 === 1 ? "ring" : "ball");
      const big = ask.big ?? kind === "willow";
      const top = spot(x, y);
      shells.push({
        ...cut(kind, big, key),
        at: time + RISE + (ask.delay ?? 0),
        from: new Vector3(top.x - (x * 2 - 1) * 0.6, -0.6, 0),
        top,
        n: big ? 62 : 32,
        inks: pair(i),
        kind,
        seed: 40 + key * 13.7,
        big,
      });
    },
    burst(time, x = 0.5, y = 0.5) {
      const i = made++;
      const inks = pair(i);
      const from = spot(x, y);
      const size = grown();
      const reach = 2.2 * size;
      bangs.push({
        burst: {
          at: time,
          life: 1.1,
          from,
          n: 40,
          reach,
          size: 0.2 * size ** 0.5,
          drop: 0.8 * size,
          inks,
          seed: 11 + (i + salt) * 7.3,
        },
        shock: {
          at: time,
          life: 0.7,
          from,
          r0: 0.2,
          r1: reach * 1.2,
          ink: inks[0],
        },
      });
    },
    setSparklers(count) {
      sparklers = count;
      layJets();
    },
    resized: layJets,
    frame(time) {
      sparks.begin();
      rings.begin();
      for (const sh of shells) {
        drawClimb(sparks, time, sh, [
          own.length > 0 ? sh.inks[1] : INK.paper3,
          own.length > 0 ? sh.inks[0] : INK.amber,
        ]);
        drawBang(sparks, time, sh, view);
        if (sh.big) {
          rings.draw(
            time,
            {
              at: sh.at,
              life: 0.9,
              from: sh.top,
              r0: 0.3,
              r1: sh.reach * 1.5,
              ink: sh.inks[0],
            },
            camera
          );
        }
      }
      for (const bang of bangs) {
        drawBurst(sparks, time, bang.burst);
        rings.draw(time, bang.shock, camera);
      }
      for (const jet of jets) {
        drawJet(sparks, time, jet);
      }
      sparks.end();
      rings.end();
      shells = shells.filter((sh) => time < sh.at + sh.life);
      bangs = bangs.filter((b) => time < b.burst.at + b.burst.life);
      return shells.length + bangs.length + jets.length > 0;
    },
  };
}
