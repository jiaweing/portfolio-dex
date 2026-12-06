import { ArrowRight } from "lucide-react";
import Link from "next/link";
import "./projects/ventures-head.css";
import { AppIconTile } from "@/components/projects/app-icon-tile";
import {
  isVenture,
  type ProjectListProps,
  ventureCount,
} from "@/components/projects/project-list";
import { VentureCard } from "@/components/projects/venture-card";
import type { Project } from "@/lib/content";
import { siteShotOf } from "@/lib/site-shots";

const HOME_PROJECT_LIMIT = 32;
// Ventures left off the home page; they stay on /projects and their own pages
const HIDDEN_ON_HOME = new Set(["loot", "insanity", "novus"]);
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
    ventures
      .filter((project) => !HIDDEN_ON_HOME.has(project.slug))
      .slice(0, HOME_PROJECT_LIMIT)
  );

  // Below xl: the heading, the prints, then the icons, one under the other.
  // From xl: a rail on the left with the heading and the icons, and the
  // prints pinned up beside it, the middle column hung lower.
  return (
    <div className="home-wide xl:grid xl:grid-cols-[16rem_minmax(0,1fr)] xl:grid-rows-[auto_1fr] xl:gap-x-12 xl:[grid-template-areas:'head_wall'_'icons_wall']">
      <div className="mb-6 xl:mb-0 xl:[grid-area:head]">
        <h3 className="font-semibold">my ventures</h3>
        <p className="vh-title">
          <span className="vh-line">Shipping</span>{" "}
          <span className="vh-tail">
            <span className="vh-line">since I was</span>{" "}
            <span className="vh-age">15</span>
          </span>
        </p>
        <p className="vh-sub">
          From titan.tf to Ryu. Some worked, some didn&apos;t.
        </p>
        <Link className="vh-all" href="/projects">
          See all {ventureCount(projects)}
          <ArrowRight aria-hidden="true" strokeWidth={2.6} />
        </Link>
      </div>
      {withShot.length > 0 && (
        <div className="vc-wall grid grid-cols-2 gap-x-3 gap-y-5 px-1 py-2 sm:grid-cols-3 sm:gap-x-4 sm:gap-y-6 lg:grid-cols-4 xl:grid-cols-3 xl:gap-x-8 xl:gap-y-10 xl:pb-12 xl:[grid-area:wall] xl:[&>:nth-child(3n+2)]:translate-y-12">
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
        <div className="mt-8 grid grid-cols-4 gap-x-3 gap-y-5 sm:grid-cols-5 md:grid-cols-6 lg:grid-cols-8 xl:mt-10 xl:grid-cols-3 xl:content-start xl:[grid-area:icons]">
          {withoutShot.map((project) => (
            <AppIconTile key={project.id} project={project} />
          ))}
        </div>
      )}
    </div>
  );
}
