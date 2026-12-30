import { useSyncExternalStore } from "react";

export const MODES = ["system", "light", "dark"] as const;
export type Mode = (typeof MODES)[number];

const KEY = "phake-mode";
const CHANGE = "phake-mode-change";
const DARK = "(prefers-color-scheme: dark)";

// Runs in <head> before first paint, so it cannot import anything.
export const THEME_INIT_SCRIPT = `(function(){var m;try{m=localStorage.getItem("${KEY}")}catch(e){}if(m!=="light"&&m!=="dark")m="system";var d=m==="dark"||(m==="system"&&matchMedia("${DARK}").matches),r=document.documentElement;r.classList.toggle("dark",d);r.dataset.themeMode=m})()`;

// Kept in memory too, for browsers that block storage.
let current: Mode | undefined;

function read(): Mode {
  if (current) return current;
  try {
    const stored = localStorage.getItem(KEY) as Mode;
    return MODES.includes(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

function apply() {
  const mode = read();
  const dark =
    mode === "dark" || (mode === "system" && matchMedia(DARK).matches);
  // No transitions while the colors swap, or some elements lag behind the page.
  // The theme button's icons animate no color, so they keep theirs.
  const off = document.createElement("style");
  off.textContent =
    "*:not([data-theme-icon]),*::before,*::after{transition:none!important}";
  document.head.append(off);
  document.documentElement.classList.toggle("dark", dark);
  // The theme button shows its icon from this before it hydrates.
  document.documentElement.dataset.themeMode = mode;
  void document.body.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => off.remove()));
}

export function setMode(mode: Mode) {
  current = mode;
  try {
    localStorage.setItem(KEY, mode);
  } catch {}
  apply();
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  const media = matchMedia(DARK);
  // Its own function: two subscribers must not remove each other's listener.
  const follow = () => apply();
  media.addEventListener("change", follow);
  window.addEventListener(CHANGE, onChange);
  return () => {
    media.removeEventListener("change", follow);
    window.removeEventListener(CHANGE, onChange);
  };
}

export const useMode = () =>
  useSyncExternalStore(subscribe, read, (): Mode => "system");
