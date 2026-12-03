import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ContentRenderer } from "@/components/ContentRenderer";
import { ScrollProgress } from "@/components/core/scroll-progress";
import { SeasonalEmoji } from "@/components/SeasonalEmoji";
import { FadeIn } from "@/components/ui/fade-in";
import { extractDescriptionFromBlocks } from "@/lib/blocks";
import { getPage, getPages } from "@/lib/content";
import { generatePageMetadata } from "@/lib/metadata";
import { type RouteProps, slugParams } from "@/lib/route-props";
import { highlightCodeBlocks } from "@/lib/shiki";

export const revalidate = 3600;

// Pages with a designed route of their own (app/about), so they are not
// also built from their text here
const OWN_ROUTE = new Set(["about"]);

export async function generateStaticParams() {
  const pages = await getPages();
  return slugParams(pages.filter((page) => !OWN_ROUTE.has(page.slug)));
}

export async function generateMetadata({
  params,
}: RouteProps): Promise<Metadata> {
  const { slug } = await params;
  const { page, blocks } = await getPage(slug);

  if (!page) {
    return {
      title: "Page Not Found",
    };
  }

  const description = page.description || extractDescriptionFromBlocks(blocks);
  return generatePageMetadata({ ...page, description });
}

export default async function GenericPage({ params }: RouteProps) {
  const { slug } = await params;
  const { page, blocks } = await getPage(slug);

  if (!page) {
    notFound();
  }

  const highlightedCodeMap = await highlightCodeBlocks(blocks);

  return (
    <>
      <ScrollProgress className="fixed top-0 left-0 z-50 w-full bg-[#0090FF]" />
      <FadeIn>
        <div className="my-8 flex flex-col">
          <div className="flex flex-col items-start gap-4">
            <h1 className="mb-2 flex items-center gap-1.5 font-semibold">
              {page.title}
              <SeasonalEmoji size={18} />
            </h1>
            {page.description && (
              <p className="text-muted-foreground text-xl">
                {page.description}
              </p>
            )}
          </div>
        </div>
      </FadeIn>

      {blocks && blocks.length > 0 && (
        <FadeIn delay={0.2} duration={0.5}>
          <div className="mb-16">
            <ContentRenderer
              blocks={blocks}
              highlightedCodeMap={highlightedCodeMap}
            />
          </div>
        </FadeIn>
      )}
    </>
  );
}
