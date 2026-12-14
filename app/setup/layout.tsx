import "./setup.css";

/* Setup pages: plain cards that the product photos float on. Classic gives
   them a soft grey page and white cards; Wrapped keeps its paper and prints
   the cards on its card stock. The page colours ride in a style tag that
   only exists while a setup page is open, so every other page keeps the
   site background. An html:has([data-setup]) rule did the same, but made
   every change anywhere on the page restyle the whole document. */
const SETUP_PAGE_CSS = `
html[data-style="classic"] {
  --background: #f2f2f2;
  --background-rgb: 242, 242, 242;
  --setup-card: #ffffff;
  --setup-chip: #ffffff;
}
html.dark[data-style="classic"] {
  --background: #0b0b0c;
  --background-rgb: 11, 11, 12;
  --setup-card: #19191b;
  --setup-chip: #19191b;
}
html[data-style="wrapped"] {
  --setup-card: var(--card);
  --setup-chip: var(--card);
}`;

export default function SetupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // On large screens the left padding is just enough for the content to
  // clear the fixed wheel nav (components/LayoutWidthWrapper.tsx explains
  // the 236px), less the margin the centred column already has
  return (
    <div
      className="mx-auto w-full max-w-[1400px] px-4 sm:px-6 lg:px-10 lg:pl-[max(2.5rem,calc(236px_-_max(0px,calc((100vw_-_1400px)_/_2))))]"
      data-setup
    >
      <style>{SETUP_PAGE_CSS}</style>
      {children}
    </div>
  );
}
