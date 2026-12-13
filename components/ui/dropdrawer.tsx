"use client";

import type { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { useRender } from "@base-ui/react/use-render";
import { CheckIcon } from "lucide-react";
import type * as React from "react";
import {
  Children,
  createContext,
  isValidElement,
  useContext,
  useState,
} from "react";
import { Drawer, DrawerBody, DrawerTitle } from "@/components/ui/drawer";
import {
  DrawerSwitchContent,
  DrawerSwitchTrigger,
  domProps,
  type SwitchTriggerProps,
  useDrawerMode,
  useOpenState,
} from "@/components/ui/drawer-switch";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { cn } from "@/lib/utils";

/* DropDrawer (github.com/jiaweing/DropDrawer): a dropdown menu on tablet and
   desktop, a bottom drawer on phones (under 768px), with one set of parts.
   On a phone each item is a full-width row, big enough to tap, in the
   site's muted tiles; a group shares one tile with lines between its rows.
   Every menu and pick list on the site goes through here. */

interface DropDrawerContextValue {
  mobile: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
}

const DropDrawerContext = createContext<DropDrawerContextValue>({
  mobile: false,
  open: false,
  setOpen: () => undefined,
});

/* Set inside a DropDrawerGroup, so its rows share the group's tile */
const GroupContext = createContext(false);

type ChangeDetails = Parameters<
  NonNullable<MenuPrimitive.Root.Props["onOpenChange"]>
>[1];

type DropDrawerProps = Omit<
  MenuPrimitive.Root.Props,
  "open" | "defaultOpen" | "onOpenChange" | "children"
> & {
  children?: React.ReactNode;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean, eventDetails?: ChangeDetails) => void;
};

function DropDrawer({
  open,
  defaultOpen,
  onOpenChange,
  children,
  ...props
}: DropDrawerProps) {
  const [isOpen, setOpen] = useOpenState(open, defaultOpen, onOpenChange);
  const mobile = useDrawerMode(isOpen);

  return (
    <DropDrawerContext.Provider value={{ mobile, open: isOpen, setOpen }}>
      {mobile ? (
        <Drawer onOpenChange={setOpen} open={isOpen}>
          {children}
        </Drawer>
      ) : (
        <DropdownMenu
          {...props}
          onOpenChange={(next, details) => setOpen(next, details)}
          open={isOpen}
        >
          {children}
        </DropdownMenu>
      )}
    </DropDrawerContext.Provider>
  );
}

function DropDrawerTrigger(
  props: React.ComponentProps<typeof DropdownMenuTrigger>
) {
  const { mobile, open, setOpen } = useContext(DropDrawerContext);
  if (mobile) {
    const { asChild: _asChild, ...rest } = props;
    return (
      <DrawerSwitchTrigger
        data-slot="dropdrawer-trigger"
        {...(rest as SwitchTriggerProps)}
        onOpenChange={setOpen}
        open={open}
        popup="menu"
      />
    );
  }
  return <DropdownMenuTrigger data-slot="dropdrawer-trigger" {...props} />;
}

