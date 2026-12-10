import { HomeListCount, HomeListHeading, Leader } from "@/components/home-list";
import profileData from "@/data/profile.json";
import {
  ExperienceDescription,
  type ExperienceItemType,
  ExperienceLink,
  ExperienceLogo,
  ExperienceName,
} from "./experience-parts";

/** One award on one line: logo, name and a dotted line out to the result.
    On a phone the names are too long to share a line, so the result moves
    under the name instead. */
function AchievementRow({ item }: { item: ExperienceItemType }) {
  const inner = (
    <>
      <div className="flex min-w-0 items-center gap-2.5">
        <ExperienceLogo item={item} />
        <ExperienceName item={item} />
        {item.description && (
          <>
            <Leader className="hidden sm:block" />
            <span className="hidden shrink-0 text-muted-foreground sm:inline">
              {item.description}
            </span>
          </>
        )}
      </div>
      <ExperienceDescription className="mt-0.5 pl-7 sm:hidden" item={item} />
    </>
  );

  if (item.url) {
    return (
      <ExperienceLink className="group block" url={item.url}>
        {inner}
      </ExperienceLink>
    );
  }

  return <div>{inner}</div>;
}

export function AchievementsSection() {
  const achievements =
    profileData.achievements as unknown as ExperienceItemType[];

  return (
    <div>
      <HomeListHeading
        aside={<HomeListCount count={achievements.length} />}
        title="achievements"
      />
      <div className="space-y-4 text-sm leading-relaxed sm:space-y-2.5">
        {achievements.map((item, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed list from the profile data, never reordered
          <AchievementRow item={item} key={index} />
        ))}
      </div>
    </div>
  );
}
