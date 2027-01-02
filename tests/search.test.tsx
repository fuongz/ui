import { afterEach, beforeEach, describe, expect, test } from "bun:test";
import {
  createMemoryHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react";
import type { ReactNode } from "react";
import { FixList } from "#/components/site/fix-list";
import { SiteSearch } from "#/components/site/search";
import { SearchPalette } from "#/components/site/search-palette";
import { t } from "#/content/en";
import { fixes } from "#/content/fixes";
import CommandPaletteDemo from "#/demos/command-palette";
import { setManager } from "#/lib/package-manager";
import { addCommand, components, MANAGERS } from "#/lib/registry";

const settle = () =>
  act(() => new Promise<void>((done) => setTimeout(done, 20)));

async function page(content: ReactNode = <SiteSearch />) {
  const root = createRootRoute({
    component: () => (
      <>
        {content}
        <main id="main" tabIndex={-1} />
      </>
    ),
  });
  const router = createRouter({
    routeTree: root.addChildren(
      ["/", "/installation", "/items/$name"].map((path) =>
        createRoute({ getParentRoute: () => root, path }),
      ),
    ),
    history: createMemoryHistory({ initialEntries: ["/"] }),
  });
  await act(() => router.load());
  render(<RouterProvider router={router} />);
  await settle();
  return router;
}

async function press(
  key: string,
  more: KeyboardEventInit = {},
  target: Element = document.activeElement ?? document.body,
) {
  let passed = true;
  await act(async () => {
    passed = fireEvent.keyDown(target, { key, ...more });
  });
  await settle();
  return passed;
}
const chord = () => press("k", { metaKey: true });
const type = async (value: string) => {
  await act(async () => {
    fireEvent.change(screen.getByRole("combobox"), { target: { value } });
  });
  await settle();
};

const dialogs = () =>
  [...document.querySelectorAll('[data-slot="command-dialog"]')].filter(
    (dialog) => !dialog.hasAttribute("data-closed"),
  );
const ours = () => screen.queryByRole("dialog", { name: t.search.name });
const options = (group: string) =>
  within(screen.getByRole("group", { name: group }))
    .getAllByRole("option")
    .map((option) => option.textContent);

const clipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });

// What the page put off until it is idle.
let idle: (() => void)[] = [];
const rest = async () => {
  await act(async () => {
    for (const run of idle.splice(0)) run();
  });
  await settle();
};

// Before the page is there to hear of it.
beforeEach(() => {
  setManager("bun");
  idle = [];
  Object.assign(globalThis, {
    requestIdleCallback: (run: () => void) => idle.push(run),
    cancelIdleCallback: () => {},
  });
});
afterEach(() => {
  cleanup();
  Reflect.deleteProperty(globalThis, "requestIdleCallback");
  Reflect.deleteProperty(globalThis, "cancelIdleCallback");
  localStorage.clear();
  window.getSelection()?.removeAllRanges();
});

