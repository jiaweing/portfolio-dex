import type { SponsorTier } from "@/lib/sponsor-tiers";

/* A tiny drawing of the page each tier's ad shows on, with the ad marked in
   solid ink: the bar across the top of a page, the card on the home page,
   the line at the top of a blog post, the name in the home page's sponsor
   list. Plain boxes, styled in
   tier-cards.css. */

const LABELS: Record<SponsorTier, string> = {
  header: "A page with the ad as a bar across its top",
  home: "The home page with the ad as a card under the intro",
  post: "A blog post with the ad as a line under its title",
  list: "The home page with the ad as a name in the sponsor list under the intro",
};

function Line({ width }: { width: string }) {
  return <span className="dg-line" style={{ width }} />;
}

/** The ad itself: a site icon and a name, in miniature */
function Mark({ className }: { className: string }) {
  return (
    <span className={`dg-mark ${className}`}>
      <span className="dg-mark-icon" />
      <span className="dg-mark-name" />
    </span>
  );
}

function BarPage() {
  return (
    <>
      <Mark className="dg-bar" />
      <span className="dg-column">
        <span className="dg-row">
          <span className="dg-dot" />
          <Line width="38%" />
        </span>
        <Line width="100%" />
        <Line width="82%" />
        <Line width="64%" />
      </span>
    </>
  );
}

function HomePage() {
  return (
    <span className="dg-column">
      <span className="dg-row">
        <span className="dg-dot" />
        <Line width="38%" />
      </span>
      <Line width="88%" />
      <Mark className="dg-card" />
      <span className="dg-row">
        <span className="dg-tile" />
        <span className="dg-tile" />
        <span className="dg-tile" />
      </span>
    </span>
  );
}

function ListPage() {
  return (
    <span className="dg-column">
      <span className="dg-row">
        <span className="dg-dot" />
        <Line width="38%" />
      </span>
      <Line width="88%" />
      <span className="dg-row">
        <Mark className="dg-name" />
        <Line width="20%" />
        <Line width="16%" />
        <Line width="12%" />
      </span>
      <span className="dg-row">
        <span className="dg-tile" />
        <span className="dg-tile" />
        <span className="dg-tile" />
      </span>
    </span>
  );
}

function PostPage() {
  return (
    <span className="dg-column">
      <span className="dg-title" />
      <Mark className="dg-strip" />
      <Line width="100%" />
      <Line width="92%" />
      <Line width="70%" />
    </span>
  );
}

export function TierDiagram({ tier }: { tier: SponsorTier }) {
  return (
    <span
      aria-label={LABELS[tier]}
      className="tier-diagram metal-well"
      data-tier={tier}
      role="img"
    >
      {tier === "header" ? <BarPage /> : null}
      {tier === "home" ? <HomePage /> : null}
      {tier === "post" ? <PostPage /> : null}
      {tier === "list" ? <ListPage /> : null}
    </span>
  );
}
