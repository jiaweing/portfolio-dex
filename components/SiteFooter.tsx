"use client";

import { Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import type { Activity } from "@/components/contribution-graph/types";
import { EffectPicker } from "@/components/EffectPicker";
import {
  GitHubContributions,
  GitHubContributionsFallback,
} from "@/components/github-contributions";
import { isWrapped2026Path } from "@/components/nav-items";
import { useSponsors } from "@/components/sponsors/sponsor-api";
import { Button } from "@/components/ui/button";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  TravelTooltip,
  TravelTrigger,
  useTravelTooltip,
} from "@/components/ui/travel-tooltip";
import { siteConfig } from "@/lib/metadata";
import { TelegramPlane } from "./icons/telegram-plane";

// Monochrome logos: black in light mode, white in dark mode
const socialLinks = [
  {
    name: "GitHub",
    href: siteConfig.links.github,
    icon: "/logos/github_light.svg",
  },
  {
    name: "LinkedIn",
    href: "https://linkedin.com/in/jiaweing",
    icon: "/logos/linkedin.svg",
  },
  {
    name: "X/Twitter",
    href: siteConfig.links.twitter,
    icon: "/logos/x.svg",
    sizeClass: "h-3 w-3",
  },
];

// The pages the phone bottom bar has no room for
const MORE_PAGES = [
  { href: "/setup", label: "Setup" },
  { href: "/ui", label: "UI" },
  { href: "/skills", label: "Skills" },
  { href: "/#guestbook", label: "Guestbook" },
  { href: "/brand", label: "Brand kit" },
  { href: "/contributions", label: "Contributions" },
];