function DropDrawerContent({
  title,
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent> & {
  /** What the menu is, read out by screen readers when it opens as a
      drawer. Defaults to the content's aria-label. */
  title?: string;
}) {
  const { mobile } = useContext(DropDrawerContext);
  if (mobile) {
    const label = title ?? props["aria-label"] ?? "Menu";
    return (
      <DrawerSwitchContent {...domProps(props)}>
        <DrawerTitle className="sr-only">{label}</DrawerTitle>
        <DrawerBody
          className="scroll-fade-effect-y flex flex-col gap-1.5 p-2 pt-3"
          data-slot="dropdrawer-content"
          role="menu"
        >
          {children as React.ReactNode}
        </DrawerBody>
      </DrawerSwitchContent>
    );
  }
  return (
    <DropdownMenuContent className={className} {...props}>
      {children}
    </DropdownMenuContent>
  );
}

/* A row on a phone. In a group the group draws the tile. */
const rowClass = (inGroup: boolean) =>
  cn(
    "relative flex min-h-12 w-full cursor-pointer select-none items-center gap-3 px-4 py-3 text-left font-medium text-sm outline-none transition-colors focus-visible:bg-accent active:bg-accent disabled:pointer-events-none disabled:opacity-50 data-[variant=destructive]:text-destructive [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
    inGroup ? "rounded-none" : "rounded-2xl bg-muted/60"
  );

const stringClass = (className: unknown) =>
  typeof className === "string" ? className : undefined;

type ItemProps = React.ComponentProps<typeof DropdownMenuItem> & {
  /** DropDrawer's select event, as in Radix: call event.preventDefault()
      to keep the menu open after the pick */
  onSelect?: (event: Event) => void;
};

/** Runs onSelect; true when it asked to keep the menu open */
const keepOpen = (onSelect: ItemProps["onSelect"]) => {
  if (!onSelect) {
    return false;
  }
  const event = new Event("select", { cancelable: true });
  onSelect(event);
  return event.defaultPrevented;
};

function MobileItem({
  className,
  render,
  disabled,
  closeOnClick = true,
  variant = "default",
  inset,
  onClick,
  onSelect,
  children,
  role = "menuitem",
  extra,
  ...props
}: Omit<ItemProps, "role"> & {
  role?: string;
  /** Shown at the row's end, after the label */
  extra?: React.ReactNode;
}) {
  const { setOpen } = useContext(DropDrawerContext);
  const inGroup = useContext(GroupContext);
  return useRender({
    defaultTagName: "button",
    render: render as useRender.ComponentProps<"button">["render"],
    props: {
      ...domProps(props),
      type: render ? undefined : "button",
      role,
      disabled,
      "aria-disabled": disabled || undefined,
      "data-variant": variant,
      "data-slot": "dropdrawer-item",
      className: cn(
        rowClass(inGroup),
        inset && "pl-11",
        stringClass(className)
      ),
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        (onClick as React.MouseEventHandler<HTMLElement> | undefined)?.(event);
        const stay = keepOpen(onSelect);
        if (closeOnClick && !stay && !event.defaultPrevented) {
          setOpen(false);
        }
      },
      children: (
        <>
          {children as React.ReactNode}
          {extra}
        </>
      ),
    },
  });
}

function DropDrawerItem(props: ItemProps) {
  const { mobile } = useContext(DropDrawerContext);
  if (mobile) {
    return <MobileItem {...props} />;
  }
  const { onSelect, onClick, ...rest } = props;
  return (
    <DropdownMenuItem
      {...rest}
      onClick={(event) => {
        onClick?.(event);
        if (keepOpen(onSelect)) {
          event.preventBaseUIHandler();
        }
      }}
    />
  );
}

const check = (on: boolean) => (
  <CheckIcon
    aria-hidden="true"
    className={cn("ml-auto text-foreground", on ? "opacity-100" : "opacity-0")}
  />
);

function DropDrawerCheckboxItem({
  checked,
  defaultChecked,
  onCheckedChange,
  closeOnClick = false,
  ...props
}: React.ComponentProps<typeof DropdownMenuCheckboxItem>) {
  const { mobile } = useContext(DropDrawerContext);
  const [own, setOwn] = useState(defaultChecked ?? false);
  if (!mobile) {
    return (
      <DropdownMenuCheckboxItem
        checked={checked}
        closeOnClick={closeOnClick}
        defaultChecked={defaultChecked}
        onCheckedChange={onCheckedChange}
        {...props}
      />
    );
  }
  const on = checked ?? own;
  const { onClick, ...rest } = props;
  return (
    <MobileItem
      {...(rest as ItemProps)}
      aria-checked={on}
      closeOnClick={closeOnClick}
      extra={check(on)}
      onClick={(event) => {
        onClick?.(event as never);
        if (event.defaultPrevented) {
          return;
        }
        setOwn(!on);
        (onCheckedChange as ((value: boolean) => void) | undefined)?.(!on);
      }}
      role="menuitemcheckbox"
    />
  );
}

interface RadioContextValue {
  value: unknown;
  setValue: (value: unknown) => void;
}

const RadioContext = createContext<RadioContextValue | null>(null);

