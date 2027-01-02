"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import MinusSignIcon from "@hugeicons/core-free-icons/MinusSignIcon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cva } from "class-variance-authority";
import { cn } from "cn";
import { type Ref, useCallback, useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const restingEdge =
  "not-data-checked:not-data-indeterminate:[--edge:color-mix(in_oklab,var(--input),var(--foreground)_calc(var(--checkbox-down)*14%))] contrast-more:[--input:color-mix(in_oklab,var(--foreground)_50%,var(--background))]";
const checkedPress =
  "data-checked:[--checkbox-down:1] data-indeterminate:[--checkbox-down:1]";

const checkboxVariants = cva([
  "group/checkbox relative inline-flex size-5 shrink-0 items-center justify-center border border-(--edge) bg-(--key-fill) text-(--key-text) outline-none after:absolute after:-inset-[11px] rounded-[calc(var(--radius)*0.6)]",
  "translate-y-[calc(var(--checkbox-down)*1px)] pb-[calc((1-var(--checkbox-down))*2px)] shadow-[inset_0_calc((var(--checkbox-down)-1)*2px)_0_0_var(--key-lip)] [--checkbox-down:0] motion-reduce:translate-y-0 motion-reduce:pb-0.5",
  "transition-[background-color,border-color,box-shadow,color,translate] duration-150 ease-out motion-reduce:transition-none",
  "[--surface:var(--background)] dark:[--surface:var(--card)]",
  "[--edge:var(--key-ring)] [--key-base:var(--surface)] [--key-fill:var(--key-base)] [--key-text:var(--foreground)] [--lip-down:0.05] [--lip-up:0.06] [--ring-down:0.085] [--ring-up:0.11]",
  "[--key-push:oklch(from_var(--key-text)_calc((0.6_-_l)*1000)_0_0)]",
  "[--key-hover:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_12%)_clamp(0.3,l,max(0.87,l_-_0.055))_c_h)]",
  "[--key-active:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_20%)_clamp(0.36,l,max(0.83,l_-_0.09))_c_h)]",
  "[--key-ring:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*(var(--ring-up)_+_var(--ring-down))_-_var(--ring-down))_c_h)]",
  "[--key-lip:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*(var(--lip-up)_+_var(--lip-down))_-_var(--lip-down))_c_h)]",
  "data-checked:[--key-base:var(--primary)] data-checked:[--key-text:var(--primary-foreground)] data-checked:[--lip-down:0.09] data-checked:[--lip-up:0.08] data-checked:[--ring-down:0.1] data-checked:[--ring-up:0.12]",
  "data-indeterminate:[--key-base:var(--primary)] data-indeterminate:[--key-text:var(--primary-foreground)] data-indeterminate:[--lip-down:0.09] data-indeterminate:[--lip-up:0.08] data-indeterminate:[--ring-down:0.1] data-indeterminate:[--ring-up:0.12]",
  restingEdge,
  checkedPress,
  "not-data-disabled:not-data-readonly:hover:[--key-fill:var(--key-hover)] not-data-disabled:not-data-readonly:[label:hover_&]:[--key-fill:var(--key-hover)]",
  "not-data-disabled:not-data-readonly:active:[--key-fill:var(--key-active)] not-data-disabled:not-data-readonly:active:[--checkbox-down:1]",
  "not-data-disabled:not-data-readonly:[label:active_&]:[--key-fill:var(--key-active)] not-data-disabled:not-data-readonly:[label:active_&]:[--checkbox-down:1]",
  "not-data-disabled:not-data-readonly:[&:has(+input:active,+input+label:active,+input[type=hidden]+input:active)]:[--key-fill:var(--key-active)] not-data-disabled:not-data-readonly:[&:has(+input:active,+input+label:active,+input[type=hidden]+input:active)]:[--checkbox-down:1]",
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)]",
  "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 forced-colors:aria-invalid:border-dashed",
  "not-data-disabled:data-readonly:shadow-none not-data-checked:not-data-indeterminate:not-data-disabled:data-readonly:[--key-fill:var(--muted)] data-disabled:pointer-events-none data-disabled:opacity-50 forced-colors:border-[CanvasText]",
]);

function useResettable(
  checked: boolean | undefined,
  defaultChecked: boolean,
  inputRef: Ref<HTMLInputElement> | undefined,
) {
  const [own, setOwn] = useState(defaultChecked);
  const first = useRef(defaultChecked);
  first.current = defaultChecked;
  const input = useRef<HTMLInputElement>(null);
  const controlled = checked !== undefined;

  const attach = useCallback(
    (node: HTMLInputElement | null) => {
      input.current = node;
      if (typeof inputRef === "function") return inputRef(node);
      if (inputRef) inputRef.current = node;
    },
    [inputRef],
  );

  useEffect(() => {
    const node = input.current;
    if (!node || controlled) return;
    let timer: ReturnType<typeof setTimeout>;
    const restore = (event: Event) => {
      if (event.defaultPrevented) return;
      flushSync(() => setOwn(first.current));
      let root = node.previousElementSibling;
      while (root?.matches("input")) root = root.previousElementSibling;
      const shown = root?.getAttribute("aria-checked");
      node.checked = shown === "mixed" ? first.current : shown === "true";
    };
    const reset = (event: Event) => {
      if (event.target === node.form) timer = setTimeout(restore, 0, event);
    };
    const root = node.getRootNode();
    root.addEventListener("reset", reset, true);
    return () => {
      clearTimeout(timer);
      root.removeEventListener("reset", reset, true);
    };
  }, [controlled]);

  return { checked: checked ?? own, setOwn, attach };
}

function Checkbox({
  className,
  checked,
  defaultChecked,
  onCheckedChange,
  inputRef,
  ...props
}: CheckboxPrimitive.Root.Props) {
  const state = useResettable(checked, defaultChecked ?? false, inputRef);

  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(checkboxVariants(), className as string | undefined)}
      checked={state.checked}
      onCheckedChange={(next, details) => {
        onCheckedChange?.(next, details);
        if (!details.isCanceled) state.setOwn(next);
      }}
      inputRef={state.attach}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="flex"
      >
        <HugeiconsIcon
          icon={Tick02Icon}
          strokeWidth={2}
          aria-hidden="true"
          className="size-3.5 group-data-indeterminate/checkbox:hidden"
        />
        <HugeiconsIcon
          icon={MinusSignIcon}
          strokeWidth={2}
          aria-hidden="true"
          className="hidden size-3.5 group-data-indeterminate/checkbox:block"
        />
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox, checkboxVariants };
