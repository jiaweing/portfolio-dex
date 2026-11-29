import { TiltCard } from "@/registry/jiaweing/tilt-card/tilt-card";

export default function TiltCardDemo() {
  return (
    <TiltCard
      className="w-full max-w-xs overflow-hidden rounded-2xl border-[2.5px] border-foreground shadow-[6px_6px_0_var(--foreground)]"
      foil
    >
      {/* biome-ignore lint/performance/noImgElement: plain image for the demo */}
      <img
        alt="A printed poster of a sun over mountains"
        className="block aspect-[3/2] w-full object-cover"
        height={800}
        src="/images/components/poster.svg"
        width={1200}
      />
      <div className="bg-background p-4">
        <p className="font-semibold">Hover me</p>
        <p className="text-muted-foreground text-sm">
          The card leans toward the pointer and the foil follows it.
        </p>
      </div>
    </TiltCard>
  );
}
