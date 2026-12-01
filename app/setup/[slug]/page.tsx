import { ArrowUpRight, ChevronLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SetupCard } from "@/components/setup/SetupCard";
import { SetupImage } from "@/components/setup/SetupImage";
import { FadeIn } from "@/components/ui/fade-in";
import type { StackItem } from "@/lib/content";
import { getStackItem, getStackItems } from "@/lib/content";
import { generateMetadata as buildMetadata, siteConfig } from "@/lib/metadata";
import { hostOf, relatedItems, splitQuantity } from "@/lib/setup";

export const revalidate = 1800;
export const dynamicParams = false;

const RELATED_LIMIT = 4;

interface SetupItemPageProps {
  params: Promise<{
    slug: string;
  }>;
}

export async function generateStaticParams() {
  const items = await getStackItems();
  return items.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: SetupItemPageProps): Promise<Metadata> {
  const { slug } = await params;
  const item = await getStackItem(slug);

  if (!item) {
    return {
      title: "Setup Item Not Found",
    };
  }

  const { title } = splitQuantity(item.name);
  const ogImage = new URL("/api/og", siteConfig.url);
  ogImage.searchParams.set("title", title);
  ogImage.searchParams.set("subtitle", item.description);

  return buildMetadata({
    title,
    description: item.description,
    image: ogImage.toString(),
    url: `/setup/${item.slug}`,
    category: item.category,
    tags: [item.brand, item.category, "setup"].filter((tag): tag is string =>
      Boolean(tag)
    ),
  });
}

function detailRows(item: StackItem): { label: string; value: string }[] {
  const { quantity } = splitQuantity(item.name);
  const rows: { label: string; value: string }[] = [];
  if (item.brand) rows.push({ label: "brand", value: item.brand });
  rows.push({ label: "category", value: item.category });
  if (quantity > 1) rows.push({ label: "quantity", value: String(quantity) });
  if (item.platforms.length > 0) {
    rows.push({
      label: "platforms",
      value: item.platforms.map((platform) => platform.name).join(", "),
    });
  }
  return rows;
}

export default async function SetupItemPage({ params }: SetupItemPageProps) {
  const { slug } = await params;
  const [item, items] = await Promise.all([
    getStackItem(slug),
    getStackItems(),
  ]);

  if (!item) {
    notFound();
  }

  const { title } = splitQuantity(item.name);
  const eyebrow = [item.brand, item.category].filter(Boolean).join(" · ");
  const rows = detailRows(item);
  const { fromBrand, fromCategory } = relatedItems(item, items);
  const hasLink = Boolean(item.url) && item.url !== "#";

  return (
    <article className="mx-auto max-w-5xl">
      <script
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              {
                "@type": "ListItem",
                position: 1,
                name: "Home",
                item: siteConfig.url,
              },
              {
                "@type": "ListItem",
                position: 2,
                name: "Setup",
                item: `${siteConfig.url}/setup`,
              },
              {
                "@type": "ListItem",
                position: 3,
                name: title,
                item: `${siteConfig.url}/setup/${item.slug}`,
              },
            ],
          }),
        }}
        type="application/ld+json"
      />

      <FadeIn>
        <Link
          className="mb-6 inline-flex items-center gap-2 text-muted-foreground text-sm transition-colors hover:text-foreground"
          href="/setup"
        >
          <ChevronLeft className="h-4 w-4" />
          back to setup
        </Link>

        <div className="grid gap-4 lg:grid-cols-2 lg:gap-6">
          <div className="setup-card p-6 sm:p-10">
            <div className="setup-media aspect-square w-full">
              <SetupImage item={item} priority size="hero" />
            </div>
          </div>

          <div className="flex flex-col px-1 py-2 lg:px-4 lg:py-8">
            <p className="text-muted-foreground text-sm">{eyebrow}</p>
            <h1 className="mt-2 text-balance font-semibold text-3xl text-foreground leading-tight sm:text-4xl">
              {title}
            </h1>

            <section className="mt-8">
              <h2 className="text-muted-foreground text-sm">about</h2>
              <p className="mt-2 max-w-prose text-foreground text-lg leading-relaxed">
                {item.description}
              </p>
            </section>

            <dl className="mt-8 flex flex-col gap-1 text-sm">
              {rows.map((row) => (
                <div
                  className="flex items-baseline justify-between gap-6 rounded-xl bg-muted/60 px-4 py-3"
                  key={row.label}
                >
                  <dt className="text-muted-foreground">{row.label}</dt>
                  <dd className="text-right text-foreground">
                    {row.label === "category" ? (
                      <Link
                        className="transition-colors hover:text-muted-foreground"
                        href={`/setup?category=${encodeURIComponent(row.value)}`}
                      >
                        {row.value}
                      </Link>
                    ) : (
                      row.value
                    )}
                  </dd>
                </div>
              ))}
            </dl>

            {hasLink && (
              <a
                className="mt-8 inline-flex h-11 w-fit items-center gap-2 rounded-full bg-foreground px-5 font-medium text-background text-sm outline-none transition-opacity hover:opacity-85 focus-visible:ring-2 focus-visible:ring-ring"
                href={item.url}
                rel="noopener noreferrer"
                target="_blank"
              >
                view on {hostOf(item.url)}
                <ArrowUpRight aria-hidden className="size-4" />
              </a>
            )}
          </div>
        </div>
      </FadeIn>

      {fromBrand.length > 0 && item.brand && (
        <RelatedRow
          items={fromBrand.slice(0, RELATED_LIMIT)}
          title={`more from ${item.brand}`}
        />
      )}
      {fromCategory.length > 0 && (
        <RelatedRow
          items={fromCategory.slice(0, RELATED_LIMIT)}
          title={`more in ${item.category.toLowerCase()}`}
        />
      )}
    </article>
  );
}

function RelatedRow({ items, title }: { items: StackItem[]; title: string }) {
  return (
    <FadeIn>
      <section className="mt-16">
        <h2 className="mb-4 font-semibold text-foreground text-lg">{title}</h2>
        <ul className="grid grid-cols-2 gap-2 sm:gap-3 lg:grid-cols-4">
          {items.map((related) => (
            <li key={related.slug}>
              <SetupCard item={related} />
            </li>
          ))}
        </ul>
      </section>
    </FadeIn>
  );
}
