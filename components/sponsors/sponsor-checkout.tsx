"use client";

import { useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { TierName } from "@/components/sponsors/metal";
import {
  createAd,
  forgetMine,
  MINE_KEY,
  type Mine,
  type MyState,
  readMine,
  SPONSORS_KEY,
  updateAd,
  useMine,
  useSponsors,
  writeMine,
} from "@/components/sponsors/sponsor-api";
import {
  SponsorCard,
  SponsorCardPreview,
} from "@/components/sponsors/sponsor-card";
import { AdForm } from "@/components/sponsors/sponsor-form";
import { HeaderBarPreview } from "@/components/sponsors/sponsor-header";
import { firstOpenTier, TierPicker } from "@/components/sponsors/tier-picker";
import { Button, buttonVariants } from "@/components/ui/button";
import { CircularLoader } from "@/components/ui/loader";
import {
  type AdInput,
  SPONSOR_OFFER,
  type SponsorList,
} from "@/lib/sponsor-config";
import {
  isSponsorTier,
  PLACEMENT_LABELS,
  SPONSOR_TIER_EVENT,
  SPONSOR_TIERS,
  type SponsorTier,
  TIER_OFFERS,
  tierPrice,
} from "@/lib/sponsor-tiers";
import { cn } from "@/lib/utils";

/* The self checkout on the sponsor page. A visitor writes an ad, pays on
   Polar and lands back here; the page then waits the few seconds until
   Polar confirms, and shows the ad live. The same browser can change the ad
   later. */

/** After this long a payment is called slow, and the page says so */
const SLOW_MS = 45_000;

const mailto = `mailto:${SPONSOR_OFFER.contactEmail}`;

/** "bar at the top of every page, large card on the home page" */
const placesLine = (tier: SponsorTier) =>
  TIER_OFFERS[tier].placements
    .map((place) => PLACEMENT_LABELS[place].toLowerCase())
    .join(", ");

/** How a tier's ad is drawn in the form: Platinum shows its bar too */
function adPreview(tier: SponsorTier) {
  if (tier === "post" || tier === "list") {
    return undefined;
  }
  return (ad: AdInput) => (
    <div className="space-y-2">
      {tier === "header" ? <HeaderBarPreview ad={ad} /> : null}
      <SponsorCardPreview ad={ad} className="p-5" />
    </div>
  );
}

function Note({ children }: { children: React.ReactNode }) {
  return (
    <p className="text-muted-foreground text-sm leading-relaxed">{children}</p>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-4" data-sponsor-panel>
      <p className="font-semibold">{title}</p>
      {children}
    </div>
  );
}

const endDate = (iso: string) =>
  new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

/** What Polar adds to the address on the way back. The second one signs
    its bearer in to Polar's customer portal, so it must not stay there. */
const RETURN_PARAMS = ["checkout_id", "customer_session_token"];

/** Takes Polar's parameters off the address. Answers whether the visitor
    just came back from the checkout. */
function takeReturnParams() {
  const url = new URL(window.location.href);
  const returned = url.searchParams.has("checkout_id");
  if (RETURN_PARAMS.some((name) => url.searchParams.has(name))) {
    for (const name of RETURN_PARAMS) {
      url.searchParams.delete(name);
    }
    window.history.replaceState(window.history.state, "", url);
  }
  return returned;
}

/** The ad with a way to change it, for whoever wrote it */
function EditAd({ mine, state }: { mine: Mine; state: MyState }) {
  const queryClient = useQueryClient();
  const [saved, setSaved] = useState(false);

  async function save(ad: AdInput) {
    const next = await updateAd(mine, ad);
    queryClient.setQueryData([...MINE_KEY, mine.id], next);
    await queryClient.invalidateQueries({
      queryKey: SPONSORS_KEY,
      exact: true,
    });
    setSaved(true);
  }

  return (
    <details className="group rounded-2xl bg-muted/30 p-4">
      <summary className="cursor-pointer select-none font-medium text-sm">
        Change the ad
      </summary>
      <div className="mt-4 space-y-3">
        <AdForm
          busyLabel="Saving"
          initial={state.sponsor}
          key={`${state.sponsor.name}|${state.sponsor.url}|${state.sponsor.tagline}`}
          onSubmit={save}
          preview={adPreview(state.sponsor.tier)}
          submitLabel="Save changes"
        />
        {saved ? (
          <output className="block text-muted-foreground text-sm">
            Saved. The site shows the new ad now.
          </output>
        ) : null}
      </div>
    </details>
  );
}

function PayButton({ href, label }: { href: string; label: string }) {
  return (
    <a
      className={cn(buttonVariants({ size: "lg" }), "normal-case")}
      href={href}
    >
      {label}
    </a>
  );
}

/** What the author of an ad sees, by where the ad stands */
function MyAd({
  mine,
  state,
  waiting,
  slow,
  onStartOver,
}: {
  mine: Mine;
  state: MyState;
  waiting: boolean;
  slow: boolean;
  onStartOver: () => void;
}) {
  if (state.status === "active") {
    return (
      <Panel title="You're live. Thank you!">
        <SponsorCard placement="sponsor-page" sponsor={state.sponsor} />
        <Note>
          {state.endsAt ? (
            `Your sponsorship is cancelled and the ad stays up until ${endDate(state.endsAt)}. `
          ) : (
            <>
              Your <TierName tier={state.sponsor.tier} /> ad is live:{" "}
              {placesLine(state.sponsor.tier)}.{" "}
            </>
          )}
          <Link className="text-foreground underline" href="/">
            See it on the home page
          </Link>
          .
        </Note>
        <EditAd mine={mine} state={state} />
        <Note>
          Invoices, card and cancelling are in{" "}
          <a
            className="text-foreground underline"
            href={SPONSOR_OFFER.portalUrl}
            rel="noopener noreferrer"
            target="_blank"
          >
            the Polar customer portal
          </a>
          . Sign in there with the email you paid with. Changes to the ad work
          from this browser; anywhere else,{" "}
          <a className="text-foreground underline" href={mailto}>
            email me
          </a>
          .
        </Note>
      </Panel>
    );
  }

  if (state.status === "pending" && waiting) {
    return (
      <Panel title="Putting your ad up">
        <output className="flex items-center gap-3">
          <CircularLoader size="sm" />
          <Note>
            {slow
              ? "Polar is taking longer than usual to confirm the payment. This page keeps checking, so you can leave it open."
              : "Waiting for Polar to confirm the payment. This takes a few seconds."}
          </Note>
        </output>
        <SponsorCard placement="sponsor-page" sponsor={state.sponsor} />
        {slow ? (
          <Note>
            Still nothing after a few minutes?{" "}
            <a className="text-foreground underline" href={mailto}>
              Email me
            </a>{" "}
            and I'll sort it out.
          </Note>
        ) : null}
      </Panel>
    );
  }

  const ended = state.status === "ended";
  return (
    <Panel
      title={
        ended ? "Your sponsorship has ended" : "Your ad is saved, not paid"
      }
    >
      <Note>
        {ended
          ? "The ad is off the site. Renew and it goes back up right away."
          : "It goes on the site the moment the payment goes through."}
      </Note>
      <SponsorCard placement="sponsor-page" sponsor={state.sponsor} />
      <div className="flex flex-wrap items-center gap-3">
        {state.checkoutUrl ? (
          <PayButton
            href={state.checkoutUrl}
            label={
              ended
                ? `Renew for ${tierPrice(state.sponsor.tier)}`
                : `Pay ${tierPrice(state.sponsor.tier)}`
            }
          />
        ) : null}
        <Button
          className="normal-case"
          onClick={onStartOver}
          size="lg"
          variant="ghost"
        >
          Start over
        </Button>
      </div>
      <EditAd mine={mine} state={state} />
    </Panel>
  );
}

/** Why nothing can be booked right now, or null while a spot is open */
function closedPanel(list: SponsorList | undefined) {
  if (!list) {
    return null;
  }
  if (!list.accepting) {
    return (
      <Panel title="Opening soon">
        <Note>
          Checkout isn't switched on yet.{" "}
          <a className="text-foreground underline" href={mailto}>
            Email me
          </a>{" "}
          and I'll tell you when it is.
        </Note>
      </Panel>
    );
  }
  if (SPONSOR_TIERS.every((tier) => list.slots[tier].open === 0)) {
    return (
      <Panel title="Every spot is taken">
        <Note>
          Every sponsor spot is in use.{" "}
          <a className="text-foreground underline" href={mailto}>
            Email me
          </a>{" "}
          and you get the next one that opens.
        </Note>
      </Panel>
    );
  }
  return null;
}

/** Follows ?tier= while the page stays mounted: a link to this page from
    the header bar changes only the address, and the form must follow it */
function TierFromAddress({ onTier }: { onTier: (tier: SponsorTier) => void }) {
  const asked = useSearchParams().get("tier");
  useEffect(() => {
    if (isSponsorTier(asked)) {
      onTier(asked);
    }
  }, [asked, onTier]);
  return null;
}

export function SponsorCheckout() {
  const queryClient = useQueryClient();
  // undefined until the browser's saved ad has been read
  const [mine, setMine] = useState<Mine | null | undefined>(undefined);
  const [returned, setReturned] = useState(false);
  const [slow, setSlow] = useState(false);
  const [picked, setPicked] = useState<SponsorTier | null>(null);

  useEffect(() => {
    const sync = () => {
      setMine(readMine());
      // The tier cards and table link here with ?tier=header
      const asked = new URL(window.location.href).searchParams.get("tier");
      if (isSponsorTier(asked)) {
        setPicked(asked);
      }
      // Once back, the page keeps waiting until the visitor leaves it
      if (takeReturnParams()) {
        setReturned(true);
      }
    };
    sync();
    // Coming back from the checkout with the back button can restore this
    // page as it was, so read the saved ad again
    window.addEventListener("pageshow", sync);
    // A "Book" link on this page picks its tier, even one already picked
    const pick = (event: Event) => {
      const tier = (event as CustomEvent<unknown>).detail;
      if (isSponsorTier(tier)) {
        setPicked(tier);
      }
    };
    window.addEventListener(SPONSOR_TIER_EVENT, pick);
    return () => {
      window.removeEventListener("pageshow", sync);
      window.removeEventListener(SPONSOR_TIER_EVENT, pick);
    };
  }, []);

  const my = useMine(mine ?? null, { watch: returned });
  // Paid in another browser: the ad cannot be matched to this one, so watch
  // the public list for it instead
  const list = useSponsors({ watch: returned && mine === null });

  const state = my.data;
  const waiting = returned && state?.status === "pending";
  // A tier that filled up since it was picked falls back to an open one
  const tier =
    picked && list.data?.slots[picked].open !== 0
      ? picked
      : firstOpenTier(list.data);

  // The server dropped the ad (never paid for, cleaned up after a week)
  useEffect(() => {
    if (mine && my.isSuccess && state === null) {
      forgetMine();
      setMine(null);
    }
  }, [mine, my.isSuccess, state]);

  // The moment the payment lands: refresh the ads on the page
  useEffect(() => {
    if (returned && state?.status === "active") {
      queryClient.invalidateQueries({ queryKey: SPONSORS_KEY, exact: true });
    }
  }, [returned, state?.status, queryClient]);

  useEffect(() => {
    if (!waiting) {
      return;
    }
    const timer = setTimeout(() => setSlow(true), SLOW_MS);
    return () => clearTimeout(timer);
  }, [waiting]);

  async function start(ad: AdInput) {
    const created = await createAd(ad, tier);
    const saved = { id: created.id, token: created.token };
    writeMine(saved);
    // Off to Polar. Until the browser leaves, the page shows the saved ad.
    window.location.assign(created.checkoutUrl);
    setMine(saved);
  }

  function startOver() {
    forgetMine();
    setMine(null);
    setReturned(false);
  }

  if (mine === undefined || (mine && my.isPending)) {
    return (
      <output aria-label="Loading" className="flex h-24 items-center">
        <CircularLoader size="sm" />
      </output>
    );
  }

  if (mine && my.isError) {
    return (
      <Panel title="Couldn't load your ad">
        <Note>Check your connection and try again.</Note>
        <Button className="normal-case" onClick={() => my.refetch()}>
          Try again
        </Button>
      </Panel>
    );
  }

  if (mine && state) {
    return (
      <MyAd
        mine={mine}
        onStartOver={startOver}
        slow={slow}
        state={state}
        waiting={waiting}
      />
    );
  }

  const closed = closedPanel(list.data);
  if (closed) {
    return closed;
  }

  return (
    <div className="space-y-4">
      <Suspense fallback={null}>
        <TierFromAddress onTier={setPicked} />
      </Suspense>
      {returned ? (
        <Note>
          Thanks for sponsoring! Your ad shows in the list below as soon as
          Polar confirms the payment.
        </Note>
      ) : null}
      <AdForm
        busyLabel="Opening checkout"
        onSubmit={start}
        preview={adPreview(tier)}
        submitLabel={`Continue to checkout, ${tierPrice(tier)}`}
      >
        <TierPicker list={list.data} onChange={setPicked} value={tier} />
      </AdForm>
      <Note>
        You pay on Polar, then land back here with your ad already live.
      </Note>
    </div>
  );
}
