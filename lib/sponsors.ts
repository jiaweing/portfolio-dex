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

/* Sponsors live in Postgres, next to the guestbook. A sponsor writes their
   ad and picks a tier first (a pending row), then pays on Polar. Polar's
   webhook turns the row on, at the tier of the product that was paid for,
   and off again when the subscription ends. Each row carries a hash of the
   edit token handed to its author, so only they can change the ad.
   Server only. */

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
}

const COLUMNS = "id, name, url, tagline, tier, status, ends_at";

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

interface TierProduct {
  productId: string;
  checkoutLink: string;
}

/** Each tier's product in production Polar and its checkout link. All of
    them are public. */
const PRODUCTION_TIERS: Record<SponsorTier, TierProduct> = {
  header: {
    productId: "4a900fd9-0a57-4855-baad-fc20aae2ae23",
    checkoutLink:
      "https://buy.polar.sh/polar_cl_M5NUv45AnkdSFztzQln7usG3qaXgskW3JcBdB0fweI0",
  },
  home: {
    productId: "d0b62ff4-899d-46a5-914f-c42febc9f0f8",
    checkoutLink:
      "https://buy.polar.sh/polar_cl_vdnpdFOQrnmx3nxUQ3iovfnidBB0WDXfDz5l11Vpyfw",
  },
  post: {
    productId: "5a16d553-ac76-4308-bc74-175834addd1f",
    checkoutLink:
      "https://buy.polar.sh/polar_cl_HlJ4Mof6WffsovssW8lC35TNVcMnhSjzixPDS0xtxsQ",
  },
  list: {
    productId: "7d8fc368-51a5-4f1b-a39c-224de938fa8a",
    checkoutLink:
      "https://buy.polar.sh/polar_cl_qIV8F0Ni5A3E0bnr5M18AWVsFnmn894jxEABD1TibfY",
  },
};

function isTierProduct(value: unknown): value is TierProduct {
  if (typeof value !== "object" || value === null) {
    return false;
  }
  const { productId, checkoutLink } = value as Record<string, unknown>;
  return (
    typeof productId === "string" &&
    productId !== "" &&
    typeof checkoutLink === "string" &&
    URL.canParse(checkoutLink)
  );
}

/** The override as written, or null when it is not JSON or misses a tier */
function readTierOverride(
  raw: string
): Record<SponsorTier, TierProduct> | null {
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return null;
  }
  if (typeof parsed !== "object" || parsed === null) {
    return null;
  }
  const tiers = parsed as Record<string, unknown>;
  return SPONSOR_TIERS.every((tier) => isTierProduct(tiers[tier]))
    ? (tiers as Record<SponsorTier, TierProduct>)
    : null;
}

let warnedOverride = false;

/** POLAR_SPONSOR_TIERS (JSON in the same shape) points a test build at
    Polar's sandbox, and has to name every tier. One that is malformed or
    misses a tier gives no products at all, never production's: a test build
    must not be able to send its payments to live Polar. Null shuts
    sponsoring. */
function tierProducts(): Record<SponsorTier, TierProduct> | null {
  const raw = process.env.POLAR_SPONSOR_TIERS;
  if (!raw) {
    return PRODUCTION_TIERS;
  }
  const override = readTierOverride(raw);
  if (!(override || warnedOverride)) {
    warnedOverride = true;
    console.warn(
      `[sponsors] POLAR_SPONSOR_TIERS needs a productId and a checkoutLink for each of ${SPONSOR_TIERS.join(", ")}; sponsoring stays shut`
    );
  }
  return override;
}

/** The tier a Polar product pays for, or null for any other product */
export function tierOfProduct(productId: string): SponsorTier | null {
  const products = tierProducts();
  if (!products) {
    return null;
  }
  return (
    SPONSOR_TIERS.find((tier) => products[tier].productId === productId) ?? null
  );
}

/** The signing secret of the webhook endpoint; only the server has it */
export const webhookSecret = () => process.env.POLAR_WEBHOOK_SECRET ?? "";

/** The owner's switch for checkout. Off unless SPONSOR_CHECKOUT_ENABLED is
    exactly "true", so a missing or mistyped value keeps checkout shut. While
    it is off, no new checkout starts and saved ads show no pay link; ads,
    the webhook and the products are left as they are. */
