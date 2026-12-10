"use client";

import * as React from "react";
import {
  LS_RATE,
  LS_VOLUME,
  lsReadNumber,
} from "@/hooks/use-speech-synthesis";
import { chunkAt, type SpeechChunk, speechChunks } from "@/lib/tts/chunks";
import type {
  TtsDevice,
  WorkerIn,
  WorkerOut,
} from "@/lib/tts/kokoro-protocol";
import { saveItem } from "@/lib/storage";

/*
 * Reads a post aloud with the Kokoro model in a worker. The text is said one
 * sentence at a time: the first sentence plays as soon as it is made while
 * the next ones are made behind it. Playback runs on Web Audio, so pause and
 * the progress bar follow the real audio clock.
 */

/** No word from the worker for this long while waiting: give up */
const STALL_MS = 45_000;
/** Waiting this long between sentences on a model slower than real time:
    the device voice reads the rest instead */
const UNDERRUN_MS = 1500;
/** Sentences made ahead of the one playing */
const AHEAD = 2;
const WORDS_PER_SECOND = 150 / 60;
/** Smaller totals are the config files alone, before the model file starts */
export const MODEL_MIN_BYTES = 1_000_000;

export type NeuralFailure = "load" | "timeout" | "slow";

export interface ModelLoad {
  /** idle: never asked; download: files coming in (from the network or the
      cache); prepare: files in, model starting; ready: can speak */
  phase: "idle" | "download" | "prepare" | "ready";
  loaded: number;
  total: number;
}

interface Options {
  enabled: boolean;
  /** The model cannot go on; the caller picks up at `charIndex` */
  onFail: (reason: NeuralFailure, charIndex: number, playing: boolean) => void;
  /** Time from pressing play to the first sound */
  onFirstAudio: (ms: number) => void;
}

interface Playing {
  node: AudioBufferSourceNode;
  index: number;
  startedAt: number;
  duration: number;
}

const IDLE_LOAD: ModelLoad = { phase: "idle", loaded: 0, total: 0 };

