import { notFound } from "next/navigation";
import { TierCards } from "@/app/sponsor/tier-cards";
import { TierTable } from "@/app/sponsor/tier-table";
import { SiteStatsNotes } from "@/components/site-stats-notes";
import { SponsorCheckout } from "@/components/sponsors/sponsor-checkout";
import { SponsorsSection } from "@/components/sponsors/sponsor-slots";
import { StatRow } from "@/components/stat-row";
import { FadeIn } from "@/components/ui/fade-in";
import { getBlogPosts } from "@/lib/content";
import { dynamicOgImage, generateMetadata } from "@/lib/metadata";
import { getSiteStats } from "@/lib/plausible";
import { shortCount } from "@/lib/site-stats-format";
import { SPONSOR_OFFER } from "@/lib/sponsor-config";
import { TIER_OFFERS } from "@/lib/sponsor-tiers";
import { sponsoringOpen } from "@/lib/sponsors";

// Rebuilt hourly, like the landing page, so the visitor numbers stay current
export const revalidate = 3600;

const CHEAPEST = Math.min(
  ...Object.values(TIER_OFFERS).map((offer) => offer.priceUsd)
);
const FROM = `from $${CHEAPEST}`;
const {
  header: PLATINUM,
  home: GOLD,
  post: SILVER,
  list: BRONZE,
} = TIER_OFFERS;

export const metadata = generateMetadata({
  title: "Sponsor",
  description: `Sponsor jiaweing.com as ${PLATINUM.name}, ${GOLD.name}, ${SILVER.name} or ${BRONZE.name}: a bar on every page, a card on the home page, a spot at the top of every blog post or your name on the home page, ${FROM} a month. Self checkout, live in seconds.`,
  url: "/sponsor",
  image: dynamicOgImage({
    title: "Sponsor this site",
    subtitle: `${PLATINUM.name}, ${GOLD.name}, ${SILVER.name} and ${BRONZE.name}, ${FROM} a month`,
  }),
});

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="mt-14">
      <h2 className="mb-4 font-semibold">{title}</h2>
      {children}
    </section>
  );
}

export default async function SponsorPage() {
  // Hidden until checkout is switched on (lib/sponsors.ts sponsoringOpen):
  // a rate card with no way to book is a dead end
  if (!sponsoringOpen()) {
    notFound();
  }
  const [stats, posts] = await Promise.all([getSiteStats(), getBlogPosts()]);
  const perMonth = (yearly: number) => shortCount(yearly / 12);
  const fromGoogle = Math.round((stats.google / stats.visitors) * 100);

  const numbers = [
    { value: perMonth(stats.visitors), label: "visitors a month" },
    { value: perMonth(stats.pageviews), label: "pageviews a month" },
    { value: shortCount(stats.visitors), label: "visitors in a year" },
    { value: String(posts.length), label: "posts to read" },
  ];

  const included = [
    "Your name, tagline, link and site icon, in the places your tier covers.",
    `${GOLD.name} and ${SILVER.name} sponsors share the sponsor line at the top of every blog post, all ${posts.length} of them. Each page view shows one, picked with odds by tier price, so a ${GOLD.name} sponsor shows there more often than a ${SILVER.name} one. The ${PLATINUM.name} bar already runs above every post.`,
    "Change your ad whenever you like. The site shows the new one at once.",
    "Clicks on your ad are counted, without any personal data. Email me for your numbers any time.",
  ];

  const terms = [
    "Charged monthly through Stripe, which handles the payment and invoices.",
    "Cancel any time. The ad stays up until the end of the month you paid for.",
    "To change tier, email me and I'll move your subscription over. The ad keeps running in between.",
    "No adult, gambling or misleading ads. I can take down an ad that doesn't fit the site, and you get that month back.",
    "Links are marked as sponsored, the way search engines ask for paid links.",
  ];

  return (
    <FadeIn>
      <div className="pb-10 text-sm leading-relaxed">
        <h1 className="font-semibold text-base">sponsor this site</h1>
        <p className="mt-3 text-muted-foreground">
          Put your product next to my writing on AI, startups and building
          software. One flat price, no calls and no back and forth: write your
          ad, pay, and it is on the site seconds later.
        </p>

        {/* Who backs the site comes first */}
        <SponsorsSection className="mt-14" invite={false} />

        <Section title="the numbers">
          <StatRow items={numbers} />
          <SiteStatsNotes stats={stats} />
          <p className="mt-2 text-muted-foreground text-xs">
            From the site's own Plausible analytics, {stats.label}. Monthly
            figures are that year divided by twelve.
            {fromGoogle > 0
              ? ` About ${fromGoogle}% of visitors arrive from a Google search.`
              : ""}
          </p>
        </Section>

        <Section title="tiers">
          <p className="mb-5 text-muted-foreground">
            Each tier is a place on the site. The higher the tier, the bigger
            the spot and the fewer sponsors share it.
          </p>
          <TierCards stats={stats} />
          <h3 className="mt-12 mb-2 font-semibold">side by side</h3>
          <TierTable stats={stats} />
        </Section>

        <Section title="what you get">
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground marker:text-border">
            {included.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Section>

        <section className="mt-14 scroll-mt-24" id="book">
          <h2 className="mb-4 font-semibold">book a spot</h2>
          <SponsorCheckout />
        </section>

        <Section title="the fine print">
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground marker:text-border">
            {terms.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
          <p className="mt-4 text-muted-foreground">
            Questions, or something bigger in mind? Email{" "}
            <a
              className="text-foreground underline decoration-border underline-offset-4 hover:decoration-foreground"
              href={`mailto:${SPONSOR_OFFER.contactEmail}`}
            >
              {SPONSOR_OFFER.contactEmail}
            </a>
            .
          </p>
        </Section>
      </div>
    </FadeIn>
  );
}
