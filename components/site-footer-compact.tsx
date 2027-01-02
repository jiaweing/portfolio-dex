"use client";

import { Mail } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { isWrapped2026Path } from "@/components/nav-items";
import { useSponsors } from "@/components/sponsors/sponsor-api";
import { Button } from "@/components/ui/button";
import { siteConfig } from "@/lib/metadata";
import { TelegramPlane } from "./icons/telegram-plane";

/* The small footer that ends every page under 1024px. It is apart from the
   big one (SiteFooter.tsx), so phones never load the big one's calendar. */

// Monochrome logos: black in light mode, white in dark mode
export const socialLinks = [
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

// The pages the phone bottom bar has no room for. Phones have no sidebar,
// so UI, Skills and the brand kit stay here. The guestbook is on the home page.
const MORE_PAGES = [
  { href: "/setup", label: "Setup" },
  { href: "/ui", label: "UI" },
  { href: "/skills", label: "Skills" },
  { href: "/brand", label: "Brand kit" },
  { href: "/contributions", label: "Contributions" },
];

/** Name, tagline and the ways to reach me: the same in both footers */
export function FooterIdentity() {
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
              Buy ad space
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