/** Name, tagline and the ways to reach me: the same in both footers */
function FooterIdentity() {
  return (
    <div className="space-y-2">
      <p className="font-medium text-sm" data-site-chrome="footer-name">
        {siteConfig.name}
      </p>
      <p
        className="text-muted-foreground text-xs"
        data-site-chrome="footer-tagline"
      >
        founder, designer & engineer in Singapore
      </p>
      <div
        className="mt-3 flex items-center gap-2"
        data-site-chrome="footer-contact-row"
      >
        <Button
          className="normal-case"
          data-site-chrome="footer-contact"
          nativeButton={false}
          render={
            <a
              href="https://www.notion.so/jiaweing/4d94f7ab64b9464d93aa24902719d3d3?pvs=106"
              rel="noopener noreferrer"
              target="_blank"
            />
          }
          size="sm"
        >
          contact me
        </Button>
        <a
          aria-label="Email"
          className="text-muted-foreground opacity-60 transition-all hover:opacity-100"
          href="mailto:hey@jiaweing.com"
        >
          <Mail className="h-4 w-4" />
        </a>
        <a
          aria-label="Telegram"
          className="text-muted-foreground opacity-60 transition-all hover:text-[#229ED9] hover:opacity-100"
          href="https://t.me/jiaweihq"
          rel="noopener noreferrer"
          target="_blank"
        >
          <TelegramPlane className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}

/** Phones and iPads have no footer under the page, so each page closes with
    this one: the same contact row, plus the pages the bottom bar leaves out */
export function SiteFooterCompact() {
  const pathname = usePathname();
  const { data: sponsors } = useSponsors();
  // 2026 Wrapped is a full-bleed page with its own ending
  if (isWrapped2026Path(pathname)) return null;

  return (
    <footer
      className="relative z-10 bg-muted/10 px-6 pt-10 pb-12 lg:hidden"
      data-site-chrome="footer"
    >
      <div className="mx-auto flex max-w-2xl flex-col gap-7">
        <FooterIdentity />
        <nav aria-label="More pages" className="flex flex-wrap gap-2">
          {MORE_PAGES.map((page) => (
            <Button
              className="normal-case"
              key={page.href}
              nativeButton={false}
              render={<Link href={page.href} />}
              size="sm"
              variant="secondary"
            >
              {page.label}
            </Button>
          ))}
          {/* Only while checkout is on: the page is hidden otherwise */}
          {sponsors?.accepting ? (
            <Button
              className="normal-case"
              nativeButton={false}
              render={<Link href="/sponsor" />}
              size="sm"
              variant="secondary"
            >
              Sponsor
            </Button>
          ) : null}
        </nav>
        <div
          className="flex items-center gap-3"
          data-site-chrome="footer-social"
        >
          {socialLinks.map((s) => (
            <Link
              aria-label={s.name}
              href={s.href}
              key={s.name}
              rel="noopener noreferrer"
              target="_blank"
            >
              <Image
                alt=""
                className={`opacity-60 ${s.sizeClass ?? "h-4 w-4"} brightness-0 dark:invert`}
                height={16}
                src={s.icon}
                width={16}
              />
            </Link>
          ))}
        </div>
        <p className="text-muted-foreground text-xs">
          © {new Date().getFullYear()} Jia Wei Ng. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

export function SiteFooter({
  contributions,
}: {
  contributions: Promise<Activity[]>;
}) {
  const socialTip = useTravelTooltip();
  const { data: sponsors } = useSponsors();
  return (
    <footer
      className="fixed right-0 bottom-0 left-0 z-0 hidden h-[560px] w-full flex-col justify-between overflow-hidden bg-muted/10 lg:flex"
      data-site-chrome="footer"
    >
      <div className="relative z-10 mx-auto flex w-full max-w-2xl flex-col px-4 pt-8">
        <div className="flex items-start justify-between">
          <FooterIdentity />
          <div
            className="flex items-center gap-3"
            data-site-chrome="footer-social"
          >
            {socialLinks.map((s) => (
              <TravelTrigger
                handle={socialTip}
                key={s.name}
                label={s.name}
                render={
                  <Link href={s.href} rel="noopener noreferrer" target="_blank">
                    <Image
                      alt={s.name}
                      className={`opacity-60 grayscale transition-all hover:opacity-100 hover:grayscale-0 ${s.sizeClass ?? "h-4 w-4"} brightness-0 dark:brightness-0 dark:invert`}
                      height={16}
                      src={s.icon}
                      width={16}
                    />
                  </Link>
                }
              />
            ))}
            <TravelTooltip handle={socialTip} />
          </div>
        </div>

        <div
          className="mt-6 flex items-center justify-between pt-3"
          data-site-chrome="footer-meta"
        >
          <p className="text-muted-foreground text-xs">
            © {new Date().getFullYear()} Jia Wei Ng. All rights reserved.
          </p>
          <div className="flex items-center gap-3">
            <Link
              className="text-muted-foreground text-xs transition-colors hover:text-foreground"
              href="/ui"
            >
              UI
            </Link>
            <Link
              className="text-muted-foreground text-xs transition-colors hover:text-foreground"
              href="/skills"
            >
              Skills
            </Link>
            {/* Only while checkout is on: the page is hidden otherwise */}
            {sponsors?.accepting ? (
              <Link
                className="text-muted-foreground text-xs transition-colors hover:text-foreground"
                href="/sponsor"
              >
                Sponsor
              </Link>
            ) : null}
            <Link
              className="whitespace-nowrap text-muted-foreground text-xs transition-colors hover:text-foreground"
              href="/brand"
            >
              Brand kit
            </Link>
            <EffectPicker />
            <p className="text-muted-foreground text-xs">
              Designed &amp; built with{" "}
              <span className="relative inline-flex items-center justify-center transition-transform hover:scale-150">
                <span className="absolute animate-ping text-red-400 opacity-75">
                  ♥
                </span>
                <span className="absolute animate-ping text-red-400 opacity-40 [animation-delay:600ms] [animation-duration:1.5s]">
                  ♥
                </span>
                <span className="relative text-red-400">♥</span>
              </span>{" "}
              by Jia Wei
            </p>
          </div>
        </div>
      </div>

      <div
        className="relative z-10 mx-auto w-full max-w-2xl px-2"
        data-site-chrome="footer-graph"
      >
        <TooltipProvider delay={0}>
          <Suspense fallback={<GitHubContributionsFallback />}>
            <GitHubContributions
              allYearsHref="/contributions"
              blockMargin={3}
              blockSize={9}
              className="text-xs"
              contributions={contributions}
              githubProfileUrl={siteConfig.links.github}
            />
          </Suspense>
        </TooltipProvider>
      </div>

      <div className="relative z-10 w-full overflow-hidden px-3 pb-4">
        <p
          className="select-none bg-gradient-to-r from-foreground/[0.12] via-foreground/[0.06] to-foreground/[0.02] bg-clip-text text-center font-bold text-transparent leading-none tracking-tight dark:from-foreground/[0.10] dark:via-foreground/[0.05] dark:to-transparent"
          data-site-chrome="footer-wordmark"
          style={{ fontSize: "11vw" }}
        >
          jiawei
        </p>
      </div>
    </footer>
  );
}
