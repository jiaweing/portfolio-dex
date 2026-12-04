"use client";

import { Group } from "three";
import { ModelStage } from "@/registry/jiaweing/room/model-stage";
import { ball, box, cyl, INK, weld } from "@/registry/jiaweing/room/scene/kit";

export default function RoomKitDemo() {
  return (
    <div className="h-72 w-72">
      <ModelStage
        build={(mats) => {
          const root = new Group();
          box(root, INK.indigo, [0.6, 0.36, 0.6], [0, 0, 0]);
          cyl(root, INK.cyan, [0.12, 0.16, 0.2], [0, 0.36, 0]);
          ball(root, INK.amber, 0.16, [0, 0.72, 0]);
          weld(root, mats);
          return { object: root };
        }}
        label="A blue block with a gold ball on top, made with the room kit"
        modelKey="block"
      />
    </div>
  );
}
