"use client";

import * as React from "react";
import { type NeuralFailure, useNeuralSpeech } from "@/hooks/use-neural-speech";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import { loadItem, saveItem } from "@/lib/storage";
import { KOKORO_VOICE } from "@/lib/tts/kokoro-protocol";
import { type NeuralBlocker, neuralBlocker } from "@/lib/tts/support";

/*
 * One read-aloud player over two engines: the Kokoro model running in the
 * browser, and the device's own speech voices. The model is the default
 * where it can run; when it cannot, or stops working, the device voice reads
 * on from the same place.
 */

export type ReadAloudEngine = "kokoro" | "device";

/** The voice picker's value for the model voice */
export const KOKORO_OPTION = `kokoro:${KOKORO_VOICE}`;
const LS_ENGINE = "tts-engine";
/** When the model last ran slower than real time on this device */
const LS_SLOW_AT = "tts-model-slow-at";
/** How long that verdict stands before the model gets another try */
const SLOW_VERDICT_MS = 30 * 24 * 60 * 60 * 1000;

/** Set once the model fails, so other posts this visit skip it */
let failedThisVisit: NeuralFailure | null = null;

export type ModelUnavailable = NeuralBlocker | NeuralFailure;

export function useReadAloud(text: string) {
  // Checked after load so the server and browser render the same first
  const [blocker, setBlocker] = React.useState<NeuralBlocker | null>(
    "no-worker"
  );
  const [failure, setFailure] = React.useState<NeuralFailure | null>(
    failedThisVisit
  );
  const [choice, setChoice] = React.useState<ReadAloudEngine>("kokoro");
  const [firstAudioMs, setFirstAudioMs] = React.useState<number | null>(null);
  const pressedAtRef = React.useRef<number | null>(null);

  React.useEffect(() => {
    setBlocker(neuralBlocker());
    if (loadItem(LS_ENGINE) === "device") setChoice("device");
    const slowAt = Number(loadItem(LS_SLOW_AT));
    if (slowAt && Date.now() - slowAt < SLOW_VERDICT_MS) {
      failedThisVisit ??= "slow";
      setFailure(failedThisVisit);
    }
  }, []);

  const onSpeechStart = React.useCallback(() => {
    if (pressedAtRef.current === null) return;
    setFirstAudioMs(Math.round(performance.now() - pressedAtRef.current));
    pressedAtRef.current = null;
  }, []);
  const speech = useSpeechSynthesis({ onStart: onSpeechStart });

  const modelUsable = blocker === null && failure === null;
  let engine: ReadAloudEngine | null = null;
  if (modelUsable && (choice === "kokoro" || !speech.isSupported)) {
    engine = "kokoro";
  } else if (speech.isSupported) {
    engine = "device";
  }

  const onFail = React.useCallback(
    (reason: NeuralFailure, charIndex: number, playing: boolean) => {
      failedThisVisit = reason;
      // A device too slow for the model stays so: later visits skip the load
      if (reason === "slow") saveItem(LS_SLOW_AT, String(Date.now()));
      setFailure(reason);
      setFirstAudioMs(null);
      if (playing && speech.isSupported) {
        pressedAtRef.current = performance.now();
        speech.seekToChar(charIndex);
      }
    },
    [speech.isSupported, speech.seekToChar]
  );
  const neural = useNeuralSpeech({
    enabled: modelUsable,
    onFail,
    onFirstAudio: setFirstAudioMs,
  });

  React.useEffect(() => {
    speech.setText(text);
    neural.setText(text);
  }, [text, speech.setText, neural.setText]);

  const active = engine === "kokoro" ? neural : speech;

  const speak = React.useCallback(() => {
    if (engine === "device") pressedAtRef.current = performance.now();
    active.speak(text);
  }, [engine, active, text]);

  const seekToChar = React.useCallback(
    (charIndex: number) => {
      if (engine === "device" && !speech.speaking) {
        pressedAtRef.current = performance.now();
      }
      active.seekToChar(charIndex);
    },
    [engine, active, speech.speaking]
  );

  // Both engines keep the same speed and volume, so a switch sounds alike
  const setRate = React.useCallback(
    (rate: number) => {
      speech.setRate(rate);
      neural.setRate(rate);
    },
    [speech.setRate, neural.setRate]
  );
  const setVolume = React.useCallback(
    (volume: number) => {
      speech.setVolume(volume);
      neural.setVolume(volume);
    },
    [speech.setVolume, neural.setVolume]
  );

  /** Picks the model voice or a device voice, carrying on from the same
      place if it was playing */
  const chooseVoice = React.useCallback(
    (value: string) => {
      const next: ReadAloudEngine =
        value === KOKORO_OPTION ? "kokoro" : "device";
      if (next === "device") {
        const voice = speech.voices.find((v) => v.name === value);
        if (voice) speech.setSelectedVoice(voice);
      }
      if (next === engine) return;
      const wasPlaying = active.speaking && !active.paused;
      const charIndex = active.currentCharIndex;
      active.cancel();
      setChoice(next);
      saveItem(LS_ENGINE, next);
      setFirstAudioMs(null);
      const target = next === "kokoro" ? neural : speech;
      if (wasPlaying) {
        if (next === "device") pressedAtRef.current = performance.now();
        target.seekToChar(charIndex);
      } else {
        target.seek(text.length ? (charIndex / text.length) * 100 : 0);
      }
    },
    [engine, active, neural, speech, text.length]
  );

  return {
    engine,
    /** Why the model is not in use, when it is not */
    modelUnavailable: (failure ?? blocker) as ModelUnavailable | null,
    modelUsable,
    firstAudioMs,
    speech,
    neural,
    active,
    speak,
    seekToChar,
    setRate,
    setVolume,
    chooseVoice,
    voiceValue:
      engine === "kokoro" ? KOKORO_OPTION : (speech.selectedVoice?.name ?? ""),
  };
}
