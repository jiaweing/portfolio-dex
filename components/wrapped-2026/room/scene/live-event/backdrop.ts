import {
  Color,
  Mesh,
  PlaneGeometry,
  type Scene,
  ShaderMaterial,
  Vector2,
} from "three";
import { INK } from "../kit";

/* ---------- The sky behind the room, and the flash over it ---------- */

/* Two sheets that always fill the picture. The far one is the sky an event
   happens under: flat bands of ink that meet in halftone dots, like the rest
   of the page, with hard-edged speed lines running across it or pouring out
   of one point. The near one is a flash: white for a blast, black for the
   moment the rift shuts. */

const VERT = /* glsl */ `
  uniform float uDepth;
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, uDepth, 1.0);
  }
`;

const SKY = /* glsl */ `
  precision highp float;
  varying vec2 vUv;
  uniform float uAlpha;
  uniform float uTime;
  uniform float uAspect;
  uniform float uDot;
  uniform vec3 uTop;
  uniform vec3 uMid;
  uniform vec3 uLow;
  uniform float uStreak;
  uniform float uRadial;
  uniform float uTwist;
  uniform float uSpeed;
  uniform vec2 uDir;
  uniform vec2 uCentre;
  uniform vec3 uInk[4];
  uniform float uStars;
  uniform float uGlow;
  uniform vec3 uGlowInk;

  float hash(float n) {
    return fract(sin(n * 127.1 + 311.7) * 43758.5453);
  }
  float hash2(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  vec3 band(float g) {
    return g < 0.5 ? mix(uLow, uMid, g * 2.0) : mix(uMid, uTop, g * 2.0 - 1.0);
  }
  /* 0 or 1: whether this pixel is inside a halftone dot that covers
     'share' of its square */
  float dots(float share) {
    vec2 cell = fract(gl_FragCoord.xy / uDot) - 0.5;
    return step(length(cell), 0.72 * sqrt(clamp(share, 0.0, 1.0)));
  }

  void main() {
    vec2 p = vUv * 2.0 - 1.0;
    p.x *= uAspect;

    // The sky: six flat bands, each breaking into the next through dots
    float g = clamp(vUv.y, 0.0, 0.999) * 6.0;
    float at = floor(g);
    vec3 col = mix(band(at / 6.0), band((at + 1.0) / 6.0), dots(fract(g)));

    // Something bright out there, printed in three rings of dots
    vec2 q = p - uCentre;
    float r = length(q);
    if (uGlow > 0.0) {
      // Smaller on a tall narrow screen, so it does not swallow the sky
      float reach = 1.5 * clamp(uAspect + 0.15, 0.55, 1.0);
      float heat = uGlow * (1.0 - smoothstep(0.0, reach, r));
      col = mix(col, uGlowInk, dots(heat * heat) * step(0.02, heat));
    }

    if (uStars > 0.0) {
      vec2 grid = p * 9.0;
      vec2 cell = floor(grid);
      vec2 f = fract(grid) - 0.5;
      float pick = hash2(cell);
      vec2 off = vec2(hash2(cell + 3.1), hash2(cell + 7.7)) * 0.7 - 0.35;
      float size = 0.035 + 0.06 * hash2(cell + 1.3);
      float star = step(0.62, pick) * step(length(f - off), size);
      col = mix(col, uInk[int(pick * 31.0) % 4], star * uStars);
    }

    if (uStreak > 0.0) {
      float a;
      float b;
      float lanes;
      float fade = 1.0;
      if (uRadial > 0.5) {
        a = log(r + 0.02) * 1.3;
        b = (atan(q.y, q.x) + uTwist * log(r + 0.05)) / 6.2831853 + 0.5;
        lanes = 84.0;
        fade = smoothstep(0.1, 0.42, r);
      } else {
        a = dot(p, uDir) * 0.55;
        b = dot(p, vec2(-uDir.y, uDir.x)) * 0.5 + 4.0;
        lanes = 38.0;
      }
      float lane = floor(b * lanes);
      float across = fract(b * lanes) - 0.5;
      float h1 = hash(lane);
      float h2 = hash(lane + 17.0);
      float h3 = hash(lane + 31.0);
      float len = 0.2 + 0.4 * h2;
      float ph = fract(a * (0.5 + 0.5 * h2) - uTime * uSpeed * (0.55 + 0.9 * h3) + h3 * 9.0);
      // Sharp at the head, tapering to nothing at the tail
      float body = step(ph, len);
      // Pouring inward, the head is at the other end
      float taper = uSpeed < 0.0 ? ph / len : 1.0 - ph / len;
      float wide = step(abs(across), 0.5 * (0.2 + 0.55 * h3) * (1.0 - taper * 0.75));
      float on = step(1.0 - uStreak * 0.62, h1) * body * wide * fade;
      col = mix(col, uInk[int(h1 * 97.0) % 4], on);
    }

    gl_FragColor = vec4(col, uAlpha);
    #include <colorspace_fragment>
  }
`;

