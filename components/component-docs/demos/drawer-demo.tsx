"use client";

import { Button } from "@/components/ui/button";
import {
  Credenza,
  CredenzaBody,
  CredenzaClose,
  CredenzaContent,
  CredenzaDescription,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/ui/credenza";

const STOPS = [
  ["Tiong Bahru", "Bread, coffee and a slow start."],
  ["Chinatown", "Maxwell for an early lunch."],
  ["Fort Canning", "Up the hill and down the spiral stairs."],
  ["Bras Basah", "Second-hand books, three floors of them."],
  ["Kampong Glam", "Textile shops and a cold tea."],
  ["Kallang Basin", "The river, just before the lights come on."],
  ["Katong", "Laksa, eaten with a spoon."],
  ["East Coast Park", "The sea, and the bus home."],
] as const;

// Longer than half a phone screen, so it opens at half and pulls up
export default function DrawerDemo() {
  return (
    <Credenza>
      <CredenzaTrigger asChild>
        <Button>Plan the walk</Button>
      </CredenzaTrigger>
      <CredenzaContent>
        <CredenzaHeader>
          <CredenzaTitle>A walk across town</CredenzaTitle>
          <CredenzaDescription>
            Eight stops, about eleven kilometres.
          </CredenzaDescription>
        </CredenzaHeader>
        <CredenzaBody>
          <ol className="space-y-4">
            {STOPS.map(([name, note], index) => (
              <li className="flex gap-4" key={name}>
                <span className="w-5 shrink-0 text-right text-muted-foreground tabular-nums">
                  {index + 1}
                </span>
                <span>
                  <span className="block font-medium">{name}</span>
                  <span className="text-muted-foreground">{note}</span>
                </span>
              </li>
            ))}
          </ol>
        </CredenzaBody>
        <CredenzaFooter>
          <CredenzaClose asChild>
            <Button>Start walking</Button>
          </CredenzaClose>
        </CredenzaFooter>
      </CredenzaContent>
    </Credenza>
  );
}
