import type { CSSProperties, ReactNode } from "react";
import {
  bangkok,
  batam,
  changsha,
  genting,
  hatYai,
  johorBahru,
  khaoYai,
  kualaLumpur,
  manila,
  penang,
  taichung,
  taipei,
  tanjungPinang,
  zhangjiajie,
} from "./asia";
import { bellagio, london, lugano, milan, paris } from "./europe";
import {
  burano,
  cinqueTerre,
  florence,
  laSpezia,
  murano,
  pisa,
  rome,
  vatican,
  venice,
} from "./italy";
import { busan, daegu, gyeongju, jeju, seoul } from "./korea";
import {
  edinburgh,
  glasgow,
  glenCoe,
  inverness,
  lochLomond,
  lochNess,
  portree,
  skye,
} from "./scotland";

/* The landmark engraved on each city's stamp, the way a real cancellation
   stamp carries its city's famous sight, and what it shows */
const LANDMARKS: Record<string, { art: ReactNode; name: string }> = {
  Glasgow: { art: glasgow, name: "the University of Glasgow tower" },
  Edinburgh: { art: edinburgh, name: "Edinburgh Castle" },
  Inverness: { art: inverness, name: "Inverness Castle" },
  "Isle of Skye": { art: skye, name: "the Old Man of Storr" },
  "Glen Coe": { art: glenCoe, name: "Buachaille Etive Mor" },
  "Loch Lomond": { art: lochLomond, name: "Ben Lomond over the loch" },
  Portree: { art: portree, name: "Portree harbour" },
  "Loch Ness": { art: lochNess, name: "Urquhart Castle and Nessie" },
  London: { art: london, name: "Big Ben" },
  Paris: { art: paris, name: "the Eiffel Tower" },
  Milan: { art: milan, name: "the Duomo di Milano" },
  Bellagio: { art: bellagio, name: "a villa on Lake Como" },
  Lugano: { art: lugano, name: "Monte San Salvatore" },
  Venice: { art: venice, name: "the Rialto Bridge" },
  Murano: { art: murano, name: "Murano glass" },
  Burano: { art: burano, name: "Burano's houses and bell tower" },
  Florence: { art: florence, name: "the Duomo of Florence" },
  Pisa: { art: pisa, name: "the Leaning Tower" },
  "La Spezia": { art: laSpezia, name: "a lighthouse on the gulf" },
  "Cinque Terre": { art: cinqueTerre, name: "Manarola" },
  Rome: { art: rome, name: "the Colosseum" },
  "Vatican City": { art: vatican, name: "St Peter's Basilica" },
  Manila: { art: manila, name: "a jeepney" },
  Batam: { art: batam, name: "the Barelang Bridge" },
  "Johor Bahru": { art: johorBahru, name: "the State Mosque" },
  Bangkok: { art: bangkok, name: "Wat Arun" },
  "Khao Yai": { art: khaoYai, name: "Haew Suwat Waterfall" },
  "Hat Yai": { art: hatYai, name: "the Hat Yai cable car" },
  Penang: { art: penang, name: "the pagoda of Kek Lok Si" },
  "Kuala Lumpur": { art: kualaLumpur, name: "the Petronas Twin Towers" },
  "Genting Highlands": {
    art: genting,
    name: "the hilltop resort above the clouds",
  },
  "Tanjung Pinang": {
    art: tanjungPinang,
    name: "the Sultan Riau Grand Mosque on Penyengat",
  },
  Seoul: { art: seoul, name: "Gwanghwamun" },
  Jeju: { art: jeju, name: "Seongsan Ilchulbong" },
  Busan: { art: busan, name: "Gamcheon Culture Village" },
  Gyeongju: { art: gyeongju, name: "Seokgatap at Bulguksa" },
  Daegu: { art: daegu, name: "83 Tower" },
  Taipei: { art: taipei, name: "Taipei 101" },
  Taichung: { art: taichung, name: "the wind turbines at Gaomei Wetlands" },
  Zhangjiajie: { art: zhangjiajie, name: "the sandstone pillars" },
  Changsha: { art: changsha, name: "Aiwan Pavilion" },
};

export const landmarkName = (city: string) => LANDMARKS[city]?.name;

/** Where a stamp's engraving goes: its box's left, top and width */
export interface ArtSpot {
  x: number;
  y: number;
  w: number;
}

// The art's box, and its line weight in stamp units at any size
const ART_W = 100;
const LINE = 1.8;

/** A city's landmark fitted to its spot, or nothing for an unknown city */
export function Landmark({ city, spot }: { city: string; spot: ArtSpot }) {
  const landmark = LANDMARKS[city];
  if (!landmark) {
    return null;
  }
  const scale = spot.w / ART_W;
  return (
    <g
      className="pp-art"
      style={{ "--pp-line": LINE / scale } as CSSProperties}
      transform={`translate(${spot.x} ${spot.y}) scale(${scale})`}
    >
      {landmark.art}
    </g>
  );
}
