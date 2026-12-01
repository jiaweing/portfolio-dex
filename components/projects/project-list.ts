import type { Block } from "@/lib/blocks";
import type { Project } from "@/lib/content";

// A project with its markdown body, as the /projects page loads it
export type ProjectWithBlocks = Project & { blocks: Block[] };

// Props of every component that renders a list of projects
export interface ProjectListProps<T extends Project = Project> {
  projects: T[];
}

// Newest year first; projects without a year count as year 0
export function sortByYearDesc<T extends Project>(projects: T[]): T[] {
  return [...projects].sort(
    (a, b) =>
      Number.parseInt(b.year || "0", 10) - Number.parseInt(a.year || "0", 10)
  );
}

// A venture is anything that is not an open source side project: the home
// page shows ventures, and only ventures get a photo of their landing page
export const isVenture = (project: Pick<Project, "status">) =>
  project.status?.toLowerCase() !== "open source";
