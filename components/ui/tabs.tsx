"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import {
  type ComponentProps,
  createContext,
  useContext,
  useState,
} from "react";
import { SlideFrame, SlidePaneBody, TabMark } from "@/components/ui/tab-slide";
import { type TabSlide, useTabSlide } from "@/hooks/use-tab-slide";
import { cn } from "@/lib/utils";

const SlideContext = createContext<TabSlide | null>(null);

function useSlide() {
  const slide = useContext(SlideContext);
  if (!slide) {
    throw new Error("This part of the tabs must be inside <Tabs>");
  }
  return slide;
}

/** Tabs over their panels. On a phone the panels, in a <TabsPanels>, slide
    under a finger and after a tap. */
function Tabs({
  className,
  orientation = "horizontal",
  value,
  defaultValue = "",
  onValueChange,
  ...props
}: Omit<
  TabsPrimitive.Root.Props,
  "defaultValue" | "onValueChange" | "value"
> & {
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  value?: string;
}) {
  const [own, setOwn] = useState(defaultValue);
  const tab = value ?? own;
  const slide = useTabSlide({
    onTab: (next: string) => {
      setOwn(next);
      onValueChange?.(next);
    },
    tab,
  });
  return (
    <SlideContext value={slide}>
      <TabsPrimitive.Root
        className={cn(
          "group/tabs flex gap-2 data-horizontal:flex-col",
          className
        )}
        data-orientation={orientation}
        data-slot="tabs"
        {...props}
        onValueChange={slide.to}
        value={tab}
      />
    </SlideContext>
  );
}

const tabsListVariants = cva(
  "group/tabs-list relative inline-flex w-fit items-center justify-center rounded-full p-1 text-muted-foreground data-[variant=line]:rounded-none group-data-horizontal/tabs:h-9 group-data-vertical/tabs:h-fit group-data-vertical/tabs:flex-col group-data-vertical/tabs:rounded-2xl",
  {
    variants: {
      variant: {
        default: "bg-muted",
        line: "gap-1 bg-transparent",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const slide = useSlide();
  return (
    <TabsPrimitive.List
      className={cn(tabsListVariants({ variant }), className)}
      data-slot="tabs-list"
      data-variant={variant}
      {...props}
    >
      <TabMark
        className="rounded-full bg-background group-data-vertical/tabs:rounded-2xl group-data-[variant=line]/tabs-list:bg-transparent dark:bg-foreground/20"
        slide={slide}
      />
      {children}
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, value, ...props }: TabsPrimitive.Tab.Props) {
  return (
    <TabsPrimitive.Tab
      className={cn(
        "relative inline-flex h-[calc(100%-1px)] flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-transparent! px-3 py-1 font-medium text-foreground/60 text-sm transition-all hover:text-foreground focus-visible:border-ring focus-visible:outline-1 focus-visible:outline-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 aria-disabled:pointer-events-none aria-disabled:opacity-50 group-data-vertical/tabs:w-full group-data-vertical/tabs:justify-start group-data-vertical/tabs:rounded-2xl group-data-vertical/tabs:px-3 group-data-vertical/tabs:py-1.5 dark:text-muted-foreground dark:hover:text-foreground [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        "group-data-[variant=line]/tabs-list:bg-transparent group-data-[variant=line]/tabs-list:data-active:bg-transparent dark:group-data-[variant=line]/tabs-list:data-active:bg-transparent",
        "data-active:bg-background data-active:text-foreground dark:data-active:bg-foreground/20 dark:data-active:text-foreground",
        "after:absolute after:bg-foreground after:opacity-0 after:transition-opacity group-data-horizontal/tabs:after:inset-x-0 group-data-vertical/tabs:after:inset-y-0 group-data-vertical/tabs:after:-right-1 group-data-horizontal/tabs:after:bottom-[-5px] group-data-horizontal/tabs:after:h-0.5 group-data-vertical/tabs:after:w-0.5 group-data-[variant=line]/tabs-list:data-active:after:opacity-100",
        // On a phone the mark brings the fill, so it must not fade in again
        "in-data-sliding:bg-transparent! max-md:transition-none",
        className
      )}
      data-slot="tabs-trigger"
      data-tab={value}
      value={value}
      {...props}
    />
  );
}

/** Around all the TabsContent, so they can slide */
function TabsPanels({ className, ...props }: ComponentProps<"div">) {
  const slide = useSlide();
  return (
    <SlideFrame
      className={cn("min-w-0 flex-1", className)}
      {...props}
      slide={slide}
    />
  );
}

function TabsContent({
  className,
  value,
  children,
  ...props
}: TabsPrimitive.Panel.Props) {
  const slide = useSlide();
  const beside = slide.beside === value;
  return (
    <TabsPrimitive.Panel
      className={cn("flex-1 text-sm outline-none", className)}
      data-pane={value}
      data-slot="tabs-content"
      keepMounted={beside}
      value={value}
      {...(beside && { hidden: false })}
      {...props}
    >
      <SlidePaneBody slide={slide}>{children}</SlidePaneBody>
    </TabsPrimitive.Panel>
  );
}

export {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsPanels,
  TabsContent,
  tabsListVariants,
};
