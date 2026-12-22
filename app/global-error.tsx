"use client";

import "./globals.css";

import { Geist, Geist_Mono } from "next/font/google";
import { useEffect } from "react";

import { ErrorReference, useErrorId } from "@/components/error-reference";
import { Button } from "@/components/ui/button";
import { reportClientError } from "@/lib/error-report";

// Not preloaded, as in app/layout.tsx: a preload here lands on every page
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

/** Sets the saved or system theme before paint, as next-themes would. */
const THEME_SCRIPT = `try{var t=localStorage.getItem("theme");if(t!=="light"&&t!=="dark"){t=matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"}document.documentElement.classList.add(t);document.documentElement.style.colorScheme=t}catch(e){}`;

/**
 * Shown when the site's frame itself failed, so it draws its own page
 * without the header and footer.
 */
export default function GlobalError({
  error,
  reset,
  retry,
}: {
  error: Error & { digest?: string };
  reset?: () => void;
  retry?: () => void;
}) {
  const errorId = useErrorId(error);

  useEffect(() => {
    if (errorId) {
      reportClientError({ error, errorId, kind: "render" });
    }
  }, [error, errorId]);

  return (
    <html
      className={`${geistSans.variable} ${geistMono.variable}`}
      lang="en"
      suppressHydrationWarning
    >
      <body className="bg-background font-sans text-foreground antialiased">
        <script
          // biome-ignore lint/security/noDangerouslySetInnerHtml: a fixed inline string, no user input
          dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }}
        />
        <title>Something went wrong · Jia Wei Ng</title>
        <main className="flex min-h-svh flex-col items-center justify-center gap-6 px-4 text-center">
          <div className="space-y-2">
            <h1 className="font-semibold text-xl">The site hit a problem</h1>
            <p className="text-muted-foreground text-sm">
              Try again. If it keeps happening, copy the details below and email
              them to{" "}
              <a
                className="underline underline-offset-4"
                href="mailto:hey@jiaweing.com"
              >
                hey@jiaweing.com
              </a>
              .
            </p>
          </div>
          <Button onClick={() => (retry ?? reset)?.()} type="button">
            Try again
          </Button>
          <ErrorReference errorId={errorId} />
        </main>
      </body>
    </html>
  );
}
