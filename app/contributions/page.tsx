import { ContributionsBanner } from "@/components/ContributionsBanner";
import { getCachedContributions } from "@/lib/get-cached-contributions";
import { dynamicOgImage, generateMetadata } from "@/lib/metadata";

export const metadata = generateMetadata({
  title: "GitHub Contributions",
  description: "A full view of my GitHub contribution history.",
  url: "/contributions",
  image: dynamicOgImage({
    title: "GitHub Contributions",
    subtitle: "A full view of my GitHub contribution history.",
  }),
});

export default function ContributionsPage() {
  const contributions = getCachedContributions("jiaweing", "all");

  return (
    <div>
      {/* Says what the wall of squares is, so the page does not open on a
          drawing with no words */}
      <header className="relative z-10 space-y-2 pb-8">
        <h1 className="font-medium text-3xl tracking-tight">
          GitHub contributions
        </h1>
        <p className="text-muted-foreground text-sm">
          Every year of my activity on{" "}
          <a
            className="link-underline text-foreground"
            href="https://github.com/jiaweing"
            rel="noopener"
            target="_blank"
          >
            GitHub
          </a>
          , newest first. Each square is one day.
        </p>
      </header>
      <ContributionsBanner contributions={contributions} fullPage />
    </div>
  );
}
