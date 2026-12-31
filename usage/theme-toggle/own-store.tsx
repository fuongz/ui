"use client";

import { useSyncExternalStore } from "react";
import { type ThemeMode, ThemeToggle } from "@/components/ui/theme-toggle";

const listeners = new Set<() => void>();
const systemDark = () => matchMedia("(prefers-color-scheme: dark)");

const read = () => (localStorage.getItem("theme") ?? "system") as ThemeMode;

// Run the same code in a <head> script, so the first paint is already right.
function apply() {
  const mode = read();
  const dark = mode === "dark" || (mode === "system" && systemDark().matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.themeMode = mode;
}

// The page must be updated by the time this returns, or there is no circle.
function setTheme(mode: ThemeMode) {
  localStorage.setItem("theme", mode);
  apply();
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void) {
  // The system or another tab changed the theme.
  const follow = () => {
    apply();
    listener();
  };
  apply();
  listeners.add(listener);
  systemDark().addEventListener("change", follow);
  window.addEventListener("storage", follow);
  return () => {
    listeners.delete(listener);
    systemDark().removeEventListener("change", follow);
    window.removeEventListener("storage", follow);
  };
}

export function ModeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => undefined);
  return <ThemeToggle value={theme} onValueChange={setTheme} />;
}
