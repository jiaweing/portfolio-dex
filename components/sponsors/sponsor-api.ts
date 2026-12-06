import { useQuery } from "@tanstack/react-query";
import { useSyncExternalStore } from "react";
import type { AdInput, SponsorList, SponsorState } from "@/lib/sponsor-config";
import type { SponsorTier } from "@/lib/sponsor-tiers";
import { loadJson, removeItem, saveJson } from "@/lib/storage";

/* The browser's side of sponsoring: the ads on the site, and the one this
   browser wrote. The edit token of that one stays in localStorage, the same
   way guestbook signatures are kept. */

export const SPONSORS_KEY = ["sponsors"] as const;
export const MINE_KEY = ["sponsors", "mine"] as const;

const MINE_STORAGE = "sponsor:mine";

/** The id and edit token of the ad this browser wrote */
export interface Mine {
  id: string;
  token: string;
}

/** The author's view, with whether it can be paid for now */
export type MyState = SponsorState & { payable: boolean };

export function readMine(): Mine | null {
  const mine = loadJson<Partial<Mine> | null>(MINE_STORAGE, null);
  return mine?.id && mine.token ? { id: mine.id, token: mine.token } : null;
}

export const writeMine = (mine: Mine) => saveJson(MINE_STORAGE, mine);
export const forgetMine = () => removeItem(MINE_STORAGE);

/** An API answer as JSON; a refusal throws the message the server gave */
async function answer<T>(response: Response): Promise<T> {
  const data = (await response.json().catch(() => null)) as
    | (T & { error?: string })
    | null;
  if (!(response.ok && data)) {
    throw new Error(data?.error ?? "Something went wrong, try again");
  }
  return data;
}

const send = (
  method: string,
  body: AdInput & { tier?: SponsorTier },
  token?: string
): RequestInit => ({
  method,
  headers: {
    "Content-Type": "application/json",
    ...(token ? { "x-sponsor-token": token } : {}),
  },
  body: JSON.stringify(body),
});

/** Saves a new ad for a tier; answers its edit token and where to pay */
export const createAd = (ad: AdInput, tier: SponsorTier) =>
  fetch("/api/sponsors", send("POST", { ...ad, tier })).then((r) =>
    answer<Mine & { checkoutUrl: string }>(r)
  );

/** Rewrites this browser's ad */
export const updateAd = (mine: Mine, ad: AdInput) =>
  fetch(`/api/sponsors/${mine.id}`, send("PATCH", ad, mine.token)).then((r) =>
    answer<MyState>(r)
  );

const post = (path: string, mine: Mine): Promise<Response> =>
  fetch(`/api/sponsors/${mine.id}/${path}`, {
    method: "POST",
    headers: { "x-sponsor-token": mine.token },
  });

/** A fresh Stripe Checkout for this browser's unpaid or ended ad */
export const openCheckout = (mine: Mine) =>
  post("checkout", mine).then((r) => answer<{ checkoutUrl: string }>(r));

/** A one-off link into Stripe's customer portal for this browser's ad */
export const openPortal = (mine: Mine) =>
  post("portal", mine).then((r) => answer<{ portalUrl: string }>(r));

/** Where this browser's ad stands, or null when the server no longer has it */
export async function fetchMine(mine: Mine): Promise<MyState | null> {
  const response = await fetch(`/api/sponsors/${mine.id}`, {
    headers: { "x-sponsor-token": mine.token },
    cache: "no-store",
  });
  return response.status === 404 ? null : answer<MyState>(response);
}

/** How often a page that waits for a payment asks again */
export const WATCH_MS = 2000;

const noSubscribe = () => () => undefined;

/** False on the server and while the page hydrates, true after. Ads come
    from the browser, so the first render must match the server's empty one
    even when the list already arrived for another slot on the page. */
const useHydrated = () =>
  useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false
  );

/** The ads on the site now and how many slots are open. Asked fresh on each
    page, so a new sponsor shows up without a rebuild. `watch` keeps asking,
    for a page that waits for a payment to land. */
export function useSponsors({ watch = false } = {}) {
  const hydrated = useHydrated();
  const { data } = useQuery({
    queryKey: SPONSORS_KEY,
    queryFn: () =>
      fetch("/api/sponsors", { cache: "no-store" }).then((r) =>
        answer<SponsorList>(r)
      ),
    staleTime: 30_000,
    refetchInterval: watch ? WATCH_MS : false,
  });
  return { data: hydrated ? data : undefined };
}

/** Where the ad this browser wrote stands. `watch` keeps asking while it
    still waits for its payment. */
export function useMine(mine: Mine | null, { watch = false } = {}) {
  return useQuery({
    queryKey: [...MINE_KEY, mine?.id ?? null],
    queryFn: () => (mine ? fetchMine(mine) : null),
    enabled: Boolean(mine),
    staleTime: 0,
    refetchInterval: (query) =>
      watch && query.state.data?.status === "pending" ? WATCH_MS : false,
  });
}
