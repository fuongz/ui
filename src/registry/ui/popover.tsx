"use client";

import { Popover as PopoverPrimitive } from "@base-ui/react/popover";
import { cn } from "cn";
import { type ComponentProps, type Ref, useCallback } from "react";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const motion = [
  "[--popover-open-time:250ms] [--popover-close-time:200ms] [--popover-scale:0.95] [--popover-ease:cubic-bezier(0.23,1,0.32,1)]",
  "origin-(--transform-origin) transition-[scale,opacity] duration-(--popover-open-time) ease-(--popover-ease) data-ending-style:duration-(--popover-close-time) data-instant:transition-none",
  "data-ending-style:opacity-0 data-starting-style:opacity-0 motion-safe:data-ending-style:[scale:var(--popover-scale)] motion-safe:data-starting-style:[scale:var(--popover-scale)]",
];

function Popover<Payload>({ ...props }: PopoverPrimitive.Root.Props<Payload>) {
  return <PopoverPrimitive.Root {...props} />;
}

const held = [
  "[&[class~='[--lip:1px]']]:aria-expanded:pb-0 [&[class~='[--lip:1px]']]:aria-expanded:shadow-[inset_0_0_0_0_var(--key-lip)]",
  "[&[class~='[--lip:1px]']]:aria-expanded:active:[--key-fill:var(--key-active)] motion-reduce:[&[class~='[--lip:1px]']]:aria-expanded:pb-0.5",
  "forced-colors:[&[class~='[--lip:1px]']]:aria-expanded:border-b",
];

function PopoverTrigger<Payload>({
  className,
  ...props
}: PopoverPrimitive.Trigger.Props<Payload>) {
  return (
    <PopoverPrimitive.Trigger
      data-slot="popover-trigger"
      className={cn(held, className as string | undefined)}
      {...props}
    />
  );
}

const measureFade = (popup: HTMLDivElement) => {
  const stuck = (edge: "top" | "bottom") =>
    [...popup.children].some((child) => {
      const style = getComputedStyle(child);
      return style.position === "sticky" && !["", "auto"].includes(style[edge]);
    });
  const measure = () => {
    const { overflowY } = getComputedStyle(popup);
    const scrolls = overflowY === "auto" || overflowY === "scroll";
    const { scrollTop, scrollHeight, clientHeight } = popup;
    popup.toggleAttribute(
      "data-scrolled",
      scrolls && scrollTop > 1 && !stuck("top"),
    );
    popup.toggleAttribute(
      "data-more",
      scrolls &&
        scrollHeight - clientHeight - scrollTop > 1 &&
        !stuck("bottom"),
    );
  };
  const sizes =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
  sizes?.observe(popup);
  const changes = new MutationObserver(measure);
  changes.observe(popup, {
    childList: true,
    subtree: true,
    characterData: true,
  });
  popup.addEventListener("scroll", measure, { passive: true });
  measure();
  return () => {
    sizes?.disconnect();
    changes.disconnect();
    popup.removeEventListener("scroll", measure);
  };
};

const give = (ref: Ref<HTMLDivElement> | undefined, node: HTMLDivElement) => {
  if (typeof ref === "function") {
    const cleanup = ref(node);
    return typeof cleanup === "function" ? cleanup : () => void ref(null);
  }
  if (!ref) return;
  ref.current = node;
  return () => {
    ref.current = null;
  };
};

const fade = [
  "data-scrolled:[--popover-top:1rem] data-more:[--popover-foot:1rem]",
  "[&:is([data-scrolled],[data-more])]:[mask-image:linear-gradient(to_bottom,transparent,black_var(--popover-top,0px),black_calc(100%-var(--popover-foot,0px)),transparent),linear-gradient(black,black),linear-gradient(black,black)]",
  "[mask-clip:padding-box,padding-box,no-clip] [mask-composite:add,exclude,add] [mask-origin:padding-box]",
  "has-focus-visible:mask-none! contrast-more:mask-none! forced-colors:mask-none!",
];

function PopoverContent({
  className,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  ref,
  ...props
}: PopoverPrimitive.Popup.Props & {
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  sideOffset?: number;
  align?: "start" | "center" | "end";
  alignOffset?: number;
}) {
  const popup = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      const stop = measureFade(node);
      const release = give(ref, node);
      return () => {
        stop();
        release?.();
      };
    },
    [ref],
  );

  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Positioner
        side={side}
        sideOffset={sideOffset}
        align={align}
        alignOffset={alignOffset}
        className="isolate z-50 outline-none"
      >
        <PopoverPrimitive.Popup
          ref={popup}
          data-slot="popover-content"
          className={cn(
            "relative flex max-h-[min(26rem,var(--available-height))] w-72 max-w-(--available-width) flex-col gap-3 overflow-x-hidden overflow-y-auto overscroll-contain rounded-[min(calc(var(--radius)*1.2),calc(1.25rem+1px))] border bg-popover p-3 text-sm text-popover-foreground wrap-anywhere shadow-sm outline-none *:shrink-0 dark:border-foreground/25 dark:shadow-none",
            motion,
            fade,
            className as string | undefined,
          )}
          {...props}
        />
      </PopoverPrimitive.Positioner>
    </PopoverPrimitive.Portal>
  );
}

function PopoverHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="popover-header"
      className={cn("flex flex-col gap-1", className)}
      {...props}
    />
  );
}

function PopoverTitle({ className, ...props }: PopoverPrimitive.Title.Props) {
  return (
    <PopoverPrimitive.Title
      data-slot="popover-title"
      className={cn("font-medium", className as string | undefined)}
      {...props}
    />
  );
}

function PopoverDescription({
  className,
  ...props
}: PopoverPrimitive.Description.Props) {
  return (
    <PopoverPrimitive.Description
      data-slot="popover-description"
      className={cn("text-muted-foreground", className as string | undefined)}
      {...props}
    />
  );
}

export {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
};
