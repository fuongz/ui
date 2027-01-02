import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { cloneElement, isValidElement, type ReactNode } from "react";
import { Kbd, KbdGroup } from "@/registry/ui/kbd";
import { Spinner } from "@/registry/ui/spinner";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const keycap = [
  "border-(--key-ring) bg-(--key-fill) pb-0.5 text-(--key-text) [--face:var(--key-fill)] [--key-fill:var(--key-base)] [--lip:1px]",
  "[--key-push:oklch(from_var(--key-text)_calc((0.6_-_l)*1000)_0_0)]",
  "[--key-hover:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_12%)_clamp(0.3,l,max(0.87,l_-_0.055))_c_h)]",
  "[--key-active:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_20%)_clamp(0.36,l,max(0.83,l_-_0.09))_c_h)]",
  "hover:[--key-fill:var(--key-hover)] aria-expanded:[--key-fill:var(--key-hover)] active:[--key-fill:var(--key-active)]",
  "[--key-ring:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*(var(--ring-up,0.12)_+_var(--ring-down,0.1))_-_var(--ring-down,0.1))_c_h)]",
  "[--key-lip:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*(var(--lip-up,0.08)_+_var(--lip-down,0.09))_-_var(--lip-down,0.09))_c_h)]",
  "shadow-[inset_0_-2px_0_0_var(--key-lip)]",
  "active:pb-0 active:shadow-[inset_0_0_0_0_var(--key-lip)] active:not-aria-[haspopup]:translate-y-0 motion-reduce:active:pb-0.5",
];

