import stack from "@/content/stack.json";
import {
  SetupTable,
  type SetupTableItem,
  type SetupTagColor,
} from "@/registry/jiaweing/setup-table/setup-table";

// The full table from this site's old /setup page, live from its data
const items: SetupTableItem[] = stack.map((item) => ({
  name: item.name,
  description: item.description,
  url: item.url,
  hideFavicon: item.hideFavicon,
  category: item.category
    ? { name: item.category, color: item.categoryColor as SetupTagColor }
    : undefined,
  platforms: item.platforms.map((platform) => ({
    name: platform.name,
    color: platform.color as SetupTagColor,
  })),
}));

export default function SetupTableDemo() {
  return (
    <div className="max-h-[560px] w-full self-start overflow-y-auto">
      <SetupTable items={items} />
    </div>
  );
}
