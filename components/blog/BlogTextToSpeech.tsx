"use client";

import * as React from "react";
import { SpeechHighlightProvider } from "@/components/content/SpeechHighlightContext";
import { FadeIn } from "@/components/ui/fade-in";
import {
  KOKORO_OPTION,
  type ModelUnavailable,
  useReadAloud,
} from "@/hooks/use-read-aloud";
import type { Block } from "@/lib/blocks";
import { blocksSpeechText } from "@/lib/speech-text";
import { loadItem, saveItem } from "@/lib/storage";
import { TextToSpeechControls } from "./TextToSpeechControls";
import {
  deviceName,
  type ModelLoadView,
  type SpeechSettings,
  type SpeechTransport,
} from "./text-to-speech-parts";

const AUTOSCROLL_KEY = "tts-autoscroll";

/** Why the in-browser voice is off, as the end of a sentence */
const UNAVAILABLE: Record<ModelUnavailable, string> = {
  "no-worker": "this browser cannot run it in the background",
  "no-wasm-simd": "this browser lacks WebAssembly SIMD",
  "save-data": "Data Saver is on",
  "low-memory": "this device has under 4 GB of memory",
  load: "it failed to load",
  timeout: "it stopped responding",
  slow: "it ran slower than real time here",
};

interface BlogTextToSpeechProps {
  blocks: Block[];
  children: React.ReactNode;
}

export function BlogTextToSpeech({ blocks, children }: BlogTextToSpeechProps) {
  const text = blocksSpeechText(blocks);
  // The saved choice is read after load, so server and browser start equal
  const [autoScroll, setAutoScrollState] = React.useState(true);
  React.useEffect(() => {
    const saved = loadItem(AUTOSCROLL_KEY);
    if (saved !== null) setAutoScrollState(saved === "true");
  }, []);

  const setAutoScroll = React.useCallback((v: boolean) => {
    setAutoScrollState(v);
    saveItem(AUTOSCROLL_KEY, String(v));
  }, []);

  const player = useReadAloud(text);
  const { active, neural, speech, engine } = player;

  // Leaving the post stops whichever engine is reading
  const stopAll = React.useRef<() => void>(() => undefined);
  stopAll.current = () => {
    neural.cancel();
    speech.cancel();
  };
  React.useEffect(() => () => stopAll.current(), []);

  const { phase } = neural.load;
  let load: ModelLoadView | null = null;
  if (
    engine === "kokoro" &&
    neural.speaking &&
    neural.waiting &&
    (phase === "download" || phase === "prepare")
  ) {
    load = { ...neural.load, phase, device: neural.device };
  }

  const transport: SpeechTransport = {
    playing: active.speaking && !active.paused,
    busy: engine === "kokoro" && neural.waiting && !neural.paused,
    isActive: active.speaking || active.progress > 0,
    onPlayPause: () => {
      if (active.speaking && !active.paused) active.pause();
      else if (active.paused) active.resume();
      else player.speak();
    },
    cancel: active.cancel,
    seek: active.seek,
    progress: active.progress,
    totalSeconds: active.totalSeconds,
    load,
  };

  const englishVoices = speech.voices.filter((v) => v.lang.startsWith("en"));
  const deviceVoices = englishVoices.length > 0 ? englishVoices : speech.voices;
  const voiceOptions = [
    ...(player.modelUsable
      ? [{ value: KOKORO_OPTION, label: "Heart (in-browser model)" }]
      : []),
    ...deviceVoices.map((voice) => ({
      value: voice.name,
      label: `${voice.name} (${voice.lang})`,
    })),
  ];

  let voiceNote: string | null = null;
  if (engine === "kokoro") {
    voiceNote = neural.device
      ? `Runs on this device with ${deviceName(neural.device)}.`
      : "Runs on this device. The model downloads on first play, then stays cached.";
  } else if (player.modelUnavailable) {
    voiceNote = `The in-browser voice is off: ${UNAVAILABLE[player.modelUnavailable]}.`;
  }

  const settings: SpeechSettings = {
    voiceOptions,
    voiceValue: player.voiceValue,
    onVoiceChange: player.chooseVoice,
    voiceNote,
    rate: active.rate,
    setRate: player.setRate,
    volume: active.volume,
    setVolume: player.setVolume,
    autoScroll,
    setAutoScroll,
  };

  let engineName = "speech-synthesis";
  if (engine === "kokoro") {
    engineName = neural.device ? `kokoro-${neural.device}` : "kokoro";
  }

  // The provider always renders so the post text has the same shape on the
  // server and in the browser; only the bar waits for an engine
  return (
    <SpeechHighlightProvider
      autoScroll={autoScroll}
      currentCharIndex={active.currentCharIndex}
      isPaused={active.paused}
      isSpeaking={active.speaking}
      onWordClick={engine ? player.seekToChar : undefined}
    >
      {engine && text && (
        // Sticky on wider screens so the player stays in reach while the post
        // scrolls; phones get the floating button instead
        <FadeIn className="z-10 md:sticky md:top-20" delay={0.15}>
          <TextToSpeechControls
            engineName={engineName}
            firstAudioMs={player.firstAudioMs}
            settings={settings}
            transport={transport}
          />
        </FadeIn>
      )}
      {children}
    </SpeechHighlightProvider>
  );
}
