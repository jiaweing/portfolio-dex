"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ChevronUp, LoaderCircle } from "lucide-react";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import { Frame } from "@/components/ui/frame";
import { Switch } from "@/components/ui/switch";
import {
  PlayPauseIcon,
  playLabel,
  SettingLabel,
  SettingsToggle,
  type SpeechSettings,
  type SpeechTransport,
  SpeedSlider,
  TransportButtons,
  TransportProgress,
  VoiceSelect,
  VolumeSlider,
} from "./text-to-speech-parts";

interface TextToSpeechFloatingControlsProps {
  transport: SpeechTransport;
  settings: SpeechSettings;
  showFloatingPanel: boolean;
  closeFloatingPanel: () => void;
  openFloatingPanel: () => void;
  beginHoldToOpen: () => void;
  cancelHoldToOpen: () => void;
  showSettings: boolean;
  setShowSettings: React.Dispatch<React.SetStateAction<boolean>>;
}

// The floating mobile player shown once the inline player scrolls out of view.
export function TextToSpeechFloatingControls({
  transport,
  settings,
  showFloatingPanel,
  closeFloatingPanel,
  openFloatingPanel,
  beginHoldToOpen,
  cancelHoldToOpen,
  showSettings,
  setShowSettings,
}: TextToSpeechFloatingControlsProps) {
  return (
    <div className="fixed bottom-20 left-4 z-40 md:hidden">
      <AnimatePresence mode="wait">
        {showFloatingPanel ? (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            className="w-[min(92vw,24rem)]"
            exit={{ opacity: 0, y: 12, scale: 0.95 }}
            initial={{ opacity: 0, y: 12, scale: 0.95 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Frame className="border bg-muted/95 p-2 backdrop-blur supports-[backdrop-filter]:bg-muted/70">
              <div className="mb-2 flex items-center justify-between">
                <SettingLabel>Speech controls</SettingLabel>
                <Button
                  onClick={closeFloatingPanel}
                  size="icon"
                  variant="ghost"
                >
                  <ChevronUp className="size-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <TransportButtons transport={transport} />
                <div className="min-w-0 flex-1">
                  <TransportProgress transport={transport} />
                </div>
                <SettingsToggle
                  className="size-8"
                  onToggle={() => setShowSettings((s) => !s)}
                  open={showSettings}
                />
              </div>

              <AnimatePresence mode="wait">
                {showSettings && (
                  <motion.div
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-3 space-y-3"
                    exit={{ opacity: 0, y: -8 }}
                    initial={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.15, ease: "easeOut" }}
                  >
                    <VoiceSelect settings={settings} />

                    <div className="grid grid-cols-2 gap-2">
                      <VolumeSlider settings={settings} />
                      <SpeedSlider settings={settings} />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2">
                      <p className="text-sm">Auto-scroll</p>
                      <Switch
                        checked={settings.autoScroll}
                        onCheckedChange={settings.setAutoScroll}
                      />
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </Frame>
          </motion.div>
        ) : (
          <motion.div
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.9 }}
            initial={{ opacity: 0, y: 10, scale: 0.9 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
          >
            <Button
              aria-label={playLabel(transport)}
              className="size-12 rounded-full shadow-lg"
              onClick={transport.onPlayPause}
              onContextMenu={(e) => {
                e.preventDefault();
                openFloatingPanel();
              }}
              onPointerCancel={cancelHoldToOpen}
              onPointerDown={beginHoldToOpen}
              onPointerUp={cancelHoldToOpen}
              size="icon"
            >
              {transport.busy ? (
                <LoaderCircle className="size-5 animate-spin" />
              ) : (
                <PlayPauseIcon className="size-5" playing={transport.playing} />
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
