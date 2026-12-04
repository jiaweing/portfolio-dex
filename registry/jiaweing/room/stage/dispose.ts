import type { Material, Mesh, Object3D, Texture } from "three";

/** Frees everything the GPU holds for a tree of meshes: shapes, paints and
    the pictures on them. Shared ones are only freed once. */
export function disposeTree(root: Object3D) {
  const done = new Set<unknown>();
  const once = (thing: { dispose: () => void } | null | undefined) => {
    if (thing && !done.has(thing)) {
      done.add(thing);
      thing.dispose();
    }
  };
  root.traverse((node) => {
    const mesh = node as Mesh;
    once(mesh.geometry);
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats as (Material | undefined)[]) {
      if (!mat) {
        continue;
      }
      for (const value of Object.values(mat)) {
        if ((value as Texture | null)?.isTexture) {
          once(value as Texture);
        }
      }
      once(mat);
    }
  });
}
