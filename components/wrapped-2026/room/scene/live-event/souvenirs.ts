import { Box3, Mesh, type Object3D, OctahedronGeometry, Vector3 } from "three";
import { LIVE_NAMES, type LiveName } from "../../live";
import type { LiveKit } from "./kit";
import {
  buildHoop,
  buildPartyHat,
  buildPlanet,
  buildRock,
  buildRocket,
  buildWhale,
} from "./models";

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
      // The party hat stands at one end, a little askew
      const hat = buildPartyHat(paper, s.mats);
      hat.scale.setScalar(0.066);
      hat.position.set(1.52, top, 0.1);
      hat.rotation.set(0.05, 0.6, -0.09);
      // A piece of the big one, still warm
      const rock = buildRock(paper, 71, true);
      rock.scale.setScalar(0.055);
      rock.position.set(1.65, top, 0.1);
      rock.rotation.set(0.4, 0.7, 0.2);
      // A whale small enough to keep, nose to the room
      const mini = buildWhale(paper).whale;
      mini.scale.setScalar(0.03);
      mini.position.set(1.8, top, 0.1);
      mini.rotation.y = -0.9;
      const rocket = buildRocket(paper);
      rocket.scale.setScalar(0.05);
      rocket.position.set(1.94, top, 0.1);
      rocket.rotation.y = 0.5;
      // What never came down when gravity came back: it lies on one face
      const gem = new Mesh(new OctahedronGeometry(0.034, 0), s.mats.foil);
      gem.quaternion.setFromUnitVectors(
        new Vector3(-1, -1, -1).normalize(),
        new Vector3(0, -1, 0)
      );
      gem.rotateOnWorldAxis(new Vector3(0, 1, 0), 0.4);
      gem.position.set(2.05, top, 0.1);
      const planet = buildPlanet(paper).planet;
      planet.scale.setScalar(0.036);
      planet.position.set(2.16, top, 0.1);
      // The hoop leans back against the wall, with the dark still in it
      const hoop = buildHoop(s.mats);
      hoop.scale.setScalar(0.05);
      hoop.position.set(2.29, top, 0.07);
      hoop.rotation.x = -0.32;
      shelf = {
        newyear: hat,
        strike: rock,
        whale: mini,
        launch: rocket,
        float: gem,
        drift: planet,
        rift: hoop,
      };
      // Each one rests on the top of the air conditioner, none in the air
      for (const keep of Object.values(shelf)) {
        keep.updateMatrixWorld(true);
        keep.position.y += top - new Box3().setFromObject(keep, true).min.y;
        s.north.add(keep);
      }
    }
    for (const name of LIVE_NAMES) {
      shelf[name].visible = names.includes(name);
    }
  };

  return setSouvenirs;
}
