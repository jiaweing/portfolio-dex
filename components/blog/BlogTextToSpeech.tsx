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

  // The provider always renders so the post text has the same shape on the
  // server and in the browser; only the bar waits for speech support
  return (
    <SpeechHighlightProvider
      autoScroll={autoScroll}
      currentCharIndex={currentCharIndex}
      isPaused={paused}
      isSpeaking={speaking}
      onWordClick={isSupported ? seekToChar : undefined}
    >
      {isSupported && text && (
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
