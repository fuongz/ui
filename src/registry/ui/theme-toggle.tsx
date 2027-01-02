"use client";

import ComputerIcon from "@hugeicons/core-free-icons/ComputerIcon";
import Moon02Icon from "@hugeicons/core-free-icons/Moon02Icon";
import Sun03Icon from "@hugeicons/core-free-icons/Sun03Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import {
  type ComponentProps,
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { flushSync } from "react-dom";
import { Button } from "@/registry/ui/button";

type ThemeMode = "system" | "light" | "dark";

const MODES: readonly ThemeMode[] = ["system", "light", "dark"];
const NAMES = { system: "System", light: "Light", dark: "Dark" };
const DARK = "(prefers-color-scheme: dark)";

const defaultLabel = (value: ThemeMode | undefined) =>
  value ? `Theme: ${NAMES[value]}` : "Theme";

function subscribe(onChange: () => void) {
  const media = matchMedia(DARK);
  media.addEventListener("change", onChange);
  return () => media.removeEventListener("change", onChange);
}

const systemDark = () => matchMedia(DARK).matches;
const unknown = () => undefined;

const isDark = (mode: ThemeMode) =>
  mode === "dark" || (mode === "system" && systemDark());

let pendingChange: (() => void) | undefined;
let running: ViewTransition | undefined;

function passClick(event: MouseEvent) {
  if (event.target !== document.documentElement) return;
  running?.skipTransition();
  const target = document.elementFromPoint(event.clientX, event.clientY);
  if (!target || target === document.documentElement) return;
  event.stopPropagation();
  target
    .closest<HTMLElement>(
      "a[href], button, input, select, textarea, [tabindex]",
    )
    ?.focus({ preventScroll: true });
  target.dispatchEvent(new MouseEvent("click", event));
}

function applyAtOnce(apply: () => void) {
  const root = document.documentElement;
  root.setAttribute("data-theme-instant", "");
  apply();
  requestAnimationFrame(() =>
    requestAnimationFrame(() => root.removeAttribute("data-theme-instant")),
  );
}

function spreadTheme(origin: Element, apply: () => void, spread = true) {
  pendingChange?.();
  if (!spread) {
    apply();
    return;
  }
  if (
    !document.startViewTransition ||
    !CSS.supports("selector(:active-view-transition-type(theme))") ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    applyAtOnce(apply);
    return;
  }

  const box = origin.getBoundingClientRect();
  const x = Math.min(Math.max(box.left + box.width / 2, 0), innerWidth);
  const y = Math.min(Math.max(box.top + box.height / 2, 0), innerHeight);
  const radius = Math.hypot(
    Math.max(x, innerWidth - x),
    Math.max(y, innerHeight - y),
  );

  let done = false;
  const change = () => {
    if (done) return;
    done = true;
    pendingChange = undefined;
    flushSync(apply);
  };
  pendingChange = change;

  const transition = document.startViewTransition({
    update: change,
    types: ["theme"],
  });
  running = transition;
  addEventListener("click", passClick, true);

  transition.ready.then(
    () =>
      document.documentElement.animate(
        {
          clipPath: [
            `circle(0px at ${x}px ${y}px)`,
            `circle(${radius}px at ${x}px ${y}px)`,
          ],
        },
        {
          duration: 400,
          easing: "cubic-bezier(0.32, 0.72, 0, 1)",
          pseudoElement: "::view-transition-new(root)",
        },
      ),
    () => {},
  );
  transition.finished.finally(() => {
    if (running !== transition) return;
    running = undefined;
    removeEventListener("click", passClick, true);
  });
}

const shown = "rotate-0 scale-100 opacity-100";
const before = "rotate-90 scale-50 opacity-0";
const after = "-rotate-90 scale-50 opacity-0";

