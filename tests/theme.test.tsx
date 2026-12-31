import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import { act, render, screen } from "@testing-library/react";
import { hydrateRoot, type Root } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { setMode, THEME_INIT_SCRIPT, ThemeSync, useMode } from "#/lib/theme";

const realMatchMedia = window.matchMedia;
const root = document.documentElement;
let osDark: boolean;
let media: Set<() => void>;

beforeEach(() => {
  osDark = false;
  media = new Set();
  window.matchMedia = (() => ({
    get matches() {
      return osDark;
    },
    addEventListener: (_: string, listener: () => void) => media.add(listener),
    removeEventListener: (_: string, listener: () => void) =>
      media.delete(listener),
  })) as unknown as typeof matchMedia;
});

afterEach(() => {
  window.matchMedia = realMatchMedia;
  localStorage.clear();
  root.className = "";
  delete root.dataset.themeMode;
});

// What runs in <head> before React.
const init = () => new Function(THEME_INIT_SCRIPT)();
const page = () => [root.classList.contains("dark"), root.dataset.themeMode];

function Shown() {
  return <output>{useMode()}</output>;
}
const shown = () => screen.getByRole("status").textContent;

// Another tab of the browser: the storage is already written when this one hears.
async function otherTab(
  value: string | null,
  key: string | null = "phake-mode",
) {
  if (key === null) localStorage.clear();
  else if (value === null) localStorage.removeItem(key);
  else localStorage.setItem(key, value);
  await act(async () => {
    window.dispatchEvent(new StorageEvent("storage", { key }));
  });
}

const show = (persisted: boolean) =>
  act(async () => {
    const event = new Event("pageshow");
    Object.defineProperty(event, "persisted", { value: persisted });
    window.dispatchEvent(event);
  });

const osTurns = (dark: boolean) =>
  act(async () => {
    osDark = dark;
    for (const listener of media) listener();
  });

// Every write to <html> or <head> from here on.
function watch() {
  const records: MutationRecord[] = [];
  const observer = new MutationObserver((more) => records.push(...more));
  observer.observe(root, { attributes: true });
  observer.observe(document.head, { childList: true });
  return () => [...records, ...observer.takeRecords()];
}

function Document() {
  return (
    <html lang="en" suppressHydrationWarning>
      <head />
      <body>
        <ThemeSync />
        <header>
          <Shown />
        </header>
      </body>
    </html>
  );
}

describe("hydrating the whole document", () => {
  let hydrated: Root | undefined;

  afterEach(async () => {
    await act(async () => hydrated?.unmount());
    hydrated = undefined;
    document.head.innerHTML = "";
    document.body.innerHTML = "";
  });

  async function hydrate(change?: () => void) {
    const html = new DOMParser().parseFromString(
      renderToString(<Document />),
      "text/html",
    );
    document.head.innerHTML = html.head.innerHTML;
    document.body.innerHTML = html.body.innerHTML;
    root.setAttribute("lang", "en");
    init();
    change?.();
    const errors: unknown[] = [];
    const writes = watch();
    await act(async () => {
      hydrated = hydrateRoot(document, <Document />, {
        onRecoverableError: (error) => errors.push(error),
      });
    });
    return { errors, writes: writes() };
  }

  for (const [stored, os, want] of [
    ["dark", false, [true, "dark"]],
    ["light", true, [false, "light"]],
    [null, true, [true, "system"]],
  ] as const) {
    test(`React renders it anew: ${stored ?? "system"} is put back`, async () => {
      if (stored) localStorage.setItem("phake-mode", stored);
      osDark = os;
      // As an extension does: a node React did not put there.
      const { errors } = await hydrate(() =>
        document.querySelector("header")?.prepend(document.createElement("i")),
      );
      expect(errors).toHaveLength(1);
      expect(page()).toEqual([...want]);
      expect(shown()).toBe(stored ?? "system");
    });
  }

  test("a clean one has no error and writes nothing", async () => {
    localStorage.setItem("phake-mode", "dark");
    const { errors, writes } = await hydrate();
    expect(errors).toEqual([]);
    expect(writes).toEqual([]);
    expect(page()).toEqual([true, "dark"]);
    expect(shown()).toBe("dark");
  });
});

describe("the page follows the saved mode", () => {
  const start = (stored?: string) => {
    if (stored) localStorage.setItem("phake-mode", stored);
    init();
    return render(
      <>
        <ThemeSync />
        <Shown />
      </>,
    );
  };

  test("another tab changes it", async () => {
    start("light");
    await otherTab("dark");
    expect([shown(), ...page()]).toEqual(["dark", true, "dark"]);
  });

  test("another tab changes it after a choice here", async () => {
    start();
    await act(async () => setMode("light"));
    await otherTab("dark");
    expect([shown(), ...page()]).toEqual(["dark", true, "dark"]);
  });

  for (const [what, value, key] of [
    ["removes the key", null, "phake-mode"],
    ["clears the storage", null, null],
    ["saves something unknown", "sepia", "phake-mode"],
  ] as const) {
    test(`another tab ${what}: back to system`, async () => {
      start();
      await act(async () => setMode("dark"));
      await otherTab(value, key);
      expect([shown(), ...page()]).toEqual(["system", false, "system"]);
    });
  }

  test("it works with no theme button on the page", async () => {
    init();
    render(<ThemeSync />);
    await otherTab("dark");
    expect(page()).toEqual([true, "dark"]);
  });

  test("back from the back/forward cache", async () => {
    start("light");
    // No storage event reaches a page in that cache.
    localStorage.setItem("phake-mode", "dark");
    await show(false);
    expect(page()).toEqual([false, "light"]);
    await show(true);
    expect([shown(), ...page()]).toEqual(["dark", true, "dark"]);
  });

  test("system follows the OS, a chosen mode does not", async () => {
    start();
    await osTurns(true);
    expect(page()).toEqual([true, "system"]);
    await act(async () => setMode("light"));
    await osTurns(false);
    await osTurns(true);
    expect(page()).toEqual([false, "light"]);
  });

  test("a page that already matches is not written to", async () => {
    start("dark");
    const writes = watch();
    await otherTab("dark");
    await otherTab("1", "something-else");
    await show(true);
    await osTurns(true);
    expect(writes()).toEqual([]);
  });

  test("a repair runs no transition, not even the icon's", async () => {
    start("light");
    const writes = watch();
    await otherTab("dark");
    const added = writes().flatMap((record) =>
      [...record.addedNodes].map((node) => node.textContent),
    );
    expect(added).toEqual(["*,*::before,*::after{transition:none!important}"]);
  });

  test("a press leaves the icons their transition", () => {
    start("light");
    const writes = watch();
    act(() => setMode("dark"));
    const added = writes().flatMap((record) =>
      [...record.addedNodes].map((node) => node.textContent),
    );
    expect(added).toEqual([
      "*:not([data-theme-icon]),*::before,*::after{transition:none!important}",
    ]);
  });

  test("blocked storage: the choice still holds", async () => {
    const real = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
    const blocked = () => {
      throw new Error("blocked");
    };
    Object.defineProperty(globalThis, "localStorage", {
      configurable: true,
      get: blocked,
    });
    try {
      init();
      render(
        <>
          <ThemeSync />
          <Shown />
        </>,
      );
      await act(async () => setMode("dark"));
      await show(true);
      expect([shown(), ...page()]).toEqual(["dark", true, "dark"]);
    } finally {
      if (real) Object.defineProperty(globalThis, "localStorage", real);
    }
  });
});
