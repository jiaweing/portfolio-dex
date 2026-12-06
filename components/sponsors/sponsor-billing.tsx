"use client";

import { useState } from "react";
import {
  type Mine,
  openCheckout,
  openPortal,
} from "@/components/sponsors/sponsor-api";
import { Button } from "@/components/ui/button";

/* The two ways from the sponsor page to Stripe for an ad already written:
   pay for it (a fresh Checkout each time, since one expires) and the
   customer portal (a one-off signed-in link). Both are asked of the server
   on click, so no payment address sits in the page. */

/** Asks the server for an address, then goes there. Answers the error to
    show, if any. */
function useGo(ask: () => Promise<string>) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  async function go() {
    setBusy(true);
    setError(null);
    try {
      window.location.assign(await ask());
    } catch (failure) {
      setError((failure as Error).message);
      setBusy(false);
    }
  }
  return { busy, error, go };
}

export function PayButton({ mine, label }: { mine: Mine; label: string }) {
  const { busy, error, go } = useGo(() =>
    openCheckout(mine).then((r) => r.checkoutUrl)
  );
  return (
    <>
      <Button className="normal-case" disabled={busy} onClick={go} size="lg">
        {busy ? "Opening checkout" : label}
      </Button>
      {error ? (
        <output className="block w-full text-destructive text-sm">
          {error}
        </output>
      ) : null}
    </>
  );
}

/** "Invoices, card and cancelling are in the Stripe billing portal.", once
    the ad has been paid for */
export function PortalLine({ mine, show }: { mine: Mine; show: boolean }) {
  if (!show) {
    return null;
  }
  return (
    <>
      Invoices, card and cancelling are in <PortalLink mine={mine} />.{" "}
    </>
  );
}

function PortalLink({ mine }: { mine: Mine }) {
  const { busy, error, go } = useGo(() =>
    openPortal(mine).then((r) => r.portalUrl)
  );
  return (
    <>
      <button
        className="text-foreground underline disabled:opacity-60"
        disabled={busy}
        onClick={go}
        type="button"
      >
        the Stripe billing portal
      </button>
      {error ? ` (${error})` : null}
    </>
  );
}
