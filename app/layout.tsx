import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Script from "next/script";
import { GoogleAnalytics } from "@/components/google-analytics";
import { LayoutWidthWrapper } from "@/components/LayoutWidthWrapper";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { PlausibleWrapper } from "@/components/PlausibleWrapper";
import { SiteFooter, SiteFooterCompact } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { SeasonalSeparator } from "@/components/seasonal-separator";
import { ThemeProvider } from "@/components/ThemeProvider";
import { ThemeToggle } from "@/components/ThemeToggle";
import { TailwindIndicator } from "@/components/tailwind-indicator";
import { PrintChrome } from "@/components/u26-chrome/print-chrome";
import { ProgressiveBlur } from "@/components/ui/skiper-ui/progressive-blur";
import { WrappedBanner } from "@/components/wrapped/wrapped-banner";
import { FONT_CLASSES } from "@/components/wrapped-2026/fonts";
import { CHROME_SCRIPT, DEFAULT_STYLE, STYLE_SCRIPT } from "@/lib/site-style";
import JsonLd from "./jsonld";
import "./globals.css";

// Neither is preloaded. The site opens in the Wrapped style, which sets its
// text in its own faces (app/styles/wrapped.css), so a preload fetched 50 KB
// of fonts that most visits never draw, ahead of the page's own styles.
// Classic and code blocks fetch them when they first use them.
const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
  preload: false,
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  preload: false,
});

import { AgentationProvider } from "@/components/agentation-provider";
import { BackToTop } from "@/components/BackToTop";
import { DeferredExtras } from "@/components/deferred-extras";
import { ErrorCapture } from "@/components/error-capture";
import { FreshBuild } from "@/components/fresh-build";
import { PageTransition } from "@/components/page-transition/page-transition";
import { QueryProvider } from "@/components/QueryProvider";
import { HeaderSponsor } from "@/components/sponsors/sponsor-header";
import { BUILD_ID } from "@/lib/build-id";
import { getCachedContributions } from "@/lib/get-cached-contributions";
import { siteConfig, twitterCreator } from "@/lib/metadata";
import { staleCodeGuardScript } from "@/lib/stale-code-guard";
import { WRAPPED_BAR_SCRIPT } from "@/lib/wrapped-bar";

