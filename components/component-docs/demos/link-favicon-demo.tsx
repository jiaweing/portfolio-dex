import { linkTarget } from "@/lib/links";
import {
  externalLinkHost,
  LinkFavicon,
} from "@/registry/jiaweing/link-favicon/link-favicon";

// Links to these hosts stay on the site, so they get no icon
const OWN_HOSTS = ["jiaweing.com"];

const LEADERBOARD = "https://www.tbench.ai/leaderboard/terminal-bench/2.0";
const ANTHROPIC =
  "https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents";

// The reading list of the post "Agent harnesses", plus the post itself
const SOURCES = [
  { title: "Terminal Bench 2.0 Leaderboard", href: LEADERBOARD },
  { title: "Effective harnesses for long-running agents", href: ANTHROPIC },
  {
    title: "Benchmarks Don't Matter, Until They Do",
    href: "https://forgecode.dev/blog/benchmarks-dont-matter/",
  },
  {
    title: "Harness engineering for coding agent users",
    href: "https://martinfowler.com/articles/harness-engineering.html",
  },
  {
    title: "Agent harnesses",
    href: "https://jiaweing.com/blog/agent-harnesses",
  },
];

const LINK =
  "font-medium text-foreground underline decoration-muted-foreground/40 underline-offset-4 hover:decoration-foreground";

export default function LinkFaviconDemo() {
  return (
    <div className="w-full max-w-md rounded-2xl bg-background p-6 shadow-sm">
      <p className="text-muted-foreground leading-7">
        Look at the{" "}
        <a className={LINK} href={LEADERBOARD} rel="noreferrer" target="_blank">
          <LinkFavicon href={LEADERBOARD} />
          Terminal Bench 2.0 leaderboard
        </a>{" "}
        if you want to know where agent performance comes from.{" "}
        <a className={LINK} href={ANTHROPIC} rel="noreferrer" target="_blank">
          <LinkFavicon href={ANTHROPIC} />
          Anthropic
        </a>{" "}
        has published a lot on this.
      </p>

      <p className="mt-6 font-medium text-muted-foreground text-xs">
        Further reading
      </p>
      <ul className="-mx-3 mt-2 flex flex-col">
        {SOURCES.map((source) => (
          <li key={source.href}>
            <a
              className="flex items-baseline gap-3 rounded-lg px-3 py-2 text-sm transition-colors hover:bg-muted"
              href={source.href}
              {...linkTarget(source.href)}
            >
              <span className="min-w-0 flex-1 truncate font-medium">
                <LinkFavicon href={source.href} ownHosts={OWN_HOSTS} />
                {source.title}
              </span>
              <span className="shrink-0 text-muted-foreground text-xs">
                {externalLinkHost(source.href, OWN_HOSTS) ?? "this site"}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
