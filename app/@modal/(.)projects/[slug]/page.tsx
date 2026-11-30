import { notFound } from "next/navigation";
import { ProjectModal } from "@/components/ProjectModal";
import { getProject, getProjects } from "@/lib/content";
import { type RouteProps, slugParams } from "@/lib/route-props";

export async function generateStaticParams() {
  return slugParams(await getProjects());
}

export default async function ProjectModalPage({ params }: RouteProps) {
  const { slug } = await params;
  const { project, blocks } = await getProject(slug);

  if (!project) {
    notFound();
  }

  return <ProjectModal blocks={blocks} project={project} />;
}
