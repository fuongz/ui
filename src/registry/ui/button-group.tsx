import { mergeProps } from "@base-ui/react/merge-props";
import { Separator as SeparatorPrimitive } from "@base-ui/react/separator";
import { useRender } from "@base-ui/react/use-render";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const buttonGroupVariants = cva(
  [
    "isolate flex w-fit max-w-full min-w-0 items-stretch has-[>[data-slot=button-group]]:gap-2 has-[>[data-slot=button-group]]:flex-wrap",
    "[&>:where([data-slot^=input])]:relative [&>:where([data-slot^=input])]:z-1",
    "[&>:where([data-slot])[aria-invalid=true]]:relative [&>:where([data-slot])[aria-invalid=true]]:z-10",
    "[&>[data-slot]:focus-visible]:relative [&>[data-slot]:focus-visible]:z-20",
  ],
  {
    variants: {
      orientation: {
        horizontal: [
          "[&>:where([data-slot^=input].w-full)]:flex-1",
          "[&>:where([data-slot=input].w-full.min-w-0)]:min-w-24 [&>:where([data-slot=input-group].w-full.min-w-0)]:min-w-36",
          "[&:where(:not(:has(>[data-slot=button-group])))>[data-slot]:has(~[data-slot])]:rounded-e-none",
          "[&:where(:not(:has(>[data-slot=button-group])))>[data-slot]~[data-slot]]:rounded-s-none",
          "[&:where(:not(:has(>[data-slot=button-group])))>[data-slot]~[data-slot]]:-ms-px",
          "[&>[data-slot]:has(+[data-slot=button-group-separator]):not([aria-invalid=true])]:border-e-0",
          "[&>[data-slot]:has(+:not([data-slot])+[data-slot=button-group-separator]):not([aria-invalid=true])]:border-e-0",
          "[&>[data-slot][data-slot=button-group-separator]+[data-slot]]:ms-0",
          "[&>[data-slot=button-group-separator]+[data-slot]:not([aria-invalid=true])]:border-s-0",
          "[&>[data-slot]:has(~[data-slot])::after]:end-0 [&>[data-slot]~[data-slot]::after]:start-0",
        ],
        vertical: [
          "flex-col [&>[data-slot=button-group-text]]:min-h-9 [&>[data-slot=button-group-text]]:justify-center [&>[data-slot=button-group-text]]:text-center [&>[data-slot=select-trigger]]:min-w-full",
          "[&:where(:not(:has(>[data-slot=button-group])))>[data-slot]:has(~[data-slot])]:rounded-b-none",
          "[&:where(:not(:has(>[data-slot=button-group])))>[data-slot]~[data-slot]]:rounded-t-none",
          "[&:where(:not(:has(>[data-slot=button-group])))>[data-slot]~[data-slot]]:-mt-px",
          "[&>[data-slot]:has(+[data-slot=button-group-separator]):not([aria-invalid=true])]:border-b-0",
          "[&>[data-slot]:has(+:not([data-slot])+[data-slot=button-group-separator]):not([aria-invalid=true])]:border-b-0",
          "[&>[data-slot][data-slot=button-group-separator]+[data-slot]]:mt-0",
          "[&>[data-slot=button-group-separator]+[data-slot]:not([aria-invalid=true])]:border-t-0",
          "[&>[data-slot]:has(~[data-slot])::after]:bottom-0 [&>[data-slot]~[data-slot]::after]:top-0",
        ],
      },
    },
    defaultVariants: {
      orientation: "horizontal",
    },
  },
);

function ButtonGroup({
  className,
  orientation = "horizontal",
  ...props
}: ComponentProps<"div"> & VariantProps<typeof buttonGroupVariants>) {
  return (
    // biome-ignore lint/a11y/useSemanticElements: a fieldset is for form fields
    <div
      role="group"
      data-slot="button-group"
      data-orientation={orientation}
      className={cn(buttonGroupVariants({ orientation }), className)}
      {...props}
    />
  );
}

function ButtonGroupText({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn(
          "flex min-w-0 items-center gap-2 overflow-hidden text-ellipsis not-has-[>*]:block not-has-[>*]:content-center [&>span]:min-w-0 [&>span]:truncate rounded-lg border border-input bg-muted contrast-more:[--input:color-mix(in_oklab,var(--foreground)_50%,var(--background))] px-3 text-sm whitespace-nowrap in-[[data-slot=button-group]:has(>input,>[data-slot=input-group])]:text-base sm:pointer-fine:text-sm [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
          className,
        ),
      },
      props,
    ),
    render,
    state: { slot: "button-group-text" },
  });
}

function ButtonGroupSeparator({
  className,
  orientation = "vertical",
  ...props
}: SeparatorPrimitive.Props & {
  orientation?: "horizontal" | "vertical";
}) {
  return (
    <SeparatorPrimitive
      data-slot="button-group-separator"
      orientation={orientation}
      className={cn(
        "relative z-1 shrink-0 self-center bg-muted-foreground/40 data-[orientation=horizontal]:-mt-px data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-[calc(100%-1.5rem)] data-[orientation=vertical]:-ms-px data-[orientation=vertical]:mb-0.5 data-[orientation=vertical]:h-4 data-[orientation=vertical]:w-px forced-colors:bg-[CanvasText]",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

export {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
};