function iconState(
  icon: ThemeMode,
  value: ThemeMode | undefined,
  withSystem: boolean,
) {
  if (value) {
    if (icon === value) return shown;
    return MODES.indexOf(icon) < MODES.indexOf(value) ? before : after;
  }
  if (icon === "system")
    return withSystem
      ? "in-data-[theme-mode=light]:rotate-90 in-data-[theme-mode=light]:scale-50 in-data-[theme-mode=light]:opacity-0 in-data-[theme-mode=dark]:rotate-90 in-data-[theme-mode=dark]:scale-50 in-data-[theme-mode=dark]:opacity-0"
      : before;
  if (icon === "light")
    return withSystem
      ? "-rotate-90 scale-50 opacity-0 in-data-[theme-mode=light]:rotate-0 in-data-[theme-mode=light]:scale-100 in-data-[theme-mode=light]:opacity-100 in-data-[theme-mode=dark]:rotate-90"
      : "dark:rotate-90 dark:scale-50 dark:opacity-0";
  return withSystem
    ? "-rotate-90 scale-50 opacity-0 in-data-[theme-mode=dark]:rotate-0 in-data-[theme-mode=dark]:scale-100 in-data-[theme-mode=dark]:opacity-100"
    : "-rotate-90 scale-50 opacity-0 dark:rotate-0 dark:scale-100 dark:opacity-100";
}

const ICONS = [
  ["system", ComputerIcon],
  ["light", Sun03Icon],
  ["dark", Moon02Icon],
] as const;

type ThemeToggleProps = Omit<
  ComponentProps<typeof Button>,
  "value" | "defaultValue" | "children"
> & {
  value: string | undefined;
  onValueChange: (value: ThemeMode) => void;
  modes?: readonly ThemeMode[];
  getLabel?: (value: ThemeMode | undefined) => string;
};

function ThemeToggle({
  value,
  onValueChange,
  modes = MODES,
  getLabel = defaultLabel,
  variant = "outline",
  size = "icon",
  onClick,
  className,
  ...props
}: ThemeToggleProps) {
  const dark = useSyncExternalStore<boolean | undefined>(
    subscribe,
    systemDark,
    unknown,
  );
  const known =
    dark === undefined ? undefined : MODES.find((mode) => mode === value);
  const mode =
    known === "system" && !modes.includes("system")
      ? dark
        ? "dark"
        : "light"
      : known;

  const [painted, setPainted] = useState(false);
  const ready = mode !== undefined;
  useEffect(() => {
    if (!ready) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setPainted(true));
    });
    return () => cancelAnimationFrame(frame);
  }, [ready]);

  const [said, setSaid] = useState<ThemeMode>();
  const pending = useRef<ThemeMode>(undefined);

  useEffect(() => {
    setSaid((last) => (last === mode ? last : undefined));
  }, [mode]);

  const cycle: NonNullable<ThemeToggleProps["onClick"]> = (event) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const from = pending.current ?? mode;
    const next =
      modes[(from ? modes.indexOf(from) + 1 : 0) % modes.length] ?? "system";
    pending.current = next;
    spreadTheme(
      event.currentTarget,
      () => {
        if (pending.current === next) pending.current = undefined;
        onValueChange(next);
        setSaid(next);
      },
      !from || isDark(from) !== isDark(next),
    );
  };

  const name = getLabel(mode);

  return (
    <>
      <Button
        variant={variant}
        size={size}
        aria-label={name}
        title={name}
        onClick={cycle}
        className={cn(
          size === "icon" && "relative after:absolute after:-inset-[3px]",
          className as string | undefined,
        )}
        {...props}
      >
        <span className="grid">
          {ICONS.map(([key, icon]) => (
            <HugeiconsIcon
              key={key}
              icon={icon}
              strokeWidth={2}
              aria-hidden="true"
              data-theme-icon={key}
              className={cn(
                "col-start-1 row-start-1",
                painted &&
                  "[transition:rotate_250ms_cubic-bezier(0.33,1,0.68,1),scale_250ms_cubic-bezier(0.33,1,0.68,1),opacity_150ms_ease-out] motion-reduce:[transition:none]",
                iconState(key, mode, modes.includes("system")),
              )}
            />
          ))}
        </span>
      </Button>
      <span aria-live="polite" className="sr-only">
        {said && getLabel(said)}
      </span>
    </>
  );
}

export { spreadTheme, type ThemeMode, ThemeToggle, type ThemeToggleProps };
