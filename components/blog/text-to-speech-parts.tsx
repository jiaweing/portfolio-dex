"use client";

import {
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { formatTime } from "./text-to-speech-format";

// The pieces the inline speech player and the floating mobile player share.

/** Playback state and actions */
export interface SpeechTransport {
  /** Speaking and not paused */
  playing: boolean;
  /** Something has played, so stop has work to do */
  isActive: boolean;
  onPlayPause: () => void;
  cancel: () => void;
  seek: (percent: number) => void;
  progress: number;
  totalSeconds: number;
}

/** Voice, volume, speed and auto-scroll */
export interface SpeechSettings {
  voices: SpeechSynthesisVoice[];
  /** The voices offered in the picker: English ones when there are any */
  displayVoices: SpeechSynthesisVoice[];
  selectedVoice: SpeechSynthesisVoice | null;
  setSelectedVoice: (voice: SpeechSynthesisVoice) => void;
  rate: number;
  setRate: (rate: number) => void;
  volume: number;
  setVolume: (volume: number) => void;
  autoScroll: boolean;
  setAutoScroll: (v: boolean) => void;
}

export function PlayPauseIcon({
  playing,
  className,
}: {
  playing: boolean;
  className: string;
}) {
  return playing ? (
    <Pause className={className} />
  ) : (
    <Play className={className} />
  );
}

/** Play or pause, then stop */
export function TransportButtons({
  transport,
}: {
  transport: SpeechTransport;
}) {
  return (
    <>
      <Button
        className="size-9 rounded-full"
        onClick={transport.onPlayPause}
        size="icon"
        variant="default"
      >
        <PlayPauseIcon className="size-4" playing={transport.playing} />
      </Button>
      <Button
        className="size-8"
        disabled={!transport.isActive}
        onClick={transport.cancel}
        size="icon"
        variant="ghost"
      >
        <Square className="size-3.5" />
      </Button>
    </>
  );
}

/** The progress bar, showing elapsed and total time while dragged */
export function SeekSlider({ transport }: { transport: SpeechTransport }) {
  const { seek, totalSeconds } = transport;
  return (
    <ElasticSlider
      defaultValue={transport.progress}
      isStepped={false}
      leftIcon={null}
      maxValue={100}
      onChange={(v) => seek(v)}
      onCommit={(v) => seek(v)}
      renderValue={(v) => (
        <span>
          {formatTime((v / 100) * totalSeconds)} / {formatTime(totalSeconds)}
        </span>
      )}
      rightIcon={null}
      startingValue={0}
      stepSize={0.1}
    />
  );
}

/** Opens and closes the settings; `className` adds layout classes */
export function SettingsToggle({
  open,
  onToggle,
  className,
}: {
  open: boolean;
  onToggle: () => void;
  className: string;
}) {
  return (
    <Button
      className={`${className} transition-colors ${open ? "bg-accent text-accent-foreground" : ""}`}
      onClick={onToggle}
      size="icon"
      variant="ghost"
    >
      <Settings2 className="size-4" />
    </Button>
  );
}

export function SettingLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="font-medium text-muted-foreground text-xs uppercase tracking-wide">
      {children}
    </p>
  );
}

export function VoiceSelect({ settings }: { settings: SpeechSettings }) {
  const { voices, displayVoices, selectedVoice, setSelectedVoice } = settings;
  return (
    <Select
      onValueChange={(value) => {
        const voice = voices.find((v) => v.name === value);
        if (voice) {
          setSelectedVoice(voice);
        }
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
  );
}

export function VolumeSlider({ settings }: { settings: SpeechSettings }) {
  const { volume, setVolume } = settings;
  return (
    <ElasticSlider
      defaultValue={volume * 100}
      isStepped={false}
      leftIcon={<VolumeX className="size-3.5 text-muted-foreground" />}
      maxValue={100}
      onCommit={(v) => setVolume(v / 100)}
      renderValue={(v) => <span>{Math.round(v)}%</span>}
      rightIcon={<Volume2 className="size-3.5 text-muted-foreground" />}
      startingValue={0}
      stepSize={1}
    />
  );
}

export function SpeedSlider({ settings }: { settings: SpeechSettings }) {
  const { rate, setRate } = settings;
  return (
    <ElasticSlider
      defaultValue={rate}
      isStepped={true}
      leftIcon={<Minus className="size-3.5 text-muted-foreground" />}
      maxValue={2}
      onCommit={(v) => setRate(v)}
      renderValue={(v) => <span>{v.toFixed(1)}×</span>}
      rightIcon={<Plus className="size-3.5 text-muted-foreground" />}
      startingValue={0.5}
      stepSize={0.1}
    />
  );
}
