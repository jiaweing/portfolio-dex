"use client";

import Script from "next/script";
import { useEffect, useState } from "react";

/** How long after the page has loaded Google Analytics is brought in */
const SETTLE_MS = 3000;

/* Google Analytics, brought in three seconds after the page has finished
   loading. Its script is 180 KB and takes a fifth of a second to start on a
   phone; right after load that landed on top of the page coming alive, when
   people start to scroll and tap. A page view is still sent for every visit
   that lasts those three seconds. Plausible counts every visit either way. */
export function GoogleAnalytics({ gaId }: { gaId: string }) {
  const [settled, setSettled] = useState(false);

  useEffect(() => {
    let timer = 0;
    const start = () => {
      timer = window.setTimeout(() => setSettled(true), SETTLE_MS);
    };
    if (document.readyState === "complete") {
      start();
    } else {
      window.addEventListener("load", start, { once: true });
    }
    return () => {
      window.removeEventListener("load", start);
      window.clearTimeout(timer);
    };
  }, []);

  if (!settled) {
    return null;
  }
  return (
    <>
      <Script id="ga-init" strategy="lazyOnload">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag("js",new Date());gtag("config","${gaId}");`}
      </Script>
      <Script
        src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
        strategy="lazyOnload"
      />
    </>
  );
}
