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
  keyboard: "The Yunzii AL75",
  mouse: "The G502",
  mug: "The cup",
  scarlett: "The Scarlett 2i2",
  headphones: "The XM5s",
  code: "The code screen",
  ipad: "The iPad",
  pc2: "The second PC",
  acer: "The Acer",
  macbook: "The MacBook Air",
  ducky: "The Ducky",
  mouse2: "The MX Master",
  toys: "The seven toys",
  macmini: "The Mac mini",
  flowers: "The CJ Hendry flowers",
  flowers2: "More CJ Hendry flowers",
  gameboy: "The RG40XX",
  wardrobe: "The wardrobe",
  elephant: "The elephant",
  nibble: "Nibble",
  books: "The books",
  plant: "The plant",
  kindle: "The Kindle",
  pillow: "The pillow",
  frame: "The little frame",
  door: "The door",
  cupboard: "The ALEX cupboard",
  alex: "The ALEX drawers",
  alexBed: "The ALEX by the bed",
  alexDesk: "The ALEX under the desk",
  sign: "The name over the door",
  desk: "The standing desk",
  desk2: "The other standing desk",
  shelf: "The high shelf",
  shelfSide: "The high shelf",
  shelfDoor: "The shelf over the door",
  fairy: "The fairy lights",
  fairy2: "The fairy lights",
  snowman: "The snowman",
};

/** What the tag over the pointer says */
export function tagFor(items: RoomItem[], id: string | null) {
  if (!id) {
    return "";
  }
  return items.find((i) => i.id === id)?.thing ?? TOYS[id] ?? "";
}
