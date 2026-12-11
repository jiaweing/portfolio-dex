/* The look of the back of the hero scene: its colours, the layers, the sun
   and the clouds. Every size hangs off --hs-mw, the width of the mountain,
   which follows the width of the scene and not of the screen, so the picture
   holds together in a small box as well as across a whole page. */
export const HERO_SCENE_SKY_CSS = `
.hs-scene {
  --hs-amber: oklch(0.831 0.139 72);
  --hs-pink: oklch(0.699 0.226 351.9);
  --hs-magenta: oklch(0.674 0.289 320.6);
  --hs-indigo: oklch(0.649 0.189 276);
  --hs-cyan: oklch(0.878 0.138 202.9);
  --hs-green: oklch(0.896 0.184 152.9);
  --hs-lime: oklch(0.938 0.2 122.8);
  --hs-ink: oklch(0.2 0.02 62);
  --hs-ink-3: oklch(0.32 0.024 62);
  --hs-paper-2: oklch(0.915 0.042 86);
  --hs-paper-3: oklch(0.985 0.016 90);
  --hs-ground: var(--background, oklch(0.955 0.032 88));
  --hs-sky-0: oklch(0.9 0.05 215);
  --hs-sky-1: oklch(0.945 0.04 150);
  --hs-sky-2: oklch(0.93 0.07 88);
  --hs-cloud-far: oklch(0.885 0.048 226);
  --hs-cloud-mid: oklch(0.94 0.034 222);
  --hs-cloud-near: oklch(0.985 0.012 220);
  --hs-cloud-dot: oklch(0.82 0.07 232);
  --hs-cloud-line: var(--hs-ink);
  --hs-env-1: oklch(0.985 0.015 90);
  --hs-env-2: oklch(0.945 0.03 88);
  --hs-env-3: oklch(0.9 0.04 84);
  --hs-env-4: oklch(0.93 0.02 230);
  --hs-env-line: var(--hs-ink);
  container: hs-scene / inline-size;
  background: linear-gradient(
    180deg,
    var(--hs-sky-0) 0%,
    var(--hs-sky-1) 46%,
    var(--hs-sky-2) 78%
  );
}

.dark .hs-scene {
  --hs-ground: var(--background, oklch(0.2 0.02 62));
  --hs-sky-0: oklch(0.17 0.022 262);
  --hs-sky-1: oklch(0.225 0.04 256);
  --hs-sky-2: oklch(0.31 0.06 62);
  --hs-cloud-far: oklch(0.25 0.045 264);
  --hs-cloud-mid: oklch(0.31 0.062 268);
  --hs-cloud-near: oklch(0.39 0.08 272);
  --hs-cloud-dot: oklch(0.3 0.07 270);
  --hs-cloud-line: oklch(0.14 0.02 262);
  --hs-env-1: oklch(0.9 0.03 88);
  --hs-env-2: oklch(0.83 0.035 86);
  --hs-env-3: oklch(0.76 0.04 82);
  --hs-env-4: oklch(0.8 0.03 230);
}

/* Behind whatever is put inside the scene, in front of the sky */
.hs-art {
  --hs-mw: clamp(420px, 56cqw, 860px);
  --hs-cx: var(--hs-at, 72%);
  /* The sun sits just above the desk on the summit */
  --hs-cy: calc(100% - var(--hs-mw) * 0.6);
  position: absolute;
  inset: 0;
  z-index: -1;
  pointer-events: none;
}

/* Each layer moves by its own depth when something above it sets --px and
   --py, from -1 to 1. With nothing set, it stays where it is. */
.hs-layer {
  position: absolute;
  inset: 0 -40px;
  transform: translate3d(
    calc(var(--px, 0) * var(--hs-d) * 1px),
    calc(var(--py, 0) * var(--hs-d) * 1px),
    0
  );
  will-change: transform;
}

/* The sunburst: one ray for each colour, turning slowly behind the summit */
.hs-rays {
  position: absolute;
  top: var(--hs-cy);
  left: var(--hs-cx);
  width: calc(var(--hs-mw) * 3.4);
  aspect-ratio: 1;
  translate: -50% -50%;
  background: repeating-conic-gradient(
    from 0deg,
    var(--hs-amber) 0deg 5.4deg,
    transparent 5.4deg 12.857deg,
    var(--hs-pink) 12.857deg 18.257deg,
    transparent 18.257deg 25.714deg,
    var(--hs-magenta) 25.714deg 31.114deg,
    transparent 31.114deg 38.571deg,
    var(--hs-indigo) 38.571deg 43.971deg,
    transparent 43.971deg 51.428deg,
    var(--hs-cyan) 51.428deg 56.828deg,
    transparent 56.828deg 64.285deg,
    var(--hs-green) 64.285deg 69.685deg,
    transparent 69.685deg 77.142deg,
    var(--hs-lime) 77.142deg 82.542deg,
    transparent 82.542deg 90deg
  );
  border-radius: 50%;
  mask-image: radial-gradient(
    circle closest-side,
    #000 0%,
    rgba(0, 0, 0, 0.95) 14%,
    rgba(0, 0, 0, 0.5) 26%,
    transparent 44%
  );
  animation: hs-spin 240s linear infinite;
}

@keyframes hs-spin {
  to {
    rotate: 360deg;
  }
}

/* The sun itself: a flat disc with two printed rings */
.hs-sun {
  position: absolute;
  top: var(--hs-cy);
  left: var(--hs-cx);
  width: calc(var(--hs-mw) * 0.36);
  aspect-ratio: 1;
  translate: -50% -50%;
  background: var(--hs-paper-3);
  border: 3px solid var(--hs-ink);
  border-radius: 50%;
  box-shadow:
    0 0 0 14px color-mix(in oklch, var(--hs-paper-3) 34%, transparent),
    0 0 0 32px color-mix(in oklch, var(--hs-paper-3) 14%, transparent);
}

.hs-sun::after {
  position: absolute;
  inset: 0;
  content: "";
  background-image: radial-gradient(
    color-mix(in oklch, var(--hs-amber) 80%, transparent) 1.6px,
    transparent 2px
  );
  background-size: 9px 9px;
  border-radius: 50%;
  mask-image: linear-gradient(200deg, transparent 30%, #000 90%);
}

/* The sea of cloud. Nearer banks are paler and more firmly outlined. */
.hs-clouds {
  position: absolute;
  right: 0;
  bottom: 8px;
  left: 0;
  width: 100%;
  height: calc(var(--hs-mw) * 0.5);
  overflow: visible;
}

.hs-far {
  fill: var(--hs-cloud-far);
}

.hs-mid {
  fill: var(--hs-cloud-mid);
  stroke: color-mix(in oklch, var(--hs-cloud-line) 45%, var(--hs-cloud-mid));
  stroke-width: 2;
  stroke-linejoin: round;
}

.hs-near {
  fill: var(--hs-cloud-near);
  stroke: var(--hs-cloud-line);
  stroke-width: 2.5;
  stroke-linejoin: round;
}

.hs-cloud-dot {
  fill: var(--hs-cloud-dot);
}

.hs-echo {
  fill: none;
  stroke: var(--hs-cloud-line);
  stroke-width: 2.5;
  stroke-linecap: round;
}

.hs-echo-mid {
  stroke: color-mix(in oklch, var(--hs-cloud-line) 45%, var(--hs-cloud-mid));
  stroke-width: 2;
}

/* Loose clouds, placed from the mountain so they keep their place beside
   the sun at every width */
.hs-cloud {
  position: absolute;
  height: auto;
  overflow: visible;
  animation: hs-waft 19s ease-in-out infinite alternate;
}

.hs-cloud-a {
  bottom: calc(var(--hs-mw) * 0.86);
  left: calc(var(--hs-cx) - var(--hs-mw) * 0.47);
  width: calc(var(--hs-mw) * 0.25);
}

.hs-cloud-b {
  bottom: calc(var(--hs-mw) * 0.47);
  left: calc(var(--hs-cx) + var(--hs-mw) * 0.3);
  width: calc(var(--hs-mw) * 0.2);
  animation-duration: 25s;
  animation-direction: alternate-reverse;
}

/* One cloud in front of the mountain's foot, so the pile stands in the sea
   and not on top of it */
.hs-cloud-front {
  right: calc(var(--hs-mw) * -0.09);
  bottom: calc(var(--hs-mw) * 0.1);
  width: calc(var(--hs-mw) * 0.37);
  animation-duration: 31s;
}

@keyframes hs-waft {
  from {
    translate: -16px 0;
  }

  to {
    translate: 16px 0;
  }
}
`;
