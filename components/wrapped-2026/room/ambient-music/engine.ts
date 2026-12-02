/* The music engine: one audio context, a gentle compressor, a shared reverb
   and one player per track. Notes are scheduled a bar at a time, about a
   second and a half ahead, from a quarter second timer, so nothing runs per
   frame. Switching tracks crossfades the old player out and the new one in.
   It works the same on an OfflineAudioContext, which is how the samples in
   the pull request were rendered. */

import { dust, type Kit, makeImpulse } from "./kit";
import { Arranger, PHASE_TONE, type Phase, type TrackDef } from "./song";
import { hashString, makeRng } from "./theory";
import { TRACKS, type TrackId } from "./tracks";

const LOOKAHEAD = 1.5;
const TICK_MS = 250;
/** Overall loudness at the top volume: soft, about -18 LUFS */
const MIX = 0.62;

class Player {
  readonly id: TrackId;
  readonly def: TrackDef;
  private readonly ctx: BaseAudioContext;
  private readonly arranger: Arranger;
  private readonly kit: Kit;
  private readonly tone: BiquadFilterNode;
  private readonly fade: GainNode;
  private readonly wetFade: GainNode;
  private readonly sources: AudioScheduledSourceNode[] = [];
  private nextBar: number;
  /** When it stops for good, once faded out */
  endsAt = Number.POSITIVE_INFINITY;

  constructor(
    ctx: BaseAudioContext,
    id: TrackId,
    seed: number,
    start: number,
    phase: Phase,
    mix: AudioNode,
    verb: AudioNode
  ) {
    this.ctx = ctx;
    this.id = id;
    this.def = TRACKS[id];
    const rng = makeRng(seed + hashString(id));
    this.arranger = new Arranger(this.def, rng);

    const dry = ctx.createGain();
    this.tone = ctx.createBiquadFilter();
    this.tone.type = "lowpass";
    this.tone.Q.value = 0.5;
    this.tone.frequency.value = this.cutoff(phase);
    this.fade = ctx.createGain();
    this.fade.gain.value = 0;
    dry.connect(this.tone).connect(this.fade).connect(mix);

    const wet = ctx.createGain();
    this.wetFade = ctx.createGain();
    this.wetFade.gain.value = 0;
    wet.connect(this.wetFade).connect(verb);

    // A slow tape wobble, a few cents either way
    const wowOsc = ctx.createOscillator();
    wowOsc.frequency.value = 0.42;
    const wow = ctx.createGain();
    wow.gain.value = 6;
    wowOsc.connect(wow);
    wowOsc.start(start);
    this.sources.push(wowOsc);

    this.kit = { ctx, dry, wet, wow, rng };
    if (this.def.dust > 0) {
      this.sources.push(dust(this.kit, start, this.def.dust));
    }
    this.nextBar = start;
  }

  private cutoff(phase: Phase) {
    return Math.max(900, this.def.tone * PHASE_TONE[phase]);
  }

  setPhase(phase: Phase) {
    const now = this.ctx.currentTime;
    this.tone.frequency.cancelScheduledValues(now);
    this.tone.frequency.setTargetAtTime(this.cutoff(phase), now, 1.5);
  }

  fadeTo(level: number, at: number, seconds: number) {
    const target = level * this.def.level;
    for (const g of [this.fade.gain, this.wetFade.gain]) {
      g.cancelScheduledValues(at);
      g.setValueAtTime(g.value, at);
      g.linearRampToValueAtTime(target, at + Math.max(0.02, seconds));
    }
  }

  /** Plan every bar that starts before `until` */
  schedule(until: number, phase: Phase) {
    const now = this.ctx.currentTime;
    if (this.nextBar < now) {
      // Back from a pause: pick up from here, not from where it left off
      this.nextBar = now + 0.05;
    }
    while (this.nextBar < until && this.nextBar < this.endsAt) {
      const bar = this.arranger.next(this.nextBar, phase);
      this.def.bar(this.kit, bar);
      this.nextBar += bar.spb * bar.beats;
    }
  }

  stop(at: number) {
    this.endsAt = at;
    for (const s of this.sources) {
      try {
        s.stop(at);
      } catch {
        // Already stopped
      }
    }
  }

  disconnect() {
    this.fade.disconnect();
    this.wetFade.disconnect();
  }
}

