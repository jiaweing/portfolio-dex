import type { RoomItem } from "../items";

// The things that only play, and what their tags say
const TOYS: Record<string, string> = {
  pc: "The PC",
  fan: "The desk fan",
  bigFan: "The big fan",
  smallFan: "The little fan",
  aircon: "The aircon",
  lamp: "The light stick",
  hub: "The Nest Hub",
  console: "The Switch",
  speaker: "The Nest Mini",
  camera: "The camera",
  pocket: "The Pocket 3",
  yellow: "The red panda plush",
  guest: "The other chair",
  plush: "The plush pile",
  neon: "The neon",
  tree: "The tree",
  curtains: "The curtains",
};

/** What the tag over the pointer says */
export function tagFor(items: RoomItem[], id: string | null) {
  if (!id) {
    return "";
  }
  return items.find((i) => i.id === id)?.thing ?? TOYS[id] ?? "";
}
