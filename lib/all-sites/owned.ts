/* Which sites count as Jia Wei's own. A host is in when it is one of these
   domains or a subdomain of one. The company sites (Ryu, A Major) are kept
   out on purpose: this view is public. */

export const OWNED_DOMAINS = [
  "jiaweing.com",
  "titan.tf",
  "renown.tf",
  "updatenight.com",
  "decosmic.com",
  "base07.com",
  "paoverse.com",
  "supply.tf",
  "vephius.com",
  "lioutchengen.com",
] as const;

/** Sites that carry the Plausible tag. Plausible has no way to list sites
    with a stats key, so these are asked for by name along with every host
    the other sources report. A name Plausible does not know is skipped. */
export const PLAUSIBLE_SITES = [
  "jiaweing.com",
  "ce.jiaweing.com",
  "orchard.jiaweing.com",
  "vip.jiaweing.com",
  "titan.tf",
  "hype.titan.tf",
] as const;

/** The only hosts the public view shows. Sources report every host under
    the owned domains, staging and test hosts too, so a new host stays hidden
    until it is added here. This also caps how many names Plausible is asked
    about on each read. */
export const SHOWN_HOSTS: ReadonlySet<string> = new Set([
  ...OWNED_DOMAINS,
  ...PLAUSIBLE_SITES,
  "mc.jiaweing.com",
  "ui.jiaweing.com",
  "dropdrawer.jiaweing.com",
  "docs.renown.tf",
]);

const HOST =
  /^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$/;

const TRAILING_DOT = /\.$/;
const WWW = /^www\./;

/** "WWW.Example.com." as "example.com"; null when it is not a host name */
export function cleanHost(raw: string) {
  const host = raw
    .trim()
    .toLowerCase()
    .replace(TRAILING_DOT, "")
    .replace(WWW, "");
  return HOST.test(host) ? host : null;
}

export function isOwned(host: string) {
  return OWNED_DOMAINS.some((d) => host === d || host.endsWith(`.${d}`));
}

/** True for a host on the public list */
export const isShown = (host: string) => SHOWN_HOSTS.has(host);
