import { Box3, Mesh, type Object3D, OctahedronGeometry, Vector3 } from "three";
import type { LiveName } from "../../live";
import type { LiveKit } from "./kit";
import { buildPlanet, buildWhale } from "./models";

/** The keepsakes each event leaves behind */
export function createSouvenirs(k: LiveKit) {
  const { s, paper } = k;

  /* ----- Souvenirs: one for each event seen, on the air conditioner ----- */

  let shelf:
    | { whale: Object3D; float: Object3D; drift: Object3D; spin: Object3D }
    | undefined;
  const setSouvenirs = (names: LiveName[]) => {
    if (!shelf) {
      if (names.length === 0) {
        return;
      }
      const top = 2.42;
      const mini = buildWhale(paper).whale;
      mini.scale.setScalar(0.048);
      mini.position.set(1.66, top + 0.052, 0.1);
      mini.rotation.y = -0.55;
      // Lying on one face on top of the air conditioner, quite still: it is
      // there to be spotted, not pointed out
      const gem = new Mesh(new OctahedronGeometry(0.034, 0), s.mats.foil);
      gem.quaternion.setFromUnitVectors(
        new Vector3(-1, -1, -1).normalize(),
        new Vector3(0, -1, 0)
      );
      gem.rotateOnWorldAxis(new Vector3(0, 1, 0), 0.4);
      gem.position.set(1.95, top + 0.034 / Math.sqrt(3), 0.1);
      const world = buildPlanet(paper);
      world.planet.scale.setScalar(0.05);
      world.planet.position.set(2.21, top + 0.07, 0.1);
      // Each one rests on the top of the air conditioner, none in the air
      for (const keep of [mini, gem, world.planet]) {
        keep.updateMatrixWorld(true);
        keep.position.y += top - new Box3().setFromObject(keep, true).min.y;
      }
      s.north.add(mini, gem, world.planet);
      shelf = { whale: mini, float: gem, drift: world.planet, spin: gem };
    }
    shelf.whale.visible = names.includes("whale");
    shelf.float.visible = names.includes("float");
    shelf.drift.visible = names.includes("drift");
  };

  return setSouvenirs;
}
