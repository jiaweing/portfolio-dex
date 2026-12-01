import Link from "next/link";
import {
  isVenture,
  type ProjectListProps,
} from "@/components/projects/project-list";
import { VentureCard } from "@/components/projects/venture-card";
import { siteShotOf } from "@/lib/site-shots";

const HOME_PROJECT_LIMIT = 32;
// Cards in the first rows load straight away, the rest as they scroll in
const EAGER_CARDS = 6;

// The home page's ventures, as a loose pile of photo prints of their
// landing pages
export function AppDeck({ projects }: ProjectListProps) {
  const ventures = projects.filter(isVenture);

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="font-semibold">my ventures</h3>
        <Link
          className="text-muted-foreground text-sm hover:text-foreground"
          href="/projects"
        >
          all {ventures.length} →
        </Link>
      </div>
      <div className="grid grid-cols-2 gap-x-3 gap-y-5 px-1 py-2 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6 lg:grid-cols-4">
        {ventures.slice(0, HOME_PROJECT_LIMIT).map((project, index) => (
          <VentureCard
            index={index}
            isEager={index < EAGER_CARDS}
            key={project.id}
            project={project}
            shot={siteShotOf(project.slug)}
          />
        ))}
      </div>
    </div>
  );
}
