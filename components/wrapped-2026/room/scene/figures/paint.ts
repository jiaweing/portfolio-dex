import {
  CylinderGeometry,
  type Material,
  type Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  type Object3D,
  Mesh as ThreeMesh,
  TorusGeometry,
} from "three";
import { INK, type Mats } from "../kit";

interface Paint {
  body: Material;
  hair: Material;
}

/** Glossy vinyl paint, softer on the hair so its shine spreads instead of
    making a hard white spot, and a shinier one for the gold figure */
export function vinyl(metal: boolean): Paint {
  return {
    body: new MeshStandardMaterial({
      vertexColors: true,
      roughness: metal ? 0.34 : 0.54,
      metalness: metal ? 0.35 : 0,
    }),
    // A low specular, so the shine on near black hair stays a soft grey sheen
    // and never burns out to a flat spot of the light's colour
    hair: new MeshPhysicalMaterial({
      vertexColors: true,
      roughness: metal ? 0.4 : 0.5,
      metalness: metal ? 0.35 : 0,
      specularIntensity: metal ? 1 : 0.3,
    }),
  };
}

/** Swaps the room's print paint for the vinyl, and marks the meshes so the
    room still counts them as solid when it checks what can be seen */
export function repaint(node: Object3D, mats: Mats, paint: Paint) {
  node.traverse((child) => {
    const mesh = child as Mesh;
    if (mesh.isMesh && mesh.material === mats.solid) {
      mesh.material = mesh.parent?.userData.hair ? paint.hair : paint.body;
      mesh.userData.fig = true;
    }
  });
}

/** For checking the hiding spots: a ring and a beam that show through walls */
export function beacon(parent: Object3D) {
  const mat = new MeshBasicMaterial({
    color: INK.pink,
    transparent: true,
    opacity: 0.85,
    depthTest: false,
  });
  const halo = new ThreeMesh(new TorusGeometry(0.085, 0.006, 6, 32), mat);
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.004;
  halo.renderOrder = 10;
  parent.add(halo);
  const beam = new ThreeMesh(
    new CylinderGeometry(0.006, 0.006, 0.5, 8),
    new MeshBasicMaterial({
      color: INK.pink,
      transparent: true,
      opacity: 0.45,
      depthTest: false,
    })
  );
  beam.position.y = 0.42;
  beam.renderOrder = 10;
  parent.add(beam);
}