describe("Site search", () => {
  for (const [what, held] of [
    ["⌘K", { metaKey: true }],
    ["Ctrl K", { ctrlKey: true }],
  ] as const) {
    test(`opens with ${what}, and closes with it`, async () => {
      await page();
      expect(await press("k", held)).toBe(false);
      expect(ours()).not.toBeNull();
      expect(document.activeElement).toBe(screen.getByRole("combobox"));
      await press("k", held);
      expect(ours()).toBeNull();
    });
  }

  test("leaves other presses alone", async () => {
    await page();
    const stop = (event: Event) => event.preventDefault();
    document.body.addEventListener("keydown", stop);
    await chord();
    document.body.removeEventListener("keydown", stop);
    await press("k", { metaKey: true, repeat: true });
    await press("k", { metaKey: true, isComposing: true });
    await press("k", { metaKey: true, shiftKey: true });
    await press("k");
    expect(ours()).toBeNull();
  });

  test("the button opens it, and Escape gives focus back", async () => {
    await page();
    const button = screen.getByRole("button", { name: t.search.name });
    await act(async () => void fireEvent.click(button));
    await settle();
    expect(ours()).not.toBeNull();
    await press("Escape");
    expect(ours()).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  test("a later render leaves focus where the visitor put it", async () => {
    await page();
    await chord();
    const close = screen.getByRole("button", { name: t.search.close });
    act(() => close.focus());
    await act(async () => setManager("npm"));
    await settle();
    expect(document.activeElement).toBe(close);
  });

  test("a change of page under it closes it", async () => {
    const router = await page();
    await chord();
    await act(() => router.navigate({ to: "/installation" }));
    await settle();
    expect(ours()).toBeNull();
  });

  test("keeps what is typed while it loads", async () => {
    let arrive = () => {};
    const load = () =>
      new Promise<typeof SearchPalette>((done) => {
        arrive = () => done(SearchPalette);
      });
    await page(<SiteSearch load={load} />);
    await chord();
    const holder = screen.getByRole("textbox", { name: t.search.name });
    expect(document.activeElement).toBe(holder);
    fireEvent.change(holder, { target: { value: "tab" } });
    await act(async () => arrive());
    await settle();
    const field = screen.getByRole("combobox") as HTMLInputElement;
    expect(field.value).toBe("tab");
    expect(document.activeElement).toBe(field);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(options(t.home.components)[0]).toStartWith("Tabs");
  });

  test("finds fixes for what was typed while it loaded", async () => {
    let arrive = () => {};
    const load = () =>
      new Promise<typeof SearchPalette>((done) => {
        arrive = () => done(SearchPalette);
      });
    await page(<SiteSearch load={load} />);
    await chord();
    fireEvent.change(screen.getByRole("textbox"), {
      target: { value: "icon" },
    });
    await act(async () => arrive());
    await settle();
    expect(options(t.item.troubleshooting)).toHaveLength(2);
  });

  test("fetches it once when idle, and opens without a stand-in", async () => {
    let loads = 0;
    const load = () => {
      loads++;
      return Promise.resolve(SearchPalette);
    };
    await page(<SiteSearch load={load} />);
    expect([loads, idle.length]).toEqual([0, 1]);
    await rest();
    expect(ours()).toBeNull();
    act(
      () => void fireEvent.keyDown(document.body, { key: "k", metaKey: true }),
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(ours()).not.toBeNull();
    expect(loads).toBe(1);
    await settle();
  });

  test("a failed fetch when idle says nothing, and a press tries again", async () => {
    let tries = 0;
    const load = () =>
      tries++ ? Promise.resolve(SearchPalette) : Promise.reject(new Error());
    await page(<SiteSearch load={load} />);
    await rest();
    expect(screen.queryByRole("alert")).toBeNull();
    await chord();
    expect(ours()).not.toBeNull();
  });

  test("the stand-in is seen only after a long wait, then gives way at once", async () => {
    let arrive = () => {};
    const load = () =>
      new Promise<typeof SearchPalette>((done) => {
        arrive = () => done(SearchPalette);
      });
    await page(<SiteSearch load={load} />);
    await chord();
    const unseen = () =>
      screen.getByRole("textbox").classList.contains("opacity-0");
    expect(unseen()).toBe(true);
    await act(() => new Promise<void>((done) => setTimeout(done, 420)));
    expect(unseen()).toBe(false);
    await act(async () => arrive());
    await settle();
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(ours()).not.toBeNull();
  });

  test("opens and closes with no transition", async () => {
    await page();
    await chord();
    const parts = document.querySelectorAll(
      '[data-slot="command-overlay"], [data-slot="command-dialog"]',
    );
    expect(parts).toHaveLength(2);
    for (const part of parts)
      expect(part.className).not.toMatch(
        /transition|duration|starting-style|ending-style|animate/,
      );
  });

  // With `getAnimations`, Base UI takes the browser's way to "closed".
  test("with nothing to animate, a choice still runs and focus returns", async () => {
    const own = Object.getOwnPropertyDescriptor(
      Element.prototype,
      "getAnimations",
    );
    Object.defineProperty(Element.prototype, "getAnimations", {
      configurable: true,
      value: () => [],
    });
    try {
      const router = await page();
      const button = screen.getByRole("button", { name: t.search.name });
      act(() => button.focus());
      await chord();
      await type(t.search.theme.dark);
      expect(screen.getAllByRole("option")).toHaveLength(1);
      await press("Enter");
      await settle();
      expect(dialogs()).toHaveLength(0);
      expect(document.activeElement).toBe(button);
      await chord();
      await type("frame");
      await press("Enter");
      await settle();
      expect(router.state.location.pathname).toBe("/items/frame");
    } finally {
      if (own) Object.defineProperty(Element.prototype, "getAnimations", own);
      else Reflect.deleteProperty(Element.prototype, "getAnimations");
    }
  });

  test("⌘K or Escape while it loads calls it off", async () => {
    let arrive = () => {};
    const load = () =>
      new Promise<typeof SearchPalette>((done) => {
        arrive = () => done(SearchPalette);
      });
    await page(<SiteSearch load={load} />);
    await chord();
    await chord();
    expect(screen.queryByRole("textbox")).toBeNull();
    await chord();
    await press("Escape");
    await act(async () => arrive());
    await settle();
    expect(ours()).toBeNull();
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  test("says when it did not load, and tries again", async () => {
    let tries = 0;
    const load = () =>
      tries++ ? Promise.resolve(SearchPalette) : Promise.reject(new Error());
    await page(<SiteSearch load={load} />);
    await chord();
    expect(screen.getByRole("alert").textContent).toBe(t.search.loadFailed);
    await chord();
    // On its way out, then gone.
    expect(
      screen.getByRole("alert", { hidden: true }).closest("[inert]"),
    ).not.toBeNull();
    await act(() => new Promise<void>((done) => setTimeout(done, 250)));
    expect(screen.queryByRole("alert", { hidden: true })).toBeNull();
    expect(ours()).not.toBeNull();
  });

  test("lists the registry's components with their descriptions", async () => {
    await page();
    await chord();
    expect(options(t.home.components)).toEqual(
      components.map(
        (item) => `${item.title ?? item.name}${item.description ?? ""}`,
      ),
    );
    expect(options(t.search.pages)).toEqual(["Home", "Installation", "Theme"]);
    const all = screen.getAllByRole("option").map((o) => o.textContent);
    expect(new Set(all).size).toBe(all.length);
  });

  test("a chosen row opens its page and focus goes to it", async () => {
    const router = await page();
    router.subscribe("onRendered", () =>
      document.getElementById("main")?.focus(),
    );
    await chord();
    await type("frame");
    await press("Enter");
    expect(router.state.location.pathname).toBe("/items/frame");
    expect(dialogs()).toHaveLength(0);
    expect(document.activeElement?.id).toBe("main");
  });

  const problems = fixes["theme-toggle"] ?? [];

  test("finds a fix by its problem, its component or a word in it", async () => {
    await page();
    await chord();
    const group = () =>
      screen.queryByRole("group", { name: t.item.troubleshooting });
    expect(group()).toBeNull();
    for (const [words, ids] of [
      ["disableTransitionOnChange", ["icon-does-not-turn"]],
      ["next-themes", ["icon-does-not-turn"]],
      ["data-theme-mode", ["system-icon-shows-first"]],
      ["icon", ["icon-does-not-turn", "system-icon-shows-first"]],
      ["theme toggle", problems.map(({ id }) => id)],
    ] as const) {
      await type(words);
      expect(options(t.item.troubleshooting)).toEqual(
        problems
          .filter(({ id }) => (ids as readonly string[]).includes(id))
          .map(({ title }) => `${title}Theme Toggle`),
      );
    }
    await type("");
    expect(group()).toBeNull();
  });

  test("a chosen fix opens its row, there or already on the page", async () => {
    const router = await page(
      <>
        <SiteSearch />
        <FixList fixes={problems} />
      </>,
    );
    const row = document.getElementById(
      "system-icon-shows-first",
    ) as HTMLElement;
    const button = row.querySelector("button") as HTMLButtonElement;
    for (const already of [false, true]) {
      if (button.getAttribute("aria-expanded") === "true")
        await act(async () => void fireEvent.click(button));
      expect(button.getAttribute("aria-expanded")).toBe("false");
      await chord();
      await type("data-theme-mode");
      await press("Enter");
      await settle();
      expect(router.state.location.pathname).toBe("/items/theme-toggle");
      expect(router.state.location.hash).toBe(row.id);
      // The test's router keeps its own URL; the page reads the window's.
      if (!already) {
        location.hash = row.id;
        await act(
          async () => void window.dispatchEvent(new Event("hashchange")),
        );
      }
      expect(button.getAttribute("aria-expanded")).toBe("true");
      expect(document.activeElement).toBe(button);
    }
    location.hash = "";
  });

  for (const manager of MANAGERS) {
    test(`copies the ${manager} command`, async () => {
      let copied = "";
      clipboard(async (text) => {
        copied = text;
      });
      setManager(manager);
      await page();
      await chord();
      await type("button");
      await press("ArrowRight");
      await press("ArrowDown");
      await press("Enter");
      expect(copied).toBe(addCommand("button", manager));
      expect(ours()).toBeNull();
      expect(document.querySelector("[aria-live]")?.textContent).toBe(
        "Copied install command.",
      );
    });
  }

  test("a failed copy shows the command, selected", async () => {
    clipboard(() => Promise.reject());
    await page();
    await chord();
    await type("kbd");
    await press("ArrowRight");
    await press("ArrowDown");
    await press("Enter");
    expect(document.querySelector("[aria-live]")?.textContent).toBe(
      t.search.copyFailed,
    );
    expect(window.getSelection()?.toString()).toBe(addCommand("kbd"));
  });

  const both = (
    <>
      <SiteSearch />
      <CommandPaletteDemo />
    </>
  );
  const other = (
    <>
      <CommandPaletteDemo />
      <SiteSearch />
    </>
  );
  for (const [order, content] of [
    ["the site listens first", both],
    ["the demo listens first", other],
  ] as const) {
    test(`on the demo's page one press opens the demo's: ${order}`, async () => {
      await page(content);
      await chord();
      expect(dialogs()).toHaveLength(1);
      expect(ours()).toBeNull();
      // Its own ⌘K closes it, and opens nothing on top.
      await chord();
      expect(dialogs()).toHaveLength(0);
    });

    test(`⌘K never stacks the demo's on ours: ${order}`, async () => {
      await page(content);
      const button = screen.getByRole("button", { name: t.search.name });
      await act(async () => void fireEvent.click(button));
      await settle();
      expect(dialogs()).toHaveLength(1);
      await chord();
      expect(dialogs()).toHaveLength(0);
    });
  }

  test("opens where the demo is not showing", async () => {
    await page(
      <>
        <div hidden>
          <CommandPaletteDemo />
        </div>
        <SiteSearch />
      </>,
    );
    await chord();
    expect(dialogs()).toHaveLength(1);
    expect(ours()).not.toBeNull();
  });
});
