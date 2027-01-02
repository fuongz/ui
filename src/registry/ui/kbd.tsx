import { cn } from "cn";
import type { ComponentProps } from "react";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const variants = {
  raised:
    "h-6 min-w-6 rounded-[calc(var(--radius)*0.6)] border border-[oklch(from_var(--card)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.195_-_0.085)_c_h)] bg-card pb-0.5 text-foreground shadow-[inset_0_-2px_0_0_oklch(from_var(--card)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.11_-_0.05)_c_h)] data-held:border-[oklch(from_var(--card)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.395_-_0.185)_c_h)] data-held:bg-[oklch(from_var(--card)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.2_-_0.1)_c_h)] data-held:pb-0 data-held:shadow-none motion-reduce:data-held:pb-0.5",
  flat: "h-5 min-w-5 rounded-sm bg-muted text-muted-foreground data-held:bg-[oklch(from_var(--muted)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.24_-_0.12)_c_h)] data-held:text-foreground",
};

const inButton = [
  "in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:h-5 in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:min-w-5 in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:rounded-[calc(var(--radius)*0.5)] in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:border-0 in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:pb-0 in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:shadow-none",
  "in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:bg-[oklch(from_var(--face,var(--background))_calc(l_+_clamp(0,(0.44_-_l)*1000,1)*0.16_-_clamp(0,(0.62_-_l)*1000,1)*0.16_+_clamp(0,(0.75_-_l)*1000,1)*0.15_-_0.06)_c_h)]",
  "in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:text-[oklch(from_var(--face,var(--background))_calc(clamp(0,(0.62_-_l)*1000,1)*(0.98_-_clamp(0,(0.44_-_l)*1000,1)*0.03)_+_(1_-_clamp(0,(0.62_-_l)*1000,1))*(0.1_+_clamp(0,(l_-_0.75)*2,0.32)))_calc(c*0.25)_h)]",
  "in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:data-held:pb-0 motion-reduce:in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:data-held:pb-0",
  "in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:data-held:bg-[oklch(from_var(--face,var(--background))_calc(l_+_clamp(0,(0.3_-_l)*1000,1)*0.34_-_clamp(0,(0.62_-_l)*1000,1)*0.33_+_clamp(0,(0.75_-_l)*1000,1)*0.32_-_0.15)_c_h)]",
  "in-[:is([data-slot=button],[data-button]:is([data-slot$=-trigger],[data-slot$=-close]))]:data-held:text-[oklch(from_var(--face,var(--background))_calc(clamp(0,(0.62_-_l)*1000,1)*0.99_+_(1_-_clamp(0,(0.62_-_l)*1000,1))*0.1)_calc(c*0.25)_h)]",
];

function Kbd({
  className,
  variant = "raised",
  ...props
}: ComponentProps<"kbd"> & { variant?: keyof typeof variants }) {
  return (
    <kbd
      data-slot="kbd"
      className={cn(
        "pointer-events-none inline-flex w-fit items-center justify-center gap-1 px-1.5 font-sans text-xs leading-none font-medium whitespace-nowrap transition-[background-color,border-color,box-shadow,color,translate] duration-75 ease-out motion-reduce:transition-none data-held:translate-y-px motion-reduce:data-held:translate-y-0 forced-colors:data-held:bg-[Highlight] forced-colors:data-held:border-[Highlight] forced-colors:data-held:text-[HighlightText] forced-colors:data-held:[forced-color-adjust:none] [&_svg:not([class*='size-'])]:size-3",
        variants[variant],
        inButton,
        className,
      )}
      {...props}
    />
  );
}

function KbdGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <kbd
      data-slot="kbd-group"
      className={cn(
        "inline-flex items-center gap-1 font-sans has-[>span]:items-baseline",
        className,
      )}
      {...props}
    />
  );
}

export { Kbd, KbdGroup };
