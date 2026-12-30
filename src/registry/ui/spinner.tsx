import Loading03Icon from "@hugeicons/core-free-icons/Loading03Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import type { ComponentProps } from "react";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md
// Copyright (c) 2026 Jakub Krehel, MIT: https://github.com/jakubkrehel/loading/blob/v0.6.2/LICENSE.md

const splitDot =
  "origin-center animate-[phake-spinner-split_1.4s_cubic-bezier(0.65,0,0.35,1)_infinite] [transform-box:fill-box] motion-reduce:animate-none motion-reduce:[scale:0.65] motion-reduce:[translate:-7px]";

const waveBar =
  "animate-[phake-spinner-wave_0.9s_ease-in-out_infinite] motion-reduce:animate-none";

const waveBars = [
  "[animation-delay:-0.9s] motion-reduce:[clip-path:inset(30%_0_round_9999px)]",
  "[animation-delay:-0.72s] motion-reduce:[clip-path:inset(22.5%_0_round_9999px)]",
  "[animation-delay:-0.54s] motion-reduce:[clip-path:inset(15%_0_round_9999px)]",
  "[animation-delay:-0.36s] motion-reduce:[clip-path:inset(7.5%_0_round_9999px)]",
  "[animation-delay:-0.18s] motion-reduce:[clip-path:inset(0_round_9999px)]",
];

function Spinner({
  className,
  variant = "default",
  strokeWidth = 2,
  ...props
}: Omit<ComponentProps<"svg">, "strokeWidth"> & {
  strokeWidth?: number;
  variant?: "default" | "snake" | "split" | "wave";
}) {
  if (variant === "default") {
    return (
      <HugeiconsIcon
        icon={Loading03Icon}
        strokeWidth={strokeWidth}
        data-slot="spinner"
        role="status"
        aria-label="Loading"
        className={cn(
          "size-4 animate-spin motion-reduce:animate-none motion-reduce:*:animate-pulse motion-reduce:[&>:nth-child(n+5)]:[animation-delay:-1s]",
          className,
        )}
        {...props}
      />
    );
  }

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill={variant === "snake" ? "none" : "currentColor"}
      data-slot="spinner"
      role="status"
      aria-label="Loading"
      className={cn(
        "size-4 motion-reduce:animate-pulse",
        variant === "snake" &&
          "motion-safe:animate-spin motion-safe:[animation-duration:1.4s]",
        className,
      )}
      {...props}
    >
      {variant === "snake" && (
        <circle
          cx="12"
          cy="12"
          r="9"
          pathLength="100"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray="29 71"
          className="animate-[phake-spinner-snake_1.4s_ease-in-out_infinite] motion-reduce:animate-none"
        />
      )}
      {variant === "split" && (
        <>
          <circle cx="12" cy="12" r="5.5" className={splitDot} />
          <g transform="rotate(180 12 12)">
            <circle cx="12" cy="12" r="5.5" className={splitDot} />
          </g>
        </>
      )}
      {variant === "wave" &&
        waveBars.map((bar, index) => (
          <rect
            key={bar}
            x={3 + index * 3.9}
            y="3"
            width="2.4"
            height="18"
            rx="1.2"
            className={cn(waveBar, bar)}
          />
        ))}
    </svg>
  );
}

export { Spinner };
