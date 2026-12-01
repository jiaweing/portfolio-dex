import type { StackItem } from "@/lib/content";

/** Order of the categories on the setup page, per section */
const CATEGORY_ORDER: Record<StackItem["kind"], string[]> = {
  gear: [
    "Computer",
    "Monitor",
    "Keyboard",
    "Mouse",
    "Audio",
    "Camera",
    "Furniture",
    "Tablet",
    "Mobile",
    "Wearable",
    "Smart Home",
    "Gaming",
    "Reading",
    "Other",
  ],
  software: [
    "Development",
    "Productivity",
    "Communication",
    "Hosting",
    "Cloud",
    "Security",
    "Audio",
    "Collection",
    "Other",
  ],
};

const QUANTITY_PREFIX = /^(\d+)x\s+/i;

/** "3x Aula F75 Pro" is three of one product: split the count from the name */
export function splitQuantity(name: string): {
  title: string;
  quantity: number;
} {
  const match = name.match(QUANTITY_PREFIX);
  if (!match) return { title: name, quantity: 1 };
  return {
    title: name.slice(match[0].length),
    quantity: Number(match[1]),
  };
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function categoryRank(item: StackItem): number {
  const order = CATEGORY_ORDER[item.kind];
  const index = order.indexOf(item.category);
  return index === -1 ? order.length : index;
}

/** Items of one section, grouped by category, those without a picture last */
export function sortSection(
  items: StackItem[],
  kind: StackItem["kind"]
): StackItem[] {
  return items
    .filter((item) => item.kind === kind)
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        Number(!a.item.image) - Number(!b.item.image) ||
        categoryRank(a.item) - categoryRank(b.item) ||
        a.index - b.index
    )
    .map(({ item }) => item);
}

export function sectionCategories(items: StackItem[]): string[] {
  const seen: string[] = [];
  for (const item of [...items].sort(
    (a, b) => categoryRank(a) - categoryRank(b)
  )) {
    if (!seen.includes(item.category)) seen.push(item.category);
  }
  return seen;
}

/** Other items to show under an item page: same brand, then same category */
export function relatedItems(
  item: StackItem,
  all: StackItem[]
): { fromBrand: StackItem[]; fromCategory: StackItem[] } {
  const others = all.filter((other) => other.slug !== item.slug);
  const fromBrand = item.brand
    ? others.filter((other) => other.brand === item.brand)
    : [];
  const brandSlugs = new Set(fromBrand.map((other) => other.slug));
  const fromCategory = others
    .filter(
      (other) =>
        other.kind === item.kind &&
        other.category === item.category &&
        !brandSlugs.has(other.slug)
    )
    .sort((a, b) => Number(!a.image) - Number(!b.image));
  return { fromBrand, fromCategory };
}
