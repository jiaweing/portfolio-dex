import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const PARTS_DOCS: Record<string, ComponentDocExtra> = {
  "lazy-mount": {
    group: "Motion",
    usage: {
      imports: `import { LazyMount } from "@/components/lazy-mount";`,
      code: `<LazyMount className="h-[640px] sm:h-[480px]" id="guestbook">
  <Guestbook id="guestbook" />
</LazyMount>`,
    },
    props: [
      {
        of: "LazyMount",
        rows: [
          {
            name: "children",
            type: "ReactNode",
            description:
              "The heavy part. It can be server rendered: it comes with the page and is put in when wanted.",
          },
          {
            name: "id",
            type: "string",
            description:
              "The anchor the part answers to. Give the part the same id.",
          },
          {
            name: "className",
            type: "string",
            description:
              "Sizes the empty box. Give it the part's usual height on each screen.",
          },
          {
            name: "rootMargin",
            type: "string",
            default: '"1200px 0px"',
            description:
              "How far ahead of the screen the part is put in, as an IntersectionObserver rootMargin.",
          },
          {
            name: "root",
            type: "RefObject<Element | null>",
            description: "A scrolling box to watch in place of the window.",
          },
          {
            name: "onMount",
            type: "() => void",
            description: "Called once, when the part is put in.",
          },
        ],
      },
    ],
    notes: [
      "Until the reader is near, only an empty box is on the page. Size it with className, or the page jumps when the part arrives.",
      "Once the part is in, the box is gone and the part stands alone, so className and id no longer apply. Put the id on the part too.",
      "A page opened on #id, or a link to it clicked later, puts the part in at once.",
      "It never takes the part out again.",
    ],
  },
  "pointer-parallax": {
    group: "Motion",
    usage: {
      imports: `import { ParallaxLayer, PointerParallax } from "@/components/pointer-parallax";`,
      code: `<PointerParallax className="h-96 overflow-hidden" track="self">
  <ParallaxLayer className="absolute inset-0" depth={-8}>
    <img alt="" className="size-full object-cover" src="/sky.jpg" />
  </ParallaxLayer>
  <ParallaxLayer className="absolute bottom-0 left-10 w-40" depth={30}>
    <img alt="" src="/kite.png" />
  </ParallaxLayer>
</PointerParallax>`,
    },
    props: [
      {
        of: "PointerParallax",
        rows: [
          {
            name: "track",
            type: '"self" | "window"',
            default: '"window"',
            description:
              "What the pointer is measured against: this element or the whole window.",
          },
          {
            name: "ease",
            type: "number",
            default: "0.08",
            description:
              "How much of the gap to the pointer the layers close each frame, 0 to 1. Smaller feels heavier.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "ParallaxLayer",
        rows: [
          {
            name: "depth",
            type: "number",
            description:
              "How far it travels at the edge, in pixels. A negative number moves against the pointer.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "The wrapper sets --px and --py on itself, each from -1 to 1 with 0 in the middle, so your own CSS can use them as well.",
      'With track="self" the layers drift back to the middle when the pointer leaves.',
      "Nothing moves on touch screens or when the visitor asks for less motion.",
      "Layers can slide past the edge of the wrapper. Add overflow-hidden to it, or leave room.",
    ],
  },
  rise: {
    group: "Motion",
    usage: {
      imports: `import { Rise } from "@/components/rise";`,
      code: `<ul>
  {posts.map((post, index) => (
    <Rise as="li" delay={index * 80} key={post.slug}>
      {post.title}
    </Rise>
  ))}
</ul>`,
    },
    props: [
      {
        of: "Rise",
        rows: [
          {
            name: "delay",
            type: "number",
            default: "0",
            description:
              "Milliseconds to wait before it rises, for staggering a group.",
          },
          {
            name: "distance",
            type: "number",
            default: "26",
            description: "How far from its place it starts, in pixels.",
          },
          {
            name: "duration",
            type: "number",
            default: "600",
            description: "Length of the rise, in milliseconds.",
          },
          {
            name: "direction",
            type: '"up" | "down" | "left" | "right"',
            default: '"up"',
            description: "The way it travels as it comes in.",
          },
          {
            name: "threshold",
            type: "number",
            default: "0.15",
            description:
              "How much of it must be on screen before it rises, 0 to 1.",
          },
          {
            name: "as",
            type: '"div" | "li"',
            default: '"div"',
            description: "A list item, when it sits in a list.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "It rises once and stays. It sets data-in on itself, so children can wait for the same moment with a group-data-[in=true] class.",
      "The file also exports useSeen, the hook behind it: const [ref, seen] = useSeen(0.25).",
      "Reduced motion shows everything in place from the start.",
      "Without JavaScript it stays hidden, so keep it away from content the page cannot do without.",
    ],
  },
  "section-trail": {
    group: "Motion",
    usage: {
      imports: `import { SectionTrail } from "@/components/section-trail";`,
      code: `<SectionTrail
  className="hidden xl:block"
  stops={[
    { id: "start", kicker: "Chapter 1", label: "The start" },
    { id: "grind", kicker: "Chapter 2", label: "The grind" },
    { id: "launch", kicker: "Chapter 3", label: "Launch day" },
  ]}
/>`,
    },
    props: [
      {
        of: "SectionTrail",
        rows: [
          {
            name: "stops",
            type: "SectionTrailStop[]",
            description: "The sections, in the order they come.",
          },
          {
            name: "container",
            type: "RefObject<HTMLElement | null>",
            description:
              "The scroll box the sections live in. Leave it out to follow the page.",
          },
          {
            name: "side",
            type: '"left" | "right"',
            default: '"left"',
            description: "The edge it sits on.",
          },
          {
            name: "hideBeforeFirst",
            type: "boolean",
            default: "true",
            description:
              "Stay hidden until the first section reaches the middle of the view.",
          },
          {
            name: "label",
            type: "string",
            default: '"Sections"',
            description: "The rail's name for screen readers.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "SectionTrailStop",
        rows: [
          {
            name: "id",
            type: "string",
            description: "The id of the section's element.",
          },
          {
            name: "label",
            type: "string",
            description: "What the section is called.",
          },
          {
            name: "kicker",
            type: "string",
            description:
              'A short lead-in set before the label, such as "Chapter 1".',
          },
        ],
      },
    ],
    notes: [
      "Each stop needs an element with the same id on the page. The marker of the section in the middle of the view is lit.",
      "On a page it is fixed to the edge of the screen. With container it sits on the edge of the nearest relative parent, so wrap the scroll box in one.",
      "Set --trail-accent to colour the lit marker. It falls back to the primary colour.",
      "It always shows. It needs a free margin beside the text, so hide it on narrow screens with a class such as hidden xl:block.",
    ],
  },
  "scroll-fade": {
    group: "Motion",
    usage: {
      imports: `import { ScrollFade } from "@/components/scroll-fade";`,
      code: `<ScrollFade aria-label="Changes" className="h-64" role="region" tabIndex={0}>
  {changes.map((change) => (
    <p key={change.id}>{change.text}</p>
  ))}
</ScrollFade>`,
    },
    props: [
      {
        of: "ScrollFade",
        rows: [
          {
            name: "orientation",
            type: '"vertical" | "horizontal"',
            default: '"vertical"',
            description: "The way it scrolls.",
          },
          {
            name: "size",
            type: "number",
            default: "64",
            description: "How deep the fade is at each end, in pixels.",
          },
          {
            name: "buffer",
            type: "number",
            default: "32",
            description:
              "How far you scroll from an end before its fade is at full depth, in pixels.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "It is the scroll box itself, so give it a height, or a width when it runs sideways.",
      "An end only fades when there is more to see past it. A list too short to scroll has no fade at all.",
      "The fade is a mask, so it works on any background with no matching colour to set.",
      "The mask also hides anything drawn outside the box, such as an outer focus ring. Use an inset ring on it.",
      "Add role, aria-label and tabIndex={0} when the content has nothing to focus, so the keyboard can scroll it.",
    ],
  },
  "spring-number": {
    group: "Motion",
    usage: {
      imports: `import { SpringNumber } from "@/components/spring-number";`,
      code: `<SpringNumber className="text-6xl" reserve={999} suffix="k" value={views} />`,
    },
    props: [
      {
        of: "SpringNumber",
        rows: [
          {
            name: "value",
            type: "number",
            description: "The number it heads for. Change it and it follows.",
          },
          {
            name: "from",
            type: "number",
            default: "0",
            description: "Where it starts on first show.",
          },
          {
            name: "stiffness",
            type: "number",
            default: "20",
            description: "How hard the spring pulls. Higher is quicker.",
          },
          {
            name: "damping",
            type: "number",
            default: "10",
            description:
              "How fast it comes to rest. Lower lets it overshoot and swing back.",
          },
          {
            name: "mass",
            type: "number",
            default: "1.5",
            description: "The weight on the spring. Heavier is slower.",
          },
          {
            name: "decimals",
            type: "number",
            default: "0",
            description: "Digits after the decimal point.",
          },
          {
            name: "prefix / suffix",
            type: "string",
            description: 'Text around the number, such as "$" or "k".',
          },
          {
            name: "locale",
            type: "string",
            description:
              'Adds separators for that locale, such as "en-US". Left out, the digits are plain.',
          },
          {
            name: "reserve",
            type: "number",
            description:
              "The widest number it will show. It holds that width, so the text beside it stays still.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "Count Up runs once over a set time. This one follows every new value and keeps its speed when the value changes mid-flight.",
      "It starts on mount, not when it scrolls into view. Wrap it in Rise or Lazy Mount to hold it back.",
      "Screen readers get the real value at once, not the numbers on the way.",
      "Reduced motion shows the value with no spring.",
    ],
  },
  "drag-item": {
    group: "Motion",
    usage: {
      imports: `import { DragItem } from "@/components/drag-item";`,
      code: `const desk = useRef<HTMLDivElement>(null);

<div className="relative h-96" ref={desk}>
  <DragItem bounds={desk} className="absolute top-8 left-8 w-48">
    <img alt="A print" draggable={false} src="/print.jpg" />
  </DragItem>
</div>`,
    },
    props: [
      {
        of: "DragItem",
        rows: [
          {
            name: "snapBack",
            type: "boolean",
            default: "false",
            description:
              "Springs back to its place when let go. Left off, it stays where it is dropped.",
          },
          {
            name: "bounds",
            type: "RefObject<Element | null>",
            description: "Keeps it inside this element.",
          },
          {
            name: "axis",
            type: '"x" | "y"',
            description: "Locks the drag to one direction.",
          },
          {
            name: "lift",
            type: "number",
            default: "1.1",
            description:
              "How much it grows while it is held. 1 keeps its size.",
          },
          {
            name: "elastic",
            type: "number",
            default: "0.2",
            description:
              "How far it can be pulled past bounds before it springs back in, 0 to 1.",
          },
          {
            name: "touchScroll",
            type: "boolean",
            default: "false",
            description:
              "Lets a swipe up or down on a touch screen scroll the page. Touch then drags it sideways only.",
          },
          {
            name: "disabled",
            type: "boolean",
            default: "false",
            description: "Leaves it in place, as a plain block.",
          },
          {
            name: "onDragChange",
            type: "(dragging: boolean) => void",
            description:
              "Called with true when a drag starts and false when it ends.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "Letting go after a drag does not click what is inside. A plain click or tap still does, so links and buttons keep working.",
      "On a touch screen a finger on the item drags it and does not scroll. Turn on touchScroll for big items on a long page.",
      "Dragging needs a pointer. Keep it for play and never make it the only way to do something.",
      "A moved item is only shifted on screen. It keeps its place in the layout and its position is not saved.",
      "Reduced motion drops the lift and the glide. The item still follows the pointer.",
    ],
  },
};
