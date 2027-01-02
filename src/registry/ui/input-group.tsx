"use client";

import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps, MouseEvent } from "react";
import { Button } from "@/registry/ui/button";
import { Input, inputVariants } from "@/registry/ui/input";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

type Size = "xs" | "sm" | "default" | "lg";

const sizes = {
  xs: "in-data-[slot=button-group]:[--input-group-button-radius:calc(var(--radius-lg)-4px)] [--input-group-button-radius:calc(var(--radius-lg)*0.8-4px)] [--input-group-button:1.25rem] [--input-group-kbd:3px] [--input-group-pad:0.625rem] [--input-group-row:1.625rem]",
  sm: "in-data-[slot=button-group]:[--input-group-button-radius:calc(var(--radius-lg)-4px)] [--input-group-button-radius:calc(var(--radius-lg)*0.9-4px)] [--input-group-button:1.5rem] [--input-group-kbd:5px] [--input-group-pad:0.75rem] [--input-group-row:1.875rem]",
  default:
    "[--input-group-button-radius:calc(var(--radius-lg)-4px)] [--input-group-button:1.75rem] [--input-group-kbd:7px] [--input-group-pad:0.75rem] [--input-group-row:2.125rem]",
  lg: "[--input-group-button-radius:calc(var(--radius-lg)*1.1-4px)] [--input-group-button:2rem] [--input-group-kbd:9px] [--input-group-pad:0.875rem] [--input-group-row:2.375rem]",
};

const shell = [
  "group/input-group relative flex items-center px-0",
  "has-[[data-slot=input-group-control]:focus-visible]:outline-2 has-[[data-slot=input-group-control]:focus-visible]:outline-offset-2 has-[[data-slot=input-group-control]:focus-visible]:outline-solid has-[[data-slot=input-group-control]:focus-visible]:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)]",
  "has-[[data-slot=input-group-control][aria-invalid=true]]:border-destructive has-[[data-slot=input-group-control][aria-invalid=true]]:ring-3 has-[[data-slot=input-group-control][aria-invalid=true]]:ring-destructive/20 dark:has-[[data-slot=input-group-control][aria-invalid=true]]:ring-destructive/40 forced-colors:has-[[data-slot=input-group-control][aria-invalid=true]]:border-dashed",
  "has-[[data-slot=input-group-control]:disabled]:opacity-50",
  "has-[>textarea]:h-auto has-[>[data-align^=block]]:h-auto has-[>[data-align^=block]]:flex-col",
];

const control = [
  "min-w-16 flex-1 rounded-[inherit] border-0 bg-transparent px-(--input-group-pad) focus-visible:outline-0 aria-invalid:ring-0 disabled:opacity-100",
  "group-has-[>[data-align=inline-start]]/input-group:ps-3 group-has-[>[data-align=inline-end]]/input-group:pe-3",
];

function InputGroup({
  className,
  size = "default",
  ...props
}: ComponentProps<"div"> & { size?: Size }) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset cannot be laid out as one field
    <div
      data-slot="input-group"
      data-size={size}
      role="group"
      className={cn(inputVariants({ size }), shell, sizes[size], className)}
      {...props}
    />
  );
}

const inputGroupAddonVariants = cva(
  "flex shrink-0 cursor-text items-center gap-2 text-muted-foreground select-none has-[>[data-slot=input-group-text]]:min-w-0 has-[>[data-slot=input-group-text]]:shrink [&>svg]:shrink-0 [&>svg:not([class*='size-'])]:size-4",
  {
    variants: {
      align: {
        "inline-start":
          "order-first ps-(--input-group-pad) has-[>button]:ps-[3px] has-[>kbd]:ps-(--input-group-kbd)",
        "inline-end":
          "order-last pe-(--input-group-pad) has-[>button]:pe-[3px] has-[>kbd]:pe-(--input-group-kbd)",
        "block-start":
          "order-first w-full px-(--input-group-pad) pt-2 text-sm has-[>button]:px-2",
        "block-end":
          "order-last w-full px-(--input-group-pad) pb-2 text-sm has-[>button]:px-2",
      },
    },
    defaultVariants: {
      align: "inline-start",
    },
  },
);

const interactive =
  "a, button, input, select, textarea, label, [role=button], [tabindex]";

function controlFor(event: MouseEvent<HTMLDivElement>) {
  const target = event.target as Element;
  if (!event.currentTarget.contains(target)) return null;
  const hit = target.closest(interactive);
  if (hit && event.currentTarget.contains(hit)) return null;
  return event.currentTarget.parentElement?.querySelector<HTMLElement>(
    "[data-slot=input-group-control]",
  );
}

function InputGroupAddon({
  className,
  align = "inline-start",
  onClick,
  onMouseDown,
  ...props
}: ComponentProps<"div"> & VariantProps<typeof inputGroupAddonVariants>) {
  return (
    // biome-ignore lint/a11y/noStaticElementInteractions: a pointer shortcut to the control, which the keyboard reaches by itself
    // biome-ignore lint/a11y/useKeyWithClickEvents: as above
    <div
      data-slot="input-group-addon"
      data-align={align}
      className={cn(inputGroupAddonVariants({ align }), className)}
      onMouseDown={(event) => {
        onMouseDown?.(event);
        if (controlFor(event)) event.preventDefault();
      }}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) controlFor(event)?.focus();
      }}
      {...props}
    />
  );
}

const buttonSizes = {
  xs: "[--input-group-button:1.5rem]",
  sm: "[--input-group-button:1.75rem]",
  icon: "w-(--input-group-button) px-0",
  "icon-xs": "w-(--input-group-button) px-0 [--input-group-button:1.5rem]",
  "icon-sm": "w-(--input-group-button) px-0 [--input-group-button:1.75rem]",
};

function InputGroupButton({
  className,
  type = "button",
  variant = "ghost",
  size,
  ...props
}: Omit<ComponentProps<typeof Button>, "size"> & {
  size?: "xs" | "sm" | "icon" | "icon-xs" | "icon-sm";
}) {
  return (
    <Button
      data-slot="input-group-button"
      type={type}
      variant={variant}
      size="sm"
      className={cn(
        "relative h-(--input-group-button) rounded-(--input-group-button-radius) px-2 in-data-[slot=button-group]:rounded-(--input-group-button-radius)",
        "after:absolute after:inset-x-[min(0px,calc((100%-40px)/2))] after:inset-y-[calc((var(--input-group-button)-42px)/2)] [button+&]:ms-[max(0px,calc(2rem-var(--input-group-button)))]",
        size && buttonSizes[size],
        className as string | undefined,
      )}
      {...props}
    />
  );
}

function InputGroupText({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="input-group-text"
      className={cn(
        "flex min-w-0 items-center gap-2 overflow-hidden text-ellipsis in-data-[align^=inline]:whitespace-nowrap not-has-[>*]:block [&>span]:min-w-0 [&>span]:truncate [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

function InputGroupInput({
  className,
  ...props
}: ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="input-group-control"
      className={cn(
        control,
        "h-full group-has-[>[data-align^=block]]/input-group:h-(--input-group-row) group-has-[>[data-align^=block]]/input-group:w-full group-has-[>[data-align^=block]]/input-group:flex-none",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

function InputGroupTextarea({
  className,
  ...props
}: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="input-group-control"
      className={cn(
        control,
        "field-sizing-content min-h-16 w-full resize-none py-2 text-base outline-none placeholder:text-muted-foreground sm:pointer-fine:text-sm",
        className,
      )}
      {...props}
    />
  );
}

export {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
};
