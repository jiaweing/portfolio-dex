"use client";

import {
  ChevronDownIcon,
  LoaderCircle,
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
  DropDrawer,
  DropDrawerContent,
  DropDrawerRadioGroup,
  DropDrawerRadioItem,
  DropDrawerTrigger,
  pickTriggerClass,
} from "@/components/ui/dropdrawer";
import { formatClock } from "@/lib/format";
import type { TtsDevice } from "@/lib/tts/kokoro-protocol";
import { sizeKnown } from "@/lib/tts/neural-audio";
import { cn } from "@/lib/utils";

// The pieces the inline speech player and the floating mobile player share.

/** The voice model coming in, shown in place of the progress bar */
export interface ModelLoadView {
  phase: "download" | "prepare";
  loaded: number;
  total: number;
  device: TtsDevice | null;
}

/** Playback state and actions */
export interface SpeechTransport {
  /** Speaking and not paused */
  playing: boolean;
  /** Playing, but the next sentence is still being made */
  busy: boolean;
  /** Something has played, so stop has work to do */
  isActive: boolean;
  onPlayPause: () => void;
  cancel: () => void;
  seek: (percent: number) => void;
  progress: number;
  totalSeconds: number;
  /** Set while the voice model loads */
  load: ModelLoadView | null;
}

export interface VoiceOption {
  value: string;
  label: string;
}

/** Voice, volume, speed and auto-scroll */
export interface SpeechSettings {
  voiceOptions: VoiceOption[];
  voiceValue: string;
  onVoiceChange: (value: string) => void;
  /** Which engine reads, and why the model is off when it is */
  voiceNote: string | null;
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

export function playLabel(transport: SpeechTransport) {
  if (transport.playing) {
    return "Pause";
  }
  return transport.isActive ? "Resume" : "Listen";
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
        aria-label={playLabel(transport)}
        className="size-9 rounded-full"
        onClick={transport.onPlayPause}
        size="icon"
        variant="default"
      >
        {transport.busy ? (
          <LoaderCircle className="size-4 animate-spin" />
        ) : (
          <PlayPauseIcon className="size-4" playing={transport.playing} />
        )}
      </Button>
      <Button
        aria-label="Stop"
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
          {formatClock((v / 100) * totalSeconds)} / {formatClock(totalSeconds)}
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
  const { voiceOptions, voiceValue, onVoiceChange, voiceNote } = settings;
  const voiceLabel = voiceOptions.find(
    (option) => option.value === voiceValue
  )?.label;
  return (
    <>
      <DropDrawer>
        <DropDrawerTrigger
          aria-label="Voice"
          className={cn(pickTriggerClass, "h-9 w-full")}
        >
          <span
            className={cn(
              "line-clamp-1 flex-1 text-left",
              !voiceLabel && "text-muted-foreground"
            )}
          >
            {voiceLabel ?? "Select voice"}
          </span>
          <ChevronDownIcon
            aria-hidden="true"
            className="size-4 text-muted-foreground"
          />
        </DropDrawerTrigger>
        <DropDrawerContent className="min-w-36" title="Voice">
          <DropDrawerRadioGroup
            onValueChange={(value) => onVoiceChange(value as string)}
            value={voiceValue}
          >
            {voiceOptions.map((option) => (
              <DropDrawerRadioItem
                closeOnClick
                key={option.value}
                value={option.value}
              >
                {option.label}
              </DropDrawerRadioItem>
            ))}
          </DropDrawerRadioGroup>
        </DropDrawerContent>
      </DropDrawer>
      {voiceNote && (
        <p className="text-muted-foreground text-xs">{voiceNote}</p>
      )}
    </>
  );
}

const DEVICE_NAMES: Record<TtsDevice, string> = {
  webgpu: "WebGPU",
  wasm: "WebAssembly",
};

export function deviceName(device: TtsDevice) {
  return DEVICE_NAMES[device];
}

/** Real bytes read against the model's size; no number until the size of
    the model file is known */
function loadText(load: ModelLoadView) {
  if (load.phase === "prepare") {
    return load.device
      ? `Starting voice model on ${deviceName(load.device)}`
      : "Starting voice model";
  }
  if (!sizeKnown(load.total)) {
    return "Loading voice model";
  }
  const percent = Math.floor((load.loaded / load.total) * 100);
  return `Loading voice model ${percent}% of ${Math.round(load.total / 1_000_000)} MB`;
}

export function ModelLoadBar({ load }: { load: ModelLoadView }) {
  const known = load.phase === "download" && sizeKnown(load.total);
  const percent = known ? Math.floor((load.loaded / load.total) * 100) : 0;
  return (
    <div className="space-y-1.5 px-1">
      <p className="truncate text-muted-foreground text-xs tabular-nums">
        {loadText(load)}
      </p>
      {known && (
        <progress
          aria-label="Voice model download"
          className="block h-1 w-full appearance-none overflow-hidden rounded-full bg-foreground/10 [&::-moz-progress-bar]:rounded-full [&::-moz-progress-bar]:bg-primary [&::-webkit-progress-bar]:bg-transparent [&::-webkit-progress-value]:rounded-full [&::-webkit-progress-value]:bg-primary"
          max={100}
          value={percent}
        />
      )}
    </div>
  );
}

/** The progress bar, or the model's loading while it comes in */
export function TransportProgress({
  transport,
}: {
  transport: SpeechTransport;
}) {
  return transport.load ? (
    <ModelLoadBar load={transport.load} />
  ) : (
    <SeekSlider transport={transport} />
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
