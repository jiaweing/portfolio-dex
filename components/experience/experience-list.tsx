import profileData from "@/data/profile.json";
import {
  ExperienceDescription,
  type ExperienceItemType,
  ExperienceLink,
  ExperienceLogo,
  ExperienceName,
} from "./experience-parts";

function ExperienceItem({ item }: { item: ExperienceItemType }) {
  const inner = (
    <>
      <ExperienceLogo item={item} />
      <div className="flex min-w-0 flex-col gap-0.5">
        <div className="flex min-w-0 flex-wrap items-center gap-1.5">
          <ExperienceName item={item} />
          {item.title && (
            <span className="shrink-0 whitespace-nowrap rounded-full bg-muted px-2 text-xs leading-relaxed">
              {item.title}
            </span>
          )}
        </div>
        <ExperienceDescription item={item} />
      </div>
    </>
  );

  if (item.url) {
    return (
      <ExperienceLink
        className="-mx-2 flex min-w-0 items-center gap-3 rounded-sm px-2 py-2 transition-colors duration-150 hover:bg-muted/50"
        url={item.url}
      >
        {inner}
      </ExperienceLink>
    );
  }

  return <div className="flex min-w-0 items-center gap-3 py-2">{inner}</div>;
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
      <h3 className="mb-2 font-semibold">{title}</h3>
      <div className="text-sm leading-relaxed">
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
