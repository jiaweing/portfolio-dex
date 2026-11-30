import { CLASS_NAME } from "./common-props";
import type { ComponentDocExtra } from "./types";

export const PRINT_DOCS: Record<string, ComponentDocExtra> = {
  "print-button": {
    group: "Print",
    usage: {
      imports: `import { PrintButton } from "@/components/ui/print-button";`,
      code: `<PrintButton tone="lime">Start</PrintButton>`,
    },
    props: [
      {
        of: "PrintButton",
        rows: [
          {
            name: "tone",
            type: '"paper" | "pink" | "lime" | "cyan" | "amber" | "foil"',
            default: '"paper"',
            description: "The spot ink it is printed in.",
          },
          {
            name: "size",
            type: '"sm" | "md" | "lg" | "icon"',
            default: '"md"',
            description: "Height, padding and type size.",
          },
          CLASS_NAME,
          {
            name: "...props",
            type: 'ComponentProps<"button">',
            description: "Every native button prop. type defaults to button.",
          },
        ],
      },
      {
        of: "printButtonVariants",
        rows: [
          {
            name: "{ tone, size }",
            type: "VariantProps",
            description:
              "The same classes as a function, for links and other elements that should look like the button.",
          },
        ],
      },
    ],
  },
  "print-card": {
    group: "Print",
    usage: {
      imports: `import {
  PrintCard,
  PrintCardContent,
  PrintCardHeader,
  PrintCardTitle,
  PrintTag,
} from "@/components/ui/print-card";`,
      code: `<PrintCard>
  <PrintTag tone="lime">New</PrintTag>
  <PrintCardHeader>
    <PrintCardTitle>Patch notes</PrintCardTitle>
  </PrintCardHeader>
  <PrintCardContent>Everything that changed this week.</PrintCardContent>
</PrintCard>`,
    },
    props: [
      {
        of: "PrintCard",
        rows: [
          {
            name: "shadow",
            type: '"none" | "sm" | "md" | "lg"',
            default: '"md"',
            description: "How far the hard offset shadow falls.",
          },
          CLASS_NAME,
        ],
      },
      {
        of: "PrintTag",
        rows: [
          {
            name: "tone",
            type: '"paper" | "pink" | "lime" | "cyan" | "amber" | "foil"',
            default: '"pink"',
            description: "The spot ink of the sticker.",
          },
          {
            name: "tilt",
            type: "number",
            default: "-2",
            description: "Rotation in degrees.",
          },
          CLASS_NAME,
        ],
      },
    ],
    notes: [
      "PrintCardHeader, PrintCardTitle, PrintCardDescription, PrintCardContent and PrintCardFooter take the props of their HTML element.",
    ],
  },
  "print-toast": {
    group: "Print",
    usage: {
      imports: `import { PrintToaster, printToast } from "@/components/ui/print-toast";`,
      code: `// Once, in your root layout
<PrintToaster />

// Anywhere
printToast({
  title: "Saved",
  description: "Your changes are live.",
  tone: "lime",
  badge: "OK",
});`,
    },
    props: [
      {
        of: "printToast(options)",
        rows: [
          {
            name: "title",
            type: "ReactNode",
            description: "The bold first line.",
          },
          {
            name: "description",
            type: "ReactNode",
            description: "A smaller second line.",
          },
          {
            name: "tone",
            type: '"paper" | "pink" | "lime" | "cyan" | "amber" | "foil"',
            default: '"lime"',
            description: "The spot ink of the badge.",
          },
          {
            name: "badge",
            type: "ReactNode",
            default: '"!"',
            description: "A short word, icon or emoji on the badge.",
          },
          {
            name: "action",
            type: "{ label: string; onClick: () => void }",
            description: "A button on the right. The toast closes after it.",
          },
          {
            name: "duration",
            type: "number",
            default: "4000",
            description: "How long it stays, in milliseconds.",
          },
          {
            name: "id",
            type: "string | number",
            description: "Pass the same id to replace a toast in place.",
          },
        ],
      },
      {
        of: "PrintToaster",
        rows: [
          {
            name: "...props",
            type: "ToasterProps",
            description:
              "Every sonner Toaster prop. position defaults to bottom-right.",
          },
        ],
      },
    ],
    notes: [
      "printToast works with any sonner Toaster on the page, so keep yours if you already have one.",
    ],
  },
};
