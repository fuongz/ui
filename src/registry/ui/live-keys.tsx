"use client";

import { useEffect } from "react";

const KEYS = 'kbd[data-slot="kbd"]';
const DISABLED = ':disabled, [aria-disabled="true"]';
const MODIFIERS = ["meta", "shift", "alt", "control"] as const;

const ALIASES: Record<string, string> = {
  "⌘": "meta",
  cmd: "meta",
  command: "meta",
  "⇧": "shift",
  "⌥": "alt",
  opt: "alt",
  option: "alt",
  "⌃": "control",
  ctrl: "control",
  "↵": "enter",
  "⏎": "enter",
  return: "enter",
  esc: "escape",
  "⇥": "tab",
  "⌫": "backspace",
  "⌦": "delete",
  del: "delete",
  space: " ",
  "␣": " ",
  "↑": "arrowup",
  "↓": "arrowdown",
  "←": "arrowleft",
  "→": "arrowright",
};

function token(name: string) {
  const lower = name.toLowerCase();
  return ALIASES[lower] ?? lower;
}

function eventTokens(event: KeyboardEvent) {
  const tokens = [token(event.key)];
  const physical = /^(?:Key|Digit)(\w)$/.exec(event.code)?.[1];
  if (
    physical &&
    (event.altKey || event.shiftKey) &&
    !/^[a-z0-9]$/i.test(event.key)
  )
    tokens.push(physical.toLowerCase());
  return tokens;
}

function isEditable(target: EventTarget | undefined) {
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.matches(
        "textarea, select, input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=range], [type=color], [type=file])",
      ))
  );
}

function listen() {
  const held = new Map<string, string[]>();
  let watching = false;

  const paint = () => {
    const down = new Set([...held.values()].flat());
    for (const el of document.querySelectorAll<HTMLElement>(KEYS)) {
      const name = el.dataset.key ?? el.textContent?.trim() ?? "";
      el.toggleAttribute(
        "data-held",
        down.has(token(name)) && !el.closest(DISABLED),
      );
    }
  };
  const observer = new MutationObserver(paint);
  const update = () => {
    paint();
    if (held.size > 0 === watching) return;
    watching = held.size > 0;
    if (watching)
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributeFilter: ["disabled", "aria-disabled"],
      });
    else observer.disconnect();
  };

  const isHeld = (name: string) =>
    [...held.values()].some((tokens) => tokens.includes(name));
  const release = (test: (name: string) => boolean) => {
    for (const [code, tokens] of held) if (tokens.some(test)) held.delete(code);
  };
  const releaseMeta = () =>
    release(
      (name) =>
        name === "meta" || !(MODIFIERS as readonly string[]).includes(name),
    );
  const flags = (event: KeyboardEvent) => ({
    meta: event.metaKey,
    shift: event.shiftKey,
    alt: event.altKey,
    control: event.ctrlKey,
  });
  const resync = (event: KeyboardEvent) => {
    const on = flags(event);
    if (!on.meta && isHeld("meta")) releaseMeta();
    for (const name of MODIFIERS)
      if (!on[name]) release((other) => other === name);
  };

  const down = (event: KeyboardEvent) => {
    if (!event.key) return;
    const before = held.size;
    resync(event);
    const typing =
      !event.metaKey && !event.ctrlKey && isEditable(event.composedPath()[0]);
    if (event.isComposing || event.keyCode === 229 || typing) {
      if (held.size !== before) update();
      return;
    }
    const tokens = eventTokens(event);
    const on = flags(event);
    for (const name of MODIFIERS)
      if (on[name] && !tokens.includes(name) && !isHeld(name))
        held.set(name, [name]);
    held.set(event.code || event.key, tokens);
    update();
  };
  const up = (event: KeyboardEvent) => {
    if (held.size === 0 || !event.key) return;
    held.delete(event.code || event.key);
    if (event.key === "Meta" && !event.metaKey) releaseMeta();
    resync(event);
    update();
  };
  const clear = () => {
    held.clear();
    update();
  };
  const hidden = () => {
    if (document.hidden) clear();
  };

  window.addEventListener("keydown", down, true);
  window.addEventListener("keyup", up, true);
  window.addEventListener("blur", clear);
  document.addEventListener("visibilitychange", hidden);
  return () => {
    window.removeEventListener("keydown", down, true);
    window.removeEventListener("keyup", up, true);
    window.removeEventListener("blur", clear);
    document.removeEventListener("visibilitychange", hidden);
    clear();
  };
}

let mounted = 0;
let stop: (() => void) | undefined;

function LiveKeys() {
  useEffect(() => {
    if (mounted++ === 0) stop = listen();
    return () => {
      if (--mounted === 0) stop?.();
    };
  }, []);
  return null;
}

export { LiveKeys };
