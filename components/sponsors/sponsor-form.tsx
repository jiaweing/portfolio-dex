"use client";

import { type FormEvent, useId, useState } from "react";
import { SponsorCardPreview } from "@/components/sponsors/sponsor-card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  AD_LIMITS,
  type AdInput,
  cleanAdUrl,
  cleanLine,
} from "@/lib/sponsor-config";
import { adError, adInput } from "@/lib/sponsor-schema";

/* The three fields of an ad, with the ad drawn live under them as it will
   show on the site. Used to write a new ad and to edit a running one.
   `preview` draws the ad another way, such as the Platinum tier's bar. */

const EMPTY: AdInput = { name: "", tagline: "", url: "" };

function Field({
  label,
  hint,
  children,
  id,
}: {
  label: string;
  hint?: string;
  children: React.ReactNode;
  id: string;
}) {
  return (
    <div>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label className="font-medium text-sm" htmlFor={id}>
          {label}
        </label>
        {hint ? (
          <span className="text-muted-foreground text-xs tabular-nums">
            {hint}
          </span>
        ) : null}
      </div>
      {children}
    </div>
  );
}

export function AdForm({
  initial = EMPTY,
  submitLabel,
  busyLabel,
  onSubmit,
  preview: drawPreview = (ad) => <SponsorCardPreview ad={ad} />,
  children,
}: {
  initial?: AdInput;
  preview?: (ad: AdInput) => React.ReactNode;
  /** Shown above the fields, such as the tier choice */
  children?: React.ReactNode;
  submitLabel: string;
  busyLabel: string;
  /** Saves the checked ad; a thrown Error's message is shown to the writer */
  onSubmit: (ad: AdInput) => Promise<void>;
}) {
  const id = useId();
  const [ad, setAd] = useState(initial);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const set = (field: keyof AdInput) => (value: string) => {
    setAd((current) => ({ ...current, [field]: value }));
    setError("");
  };

  async function submit(event: FormEvent) {
    event.preventDefault();
    const parsed = adInput.safeParse(ad);
    if (!parsed.success) {
      setError(adError(parsed.error));
      return;
    }
    setBusy(true);
    try {
      await onSubmit(parsed.data);
    } catch (failure) {
      setError(
        failure instanceof Error ? failure.message : "Something went wrong"
      );
    } finally {
      setBusy(false);
    }
  }

  const preview: AdInput = {
    name: cleanLine(ad.name),
    tagline: cleanLine(ad.tagline),
    url: cleanAdUrl(ad.url) ?? "",
  };

  return (
    <form className="space-y-4" noValidate onSubmit={submit}>
      {children}
      <div className="grid gap-4 sm:grid-cols-2">
        <Field id={`${id}-name`} label="Name">
          <Input
            autoComplete="organization"
            id={`${id}-name`}
            maxLength={AD_LIMITS.name}
            onChange={(e) => set("name")(e.target.value)}
            placeholder="Your product or company"
            required
            value={ad.name}
          />
        </Field>
        <Field id={`${id}-url`} label="Link">
          <Input
            autoCapitalize="none"
            autoComplete="url"
            id={`${id}-url`}
            inputMode="url"
            maxLength={AD_LIMITS.url}
            onChange={(e) => set("url")(e.target.value)}
            placeholder="https://yoursite.com"
            required
            spellCheck={false}
            value={ad.url}
          />
        </Field>
      </div>
      <Field
        hint={`${ad.tagline.length} / ${AD_LIMITS.tagline}`}
        id={`${id}-tagline`}
        label="Tagline"
      >
        <Input
          id={`${id}-tagline`}
          maxLength={AD_LIMITS.tagline}
          onChange={(e) => set("tagline")(e.target.value)}
          placeholder="One line on what you do"
          value={ad.tagline}
        />
      </Field>

      <div>
        <p className="mb-1.5 text-muted-foreground text-xs">
          How it will look. The icon comes from your site.
        </p>
        {drawPreview(preview)}
      </div>

      {error ? (
        <p className="text-destructive text-sm" role="alert">
          {error}
        </p>
      ) : null}

      <Button className="normal-case" disabled={busy} size="lg" type="submit">
        {busy ? busyLabel : submitLabel}
      </Button>
    </form>
  );
}