const FLASH = /* glsl */ `
  precision highp float;
  uniform vec3 uInk;
  uniform float uAlpha;
  void main() {
    gl_FragColor = vec4(uInk, uAlpha);
    #include <colorspace_fragment>
  }
`;

/** What an event sets the sky to, a frame at a time */
export interface SkyLook {
  /** 0 leaves the page showing; 1 covers it */
  alpha: number;
  top: Color;
  mid: Color;
  low: Color;
  /** How many speed lines, 0 to 1 */
  streak?: number;
  /** Lines pour out of `centre` (or into it, with a speed under 0) */
  radial?: boolean;
  /** Winds the radial lines into a spiral */
  twist?: number;
  speed?: number;
  /** Which way the straight lines travel across the picture */
  dir?: [number, number];
  /** In half picture heights from the middle, x across and y up */
  centre?: [number, number];
  inks?: Color[];
  stars?: number;
  glow?: number;
  glowInk?: Color;
}

const DEFAULT_INKS = [INK.paper3, INK.amber, INK.cyan, INK.pink];

export function createBackdrop(scene: Scene) {
  const sheet = new PlaneGeometry(2, 2);
  const sky = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: SKY,
    transparent: true,
    depthWrite: false,
    uniforms: {
      // On the far plane: drawn only where nothing of the room is in front
      uDepth: { value: 0.999_99 },
      uAlpha: { value: 0 },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uDot: { value: 9 },
      uTop: { value: new Color() },
      uMid: { value: new Color() },
      uLow: { value: new Color() },
      uStreak: { value: 0 },
      uRadial: { value: 0 },
      uTwist: { value: 0 },
      uSpeed: { value: 1 },
      uDir: { value: new Vector2(0, -1) },
      uCentre: { value: new Vector2() },
      uInk: { value: DEFAULT_INKS.map((c) => c.clone()) },
      uStars: { value: 0 },
      uGlow: { value: 0 },
      uGlowInk: { value: new Color() },
    },
  });
  const far = new Mesh(sheet, sky);
  far.frustumCulled = false;
  far.renderOrder = -1000;
  far.visible = false;

  const flash = new ShaderMaterial({
    vertexShader: VERT,
    fragmentShader: FLASH,
    transparent: true,
    depthWrite: false,
    depthTest: false,
    uniforms: {
      uDepth: { value: 0 },
      uInk: { value: new Color(1, 1, 1) },
      uAlpha: { value: 0 },
    },
  });
  const near = new Mesh(sheet, flash);
  near.frustumCulled = false;
  near.renderOrder = 1000;
  near.visible = false;
  scene.add(far, near);

  const u = sky.uniforms;
  return {
    /** Paints the sky for this frame */
    look(
      l: SkyLook,
      fade: number,
      time: number,
      aspect: number,
      pixels: number
    ) {
      const alpha = l.alpha * fade;
      far.visible = alpha > 0.003;
      u.uAlpha.value = alpha;
      u.uTime.value = time;
      u.uAspect.value = aspect;
      // The dots stay the same size on the glass whatever the screen
      u.uDot.value = Math.max(6, pixels / 120);
      u.uTop.value.copy(l.top);
      u.uMid.value.copy(l.mid);
      u.uLow.value.copy(l.low);
      u.uStreak.value = l.streak ?? 0;
      u.uRadial.value = l.radial ? 1 : 0;
      u.uTwist.value = l.twist ?? 0;
      u.uSpeed.value = l.speed ?? 1;
      const [dx, dy] = l.dir ?? [0, -1];
      const len = Math.hypot(dx, dy) || 1;
      u.uDir.value.set(dx / len, dy / len);
      const [cx, cy] = l.centre ?? [0, 0];
      u.uCentre.value.set(cx, cy);
      const inks = l.inks ?? DEFAULT_INKS;
      for (let i = 0; i < 4; i++) {
        (u.uInk.value as Color[])[i].copy(inks[i % inks.length]);
      }
      u.uStars.value = l.stars ?? 0;
      u.uGlow.value = l.glow ?? 0;
      u.uGlowInk.value.copy(l.glowInk ?? INK.amber);
    },
    /** Covers everything in one flat ink: 1 is all the way */
    flash(amount: number, ink: Color) {
      near.visible = amount > 0.003;
      flash.uniforms.uAlpha.value = Math.min(1, amount);
      flash.uniforms.uInk.value.copy(ink);
    },
    off() {
      far.visible = false;
      near.visible = false;
    },
  };
}

export type Backdrop = ReturnType<typeof createBackdrop>;
