"use client";

import { Accordion as AccordionPrimitive } from "@base-ui/react/accordion";
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import { Frame, FramePanel } from "@/registry/ui/frame";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const sunk = [
  "group-active/accordion-trigger:translate-y-px group-active/accordion-trigger:pb-0 group-active/accordion-trigger:shadow-[inset_0_0_0_0_var(--key-lip)] motion-reduce:group-active/accordion-trigger:translate-y-0 motion-reduce:group-active/accordion-trigger:pb-0.5",
  "group-aria-expanded/accordion-trigger:translate-y-px group-aria-expanded/accordion-trigger:pb-0 group-aria-expanded/accordion-trigger:shadow-[inset_0_0_0_0_var(--key-lip)] motion-reduce:group-aria-expanded/accordion-trigger:translate-y-0 motion-reduce:group-aria-expanded/accordion-trigger:pb-0.5",
];

const keyClass = cn(
  "ms-auto inline-flex size-6 shrink-0 items-center justify-center rounded-[calc(var(--radius)*0.6)] border border-(--key-ring) bg-(--key-fill) pb-0.5 text-muted-foreground shadow-[inset_0_-2px_0_0_var(--key-lip)] transition-[background-color,border-color,box-shadow,color,translate] duration-150 ease-out motion-reduce:transition-none",
  "[--key-base:var(--background)] [--key-fill:var(--key-base)] [--key-text:var(--foreground)] dark:[--key-base:var(--card)]",
  "[--key-push:oklch(from_var(--key-text)_calc((0.6_-_l)*1000)_0_0)]",
  "[--key-hover:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_12%)_clamp(0.3,l,max(0.87,l_-_0.055))_c_h)]",
  "[--key-active:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_20%)_clamp(0.36,l,max(0.83,l_-_0.09))_c_h)]",
  "[--key-ring:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.195_-_0.085)_c_h)]",
  "[--key-lip:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.11_-_0.05)_c_h)]",
  "group-hover/accordion-trigger:text-foreground group-hover/accordion-trigger:[--key-fill:var(--key-hover)]",
  "group-active/accordion-trigger:text-foreground group-active/accordion-trigger:[--key-fill:var(--key-active)]",
  "group-aria-expanded/accordion-trigger:[--key-fill:var(--key-hover)] group-aria-expanded/accordion-trigger:group-active/accordion-trigger:[--key-fill:var(--key-active)]",
  sunk,
);

function Accordion({
  className,
  children,
  hiddenUntilFound = true,
  ...props
}: AccordionPrimitive.Root.Props & {
  hiddenUntilFound?: boolean;
}) {
  return (
    <AccordionPrimitive.Root
      data-slot="accordion"
      hiddenUntilFound={hiddenUntilFound}
      className={cn("flex w-full flex-col", className)}
      render={<Frame />}
      {...props}
    >
      <FramePanel className="overflow-clip p-0">{children}</FramePanel>
    </AccordionPrimitive.Root>
  );
}

function AccordionItem({ className, ...props }: AccordionPrimitive.Item.Props) {
  return (
    <AccordionPrimitive.Item
      data-slot="accordion-item"
      className={cn("not-last:border-b", className)}
      {...props}
    />
  );
}

function AccordionTrigger({
  className,
  children,
  headingLevel = 3,
  ...props
}: AccordionPrimitive.Trigger.Props & {
  headingLevel?: 2 | 3 | 4 | 5 | 6;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <AccordionPrimitive.Header
      data-slot="accordion-header"
      className="flex"
      render={(heading) => <Heading {...heading} />}
    >
      <AccordionPrimitive.Trigger
        data-slot="accordion-trigger"
        className={cn(
          "group/accordion-trigger flex min-h-11 min-w-0 flex-1 cursor-pointer items-center gap-3 px-3 py-2.5 text-start text-sm font-medium wrap-anywhere outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] focus-visible:outline-2 focus-visible:-outline-offset-2 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          "[[data-slot=accordion-item]:first-child>[data-slot=accordion-header]>&]:rounded-t-[max(0px,calc(var(--frame-radius,calc(var(--radius)*1.6))-0.25rem))] [[data-slot=accordion-item]:last-child>[data-slot=accordion-header]>&]:not-aria-expanded:rounded-b-[max(0px,calc(var(--frame-radius,calc(var(--radius)*1.6))-0.25rem))]",
          className,
        )}
        {...props}
      >
        {children}
        <span data-slot="accordion-key" aria-hidden="true" className={keyClass}>
          <HugeiconsIcon
            icon={ArrowDown01Icon}
            strokeWidth={2}
            className="transition-[rotate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-aria-expanded/accordion-trigger:rotate-180 motion-reduce:transition-none"
          />
        </span>
      </AccordionPrimitive.Trigger>
    </AccordionPrimitive.Header>
  );
}

function AccordionContent({
  className,
  children,
  ...props
}: AccordionPrimitive.Panel.Props) {
  return (
    <AccordionPrimitive.Panel
      data-slot="accordion-content"
      className="h-(--accordion-panel-height) overflow-hidden text-sm transition-[height] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:h-0 data-starting-style:h-0 motion-reduce:duration-0"
      {...props}
    >
      <div
        className={cn(
          "px-3 pt-1 pb-3 text-pretty wrap-break-word [&_a]:underline [&_a]:underline-offset-4 [&_p:not(:last-child)]:mb-4",
          className,
        )}
      >
        {children}
      </div>
    </AccordionPrimitive.Panel>
  );
}

export { Accordion, AccordionContent, AccordionItem, AccordionTrigger };
