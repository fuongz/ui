"use client";

import {
  DirectionProvider,
  useDirection,
} from "@base-ui/react/direction-provider";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import ArrowRight01Icon from "@hugeicons/core-free-icons/ArrowRight01Icon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import {
  type ComponentProps,
  createContext,
  type SyntheticEvent,
  useContext,
  useState,
} from "react";
import { Kbd, KbdGroup } from "@/registry/ui/kbd";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

type Placement = {
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  sideOffset?: number;
  align?: "start" | "center" | "end";
  alignOffset?: number;
};

const ReadDirection = createContext<(event: SyntheticEvent) => void>(() => {});
const InGroup = createContext(false);

function DropdownMenu<Payload>({
  ...props
}: MenuPrimitive.Root.Props<Payload>) {
  const outer = useDirection();
  const [found, setFound] = useState<"ltr" | "rtl">();
  const read = (event: SyntheticEvent) =>
    setFound(
      getComputedStyle(event.currentTarget).direction === "rtl" ? "rtl" : "ltr",
    );

  return (
    <ReadDirection value={read}>
      <DirectionProvider direction={found ?? outer}>
        <MenuPrimitive.Root {...props} />
      </DirectionProvider>
    </ReadDirection>
  );
}

function DropdownMenuPortal({ ...props }: MenuPrimitive.Portal.Props) {
  return <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props} />;
}

const held = [
  "[&[class~='[--lip:1px]']]:aria-expanded:pb-0 [&[class~='[--lip:1px]']]:aria-expanded:shadow-[inset_0_0_0_0_var(--key-lip)]",
  "[&[class~='[--lip:1px]']]:aria-expanded:active:[--key-fill:var(--key-active)] motion-reduce:[&[class~='[--lip:1px]']]:aria-expanded:pb-0.5",
  "forced-colors:[&[class~='[--lip:1px]']]:aria-expanded:border-b",
];

function DropdownMenuTrigger<Payload>({
  className,
  onFocus,
  onPointerDown,
  ...props
}: MenuPrimitive.Trigger.Props<Payload>) {
  const read = useContext(ReadDirection);

  return (
    <MenuPrimitive.Trigger
      data-slot="dropdown-menu-trigger"
      className={cn(held, className as string | undefined)}
      onFocus={(event) => {
        read(event);
        onFocus?.(event);
      }}
      onPointerDown={(event) => {
        read(event);
        onPointerDown?.(event);
      }}
      {...props}
    />
  );
}

const motion = [
  "[--menu-open-time:250ms] [--menu-close-time:200ms] [--menu-scale:0.95] [--menu-ease:cubic-bezier(0.23,1,0.32,1)]",
  "origin-(--transform-origin) transition-[scale,opacity] duration-(--menu-open-time) ease-(--menu-ease) data-ending-style:duration-(--menu-close-time) data-instant:transition-none",
  "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:[scale:var(--menu-scale)] motion-safe:data-starting-style:[scale:var(--menu-scale)]",
];

const leaveAtOnce = ({ style }: HTMLElement) => {
  const before = style.transition;
  if (before === "none") return;
  style.transition = "none";
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      style.transition = before;
    }),
  );
};

const measureFade = (list: HTMLDivElement | null) => {
  if (!list) return;
  const measure = () => {
    list.toggleAttribute("data-scrolled", list.scrollTop > 1);
    list.toggleAttribute(
      "data-more",
      list.scrollHeight - list.clientHeight - list.scrollTop > 1,
    );
  };
  const sizes =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
  sizes?.observe(list);
  const changes = new MutationObserver(measure);
  changes.observe(list, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  list.addEventListener("scroll", measure, { passive: true });
  measure();
  return () => {
    sizes?.disconnect();
    changes.disconnect();
    list.removeEventListener("scroll", measure);
  };
};

function DropdownMenuContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  onKeyDown,
  ...props
}: MenuPrimitive.Popup.Props & Placement) {
  const direction = useDirection();

  return (
    <MenuPrimitive.Portal>
      <MenuPrimitive.Positioner
        dir={direction}
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className="isolate z-50 outline-none"
      >
        <MenuPrimitive.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            "flex max-h-[min(26rem,var(--available-height))] max-w-[min(max(20rem,var(--anchor-width)),var(--available-width))] min-w-[min(max(9rem,var(--anchor-width)),var(--available-width))] flex-col overflow-hidden rounded-(--menu-radius) border bg-popover text-popover-foreground shadow-sm outline-none [--menu-radius:min(calc(var(--radius)*1.2),calc(1.25rem+1px))] dark:border-foreground/25 dark:shadow-none",
            motion,
            className as string | undefined,
          )}
          onKeyDown={(event) => {
            if (event.key === "Tab") leaveAtOnce(event.currentTarget);
            onKeyDown?.(event);
          }}
          {...props}
        >
          <div
            ref={measureFade}
            className="min-h-0 flex-auto scroll-py-5 overflow-x-hidden overflow-y-auto overscroll-contain p-1 [scrollbar-width:none] mask-[linear-gradient(to_bottom,transparent,black_var(--top,0px),black_calc(100%-var(--foot,0px)),transparent)] data-more:[--foot:1rem] data-scrolled:[--top:1rem] contrast-more:mask-none! contrast-more:[scrollbar-width:thin] forced-colors:mask-none! forced-colors:[scrollbar-width:thin] [&::-webkit-scrollbar]:hidden contrast-more:[&::-webkit-scrollbar]:block contrast-more:[&::-webkit-scrollbar]:w-1.5 contrast-more:[&::-webkit-scrollbar-thumb]:rounded-full contrast-more:[&::-webkit-scrollbar-thumb]:bg-muted-foreground forced-colors:[&::-webkit-scrollbar]:block forced-colors:[&::-webkit-scrollbar]:w-1.5 forced-colors:[&::-webkit-scrollbar-thumb]:bg-[CanvasText]"
          >
            <InGroup value={false}>{children}</InGroup>
          </div>
        </MenuPrimitive.Popup>
      </MenuPrimitive.Positioner>
    </MenuPrimitive.Portal>
  );
}

