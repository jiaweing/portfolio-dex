// Where site icons come from, by host name.

/** Site icon of a host, served by unavatar (404 instead of a placeholder) */
export const unavatarIcon = (hostname: string) =>
  `https://unavatar.io/${hostname}?fallback=false`;

/** Site icon of a host from Google's favicon service, at 128px */
export const googleFavicon = (domain: string) =>
  `https://www.google.com/s2/favicons?domain=${domain}&sz=128`;
