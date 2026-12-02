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

// Rebuilt hourly, like the landing page, so the visitor numbers stay current
export const revalidate = 3600;

const PRICE = `$${SPONSOR_OFFER.priceUsd}`;

export const metadata = generateMetadata({
  title: "Sponsor",
  description: `Put your product on jiaweing.com: the home page and every blog post, ${PRICE} a month. Self checkout, live in seconds.`,
  url: "/sponsor",
  image: dynamicOgImage({
    title: "Sponsor this site",
    subtitle: `${PRICE} a month, live in seconds`,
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
    "Your name, tagline, link and site icon in the sponsors section of the home page.",
    `The sponsor slot under every blog post, all ${posts.length} of them. With several sponsors, each page view shows one picked at random, so everyone gets an even share.`,
    `At most ${SPONSOR_OFFER.slots} sponsors at a time.`,
    "Change your ad whenever you like. The site shows the new one at once.",
  ];

  const terms = [
    `${PRICE} a month, charged by Polar, which handles the payment, tax and invoices.`,
    "Cancel any time. The ad stays up until the end of the month you paid for.",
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

        <Section title="what you get">
          <ul className="list-disc space-y-2 pl-5 text-muted-foreground marker:text-border">
            {included.map((line) => (
              <li key={line}>{line}</li>
            ))}
          </ul>
        </Section>

        <Section title={`book a slot, ${PRICE} a month`}>
          <SponsorCheckout />
        </Section>

        <SponsorsSection className="mt-14" invite={false} />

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
