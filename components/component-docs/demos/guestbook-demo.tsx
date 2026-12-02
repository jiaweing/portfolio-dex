"use client";

import { useEffect, useState } from "react";
import {
  Guestbook,
  type GuestbookEntry,
} from "@/registry/jiaweing/guestbook/guestbook";

// The wall from this site's /guestbook, read only. Signatures you add in
// this preview stay in your browser tab and are not saved.
export default function GuestbookDemo() {
  const [entries, setEntries] = useState<GuestbookEntry[]>([]);
  const [mine, setMine] = useState<string[]>([]);

  useEffect(() => {
    fetch("/api/guestbook")
      .then((res) => (res.ok ? res.json() : { entries: [] }))
      .then((data: { entries: GuestbookEntry[] }) =>
        setEntries((list) => [...data.entries.slice(-24), ...list])
      )
      .catch(() => undefined);
  }, []);

  return (
    <Guestbook
      canEdit={(entry) => mine.includes(entry.id)}
      canSign={mine.length === 0}
      entries={entries}
      height={520}
      onMove={(id, x, y) =>
        setEntries((list) =>
          list.map((entry) => (entry.id === id ? { ...entry, x, y } : entry))
        )
      }
      onRemove={(id) => {
        setEntries((list) => list.filter((entry) => entry.id !== id));
        setMine((ids) => ids.filter((m) => m !== id));
      }}
      onSign={(draft) => {
        const id = crypto.randomUUID();
        setEntries((list) => [...list, { ...draft, id }]);
        setMine((ids) => [...ids, id]);
      }}
      signatureWidth={140}
    />
  );
}
