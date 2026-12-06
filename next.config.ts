import { createMDX } from "fumadocs-mdx/next";
import type { NextConfig } from "next";

const withMDX = createMDX();

const withPWA = require("next-pwa")({
  dest: "public",
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === "development",
  runtimeCaching: [
    {
      urlPattern: ({ request }: { request: Request }) =>
        request.mode === "navigate",
      handler: "StaleWhileRevalidate",
      options: {
        cacheName: "pages",
      },
    },
  ],
});

const nextConfig: NextConfig = {
  poweredByHeader: false,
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

export default withMDX(withPWA(nextConfig));
