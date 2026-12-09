// The id of this build of the site, set by next.config.ts and inlined into
// the code at build time. The page compares it with the deployed one
// (app/version.json/route.ts, components/fresh-build.tsx), and the service
// worker names its page cache with it (next.config.ts).

/** "dev" outside a build (the dev server, tests). */
export const BUILD_ID: string = process.env.SITE_BUILD_ID || "dev";
