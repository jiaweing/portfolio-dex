import type { ProjectBodies } from "@/components/projects/project-list";
import { getProject, getProjects } from "@/lib/content";
import { cachedContentJson } from "../../cached-json";

export const revalidate = 1800;

// The long text of every project, for the card stack on /projects. It is half
// of that page's data, so the page itself no longer carries it.
export async function GET() {
  const projects = await getProjects();
  const bodies: ProjectBodies = Object.fromEntries(
    await Promise.all(
      projects.map(async ({ slug }) => {
        const { blocks } = await getProject(slug);
        return [slug, blocks] as const;
      })
    )
  );
  return cachedContentJson({ bodies });
}
