import { AppIconTile } from "@/registry/jiaweing/app-icon-tile/app-icon-tile";

interface App {
  slug: string;
  name: string;
  src?: string;
  srcDark?: string;
  url?: string;
  beta?: boolean;
}

const logo = (slug: string, file = "logo.webp") =>
  `/content/projects/${slug}/${file}`;

// The last three have no logo: one borrows its website's favicon, and the
// other two get a cover drawn from the name.
const APPS: App[] = [
  { slug: "alchemy", name: "Alchemy", src: logo("alchemy"), beta: true },
  {
    slug: "backstage",
    name: "Backstage",
    src: logo("backstage"),
    srcDark: logo("backstage", "logo-dark.webp"),
  },
  {
    slug: "megacharged",
    name: "Megacharged",
    src: logo("megacharged"),
    srcDark: logo("megacharged", "logo-dark.webp"),
    beta: true,
  },
  { slug: "orchard", name: "Orchard", src: logo("orchard") },
  { slug: "renown", name: "Renown", src: logo("renown") },
  { slug: "ryu", name: "Ryu", src: logo("ryu", "icon.webp") },
  { slug: "supply", name: "supply.tf", src: logo("supply") },
  { slug: "titan", name: "titan.tf", src: logo("titan") },
  { slug: "update-night", name: "Update Night", src: logo("update-night") },
  {
    slug: "dropdrawer",
    name: "DropDrawer",
    url: "https://dropdrawer.jiaweing.com",
  },
  { slug: "color-by-number", name: "Color by Number" },
  { slug: "bus-map", name: "Singapore Bus Map" },
];

export default function AppIconTileDemo() {
  return (
    <div className="@container w-full max-w-lg">
      <div className="grid @md:grid-cols-6 grid-cols-4 @md:gap-x-5 gap-x-3 gap-y-5">
        {APPS.map((app) => (
          <AppIconTile
            badge={app.beta ? "Beta" : undefined}
            href={`/projects/${app.slug}`}
            key={app.slug}
            name={app.name}
            src={app.src}
            srcDark={app.srcDark}
            url={app.url}
          />
        ))}
      </div>
    </div>
  );
}
