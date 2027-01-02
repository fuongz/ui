"use client";

import { Select as SelectPrimitive } from "@base-ui/react/select";
import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import ArrowUp01Icon from "@hugeicons/core-free-icons/ArrowUp01Icon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import UnfoldMoreIcon from "@hugeicons/core-free-icons/UnfoldMoreIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import {
  Children,
  type ComponentProps,
  isValidElement,
  type ReactNode,
} from "react";
import { buttonVariants } from "@/registry/ui/button";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

type Labelled = { value: unknown; label: ReactNode };

function labelsIn(children: ReactNode) {
  const sure: Labelled[] = [];
  const likely: Labelled[] = [];
  const read = (nodes: ReactNode) =>
    Children.forEach(nodes, (node) => {
      if (!isValidElement<{ value?: unknown; children?: ReactNode }>(node))
        return;
      const { value, children: label } = node.props;
      if (node.type === SelectItem) {
        sure.push({ value: value ?? null, label });
        return;
      }
      const before = sure.length + likely.length;
      read(label);
      if (
        typeof node.type !== "string" &&
        value !== undefined &&
        label != null &&
        sure.length + likely.length === before
      )
        likely.push({ value, label });
    });
  read(children);
  return [...sure, ...likely];
}

function Select<Value, Multiple extends boolean | undefined = false>({
  items,
  children,
  ...props
}: SelectPrimitive.Root.Props<Value, Multiple>) {
  const found = items ? undefined : labelsIn(children);

  return (
    <SelectPrimitive.Root
      items={items ?? (found?.length ? found : undefined)}
      {...props}
    >
      {children}
    </SelectPrimitive.Root>
  );
}

const motion = [
  "[--select-open-time:250ms] [--select-close-time:200ms] [--select-scale:0.95] [--select-ease:cubic-bezier(0.23,1,0.32,1)]",
  "origin-(--transform-origin) transition-[scale,opacity] duration-(--select-open-time) ease-(--select-ease) data-ending-style:duration-(--select-close-time) data-instant:transition-none",
  "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:[scale:var(--select-scale)] motion-safe:data-starting-style:[scale:var(--select-scale)]",
];

const triggerSizes = {
  xs: "pe-2 after:-inset-y-[7px]",
  sm: "pe-2.5 after:-inset-y-[5px]",
  default: "ps-3 pe-3 after:-inset-y-[3px]",
  lg: "ps-3.5 pe-3.5 after:-inset-y-px",
};

const placeholder =
  "data-placeholder:text-muted-foreground data-placeholder:hover:text-[color-mix(in_oklab,var(--muted-foreground),var(--foreground)_15%)] data-placeholder:active:text-[color-mix(in_oklab,var(--muted-foreground),var(--foreground)_15%)] data-placeholder:aria-expanded:text-[color-mix(in_oklab,var(--muted-foreground),var(--foreground)_15%)]";

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "xs" | "sm" | "default" | "lg";
}) {
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        buttonVariants({ variant: "outline", size }),
        "group/select relative w-fit max-w-full min-w-0 shrink justify-between after:absolute after:inset-x-0 aria-expanded:pb-0 aria-expanded:shadow-[inset_0_0_0_0_var(--key-lip)] aria-expanded:active:[--key-fill:var(--key-active)] motion-reduce:aria-expanded:pb-0.5 forced-colors:border-b-2 forced-colors:active:border-b forced-colors:aria-expanded:border-b",
        placeholder,
        triggerSizes[size],
        className as string | undefined,
      )}
      {...props}
    >
      {children}
      <HugeiconsIcon
        icon={AlertCircleIcon}
        strokeWidth={2}
        aria-hidden="true"
        className="hidden text-destructive group-aria-invalid/select:block"
      />
      <SelectPrimitive.Icon
        render={
          <HugeiconsIcon
            icon={UnfoldMoreIcon}
            strokeWidth={2}
            className="text-muted-foreground"
          />
        }
      />
    </SelectPrimitive.Trigger>
  );
}

