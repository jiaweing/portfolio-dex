"use client";

import { RoomProp } from "@/registry/jiaweing/room/room-prop";

export default function RoomPropDemo() {
  return (
    <div className="grid w-full max-w-lg grid-cols-2 gap-4">
      <div className="h-60">
        <RoomProp model="bed" />
      </div>
      <div className="h-60">
        <RoomProp model="tree" />
      </div>
    </div>
  );
}
