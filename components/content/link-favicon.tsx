"use client";

import { useCallback, useState } from "react";
import { googleFavicon } from "@/lib/favicon-urls";

const OWN_HOSTS = new Set(["jiaweing.com", "www.jiaweing.com"]);
const HTTP_URL = /^https?:\/\//i;

/** Host of an absolute http(s) link to another site, or null for links to
    this site, anchors, mailto: and anything that does not parse */
export function externalLinkHost(href: string | null | undefined) {
  if (!(href && HTTP_URL.test(href))) {
    return null;
  }
  try {
    const host = new URL(href).hostname.toLowerCase();
    return host && !OWN_HOSTS.has(host) ? host : null;
  } catch {
    return null;
  }
}

/** Small site icon drawn before the text of an external link. Removes
    itself when the icon fails to load, so no broken image shows. */
export function LinkFavicon({ host }: { host: string }) {
  const [failed, setFailed] = useState(false);
  // An image that failed before hydration never fires onError on the client
  const checkLoaded = useCallback((img: HTMLImageElement | null) => {
    if (img?.complete && img.naturalWidth === 0) {
      setFailed(true);
    }
  }, []);

  if (failed) {
    return null;
  }
  // A plain img: favicons are tiny and come straight from Google, so the
  // Next image optimiser would only add a round trip
  return (
    // biome-ignore lint/performance/noImgElement: see above
    <img
      alt=""
      aria-hidden="true"
      className="not-prose my-0 mr-[0.3em] inline-block size-[1em] rounded-[3px] align-[-0.125em]"
      data-link-favicon=""
      decoding="async"
      height={16}
      loading="lazy"
      onError={() => setFailed(true)}
      ref={checkLoaded}
      src={googleFavicon(host, 32)}
      width={16}
    />
  );
}
