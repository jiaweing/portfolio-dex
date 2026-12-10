"use client";

import * as React from "react";
import { loadItem, saveItem } from "@/lib/storage";
import { bestVoice } from "@/lib/tts/voice-pick";

export const LS_RATE = "tts-rate";
export const LS_VOLUME = "tts-volume";
const LS_VOICE = "tts-voice";

// A saved number setting, 1 when missing, unreadable or zero
export function lsReadNumber(key: string): number {
  const saved = loadItem(key);
  return saved ? Number.parseFloat(saved) || 1 : 1;
}

interface UseSpeechSynthesisOptions {
  onEnd?: () => void;
  /** The first sound after speak() */
  onStart?: () => void;
}

interface UseSpeechSynthesisReturn {
  setText: (text: string) => void;
  speak: (text: string) => void;
  cancel: () => void;
  pause: () => void;
  resume: () => void;
  seek: (percent: number) => void;
  seekToChar: (charIndex: number) => void;
  speaking: boolean;
  paused: boolean;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  setSelectedVoice: (voice: SpeechSynthesisVoice) => void;
  rate: number;
  setRate: (rate: number) => void;
  pitch: number;
  setPitch: (pitch: number) => void;
  volume: number;
  setVolume: (volume: number) => void;
  isSupported: boolean;
  progress: number;
  elapsedSeconds: number;
  totalSeconds: number;
  currentCharIndex: number;
}

const WORDS_PER_SECOND = 150 / 60;

const noSubscribe = () => () => {};
const hasSpeechSynthesis = () => "speechSynthesis" in window;
const noSpeechOnServer = () => false;

