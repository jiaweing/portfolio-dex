import profileData from "@/data/profile.json";
import {
  ExperienceDescription,
  type ExperienceItemType,
  ExperienceLink,
  ExperienceLogo,
  ExperienceName,
} from "./experience-parts";

function TrophyCard({ item }: { item: ExperienceItemType }) {
  const inner = (
    <div className="flex h-full flex-col gap-0.5 rounded-sm px-2 py-2 transition-colors duration-150 hover:bg-muted/50">
      <ExperienceLogo item={item} />
      <ExperienceName item={item} />
      <ExperienceDescription item={item} />
    </div>
  );

  if (item.url) {
    return (
      <ExperienceLink className="block h-full" url={item.url}>
        {inner}
      </ExperienceLink>
    );
  }

  return inner;
}

export function AchievementsSection() {
  const achievements =
    profileData.achievements as unknown as ExperienceItemType[];

  const rows: ExperienceItemType[][] = [];
  for (let i = 0; i < achievements.length; i += 2) {
    rows.push(achievements.slice(i, i + 2));
  }

  return (
    <div>
      <h3 className="mb-2 font-semibold">achievements</h3>
      <div className="overflow-hidden rounded-lg text-sm leading-relaxed">
        {rows.map((row, rowIdx) => (
          <div className="grid grid-cols-2" key={rowIdx}>
            {row.map((item, i) => (
              <TrophyCard item={item} key={i} />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
