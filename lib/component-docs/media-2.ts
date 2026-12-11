import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const MEDIA_DOCS_2: Record<string, ComponentDocExtra> = {
  "live-banner": {
    group: "Play",
    preview: "bleed",
    usage: {
      imports: `import { LiveBanner, LiveFloat } from "@/components/live-banner";`,
      code: `<LiveBanner live={stream.live} startedAt={stream.startedAt}>
  <iframe
    allow="autoplay; encrypted-media; picture-in-picture"
    allowFullScreen
    src={stream.embedUrl}
    title="Live stream"
  />
</LiveBanner>

<LiveFloat
  live={stream.live}
  startedAt={stream.startedAt}
  title="Live stream"
  trigger={<img alt="" src="/avatar.jpg" />}
>
  <iframe allowFullScreen src={stream.embedUrl} title="Live stream" />
</LiveFloat>`,
    },
    props: [
      {
        of: "LiveBanner",
        rows: [
          {
            name: "live",
            type: "boolean",
            description:
              "Whether the stream is on now. The banner renders nothing when it is not.",
          },
          {
            name: "startedAt",
            type: "string | number | Date | null",
            description:
              'When the stream began. With it the text reads "Live for 47m".',
          },
          {
            name: "children",
            type: "ReactNode",
            description:
              "The player: an iframe, a video or an image. It fills the frame.",
          },
          {
            name: "aspectRatio",
            type: "number",
            default: "16 / 9",
            description: "Width divided by height of the player frame.",
          },
          {
            name: "label",
            type: "string",
            default: '"Live now"',
            description: "Text shown when there is no start time.",
          },
          {
            name: "formatLabel",
            type: "(duration: string) => string",
            description:
              'Builds the text from the running time, such as "47m" or "1h 5m". By default it reads "Live for 47m".',
          },
          {
            name: "tone",
            type: '"green" | "red"',
            default: '"green"',
            description: "Colour of the dot and the text.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "LiveFloat",
        rows: [
          {
            name: "live",
            type: "boolean",
            description:
              "Whether the stream is on now. Adds the pulsing dot to the button.",
          },
          {
            name: "trigger",
            type: "ReactNode",
            description:
              "What the round button shows: an avatar, a logo or an icon.",
          },
          {
            name: "children",
            type: "ReactNode",
            description:
              "The player. It is mounted only while the window is open, so nothing loads before that.",
          },
          {
            name: "startedAt",
            type: "string | number | Date | null",
            description:
              "When the stream began. The running time joins the hover title.",
          },
          {
            name: "title",
            type: "ReactNode",
            description: "Shown in the bar of the window.",
          },
          {
            name: "open",
            type: "boolean",
            description:
              "Controls whether the window is open. Leave it out and it keeps its own state.",
          },
          {
            name: "defaultOpen",
            type: "boolean",
            default: "false",
            description:
              "Whether the window starts open when it keeps its own state.",
          },
          {
            name: "onOpenChange",
            type: "(open: boolean) => void",
            description: "Called when the window opens or closes.",
          },
          {
            name: "constraintRef",
            type: "RefObject<HTMLElement | null>",
            description:
              "A box the button and the window stay inside. The box needs position: relative. Leave it out to float over the whole screen.",
          },
          {
            name: "closeOnOutsidePress",
            type: "boolean",
            default: "true",
            description: "Closes the window on a press anywhere outside it.",
          },
          {
            name: "labels",
            type: 'Partial<Record<"live" | "offline", string>>',
            description:
              "Names for the button when live and when not, for other languages.",
          },
          {
            name: "tone",
            type: '"green" | "red"',
            default: '"green"',
            description: "Colour of the dot.",
          },
          {
            name: "aspectRatio / defaultWidth / minWidth / maxWidth / margin",
            type: "number",
            description: "Passed on to the window. See LiveWindow below.",
          },
          {
            name: "className",
            type: "string",
            description:
              "Classes for the round button, such as where it sits. It rests at the bottom left.",
          },
        ],
      },
      {
        of: "LiveWindow",
        rows: [
          {
            name: "children",
            type: "ReactNode",
            description:
              "What plays inside: an iframe, a video, an image, anything.",
          },
          {
            name: "title",
            type: "ReactNode",
            description: "Shown in the bar next to the grip.",
          },
          {
            name: "open",
            type: "boolean",
            description:
              "Controls it from outside. Leave it out and it keeps its own state.",
          },
          {
            name: "defaultOpen",
            type: "boolean",
            default: "true",
            description: "Whether it starts open when it keeps its own state.",
          },
          {
            name: "onOpenChange",
            type: "(open: boolean) => void",
            description: "Called when the close button or Escape closes it.",
          },
          {
            name: "constraintRef",
            type: "RefObject<HTMLElement | null>",
            description:
              "A box to float in and never leave. Render the window inside it and give the box position: relative.",
          },
          {
            name: "anchorRef",
            type: "RefObject<HTMLElement | null>",
            description:
              "An element to open next to: above it when there is room, below it when not.",
          },
          {
            name: "corner",
            type: '"top-left" | "top-right" | "bottom-left" | "bottom-right"',
            default: '"bottom-right"',
            description: "The corner it starts in when there is no anchor.",
          },
          {
            name: "defaultWidth",
            type: "number",
            default: "480",
            description: "Starting width in pixels.",
          },
          {
            name: "minWidth",
            type: "number",
            default: "240",
            description: "Smallest width in pixels.",
          },
          {
            name: "maxWidth",
            type: "number",
            default: "960",
            description: "Largest width in pixels.",
          },
          {
            name: "aspectRatio",
            type: "number",
            default: "16 / 9",
            description:
              "Width divided by height. It keeps this shape at every size.",
          },
          {
            name: "margin",
            type: "number",
            default: "16",
            description: "Gap kept from the edges, in pixels.",
          },
          {
            name: "showClose",
            type: "boolean",
            default: "true",
            description: "Shows the close button.",
          },
          {
            name: "labels",
            type: 'Partial<Record<"player" | "move" | "resize" | "close", string>>',
            description: "Labels for the controls, for other languages.",
          },
          {
            name: "ref",
            type: "Ref<HTMLElement>",
            description: "Reaches the window element.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "It makes no network calls. You find out whether the stream is on, and you pass the embed.",
      "LiveWindow is the second file of the item, live-window. It works alone as a picture in picture window.",
      "The file also exports LiveDot, the pulsing dot, and useLiveDuration, which returns the running time as text.",
      "The running time is empty on the server and filled in once the page loads, then kept fresh each minute.",
      "Drag the window by its bar and resize it from the bottom right corner. With a handle focused, the arrow keys move or resize it and Escape closes it.",
      "The bar and the corner show on hover or focus. On touch screens they are always shown.",
      "Reduced motion stops the pulse of the dot and the opening animation.",
      "It needs lucide-react.",
    ],
  },
};
