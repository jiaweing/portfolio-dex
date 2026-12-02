import { randomBytes, randomUUID } from "node:crypto";
import type { Pool } from "pg";
import { getDb, hashToken } from "@/lib/guestbook";
import {
  type AdInput,
  SPONSOR_OFFER,
  type Sponsor,
  type SponsorState,
  type SponsorStatus,
} from "@/lib/sponsor-config";

/* Sponsors live in Postgres, next to the guestbook. A sponsor writes their
   ad first (a pending row), then pays on Polar. Polar's webhook turns the
   row on, and off again when the subscription ends. Each row carries a hash
   of the edit token handed to its author, so only they can change the ad.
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
  status: SponsorStatus;
  ends_at: Date | null;
}

const COLUMNS = "id, name, url, tagline, status, ends_at";

const toSponsor = (row: SponsorRow): Sponsor => ({
  id: row.id,
  name: row.name,
  url: row.url,
  tagline: row.tagline,
});

const toState = (row: SponsorRow): SponsorState => ({
  sponsor: toSponsor(row),
  status: row.status,
  endsAt: row.ends_at?.toISOString() ?? null,
});

/** The ads on the site now, longest running first */
export async function listSponsors(db: Pool): Promise<Sponsor[]> {
  const { rows } = await db.query<SponsorRow>(
    `SELECT ${COLUMNS} FROM sponsors WHERE status = 'active'
     ORDER BY activated_at, id`
  );
  return rows.map(toSponsor);
}

export const openSlots = (taken: number) =>
  Math.max(0, SPONSOR_OFFER.slots - taken);

/** The "jiaweing.com Sponsor" product in Polar and its checkout link. Both
    are public; the two variables point a test build at Polar's sandbox. */
export const polarSponsor = () => ({
  productId:
    process.env.POLAR_SPONSOR_PRODUCT_ID ||
    "5a16d553-ac76-4308-bc74-175834addd1f",
  checkoutLink:
    process.env.POLAR_SPONSOR_CHECKOUT_URL ||
    "https://buy.polar.sh/polar_cl_HlJ4Mof6WffsovssW8lC35TNVcMnhSjzixPDS0xtxsQ",
  /** The signing secret of the webhook endpoint; only the server has it */
  webhookSecret: process.env.POLAR_WEBHOOK_SECRET ?? "",
});

/** True when a payment can put an ad up. Without storage or the webhook
    secret a sponsor would pay and nothing would show, so the form stays shut. */
export const sponsoringOpen = () =>
  Boolean(process.env.DATABASE_URL && polarSponsor().webhookSecret);

/** Where a sponsor pays: the checkout link, carrying the ad's id so the
    webhook knows which ad the payment is for */
export function checkoutUrl(sponsorId: string) {
  const url = new URL(polarSponsor().checkoutLink);
  url.searchParams.set("reference_id", sponsorId);
  return url.toString();
}

/** Saves an ad that waits for its payment. The token is shown once. */
export async function createPending(db: Pool, ad: AdInput) {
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
    `INSERT INTO sponsors (id, name, url, tagline, token_hash)
     VALUES ($1, $2, $3, $4, $5)`,
    [id, ad.name, ad.url, ad.tagline, hashToken(token)]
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

/** Rewrites an ad, live at once. Null when the token is not its author's. */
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
  const { subscriptionId, live, endsAt, at } = change;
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
  // subscription already keeps that ad on the site. The time check applies
  // to every subscription: a late copy of an old subscription's event must
  // not put an ad back up after a newer subscription has ended.
  const { rowCount } = await db.query(
    `UPDATE sponsors SET status = 'active', subscription_id = $1,
       ends_at = $3, event_at = $4,
       activated_at = CASE WHEN status = 'active'
         THEN activated_at ELSE now() END
     WHERE (
         subscription_id = $1
         OR (id = $2 AND (subscription_id IS NULL OR status <> 'active'))
       )
       AND (event_at IS NULL OR event_at <= $4)`,
    [subscriptionId, sponsorId, endsAt, at]
  );
  return rowCount ?? 0;
}
