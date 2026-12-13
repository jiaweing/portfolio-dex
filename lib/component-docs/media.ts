import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const MEDIA_DOCS: Record<string, ComponentDocExtra> = {
  "travel-tooltip": {
    group: "Interface",
    usage: {
      imports: `import {
  TravelTooltip,
  TravelTrigger,
  useTravelTooltip,
} from "@/components/travel-tooltip";`,
      code: `const tip = useTravelTooltip();

<div className="flex gap-1">
  <TravelTrigger
    handle={tip}
    label="Bold"
    render={<button aria-label="Bold" type="button">B</button>}
  />
  <TravelTrigger
    handle={tip}
    label="Italic"
    render={<button aria-label="Italic" type="button">I</button>}
  />
  <TravelTooltip handle={tip} />
</div>`,
    },
    props: [
      {
        of: "useTravelTooltip",
        rows: [
          {
            name: "returns",
            type: "TravelTooltipHandle",
            description:
              "The handle that ties a row of triggers to its one tooltip. Make one per row.",
          },
        ],
      },
      {
        of: "TravelTrigger",
        rows: [
          {
            name: "handle",
            type: "TravelTooltipHandle",
            description: "The handle from useTravelTooltip.",
          },
          {
            name: "label",
            type: "string",
            description: "The text the tooltip shows over this trigger.",
          },
          {
            name: "render",
            type: "ReactElement",
            description:
              "The element the trigger becomes, such as a button or a link.",
          },
          {
            name: "delay",
            type: "number",
            default: "80",
            description:
              "Milliseconds before the first tooltip of the row appears.",
          },
        ],
      },
      {
        of: "TravelTooltip",
        rows: [
          {
            name: "handle",
            type: "TravelTooltipHandle",
            description: "The same handle the triggers were given.",
          },
          {
            name: "side",
            type: '"top" | "bottom" | "left" | "right" | "inline-start" | "inline-end"',
            default: '"top"',
            description: "Which side of the trigger it sits on.",
          },
          {
            name: "sideOffset",
            type: "number",
            default: "6",
            description: "Gap between the trigger and the tooltip, in pixels.",
          },
          {
            name: "className",
            type: "string",
            description: "Extra classes for the bubble, merged with cn.",
          },
        ],
      },
    ],
    notes: [
      "Render one TravelTooltip per row. It draws itself in a portal over whichever trigger is active.",
      "Give the element in render its own accessible name, such as aria-label. The tooltip only repeats it for the eye.",
      "It opens on hover and on keyboard focus. Touch screens have no hover, so do not put anything in it that a phone reader needs.",
      "Set --travel-tip-move on body to change the glide time. It is 160ms.",
      "Reduced motion drops the glide and the fade: the tooltip appears in place.",
      "It needs @base-ui/react.",
    ],
  },
  "floating-player": {
    group: "Play",
    usage: {
      imports: `import { FloatingPlayer } from "@/components/floating-player";`,
      code: `const [playing, setPlaying] = useState(false);
const [progress, setProgress] = useState(0);

<FloatingPlayer
  duration={audio.duration}
  onPlayPause={() => setPlaying((on) => !on)}
  onSeek={(next) => {
    audio.currentTime = next * audio.duration;
    setProgress(next);
  }}
  onStop={() => {
    setPlaying(false);
    setProgress(0);
  }}
  playing={playing}
  progress={progress}
  title="Listen to this post"
/>`,
    },
    props: [
      {
        of: "FloatingPlayer",
        rows: [
          {
            name: "playing",
            type: "boolean",
            description: "Whether sound is coming out now.",
          },
          {
            name: "onPlayPause",
            type: "() => void",
            description:
              "Called by the play button, for play, pause and resume alike.",
          },
          {
            name: "progress",
            type: "number",
            default: "0",
            description: "How far through it is, from 0 to 1.",
          },
          {
            name: "duration",
            type: "number",
            description:
              "Full length in seconds. Shows the time passed and the total under the bar.",
          },
          {
            name: "onSeek",
            type: "(progress: number) => void",
            description:
              "Called with 0 to 1 when the bar is dragged. Leave it out and the bar only shows progress.",
          },
          {
            name: "onStop",
            type: "() => void",
            description:
              "Called by the stop button. Leave it out to hide the button.",
          },
          {
            name: "busy",
            type: "boolean",
            default: "false",
            description:
              "Shows a spinner on the play button while the audio loads.",
          },
          {
            name: "active",
            type: "boolean",
            description:
              "Whether something is loaded or part played. Left out, it is true while playing or once progress passes 0.",
          },
          {
            name: "title",
            type: "ReactNode",
            description: "Shown at the top of the open panel.",
          },
          {
            name: "children",
            type: "ReactNode",
            description:
              "Your own settings, such as voice or speed. Shown behind a gear button.",
          },
          {
            name: "open",
            type: "boolean",
            description:
              "Controls whether the panel is open. Leave it out and it keeps its own state.",
          },
          {
            name: "defaultOpen",
            type: "boolean",
            default: "false",
            description:
              "Whether the panel starts open when it keeps its own state.",
          },
          {
            name: "onOpenChange",
            type: "(open: boolean) => void",
            description: "Called when the panel opens or closes.",
          },
          {
            name: "holdDelay",
            type: "number",
            default: "450",
            description:
              "How long the round button is held before the panel opens, in milliseconds.",
          },
          {
            name: "labels",
            type: "Partial<Record<FloatingPlayerLabel, string>>",
            description:
              "Labels for the controls, for other languages. The keys are player, play, pause, resume, stop, seek, settings, open and close.",
          },
          {
            name: "className",
            type: "string",
            description:
              "Extra classes, such as where it sits. Pass absolute to keep it inside a box.",
          },
        ],
      },
    ],
    notes: [
      "It plays nothing itself. You hold the audio or the speech, pass the state in and answer the callbacks.",
      "It is fixed to the bottom left of the screen unless className says otherwise.",
      "A press plays or pauses. A hold, a right click or the arrow beside the button opens the full controls. Escape closes them.",
      "The gear button only shows when you pass children.",
      "Reduced motion drops the slide and the scale: the panel swaps in place.",
      "It needs lucide-react and motion.",
    ],
  },
  "book-shelf": {
    group: "Play",
    preview: "bleed",
    usage: {
      imports: `import { BookShelf, type ShelfBook } from "@/components/book-shelf";`,
      code: `const books: ShelfBook[] = [
  {
    title: "Atomic Habits",
    author: "James Clear",
    cover: "/images/books/atomic-habits.jpg",
    color: "#eab308",
    href: "https://www.goodreads.com/book/show/40121378-atomic-habits",
  },
  {
    title: "Zero to One",
    author: "Peter Thiel",
    cover: "/images/books/zero-to-one.jpg",
    color: "#2563eb",
    badge: "reading",
  },
];

<BookShelf books={books} />`,
    },
    props: [
      {
        of: "BookShelf",
        rows: [
          {
            name: "books",
            type: "ShelfBook[]",
            description: "The books, in shelf order.",
          },
          {
            name: "bookWidth",
            type: "number",
            default: "180",
            description: "Cover width in pixels.",
          },
          {
            name: "gap",
            type: "number",
            default: "32",
            description: "Space between covers in pixels.",
          },
          {
            name: "bend",
            type: "number",
            default: "80",
            description:
              "How far the covers sink at the edges of the shelf, in pixels. 0 keeps the row flat.",
          },
          {
            name: "loop",
            type: "boolean",
            default: "true",
            description: "Repeats the books so the shelf never ends.",
          },
          {
            name: "peek",
            type: "boolean",
            default: "false",
            description:
              "Pressing a book opens it in a dialog, or a bottom drawer on phones, instead of following its link.",
          },
          {
            name: "onSelect",
            type: "(book: ShelfBook) => void",
            description: "Runs when a book is pressed.",
          },
          {
            name: "linkLabel",
            type: "string",
            default: '"Open book page"',
            description: "Text of the link inside the peek dialog.",
          },
          {
            name: "label",
            type: "string",
            default: '"Books"',
            description: "Name of the shelf for screen readers.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "ShelfBook",
        rows: [
          {
            name: "title",
            type: "string",
            description: "Title, shown under the cover.",
          },
          {
            name: "id",
            type: "string",
            description:
              "Stable key. Falls back to the title, so give one when two books share a title.",
          },
          {
            name: "author",
            type: "string",
            description: "Author, shown under the title.",
          },
          {
            name: "cover",
            type: "string",
            description:
              "Cover image URL. Without one the cover is a plain colour with the title on it.",
          },
          {
            name: "color",
            type: "string",
            description:
              "Cover colour. It shows while the image loads, and fills a cover that has no image.",
          },
          {
            name: "href",
            type: "string",
            description:
              "Where the book leads. An http link opens in a new tab.",
          },
          {
            name: "badge",
            type: "string",
            description:
              'Short word in a pill under the author, such as "reading".',
          },
          {
            name: "note",
            type: "ReactNode",
            description:
              "A few words about the book, shown in the peek dialog.",
          },
        ],
      },
    ],
    notes: [
      "You supply the covers. Upright images near 2 by 3 fit best, and they are cropped to that shape.",
      "It takes the full width of its parent. Touch and trackpads scroll it natively, a mouse drags it with a little glide.",
      "Tab moves from book to book and brings each one to the middle.",
      "Pick a dark enough color for a cover without an image: its title is drawn in white.",
      "Reduced motion turns off the glide and the smooth scroll. The arc stays, since it only follows your own scrolling.",
      "The peek installs Credenza: a dialog on larger screens and a bottom drawer on phones. It also installs a small drag hook.",
    ],
  },
};
