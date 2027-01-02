import { afterEach, describe, expect, mock, test } from "bun:test";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { createElement, type ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { PayButton, PortalLine } from "@/components/sponsors/sponsor-billing";
import {
  SponsorCard,
  SponsorCardPreview,
} from "@/components/sponsors/sponsor-card";
import { AdForm } from "@/components/sponsors/sponsor-form";
import { HeaderBarPreview } from "@/components/sponsors/sponsor-header";
import { TierPicker } from "@/components/sponsors/tier-picker";
import { sponsoringOpen } from "@/lib/sponsors";

/* /sponsor drawn as HTML: not found while checkout is shut, and whole when
   it is open. A part that is missing (React error #130) throws here.
   Nothing is asked of Stripe or a database. Run with: bun test lib */

// Only the site's build can read the posts; the page just counts them
mock.module("collections/server", () => ({
  blog: [],
  pages: [],
  projects: [],
}));
const { default: SponsorPage } = await import("@/app/sponsor/page");

const OPEN = {
  SPONSOR_CHECKOUT_ENABLED: "true",
  DATABASE_URL: "postgres://test-only",
  STRIPE_SECRET_KEY: "sk_live_test_only",
  STRIPE_WEBHOOK_SECRET: "whsec_test_only",
  STRIPE_PORTAL_CONFIGURATION: "bpc_site",
};

const clear = () => {
  for (const name of [...Object.keys(OPEN), "STRIPE_SPONSOR_PRICES"]) {
    Reflect.deleteProperty(process.env, name);
  }
};

afterEach(clear);

const draw = (node: ReactNode) =>
  renderToStaticMarkup(
    createElement(QueryClientProvider, { client: new QueryClient() }, node)
  );

const AD = {
  name: "Acme",
  tagline: "Tools for builders",
  url: "https://acme.test/",
};
const MINE = { id: "0b6b5c1e-2f5d-4c43-9d71-1f0c3f6a2b10", token: "token" };

describe("/sponsor", () => {
  test("is not found while checkout is shut", async () => {
    clear();
    expect(sponsoringOpen()).toBe(false);
    const digest = await SponsorPage().then(
      () => "drawn",
      (error: { digest?: string }) => error.digest
    );
    expect(digest).toBe("NEXT_HTTP_ERROR_FALLBACK;404");
  });

  test("draws every section once checkout is open", async () => {
    Object.assign(process.env, OPEN);
    const html = draw(await SponsorPage());
    for (const text of [
      "buy ad space",
      "the numbers",
      "side by side",
      "what you get",
      "book a spot",
      "the fine print",
      "Platinum",
      "Gold",
      "Silver",
      "Bronze",
    ]) {
      expect(html).toContain(text);
    }
  });
});

describe("the parts of the checkout", () => {
  test("the form, with the tiers to pick from", () => {
    const html = draw(
      createElement(
        AdForm,
        {
          busyLabel: "Opening checkout",
          onSubmit: () => Promise.resolve(),
          submitLabel: "Continue to checkout",
        },
        createElement(TierPicker, {
          list: undefined,
          onChange: () => undefined,
          value: "home",
        })
      )
    );
    expect(html).toContain("Continue to checkout");
    expect(html).toContain("$49");
  });

  test("the ad itself, paying and the billing portal", () => {
    const html = draw([
      createElement(SponsorCard, {
        key: "card",
        placement: "sponsor-page",
        sponsor: { ...AD, id: MINE.id, tier: "home" },
      }),
      createElement(SponsorCardPreview, { ad: AD, key: "preview" }),
      createElement(HeaderBarPreview, { ad: AD, key: "bar" }),
      createElement(PayButton, { key: "pay", label: "Pay $49", mine: MINE }),
      createElement(PortalLine, { key: "portal", mine: MINE, show: true }),
    ]);
    expect(html).toContain("Tools for builders");
    expect(html).toContain("Pay $49");
    expect(html).toContain("billing portal");
  });
});
