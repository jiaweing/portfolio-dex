"use client";

import { AnimatePresence, motion } from "framer-motion";
import { AlignLeft } from "lucide-react";
import * as React from "react";
import { Frame } from "@/components/ui/frame";
import { Switch } from "@/components/ui/switch";
import { TextToSpeechFloatingControls } from "./text-to-speech-floating-controls";
import {
  SeekSlider,
  SettingLabel,
  SettingsToggle,
  type SpeechSettings,
  type SpeechTransport,
  SpeedSlider,
  TransportButtons,
  VoiceSelect,
  VolumeSlider,
} from "./text-to-speech-parts";

interface TextToSpeechControlsProps {
  text: string;
  speak: () => void;
  cancel: () => void;
  pause: () => void;
  resume: () => void;
  seek: (percent: number) => void;
  speaking: boolean;
  paused: boolean;
  voices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  setSelectedVoice: (voice: SpeechSynthesisVoice) => void;
  rate: number;
  setRate: (rate: number) => void;
  volume: number;
  setVolume: (volume: number) => void;
  autoScroll: boolean;
  setAutoScroll: (v: boolean) => void;
  isSupported: boolean;
  progress: number;
  elapsedSeconds: number;
  totalSeconds: number;
}

export function TextToSpeechControls({
  speak,
  cancel,
  pause,
  resume,
  seek,
  speaking,
  paused,
  voices,
  selectedVoice,
  setSelectedVoice,
  rate,
  setRate,
  volume,
  setVolume,
  autoScroll,
  setAutoScroll,
  progress,
  elapsedSeconds,
  totalSeconds,
}: TextToSpeechControlsProps) {
  const [showSettings, setShowSettings] = React.useState(false);
  const [isMobile, setIsMobile] = React.useState(false);
  const [isPlayerVisible, setIsPlayerVisible] = React.useState(true);
  const [showFloatingPanel, setShowFloatingPanel] = React.useState(false);
  const controlsRef = React.useRef<HTMLDivElement | null>(null);
  const holdTimerRef = React.useRef<number | null>(null);

  const handlePlayPause = () => {
    if (speaking && !paused) pause();
    else if (paused) resume();
    else speak();
  };

  const englishVoices = voices.filter((v) => v.lang.startsWith("en"));
  const displayVoices = englishVoices.length > 0 ? englishVoices : voices;

  const isActive = speaking || progress > 0;
  const transport: SpeechTransport = {
    playing: speaking && !paused,
    isActive,
    onPlayPause: handlePlayPause,
    cancel,
    seek,
    progress,
    totalSeconds,
  };
  const settings: SpeechSettings = {
    voices,
    displayVoices,
    selectedVoice,
    setSelectedVoice,
    rate,
    setRate,
    volume,
    setVolume,
    autoScroll,
    setAutoScroll,
  };
  const shouldShowFloatingTrigger = isMobile && !isPlayerVisible;

  React.useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 767px)");
    const handleViewportChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
      if (!event.matches) setShowFloatingPanel(false);
    };

    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener("change", handleViewportChange);

    return () => mediaQuery.removeEventListener("change", handleViewportChange);
  }, []);

  React.useEffect(() => {
    if (!controlsRef.current) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setIsPlayerVisible(entry.isIntersecting);
      },
      { threshold: 0.2 }
    );

    observer.observe(controlsRef.current);

    return () => observer.disconnect();
  }, []);

  const openFloatingPanel = React.useCallback(() => {
    setShowFloatingPanel(true);
  }, []);

  const closeFloatingPanel = React.useCallback(() => {
    setShowFloatingPanel(false);
    setShowSettings(false);
  }, []);

  const beginHoldToOpen = React.useCallback(() => {
    if (holdTimerRef.current !== null)
      window.clearTimeout(holdTimerRef.current);
    holdTimerRef.current = window.setTimeout(() => {
      openFloatingPanel();
    }, 450);
  }, [openFloatingPanel]);

  const cancelHoldToOpen = React.useCallback(() => {
    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
  }, []);

  React.useEffect(() => {
    return () => {
      cancelHoldToOpen();
    };
  }, [cancelHoldToOpen]);

  return (
    <>
      <div ref={controlsRef}>
        <Frame className="sticky top-20 z-10 mb-6 bg-muted/95 backdrop-blur supports-[backdrop-filter]:bg-muted/60">
          {/* ── Controls row ── */}
          <div className="flex items-center gap-2 px-2 py-1.5">
            {/* Play / Stop */}
            <div className="flex items-center gap-1 self-center">
              <TransportButtons transport={transport} />
            </div>

            {/* Seek slider: time shown on top via renderValue */}
            <div className="min-w-0 flex-1 self-center">
              <SeekSlider transport={transport} />
            </div>

            {/* Settings toggle */}
            <SettingsToggle
              className="size-8 self-center"
              onToggle={() => setShowSettings((s) => !s)}
              open={showSettings}
            />
          </div>

          {/* ── Settings panel ── */}
          <AnimatePresence mode="wait">
            {showSettings && (
              <motion.div
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="space-y-4 bg-background/95 px-4 py-4 backdrop-blur supports-[backdrop-filter]:bg-background/60"
                data-slot="frame-panel"
                exit={{ opacity: 0, y: -10, scale: 0.95 }}
                initial={{ opacity: 0, y: -10, scale: 0.95 }}
                transition={{ duration: 0.2, ease: "easeOut" }}
              >
                {/* Voice */}
                <div className="space-y-1.5">
                  <SettingLabel>Voice</SettingLabel>
                  <VoiceSelect settings={settings} />
                </div>

                {/* Volume + Speed */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-0.5">
                    <SettingLabel>Volume</SettingLabel>
                    <VolumeSlider settings={settings} />
                  </div>

                  <div className="space-y-0.5">
                    <SettingLabel>Speed</SettingLabel>
                    <SpeedSlider settings={settings} />
                  </div>
                </div>

                {/* Auto-scroll */}
                <div className="flex items-center justify-between gap-4 rounded-lg border bg-muted/40 px-3 py-2.5">
                  <div className="flex items-start gap-2.5">
                    <AlignLeft className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                    <div>
                      <p className="font-medium text-sm leading-none">
                        Auto-scroll
                      </p>
                      <p className="mt-1 text-muted-foreground text-xs">
                        Follow the highlighted text as it plays
                      </p>
                    </div>
                  </div>
                  <Switch
                    checked={autoScroll}
                    onCheckedChange={setAutoScroll}
                  />
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </Frame>
      </div>

      {shouldShowFloatingTrigger && (
        <TextToSpeechFloatingControls
          beginHoldToOpen={beginHoldToOpen}
          cancelHoldToOpen={cancelHoldToOpen}
          closeFloatingPanel={closeFloatingPanel}
          openFloatingPanel={openFloatingPanel}
          setShowSettings={setShowSettings}
          settings={settings}
          showFloatingPanel={showFloatingPanel}
          showSettings={showSettings}
          transport={transport}
        />
      )}
    </>
  );
}
