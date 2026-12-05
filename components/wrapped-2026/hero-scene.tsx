import { HOOK } from "@/lib/wrapped-2026-data";
import { Cloud, CloudSea } from "./hero-clouds";
import { Mountain } from "./hero-mountain";
import type { Vars } from "./parts";

/* The key art, printed in four depth layers: the sunburst and its sun, the
   sea of cloud, the mountain of applications that rises out of it with
   a desk built on top, and the ground. HeroParallax moves each layer by its
   depth (--d). All of it is decoration, hidden from assistive technology. */

function Plane({
  top,
  delay,
  fly,
}: {
  top: string;
  delay: string;
  fly: string;
}) {
  const vars: Vars = { top, left: "-60px", "--delay": delay, "--fly": fly };
  return (
    <svg
      aria-hidden="true"
      className="u26-plane"
      style={vars}
      viewBox="0 0 46 30"
    >
      <path d="M1 13 L45 1 L27 29 L21 18Z" fill="var(--paper-3)" />
      <path d="M45 1 L21 18 L19 27 L27 29" fill="var(--paper-2)" />
    </svg>
  );
}

const depth = (d: number): Vars => ({ "--d": d });

export function HeroScene() {
  return (
    <div aria-hidden="true" className="u26-scene">
      <div className="u26-layer" style={depth(-5)}>
        <div className="u26-rays" />
        <div className="u26-sun" />
      </div>
      <div className="u26-layer" style={depth(-11)}>
        <CloudSea />
        <Cloud bumps={5} className="u26-cloud--a" h={74} seed={5} w={210} />
        <Cloud bumps={4} className="u26-cloud--b" h={60} seed={9} w={170} />
        <Plane delay="-3s" fly="31s" top="24%" />
        <Plane delay="-17s" fly="38s" top="38%" />
        <Plane delay="-26s" fly="27s" top="14%" />
      </div>
      <div className="u26-layer" style={depth(-19)}>
        <Mountain />
        <Cloud
          bumps={6}
          className="u26-cloud--front"
          h={96}
          seed={14}
          w={300}
        />
        <p className="u26-sign u26-hand">
          <b>{HOOK.interviews}</b>
          interviews
        </p>
      </div>
      <div className="u26-layer" style={depth(-27)}>
        <svg
          aria-hidden="true"
          className="u26-ground"
          preserveAspectRatio="none"
          viewBox="0 0 1440 120"
        >
          {/* The ground runs on past the bottom of its box, so lifting the
              layer with the pointer never opens a gap under it */}
          <path d="M0 200 V58 C240 20 420 76 720 50 C1000 26 1220 70 1440 34 V200Z" />
        </svg>
      </div>
    </div>
  );
}
