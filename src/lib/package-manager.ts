import { useSyncExternalStore } from "react";
import { MANAGERS, type Manager } from "#/lib/registry";

const KEY = "phake-package-manager";
const CHANGE = "phake-package-manager-change";

// Kept in memory too, for browsers that block storage.
let current: Manager | undefined;

function read(): Manager {
  if (current) return current;
  try {
    const stored = localStorage.getItem(KEY) as Manager;
    return MANAGERS.includes(stored) ? stored : "bun";
  } catch {
    return "bun";
  }
}

export function setManager(manager: Manager) {
  current = manager;
  try {
    localStorage.setItem(KEY, manager);
  } catch {}
  window.dispatchEvent(new Event(CHANGE));
}

function subscribe(onChange: () => void) {
  // Chosen in another tab of the browser.
  const follow = (event: StorageEvent) => {
    if (event.key !== KEY) return;
    current = undefined;
    onChange();
  };
  window.addEventListener(CHANGE, onChange);
  window.addEventListener("storage", follow);
  return () => {
    window.removeEventListener(CHANGE, onChange);
    window.removeEventListener("storage", follow);
  };
}

// "bun" on the server and while hydrating, so the two agree.
export const useManager = () =>
  useSyncExternalStore(subscribe, read, (): Manager => "bun");
