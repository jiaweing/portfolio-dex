import { Box3, type Object3D } from "three";
import type { LiveName } from "../../live";
import type { LiveKit } from "./kit";
import { buildHoop, buildPartyHat, buildRock, buildRocket } from "./models";

/** The keepsakes each event leaves behind */
export function createSouvenirs(k: LiveKit) {
  const { s, paper } = k;

  /* ----- Souvenirs: one for each event seen, on the air conditioner ----- */

  let shelf: Record<LiveName, Object3D> | undefined;
  const setSouvenirs = (names: LiveName[]) => {
    if (!shelf) {
      if (names.length === 0) {
        return;
      }
      const top = 2.42;
      // A piece of the big one, still warm
      const rock = buildRock(paper, 71, true);
      rock.scale.setScalar(0.055);
      rock.position.set(1.66, top, 0.1);
      rock.rotation.set(0.4, 0.7, 0.2);
      const rocket = buildRocket(paper);
      rocket.scale.setScalar(0.05);
      rocket.position.set(1.95, top, 0.1);
      rocket.rotation.y = 0.5;
      // The hoop leans back against the wall, with the dark still in it
      const hoop = buildHoop(s.mats);
      hoop.scale.setScalar(0.05);
      hoop.position.set(2.21, top, 0.07);
      hoop.rotation.x = -0.32;
      // The party hat stands at the other end, a little askew
      const hat = buildPartyHat(paper, s.mats);
      hat.scale.setScalar(0.066);
      hat.position.set(1.55, top, 0.1);
      hat.rotation.set(0.05, 0.6, -0.09);
      // Each one rests on the top of the air conditioner, none in the air
      for (const keep of [rock, rocket, hoop, hat]) {
        keep.updateMatrixWorld(true);
        keep.position.y += top - new Box3().setFromObject(keep, true).min.y;
      }
      s.north.add(rock, rocket, hoop, hat);
      shelf = { strike: rock, launch: rocket, rift: hoop, newyear: hat };
    }
    shelf.strike.visible = names.includes("strike");
    shelf.launch.visible = names.includes("launch");
    shelf.rift.visible = names.includes("rift");
    shelf.newyear.visible = names.includes("newyear");
  };

  return setSouvenirs;
}
