import { CoverEmblem } from "./cover-emblem";

/* The passport's front cover on its own, so the home page's tile can show
   it without taking in every page of the book. */

/** The cover, set out like the real one: the country over two lines, the
    emblem, PASSPORT, and the chip symbol every biometric passport carries */
export function Cover() {
  return (
    <div className="pp-cover">
      <p className="pp-cover-top">
        <span>Republic of</span>
        <span className="pp-cover-nation">Singapore</span>
      </p>
      <CoverEmblem className="pp-cover-crest" />
      <p className="pp-cover-title">Passport</p>
      <svg
        aria-hidden="true"
        className="pp-cover-chip"
        viewBox="-111.5625 24.75 433.125 247.5"
      >
        <path d="M-111.5625 24.75V136.125H23.54A82.5 82.5 0 0 1 105 66A82.5 82.5 0 0 1 186.5 136.125H321.5625V24.75ZM105 90.75A57.75 57.75 0 0 0 47.25 148.5A57.75 57.75 0 0 0 105 206.25A57.75 57.75 0 0 0 162.75 148.5A57.75 57.75 0 0 0 105 90.75ZM-111.5625 160.875V272.25H321.5625V160.875H186.46A82.5 82.5 0 0 1 105 231A82.5 82.5 0 0 1 23.5 160.875Z" />
      </svg>
    </div>
  );
}
