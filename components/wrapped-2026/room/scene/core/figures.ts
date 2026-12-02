import { InstancedMesh, type Mesh, OctahedronGeometry, Vector3 } from "three";
import { buildFigures } from "../figures";
import { foilSlice } from "../kit";
import type { Core } from "./context";

/** The hidden figures, and the sparks when one is picked up */
export function createFigures(
  c: Core
): Pick<
  Core,
  | "figs"
  | "popping"
  | "showFigures"
  | "solids"
  | "sparks"
  | "sparkFrom"
  | "sparkWays"
> {
  const { o, room, mats, scene, st } = c;

  /* ---------- Figures: small Jia Weis hidden round the room ---------- */

  const figs = buildFigures(
    room.root,
    Object.fromEntries(room.walls.map((w) => [w.id, w.node])),
    mats,
    Boolean(o.figuresReveal) && !o.mini
  );
  /** Figures caught mid pop, and when they were picked up */
  const popping = new Map<string, number>();
  const showFigures = () => {
    for (const f of figs.figures) {
      f.node.visible = !o.mini && (!st.figFound.has(f.id) || popping.has(f.id));
    }
    figs.gold.visible = !o.mini && st.goldOut;
  };
  showFigures();
  /** Everything solid, for telling whether a figure can be seen */
  const solids: Mesh[] = [];
  room.root.traverse((node) => {
    const mesh = node as Mesh;
    if (
      mesh.isMesh &&
      (mesh.material === mats.solid ||
        mesh.material === mats.glow ||
        mesh.material === room.glow ||
        mesh.userData.solid ||
        mesh.userData.fig)
    ) {
      solids.push(mesh);
    }
  });

  // A burst of foil sparks where a figure was picked up
  const SPARKS = 16;
  const sparks = new InstancedMesh(
    foilSlice(new OctahedronGeometry(1, 0), 0.1, 0.9),
    mats.foil,
    SPARKS
  );
  sparks.visible = false;
  sparks.frustumCulled = false;
  scene.add(sparks);
  const sparkFrom = new Vector3();
  const sparkWays = Array.from({ length: SPARKS }, (_, i) => {
    const a = (i / SPARKS) * Math.PI * 2;
    return new Vector3(
      Math.cos(a),
      0.5 + (i % 3) * 0.35,
      Math.sin(a)
    ).normalize();
  });

  return { figs, popping, showFigures, solids, sparks, sparkFrom, sparkWays };
}
