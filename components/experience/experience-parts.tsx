import Link from "next/link";
import type { ReactNode } from "react";
import { Favicon, type FaviconInvert } from "@/components/ui/Favicon";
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

/** The entry's image, or the favicon of its site when it has none */
export function ExperienceLogo({ item }: { item: ExperienceItemType }) {
  return (
    <div className="h-10 w-10 shrink-0">
      {item.image ? (
        <div className="h-full w-full p-1.5">
          {/* biome-ignore lint/performance/noImgElement: logos keep their own aspect ratio inside the square */}
          {/* biome-ignore lint/correctness/useImageSize: sized by the square around it */}
          <img
            alt={item.organization}
            className={cn(
              "h-full w-full rounded-sm object-contain",
              item.invertImage === "dark" && "dark:invert",
              item.invertImage === "light" && "invert dark:invert-0",
              item.invertImage === "always" && "invert"
            )}
            decoding="async"
            loading="lazy"
            src={item.image}
          />
        </div>
      ) : (
        <div className="h-full w-full rounded-sm p-1.5">
          <Favicon
            className="h-full w-full text-sm"
            fallback={item.organization.charAt(0)}
            hide={item.hideFavicon}
            invert={item.invertFavicon}
            url={item.url}
          />
        </div>
      )}
    </div>
  );
}

export function ExperienceName({ item }: { item: ExperienceItemType }) {
  return (
    <span className="font-medium leading-relaxed dark:text-white">
      {item.organization}
    </span>
  );
}

export function ExperienceDescription({ item }: { item: ExperienceItemType }) {
  return item.description ? (
    <span className="text-muted-foreground/80 text-sm leading-relaxed dark:text-muted-foreground/70">
      {item.description}
    </span>
  ) : null;
}

/** Links to the entry's site, in a new tab when it is external */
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
      target={url.startsWith("http") ? "_blank" : "_self"}
    >
      {children}
    </Link>
  );
}
