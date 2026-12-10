import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const withMDX = createMDX();

/**
 * This build's id: Next's own build id and the id in the page and in
 * /version.json (lib/build-id.ts). Coolify passes the git commit as
 * SOURCE_COMMIT; without it every build makes a random one, so every deploy
 * still reaches returning visitors. Set in the environment the first time
 * this file is read, so the build workers Next starts later read the same id.
 *
 * No service worker is built: the site builds with Turbopack, which next-pwa
 * never ran under. Browsers that kept the old worker get one that removes
 * itself (app/sw.js/route.ts).
 */
process.env.SITE_BUILD_ID ||=
  process.env.SOURCE_COMMIT ||
  `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
const BUILD_ID = process.env.SITE_BUILD_ID;

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Inlined into the code at build time (lib/build-id.ts)
  env: { SITE_BUILD_ID: BUILD_ID },
  generateBuildId: () => BUILD_ID,
  async redirects() {
    return [
      {
        source: "/components",
        destination: "/ui",
        permanent: true,
      },
      {
        source: "/components/:name",
        destination: "/ui/:name",
        permanent: true,
      },
      {
        source: "/index",
        destination: "/",
        permanent: true,
      },
      {
        // The passport lives on the home page now
        source: "/passport",
        destination: "/#passport",
        permanent: true,
      },
      {
        // So does the guestbook, right under the passport
        source: "/guestbook",
        destination: "/#guestbook",
        permanent: true,
      },
      {
        source: "/wrapped",
        destination: "/2026",
        permanent: false,
      },
      {
        source: "/writing",
        destination: "/blog",
        permanent: true,
      },
      {
        // Backstage had a second page under its old working name
        source: "/projects/youtube-pub",
        destination: "/projects/backstage",
        permanent: true,
      },
      {
        // mocodb was renamed Megacharged
        source: "/projects/mocodb",
        destination: "/projects/megacharged",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "X-Frame-Options",
            value: "SAMEORIGIN",
          },
          {
            key: "X-Content-Type-Options",
            value: "nosniff",
          },
          {
            key: "Strict-Transport-Security",
            value: "max-age=63072000; includeSubDomains; preload",
          },
        ],
      },
      {
        // Library files with their version in the path (the read-aloud
        // voice): a new version gets a new address
        source: "/vendor/:path*",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=31536000, immutable",
          },
        ],
      },
      {
        source: "/",
        headers: [
          {
            key: "Link",
            value: '</.well-known/api-catalog>; rel="api-catalog"',
          },
          {
            key: "Link",
            value: '</feed.xml>; rel="alternate"; type="application/rss+xml"',
          },
        ],
      },
    ];
  },
  typedRoutes: false,
  transpilePackages: ["shiki"],
  experimental: {
    staleTimes: {
      dynamic: 0,
      static: 60,
    },
  },
  images: {
    formats: ["image/avif", "image/webp"],
    minimumCacheTTL: 2_592_000,
    localPatterns: [
      {
        pathname: "/images/**",
      },
      {
        pathname: "/brand/**",
      },
      {
        pathname: "/logos/**",
      },
      {
        pathname: "/content/**",
      },
      {
        pathname: "/setup/**",
      },
      {
        pathname: "/api/og",
      },
    ],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
      {
        protocol: "https",
        hostname: "s3-*.amazonaws.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "*.s3.amazonaws.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "*.s3.*.amazonaws.com",
        pathname: "**",
      },
      {
        protocol: "https",
        hostname: "www.google.com",
        pathname: "/s2/favicons",
      },
      {
        protocol: "https",
        hostname: "unavatar.io",
        pathname: "/**",
      },
    ],
  },
  turbopack: {},
};

export default withMDX(nextConfig);
