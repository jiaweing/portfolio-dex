const INKS = ["amber", "pink", "magenta", "indigo", "cyan", "green", "lime"];

// Always printed in Wrapped, whatever the page's style, so you can see the
// tokens next to your own theme
export default function WrappedThemeDemo() {
  return (
    <div
      className="w-full max-w-md space-y-5 rounded-2xl bg-background p-6 text-foreground"
      data-style="wrapped"
      style={{
        fontFamily: "var(--font-wrapped-body)",
        backgroundImage:
          "radial-gradient(color-mix(in oklch, var(--foreground) 9%, transparent) 1px, transparent 1.3px)",
        backgroundSize: "16px 16px",
      }}
    >
      <div className="flex gap-2">
        {INKS.map((ink) => (
          <span
            className="size-8 rounded-full"
            key={ink}
            style={{ background: `var(--spot-${ink})` }}
            title={`--spot-${ink}`}
          />
        ))}
      </div>
      <div className="rounded-xl bg-card p-5 shadow-[5px_5px_0_var(--shade)]">
        <p
          className="text-2xl leading-none"
          style={{ fontFamily: "var(--font-wrapped-display)" }}
        >
          2026 Wrapped
        </p>
        <p className="mt-2 text-muted-foreground text-sm">
          Cream paper, warm ink and the year&apos;s seven spot inks.
        </p>
        <div className="mt-4 flex gap-2">
          <span className="rounded-lg bg-primary px-3 py-1.5 font-semibold text-primary-foreground text-sm">
            Primary
          </span>
          <span className="rounded-lg bg-secondary px-3 py-1.5 font-semibold text-secondary-foreground text-sm">
            Secondary
          </span>
        </div>
      </div>
      <div
        className="h-3 rounded-full"
        style={{ background: "var(--foil)", backgroundSize: "400% 100%" }}
      />
    </div>
  );
}
