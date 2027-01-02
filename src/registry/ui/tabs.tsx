"use client";

import { Tabs as TabsPrimitive } from "@base-ui/react/tabs";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { createContext, useContext, useState } from "react";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

type Variant = "default" | "line" | "ghost";

const ChosenContext = createContext(false);
const VariantContext = createContext<Variant>("default");

const tabsListVariants = cva(
  "group/tabs-list relative isolate flex w-fit flex-wrap items-center text-muted-foreground data-[orientation=vertical]:h-fit data-[orientation=vertical]:flex-col data-[orientation=vertical]:flex-nowrap data-[orientation=vertical]:items-stretch",
  {
    variants: {
      variant: {
        default:
          "gap-x-0.5 gap-y-4 rounded-[calc(var(--radius-md)+0.25rem)] bg-muted p-1 data-[orientation=vertical]:gap-y-0.5",
        line: "gap-2",
        ghost: "gap-x-0.5 gap-y-4 data-[orientation=vertical]:gap-y-0.5",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

const pillTrigger =
  "min-h-7 rounded-md px-2.5 py-1 has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 after:absolute after:inset-x-0 after:-inset-y-2 forced-colors:data-active:underline data-[orientation=vertical]:min-h-11 data-[orientation=vertical]:after:inset-y-0";

const keyTrigger = [
  pillTrigger,
  "[--key-base:var(--background)] [--key-down:oklch(from_var(--key-base)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.2_-_0.1)_c_h)] dark:[--key-base:oklch(from_var(--muted)_calc(l_+_0.06)_c_h)]",
  "pt-[3px] pb-[5px] [transition:color_150ms,padding_0s_100ms] not-data-active:not-data-disabled:not-active:hover:bg-foreground/5 active:not-data-disabled:pt-1 active:not-data-disabled:pb-1 active:not-data-disabled:text-foreground active:not-data-disabled:[transition:color_150ms] motion-reduce:active:not-data-disabled:pt-[3px] motion-reduce:active:not-data-disabled:pb-[5px]",
  "before:pointer-events-none before:absolute before:inset-x-0 before:top-px before:-bottom-px before:-z-5 before:rounded-[inherit] before:border before:border-[oklch(from_var(--key-down)_calc(l_+_clamp(0,(0.5_-_l)*1000,1)*0.195_-_0.085)_c_h)] before:bg-(--key-down) before:opacity-0 before:[transition:opacity_100ms_ease-out_100ms]",
  "active:not-data-disabled:before:opacity-100 active:not-data-disabled:before:[transition:none] motion-reduce:before:inset-y-0 motion-reduce:before:[transition:none]",
].join(" ");

const keyIndicator = [
  "rounded-md border border-[oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.5_-_l)*1000,1)*0.195_-_0.085)_c_h)] bg-(--key-fill) shadow-[inset_0_-2px_0_0_oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.5_-_l)*1000,1)*0.11_-_0.05)_c_h)] [--key-base:var(--background)] [--key-fill:var(--key-base)] dark:[--key-base:oklch(from_var(--muted)_calc(l_+_0.06)_c_h)]",
  "[--rise:100ms] [transition:translate_var(--slide,0s)_cubic-bezier(0.23,1,0.32,1),width_var(--slide,0s)_cubic-bezier(0.23,1,0.32,1),height_var(--slide,0s)_cubic-bezier(0.23,1,0.32,1),top_var(--rise)_ease-out_var(--rise),box-shadow_var(--rise)_ease-out_var(--rise),background-color_var(--rise)_ease-out_var(--rise),border-color_var(--rise)_ease-out_var(--rise)] motion-reduce:transition-none",
  "group-has-[[data-active]:active:not([data-disabled])]/tabs-list:top-px group-has-[[data-active]:active:not([data-disabled])]/tabs-list:[--key-fill:oklch(from_var(--key-base)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.2_-_0.1)_c_h)] group-has-[[data-active]:active:not([data-disabled])]/tabs-list:shadow-none group-has-[[data-active]:active:not([data-disabled])]/tabs-list:[--rise:0s] motion-reduce:group-has-[[data-active]:active:not([data-disabled])]/tabs-list:top-0",
].join(" ");

const triggerVariants: Record<Variant, string> = {
  default: keyTrigger,
  ghost: `${pillTrigger} transition-colors duration-150`,
  line: "min-h-11 rounded-sm px-1 py-1.5 font-medium transition-colors duration-150 data-[orientation=vertical]:px-3",
};

const indicatorVariants: Record<Variant, string> = {
  default: keyIndicator,
  line: "border-b-2 border-foreground data-[orientation=vertical]:border-e-2 data-[orientation=vertical]:border-b-0",
  ghost: "rounded-md bg-foreground/8",
};

function Tabs({
  className,
  orientation = "horizontal",
  onValueChange,
  ...props
}: TabsPrimitive.Root.Props & {
  orientation?: "horizontal" | "vertical";
}) {
  const [chosen, setChosen] = useState(false);

  return (
    <ChosenContext value={chosen}>
      <TabsPrimitive.Root
        data-slot="tabs"
        orientation={orientation}
        className={cn(
          "group/tabs flex gap-2 data-[orientation=horizontal]:flex-col",
          className,
        )}
        onValueChange={(value, details) => {
          onValueChange?.(value, details);
          if (details.reason === "none" && !details.isCanceled) setChosen(true);
        }}
        {...props}
      />
    </ChosenContext>
  );
}

function TabsList({
  className,
  variant = "default",
  children,
  ...props
}: TabsPrimitive.List.Props & VariantProps<typeof tabsListVariants>) {
  const chosen = useContext(ChosenContext);
  const look = variant ?? "default";

  return (
    <TabsPrimitive.List
      data-slot="tabs-list"
      data-variant={look}
      className={cn(tabsListVariants({ variant }), className)}
      {...props}
    >
      <VariantContext value={look}>{children}</VariantContext>
      <TabsPrimitive.Indicator
        data-slot="tabs-indicator"
        renderBeforeHydration
        className={cn(
          "pointer-events-none absolute top-0 left-0 -z-10 h-(--active-tab-height) w-(--active-tab-width) translate-x-(--active-tab-left) translate-y-(--active-tab-top)",
          indicatorVariants[look],
          chosen &&
            (look === "default"
              ? "[--slide:200ms]"
              : "transition-[translate,width,height] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none"),
        )}
      />
    </TabsPrimitive.List>
  );
}

function TabsTrigger({ className, ...props }: TabsPrimitive.Tab.Props) {
  const variant = useContext(VariantContext);

  return (
    <TabsPrimitive.Tab
      data-slot="tabs-trigger"
      className={cn(
        "relative inline-flex min-w-11 cursor-pointer items-center justify-center gap-1.5 text-center text-sm whitespace-normal wrap-break-word select-none outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:text-foreground data-[orientation=vertical]:justify-start data-[orientation=vertical]:text-start motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        triggerVariants[variant],
        className,
      )}
      {...props}
    />
  );
}

function TabsContent({ className, ...props }: TabsPrimitive.Panel.Props) {
  return (
    <TabsPrimitive.Panel
      data-slot="tabs-content"
      className={cn(
        "min-w-0 flex-1 text-sm outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants };
