import Link from "next/link";
import { SetupImage } from "@/components/setup/SetupImage";
import type { StackItem } from "@/lib/content";
import { splitQuantity } from "@/lib/setup";

interface SetupCardProps {
  item: StackItem;
  priority?: boolean;
}

export function SetupCard({ item, priority = false }: SetupCardProps) {
  const { title, quantity } = splitQuantity(item.name);
  const eyebrow = [item.brand, item.category].filter(Boolean).join(" · ");

  return (
    <Link
      className="setup-card group flex h-full flex-col p-3 outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-4"
      href={`/setup/${item.slug}`}
    >
      <div className="setup-media aspect-square w-full p-3 sm:p-6">
        <SetupImage className="setup-lift" item={item} priority={priority} />
      </div>
      <div className="flex flex-1 flex-col gap-0.5 px-1 pt-2 pb-1 sm:px-2 sm:pb-2">
        <p className="truncate text-[11px] text-muted-foreground sm:text-xs">
          {eyebrow}
        </p>
        <h3 className="font-medium text-[13px] text-foreground leading-snug sm:text-sm">
          {title}
          {quantity > 1 && (
            <span className="ml-1.5 font-normal text-muted-foreground">
              ×{quantity}
            </span>
          )}
        </h3>
        <p className="line-clamp-2 text-[12px] text-muted-foreground leading-snug sm:text-[13px]">
          {item.description}
        </p>
      </div>
    </Link>
  );
}
