import type { ComponentDocExtra } from "./types";

export const DRAWER_DOCS: Record<string, ComponentDocExtra> = {
  drawer: {
    group: "Interface",
    usage: {
      imports: `import {
  Credenza,
  CredenzaBody,
  CredenzaContent,
  CredenzaFooter,
  CredenzaHeader,
  CredenzaTitle,
  CredenzaTrigger,
} from "@/components/ui/credenza";`,
      code: `<Credenza>
  <CredenzaTrigger asChild>
    <Button>Plan the walk</Button>
  </CredenzaTrigger>
  <CredenzaContent>
    <CredenzaHeader>
      <CredenzaTitle>A walk across town</CredenzaTitle>
    </CredenzaHeader>
    <CredenzaBody>{stops}</CredenzaBody>
    <CredenzaFooter>
      <Button>Start walking</Button>
    </CredenzaFooter>
  </CredenzaContent>
</Credenza>`,
    },
    props: [
      {
        of: "Credenza, Drawer",
        rows: [
          {
            name: "open",
            type: "boolean",
            description: "Set it to control the drawer yourself.",
          },
          {
            name: "defaultOpen",
            type: "boolean",
            default: "false",
            description: "Starts open when you do not control it.",
          },
          {
            name: "onOpenChange",
            type: "(open: boolean) => void",
            description:
              "Called when it opens, and once when a pull, a tap outside or Escape closes it.",
          },
        ],
      },
      {
        of: "Drawer",
        rows: [
          {
            name: "direction",
            type: '"bottom" | "top" | "left" | "right"',
            default: '"bottom"',
            description:
              "The side it comes from. Only a bottom drawer on a phone has two heights.",
          },
        ],
      },
      {
        of: "DrawerContent",
        rows: [
          {
            name: "overlayClassName",
            type: "string",
            description: "Classes for the veil behind the drawer.",
          },
        ],
      },
    ],
    notes: [
      "Put the long part in CredenzaBody or DrawerBody. It scrolls at full height, and the header and footer stay where they are.",
      "A drawer whose content fits in half a screen keeps its own height and has no second one.",
      "Focus in a text field makes the drawer full, and it stays above the keyboard.",
      "Mark anything you draw or drag on with data-vaul-no-drag, so a finger there does not move the drawer.",
      "Change --drawer-gap, --drawer-radius, --drawer-max-height and --drawer-full-height in your CSS to restyle every drawer at once.",
    ],
  },
};
