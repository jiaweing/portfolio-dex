import { type Mesh, Vector3 } from "three";
import { DEG, hash } from "@/lib/math";
import { HOME_AZ } from "../builders/base";
import { FIRE } from "../effects/embers";
import { INK } from "../kit";
import { easeBack } from "../motion";
import {
  anyWay,
  type Burst,
  drawBurst,
  drawJet,
  type Jet,
  type Shock,
} from "./fx";
import type { LiveKit, LiveShow } from "./kit";
import {
  buildBeam,
  buildBubble,
  buildFlame,
  buildFlare,
  buildRock,
  type Flame,
  SHIELD,
  trail,
} from "./models";
import { drawEmbers, drawPanes } from "./strike-debris";
import {
  AZ0,
  BLAST,
  BREAK,
  CHARGE,
  COMES,
  CUES,
  FAR,
  FIRE_AT,
  FLY,
  HITS,
  type Hit,
  planBlasts,
  planHits,
  planShocks,
  SHELL,
  SKY,
  UP_AT,
} from "./strike-plan";
import { bump, knock, ramp, track } from "./timing";

/* Meteor storm. A shield goes up round the room and takes nine hits, each
   one closer on the heels of the last, until it breaks. Then the big one
   comes down over the room, the room charges up, and a beam from the middle
   of it holds the thing off and blows it apart. The timings and what goes
   off when are in strike-plan.ts. */

/** How big the big one is, across its middle */
const BIG = 3.3;
const UP = new Vector3(0, 1, 0);

