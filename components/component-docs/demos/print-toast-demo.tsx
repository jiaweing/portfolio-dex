"use client";

import { PrintButton } from "@/registry/jiaweing/print-button/print-button";
import {
  PrintToaster,
  printToast,
} from "@/registry/jiaweing/print-toast/print-toast";

export default function PrintToastDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-5">
      <PrintToaster />
      <PrintButton
        onClick={() =>
          printToast({
            title: "Saved",
            description: "Your changes are live.",
            badge: "OK",
          })
        }
        tone="lime"
      >
        Save
      </PrintButton>
      <PrintButton
        onClick={() =>
          printToast({
            title: "Achievement unlocked",
            description: "You found a hidden page.",
            tone: "foil",
            badge: "★",
          })
        }
        tone="foil"
      >
        Unlock
      </PrintButton>
      <PrintButton
        onClick={() =>
          printToast({
            title: "Item deleted",
            tone: "pink",
            badge: "×",
            action: { label: "Undo", onClick: () => undefined },
          })
        }
        tone="pink"
      >
        Delete
      </PrintButton>
    </div>
  );
}