function SelectValue({ className, ...props }: SelectPrimitive.Value.Props) {
  return (
    <SelectPrimitive.Value
      data-slot="select-value"
      className={cn(
        "block min-w-0 flex-1 truncate text-start [&_svg]:me-3 [&_svg]:inline [&_svg]:align-[-0.1875em] [&_svg]:text-muted-foreground",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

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

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "start",
  alignOffset = 0,
  position,
  alignItemWithTrigger = false,
  ...props
}: SelectPrimitive.Popup.Props & {
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  sideOffset?: number;
  align?: "start" | "center" | "end";
  alignOffset?: number;
  alignItemWithTrigger?: boolean;
  position?: "item-aligned" | "popper";
}) {
  const over = alignItemWithTrigger || position === "item-aligned";

  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        alignItemWithTrigger={over}
        className="isolate z-50 outline-none"
      >
        <SelectPrimitive.Popup
          data-slot="select-content"
          data-align-trigger={over}
          className={cn(
            "relative flex max-h-[min(26rem,var(--available-height))] max-w-(--available-width) min-w-[min(max(9rem,var(--anchor-width)),var(--available-width))] flex-col overflow-hidden rounded-(--select-radius) border bg-popover text-popover-foreground shadow-sm outline-none [--select-radius:min(calc(var(--radius)*1.2),calc(1.25rem+1px))] data-[side=none]:max-h-none data-[side=none]:max-w-[calc(100vw-0.625rem)] dark:border-foreground/25 dark:shadow-none",
            motion,
            className as string | undefined,
          )}
          {...props}
        >
          <SelectScrollUpButton />
          <SelectPrimitive.List
            ref={measureFade}
            className="min-h-0 flex-auto scroll-py-5 overflow-x-hidden overflow-y-auto overscroll-contain p-1 [scrollbar-width:none] mask-[linear-gradient(to_bottom,transparent,black_var(--top,0px),black_calc(100%-var(--foot,0px)),transparent)] data-more:[--foot:1rem] data-scrolled:[--top:1rem] contrast-more:mask-none! contrast-more:[scrollbar-width:thin] forced-colors:mask-none! forced-colors:[scrollbar-width:thin] [&::-webkit-scrollbar]:hidden contrast-more:[&::-webkit-scrollbar]:block contrast-more:[&::-webkit-scrollbar]:w-1.5 contrast-more:[&::-webkit-scrollbar-thumb]:rounded-full contrast-more:[&::-webkit-scrollbar-thumb]:bg-muted-foreground forced-colors:[&::-webkit-scrollbar]:block forced-colors:[&::-webkit-scrollbar]:w-1.5 forced-colors:[&::-webkit-scrollbar-thumb]:bg-[CanvasText]"
          >
            {children}
          </SelectPrimitive.List>
          <SelectScrollDownButton />
        </SelectPrimitive.Popup>
      </SelectPrimitive.Positioner>
    </SelectPrimitive.Portal>
  );
}

function SelectGroup({ className, ...props }: SelectPrimitive.Group.Props) {
  return (
    <SelectPrimitive.Group
      data-slot="select-group"
      className={cn(
        "[[data-slot=select-group]+&]:pt-2",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

function SelectLabel({
  className,
  ...props
}: SelectPrimitive.GroupLabel.Props) {
  return (
    <SelectPrimitive.GroupLabel
      data-slot="select-label"
      className={cn(
        "px-2 pt-1.5 pb-1 text-xs font-medium text-muted-foreground wrap-anywhere",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

function SelectItem({
  className,
  children,
  ...props
}: SelectPrimitive.Item.Props) {
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex min-h-8 w-full min-w-0 cursor-pointer items-center rounded-[max(0px,calc(var(--select-radius,calc(var(--radius)*1.2))-0.25rem-1px))] py-1.5 ps-2 pe-8 text-sm outline-hidden select-none before:absolute before:inset-y-2 before:start-0.5 before:w-0.5 before:rounded-full data-highlighted:bg-foreground/8 data-highlighted:before:bg-foreground data-disabled:cursor-default data-disabled:opacity-50 pointer-coarse:min-h-10 contrast-more:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] contrast-more:data-highlighted:outline-2 contrast-more:data-highlighted:-outline-offset-2 contrast-more:data-highlighted:outline-solid forced-colors:data-highlighted:outline-2 forced-colors:data-highlighted:-outline-offset-2 forced-colors:data-highlighted:outline-solid [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className as string | undefined,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex min-w-0 flex-1 items-center gap-3 wrap-anywhere [&>svg]:text-muted-foreground">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={<span className="absolute end-2 flex" />}
      >
        <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} aria-hidden="true" />
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function SelectSeparator({
  className,
  ...props
}: SelectPrimitive.Separator.Props) {
  return (
    <SelectPrimitive.Separator
      data-slot="select-separator"
      aria-hidden="true"
      className={cn(
        "pointer-events-none -mx-1 my-1 h-px bg-border forced-colors:bg-[CanvasText]",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

const scrollButton =
  "inset-x-0 z-10 flex h-4 cursor-default items-center justify-center text-muted-foreground contrast-more:bg-popover forced-colors:bg-[Canvas] [&_svg:not([class*='size-'])]:size-4";

function SelectScrollUpButton({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(scrollButton, "top-0", className as string | undefined)}
      {...props}
    >
      <HugeiconsIcon icon={ArrowUp01Icon} strokeWidth={2} />
    </SelectPrimitive.ScrollUpArrow>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(scrollButton, "bottom-0", className as string | undefined)}
      {...props}
    >
      <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} />
    </SelectPrimitive.ScrollDownArrow>
  );
}

export {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectScrollDownButton,
  SelectScrollUpButton,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
};
