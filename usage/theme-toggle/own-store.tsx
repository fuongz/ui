"use client";

import { useSyncExternalStore } from "react";
import { type ThemeMode, ThemeToggle } from "@/components/ui/theme-toggle";

const listeners = new Set<() => void>();
const systemDark = () => matchMedia("(prefers-color-scheme: dark)");

const read = () => (localStorage.getItem("theme") ?? "system") as ThemeMode;

// Do the same in a <head> script before first paint. Set
// <html data-theme-mode> too, and the button has the right icon from the start.
function apply() {
  const mode = read();
  const dark = mode === "dark" || (mode === "system" && systemDark().matches);
  document.documentElement.classList.toggle("dark", dark);
  document.documentElement.dataset.themeMode = mode;
}

// Change the page before this returns, so the circle has something to reveal.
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

export function ModeToggle() {
  const theme = useSyncExternalStore(subscribe, read, () => undefined);
  return <ThemeToggle value={theme} onValueChange={setTheme} />;
}
