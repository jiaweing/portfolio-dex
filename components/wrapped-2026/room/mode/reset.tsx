"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Credenza,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/ui/credenza";
import { GLYPH_STROKE } from "./glyphs";

/** Starting the whole room over. The button is always in the bar, and it
    asks before it does anything: a dialog, or a bottom drawer on a phone,
    says what goes and what stays. */
export function ResetButton({
  onReset,
}: {
  /** Left out while the room is not up, or a live event has it. The button
      stays where it is, so nobody's focus falls out of the bar. */
  onReset?: () => void;
}) {
  const [open, setOpen] = useState(false);

  return (
    <Credenza onOpenChange={setOpen} open={open}>
      <CredenzaTrigger asChild>
        <button
          aria-disabled={onReset ? undefined : true}
          aria-label="Reset progress"
          className="u26-room-sound u26-room-reset-btn"
          onClick={(e) => {
            if (!onReset) {
              e.preventDefault();
            }
          }}
          title="Reset progress"
          type="button"
        >
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <path {...GLYPH_STROKE} d="M5.2 13.2 a7 7 0 1 0 2 -6.3" />
            <path {...GLYPH_STROKE} d="M4.6 3.9 V8.2 H8.9" />
          </svg>
        </button>
      </CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>Reset your progress?</CredenzaTitle>
          <CredenzaDescription>
            Every find, little figure, secret and live event goes back into
            hiding, with the achievements they gave you. The button for live
            events locks again. The guestbook, the lights and your sound stay as
            they are.
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaFooter>
          <Button onClick={() => setOpen(false)} variant="outline">
            Keep it
          </Button>
          {/* A live event can start by itself while this is open */}
          <Button
            disabled={!onReset}
            onClick={() => {
              setOpen(false);
              onReset?.();
            }}
            variant="destructive"
          >
            Reset progress
          </Button>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}
