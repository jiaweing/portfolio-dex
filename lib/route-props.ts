/** Props of a dynamic route's page and generateMetadata, and the context a route handler gets */
export interface RouteProps<Param extends string = "slug"> {
  params: Promise<Record<Param, string>>;
}

/** generateStaticParams entries for routes keyed by `slug` */
export function slugParams(items: { slug: string }[]) {
  return items.map(({ slug }) => ({ slug }));
}
