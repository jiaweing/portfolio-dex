import { siteConfig, siteUrl } from "@/lib/metadata";

// schema.org pieces the blog post and project pages share.

/** The site owner, pointed to by id from another schema */
export const PERSON_REF = {
  "@type": "Person",
  "@id": "https://jiaweing.com/#person",
  name: "Jia Wei Ng",
};

/** The site owner, as the author or publisher of a page */
export const AUTHOR_JSON_LD = { ...PERSON_REF, url: siteConfig.url };

/** Home, then each step of `trail`, as a BreadcrumbList */
export function breadcrumbJsonLd(trail: { name: string; path: string }[]) {
  const steps = [
    { name: "Home", item: siteConfig.url },
    ...trail.map(({ name, path }) => ({
      name,
      item: siteUrl(path),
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