function DropDrawerRadioGroup({
  value,
  defaultValue,
  onValueChange,
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuRadioGroup>) {
  const { mobile } = useContext(DropDrawerContext);
  const [own, setOwn] = useState<unknown>(defaultValue);
  if (!mobile) {
    return (
      <DropdownMenuRadioGroup
        className={className}
        defaultValue={defaultValue}
        onValueChange={onValueChange}
        value={value}
        {...props}
      >
        {children}
      </DropdownMenuRadioGroup>
    );
  }
  const current = value === undefined ? own : value;
  return (
    <RadioContext.Provider
      value={{
        value: current,
        setValue: (next) => {
          setOwn(next);
          (onValueChange as ((value: unknown) => void) | undefined)?.(next);
        },
      }}
    >
      <div
        className={cn("flex flex-col gap-1.5", stringClass(className))}
        role="group"
        {...domProps(props)}
      >
        {children as React.ReactNode}
      </div>
    </RadioContext.Provider>
  );
}

function DropDrawerRadioItem({
  value,
  closeOnClick = false,
  ...props
}: React.ComponentProps<typeof DropdownMenuRadioItem>) {
  const { mobile } = useContext(DropDrawerContext);
  const radio = useContext(RadioContext);
  if (!(mobile && radio)) {
    return (
      <DropdownMenuRadioItem
        closeOnClick={closeOnClick}
        value={value}
        {...props}
      />
    );
  }
  const on = Object.is(radio.value, value);
  const { onClick, ...rest } = props;
  return (
    <MobileItem
      {...(rest as ItemProps)}
      aria-checked={on}
      closeOnClick={closeOnClick}
      extra={check(on)}
      onClick={(event) => {
        onClick?.(event as never);
        if (event.defaultPrevented) {
          return;
        }
        radio.setValue(value);
      }}
      role="menuitemradio"
    />
  );
}

function DropDrawerLabel({
  className,
  inset,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuLabel>) {
  const { mobile } = useContext(DropDrawerContext);
  if (mobile) {
    return (
      <div
        className={cn(
          "px-4 pt-2 pb-0.5 font-medium text-muted-foreground text-xs",
          stringClass(className)
        )}
        data-slot="dropdrawer-label"
        {...domProps(props)}
      >
        {children as React.ReactNode}
      </div>
    );
  }
  return (
    <DropdownMenuLabel className={className} inset={inset} {...props}>
      {children}
    </DropdownMenuLabel>
  );
}

/* On a phone the gaps between tiles already part the rows */
function DropDrawerSeparator(
  props: React.ComponentProps<typeof DropdownMenuSeparator>
) {
  const { mobile } = useContext(DropDrawerContext);
  if (mobile) {
    return null;
  }
  return <DropdownMenuSeparator {...props} />;
}

function DropDrawerGroup({
  className,
  children,
  ...props
}: React.ComponentProps<typeof DropdownMenuGroup>) {
  const { mobile } = useContext(DropDrawerContext);
  if (mobile) {
    // A group's label sits above its tile, not in it
    const parts = Children.toArray(children as React.ReactNode);
    const isLabel = (part: React.ReactNode) =>
      isValidElement(part) && part.type === DropDrawerLabel;
    return (
      <GroupContext.Provider value={true}>
        <div
          className={cn("flex flex-col gap-1.5", stringClass(className))}
          data-slot="dropdrawer-group"
          role="group"
          {...domProps(props)}
        >
          {parts.filter(isLabel)}
          <div className="flex flex-col overflow-hidden rounded-2xl bg-muted/60 [&>[data-slot=dropdrawer-item]+[data-slot=dropdrawer-item]]:border-border/60 [&>[data-slot=dropdrawer-item]+[data-slot=dropdrawer-item]]:border-t">
            {parts.filter((part) => !isLabel(part))}
          </div>
        </div>
      </GroupContext.Provider>
    );
  }
  return (
    <DropdownMenuGroup className={className} {...props}>
      {children}
    </DropdownMenuGroup>
  );
}

/* The look of a trigger that shows the picked value, for menus used as a
   pick list (sort order, date, voice). Add a ChevronDownIcon at its end. */
const pickTriggerClass =
  "flex w-fit items-center justify-between gap-1.5 whitespace-nowrap rounded-[10px] border border-transparent bg-input/50 px-3 py-2 text-sm outline-none transition-[color,box-shadow,background-color] focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:cursor-not-allowed disabled:opacity-50 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0";

export {
  pickTriggerClass,
  DropDrawer,
  DropDrawerCheckboxItem,
  DropDrawerContent,
  DropDrawerGroup,
  DropDrawerItem,
  DropDrawerLabel,
  DropDrawerRadioGroup,
  DropDrawerRadioItem,
  DropDrawerSeparator,
  DropDrawerTrigger,
};
