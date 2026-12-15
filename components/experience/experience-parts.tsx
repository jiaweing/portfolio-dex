import Link from "next/link";
import type { ReactNode } from "react";
import { Favicon, type FaviconInvert } from "@/components/ui/Favicon";
import { isThirdParty } from "@/lib/links";
import { cn } from "@/lib/utils";

// The pieces every entry on the experience lists and achievement cards shares.

export interface ExperienceItemType {
  title: string;
  organization: string;
  url: string;
  description: string;
  invertFavicon?: FaviconInvert;
  hideFavicon?: boolean;
  image?: string;
  invertImage?: "light" | "dark" | "always";
}

/** The entry's image, or the favicon of its site when it has none, small
    enough to sit in the line beside the name */
export function ExperienceLogo({ item }: { item: ExperienceItemType }) {
  return (
    <span className="flex size-[18px] shrink-0 items-center justify-center">
      {item.image ? (
        // biome-ignore lint/performance/noImgElement: logos keep their own aspect ratio inside the square
        // biome-ignore lint/correctness/useImageSize: sized by the square around it
        <img
          alt=""
          className={cn(
            "size-full rounded-[4px] object-contain",
            item.invertImage === "dark" && "dark:invert",
            item.invertImage === "light" && "invert dark:invert-0",
            item.invertImage === "always" && "invert"
          )}
          decoding="async"
          loading="lazy"
          src={item.image}
        />
      ) : (
        <Favicon
          className="size-full rounded-[4px] text-[10px]"
          fallback={item.organization.charAt(0)}
          hide={item.hideFavicon}
          invert={item.invertFavicon}
          url={item.url}
        />
      )}
    </span>
  );
}

export function ExperienceName({ item }: { item: ExperienceItemType }) {
  return (
    <span className="min-w-0 font-medium text-foreground underline-offset-4 group-hover:underline group-hover:decoration-foreground/30">
      {item.organization}
    </span>
  );
}

export function ExperienceDescription({
  item,
  className,
}: {
  item: ExperienceItemType;
  className?: string;
}) {
  return item.description ? (
    <p className={cn("text-muted-foreground", className)}>{item.description}</p>
  ) : null;
}

/** Links to the entry's site, in a new tab only when it is third party */
export function ExperienceLink({
  url,
  className,
  children,
}: {
  url: string;
  className: string;
  children: ReactNode;
}) {
  return (
    <Link
      className={className}
      href={url}
      target={isThirdParty(url) ? "_blank" : "_self"}
    >
      {children}
    </Link>
  );
}
