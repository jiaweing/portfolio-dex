"use client";

import { motion } from "framer-motion";
import { Trophy } from "lucide-react";
import Image from "next/image";
import { cn } from "@/lib/utils";
import type { GameCard } from "./types";

// Memory Card component
export function MemoryCard({
  card,
  onClick,
  disabled,
}: {
  card: GameCard;
  onClick: () => void;
  disabled: boolean;
}) {
  const isRevealed = card.isFlipped || card.isMatched;

  return (
    <motion.div
      className={cn(
        "perspective-1000 relative cursor-pointer",
        card.type === "logo" ? "aspect-square" : "aspect-[4/5]"
      )}
      onClick={() => !(disabled || isRevealed) && onClick()}
      whileHover={disabled || isRevealed ? {} : { scale: 1.02 }}
      whileTap={disabled || isRevealed ? {} : { scale: 0.98 }}
    >
      <motion.div
        animate={{ rotateY: isRevealed ? 180 : 0 }}
        className="relative h-full w-full"
        initial={false}
        style={{ transformStyle: "preserve-3d" }}
        transition={{ duration: 0.4, ease: "easeInOut" }}
      >
        {/* Back of card (question mark) */}
        <div
          className={cn(
            "backface-hidden absolute inset-0 flex items-center justify-center rounded-xl border",
            "border-border bg-muted",
            "transition-colors hover:border-muted-foreground/50"
          )}
          style={{ backfaceVisibility: "hidden" }}
        >
          <span className="font-medium text-4xl text-muted-foreground">?</span>
        </div>

        {/* Front of card (project cover) */}
        <div
          className={cn(
            "backface-hidden absolute inset-0 overflow-hidden rounded-xl border-2",
            card.isMatched
              ? "border-green-500 shadow-[0_0_20px_rgba(34,197,94,0.5)]"
              : "border-border"
          )}
          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
        >
          <Image
            alt={card.title}
            className={cn(
              "object-cover",
              card.type === "logo" ? "object-contain" : ""
            )}
            fill
            sizes="(max-width: 768px) 25vw, 15vw"
            src={card.image}
            unoptimized
          />
          {card.isMatched && (
            <div className="absolute inset-0 flex items-center justify-center bg-green-500/20">
              <motion.div
                animate={{ scale: 1 }}
                initial={{ scale: 0 }}
                transition={{ type: "spring", stiffness: 300 }}
              >
                <Trophy className="h-8 w-8 text-green-400 drop-shadow-lg" />
              </motion.div>
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
  );
}
