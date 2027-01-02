"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import { type Ref, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const restingEdge =
  "not-data-checked:[--edge:color-mix(in_oklab,var(--input),var(--foreground)_calc(var(--radio-group-down)*14%))] contrast-more:[--input:color-mix(in_oklab,var(--foreground)_50%,var(--background))]";
const checkedPress = "data-checked:[--radio-group-down:1]";

const radioGroupItemVariants = cva([
  "group/radio-group relative inline-flex size-5 shrink-0 items-center justify-center border border-(--edge) bg-(--key-fill) text-(--key-text) outline-none after:absolute after:-inset-[11px] rounded-full",
  "translate-y-[calc(var(--radio-group-down)*1px)] pb-[calc((1-var(--radio-group-down))*2px)] shadow-[inset_0_calc((var(--radio-group-down)-1)*2px)_0_0_var(--key-lip)] [--radio-group-down:0] motion-reduce:translate-y-0 motion-reduce:pb-0.5",
  "transition-[background-color,border-color,box-shadow,color,translate] duration-150 ease-out motion-reduce:transition-none",
  "[--surface:var(--background)] dark:[--surface:var(--card)]",
  "[--edge:var(--key-ring)] [--key-base:var(--surface)] [--key-fill:var(--key-base)] [--key-text:var(--foreground)] [--lip-down:0.05] [--lip-up:0.06] [--ring-down:0.085] [--ring-up:0.11]",
  "[--key-push:oklch(from_var(--key-text)_calc((0.6_-_l)*1000)_0_0)]",
  "[--key-hover:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_12%)_clamp(0.3,l,max(0.87,l_-_0.055))_c_h)]",
  "[--key-active:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_20%)_clamp(0.36,l,max(0.83,l_-_0.09))_c_h)]",
  "[--key-ring:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*(var(--ring-up)_+_var(--ring-down))_-_var(--ring-down))_c_h)]",
  "[--key-lip:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*(var(--lip-up)_+_var(--lip-down))_-_var(--lip-down))_c_h)]",
  "data-checked:[--key-base:var(--primary)] data-checked:[--key-text:var(--primary-foreground)] data-checked:[--lip-down:0.09] data-checked:[--lip-up:0.08] data-checked:[--ring-down:0.1] data-checked:[--ring-up:0.12]",
  restingEdge,
  checkedPress,
  "not-data-disabled:not-data-readonly:hover:[--key-fill:var(--key-hover)] not-data-disabled:not-data-readonly:[label:hover_&]:[--key-fill:var(--key-hover)]",
  "not-data-disabled:not-data-readonly:active:[--key-fill:var(--key-active)] not-data-disabled:not-data-readonly:active:[--radio-group-down:1]",
  "not-data-disabled:not-data-readonly:[label:active_&]:[--key-fill:var(--key-active)] not-data-disabled:not-data-readonly:[label:active_&]:[--radio-group-down:1]",
  "not-data-disabled:not-data-readonly:[&:has(+input:active,+input+label:active,+input[type=hidden]+input:active)]:[--key-fill:var(--key-active)] not-data-disabled:not-data-readonly:[&:has(+input:active,+input+label:active,+input[type=hidden]+input:active)]:[--radio-group-down:1]",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)]",
  "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 forced-colors:aria-invalid:border-dashed",
  "not-data-disabled:data-readonly:shadow-none not-data-checked:not-data-disabled:data-readonly:[--key-fill:var(--muted)] data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:border-[CanvasText]",
]);

function useResettable(
  value: unknown,
  defaultValue: unknown,
  ref: Ref<HTMLDivElement> | undefined,
) {
  const [own, setOwn] = useState(defaultValue ?? null);
  const first = useRef(defaultValue ?? null);
  first.current = defaultValue ?? null;
  const group = useRef<HTMLDivElement>(null);
  const controlled = value !== undefined;

  const attach = useCallback(
    (node: HTMLDivElement | null) => {
      group.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    },
    [ref],
  );

  useEffect(() => {
    const node = group.current;
    if (!node || controlled) return;
    const inputs = () => [
      ...node.querySelectorAll<HTMLInputElement>("input[type=radio]"),
    ];
    let timer: ReturnType<typeof setTimeout>;
    const restore = (event: Event) => {
      if (event.defaultPrevented) return;
      flushSync(() => setOwn(first.current));
      for (const input of inputs())
        input.checked =
          input.previousElementSibling?.getAttribute("aria-checked") === "true";
    };
    const reset = (event: Event) => {
      if (inputs().some((input) => input.form === event.target))
        timer = setTimeout(restore, 0, event);
    };
    const root = node.getRootNode();
    root.addEventListener("reset", reset, true);
    return () => {
      clearTimeout(timer);
      root.removeEventListener("reset", reset, true);
    };
  }, [controlled]);

  return { value: controlled ? value : own, setOwn, attach };
}

function RadioGroup({
  className,
  value,
  defaultValue,
  onValueChange,
  ref,
  ...props
}: RadioGroupPrimitive.Props) {
  const state = useResettable(value, defaultValue, ref);

  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid gap-5", className as string | undefined)}
      value={state.value}
      onValueChange={(next, details) => {
        onValueChange?.(next, details);
        if (!details.isCanceled) state.setOwn(next);
      }}
      ref={state.attach}
      {...props}
    />
  );
}

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(radioGroupItemVariants(), className as string | undefined)}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className="size-2 rounded-full bg-current forced-colors:bg-[CanvasText]"
      />
    </RadioPrimitive.Root>
  );
}

export { RadioGroup, RadioGroupItem, radioGroupItemVariants };
