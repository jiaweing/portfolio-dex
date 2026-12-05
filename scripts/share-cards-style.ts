import fs from "node:fs";
import path from "node:path";

/* The print the 2026 share cards are drawn in: the page's fonts, inlined,
   its seven spot inks and the shared pieces (pills, chips, cards, stickers,
   the sunburst and the footer). Used by generate-2026-share-cards.ts. */

const ROOT = process.cwd();
const FONTS = path.join(ROOT, "components", "wrapped-2026", "share", "fonts");

const font = (file: string) =>
  `url(data:font/woff;base64,${fs.readFileSync(path.join(FONTS, file)).toString("base64")}) format("woff")`;

export const STYLE = `
@font-face { font-family: "Dela Gothic One"; src: ${font("dela-gothic-one-latin-400-normal.woff")}; }
@font-face { font-family: "Bricolage Grotesque"; font-weight: 500; src: ${font("bricolage-grotesque-latin-500-normal.woff")}; }
@font-face { font-family: "Bricolage Grotesque"; font-weight: 800; src: ${font("bricolage-grotesque-latin-800-normal.woff")}; }
@font-face { font-family: "Gochi Hand"; src: ${font("gochi-hand-latin-400-normal.woff")}; }

:root {
  --amber: oklch(0.831 0.139 72);
  --pink: oklch(0.699 0.226 351.9);
  --magenta: oklch(0.674 0.289 320.6);
  --indigo: oklch(0.649 0.189 276);
  --cyan: oklch(0.878 0.138 202.9);
  --green: oklch(0.896 0.184 152.9);
  --lime: oklch(0.938 0.2 122.8);
  --ink: oklch(0.2 0.02 62);
  --paper: oklch(0.955 0.032 88);
  --paper-3: oklch(0.985 0.016 90);
  --dim: oklch(0.43 0.03 62);
  --foil: linear-gradient(90deg in oklch, var(--amber) 0%, var(--pink) 14%, var(--magenta) 29%, var(--indigo) 43%, var(--cyan) 57%, var(--green) 71%, var(--lime) 86%, var(--amber) 100%);
  --rays-stops:
    var(--amber) 0deg 5.4deg, transparent 5.4deg 12.857deg,
    var(--pink) 12.857deg 18.257deg, transparent 18.257deg 25.714deg,
    var(--magenta) 25.714deg 31.114deg, transparent 31.114deg 38.571deg,
    var(--indigo) 38.571deg 43.971deg, transparent 43.971deg 51.428deg,
    var(--cyan) 51.428deg 56.828deg, transparent 56.828deg 64.285deg,
    var(--green) 64.285deg 69.685deg, transparent 69.685deg 77.142deg,
    var(--lime) 77.142deg 82.542deg, transparent 82.542deg 90deg;
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: var(--paper); }
body {
  position: relative;
  overflow: hidden;
  color: var(--ink);
  font-family: "Bricolage Grotesque", sans-serif;
  font-weight: 500;
  -webkit-font-smoothing: antialiased;
}
.rays { position: absolute; overflow: hidden; }
.rays::before {
  content: "";
  position: absolute;
  inset: 0;
  background: repeating-conic-gradient(from var(--from, 0deg) at var(--at), var(--rays-stops));
}
.pills { display: flex; gap: 14px; align-items: center; }
.pill {
  display: inline-flex;
  align-items: center;
  padding: 0.42em 0.85em 0.36em;
  font-family: "Dela Gothic One", sans-serif;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  line-height: 1;
  white-space: nowrap;
  background: var(--accent);
  border: 3px solid var(--ink);
  border-radius: 999px;
  box-shadow: 4px 4px 0 var(--ink);
}
.pill--foil { background: var(--foil); }
.title {
  font-family: "Dela Gothic One", sans-serif;
  line-height: 0.95;
  text-transform: uppercase;
  white-space: nowrap;
  text-shadow: 0.07em 0.07em 0 var(--accent);
}
.title span { display: block; }
.lede { font-weight: 500; line-height: 1.3; }
.hand { font-family: "Gochi Hand", cursive; line-height: 1.1; }
.scrap { padding: 0.08em 0.4em 0.14em; background: var(--paper); border-radius: 6px; box-shadow: 3px 3px 0 color-mix(in oklch, var(--ink) 18%, transparent); }
.chips { display: flex; flex-wrap: wrap; gap: 12px; }
.chip {
  display: inline-flex;
  gap: 0.5em;
  align-items: center;
  padding: 0.38em 0.75em;
  font-weight: 800;
  line-height: 1.1;
  white-space: nowrap;
  background: var(--paper-3);
  border: 3px solid var(--ink);
  border-radius: 12px;
  box-shadow: 4px 4px 0 var(--ink);
}
.chip i {
  flex: none;
  width: 0.62em;
  height: 0.62em;
  background: var(--dot);
  border: 2px solid var(--ink);
  border-radius: 50%;
}
.card {
  position: relative;
  background: var(--paper-3);
  border: 4px solid var(--ink);
  border-radius: 22px;
  box-shadow: 12px 12px 0 var(--ink);
}
.kicker {
  font-family: "Dela Gothic One", sans-serif;
  color: var(--dim);
  letter-spacing: 0.16em;
  text-transform: uppercase;
  line-height: 1;
  white-space: nowrap;
}
.big {
  font-family: "Dela Gothic One", sans-serif;
  line-height: 1;
  white-space: nowrap;
  text-shadow: 0.05em 0.05em 0 var(--accent);
}
.rule { border-top: 3px dashed var(--ink); }
.sticker {
  position: absolute;
  display: grid;
  place-content: center;
  text-align: center;
  background: var(--accent);
  border: 4px solid var(--ink);
  border-radius: 50%;
  box-shadow: 6px 6px 0 var(--ink);
}
.sticker b { font-family: "Dela Gothic One", sans-serif; font-weight: 400; line-height: 1; white-space: nowrap; }
.sticker span { white-space: nowrap; }
.sticker span { font-family: "Gochi Hand", cursive; line-height: 1; }
.mark {
  display: inline-block;
  padding: 0.3em 0.55em 0.24em;
  font-family: "Dela Gothic One", sans-serif;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  line-height: 1;
  background: var(--mark);
  border: 3px solid var(--ink);
  border-radius: 6px;
}
.foot {
  position: absolute;
  inset: auto 0 0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  background: var(--ink);
  color: var(--paper);
}
.foot::before {
  content: "";
  position: absolute;
  inset: -8px 0 auto;
  height: 8px;
  background: var(--foil);
}
.foot b { font-weight: 800; }
.foot em { font-family: "Dela Gothic One", sans-serif; font-style: normal; color: var(--lime); letter-spacing: 0.06em; text-transform: uppercase; }
.url {
  display: inline-block;
  padding: 0.35em 0.9em 0.4em;
  font-weight: 800;
  color: var(--paper);
  background: var(--ink);
  border-radius: 999px;
  box-shadow: 8px 8px 0 var(--accent);
}
`;