const grouped = "[[data-menu-group]+&]:pt-2";

function DropdownMenuGroup({ className, ...props }: MenuPrimitive.Group.Props) {
  return (
    <InGroup value={true}>
      <MenuPrimitive.Group
        data-slot="dropdown-menu-group"
        data-menu-group=""
        className={cn(grouped, className as string | undefined)}
        {...props}
      />
    </InGroup>
  );
}

function DropdownMenuLabel({
  className,
  inset,
  ...props
}: ComponentProps<"div"> & { inset?: boolean }) {
  const Label = useContext(InGroup) ? MenuPrimitive.GroupLabel : "div";

  return (
    <Label
      data-slot="dropdown-menu-label"
      data-inset={inset ? "" : undefined}
      className={cn(
        "px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground wrap-anywhere data-inset:ps-9",
        className,
      )}
      {...props}
    />
  );
}

const row = [
  "relative flex min-h-8 w-full min-w-0 cursor-pointer items-center gap-3 rounded-[max(0px,calc(var(--menu-radius,calc(var(--radius)*1.2))-0.25rem-1px))] py-1.5 ps-2 pe-2 text-sm wrap-anywhere outline-hidden select-none data-inset:ps-9 pointer-coarse:min-h-10",
  "before:absolute before:inset-y-2 before:start-0.5 before:w-0.5 before:rounded-full data-highlighted:bg-foreground/8 data-highlighted:before:bg-foreground data-disabled:cursor-default data-disabled:opacity-50",
  "contrast-more:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] contrast-more:data-highlighted:outline-2 contrast-more:data-highlighted:-outline-offset-2 contrast-more:data-highlighted:outline-solid forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-solid",
  "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>svg]:text-muted-foreground",
];

function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.Item.Props & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  return (
    <MenuPrimitive.Item
      data-slot="dropdown-menu-item"
      data-inset={inset ? "" : undefined}
      data-variant={variant}
      className={cn(
        row,
        "data-[variant=destructive]:text-destructive data-[variant=destructive]:[&>svg]:text-current data-[variant=destructive]:data-highlighted:text-[color-mix(in_oklab,var(--destructive),var(--foreground)_10%)]",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

const tick = (
  <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} aria-hidden="true" />
);

function DropdownMenuCheckboxItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & { inset?: boolean }) {
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset ? "" : undefined}
      className={cn(row, "pe-8", className as string | undefined)}
      {...props}
    >
      {children}
      <MenuPrimitive.CheckboxItemIndicator
        render={<span className="absolute end-2 flex" />}
      >
        {tick}
      </MenuPrimitive.CheckboxItemIndicator>
    </MenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioGroup({
  className,
  ...props
}: MenuPrimitive.RadioGroup.Props) {
  return (
    <InGroup value={true}>
      <MenuPrimitive.RadioGroup
        data-slot="dropdown-menu-radio-group"
        data-menu-group=""
        className={cn(grouped, className as string | undefined)}
        {...props}
      />
    </InGroup>
  );
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & { inset?: boolean }) {
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset ? "" : undefined}
      className={cn(row, "pe-8", className as string | undefined)}
      {...props}
    >
      {children}
      <MenuPrimitive.RadioItemIndicator
        render={<span className="absolute end-2 flex" />}
      >
        {tick}
      </MenuPrimitive.RadioItemIndicator>
    </MenuPrimitive.RadioItem>
  );
}

function DropdownMenuSeparator({
  className,
  ...props
}: MenuPrimitive.Separator.Props) {
  return (
    <MenuPrimitive.Separator
      data-slot="dropdown-menu-separator"
      className={cn(
        "pointer-events-none -mx-1 my-1 h-px bg-border forced-colors:bg-[CanvasText]",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

function DropdownMenuShortcut({
  className,
  keys,
  children,
  ...props
}: ComponentProps<typeof KbdGroup> & { keys?: string[] }) {
  return (
    <KbdGroup
      data-slot="dropdown-menu-shortcut"
      className={cn("-my-0.5 ms-auto shrink-0", className)}
      {...props}
    >
      {keys ? (
        keys.map((key, index) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a chord can repeat a key and never reorders
          <Kbd key={index}>{key}</Kbd>
        ))
      ) : (
        <Kbd>{children}</Kbd>
      )}
    </KbdGroup>
  );
}

function DropdownMenuSub({ ...props }: MenuPrimitive.SubmenuRoot.Props) {
  return <MenuPrimitive.SubmenuRoot {...props} />;
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & { inset?: boolean }) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset ? "" : undefined}
      className={cn(
        row,
        "data-popup-open:bg-foreground/8",
        className as string | undefined,
      )}
      {...props}
    >
      {children}
      <HugeiconsIcon
        icon={ArrowRight01Icon}
        strokeWidth={2}
        aria-hidden="true"
        className="ms-auto rtl:-scale-x-100"
      />
    </MenuPrimitive.SubmenuTrigger>
  );
}

function DropdownMenuSubContent({
  className,
  side = "inline-end",
  sideOffset = 0,
  align = "start",
  alignOffset = -5,
  ...props
}: MenuPrimitive.Popup.Props & Placement) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      className={cn(
        "min-w-[min(9rem,var(--available-width))]",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

export {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
};
