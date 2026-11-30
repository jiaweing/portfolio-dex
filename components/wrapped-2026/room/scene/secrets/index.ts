import type { Kit } from "../builders/base";
import { buildCoffee } from "./coffee";
import { buildDance } from "./dance";
import { buildDuck } from "./duck";
import { buildFloat } from "./float";
import { buildKnock } from "./knock";

/* The room's secrets, built into it once everything they play with is
   standing. Each is one file here, apart from the wood at the back of the
   wardrobe, which the wardrobe builds as it goes. */
export function buildSecrets(k: Kit) {
  k.idles.push((time) => {
    k.secrets.time = time;
  });
  buildDance(k);
  buildFloat(k);
  buildKnock(k);
  buildCoffee(k);
  buildDuck(k);
}
