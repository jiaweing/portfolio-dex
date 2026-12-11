import { ScrollFade } from "@/registry/jiaweing/scroll-fade/scroll-fade";

// Figures from the home page of this site
const NUMBERS = [
  { value: "10", label: "years shipping software" },
  { value: "2", label: "companies incorporated" },
  { value: "5", label: "hackathons joined" },
  { value: "2", label: "first place wins" },
  { value: "460k", label: "photo views on Unsplash" },
  { value: "100k", label: "YouTube views" },
  { value: "60k", label: "LinkedIn impressions" },
  { value: "1.4m", label: "Threads lifetime views" },
  { value: "15k", label: "Instagram views" },
];

// Photos of landing pages, for the row that scrolls sideways
const PRINTS = [
  { name: "titan.tf", slug: "titan" },
  { name: "Ryu", slug: "ryu" },
  { name: "Update Night", slug: "update-night" },
  { name: "Orchard", slug: "orchard" },
  { name: "supply.tf", slug: "supply" },
  { name: "Renown", slug: "renown" },
  { name: "Alchemy", slug: "alchemy" },
];

export default function ScrollFadeDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-4">
      <ScrollFade
        aria-label="Numbers"
        className="h-52 overscroll-contain rounded-2xl bg-background px-2 py-2 shadow-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        role="region"
        tabIndex={0}
      >
        <ul className="grid gap-1">
          {NUMBERS.map((row) => (
            <li
              className="flex items-baseline gap-3 rounded-xl px-3 py-2.5 odd:bg-muted/60"
              key={row.label}
            >
              <span className="w-14 shrink-0 font-semibold text-lg tabular-nums">
                {row.value}
              </span>
              <span className="text-muted-foreground text-sm">{row.label}</span>
            </li>
          ))}
        </ul>
      </ScrollFade>

      <ScrollFade
        aria-label="Ventures"
        className="overscroll-x-contain rounded-2xl py-1 outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset"
        orientation="horizontal"
        role="region"
        size={48}
        tabIndex={0}
      >
        <ul className="flex w-max gap-3">
          {PRINTS.map((print) => (
            <li
              className="w-36 shrink-0 rounded-xl bg-background p-1.5 shadow-sm"
              key={print.slug}
            >
              {/* biome-ignore lint/performance/noImgElement: plain image for the demo */}
              <img
                alt={`${print.name} landing page`}
                className="aspect-[8/5] w-full rounded-lg object-cover object-top"
                draggable={false}
                height={500}
                loading="lazy"
                src={`/content/projects/${print.slug}/site.webp`}
                width={800}
              />
              <p className="truncate px-1 pt-1.5 pb-0.5 font-medium text-sm">
                {print.name}
              </p>
            </li>
          ))}
        </ul>
      </ScrollFade>
    </div>
  );
}
