import { PhotoPrint } from "@/registry/jiaweing/photo-print/photo-print";

const PROJECTS = [
  { slug: "alchemy", title: "Alchemy", year: "2026" },
  { slug: "orchard", title: "Orchard", year: "2026" },
  { slug: "renown", title: "Renown", year: "2026" },
  { slug: "supply", title: "supply.tf", year: "2025" },
  { slug: "update-night", title: "Update Night", year: "2025" },
  { slug: "titan", title: "titan.tf", year: "2015" },
];

export default function PhotoPrintDemo() {
  return (
    <div className="@container w-full max-w-2xl">
      <div className="grid @lg:grid-cols-3 grid-cols-2 @lg:gap-x-5 gap-x-3 @lg:gap-y-8 gap-y-6 py-2">
        {PROJECTS.map((project, index) => (
          <PhotoPrint
            caption={project.year}
            href={`/projects/${project.slug}`}
            icon={`/content/projects/${project.slug}/logo.webp`}
            image={`/content/projects/${project.slug}/site.webp`}
            index={index}
            key={project.slug}
            title={project.title}
          />
        ))}
      </div>
    </div>
  );
}