export const metadata: Metadata = {
  title: {
    default: siteConfig.name,
    template: `%s \u00A0·\u00A0 ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "Jia Wei Ng",
    "Software Engineer",
    "Designer",
    "Singapore",
    "Portfolio",
    "AI",
    "Blockchain",
    "Game Development",
    "Web Developer",
    "Full Stack Developer",
  ],
  authors: [{ name: "Jia Wei Ng", url: "https://jiaweing.com" }],
  creator: "Jia Wei Ng",
  publisher: "Jia Wei Ng",
  manifest: "/manifest.webmanifest",
  metadataBase: new URL("https://jiaweing.com"),
  alternates: {
    canonical: "https://jiaweing.com",
    types: {
      "application/rss+xml": "https://jiaweing.com/feed.xml",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://jiaweing.com",
    title: siteConfig.name,
    description: siteConfig.description,
    siteName: siteConfig.name,
    images: [
      {
        url: siteConfig.ogImage,
        width: 1200,
        height: 630,
        alt: siteConfig.name,
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: siteConfig.name,
    description: siteConfig.description,
    creator: twitterCreator,
    images: [siteConfig.ogImage],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: siteConfig.name,
  },
  formatDetection: {
    telephone: false,
  },
};

export const viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#000000" },
  ],
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  minimumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
  modal,
}: Readonly<{
  children: React.ReactNode;
  modal: React.ReactNode;
}>) {
  return (
    // next-themes sets the theme class and color-scheme on <html> before
    // React hydrates, so the mismatch on this one element is expected
    <html
      className={`${geistSans.variable} ${geistMono.variable} ${FONT_CLASSES.join(" ")}`}
      data-style={DEFAULT_STYLE}
      lang="en"
      suppressHydrationWarning
    >
      <head>
        {/* First in the page: code of a build that is gone loads the page
            again once (lib/stale-code-guard.ts) */}
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: our own code, the build id escaped
          dangerouslySetInnerHTML={{ __html: staleCodeGuardScript(BUILD_ID) }}
        />
        {/* Sets the saved site style before paint, so Classic never flashes Wrapped */}
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed inline string, no user input
          dangerouslySetInnerHTML={{ __html: STYLE_SCRIPT }}
        />
        {process.env.NODE_ENV === "development" && (
          <Script
            crossOrigin="anonymous"
            src="//unpkg.com/react-grab/dist/index.global.js"
            strategy="beforeInteractive"
          />
        )}
        {process.env.NODE_ENV === "development" && (
          <Script
            src="//unpkg.com/@react-grab/mcp/dist/client.global.js"
            strategy="lazyOnload"
          />
        )}
        {/* Performance optimizations */}
        <link href="https://github.com" rel="dns-prefetch" />
        <link href="https://images.unsplash.com" rel="dns-prefetch" />
        <link href="https://stats.jiaweing.com" rel="dns-prefetch" />
        <JsonLd />

        {/* PWA and app metadata */}
        <meta content="Jia Wei Ng" name="application-name" />
        <meta content="Jia Wei Ng" name="apple-mobile-web-app-title" />
        <meta content="yes" name="apple-mobile-web-app-capable" />
        <meta content="default" name="apple-mobile-web-app-status-bar-style" />
        <meta content="yes" name="mobile-web-app-capable" />
        <link href="/ios/1024.png" rel="apple-touch-icon" />
        <link href="/humans.txt" rel="author" />
        <link href="/manifest.webmanifest" rel="manifest" />
        <link href="/.well-known/llms.txt" rel="llms" />
      </head>
      {/* The script below adds the chrome class before React hydrates, so
          the mismatch on this element is expected too */}
      <body
        className="overflow-x-clip pb-20 antialiased lg:pb-0"
        suppressHydrationWarning
      >
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed inline string, no user input
          dangerouslySetInnerHTML={{ __html: CHROME_SCRIPT }}
        />
        <QueryProvider>
          <ThemeProvider
            attribute="class"
            defaultTheme="system"
            disableTransitionOnChange
            enableSystem
          >
            <PageTransition>
              <PlausibleWrapper>
                <div className="relative flex min-h-screen flex-col">
                  <div>
                    <section
                      className="relative z-10 min-h-screen bg-background lg:mb-[560px]"
                      data-site-sheet=""
                    >
                      {/* The Wrapped announcement bar sits in the flow and pushes the page down */}
                      <WrappedBanner placement="bar" />
                      <script
                        // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed inline string, no user input
                        dangerouslySetInnerHTML={{ __html: WRAPPED_BAR_SCRIPT }}
                      />
                      {/* The Platinum sponsor tier: a bar on every page */}
                      <HeaderSponsor />
                      <LayoutWidthWrapper>
                        <div className="relative z-[100] mx-auto max-w-2xl space-y-4 leading-relaxed">
                          <SiteHeader />
                        </div>
                        <ProgressiveBlur
                          className="site-edge-blur site-edge-blur-top"
                          height="100px"
                          position="top"
                          useThemeBackground
                        />
                        <div className="flex-1 pt-20">{children}</div>
                        <ProgressiveBlur
                          className="site-edge-blur"
                          height="100px"
                          position="bottom"
                          useThemeBackground
                        />
                      </LayoutWidthWrapper>
                      {/* Under 1024px the big footer is hidden, so the page ends with this one */}
                      <SiteFooterCompact />
                      <SeasonalSeparator />
                    </section>
                  </div>
                </div>
              </PlausibleWrapper>

              <MobileBottomNav />
              <SiteFooter contributions={getCachedContributions("jiaweing")} />
              {modal}
              <ThemeToggle />
              <PrintChrome />
              <TailwindIndicator />
              <AgentationProvider />
              <BackToTop />
              {/* Keeps an open tab on the deployed build, quietly */}
              <FreshBuild />
              {/* Reports uncaught errors, so an error id finds the log line */}
              <ErrorCapture />
              {/* Toasts, sounds, snow, eggs, the live float: after the page settles */}
              <DeferredExtras />
              <GoogleAnalytics gaId="G-MJ0F694R8J" />
            </PageTransition>
          </ThemeProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
