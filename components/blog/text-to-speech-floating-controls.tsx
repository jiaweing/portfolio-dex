"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ChevronUp,
  Minus,
  Pause,
  Play,
  Plus,
  Settings2,
  Square,
  Volume2,
  VolumeX,
} from "lucide-react";
import type * as React from "react";
import ElasticSlider from "@/components/ElasticSlider";
import { Button } from "@/components/ui/button";
import { Frame } from "@/components/ui/frame";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { formatTime } from "./text-to-speech-format";

interface TextToSpeechFloatingControlsProps {
  showFloatingPanel: boolean;
  closeFloatingPanel: () => void;
  openFloatingPanel: () => void;
  beginHoldToOpen: () => void;
  cancelHoldToOpen: () => void;
  handlePlayPause: () => void;
  cancel: () => void;
  seek: (percent: number) => void;
  speaking: boolean;
  paused: boolean;
  isActive: boolean;
  showSettings: boolean;
  setShowSettings: React.Dispatch<React.SetStateAction<boolean>>;
  voices: SpeechSynthesisVoice[];
  displayVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  setSelectedVoice: (voice: SpeechSynthesisVoice) => void;
  rate: number;
  setRate: (rate: number) => void;
  volume: number;
  setVolume: (volume: number) => void;
  autoScroll: boolean;
  setAutoScroll: (v: boolean) => void;
  progress: number;
  totalSeconds: number;
}

// The floating mobile player shown once the inline player scrolls out of view.
export function TextToSpeechFloatingControls({
  showFloatingPanel,
  closeFloatingPanel,
  openFloatingPanel,
  beginHoldToOpen,
  cancelHoldToOpen,
  handlePlayPause,
  cancel,
  seek,
  speaking,
  paused,
  isActive,
  showSettings,
  setShowSettings,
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
  progress,
  totalSeconds,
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
                <p className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
                  Speech controls
                </p>
                <Button
                  onClick={closeFloatingPanel}
                  size="icon"
                  variant="ghost"
                >
                  <ChevronUp className="size-4" />
                </Button>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  className="size-9 rounded-full"
                  onClick={handlePlayPause}
                  size="icon"
                >
                  {speaking && !paused ? (
                    <Pause className="size-4" />
                  ) : (
                    <Play className="size-4" />
                  )}
                </Button>
                <Button
                  className="size-8"
                  disabled={!isActive}
                  onClick={cancel}
                  size="icon"
                  variant="ghost"
                >
                  <Square className="size-3.5" />
                </Button>
                <div className="min-w-0 flex-1">
                  <ElasticSlider
                    defaultValue={progress}
                    isStepped={false}
                    leftIcon={null}
                    maxValue={100}
                    onChange={(v) => seek(v)}
                    onCommit={(v) => seek(v)}
                    renderValue={(v) => (
                      <span>
                        {formatTime((v / 100) * totalSeconds)} /{" "}
                        {formatTime(totalSeconds)}
                      </span>
                    )}
                    rightIcon={null}
                    startingValue={0}
                    stepSize={0.1}
                  />
                </div>
                <Button
                  className={`size-8 transition-colors ${showSettings ? "bg-accent text-accent-foreground" : ""}`}
                  onClick={() => setShowSettings((s) => !s)}
                  size="icon"
                  variant="ghost"
                >
                  <Settings2 className="size-4" />
                </Button>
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
                    <Select
                      onValueChange={(value) => {
                        const voice = voices.find((v) => v.name === value);
                        if (voice) setSelectedVoice(voice);
                      }}
                      value={selectedVoice?.name ?? ""}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select voice" />
                      </SelectTrigger>
                      <SelectContent>
                        {displayVoices.map((voice) => (
                          <SelectItem key={voice.name} value={voice.name}>
                            {voice.name} ({voice.lang})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>

                    <div className="grid grid-cols-2 gap-2">
                      <ElasticSlider
                        defaultValue={volume * 100}
                        isStepped={false}
                        leftIcon={
                          <VolumeX className="size-3.5 text-muted-foreground" />
                        }
                        maxValue={100}
                        onCommit={(v) => setVolume(v / 100)}
                        renderValue={(v) => <span>{Math.round(v)}%</span>}
                        rightIcon={
                          <Volume2 className="size-3.5 text-muted-foreground" />
                        }
                        startingValue={0}
                        stepSize={1}
                      />
                      <ElasticSlider
                        defaultValue={rate}
                        isStepped={true}
                        leftIcon={
                          <Minus className="size-3.5 text-muted-foreground" />
                        }
                        maxValue={2}
                        onCommit={(v) => setRate(v)}
                        renderValue={(v) => <span>{v.toFixed(1)}×</span>}
                        rightIcon={
                          <Plus className="size-3.5 text-muted-foreground" />
                        }
                        startingValue={0.5}
                        stepSize={0.1}
                      />
                    </div>

                    <div className="flex items-center justify-between rounded-lg border bg-muted/40 px-3 py-2">
                      <p className="text-sm">Auto-scroll</p>
                      <Switch
                        checked={autoScroll}
                        onCheckedChange={setAutoScroll}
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
              className="size-12 rounded-full shadow-lg"
              onClick={handlePlayPause}
              onContextMenu={(e) => {
                e.preventDefault();
                openFloatingPanel();
              }}
              onPointerCancel={cancelHoldToOpen}
              onPointerDown={beginHoldToOpen}
              onPointerUp={cancelHoldToOpen}
              size="icon"
            >
              {speaking && !paused ? (
                <Pause className="size-5" />
              ) : (
                <Play className="size-5" />
              )}
            </Button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
