import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

export const MODES = ["system", "light", "dark"] as const;
export type Mode = (typeof MODES)[number];

const KEY = "phake-mode";
const CHANGE = "phake-mode-change";
const DARK = "(prefers-color-scheme: dark)";

// Runs in <head> before first paint, so it cannot import anything.
export const THEME_INIT_SCRIPT = `(function(){var m;try{m=localStorage.getItem("${KEY}")}catch(e){}if(m!=="light"&&m!=="dark")m="system";var d=m==="dark"||(m==="system"&&matchMedia("${DARK}").matches),r=document.documentElement;r.classList.toggle("dark",d);r.dataset.themeMode=m})()`;

// Set only when a choice could not be saved, for browsers that block storage.
// Otherwise storage is read, so another tab's choice is seen.
let unsaved: Mode | undefined;

function read(): Mode {
  if (unsaved) return unsaved;
  try {
    const stored = localStorage.getItem(KEY) as Mode;
    return MODES.includes(stored) ? stored : "system";
  } catch {
    return "system";
  }
}

// Brings <html> in line with the mode. Writes nothing when it already is.
function apply(still = "*:not([data-theme-icon])") {
  const mode = read();
  const dark =
    mode === "dark" || (mode === "system" && matchMedia(DARK).matches);
  const root = document.documentElement;
  if (
    root.dataset.themeMode === mode &&
    root.classList.contains("dark") === dark
  )
    return;
  // No transitions while the colors swap, or some elements lag behind the page.
  // The theme button's icons animate no color, so a press leaves them theirs.
  const off = document.createElement("style");
  off.textContent = `${still},*::before,*::after{transition:none!important}`;
  document.head.append(off);
  root.classList.toggle("dark", dark);
  // The theme button shows its icon from this before it hydrates.
  root.dataset.themeMode = mode;
  void document.body.offsetHeight;
  requestAnimationFrame(() => requestAnimationFrame(() => off.remove()));
}

// A change nobody here asked for: nothing on the page moves, icons included.
const repair = () => apply("*");

export function setMode(mode: Mode) {
  try {
    localStorage.setItem(KEY, mode);
    unsaved = undefined;
  } catch {
    unsaved = mode;
  }
  apply();
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  // Chosen in another tab of the browser. No key means all of it was cleared.
  const follow = (event: StorageEvent) => {
    if (event.key !== KEY && event.key !== null) return;
    unsaved = undefined;
    onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", follow);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", follow);
  };
}

export const useMode = () =>
  useSyncExternalStore(subscribe, read, (): Mode => "system");

// Once, at the root. React drops every attribute of <html> when it has to render
// the document anew, as after a failed hydration: the init script's work too.
export function ThemeSync() {
  const mode = useMode();

  // Before paint. `mode` is not used inside: apply() reads the saved one, which
  // is right while hydrating too.
  // biome-ignore lint/correctness/useExhaustiveDependencies: run on each change
  useLayoutEffect(repair, [mode]);

  useEffect(() => {
    const media = matchMedia(DARK);
    // Back from the back/forward cache, which hears no storage events.
    const shown = (event: PageTransitionEvent) => {
      if (!event.persisted) return;
      repair();
      window.dispatchEvent(new Event(CHANGE));
    };
    media.addEventListener("change", repair);
    window.addEventListener("pageshow", shown);
    return () => {
      media.removeEventListener("change", repair);
      window.removeEventListener("pageshow", shown);
    };
  }, []);

  return null;
}
