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
  "h-7 rounded-md px-2.5 has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 after:absolute after:inset-x-0 after:-inset-y-2 forced-colors:data-active:underline data-[orientation=vertical]:h-11 data-[orientation=vertical]:after:inset-y-0";

const triggerVariants: Record<Variant, string> = {
  default: pillTrigger,
  ghost: pillTrigger,
  line: "h-11 rounded-sm px-1 font-medium data-[orientation=vertical]:px-3",
};

const indicatorVariants: Record<Variant, string> = {
  default:
    "rounded-md bg-background shadow-sm dark:bg-foreground/8 dark:shadow-none",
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
            "transition-[translate,width,height] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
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
        "relative inline-flex min-w-11 cursor-pointer items-center justify-center gap-1.5 text-sm whitespace-nowrap outline-ring transition-colors duration-150 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-active:text-foreground data-[orientation=vertical]:justify-start motion-reduce:transition-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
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
        "min-w-0 flex-1 text-sm outline-ring focus-visible:outline-2 focus-visible:outline-offset-2",
        className,
      )}
      {...props}
    />
  );
}

export { Tabs, TabsContent, TabsList, TabsTrigger, tabsListVariants };
