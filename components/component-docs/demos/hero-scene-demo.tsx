import { HeroScene } from "@/registry/jiaweing/hero-scene/hero-scene";
import { PointerParallax } from "@/registry/jiaweing/pointer-parallax/pointer-parallax";

// The scene keeps still on its own. PointerParallax, another item of this
// registry, sets --px and --py from the pointer, and the layers follow.
export default function HeroSceneDemo() {
  return (
    <PointerParallax className="w-full" track="self">
      <HeroScene
        className="h-[540px] w-full"
        flagImage="/logos/amajor.svg"
        sign={
          <>
            <b>0</b>
            interviews
          </>
        }
      >
        <div className="p-6 sm:p-10">
          <p className="font-bold text-3xl text-foreground leading-none tracking-tight sm:text-5xl">
            2026 Wrapped
          </p>
          <p className="mt-3 max-w-[16rem] text-pretty font-medium text-foreground/80 text-sm sm:text-base">
            The year I stopped waiting for permission.
          </p>
        </div>
      </HeroScene>
    </PointerParallax>
  );
}