export const checkoutEnabled = () =>
  process.env.SPONSOR_CHECKOUT_ENABLED === "true";

/** True when a payment can put an ad up. Without storage, the webhook
    secret or the tier products a sponsor would pay and nothing would show,
    so the form stays shut. The owner's switch above can shut it too. */
export const sponsoringOpen = () =>
  checkoutEnabled() &&
  Boolean(process.env.DATABASE_URL && webhookSecret() && tierProducts());

/** Where a sponsor pays: the tier's checkout link, carrying the ad's id so
    the webhook knows which ad the payment is for. Null while sponsoring is
    shut for want of products; `sponsoringOpen` is false then too. */
export function checkoutUrl(sponsor: Pick<Sponsor, "id" | "tier">) {
  const products = tierProducts();
  if (!products) {
    return null;
  }
  const url = new URL(products[sponsor.tier].checkoutLink);
  url.searchParams.set("reference_id", sponsor.id);
  return url.toString();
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
export async function getSponsorState(db: Pool, id: string, token: string) {
  if (!(isSponsorId(id) && token)) {
    return null;
  }
  const { rows } = await db.query<SponsorRow>(
    `SELECT ${COLUMNS} FROM sponsors WHERE id = $1 AND token_hash = $2`,
    [id, hashToken(token)]
  );
  return rows[0] ? toState(rows[0]) : null;
}

/** Rewrites an ad, live at once. Null when the token is not its author's.
    The tier stays: it follows what is paid for. */
export async function updateAd(
  db: Pool,
  id: string,
  token: string,
  ad: AdInput
) {
  if (!(isSponsorId(id) && token)) {
    return null;
  }
  const { rows } = await db.query<SponsorRow>(
    `UPDATE sponsors SET name = $3, url = $4, tagline = $5
     WHERE id = $1 AND token_hash = $2
     RETURNING ${COLUMNS}`,
    [id, hashToken(token), ad.name, ad.url, ad.tagline]
  );
  return rows[0] ? toState(rows[0]) : null;
}

/** What a Polar subscription event says about one sponsorship */
export interface SubscriptionChange {
  /** The sponsor id the checkout carried, when it carried one */
  sponsorId: string | null;
  subscriptionId: string;
  /** The tier of the product the subscription pays for */
  tier: SponsorTier;
  /** True while the subscription pays for the slot */
  live: boolean;
  /** When a cancelled subscription stops, if that is known */
  endsAt: Date | null;
  /** When Polar raised the event; an older one never undoes a newer one */
  at: Date;
}

/** Turns an ad on or off to match its subscription. Answers how many rows
    changed: 0 means the event was not about a sponsor here, or was stale. */
export async function applySubscription(db: Pool, change: SubscriptionChange) {
  const { subscriptionId, live, endsAt, at, tier } = change;
  if (!live) {
    const { rowCount } = await db.query(
      `UPDATE sponsors SET status = 'ended', ends_at = COALESCE($2, ends_at),
         event_at = $3
       WHERE subscription_id = $1 AND (event_at IS NULL OR event_at <= $3)`,
      [subscriptionId, endsAt, at]
    );
    return rowCount ?? 0;
  }
  // The id came through a checkout link anyone can edit, so it is only used
  // when it has the shape of one of ours
  const sponsorId = isSponsorId(change.sponsorId) ? change.sponsorId : null;
  // A paid checkout claims the ad it was started for, unless another
  // subscription already keeps that ad on the site. The tier is the one paid
  // for, whatever was picked on the form, and follows a plan change made in
  // Polar. The time check applies to every subscription: a late copy of an
  // old subscription's event must not put an ad back up after a newer
  // subscription has ended.
  const { rowCount } = await db.query(
    `UPDATE sponsors SET status = 'active', subscription_id = $1,
       ends_at = $3, event_at = $4, tier = $5,
       activated_at = CASE WHEN status = 'active'
         THEN activated_at ELSE now() END
     WHERE (
         subscription_id = $1
         OR (id = $2 AND (subscription_id IS NULL OR status <> 'active'))
       )
       AND (event_at IS NULL OR event_at <= $4)`,
    [subscriptionId, sponsorId, endsAt, at, tier]
  );
  return rowCount ?? 0;
}
