import { siteConfig } from "@/lib/metadata";

// schema.org pieces the blog post and project pages share.

/** The site owner, as the author or publisher of a page */
export const AUTHOR_JSON_LD = {
  "@type": "Person",
  "@id": "https://jiaweing.com/#person",
  name: "Jia Wei Ng",
  url: siteConfig.url,
};

/** Home, then each step of `trail`, as a BreadcrumbList */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  const steps = [
    { name: "Home", item: siteConfig.url },
    ...trail.map(({ name, path }) => ({
      name,
      item: `${siteConfig.url}${path}`,
    })),
  ];
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: steps.map(({ name, item }, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name,
      item,
    })),
  };
}
