"use client";

import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import { cn } from "cn";

type FrameProps = useRender.ComponentProps<"div">;

function Frame({ className, render, ...props }: FrameProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn(
          "rounded-(--frame-radius) bg-muted p-1 [--frame-radius:calc(var(--radius)*1.6)] dark:bg-muted/50 dark:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.07)] print:border forced-colors:border",
          className,
        ),
      },
      { "data-slot": "frame", ...props } as FrameProps,
    ),
  });
}

function FrameHeader({ className, render, ...props }: FrameProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn(
          "flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 pt-0 pe-1.5 pb-1 ps-3",
          className,
        ),
      },
      { "data-slot": "frame-header", ...props } as FrameProps,
    ),
  });
}

function FrameTitle({ className, render, ...props }: FrameProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn("min-w-0 text-sm font-medium wrap-break-word", className),
      },
      { "data-slot": "frame-title", ...props } as FrameProps,
    ),
  });
}

function FrameDescription({
  className,
  render,
  ...props
}: useRender.ComponentProps<"p">) {
  return useRender({
    defaultTagName: "p",
    render,
    props: mergeProps<"p">(
      {
        className: cn(
          "min-w-0 text-xs text-muted-foreground wrap-break-word",
          className,
        ),
      },
      {
        "data-slot": "frame-description",
        ...props,
      } as useRender.ComponentProps<"p">,
    ),
  });
}

function FramePanel({ className, render, ...props }: FrameProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn(
          "rounded-[max(0px,calc(var(--frame-radius,calc(var(--radius)*1.6))-0.25rem))] bg-background p-3 wrap-break-word forced-colors:border [[data-slot=frame-panel]+&]:mt-1",
          className,
        ),
      },
      { "data-slot": "frame-panel", ...props } as FrameProps,
    ),
  });
}

function FrameFooter({ className, render, ...props }: FrameProps) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn(
          "flex min-h-11 flex-wrap items-center gap-x-3 gap-y-1 pt-1 pe-1.5 pb-0 ps-3 text-sm text-muted-foreground wrap-anywhere",
          className,
        ),
      },
      { "data-slot": "frame-footer", ...props } as FrameProps,
    ),
  });
}

export {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
};
