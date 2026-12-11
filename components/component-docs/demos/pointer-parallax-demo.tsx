import { cn } from "@/lib/utils";
import {
  ParallaxLayer,
  PointerParallax,
} from "@/registry/jiaweing/pointer-parallax/pointer-parallax";

// Photos of four landing pages. A bigger depth sits nearer and moves further;
// a negative depth sits behind and moves the other way.
const PRINTS = [
  {
    name: "titan.tf",
    src: "/content/projects/titan/site.webp",
    depth: 34,
    place: "top-[8%] left-[4%]",
    lean: "rotate-[-5deg]",
  },
  {
    name: "Ryu",
    src: "/content/projects/ryu/site.webp",
    depth: 18,
    place: "top-[10%] right-[5%]",
    lean: "rotate-[4deg]",
  },
  {
    name: "Update Night",
    src: "/content/projects/update-night/site.webp",
    depth: -14,
    place: "bottom-[9%] left-[8%]",
    lean: "rotate-[3deg] opacity-80",
  },
  {
    name: "Orchard",
    src: "/content/projects/orchard/site.webp",
    depth: 26,
    place: "right-[7%] bottom-[8%]",
    lean: "rotate-[-3deg]",
  },
];

export default function PointerParallaxDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col items-center gap-4">
      <PointerParallax
        className="h-72 w-full overflow-hidden rounded-2xl bg-background shadow-sm sm:h-80"
        track="self"
      >
        <ParallaxLayer
          className="absolute inset-0 grid place-content-center gap-1 px-6 text-center"
          depth={-6}
        >
          <p className="text-muted-foreground text-sm">my ventures</p>
          <p className="mx-auto max-w-[11rem] text-balance font-semibold text-xl leading-tight sm:text-2xl">
            Shipping since I was 15
          </p>
        </ParallaxLayer>

        {PRINTS.map((print) => (
          <ParallaxLayer
            className={cn("absolute w-24 sm:w-36", print.place)}
            depth={print.depth}
            key={print.name}
          >
            <div
              className={cn(
                "rounded-xl bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.06),0_10px_24px_-8px_rgba(0,0,0,0.25)] dark:bg-zinc-900 dark:shadow-[0_10px_24px_-8px_rgba(0,0,0,0.7)]",
                print.lean
              )}
            >
              {/* biome-ignore lint/performance/noImgElement: plain image for the demo */}
              <img
                alt={`${print.name} landing page`}
                className="aspect-[8/5] w-full rounded-lg object-cover object-top"
                draggable={false}
                height={500}
                src={print.src}
                width={800}
              />
            </div>
          </ParallaxLayer>
        ))}
      </PointerParallax>
      <p className="max-w-xs text-center text-muted-foreground text-sm">
        Move the pointer over the box. Near prints travel further than far ones,
        and the words drift the other way.
      </p>
    </div>
  );
}