export function createStrike(k: LiveKit): LiveShow {
  const { s, paper, fx, sparks, rings, lamp, props, st } = k;
  const C = s.centre;

  let made:
    | {
        bubble: ReturnType<typeof buildBubble>;
        rocks: Mesh[];
        tails: Flame[];
        boss: Mesh;
        bossTail: Flame;
        beam: ReturnType<typeof buildBeam>;
        flares: ReturnType<typeof buildFlare>[];
      }
    | undefined;
  let hits: Hit[] = [];
  const far = new Vector3();
  const near = new Vector3();
  const bossAt = new Vector3();
  const blastAt = new Vector3();
  const muzzle = new Vector3();
  const back = new Vector3();
  const spot = new Vector3();
  const way = new Vector3();
  let blasts: Burst[] = [];
  let shocks: Shock[] = [];
  const spray: Jet = {
    from: new Vector3(),
    along: new Vector3(),
    n: 22,
    spread: 2.4,
    size: 0.13,
    rate: 2.4,
    inks: [FIRE.core, FIRE.mid, FIRE.outer],
    seed: 77,
  };

  const build = () => {
    const bubble = buildBubble();
    const rocks = [0, 1, 2].map((i) => buildRock(paper, 10 + i * 9, true));
    const tails = [0, 1, 2].map(() => buildFlame());
    const boss = buildRock(paper, 71, true);
    const bossTail = buildFlame();
    const beam = buildBeam();
    const flares = [buildFlare(), buildFlare()];
    for (const rock of [...rocks, boss]) {
      rock.visible = false;
    }
    s.scene.add(
      bubble.bubble,
      ...rocks,
      ...tails.map((t) => t.flame),
      boss,
      bossTail.flame,
      beam,
      ...flares
    );
    return { bubble, rocks, tails, boss, bossTail, beam, flares };
  };

  const start = () => {
    made ??= build();
    // Everything is laid out as the wide shot sees it
    k.basis(AZ0, 15);
    const { right, up, dir } = k;
    hits = planHits(C, right, up, dir);
    far.copy(C).addScaledVector(right, 15).addScaledVector(up, 13);
    near.copy(C).addScaledVector(right, 4.7).addScaledVector(up, 5);
    blastAt.copy(far).lerp(near, 0.92);
    back.copy(far).sub(near).normalize();
    muzzle.set(C.x, 2.8, C.z);
    blasts = planBlasts(blastAt);
    shocks = planShocks(C, muzzle, blastAt);
  };

  /** The nine, and what each does to the shield. Returns how hard the last
      one is still ringing, 0 to 1. */
  const storm = (T: number, gone: boolean) => {
    if (!made) {
      return 0;
    }
    let ring = 0;
    let last = hits[0];
    for (const rock of made.rocks) {
      rock.visible = false;
    }
    for (const tail of made.tails) {
      tail.flame.visible = false;
    }
    hits.forEach((h, i) => {
      const e = (T - (h.at - FLY)) / FLY;
      if (e > 0 && e < 1 && !gone) {
        const rock = made?.rocks[i % 3];
        const tail = made?.tails[i % 3];
        if (rock && tail) {
          rock.visible = true;
          rock.position.copy(h.point).addScaledVector(h.travel, -FAR * (1 - e));
          rock.scale.setScalar(h.size);
          rock.rotation.set(T * 5 + i, T * 3.3, i);
          way.copy(h.travel).negate();
          trail(tail, rock.position, way, h.size * 0.95, h.size * 6, T, i);
        }
      }
      const rang = knock(T, h.at, 0.45);
      if (rang > 0) {
        ring = Math.max(ring, rang);
        last = h;
      }
      drawBurst(sparks, T, h.burst);
      rings.draw(T, h.ripple, s.camera);
    });
    if (T < BREAK + 0.3) {
      lamp.color.copy(SHIELD);
      lamp.position.copy(last.point);
      lamp.intensity = 16 * ring;
    }
    return ring;
  };

  const shield = (T: number, ring: number, gone: boolean) => {
    if (!made) {
      return;
    }
    const { bubble, fill, edge } = made.bubble;
    bubble.visible = T > UP_AT && T < BREAK && !gone;
    const grow = easeBack(ramp(T, UP_AT, UP_AT + 0.6));
    bubble.position.copy(C);
    bubble.scale.setScalar(SHELL * grow * (1 + 0.012 * Math.sin(T * 9)));
    // Near the end it is failing, and flickers
    const failing = T > 6.4 && hash(Math.floor(T * 24)) < 0.4 ? 0.25 : 1;
    fill.opacity = 0.07 + 0.3 * ring;
    edge.opacity = (0.38 + 0.6 * ring) * failing;
  };

  /** The big one comes down over the room and is held there */
  const comes = (T: number, held: boolean, gone: boolean) => {
    if (!made) {
      return;
    }
    const { boss, bossTail } = made;
    const e = track(
      [
        [COMES, 0],
        [CHARGE + 0.1, 0.6],
        [FIRE_AT, 0.85],
        [BLAST, 0.92],
      ],
      T
    );
    bossAt.copy(far).lerp(near, e);
    if (held) {
      bossAt.addScaledVector(back, 0.06 * Math.sin(T * 61));
    }
    const here = T > COMES - 0.1 && T < BLAST && !gone;
    boss.visible = here;
    bossTail.flame.visible = false;
    if (!here) {
      return;
    }
    boss.position.copy(bossAt);
    boss.scale.setScalar(BIG * (1 + 0.07 * ramp(T, FIRE_AT, BLAST)));
    boss.rotation.set(T * 0.22, T * 0.31, 0.4);
    trail(bossTail, bossAt, back, BIG * 0.8, BIG * 4, T, 7);
    lamp.color.copy(FIRE.outer);
    lamp.position.copy(bossAt).lerp(C, 0.4);
    lamp.intensity = 12 * ramp(T, COMES + 0.4, CHARGE) + (held ? 10 : 0);
  };

  /** Sparks falling in on the middle of the room */
  const gather = (T: number, charge: number) => {
    for (let i = 0; i < 26; i++) {
      const p = (hash(i) + T * 1.5) % 1;
      anyWay(way, i + 50);
      way.y = Math.abs(way.y);
      spot.copy(muzzle).addScaledVector(way, 2.6 * (1 - p));
      sparks.put(
        spot,
        (0.02 + 0.07 * p) * charge,
        i % 2 === 0 ? INK.cyan : INK.paper3
      );
    }
  };

  /** The room charges up: sparks fall in on the middle of it, and the
      monitors tear */
  const charges = (T: number, time: number) => {
    const charge = ramp(T, CHARGE, FIRE_AT);
    fx.glow = 3 * charge * (1 - ramp(T, BLAST, BLAST + 1.2));
    if (T >= BLAST) {
      if (!st.clean) {
        st.clean = true;
        s.screens.glitch(0, 0);
      }
      return;
    }
    if (T >= CHARGE && time - st.glitchAt > 0.09) {
      st.glitchAt = time;
      st.clean = false;
      s.screens.glitch(0.4 + 0.6 * charge, Math.floor(time * 11));
    }
    if (charge > 0 && T < FIRE_AT) {
      gather(T, charge);
    }
  };

  /** The beam, from the middle of the room up into the thing */
  const fires = (T: number, held: boolean, gone: boolean) => {
    if (!made) {
      return;
    }
    made.beam.visible = held && !gone;
    for (const flare of made.flares) {
      flare.visible = made.beam.visible;
    }
    if (!held) {
      return;
    }
    way.copy(bossAt).sub(muzzle);
    const reach = way.length();
    way.normalize();
    const wide =
      (0.2 + 0.34 * ramp(T, FIRE_AT, FIRE_AT + 0.25)) *
        (1 + 0.16 * Math.sin(T * 50)) +
      0.3 * ramp(T, BLAST - 0.7, BLAST);
    made.beam.position.copy(muzzle);
    made.beam.quaternion.setFromUnitVectors(UP, way);
    made.beam.scale.set(wide, reach, wide);
    // White hot where it leaves the room and where it lands: two stars,
    // a little toward the camera so nothing hides them
    k.basis(s.view.az, s.view.el / DEG);
    made.flares.forEach((flare, i) => {
      flare.position
        .copy(i === 0 ? muzzle : bossAt)
        .addScaledVector(way, i === 0 ? 0 : -BIG * 0.9)
        .addScaledVector(k.dir, 1.4);
      flare.quaternion.copy(s.camera.quaternion);
      flare.rotateZ(T * (i === 0 ? 2.4 : -3.1));
      flare.scale.setScalar(
        wide * (i === 0 ? 2.1 : 3.3) * (1 + 0.2 * Math.sin(T * 43 + i))
      );
    });
    // And the thing sprays back at the room
    spray.from.copy(bossAt).addScaledVector(way, -BIG);
    spray.along.copy(way).multiplyScalar(-2.6);
    drawJet(sparks, T, spray);
  };

  /** The three biggest pieces of it, thrown clear and falling */
  const chunks = (T: number) => {
    const p = (T - BLAST) / 2.3;
    if (!made || p >= 1) {
      return;
    }
    const flew = 1 - (1 - p) ** 3;
    made.rocks.forEach((rock, i) => {
      anyWay(way, i * 5.3 + 1.4);
      rock.visible = true;
      rock.position.copy(blastAt).addScaledVector(way, 1.5 + 7.5 * flew);
      rock.position.y -= 5 * p * p;
      rock.scale.setScalar(1.25 * (1 - 0.5 * p));
      rock.rotation.set(T * 4 + i, T * 2.7, i);
    });
  };

  /** It goes up, and what is left of it comes down slowly, still glowing */
  const blows = (T: number) => {
    for (const b of blasts) {
      drawBurst(sparks, T, b);
    }
    k.flash(knock(T, BLAST, 0.75));
    if (T <= BLAST) {
      return;
    }
    lamp.color.copy(FIRE.core);
    lamp.position.copy(blastAt);
    lamp.intensity = 34 * knock(T, BLAST, 0.9);
    chunks(T);
    if (T > BLAST + 0.6) {
      k.confetti();
    }
    drawEmbers(sparks, C, T);
  };

  const camera = (T: number) => {
    const fit = s.fit();
    if (T < 4.9) {
      k.aim(1, AZ0 + 0.012 * T, 15, fit * 1.55, C.x, C.y + 0.7, C.z);
    } else if (T < BREAK + 0.15) {
      // In close: the room takes it on the chin
      k.aim(2, AZ0 + 0.55, 26, fit * 1.1, C.x, C.y + 0.3, C.z);
    } else if (T < FIRE_AT - 0.3) {
      // Low and wide, to see how big it is
      k.aim(3, AZ0 - 0.14, 11, fit * 2.5, C.x + 2, C.y + 3, C.z);
    } else if (T < BLAST + 0.9) {
      k.aim(4, AZ0 + 0.06, 17, fit * 2.3, C.x + 1.6, C.y + 2.6, C.z);
    } else {
      // No cut for the last one: it drifts back in over the wreckage
      fx.pace = 1.1;
      k.aim(4, HOME_AZ + 0.2, 23, fit * 1.4, C.x, C.y + 0.6, C.z);
    }
  };

  /** The light, the shake and the sky: how it all feels */
  const mood = (T: number, time: number, ring: number, held: boolean) => {
    const shadow = T < BLAST ? ramp(T, COMES + 0.4, CHARGE) : 0;
    fx.night = T < BLAST + 2 ? 1 : null;
    fx.light =
      1 -
      0.38 * shadow +
      0.4 * ring +
      (held ? 0.2 : 0) +
      1.2 * knock(T, BLAST, 0.6);
    fx.shake =
      0.013 * ring +
      0.018 * knock(T, BREAK, 0.6) +
      0.004 * shadow +
      (held ? 0.008 : 0) +
      0.036 * knock(T, BLAST, 1.3);
    k.flash(0.3 * knock(T, BREAK, 0.4), SHIELD);
    const glow = 0.9 * ramp(T, COMES, CHARGE) + (held ? 0.25 : 0);
    k.paint(
      {
        alpha: ramp(T, 0, 0.7) * (1 - ramp(T, BLAST + 1, BLAST + 4.5)),
        ...SKY,
        streak: 0.55 * (1 - ramp(T, BLAST - 0.2, BLAST + 0.5)),
        dir: [-0.72, -0.69],
        speed: 1.5,
        inks: [INK.amber, INK.paper3, INK.pink, INK.amber],
        stars: 0.5,
        centre: k.onScreen(bossAt),
        glow: T < BLAST ? glow : 0,
        glowInk: FIRE.outer,
      },
      time
    );
  };

  const step = (T: number, time: number, out: number) => {
    const gone = out > 0.25;
    const held = T >= FIRE_AT && T < BLAST;
    const ring = storm(T, gone);
    shield(T, ring, gone);
    drawPanes(sparks, C, T);
    comes(T, held, gone);
    charges(T, time);
    fires(T, held, gone);
    blows(T);
    for (const shock of shocks) {
      rings.draw(T, shock, s.camera);
    }
    // The room kicks as the beam goes off, and shudders while it holds
    k.pose(
      0,
      -0.14 * knock(T, FIRE_AT, 0.5) - (held ? 0.02 * Math.sin(T * 71) : 0),
      0,
      0,
      0
    );
    mood(T, time, ring, held);
    camera(T);
  };

  return {
    cues: CUES,
    start,
    step,
    late(T) {
      let hop = 0.24 * bump(T, BLAST, BLAST + 0.45);
      for (const at of HITS) {
        hop += 0.08 * bump(T, at, at + 0.3);
      }
      let rattle = 0;
      if (T >= FIRE_AT && T < BLAST) {
        rattle = 0.014;
      } else if (T < FIRE_AT) {
        rattle = 0.008 * ramp(T, CHARGE, FIRE_AT);
      }
      props.jolt(hop, rattle, T);
    },
    end() {
      if (!made) {
        return;
      }
      made.bubble.bubble.visible = false;
      made.boss.visible = false;
      made.bossTail.flame.visible = false;
      made.beam.visible = false;
      for (const flare of made.flares) {
        flare.visible = false;
      }
      for (const rock of made.rocks) {
        rock.visible = false;
      }
      for (const tail of made.tails) {
        tail.flame.visible = false;
      }
    },
  };
}
