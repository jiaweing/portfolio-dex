/*
 * The browser plumbing under the in-browser voice: its worker, its Web Audio
 * output, and the numbers the player shows while the model loads and plays.
 */
import type { WorkerOut } from "./kokoro-protocol";

/** Smaller totals are the config files alone, before the model file starts */
const MODEL_MIN_BYTES = 1_000_000;
const WORDS_PER_SECOND = 150 / 60;

export interface ModelLoad {
  /** idle: never asked; download: files coming in (from the network or the
      cache); prepare: files in, model starting; ready: can speak */
  phase: "idle" | "download" | "prepare" | "ready";
  loaded: number;
  total: number;
}

export const IDLE_LOAD: ModelLoad = { phase: "idle", loaded: 0, total: 0 };

/** The small config files report first; a percentage means something only
    once the model file's size is in the total */
export function sizeKnown(total: number) {
  return total >= MODEL_MIN_BYTES;
}

/** The load state after a progress message from the worker */
export function loadFromProgress(loaded: number, total: number): ModelLoad {
  const done = sizeKnown(total) && loaded >= total;
  return { phase: done ? "prepare" : "download", loaded, total };
}

/** Audio made so far, the time it took, and the text it covers */
export interface PaceStats {
  genMs: number;
  audioMs: number;
  chars: number;
}

export const NO_PACE: PaceStats = { genMs: 0, audioMs: 0, chars: 0 };

/** The whole text's length in seconds: measured once a sentence is made,
    a reading-speed guess before */
export function estimateSeconds(text: string, pace: PaceStats, rate: number) {
  if (pace.chars > 0) return (pace.audioMs / 1000 / pace.chars) * text.length;
  const words = text.split(/\s+/).filter(Boolean).length;
  return words / WORDS_PER_SECOND / rate;
}

export interface AudioOutput {
  ctx: AudioContext;
  gain: GainNode;
}

/** Must run inside the press of play, or phones keep the audio muted */
export function openAudioOutput(volume: number): AudioOutput {
  const session = (navigator as unknown as { audioSession?: { type: string } })
    .audioSession;
  // iPhones otherwise mute Web Audio when the ringer is off
  if (session) session.type = "playback";
  const ctx = new AudioContext();
  const gain = ctx.createGain();
  gain.gain.value = volume;
  gain.connect(ctx.destination);
  return { ctx, gain };
}

/** A mono clip from the model as something Web Audio can play */
export function clipBuffer(
  ctx: AudioContext,
  audio: Float32Array,
  sampleRate: number
) {
  const buffer = ctx.createBuffer(1, audio.length, sampleRate);
  buffer.getChannelData(0).set(audio);
  return buffer;
}

export function startKokoroWorker(
  onMessage: (message: WorkerOut) => void,
  onCrash: (message: string) => void
) {
  const worker = new Worker(new URL("./kokoro.worker.ts", import.meta.url), {
    type: "module",
  });
  worker.onmessage = (event: MessageEvent<WorkerOut>) => onMessage(event.data);
  worker.onerror = (event) => onCrash(event.message);
  return worker;
}
