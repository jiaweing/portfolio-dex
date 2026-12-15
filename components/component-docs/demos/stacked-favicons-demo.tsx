import {
  type StackedFaviconItem,
  StackedFavicons,
} from "@/registry/jiaweing/stacked-favicons/stacked-favicons";

const UPDATE_NIGHT: StackedFaviconItem = {
  name: "Update Night",
  href: "https://updatenight.com",
  external: false,
  src: "/logos/updatenight.png",
};

const RYU: StackedFaviconItem = {
  name: "Ryu",
  href: "https://ryuhq.com",
  external: false,
  src: "/logos/ryu-ghost.png",
};

const TITAN: StackedFaviconItem = {
  name: "titan.tf",
  href: "https://titan.tf",
  external: false,
  src: "/logos/titan.png",
  invertLight: true,
};

// Every project on the home page, as one bigger stack
const PROJECTS: StackedFaviconItem[] = [
  {
    name: "amajor.ai",
    href: "https://amajor.ai",
    external: false,
    src: "/logos/amajor.svg",
    invertDark: true,
  },
  UPDATE_NIGHT,
  RYU,
  {
    name: "supply.tf",
    href: "https://supply.tf",
    external: false,
    src: "/logos/supply.png",
  },
  TITAN,
];

export default function StackedFaviconsDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-10 text-center">
      <p className="text-balance text-lg leading-relaxed">
        Building and scaling Update Night and Ryu{" "}
        <StackedFavicons
          iconClassName="rounded-sm"
          items={[UPDATE_NIGHT, RYU]}
        />{" "}
        after titan.tf{" "}
        <StackedFavicons iconClassName="rounded-sm" items={[TITAN]} />
      </p>

      <div className="flex flex-col items-center gap-4">
        <StackedFavicons
          fan={12}
          iconClassName="rounded-lg"
          items={PROJECTS}
          overlap={12}
          size={40}
          spread={10}
        />
        <p className="text-muted-foreground text-sm">
          Hover a stack, or tab into it, and it spreads out.
        </p>
      </div>
    </div>
  );
}
