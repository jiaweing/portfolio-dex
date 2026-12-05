"use client";

import { type ReactNode, useEffect, useId, useState } from "react";
import { cn } from "@/lib/utils";
import { Room, type RoomTime } from "@/registry/jiaweing/room/room";

const TIMES: { value: RoomTime; label: string }[] = [
  { value: "auto", label: "Your clock" },
  { value: "day", label: "Day" },
  { value: "night", label: "Night" },
];

const DEFAULT_NAME = "MY ROOM";

// The sky behind the room, so the box around it follows the hour too
const SKY = {
  day: { on: "#cfe8f6", off: "#b4cfdf" },
  night: { on: "#161b33", off: "#0a0d1a" },
};

function Pill({
  on,
  onClick,
  children,
}: {
  on: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      aria-pressed={on}
      className={cn(
        "rounded-full px-3 py-1.5 font-medium text-xs transition-colors",
        on
          ? "bg-foreground text-background"
          : "bg-background text-muted-foreground hover:text-foreground"
      )}
      onClick={onClick}
      type="button"
    >
      {children}
    </button>
  );
}

export default function RoomDemo() {
  const [time, setTime] = useState<RoomTime>("auto");
  const [lights, setLights] = useState(true);
  const [festive, setFestive] = useState(false);
  const [name, setName] = useState(DEFAULT_NAME);
  const [draft, setDraft] = useState(DEFAULT_NAME);
  const [pointing, setPointing] = useState<string | null>(null);
  const [pressed, setPressed] = useState<string | null>(null);

  const nameId = useId();

  // "auto" is night from 8pm to 6am on the visitor's own clock, checked
  // each minute like the room itself, so the sky turns with it
  const [lateHour, setLateHour] = useState(false);
  useEffect(() => {
    const check = () => {
      const hour = new Date().getHours();
      setLateHour(hour >= 20 || hour < 6);
    };
    check();
    const timer = window.setInterval(check, 60_000);
    return () => window.clearInterval(timer);
  }, []);
  const night = time === "night" || (time === "auto" && lateHour);
  const sky = SKY[night ? "night" : "day"][lights ? "on" : "off"];

  // A new name rebuilds the room, so it is taken on Enter, not on each key
  const applyName = () => setName(draft.trim() || DEFAULT_NAME);

  return (
    <div className="flex w-full flex-col">
      <div
        className="relative h-[380px] transition-colors duration-700 sm:h-[540px]"
        style={{ backgroundColor: sky }}
      >
        <Room
          festive={festive}
          lights={lights}
          name={name}
          onHover={setPointing}
          onLightsChange={setLights}
          onSelect={setPressed}
          time={time}
        />
        <div className="pointer-events-none absolute inset-x-3 top-3 flex flex-wrap gap-1.5 font-medium text-xs">
          <span className="rounded-full bg-background/90 px-3 py-1.5">
            {pointing
              ? `Pointing at ${pointing}`
              : "Drag to turn it, scroll to zoom"}
          </span>
          {pressed ? (
            <span className="rounded-full bg-background/90 px-3 py-1.5">
              Pressed {pressed}
            </span>
          ) : null}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-6 gap-y-3 bg-muted px-4 py-3 sm:px-5">
        <div className="flex flex-wrap gap-1.5">
          {TIMES.map((item) => (
            <Pill
              key={item.value}
              on={time === item.value}
              onClick={() => setTime(item.value)}
            >
              {item.label}
            </Pill>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <Pill on={lights} onClick={() => setLights(!lights)}>
            Lights
          </Pill>
          <Pill on={festive} onClick={() => setFestive(!festive)}>
            Festive
          </Pill>
        </div>
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            applyName();
          }}
        >
          <label
            className="font-medium text-muted-foreground text-xs"
            htmlFor={nameId}
          >
            Door sign
          </label>
          <input
            className="w-28 rounded-full bg-background px-3 py-1.5 font-medium text-xs outline-none focus-visible:ring-2 focus-visible:ring-foreground/30"
            id={nameId}
            maxLength={12}
            onBlur={applyName}
            onChange={(event) => setDraft(event.target.value)}
            value={draft}
          />
        </form>
      </div>
    </div>
  );
}
