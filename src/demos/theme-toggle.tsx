"use client";

import { useSyncExternalStore } from "react";
import { type ThemeMode, ThemeToggle } from "#/registry/ui/theme-toggle";

const DEMOS = [
  { id: "theme-three", label: "Three modes", modes: undefined },
  { id: "theme-two", label: "Two modes", modes: ["light", "dark"] as const },
];

type Theme = {
  theme: string | undefined;
  setTheme: (mode: ThemeMode) => void;
};

// Pass your app's theme hook, such as useTheme from next-themes. Without one,
// the demo keeps a theme of its own.
export default function ThemeToggleDemo({
  useTheme = useOwnTheme,
}: {
  useTheme?: () => Theme;
}) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-wrap justify-center gap-10">
      {DEMOS.map(({ id, label, modes }) => (
        <div key={id} className="flex flex-col items-center gap-2">
          <ThemeToggle
            aria-describedby={id}
            value={theme}
            onValueChange={setTheme}
            modes={modes}
          />
          <span id={id}>{label}</span>
        </div>
      ))}
    </div>
  );
}

const listeners = new Set<() => void>();
const systemDark = () => matchMedia("(prefers-color-scheme: dark)");

const read = () => (localStorage.getItem("theme") ?? "system") as ThemeMode;

function apply() {
  const mode = read();
  const dark = mode === "dark" || (mode === "system" && systemDark().matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.themeMode = mode;
}

// Changes the page before it returns, so the circle has something to reveal.
function setTheme(mode: ThemeMode) {
  localStorage.setItem("theme", mode);
  apply();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  const follow = () => apply();
  apply();
  listeners.add(listener);
  systemDark().addEventListener("change", follow);
  return () => {
    listeners.delete(listener);
    systemDark().removeEventListener("change", follow);
  };
}

function useOwnTheme(): Theme {
  const theme = useSyncExternalStore(subscribe, read, () => undefined);
  return { theme, setTheme };
}
