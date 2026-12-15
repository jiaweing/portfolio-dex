"use client";

import { motion } from "framer-motion";
import { Plus } from "lucide-react";
import Link from "next/link";
import { isThirdParty } from "@/lib/links";
import { cn } from "@/lib/utils";
import type { WrappedItem } from "@/lib/wrapped-data";
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "../ui/credenza";
import { itemIcon } from "./item-icon";
import { cardTheme } from "./item-theme";

interface BentoCardProps {
  item: WrappedItem;
  className?: string;
  index: number;
}

const MotionLink = motion(Link);

export function BentoCard({ item, className, index }: BentoCardProps) {
  const Icon = itemIcon(item);
  const styles = cardTheme(item.color);

  const CardContent = (
    <div className="relative z-10 flex items-start justify-between">
      <div className="p-2">
        <Icon
          className={cn(
            "h-6 w-6",
            styles.text,
            item.backgroundImage && "text-white"
          )}
        />
      </div>
      {item.stat && (
        <span
          className={cn(
            "font-bold tabular-nums tracking-tighter opacity-20 transition-opacity duration-300 group-hover:opacity-100",
            item.className?.includes("row-span-2") ? "text-5xl" : "text-4xl",
            styles.text,
            item.backgroundImage &&
              "text-white/80 opacity-50 group-hover:opacity-100"
          )}
        >
          {item.stat}
        </span>
      )}
    </div>
  );

  const CardBody = (
    <>
      {item.backgroundImage && (
        <div className="absolute inset-0 z-0">
          <img
            alt={item.title}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            src={item.backgroundImage}
            style={{ objectPosition: item.backgroundPosition || "center" }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />
        </div>
      )}

      {CardContent}

      <div className="relative z-10 mt-4">
        <h3
          className={cn(
            "font-semibold text-xl leading-tight",
            styles.text,
            item.backgroundImage && "text-white"
          )}
        >
          {item.title}
        </h3>
        {item.description && (
          <p
            className={cn(
              "mt-2 text-sm",
              styles.subtext,
              item.backgroundImage && "text-neutral-200/90"
            )}
          >
            {item.description}
          </p>
        )}
      </div>

      {/* Decorative gradient blob */}
      <div
        className={cn(
          "absolute -top-12 -right-12 h-32 w-32 rounded-full opacity-20 blur-3xl transition-all duration-500 group-hover:scale-150",
          item.color ? `bg-${item.color}-500` : "bg-zinc-500"
        )}
      />
    </>
  );

  const containerClasses = cn(
    "group relative flex flex-col justify-between overflow-hidden rounded-3xl border-none p-6 text-left shadow-none ring-0 transition-colors duration-300",
    styles.card,
    item.className,
    className
  );

  if (item.detailList) {
    return (
      <Credenza>
        <CredenzaTrigger asChild>
          <motion.button
            animate={{ opacity: 1, y: 0 }}
            className={containerClasses}
            initial={{ opacity: 0, y: 20 }}
            transition={{ duration: 0.5, delay: index * 0.05 }}
          >
            {CardBody}
          </motion.button>
        </CredenzaTrigger>
        <CredenzaContent className="flex max-h-[80vh] flex-col sm:max-w-md">
          <CredenzaHeader>
            <CredenzaTitle>{item.title}</CredenzaTitle>
          </CredenzaHeader>
          <CredenzaBody className="scroll-fade-effect-y min-h-0 flex-1 overflow-y-auto overscroll-contain md:-mr-4 md:pr-4">
            <div className="mt-4 grid grid-cols-2 gap-2">
              {item.detailList.map((detail, i) => (
                <div
                  // biome-ignore lint/suspicious/noArrayIndexKey: List is static
                  className="flex items-center gap-2 rounded-lg bg-secondary/50 p-2 text-sm"
                  key={i}
                >
                  <Plus className="h-4 w-4 text-muted-foreground" />
                  {detail}
                </div>
              ))}
            </div>
          </CredenzaBody>
        </CredenzaContent>
      </Credenza>
    );
  }

  // A card with nowhere to go is not a link.
  if (!item.href) {
    return (
      <motion.div
        animate={{ opacity: 1, y: 0 }}
        className={containerClasses}
        initial={{ opacity: 0, y: 20 }}
        transition={{ duration: 0.5, delay: index * 0.05 }}
      >
        {CardBody}
      </motion.div>
    );
  }

  return (
    <MotionLink
      animate={{ opacity: 1, y: 0 }}
      className={containerClasses}
      href={item.href}
      initial={{ opacity: 0, y: 20 }}
      target={isThirdParty(item.href) ? "_blank" : undefined}
      transition={{ duration: 0.5, delay: index * 0.05 }}
    >
      {CardBody}
    </MotionLink>
  );
}
