import { ProjectsView } from "@/components/ProjectsView";
import { FadeIn } from "@/components/ui/fade-in";
import { getProjects } from "@/lib/content";
import { generateMetadata } from "@/lib/metadata";

export const metadata = generateMetadata({
  title: "Projects",
  description: "A showcase of my recent work and projects.",
  url: "/projects",
});

export const revalidate = 1800;

export default async function ProjectsPage() {
  const projects = await getProjects();

  return (
    <div className="min-h-screen">
      <FadeIn delay={0.1}>
        <ProjectsView projects={projects} />
      </FadeIn>
    </div>
  );
}