export interface EngineOptions {
  seed?: number;
  phase?: Phase;
  /** 0 to 1 */
  volume?: number;
  /** Run the scheduling timer (false for offline renders) */
  realtime?: boolean;
}

export class MusicEngine {
  readonly ctx: BaseAudioContext;
  private readonly volume: GainNode;
  private readonly duck: GainNode;
  private readonly mix: GainNode;
  private readonly verbIn: GainNode;
  private readonly nodes: AudioNode[];
  private player: Player | null = null;
  private leaving: Player[] = [];
  private phase: Phase;
  private readonly seed: number;
  private readonly realtime: boolean;
  private timer: ReturnType<typeof setInterval> | null = null;

  constructor(ctx: BaseAudioContext, options: EngineOptions = {}) {
    this.ctx = ctx;
    this.seed = options.seed ?? Math.floor(Math.random() * 2 ** 31);
    this.phase = options.phase ?? "day";
    this.realtime = options.realtime ?? true;

    this.mix = ctx.createGain();
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.knee.value = 12;
    comp.ratio.value = 3;
    comp.attack.value = 0.02;
    comp.release.value = 0.3;
    this.duck = ctx.createGain();
    this.volume = ctx.createGain();
    this.volume.gain.value = MIX * (options.volume ?? 1);
    this.mix
      .connect(comp)
      .connect(this.duck)
      .connect(this.volume)
      .connect(ctx.destination);

    this.verbIn = ctx.createGain();
    const verb = ctx.createConvolver();
    verb.buffer = makeImpulse(ctx);
    const verbOut = ctx.createGain();
    verbOut.gain.value = 0.55;
    this.verbIn.connect(verb).connect(verbOut).connect(this.mix);
    this.nodes = [this.mix, comp, this.duck, this.volume, this.verbIn, verb];
  }

  get track(): TrackId | null {
    return this.player?.id ?? null;
  }

  /** Play a track, crossfading from whatever was playing */
  play(id: TrackId, fade = 2) {
    if (this.player?.id === id) {
      return;
    }
    const now = this.ctx.currentTime;
    const old = this.player;
    if (old) {
      old.fadeTo(0, now, fade);
      old.stop(now + fade + 0.1);
      this.leaving.push(old);
    }
    const start = now + 0.06;
    const next = new Player(
      this.ctx,
      id,
      this.seed,
      start,
      this.phase,
      this.mix,
      this.verbIn
    );
    next.fadeTo(1, now, old ? fade : Math.min(fade, 1.5));
    this.player = next;
    this.pump();
  }

  setPhase(phase: Phase) {
    if (phase === this.phase) {
      return;
    }
    this.phase = phase;
    this.player?.setPhase(phase);
  }

  setVolume(volume: number) {
    const g = this.volume.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(MIX * volume, now, 0.08);
  }

  /** Sit back for a moment while the room makes a sound */
  dip(seconds = 0.6) {
    const g = this.duck.gain;
    const now = this.ctx.currentTime;
    g.cancelScheduledValues(now);
    g.setTargetAtTime(0.55, now, 0.03);
    g.setTargetAtTime(1, now + seconds, 0.3);
  }

  /** Schedule ahead; offline renders pass how far */
  pump(until = this.ctx.currentTime + LOOKAHEAD) {
    const now = this.ctx.currentTime;
    this.player?.schedule(until, this.phase);
    this.leaving = this.leaving.filter((p) => {
      if (p.endsAt <= now) {
        p.disconnect();
        return false;
      }
      p.schedule(Math.min(until, p.endsAt), this.phase);
      return true;
    });
  }

  /** Start the scheduling timer (real time only) */
  run() {
    if (!this.realtime || this.timer !== null) {
      return;
    }
    this.pump();
    this.timer = setInterval(() => this.pump(), TICK_MS);
  }

  /** Stop the timer; the context is paused by whoever owns it */
  hold() {
    if (this.timer !== null) {
      clearInterval(this.timer);
      this.timer = null;
    }
  }

  dispose() {
    this.hold();
    const now = this.ctx.currentTime;
    for (const p of [this.player, ...this.leaving]) {
      p?.stop(now);
      p?.disconnect();
    }
    this.player = null;
    this.leaving = [];
    for (const n of this.nodes) {
      n.disconnect();
    }
  }
}
