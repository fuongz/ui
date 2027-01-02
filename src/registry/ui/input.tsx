import type { Input as InputPrimitive } from "@base-ui/react/input";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import type { ComponentProps } from "react";
import { InputControl } from "@/registry/ui/input-picker";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const restingEdge =
  "border-input contrast-more:[--input:color-mix(in_oklab,var(--foreground)_50%,var(--background))]";

const pickerTypes = ["date", "time", "month", "week", "datetime-local", "file"];

const inputVariants = cva(
  [
    "w-full min-w-0 border bg-(--surface) text-base outline-none [--surface:var(--background)] placeholder:text-muted-foreground disabled:pointer-events-none disabled:opacity-50 sm:pointer-fine:text-sm dark:[--surface:var(--card)]",
    "transition-[background-color,border-color,box-shadow] duration-150 ease-out motion-reduce:transition-none",
    restingEdge,
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-solid focus-visible:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)]",
    "aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 forced-colors:aria-invalid:border-dashed",
    "autofill:shadow-[inset_0_0_0_100px_var(--surface)] autofill:[-webkit-text-fill-color:var(--foreground)] autofill:[caret-color:var(--foreground)]",
    "file:me-3 file:h-6 file:cursor-pointer file:border-0 file:bg-transparent file:p-0 file:font-medium file:text-foreground [&[type=file]]:leading-6",
    "scheme-light dark:scheme-dark [&::-webkit-calendar-picker-indicator]:opacity-57 [&::-webkit-calendar-picker-indicator]:grayscale [&::-webkit-calendar-picker-indicator]:focus-visible:opacity-100 forced-colors:[&::-webkit-calendar-picker-indicator]:opacity-100 [&::-webkit-date-and-time-value]:min-h-[1lh] [&::-webkit-date-and-time-value]:text-start [&::-webkit-search-cancel-button]:grayscale [&::-webkit-search-decoration]:appearance-none",
  ],
  {
    variants: {
      size: {
        xs: "h-7 rounded-[calc(var(--radius-lg)*0.8)] in-data-[slot=button-group]:rounded-lg px-2.5 [&[type=file]]:py-px",
        sm: "h-8 rounded-[calc(var(--radius-lg)*0.9)] in-data-[slot=button-group]:rounded-lg px-3 [&[type=file]]:py-[3px]",
        default: "h-9 rounded-lg px-3 [&[type=file]]:py-[5px]",
        lg: "h-10 rounded-[calc(var(--radius-lg)*1.1)] px-3.5 [&[type=file]]:py-[7px]",
      },
    },
    defaultVariants: {
      size: "default",
    },
  },
);

function Input({
  className,
  size = "default",
  ...props
}: Omit<InputPrimitive.Props, "size" | "ref"> &
  Pick<ComponentProps<"input">, "ref"> &
  VariantProps<typeof inputVariants>) {
  const picker = pickerTypes.includes(props.type ?? "");
  return (
    <InputControl
      picker={picker}
      data-slot="input"
      data-size={size}
      className={cn(
        inputVariants({ size }),
        picker && "data-empty:text-muted-foreground",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

export { Input, inputVariants };