const buttonVariants = cva(
  "group/button inline-flex shrink-0 items-center justify-center align-middle rounded-lg border border-transparent bg-clip-padding text-[0.9375rem] font-medium whitespace-nowrap transition-[background-color,border-color,color,box-shadow,opacity,translate] duration-150 ease-out outline-none select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] focus-visible:outline-solid active:not-aria-[haspopup]:translate-y-px motion-reduce:active:not-aria-[haspopup]:translate-y-0 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 motion-reduce:transition-none dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: [
          keycap,
          "[--key-base:var(--primary)] [--key-text:var(--primary-foreground)]",
        ],
        outline: [
          keycap,
          "[--key-base:var(--background)] [--key-text:var(--foreground)] [--ring-down:0.085] [--ring-up:0.11] [--lip-down:0.05] [--lip-up:0.06] dark:[--key-base:var(--card)]",
        ],
        secondary: [
          keycap,
          "[--key-base:oklch(from_var(--secondary)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.04_-_0.025)_c_h)] [--key-text:var(--secondary-foreground)] [--ring-down:0.14] [--ring-up:0.14]",
        ],
        ghost:
          "[--face:var(--background)] dark:[--face:var(--card)] hover:bg-muted hover:text-foreground hover:[--face:var(--muted)] aria-expanded:bg-muted aria-expanded:text-foreground aria-expanded:[--face:var(--muted)] dark:hover:bg-muted/50",
        destructive: [
          keycap,
          "[--key-base:var(--destructive)] [--key-text:oklch(from_var(--destructive)_calc((0.6_-_l)*1000)_0_0)]",
        ],
        link: [
          "[--face:var(--background)] dark:[--face:var(--card)] text-(--link-text) underline decoration-1 underline-offset-4 hover:decoration-2",
          "[--link-text:var(--primary)]",
          "supports-[color:color(from_red_xyz-d65_x_y_z)]:[--link-base:color(from_var(--primary)_srgb-linear_clamp(0,r,1)_clamp(0,g,1)_clamp(0,b,1))]",
          "supports-[color:color(from_red_xyz-d65_x_y_z)]:[--link-text:color(from_var(--link-base)_xyz-d65_calc(x_*_min(1,.1815_/_max(y,.01)))_calc(y_*_min(1,.1815_/_max(y,.01)))_calc(z_*_min(1,.1815_/_max(y,.01))))]",
          "dark:supports-[color:color(from_red_xyz-d65_x_y_z)]:[--link-text:color(from_var(--link-base)_xyz-d65_calc(x_+_(.9505_-_x)_*_clamp(0,(.2138_-_y)_*_1000000,1)_*_(.216_-_y)_/_(1.0001_-_y))_calc(y_+_(1_-_y)_*_clamp(0,(.2138_-_y)_*_1000000,1)_*_(.216_-_y)_/_(1.0001_-_y))_calc(z_+_(1.089_-_z)_*_clamp(0,(.2138_-_y)_*_1000000,1)_*_(.216_-_y)_/_(1.0001_-_y)))]",
        ],
      },
      size: {
        default:
          "h-9 gap-1 px-[1.0625rem] has-data-[icon=inline-end]:pe-3.5 has-data-[icon=inline-start]:ps-3.5 has-[>[data-slot^=kbd]:nth-last-child(1_of_:not([data-processing]))]:pe-[calc(7px_-_var(--lip,0px))]",
        xs: "h-7 gap-1 rounded-[calc(var(--radius-lg)*0.8)] px-2.5 text-xs in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pe-2 has-data-[icon=inline-start]:ps-2 has-[>[data-slot^=kbd]:nth-last-child(1_of_:not([data-processing]))]:pe-[calc(5px_-_var(--lip,0px))] **:data-[slot=kbd]:h-4 **:data-[slot=kbd]:min-w-4 **:data-[slot=kbd]:px-1 **:data-[slot=kbd-group]:gap-0.5 [&_svg:not([class*='size-'])]:size-3",
        sm: "h-8 gap-1 rounded-[calc(var(--radius-lg)*0.9)] px-3 text-sm in-data-[slot=button-group]:rounded-lg has-data-[icon=inline-end]:pe-2.5 has-data-[icon=inline-start]:ps-2.5 has-[>[data-slot^=kbd]:nth-last-child(1_of_:not([data-processing]))]:pe-[calc(6px_-_var(--lip,0px))] **:data-[slot=kbd]:h-4.5 **:data-[slot=kbd]:min-w-4.5 **:data-[slot=kbd]:px-1 [&_svg:not([class*='size-'])]:size-3.5",
        lg: "h-10 gap-1.5 rounded-[calc(var(--radius-lg)*1.1)] px-5 has-data-[icon=inline-end]:pe-4 has-data-[icon=inline-start]:ps-4 has-[>[data-slot^=kbd]:nth-last-child(1_of_:not([data-processing]))]:pe-[calc(7px_-_var(--lip,0px))] **:data-[slot=kbd]:h-6 **:data-[slot=kbd]:min-w-6",
        icon: "size-9 has-[>[data-slot^=kbd]]:w-auto has-[>[data-slot^=kbd]]:min-w-9 has-[>[data-slot^=kbd]]:gap-1.5 has-[>[data-slot^=kbd]]:ps-[0.5625rem] has-[>[data-slot^=kbd]:nth-last-child(1_of_:not([data-processing]))]:pe-[calc(7px_-_var(--lip,0px))]",
        "icon-xs":
          "size-7 rounded-[calc(var(--radius-lg)*0.8)] in-data-[slot=button-group]:rounded-lg has-[>[data-slot^=kbd]]:w-auto has-[>[data-slot^=kbd]]:min-w-7 has-[>[data-slot^=kbd]]:gap-1 has-[>[data-slot^=kbd]]:ps-[0.4375rem] has-[>[data-slot^=kbd]:nth-last-child(1_of_:not([data-processing]))]:pe-[calc(5px_-_var(--lip,0px))] **:data-[slot=kbd]:h-4 **:data-[slot=kbd]:min-w-4 **:data-[slot=kbd]:px-1 **:data-[slot=kbd-group]:gap-0.5 [&_svg:not([class*='size-'])]:size-3",
        "icon-sm":
          "size-8 rounded-[calc(var(--radius-lg)*0.9)] in-data-[slot=button-group]:rounded-lg has-[>[data-slot^=kbd]]:w-auto has-[>[data-slot^=kbd]]:min-w-8 has-[>[data-slot^=kbd]]:gap-1 has-[>[data-slot^=kbd]]:ps-[0.5rem] has-[>[data-slot^=kbd]:nth-last-child(1_of_:not([data-processing]))]:pe-[calc(6px_-_var(--lip,0px))] **:data-[slot=kbd]:h-4.5 **:data-[slot=kbd]:min-w-4.5 **:data-[slot=kbd]:px-1",
        "icon-lg":
          "size-10 rounded-[calc(var(--radius-lg)*1.1)] has-[>[data-slot^=kbd]]:w-auto has-[>[data-slot^=kbd]]:min-w-10 has-[>[data-slot^=kbd]]:gap-1.5 has-[>[data-slot^=kbd]]:ps-[0.6875rem] has-[>[data-slot^=kbd]:nth-last-child(1_of_:not([data-processing]))]:pe-[calc(7px_-_var(--lip,0px))] **:data-[slot=kbd]:h-6 **:data-[slot=kbd]:min-w-6",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const spinnerSizes = {
  default: "size-4",
  xs: "size-3",
  sm: "size-3.5",
  lg: "size-4",
  icon: "size-4",
  "icon-xs": "size-3",
  "icon-sm": "size-4",
  "icon-lg": "size-4",
} as const;

const processingClass =
  "relative cursor-progress active:not-aria-[haspopup]:translate-y-0 [-webkit-text-fill-color:transparent] [&>:not([data-processing])]:opacity-0 forced-colors:[forced-color-adjust:none] forced-colors:border-[ButtonText] forced-colors:bg-[ButtonFace] forced-colors:text-[ButtonText] forced-colors:shadow-none forced-colors:focus-visible:outline-[Highlight]";

const processingKeycap =
  "active:pb-0.5 active:shadow-[inset_0_-2px_0_0_var(--key-lip)] active:[--key-fill:var(--key-hover)]";

const keycapVariants = ["default", "secondary", "destructive", "outline"];

const isKeyList = (kbd: ReactNode): kbd is string[] =>
  Array.isArray(kbd) && kbd.every((key) => typeof key === "string");

function Button({
  className,
  variant = "default",
  size = "default",
  processing,
  kbd,
  render,
  children,
  ...props
}: ButtonPrimitive.Props &
  VariantProps<typeof buttonVariants> & {
    processing?: boolean;
    kbd?: ReactNode;
  }) {
  const raised = keycapVariants.includes(variant ?? "");
  const hasKbd =
    kbd != null &&
    typeof kbd !== "boolean" &&
    kbd !== "" &&
    !(Array.isArray(kbd) && kbd.length === 0);
  const linkKbd = variant === "link" ? "align-top" : undefined;
  const key = isKeyList(kbd) ? (
    <KbdGroup aria-hidden="true" className={linkKbd}>
      {kbd.map((name, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: a chord can repeat a key and never reorders
        <Kbd key={index} variant="flat">
          {name}
        </Kbd>
      ))}
    </KbdGroup>
  ) : (
    <Kbd aria-hidden="true" variant="flat" className={linkKbd}>
      {kbd}
    </Kbd>
  );
  const own = isValidElement<{ children?: ReactNode }>(render)
    ? render.props.children
    : undefined;
  const withExtras = (content: ReactNode) => (
    <>
      {content}
      {hasKbd &&
        (variant === "link" ? (
          <span data-slot="kbd-wrap" className="leading-0">
            {key}
          </span>
        ) : (
          key
        ))}
      {processing && (
        <Spinner
          data-processing=""
          aria-hidden="true"
          aria-label={undefined}
          role="presentation"
          className={cn(
            "absolute inset-0 m-auto",
            raised && "bottom-0.5",
            variant === "link" && "text-foreground",
            spinnerSizes[size ?? "default"],
          )}
        />
      )}
    </>
  );
  const extended = processing !== undefined || kbd !== undefined;

  return (
    <ButtonPrimitive
      data-slot="button"
      data-button=""
      className={cn(
        buttonVariants({
          variant,
          size,
          className: cn(
            processing && processingClass,
            processing &&
              props.disabled &&
              "pointer-events-none opacity-50 focus-visible:outline-foreground",
            processing && variant === "link" && "no-underline",
            processing && raised && processingKeycap,
            className as string | undefined,
          ),
        }),
      )}
      render={
        extended && own !== undefined && isValidElement(render)
          ? cloneElement(render, undefined, withExtras(own))
          : render
      }
      {...props}
      {...(processing && {
        disabled: true,
        focusableWhenDisabled: true,
        "aria-busy": true,
      })}
    >
      {extended && own === undefined ? withExtras(children) : children}
    </ButtonPrimitive>
  );
}

export { Button, buttonVariants };
