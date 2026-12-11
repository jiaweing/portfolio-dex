import {
  type Metal,
  MetalChip,
  MetalPlate,
} from "@/registry/jiaweing/metal-plate/metal-plate";

// The four sponsor tiers of this site, each named after its metal
const TIERS: { metal: Metal; name: string; where: string }[] = [
  {
    metal: "platinum",
    name: "Platinum",
    where: "A bar at the top of every page, for one sponsor at a time.",
  },
  {
    metal: "gold",
    name: "Gold",
    where: "A large card on the home page, right under the intro.",
  },
  {
    metal: "silver",
    name: "Silver",
    where: "At the top of every blog post, and named on the home page.",
  },
  {
    metal: "bronze",
    name: "Bronze",
    where: "Your name and link on the home page, right under the intro.",
  },
];

export default function MetalPlateDemo() {
  return (
    <div className="@container w-full max-w-2xl">
      <div className="grid @md:grid-cols-2 gap-4">
        {TIERS.map((tier) => (
          <MetalPlate
            className="flex min-h-36 flex-col justify-between gap-5 p-5"
            key={tier.metal}
            metal={tier.metal}
          >
            <p className="font-semibold text-xl tracking-tight">{tier.name}</p>
            <p className="text-[var(--metal-ink-soft)] text-sm leading-snug">
              {tier.where}
            </p>
          </MetalPlate>
        ))}
      </div>

      <ul className="mt-7 flex flex-wrap justify-center gap-x-5 gap-y-2 text-muted-foreground text-sm">
        {TIERS.map((tier) => (
          <li className="inline-flex items-center gap-1.5" key={tier.metal}>
            <MetalChip metal={tier.metal} />
            {tier.name}
          </li>
        ))}
      </ul>
    </div>
  );
}
