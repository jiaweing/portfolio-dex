import Link from "next/link";
import { AppIconTile } from "@/components/projects/app-icon-tile";
import {
  isVenture,
  type ProjectListProps,
} from "@/components/projects/project-list";
import { VentureCard } from "@/components/projects/venture-card";
import type { Project } from "@/lib/content";
import { siteShotOf } from "@/lib/site-shots";

const HOME_PROJECT_LIMIT = 32;
// Cards in the first rows load straight away, the rest as they scroll in
const EAGER_CARDS = 6;

// Ventures with a photo of their landing page, then those without, each in
// the order they came in
function splitByShot(projects: Project[]) {
  const withShot: { project: Project; shot: string }[] = [];
  const withoutShot: Project[] = [];
  for (const project of projects) {
    const shot = siteShotOf(project.slug);
    if (shot) {
      withShot.push({ project, shot });
    } else {
      withoutShot.push(project);
    }
  }
  return { withShot, withoutShot };
}

// The home page's ventures: a loose pile of photo prints of their landing
// pages on top, and the ventures with no photo as plain app icons below
export function AppDeck({ projects }: ProjectListProps) {
  const ventures = projects.filter(isVenture);
  const { withShot, withoutShot } = splitByShot(
    ventures.slice(0, HOME_PROJECT_LIMIT)
  );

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
      {withShot.length > 0 && (
        <div className="grid grid-cols-2 gap-x-3 gap-y-5 px-1 py-2 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6 lg:grid-cols-4">
          {withShot.map(({ project, shot }, index) => (
            <VentureCard
              index={index}
              isEager={index < EAGER_CARDS}
              key={project.id}
              project={project}
              shot={shot}
            />
          ))}
        </div>
      )}
      {withoutShot.length > 0 && (
        <div className="mt-8 grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8">
          {withoutShot.map((project) => (
            <AppIconTile key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
