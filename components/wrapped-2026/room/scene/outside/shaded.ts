/* The estate's flat, unlit materials, shaded from each face's normal. */

import { MeshBasicMaterial } from "three";

/* The estate is shaded in the shader, from each face's own normal: lit
   from above and from the south west, so it costs nothing to draw. (A
   colour attribute on the geometry came out black next to the instance
   colours, so the light is worked out here instead.) */
/** A cube a metre across: the top lightest, then the front, then the sides */
export const BOX_SHADE =
  "n.y > 0.5 ? 1.0 : n.z > 0.5 ? 0.9 : n.x < -0.5 ? 0.74 : n.x > 0.5 ? 0.8 : n.z < -0.5 ? 0.62 : 0.56";
/** A soft ball, lighter on top */
export const BALL_SHADE =
  "0.66 + 0.34 * clamp(dot(n, normalize(vec3(-0.35, 0.82, 0.45))) * 0.6 + 0.5, 0.0, 1.0)";

/** A flat-colour material that darkens each face by `shade`, a GLSL
    expression of the face's own normal `n` */
export function shaded(shade: string, key: string) {
  const mat = new MeshBasicMaterial();
  mat.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vShade;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\n{ vec3 n = normal; vShade = ${shade}; }`
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vShade;")
      .replace(
        "#include <color_fragment>",
        "#include <color_fragment>\ndiffuseColor.rgb *= vShade;"
      );
  };
  mat.customProgramCacheKey = () => `u26-outside-${key}`;
  return mat;
}
