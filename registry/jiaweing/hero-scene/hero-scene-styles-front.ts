/* The look of the front of the hero scene: the mountain, the ground, the
   paper planes and the sign, then what changes in a narrow scene and for
   people who ask for less motion. It comes after the sky styles, and its
   narrow rules rely on that order. */
export const HERO_SCENE_FRONT_CSS = `
.hs-mountain {
  position: absolute;
  bottom: -6px;
  left: var(--hs-cx);
  width: var(--hs-mw);
  height: auto;
  overflow: visible;
  translate: -50% 0;
}

.hs-base {
  fill: var(--hs-env-3);
  stroke: var(--hs-env-line);
  stroke-width: 2.5;
}

.hs-env {
  stroke: var(--hs-env-line);
  stroke-width: 1.6;
  stroke-linejoin: round;
}
.hs-env-a {
  fill: var(--hs-env-1);
}
.hs-env-b {
  fill: var(--hs-env-2);
}
.hs-env-c {
  fill: var(--hs-env-3);
}
.hs-env-d {
  fill: var(--hs-env-4);
}
.hs-env-flap {
  fill: none;
  stroke: var(--hs-env-line);
  stroke-width: 1.4;
  stroke-linecap: round;
  stroke-linejoin: round;
}
.hs-env-stamp {
  fill: var(--hs-pink);
  stroke: var(--hs-env-line);
  stroke-width: 1.2;
}

.hs-ink {
  fill: var(--hs-ink);
}

.hs-led {
  animation: hs-blink 1.4s steps(1) infinite;
}

.hs-led-b {
  animation-delay: 0.5s;
}

@keyframes hs-blink {
  50% {
    opacity: 0.2;
  }
}

.hs-screen-line {
  animation: hs-type 3.2s steps(6) infinite;
  transform-box: fill-box;
  transform-origin: left center;
}

@keyframes hs-type {
  0% {
    scale: 0.2 1;
  }
  80%,
  100% {
    scale: 1 1;
  }
}

.hs-flag {
  transform-box: fill-box;
  transform-origin: right center;
  animation: hs-flag 2.6s ease-in-out infinite;
}

@keyframes hs-flag {
  50% {
    transform: skewY(-5deg) scaleX(0.95);
  }
}

/* The ground takes the colour of the page, so the scene runs straight into
   whatever comes below it. Its path carries on under the box, so lifting the
   layer never opens a gap. */
.hs-ground {
  position: absolute;
  right: 0;
  bottom: -2px;
  left: 0;
  width: 100%;
  height: clamp(64px, calc(var(--hs-mw) * 0.15), 120px);
  overflow: visible;
  fill: var(--hs-ground);
}

/* Paper planes glide across in soft waves. Three animations run together:
   hs-fly carries the plane across at a steady pace, hs-bob lifts and drops
   it, and hs-pitch tilts the nose a quarter wave ahead of the bob, so the
   nose rises on the climb, levels at the crest and dips on the way down.
   The drawing points about 15deg up, so 15deg is level flight. */
.hs-plane {
  --hs-wave: 3.6s;
  position: absolute;
  top: var(--hs-top);
  left: -60px;
  width: clamp(30px, calc(var(--hs-mw) * 0.055), 46px);
  height: auto;
  overflow: visible;
  animation:
    hs-fly var(--hs-fly, 26s) linear var(--hs-delay, 0s) infinite,
    hs-bob var(--hs-wave) ease-in-out var(--hs-delay, 0s) infinite alternate,
    hs-pitch var(--hs-wave) ease-in-out
      calc(var(--hs-delay, 0s) - var(--hs-wave) / 2) infinite alternate;
}

.hs-plane path {
  stroke: var(--hs-ink);
  stroke-width: 2;
  stroke-linejoin: round;
}

@keyframes hs-fly {
  0% {
    opacity: 0;
    translate: 0 0;
  }
  6%,
  94% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    translate: calc(100cqw + 120px) -40px;
  }
}

@keyframes hs-bob {
  from {
    transform: translateY(0);
  }
  to {
    transform: translateY(-46px);
  }
}

@keyframes hs-pitch {
  from {
    rotate: 24deg;
  }
  to {
    rotate: 6deg;
  }
}

/* A sign on a post, planted at the foot of the mountain */
.hs-sign {
  position: absolute;
  bottom: 16%;
  left: calc(var(--hs-cx) - var(--hs-mw) * 0.45);
  z-index: 2;
  padding: 0.5em 0.8em 0.55em;
  color: var(--hs-ink);
  font-size: clamp(0.9rem, 1.45cqw, 1.3rem);
  font-weight: 700;
  line-height: 1.05;
  text-align: center;
  background: var(--hs-paper-3);
  border: 2.5px solid var(--hs-ink);
  border-radius: 8px;
  box-shadow: 4px 4px 0 var(--hs-ink);
  rotate: -5deg;
}

.hs-sign::after {
  position: absolute;
  top: 100%;
  left: 50%;
  width: 7px;
  height: 46px;
  margin-left: -3.5px;
  content: "";
  background: var(--hs-ink);
}

.hs-sign b,
.hs-sign strong {
  display: block;
  font-size: 1.5em;
  font-weight: 800;
}

/* A narrow scene: the mountain moves to the middle and takes the full width */
@container hs-scene (max-width: 900px) {
  .hs-art {
    --hs-mw: clamp(380px, 100cqw, 560px);
    --hs-cx: 50%;
  }

  .hs-clouds {
    bottom: 10px;
    height: calc(var(--hs-mw) * 0.65);
  }

  /* The loose clouds hang half off the two edges */
  .hs-cloud-a {
    bottom: calc(var(--hs-mw) * 0.66);
    left: -34px;
    width: calc(var(--hs-mw) * 0.3);
  }

  .hs-cloud-b {
    right: -30px;
    bottom: calc(var(--hs-mw) * 0.5);
    left: auto;
    width: calc(var(--hs-mw) * 0.26);
  }

  .hs-cloud-front {
    display: none;
  }

  /* The layer is 40px wider than the scene on each side, so this is 16px in */
  .hs-sign {
    right: 56px;
    bottom: calc(var(--hs-mw) * 0.29);
    left: auto;
    rotate: 4deg;
  }
}

@media (prefers-reduced-motion: reduce) {
  .hs-art,
  .hs-art * {
    animation: none !important;
  }
}
`;
