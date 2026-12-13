"use client";

import { AnimatePresence, motion } from "framer-motion";
import { LoaderCircle } from "lucide-react";
import type * as React from "react";
import { Button } from "@/components/ui/button";
import {
  Drawer,
  DrawerBody,
  DrawerHeader,
  DrawerTitle,
} from "@/components/ui/drawer";
import { DrawerSwitchContent } from "@/components/ui/drawer-switch";
import { Switch } from "@/components/ui/switch";
import {
  PlayPauseIcon,
  playLabel,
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
    <>
      <div className="fixed bottom-20 left-4 z-40 md:hidden">
        <Button
          aria-label={playLabel(transport)}
          className="size-12 rounded-full shadow-lg"
          // The click that ends a hold would also toggle playback; while
          // the hold has the panel open, that click is skipped
          onClick={() => {
            if (!showFloatingPanel) {
              transport.onPlayPause();
            }
          }}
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
      </div>

      {/* The full player opens as a bottom drawer, like every panel on a
          phone; its body scrolls inside the drawer's half-screen cap */}
      <Drawer
        onOpenChange={(open) => {
          if (!open) {
            closeFloatingPanel();
          }
        }}
        open={showFloatingPanel}
      >
        <DrawerSwitchContent>
          <DrawerHeader className="pb-2">
            <DrawerTitle>Speech controls</DrawerTitle>
          </DrawerHeader>
          <DrawerBody className="scroll-fade-effect-y px-4 pb-4">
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
          </DrawerBody>
        </DrawerSwitchContent>
      </Drawer>
    </>
  );
}
