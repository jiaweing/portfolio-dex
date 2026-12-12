"use client";

import { motion } from "framer-motion";
import { Trophy, X } from "lucide-react";
import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaTitle,
} from "@/components/ui/credenza";
import { TOTAL_EGGS } from "@/lib/easter-eggs";
import { RewardCode } from "./EggReward";

/* The prize for finding every egg, as a dialog. In its own file: the dialog
   and drawer it opens in are a fair amount of code, and the egg tracker in
   the header, which only shows the code as a card, should not load them
   with every page. */

export function RewardDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Credenza onOpenChange={onOpenChange} open={open}>
      <CredenzaContent
        className="z-[230] gap-0 p-6 text-center sm:max-w-sm"
        showCloseButton={false}
      >
        {/* Placed on the card itself, so it stays put while a phone drawer's
            body scrolls under it */}
        <button
          aria-label="Close"
          className="absolute top-4 right-4 z-10 inline-flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          onClick={() => onOpenChange(false)}
          type="button"
        >
          <X className="size-4" />
        </button>
        {/* The phone drawer drops the dialog's layout; on desktop this box steps aside */}
        <CredenzaBody className="pt-2 text-center md:contents">
          <motion.div
            animate={{ scale: 1, rotate: 0 }}
            className="mx-auto mb-4 flex size-12 items-center justify-center rounded-2xl bg-muted text-foreground"
            initial={{ scale: 0, rotate: -30 }}
            transition={{ type: "spring", stiffness: 260, damping: 14 }}
          >
            <Trophy className="size-5" />
          </motion.div>
          <CredenzaTitle>All {TOTAL_EGGS} eggs found</CredenzaTitle>
          <p className="mt-2 mb-5 text-muted-foreground text-sm">
            You poked, held, searched and stayed up way too late. Here&apos;s
            10% off Ryu, use it at checkout.
          </p>
          <RewardCode />
        </CredenzaBody>
      </CredenzaContent>
    </Credenza>
  );
}
