import { GenerativeCover } from "@/registry/jiaweing/generative-cover/generative-cover";

const SEEDS = [
  "The Pragmatic Programmer",
  "Atomic Habits",
  "Shape Up",
  "Project Hail Mary",
  "Weekend Side Project",
  "Design Systems",
];

export default function GenerativeCoverDemo() {
  return (
    <div className="grid w-full grid-cols-2 gap-4 sm:grid-cols-3">
      {SEEDS.map((seed) => (
        <figure className="flex flex-col gap-2" key={seed}>
          <GenerativeCover
            className="aspect-[3/4] h-auto rounded-xl"
            seed={seed}
          />
          <figcaption className="truncate text-muted-foreground text-xs">
            {seed}
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
