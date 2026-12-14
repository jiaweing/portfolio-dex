import { ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLdScript } from "@/app/jsonld";
import { ProjectContent } from "@/components/ProjectContent";
import { FadeIn } from "@/components/ui/fade-in";
import { extractDescriptionFromBlocks } from "@/lib/blocks";
import { getProject, getProjects } from "@/lib/content";
import { AUTHOR_JSON_LD, breadcrumbJsonLd } from "@/lib/json-ld";
import { generateProjectMetadata, projectPageUrl } from "@/lib/metadata";
import { savedOgCard } from "@/lib/og-cards";
import { type RouteProps, slugParams } from "@/lib/route-props";

export const revalidate = 60; // Revalidate every minute

export async function generateStaticParams() {
  return slugParams(await getProjects());
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const { project, blocks } = await getProject(slug);

  if (!project) {
    return {
      title: "Project Not Found",
    };
  }

  const description =
    project.description || extractDescriptionFromBlocks(blocks);
  return generateProjectMetadata(
    { ...project, description },
    savedOgCard(`/projects/${project.slug}`)
  );
}

export default async function ProjectPage({ params }: RouteProps) {
  const { slug } = await params;
  const { project, blocks } = await getProject(slug);

  if (!project) {
    notFound();
  }

  return (
    <article>
      <JsonLdScript
        data={{
          "@context": "https://schema.org",
          "@type": "SoftwareApplication",
          "@id": `${projectPageUrl(project.slug)}#project`,
          name: project.title,
          description: project.description,
          url: project.url ?? projectPageUrl(project.slug),
          author: AUTHOR_JSON_LD,
          applicationCategory: "WebApplication",
          operatingSystem: "Web",
          offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          keywords: project.techStack.join(", "),
        }}
      />
      <JsonLdScript
        data={breadcrumbJsonLd([
          { name: "Projects", path: "/projects" },
          { name: project.title, path: `/projects/${project.slug}` },
        ])}
      />
      <div className="space-y-8">
        {/* Back Link */}
        <FadeIn>
          <Link
            className="mb-4 inline-flex items-center gap-2 text-muted-foreground text-sm transition-colors hover:text-foreground"
            href="/projects"
          >
            <ChevronLeft className="h-4 w-4" />
            back to projects
          </Link>
        </FadeIn>

        <ProjectContent blocks={blocks} project={project} />
      </div>
    </article>
  );
}
