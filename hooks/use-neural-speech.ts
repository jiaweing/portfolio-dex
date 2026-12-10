"use client";

import * as React from "react";
import { useSpeechPosition } from "@/hooks/use-speech-position";
import {
  LS_RATE,
  LS_VOLUME,
  lsReadNumber,
} from "@/hooks/use-speech-synthesis";
import { saveItem } from "@/lib/storage";
import { chunkAt, type SpeechChunk, speechChunks } from "@/lib/tts/chunks";
import {
  KOKORO_LIBRARY,
  type TtsDevice,
  type WorkerIn,
  type WorkerOut,
} from "@/lib/tts/kokoro-protocol";
import {
  type AudioOutput,
  clipBuffer,
  IDLE_LOAD,
  loadFromProgress,
  type ModelLoad,
  NO_PACE,
  openAudioOutput,
  startKokoroWorker,
} from "@/lib/tts/neural-audio";
import { gpuAllowed } from "@/lib/tts/support";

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

export type NeuralFailure = "load" | "timeout" | "slow";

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

  const textRef = React.useRef("");
  const chunksRef = React.useRef<SpeechChunk[]>([]);
  const workerRef = React.useRef<Worker | null>(null);
  const outputRef = React.useRef<AudioOutput | null>(null);
  const epochRef = React.useRef(0);
  const playIndexRef = React.useRef(0);
  const buffersRef = React.useRef(new Map<number, AudioBuffer>());
  const requestedRef = React.useRef(new Set<number>());
  const playingRef = React.useRef<Playing | null>(null);
  const speakingRef = React.useRef(false);
  const pausedRef = React.useRef(false);
  const rateRef = React.useRef(rate);
  const volumeRef = React.useRef(volume);
  const stallRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const underrunRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const pressedAtRef = React.useRef<number | null>(null);
  const callbacksRef = React.useRef({ onFail, onFirstAudio });
  callbacksRef.current = { onFail, onFirstAudio };

  const post = React.useCallback((message: WorkerIn) => {
    workerRef.current?.postMessage(message);
  }, []);

  const {
    charRef,
    paceRef: statsRef,
    updateTotal,
    setChar,
    ...position
  } = useSpeechPosition(textRef, rateRef);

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
      const output = outputRef.current;
      const buffer = buffersRef.current.get(index);
      if (!(output && buffer)) return;
      const { ctx, gain } = output;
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
        setLoad(loadFromProgress(message.loaded, message.total));
        if (speakingRef.current && !pausedRef.current) armStall();
      } else if (message.type === "ready") {
        setLoad((current) => ({ ...current, phase: "ready" }));
        if (speakingRef.current && !pausedRef.current) armStall();
      } else if (message.type === "error") {
        console.error("Read aloud model failed:", message.message);
        fail("load");
      } else if (message.type === "audio") {
        const output = outputRef.current;
        const chunk = chunksRef.current[message.index];
        if (message.epoch !== epochRef.current || !output || !chunk) return;
        const buffer = clipBuffer(
          output.ctx,
          message.audio,
          message.sampleRate
        );
        buffersRef.current.set(message.index, buffer);
        const stats = statsRef.current;
        statsRef.current = {
          genMs: stats.genMs + message.ms,
          audioMs: stats.audioMs + buffer.duration * 1000,
          chars: stats.chars + chunk.end - chunk.start,
        };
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
    outputRef.current ??= openAudioOutput(volumeRef.current);
    outputRef.current.ctx.resume().catch(() => undefined);
  }, []);

  const ensureWorker = React.useCallback(() => {
    if (workerRef.current) return;
    const worker = startKokoroWorker(
      (message) => onMessageRef.current(message),
      (message) => {
        console.error("Read aloud worker failed:", message);
        fail("load");
      }
    );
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
      statsRef.current = NO_PACE;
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
      post({
        type: "load",
        gpu: gpuAllowed(),
        lib: new URL(KOKORO_LIBRARY, window.location.origin).href,
      });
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
    outputRef.current?.ctx.suspend().catch(() => undefined);
  }, [clearTimers]);

  const resume = React.useCallback(() => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    setPaused(false);
    outputRef.current?.ctx.resume().catch(() => undefined);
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
      statsRef.current = NO_PACE;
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
    if (outputRef.current) outputRef.current.gain.gain.value = next;
  }, []);

  // Moves the highlight and the bar through the sentence as it plays
  React.useEffect(() => {
    if (!speaking) return;
    const timer = setInterval(() => {
      const playing = playingRef.current;
      const ctx = outputRef.current?.ctx;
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
      outputRef.current?.ctx.close().catch(() => undefined);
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
    ...position,
  };
}
