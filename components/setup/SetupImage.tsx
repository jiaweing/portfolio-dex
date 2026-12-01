import {
  Armchair,
  BookOpen,
  Camera,
  Cpu,
  Gamepad2,
  Headphones,
  House,
  Keyboard,
  type LucideIcon,
  Monitor,
  Mouse,
  Package,
  Smartphone,
  Tablet,
  Watch,
} from "lucide-react";
import Image from "next/image";
import type { StackItem } from "@/lib/content";
import { splitQuantity } from "@/lib/setup";
import { cn } from "@/lib/utils";

const GEAR_GLYPHS: Record<string, LucideIcon> = {
  Computer: Cpu,
  Monitor,
  Keyboard,
  Mouse,
  Audio: Headphones,
  Camera,
  Furniture: Armchair,
  Tablet,
  Mobile: Smartphone,
  Wearable: Watch,
  "Smart Home": House,
  Gaming: Gamepad2,
  Reading: BookOpen,
};

interface SetupImageProps {
  item: StackItem;
  /** "card" for the grid, "hero" for the item page */
  size?: "card" | "hero";
  priority?: boolean;
  className?: string;
}

/**
 * The picture of one setup item, filling its parent: the cut-out product
 * photo for gear, the app icon for software, and a neutral glyph or letter
 * when no clean official image exists. It never shows a look-alike.
 */
export function SetupImage({
  item,
  size = "card",
  priority = false,
  className,
}: SetupImageProps) {
  const { title } = splitQuantity(item.name);
  const sizes =
    size === "hero"
      ? "(min-width: 1024px) 560px, 90vw"
      : "(min-width: 1280px) 300px, (min-width: 768px) 30vw, 45vw";

  if (item.kind === "gear") {
    if (!item.image) {
      const Glyph = GEAR_GLYPHS[item.category] ?? Package;
      return (
        <div
          className={cn(
            "flex h-full w-full items-center justify-center text-muted-foreground/35",
            className
          )}
        >
          <Glyph
            aria-hidden
            className={size === "hero" ? "size-24" : "size-12"}
            strokeWidth={1.25}
          />
        </div>
      );
    }
    return (
      <div className={cn("relative h-full w-full", className)}>
        <Image
          alt={title}
          className="object-contain"
          fill
          priority={priority}
          sizes={sizes}
          src={item.image}
        />
      </div>
    );
  }

  // Software: the icon sits small in the middle of the card
  const box = size === "hero" ? "w-[34%]" : "w-[38%]";
  if (!item.image) {
    return (
      <div
        className={cn(
          "flex h-full w-full items-center justify-center",
          className
        )}
      >
        <div
          aria-hidden
          className={cn(
            "flex aspect-square items-center justify-center rounded-[22%] bg-muted font-medium text-muted-foreground",
            box,
            size === "hero" ? "text-6xl" : "text-3xl"
          )}
        >
          {title.charAt(0).toUpperCase()}
        </div>
      </div>
    );
  }
  return (
    <div
      className={cn(
        "flex h-full w-full items-center justify-center",
        className
      )}
    >
      <div className={cn("relative aspect-square", box)}>
        <Image
          alt={`${title} icon`}
          className={cn(
            "object-contain",
            item.imageTone === "dark" && "dark:invert",
            item.imageTone === "light" && "invert dark:invert-0"
          )}
          fill
          priority={priority}
          sizes={size === "hero" ? "240px" : "128px"}
          src={item.image}
          unoptimized={item.image.endsWith(".svg")}
        />
      </div>
    </div>
  );
}
