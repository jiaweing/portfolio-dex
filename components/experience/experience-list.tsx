import { HomeListCount, HomeListHeading, Leader } from "@/components/home-list";
import profileData from "@/data/profile.json";
import {
  ExperienceDescription,
  type ExperienceItemType,
  ExperienceLink,
  ExperienceLogo,
  ExperienceName,
} from "./experience-parts";

/** One place: logo, name, a dotted line out to the role, and what it is
    on the line below, lined up under the name. On a phone a long name and
    role cannot share a line with the dots, so the role follows the name
    instead and wraps under it when it must. */
function ExperienceItem({ item }: { item: ExperienceItemType }) {
  const inner = (
    <div className="flex gap-2.5">
      {/* One line tall, so the logo sits level with the name */}
      <span className="flex h-[1.625em] shrink-0 items-center">
        <ExperienceLogo item={item} />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 sm:flex-nowrap sm:gap-x-2.5">
          <ExperienceName item={item} />
          {item.title && (
            <>
              <Leader className="hidden sm:block" />
              <span className="text-muted-foreground sm:shrink-0 sm:text-right">
                {item.title}
              </span>
            </>
          )}
        </div>
        <ExperienceDescription className="mt-0.5" item={item} />
      </div>
    </div>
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

function ExperienceList({
  title,
  items,
}: {
  title: string;
  items: ExperienceItemType[];
}) {
  return (
    <div>
      <HomeListHeading
        aside={<HomeListCount count={items.length} />}
        title={title}
      />
      <div className="space-y-4 text-sm leading-relaxed">
        {items.map((item, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: fixed list from the profile data, never reordered
          <ExperienceItem item={item} key={index} />
        ))}
      </div>
    </div>
  );
}

export function PresentSection() {
  return (
    <ExperienceList
      items={profileData.present as unknown as ExperienceItemType[]}
      title="present"
    />
  );
}

export function PastSection() {
  return (
    <ExperienceList
      items={profileData.past as unknown as ExperienceItemType[]}
      title="past"
    />
  );
}
