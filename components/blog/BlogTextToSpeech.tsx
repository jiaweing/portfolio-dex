"use client";

import * as React from "react";
import { SpeechHighlightProvider } from "@/components/content/SpeechHighlightContext";
import { FadeIn } from "@/components/ui/fade-in";
import { useSpeechSynthesis } from "@/hooks/use-speech-synthesis";
import type { Block } from "@/lib/blocks";
import { blocksSpeechText } from "@/lib/speech-text";
import { loadItem, saveItem } from "@/lib/storage";
import { TextToSpeechControls } from "./TextToSpeechControls";

const AUTOSCROLL_KEY = "tts-autoscroll";

interface BlogTextToSpeechProps {
  blocks: Block[];
  children: React.ReactNode;
}

export function BlogTextToSpeech({ blocks, children }: BlogTextToSpeechProps) {
  const text = blocksSpeechText(blocks);
  const [autoScroll, setAutoScrollState] = React.useState(() => {
    const saved = loadItem(AUTOSCROLL_KEY);
    return saved === null ? true : saved === "true";
  });

  const setAutoScroll = React.useCallback((v: boolean) => {
    setAutoScrollState(v);
    saveItem(AUTOSCROLL_KEY, String(v));
  }, []);

  const {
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
    volume,
    setVolume,
    isSupported,
    progress,
    elapsedSeconds,
    totalSeconds,
    currentCharIndex,
  } = useSpeechSynthesis();

  React.useEffect(() => {
    return () => {
      cancel();
    };
  }, [cancel]);

  React.useEffect(() => {
    setText(text);
  }, [text, setText]);

  if (!isSupported) {
    return <>{children}</>;
  }

  return (
    <SpeechHighlightProvider
      autoScroll={autoScroll}
      currentCharIndex={currentCharIndex}
      isPaused={paused}
      isSpeaking={speaking}
      onWordClick={seekToChar}
    >
      {text && (
        <FadeIn delay={0.15}>
          <TextToSpeechControls
            autoScroll={autoScroll}
            cancel={cancel}
            elapsedSeconds={elapsedSeconds}
            isSupported={isSupported}
            pause={pause}
            paused={paused}
            progress={progress}
            rate={rate}
            resume={resume}
            seek={seek}
            selectedVoice={selectedVoice}
            setAutoScroll={setAutoScroll}
            setRate={setRate}
            setSelectedVoice={setSelectedVoice}
            setVolume={setVolume}
            speak={() => speak(text)}
            speaking={speaking}
            text={text}
            totalSeconds={totalSeconds}
            voices={voices}
            volume={volume}
          />
        </FadeIn>
      )}
      {children}
    </SpeechHighlightProvider>
  );
}