export function useSpeechSynthesis(
  options: UseSpeechSynthesisOptions = {}
): UseSpeechSynthesisReturn {
  const { onEnd, onStart } = options;

  const [speaking, setSpeaking] = React.useState(false);
  const [paused, setPaused] = React.useState(false);
  const [voices, setVoices] = React.useState<SpeechSynthesisVoice[]>([]);
  const [selectedVoice, setSelectedVoiceState] =
    React.useState<SpeechSynthesisVoice | null>(null);
  const [rate, setRateState] = React.useState(() => lsReadNumber(LS_RATE));
  const [pitch, setPitchState] = React.useState(1);
  const [volume, setVolumeState] = React.useState(() =>
    lsReadNumber(LS_VOLUME)
  );
  const [progress, setProgress] = React.useState(0);
  const [elapsedSeconds, setElapsedSeconds] = React.useState(0);
  const [totalSeconds, setTotalSeconds] = React.useState(0);
  const [currentCharIndex, setCurrentCharIndex] = React.useState(0);

  // Refs for stable access inside callbacks without stale closures
  const utteranceRef = React.useRef<SpeechSynthesisUtterance | null>(null);
  const intervalRef = React.useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = React.useRef<number>(0);
  const pausedTimeRef = React.useRef<number>(0);
  const currentTextRef = React.useRef<string>("");
  const currentCharIndexRef = React.useRef(0);
  const speakingRef = React.useRef(false);
  const pausedRef = React.useRef(false);
  const rateRef = React.useRef(lsReadNumber(LS_RATE));
  const pitchRef = React.useRef(1);
  const volumeRef = React.useRef(lsReadNumber(LS_VOLUME));
  const selectedVoiceRef = React.useRef<SpeechSynthesisVoice | null>(null);
  const savedVoiceNameRef = React.useRef<string | null>(loadItem(LS_VOICE));
  const totalSecondsRef = React.useRef(0);

  // False on the server and on the first browser paint, so hydration matches;
  // the read-aloud bar appears right after
  const isSupported = React.useSyncExternalStore(
    noSubscribe,
    hasSpeechSynthesis,
    noSpeechOnServer
  );

  const estimateDuration = React.useCallback((text: string) => {
    const totalWords = text.split(/\s+/).filter(Boolean).length;
    return (totalWords / WORDS_PER_SECOND / rateRef.current) * 1.1;
  }, []);

  // Re-estimates the full duration of a text at the current rate
  const updateTotal = React.useCallback(
    (text: string) => {
      const estimated = estimateDuration(text);
      setTotalSeconds(estimated);
      totalSecondsRef.current = estimated;
      return estimated;
    },
    [estimateDuration]
  );

  // Each piece of state below has a ref twin for the speech callbacks; these
  // setters keep the pair in step
  const setPausedBoth = React.useCallback((paused: boolean) => {
    setPaused(paused);
    pausedRef.current = paused;
  }, []);

  const setPlaying = React.useCallback(
    (playing: boolean) => {
      setSpeaking(playing);
      speakingRef.current = playing;
      setPausedBoth(false);
    },
    [setPausedBoth]
  );

  const setCharIndex = React.useCallback((charIndex: number) => {
    currentCharIndexRef.current = charIndex;
    setCurrentCharIndex(charIndex);
  }, []);

  // Moves the read position to a char index, shown as a percent of the text
  const moveTo = React.useCallback(
    (charIndex: number, percent: number) => {
      setCharIndex(charIndex);
      setProgress(percent);
      setElapsedSeconds((percent / 100) * totalSecondsRef.current);
    },
    [setCharIndex]
  );

  const clearProgressTimer = React.useCallback(() => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  }, []);

  // Accepts an initialElapsed so we can continue the bar from the right position
  // when restarting mid-speech after a settings change.
  const startProgressTimer = React.useCallback(
    (totalDuration: number, initialElapsed = 0) => {
      clearProgressTimer();
      startTimeRef.current = Date.now() - initialElapsed * 1000;

      intervalRef.current = setInterval(() => {
        const elapsed = (Date.now() - startTimeRef.current) / 1000;
        setElapsedSeconds(elapsed);
        setProgress(Math.min((elapsed / totalDuration) * 100, 100));
      }, 100);
    },
    [clearProgressTimer]
  );

  React.useEffect(() => {
    if (!isSupported) return;

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setVoices(availableVoices);

      if (availableVoices.length > 0 && !selectedVoiceRef.current) {
        const savedVoice = savedVoiceNameRef.current
          ? availableVoices.find((v) => v.name === savedVoiceNameRef.current)
          : null;
        const voice = savedVoice ?? bestVoice(availableVoices);
        if (!voice) return;
        setSelectedVoiceState(voice);
        selectedVoiceRef.current = voice;
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
      clearProgressTimer();
    };
  }, [isSupported, clearProgressTimer]);

  // Core internal function — starts (or restarts) from a char offset.
  // Used by speak() and by the live-settings setters when speech is active.
  const startSpeech = React.useCallback(
    (text: string, offset: number) => {
      if (!isSupported) return;

      window.speechSynthesis.cancel();
      clearProgressTimer();

      const textToSpeak = offset > 0 ? text.slice(offset) : text;
      currentTextRef.current = text;

      const utterance = new SpeechSynthesisUtterance(textToSpeak);
      utteranceRef.current = utterance;

      if (selectedVoiceRef.current) utterance.voice = selectedVoiceRef.current;
      utterance.rate = rateRef.current;
      utterance.pitch = pitchRef.current;
      utterance.volume = volumeRef.current;

      const totalDuration = updateTotal(text);

      // Estimate where we are so the progress bar doesn't jump back to 0
      const initialElapsed =
        text.length > 0 ? (offset / text.length) * totalDuration : 0;

      utterance.onstart = () => {
        onStart?.();
        setPlaying(true);
        pausedTimeRef.current = 0;
        setElapsedSeconds(initialElapsed);
        startProgressTimer(totalDuration, initialElapsed);
      };

      utterance.onboundary = (event) => {
        if (event.name === "word") {
          setCharIndex(offset + event.charIndex);
        }
      };

      utterance.onend = () => {
        setPlaying(false);
        setProgress(100);
        setCharIndex(text.length);
        clearProgressTimer();
        utteranceRef.current = null;
        onEnd?.();
      };

      utterance.onerror = (event) => {
        if (event.error !== "interrupted" && event.error !== "canceled") {
          console.error("Speech synthesis error:", event.error);
        }
        setPlaying(false);
        clearProgressTimer();
      };

      window.speechSynthesis.speak(utterance);
    },
    [
      isSupported,
      clearProgressTimer,
      startProgressTimer,
      onEnd,
      onStart,
      updateTotal,
      setPlaying,
      setCharIndex,
    ]
  );

  const setText = React.useCallback(
    (text: string) => {
      currentTextRef.current = text;
      updateTotal(text);
      if (!(speakingRef.current || pausedRef.current)) {
        const index = currentCharIndexRef.current;
        moveTo(index, text.length ? (index / text.length) * 100 : 0);
      }
    },
    [updateTotal, moveTo]
  );

  const speak = React.useCallback(
    (text: string) => {
      const sameText = currentTextRef.current === text;
      const offset = sameText ? currentCharIndexRef.current : 0;
      currentTextRef.current = text;
      if (!sameText) {
        moveTo(0, 0);
      }
      startSpeech(text, offset);
    },
    [startSpeech, moveTo]
  );

  const cancel = React.useCallback(() => {
    if (!isSupported) return;
    window.speechSynthesis.cancel();
    clearProgressTimer();
    setPlaying(false);
    moveTo(0, 0);
  }, [isSupported, clearProgressTimer, setPlaying, moveTo]);

  const pause = React.useCallback(() => {
    if (!(isSupported && speakingRef.current) || pausedRef.current) return;
    window.speechSynthesis.pause();
    setPausedBoth(true);
    pausedTimeRef.current = Date.now();
    clearProgressTimer();
  }, [isSupported, clearProgressTimer, setPausedBoth]);

  const resume = React.useCallback(() => {
    if (!(isSupported && pausedRef.current)) return;
    window.speechSynthesis.resume();
    setPausedBoth(false);
    // Calculate elapsed at the moment we paused so the progress bar continues
    // from the right position. startProgressTimer would otherwise reset
    // startTimeRef to Date.now() (initialElapsed=0), losing our position.
    const elapsedAtPause =
      (pausedTimeRef.current - startTimeRef.current) / 1000;
    startProgressTimer(totalSecondsRef.current, elapsedAtPause);
  }, [isSupported, startProgressTimer, setPausedBoth]);

  // Seek to a position expressed as a percentage (0–100).
  // Maps the percentage to a char index and restarts speech from there.
  const seek = React.useCallback(
    (percent: number) => {
      const text = currentTextRef.current;
      if (!text) return;
      const clampedPercent = Math.min(Math.max(percent, 0), 100);
      const charIndex = Math.floor((clampedPercent / 100) * text.length);
      moveTo(charIndex, clampedPercent);
      if (speakingRef.current || pausedRef.current) {
        startSpeech(text, charIndex);
      }
    },
    [startSpeech, moveTo]
  );

  // Seek to an absolute character index and always start speaking from there.
  const seekToChar = React.useCallback(
    (charIndex: number) => {
      const text = currentTextRef.current;
      if (!text) return;
      const clampedIndex = Math.min(Math.max(charIndex, 0), text.length);
      const percent = text.length > 0 ? (clampedIndex / text.length) * 100 : 0;
      moveTo(clampedIndex, percent);
      startSpeech(text, clampedIndex);
    },
    [startSpeech, moveTo]
  );

  // Smart setters: update the ref + state, then restart from the current
  // char position if speech is actively playing (not paused).
  const restartIfPlaying = React.useCallback(() => {
    if (speakingRef.current && !pausedRef.current) {
      startSpeech(currentTextRef.current, currentCharIndexRef.current);
    }
  }, [startSpeech]);

  const setRate = React.useCallback(
    (newRate: number) => {
      rateRef.current = newRate;
      setRateState(newRate);
      saveItem(LS_RATE, String(newRate));
      if (currentTextRef.current) {
        updateTotal(currentTextRef.current);
      }
      restartIfPlaying();
    },
    [restartIfPlaying, updateTotal]
  );

  const setPitch = React.useCallback(
    (newPitch: number) => {
      pitchRef.current = newPitch;
      setPitchState(newPitch);
      restartIfPlaying();
    },
    [restartIfPlaying]
  );

  const setVolume = React.useCallback(
    (newVolume: number) => {
      volumeRef.current = newVolume;
      setVolumeState(newVolume);
      saveItem(LS_VOLUME, String(newVolume));
      restartIfPlaying();
    },
    [restartIfPlaying]
  );

  const setSelectedVoice = React.useCallback(
    (voice: SpeechSynthesisVoice) => {
      selectedVoiceRef.current = voice;
      setSelectedVoiceState(voice);
      saveItem(LS_VOICE, voice.name);
      restartIfPlaying();
    },
    [restartIfPlaying]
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
    voices,
    selectedVoice,
    setSelectedVoice,
    rate,
    setRate,
    pitch,
    setPitch,
    volume,
    setVolume,
    isSupported,
    progress,
    elapsedSeconds,
    totalSeconds,
    currentCharIndex,
  };
}
