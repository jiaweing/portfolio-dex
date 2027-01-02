import { randomBytes, randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { getDb, hashToken } from "@/lib/guestbook";
import type {
  AdInput,
  Sponsor,
  SponsorState,
  SponsorStatus,
} from "@/lib/sponsor-config";
import {
  isSponsorTier,
  SPONSOR_TIERS,
  type SponsorTier,
  TIER_OFFERS,
  tierRank,
} from "@/lib/sponsor-tiers";
import {
  createSponsorCheckout,
  portalConfiguration,
  stripeKey,
  tierPrices,
} from "@/lib/stripe";

/* Sponsors live in Postgres, next to the guestbook. A sponsor writes their
   ad and picks a tier first (a pending row), then pays in a Stripe
   Checkout. Stripe's webhook turns the row on, at the tier of the price
   that was paid for, and off again when the subscription ends. Each row
   carries a hash of the edit token handed to its author, so only they can
   change the ad. Server only. */

const SCHEMA = `
  CREATE TABLE IF NOT EXISTS sponsors (
    id uuid PRIMARY KEY,
    name text NOT NULL,
    url text NOT NULL,
    tagline text NOT NULL DEFAULT '',
    status text NOT NULL DEFAULT 'pending',
    token_hash text NOT NULL,
    subscription_id text UNIQUE,
    ends_at timestamptz,
    event_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    activated_at timestamptz
  );
  ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS tier text NOT NULL
    DEFAULT 'post';
  ALTER TABLE sponsors ADD COLUMN IF NOT EXISTS customer_id text;
  CREATE INDEX IF NOT EXISTS sponsors_status_idx
    ON sponsors (status, activated_at);
`;

/** Ads written but never paid for are dropped after this long */
const PENDING_DAYS = 7;
/** A ceiling on unpaid ads, so the form cannot be used to fill the table */
const PENDING_MAX = 300;

export const CREATE_LIMIT = { max: 8, windowSeconds: 3600 };
export const EDIT_LIMIT = { max: 30, windowSeconds: 3600 };

let ready: Promise<void> | null = null;

/** Null until DATABASE_URL is set */
export async function getSponsorDb() {
  const db = await getDb();
  if (!db) {
    return null;
  }
  ready ??= db
    .query(SCHEMA)
    .then(() => undefined)
    .catch((error) => {
      ready = null;
      throw error;
    });
  await ready;
  return db;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export const isSponsorId = (id: unknown): id is string =>
  typeof id === "string" && UUID.test(id);

interface SponsorRow {
  id: string;
  name: string;
  url: string;
  tagline: string;
  tier: string;
  status: SponsorStatus;
  ends_at: Date | null;
  /** The Stripe customer who pays for it, once paid */
  customer_id: string | null;
}

const COLUMNS = "id, name, url, tagline, tier, status, ends_at, customer_id";

const toSponsor = (row: SponsorRow): Sponsor => ({
  id: row.id,
  name: row.name,
  url: row.url,
  tagline: row.tagline,
  tier: isSponsorTier(row.tier) ? row.tier : "post",
});

const toState = (row: SponsorRow): SponsorState => ({
  sponsor: toSponsor(row),
  status: row.status,
  endsAt: row.ends_at?.toISOString() ?? null,
  canManage: Boolean(row.customer_id),
});

/** A sponsorship for its author: what they see, and the Stripe customer
    behind it, which stays on the server */
export interface MySponsorship {
  state: SponsorState;
  customerId: string | null;
}

const toMine = (row: SponsorRow): MySponsorship => ({
  state: toState(row),
  customerId: row.customer_id,
});

/** The ads on the site now: highest tier first, then longest running */
export async function listSponsors(db: Pool): Promise<Sponsor[]> {
  const { rows } = await db.query<SponsorRow>(
    `SELECT ${COLUMNS} FROM sponsors WHERE status = 'active'
     ORDER BY activated_at, id`
  );
  return rows
    .map(toSponsor)
    .sort((a, b) => tierRank(a.tier) - tierRank(b.tier));
}

/** Open slots in each tier, given the ads running now */
export function slotsByTier(sponsors: Sponsor[]) {
  return Object.fromEntries(
    SPONSOR_TIERS.map((tier) => {
      const total = TIER_OFFERS[tier].slots;
      const taken = sponsors.filter((s) => s.tier === tier).length;
      return [tier, { total, open: Math.max(0, total - taken) }];
    })
  ) as Record<SponsorTier, { total: number; open: number }>;
}

/** The signing secret of the Stripe webhook endpoint; only the server has it */
export const webhookSecret = () => process.env.STRIPE_WEBHOOK_SECRET ?? "";

/** The owner's switch for checkout. Off unless SPONSOR_CHECKOUT_ENABLED is
    exactly "true", so a missing or mistyped value keeps checkout shut. While
    it is off, no new checkout starts and saved ads show no pay button; ads,
    the webhook and the Stripe prices are left as they are. */
export const checkoutEnabled = () =>
  process.env.SPONSOR_CHECKOUT_ENABLED === "true";

/** True when a payment can put an ad up and the payer can cancel it. Without
    storage, the Stripe key, the webhook secret or the tier prices a sponsor
    would pay and nothing would show; without the portal setup they could not
    cancel. Either way the form stays shut. */
export const sponsoringOpen = () =>
  Boolean(
    checkoutEnabled() &&
      process.env.DATABASE_URL &&
      stripeKey() &&
      webhookSecret() &&
      portalConfiguration() &&
      tierPrices()
  );

/** A Stripe Checkout for an ad, at its tier's price. Null while sponsoring
    is shut. Throws when Stripe cannot be reached. */
export async function checkoutFor(
  sponsor: Pick<Sponsor, "id" | "tier">,
  customerId: string | null = null
) {
  const prices = tierPrices();
  if (!(sponsoringOpen() && prices)) {
    return null;
  }
  return await createSponsorCheckout({
    sponsorId: sponsor.id,
    tier: sponsor.tier,
    priceId: prices[sponsor.tier],
    customerId,
  });
}

/** Saves an ad that waits for its payment. The token is shown once. */
export async function createPending(db: Pool, ad: AdInput, tier: SponsorTier) {
  await db.query(
    `DELETE FROM sponsors WHERE status = 'pending'
     AND created_at < now() - make_interval(days => $1)`,
    [PENDING_DAYS]
  );
  const { rows: waiting } = await db.query<{ count: number }>(
    "SELECT count(*)::int AS count FROM sponsors WHERE status = 'pending'"
  );
  if ((waiting[0]?.count ?? 0) >= PENDING_MAX) {
    return { error: "busy" as const };
  }
  const id = randomUUID();
  const token = randomBytes(24).toString("base64url");
  await db.query(
    `INSERT INTO sponsors (id, name, url, tagline, tier, token_hash)
     VALUES ($1, $2, $3, $4, $5, $6)`,
    [id, ad.name, ad.url, ad.tagline, tier, hashToken(token)]
  );
  return { id, token };
}

/** A sponsorship as its author sees it, or null when the token is not theirs */
export async function getMine(
  db: Pool,
  id: string,
  token: string
): Promise<MySponsorship | null> {
  if (!(isSponsorId(id) && token)) {
    return null;
  }
  const { rows } = await db.query<SponsorRow>(
    `SELECT ${COLUMNS} FROM sponsors WHERE id = $1 AND token_hash = $2`,
    [id, hashToken(token)]
  );
  return rows[0] ? toMine(rows[0]) : null;
}

/** Rewrites an ad, live at once. Null when the token is not its author's.
    The tier stays: it follows what is paid for. */
export async function updateAd(
  db: Pool,
  id: string,
  token: string,
  ad: AdInput
): Promise<MySponsorship | null> {
  if (!(isSponsorId(id) && token)) {
    return null;
  }
  const { rows } = await db.query<SponsorRow>(
    `UPDATE sponsors SET name = $3, url = $4, tagline = $5
     WHERE id = $1 AND token_hash = $2
     RETURNING ${COLUMNS}`,
    [id, hashToken(token), ad.name, ad.url, ad.tagline]
  );
  return rows[0] ? toMine(rows[0]) : null;
}

/** What a Stripe subscription says about one sponsorship */
export interface SubscriptionChange {
  /** The sponsor id the checkout carried, when it carried one */
  sponsorId: string | null;
  subscriptionId: string;
  /** The Stripe customer paying, for the customer portal */
  customerId: string | null;
  /** The tier of the price the subscription pays for */
  tier: SponsorTier;
  /** True while the subscription pays for the slot */
  live: boolean;
  /** When a cancelled subscription stops, if that is known */
  endsAt: Date | null;
  /** When Stripe raised the event; an older one never undoes a newer one */
  at: Date;
}

/** True when a paid subscription lost the race for its ad: two checkouts
    for one ad were both paid, the ad is already kept up by the other one,
    and no ad carries this one. Such a subscription pays for nothing. A late
    copy of an event for a subscription an ad does carry is not one. */
export async function paysForNothing(db: Pool, change: SubscriptionChange) {
  const sponsorId = isSponsorId(change.sponsorId) ? change.sponsorId : null;
  if (!(change.live && sponsorId)) {
    return false;
  }
  const { rows } = await db.query<{ carried: number; taken: number }>(
    `SELECT
       (SELECT count(*) FROM sponsors WHERE subscription_id = $1)::int
         AS carried,
       (SELECT count(*) FROM sponsors WHERE id = $2 AND status = 'active'
         AND subscription_id IS NOT NULL AND subscription_id <> $1)::int
         AS taken`,
    [change.subscriptionId, sponsorId]
  );
  return rows[0]?.carried === 0 && (rows[0]?.taken ?? 0) > 0;
}

/** Turns an ad on or off to match its subscription. Answers how many rows
    changed: 0 means the event was not about a sponsor here, or was stale. */
export async function applySubscription(db: Pool, change: SubscriptionChange) {
  const { subscriptionId, customerId, live, endsAt, at, tier } = change;
  if (!live) {
    const { rowCount } = await db.query(
      `UPDATE sponsors SET status = 'ended', ends_at = COALESCE($2, ends_at),
         event_at = $3
       WHERE subscription_id = $1 AND (event_at IS NULL OR event_at <= $3)`,
      [subscriptionId, endsAt, at]
    );
    return rowCount ?? 0;
  }
  // Only an id with the shape of one of ours is looked up
  const sponsorId = isSponsorId(change.sponsorId) ? change.sponsorId : null;
  // A paid checkout claims the ad it was started for, unless another
  // subscription already keeps that ad on the site. The tier is the one paid
  // for, whatever was picked on the form, and follows a plan change made in
  // Stripe. The time check applies to every subscription: a late copy of an
  // old subscription's event must not put an ad back up after a newer
  // subscription has ended.
  const { rowCount } = await db.query(
    `UPDATE sponsors SET status = 'active', subscription_id = $1,
       ends_at = $3, event_at = $4, tier = $5,
       customer_id = COALESCE($6, customer_id),
       activated_at = CASE WHEN status = 'active'
         THEN activated_at ELSE now() END
     WHERE (
         subscription_id = $1
         OR (id = $2 AND (subscription_id IS NULL OR status <> 'active'))
       )
       AND (event_at IS NULL OR event_at <= $4)`,
    [subscriptionId, sponsorId, endsAt, at, tier, customerId]
  );
  return rowCount ?? 0;
}
