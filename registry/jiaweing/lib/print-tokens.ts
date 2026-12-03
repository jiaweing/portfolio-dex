/**
 * The print palette behind the print components: warm ink, cream paper and
 * five spot inks, with a holographic foil gradient for the rarest pieces.
 *
 * The tokens are Tailwind arbitrary properties, so each print component sets
 * them on its own root and works in any project without touching your theme.
 * The light theme is the day print and the dark theme the night print.
 *
 * Override any of them with your own class, for example
 * `[--print-shade:var(--print-cyan)]`.
 *
 * Under a `data-style="classic"` ancestor, as on jiaweing.com when a visitor
 * picks the Classic style, the print flattens into your shadcn theme: card
 * paper, theme text, and no outlines or hard shadows.
 */
export const printTokens = [
  "[--print-ink:oklch(0.2_0.02_62)]",
  "[--print-ink-2:oklch(0.255_0.022_62)]",
  "[--print-paper:oklch(0.985_0.016_90)]",
  "[--print-paper-2:oklch(0.915_0.042_86)]",
  "[--print-cream:oklch(0.955_0.032_88)]",
  "[--print-pink:oklch(0.699_0.226_351.9)]",
  "[--print-lime:oklch(0.938_0.2_122.8)]",
  "[--print-cyan:oklch(0.878_0.138_202.9)]",
  "[--print-amber:oklch(0.831_0.139_72)]",
  "[--print-indigo:oklch(0.649_0.189_276)]",
  "[--print-foil:linear-gradient(90deg_in_oklch,oklch(0.831_0.139_72)_0%,oklch(0.699_0.226_351.9)_17%,oklch(0.674_0.289_320.6)_33%,oklch(0.649_0.189_276)_50%,oklch(0.878_0.138_202.9)_67%,oklch(0.896_0.184_152.9)_83%,oklch(0.938_0.2_122.8)_100%)]",
  // Day print
  "[--print-bg:var(--print-paper)]",
  "[--print-bg-2:var(--print-paper-2)]",
  "[--print-fg:var(--print-ink)]",
  "[--print-fg-dim:oklch(0.43_0.03_62)]",
  "[--print-line:var(--print-ink)]",
  "[--print-shade:var(--print-ink)]",
  // Night print
  "dark:[--print-bg:var(--print-ink-2)]",
  "dark:[--print-bg-2:var(--print-ink)]",
  "dark:[--print-fg:var(--print-cream)]",
  "dark:[--print-fg-dim:oklch(0.8_0.03_86)]",
  "dark:[--print-line:var(--print-cream)]",
  "dark:[--print-shade:var(--print-pink)]",
  // The ink outline round buttons, tags and badges
  "[--print-rule:var(--print-ink)]",
  // Classic: the theme's own surfaces, flat. Important so it beats dark:
  "in-data-[style=classic]:[--print-bg:var(--card)]!",
  "in-data-[style=classic]:[--print-bg-2:var(--muted)]!",
  "in-data-[style=classic]:[--print-fg:var(--card-foreground)]!",
  "in-data-[style=classic]:[--print-fg-dim:var(--muted-foreground)]!",
  "in-data-[style=classic]:[--print-line:transparent]!",
  "in-data-[style=classic]:[--print-shade:transparent]!",
  "in-data-[style=classic]:[--print-btn-shade:transparent]!",
  "in-data-[style=classic]:[--print-rule:transparent]!",
  // By night the card sits one step up, so it still reads on a dark page
  "dark:in-data-[style=classic]:[--print-bg:var(--secondary)]!",
].join(" ");

/** Classic type: the print's heavy capitals become ordinary weights */
export const printClassicType =
  "in-data-[style=classic]:font-semibold in-data-[style=classic]:normal-case in-data-[style=classic]:tracking-normal";

export type PrintTone = "paper" | "pink" | "lime" | "cyan" | "amber" | "foil";

/** Background classes for each spot ink. Foil is the full gradient. */
export const printToneClasses: Record<PrintTone, string> = {
  paper:
    "bg-[var(--print-paper)] in-data-[style=classic]:bg-secondary in-data-[style=classic]:text-secondary-foreground",
  pink: "bg-[var(--print-pink)]",
  lime: "bg-[var(--print-lime)]",
  cyan: "bg-[var(--print-cyan)]",
  amber: "bg-[var(--print-amber)]",
  foil: "bg-[image:var(--print-foil)] [background-position:0%_0] [background-size:200%_100%] hover:[background-position:100%_0]",
};