export function useNeuralSpeech({ enabled, onFail, onFirstAudio }: Options) {
  const [speaking, setSpeaking] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [waiting, setWaiting] = React.useState(false);
  const [load, setLoad] = React.useState<ModelLoad>(IDLE_LOAD);
  const [device, setDevice] = React.useState<TtsDevice | null>(null);
  const [rate, setRateState] = React.useState(() => lsReadNumber(LS_RATE));
  const [volume, setVolumeState] = React.useState(() =>
    lsReadNumber(LS_VOLUME)
  );
  const [progress, setProgress] = React.useState(0);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [totalSeconds, setTotalSeconds] = React.useState(0);
  const [currentCharIndex, setCurrentCharIndex] = React.useState(0);

  const textRef = React.useRef("");
  const chunksRef = React.useRef<SpeechChunk[]>([]);
  const workerRef = React.useRef<Worker | null>(null);
  const ctxRef = React.useRef<AudioContext | null>(null);
  const gainRef = React.useRef<GainNode | null>(null);
  const epochRef = React.useRef(0);
  const playIndexRef = React.useRef(0);
  const buffersRef = React.useRef(new Map<number, AudioBuffer>());
  const requestedRef = React.useRef(new Set<number>());
  const playingRef = React.useRef<Playing | null>(null);
  const speakingRef = React.useRef(false);
  const pausedRef = React.useRef(false);
  const charRef = React.useRef(0);
  const rateRef = React.useRef(rate);
  const volumeRef = React.useRef(volume);
  const stallRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const underrunRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressedAtRef = React.useRef<number | null>(null);
  /** Made audio against the time it took, and seconds per character */
  const statsRef = React.useRef({ genMs: 0, audioMs: 0, chars: 0 });
  const totalRef = React.useRef(0);
  const callbacksRef = React.useRef({ onFail, onFirstAudio });
  callbacksRef.current = { onFail, onFirstAudio };

  const post = React.useCallback((message: WorkerIn) => {
    workerRef.current?.postMessage(message);
  }, []);

  const updateTotal = React.useCallback(() => {
    const text = textRef.current;
    const { audioMs, chars } = statsRef.current;
    const words = text.split(/\s+/).filter(Boolean).length;
    // Measured pace once a sentence is made, a reading-speed guess before
    const total =
      chars > 0
        ? (audioMs / 1000 / chars) * text.length
        : words / WORDS_PER_SECOND / rateRef.current;
    totalRef.current = total;
    setTotalSeconds(total);
  }, []);

  const setChar = React.useCallback((charIndex: number) => {
    const length = textRef.current.length;
    charRef.current = charIndex;
    setCurrentCharIndex(charIndex);
    const percent = length ? Math.min((charIndex / length) * 100, 100) : 0;
    setProgress(percent);
    setElapsedSeconds((percent / 100) * totalRef.current);
  }, []);

  const clearTimers = React.useCallback(() => {
    if (stallRef.current) clearTimeout(stallRef.current);
    if (underrunRef.current) clearTimeout(underrunRef.current);
    stallRef.current = null;
    underrunRef.current = null;
  }, []);

  const stopSource = React.useCallback(() => {
    const playing = playingRef.current;
    playingRef.current = null;
    if (playing) {
      playing.node.onended = null;
      try {
        playing.node.stop();
      } catch {
        // It had already ended
      }
    }
  }, []);

  /** Drops everything asked for and playing, and starts a new run */
  const reset = React.useCallback(() => {
    epochRef.current += 1;
    stopSource();
    clearTimers();
    buffersRef.current.clear();
    requestedRef.current.clear();
    post({ type: "cancel" });
  }, [stopSource, clearTimers, post]);

  const setActive = React.useCallback((active: boolean) => {
    speakingRef.current = active;
    pausedRef.current = false;
    setSpeaking(active);
    setPaused(false);
    setWaiting(false);
  }, []);

  const fail = React.useCallback(
    (reason: NeuralFailure) => {
      const playing = speakingRef.current && !pausedRef.current;
      const charIndex = charRef.current;
      reset();
      setActive(false);
      setLoad(IDLE_LOAD);
      // The device voice reads from here on: free the model's memory
      workerRef.current?.terminate();
      workerRef.current = null;
      callbacksRef.current.onFail(reason, charIndex, playing);
    },
    [reset, setActive]
  );

  const armStall = React.useCallback(() => {
    if (stallRef.current) clearTimeout(stallRef.current);
    stallRef.current = setTimeout(() => fail("timeout"), STALL_MS);
  }, [fail]);

  const request = React.useCallback(
    (index: number) => {
      const chunk = chunksRef.current[index];
      if (
        !chunk ||
        buffersRef.current.has(index) ||
        requestedRef.current.has(index)
      ) {
        return;
      }
      requestedRef.current.add(index);
      post({
        type: "say",
        epoch: epochRef.current,
        index,
        text: chunk.say,
        speed: rateRef.current,
      });
    },
    [post]
  );

  const fillAhead = React.useCallback(() => {
    for (let i = 0; i <= AHEAD; i++) request(playIndexRef.current + i);
  }, [request]);

  const finish = React.useCallback(() => {
    reset();
    setActive(false);
    setChar(textRef.current.length);
  }, [reset, setActive, setChar]);

  // playChunk and next call each other; the ref breaks the cycle
  const nextRef = React.useRef<(index: number) => void>(() => undefined);

  const playChunk = React.useCallback(
    (index: number) => {
      const ctx = ctxRef.current;
      const gain = gainRef.current;
      const buffer = buffersRef.current.get(index);
      if (!(ctx && gain && buffer)) return;
      const node = ctx.createBufferSource();
      node.buffer = buffer;
      node.connect(gain);
      node.onended = () => {
        if (playingRef.current?.node !== node) return;
        playingRef.current = null;
        buffersRef.current.delete(index);
        nextRef.current(index + 1);
      };
      node.start();
      playingRef.current = {
        node,
        index,
        startedAt: ctx.currentTime,
        duration: buffer.duration,
      };
      clearTimers();
      setWaiting(false);
      if (pressedAtRef.current !== null) {
        callbacksRef.current.onFirstAudio(
          Math.round(performance.now() - pressedAtRef.current)
        );
        pressedAtRef.current = null;
      }
      fillAhead();
    },
    [clearTimers, fillAhead]
  );

  const next = React.useCallback(
    (index: number) => {
      playIndexRef.current = index;
      const chunk = chunksRef.current[index];
      if (!chunk) {
        finish();
        return;
      }
      setChar(chunk.start);
      if (buffersRef.current.has(index)) {
        if (!pausedRef.current) playChunk(index);
        return;
      }
      setWaiting(true);
      fillAhead();
      armStall();
      const { genMs, audioMs } = statsRef.current;
      const epoch = epochRef.current;
      underrunRef.current = setTimeout(() => {
        const stillWaiting =
          epoch === epochRef.current &&
          !playingRef.current &&
          !pausedRef.current;
        if (stillWaiting && audioMs > 0 && genMs > audioMs) fail("slow");
      }, UNDERRUN_MS);
    },
    [finish, setChar, playChunk, fillAhead, armStall, fail]
  );
  nextRef.current = next;

  const onMessage = React.useCallback(
    (message: WorkerOut) => {
      if (message.type === "device") {
        setDevice(message.device);
      } else if (message.type === "progress") {
        // The small config files finish first; only the model file's size
        // makes the total worth calling done
        const done =
          message.total > MODEL_MIN_BYTES && message.loaded >= message.total;
        setLoad({
          phase: done ? "prepare" : "download",
          loaded: message.loaded,
          total: message.total,
        });
        if (speakingRef.current && !pausedRef.current) armStall();
      } else if (message.type === "ready") {
        setLoad((current) => ({ ...current, phase: "ready" }));
        if (speakingRef.current && !pausedRef.current) armStall();
      } else if (message.type === "error") {
        console.error("Read aloud model failed:", message.message);
        fail("load");
      } else if (message.type === "audio") {
        const ctx = ctxRef.current;
        const chunk = chunksRef.current[message.index];
        if (message.epoch !== epochRef.current || !ctx || !chunk) return;
        const buffer = ctx.createBuffer(
          1,
          message.audio.length,
          message.sampleRate
        );
        buffer.getChannelData(0).set(message.audio);
        buffersRef.current.set(message.index, buffer);
        const stats = statsRef.current;
        stats.genMs += message.ms;
        stats.audioMs += buffer.duration * 1000;
        stats.chars += chunk.end - chunk.start;
        updateTotal();
        const idle = !(playingRef.current || pausedRef.current);
        if (message.index === playIndexRef.current && idle) {
          playChunk(message.index);
        }
      }
    },
    [armStall, fail, playChunk, updateTotal]
  );
  const onMessageRef = React.useRef(onMessage);
  onMessageRef.current = onMessage;

  const ensureAudio = React.useCallback(() => {
    if (!ctxRef.current) {
      const session = (
        navigator as unknown as { audioSession?: { type: string } }
      ).audioSession;
      // iPhones otherwise mute Web Audio when the ringer is off
      if (session) session.type = "playback";
      const ctx = new AudioContext();
      const gain = ctx.createGain();
      gain.gain.value = volumeRef.current;
      gain.connect(ctx.destination);
      ctxRef.current = ctx;
      gainRef.current = gain;
    }
    ctxRef.current.resume().catch(() => undefined);
  }, []);

  const ensureWorker = React.useCallback(() => {
    if (workerRef.current) return;
    const worker = new Worker(
      new URL("../lib/tts/kokoro.worker.ts", import.meta.url),
      { type: "module" }
    );
    worker.onmessage = (event: MessageEvent<WorkerOut>) =>
      onMessageRef.current(event.data);
    worker.onerror = (event) => {
      console.error("Read aloud worker failed:", event.message);
      worker.terminate();
      workerRef.current = null;
      fail("load");
    };
    workerRef.current = worker;
  }, [fail]);

  const startFrom = React.useCallback(
    (index: number) => {
      reset();
      playIndexRef.current = index;
      setChar(chunksRef.current[index]?.start ?? textRef.current.length);
      setWaiting(true);
      fillAhead();
      if (!pausedRef.current) armStall();
    },
    [reset, setChar, fillAhead, armStall]
  );

  const setText = React.useCallback(
    (text: string) => {
      if (textRef.current === text) return;
      textRef.current = text;
      chunksRef.current = speechChunks(text);
      statsRef.current = { genMs: 0, audioMs: 0, chars: 0 };
      updateTotal();
      if (!speakingRef.current) setChar(0);
    },
    [updateTotal, setChar]
  );

  /** Plays from the read position; the model loads on the first play */
  const speak = React.useCallback(
    (text: string) => {
      if (!enabled) return;
      setText(text);
      ensureAudio();
      ensureWorker();
      post({ type: "load" });
      setLoad((current) =>
        current.phase === "idle" ? { ...current, phase: "download" } : current
      );
      pressedAtRef.current = performance.now();
      const from = charRef.current >= text.length ? 0 : charRef.current;
      setActive(true);
      startFrom(chunkAt(chunksRef.current, from));
    },
    [enabled, setText, ensureAudio, ensureWorker, post, setActive, startFrom]
  );

  const cancel = React.useCallback(() => {
    reset();
    setActive(false);
    pressedAtRef.current = null;
    setChar(0);
  }, [reset, setActive, setChar]);

  const pause = React.useCallback(() => {
    if (!speakingRef.current || pausedRef.current) return;
    pausedRef.current = true;
    setPaused(true);
    clearTimers();
    ctxRef.current?.suspend().catch(() => undefined);
  }, [clearTimers]);

  const resume = React.useCallback(() => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    setPaused(false);
    ctxRef.current?.resume().catch(() => undefined);
    if (playingRef.current) return;
    if (buffersRef.current.has(playIndexRef.current)) {
      playChunk(playIndexRef.current);
    } else {
      armStall();
    }
  }, [playChunk, armStall]);

  const seekToChar = React.useCallback(
    (charIndex: number) => {
      const text = textRef.current;
      const clamped = Math.min(Math.max(charIndex, 0), text.length);
      charRef.current = clamped;
      if (speakingRef.current) {
        startFrom(chunkAt(chunksRef.current, clamped));
      } else {
        speak(text);
      }
    },
    [startFrom, speak]
  );

  const seek = React.useCallback(
    (percent: number) => {
      const text = textRef.current;
      const clamped = Math.min(Math.max(percent, 0), 100);
      const charIndex = Math.floor((clamped / 100) * text.length);
      if (speakingRef.current) {
        startFrom(chunkAt(chunksRef.current, charIndex));
      } else {
        setChar(charIndex);
      }
    },
    [startFrom, setChar]
  );

  const setRate = React.useCallback(
    (next: number) => {
      rateRef.current = next;
      setRateState(next);
      saveItem(LS_RATE, String(next));
      statsRef.current = { genMs: 0, audioMs: 0, chars: 0 };
      updateTotal();
      // Clips already made are at the old speed: make them again
      if (speakingRef.current) startFrom(playIndexRef.current);
    },
    [updateTotal, startFrom]
  );

  const setVolume = React.useCallback((next: number) => {
    volumeRef.current = next;
    setVolumeState(next);
    saveItem(LS_VOLUME, String(next));
    if (gainRef.current) gainRef.current.gain.value = next;
  }, []);

  // Moves the highlight and the bar through the sentence as it plays
  React.useEffect(() => {
    if (!speaking) return;
    const timer = setInterval(() => {
      const playing = playingRef.current;
      const ctx = ctxRef.current;
      const chunk = playing && chunksRef.current[playing.index];
      if (!(playing && ctx && chunk) || pausedRef.current) return;
      const fraction = Math.min(
        (ctx.currentTime - playing.startedAt) / playing.duration,
        1
      );
      setChar(chunk.start + Math.floor(fraction * (chunk.end - chunk.start)));
    }, 100);
    return () => clearInterval(timer);
  }, [speaking, setChar]);

  React.useEffect(
    () => () => {
      clearTimers();
      stopSource();
      workerRef.current?.terminate();
      ctxRef.current?.close().catch(() => undefined);
    },
    [clearTimers, stopSource]
  );

  return {
    setText,
    speak,
    cancel,
    pause,
    resume,
    seek,
    seekToChar,
    speaking,
    paused,
    waiting,
    load,
    device,
    rate,
    setRate,
    volume,
    setVolume,
    progress,
    elapsedSeconds,
    totalSeconds,
    currentCharIndex,
  };
}
