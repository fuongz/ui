import { afterEach, describe, expect, spyOn, test } from "bun:test";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { cn } from "cn";
import type { ComponentProps } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { buttonVariants } from "@/registry/ui/button";
import { DropdownMenu, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import { Popover, PopoverTrigger } from "@/registry/ui/popover";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
  useSidebar,
} from "@/registry/ui/sidebar";
import registry from "../registry.json";

const wait = () => act(() => new Promise<void>((done) => setTimeout(done, 40)));
const one = (slot: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${slot}"]`) as HTMLElement;
const panel = () => document.querySelector("[data-slot=sidebar][data-state]");
const state = () => panel()?.getAttribute("data-state");
const drawer = () => document.querySelector<HTMLElement>("[data-mobile]");
const named = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (target: Element | Window, init: KeyboardEventInit) =>
  act(() => fireEvent.keyDown(target, init));
const ctrlB = (target: Element | Window = window, more = {}) =>
  press(target, { key: "b", code: "KeyB", ctrlKey: true, ...more });
const alt1 = (target: Element | Window = window) =>
  press(target, { key: "1", code: "Digit1", altKey: true });

const media = window.matchMedia;
const narrow = (matches: boolean) => {
  window.matchMedia = ((query: string) => ({
    matches: matches && query.includes("48rem"),
    media: query,
    addEventListener() {},
    removeEventListener() {},
  })) as unknown as typeof window.matchMedia;
};

afterEach(() => {
  cleanup();
  window.matchMedia = media;
  for (const name of ["sidebar_state", "other"]) {
    // biome-ignore lint/suspicious/noDocumentCookie: clearing the test's own
    document.cookie = `${name}=; path=/; max-age=0`;
  }
});

function App({
  onPick,
  side,
  variant,
  collapsible,
  item,
  ...props
}: ComponentProps<typeof SidebarProvider> &
  Pick<ComponentProps<typeof Sidebar>, "side" | "variant" | "collapsible"> & {
    onPick?: () => void;
    item?: string[] | false;
  }) {
  return (
    <SidebarProvider {...props}>
      <Sidebar side={side} variant={variant} collapsible={collapsible}>
        <SidebarHeader>Acme</SidebarHeader>
        <SidebarContent>
          <SidebarGroup>
            <SidebarGroupLabel>Work</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    isActive
                    shortcut={item ?? ["Alt", "1"]}
                    onClick={onPick}
                  >
                    <span>Inbox</span>
                  </SidebarMenuButton>
                  <SidebarMenuBadge>12</SidebarMenuBadge>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton render={<a href="#docs" />}>
                    <span>Docs</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction aria-label="More" />
                  <SidebarMenuSub>
                    <SidebarMenuSubItem>
                      <SidebarMenuSubButton href="#guide" isActive>
                        <span>Guide</span>
                      </SidebarMenuSubButton>
                    </SidebarMenuSubItem>
                  </SidebarMenuSub>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>Footer</SidebarFooter>
        <SidebarRail />
      </Sidebar>
      <SidebarInset>
        <header>
          <SidebarTrigger />
        </header>
        <input aria-label="Name" />
        <textarea aria-label="Note" />
        <select aria-label="Pick">
          <option>one</option>
        </select>
        <div contentEditable suppressContentEditableWarning>
          <b>editor</b>
        </div>
        {/* biome-ignore lint/a11y/useSemanticElements: an editor drawn by hand */}
        <div role="textbox" tabIndex={0} aria-label="Code" />
        <button type="button">Outside</button>
      </SidebarInset>
    </SidebarProvider>
  );
}

function Lost() {
  useSidebar();
  return null;
}

describe("parts and names", () => {
  test("carry shadcn's slots, data and the landmark", () => {
    render(<App collapsible="icon" />);
    const root = panel() as HTMLElement;
    expect(root.getAttribute("data-variant")).toBe("inset");
    expect(root.getAttribute("data-side")).toBe("left");
    expect(root.getAttribute("data-collapsible")).toBe("");
    expect(root.className).toContain("group peer");
    for (const slot of [
      "sidebar-wrapper",
      "sidebar-gap",
      "sidebar-container",
      "sidebar-inner",
      "sidebar-header",
      "sidebar-content",
      "sidebar-group",
      "sidebar-group-label",
      "sidebar-group-content",
      "sidebar-menu",
      "sidebar-menu-item",
      "sidebar-menu-button",
      "sidebar-menu-badge",
      "sidebar-menu-action",
      "sidebar-menu-sub",
      "sidebar-menu-sub-button",
      "sidebar-footer",
      "sidebar-rail",
      "sidebar-inset",
      "sidebar-trigger",
    ])
      expect(one(slot)).not.toBeNull();
    expect(one("sidebar-menu-button").getAttribute("data-sidebar")).toBe(
      "menu-button",
    );
    expect(screen.getByRole("navigation", { name: "Menu" })).not.toBeNull();
    expect(screen.getByRole("main")).toBe(one("sidebar-inset"));
    expect(one("sidebar-rail").tabIndex).toBe(-1);
  });

  test("marks the current row and no other", () => {
    render(<App />);
    const inbox = named("Inbox");
    expect(inbox.hasAttribute("data-active")).toBe(true);
    expect(inbox.getAttribute("aria-current")).toBe("true");
    const docs = screen.getByRole("link", { name: "Docs" });
    expect(docs.hasAttribute("data-active")).toBe(false);
    expect(docs.hasAttribute("aria-current")).toBe(false);
    expect(
      screen.getByRole("link", { name: "Guide" }).getAttribute("aria-current"),
    ).toBe("page");
    for (const row of [inbox, screen.getByRole("link", { name: "Guide" })]) {
      const names = row.className.split(" ");
      for (const name of [
        "data-active:translate-y-px",
        "data-active:bg-(--sidebar-held)",
        "data-active:font-medium",
        "data-active:shadow-[inset_0_0_0_1px_var(--sidebar-held-edge)]",
        "contrast-more:data-active:shadow-[inset_0_0_0_1px_var(--foreground)]",
        "forced-colors:data-active:outline",
        "forced-colors:data-active:focus-visible:outline-2",
        "hover:bg-sidebar-foreground/4",
      ])
        expect(names).toContain(name);
      expect(row.className).not.toContain("before:");
    }
  });

  test("a pasted class wins over the row's own", () => {
    render(
      <SidebarProvider>
        <Sidebar collapsible="icon" className="w-64 p-4">
          <SidebarMenuButton size="lg" className="h-auto p-0">
            <span>Wide</span>
          </SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>,
    );
    const row = one("sidebar-menu-button").className.split(" ");
    expect(row).toContain("h-auto");
    expect(row).not.toContain("h-10");
    expect(row).toContain("p-0");
    expect(row).not.toContain("p-2");
    const container = one("sidebar-container").className.split(" ");
    expect(container).toContain("w-64");
    expect(container).not.toContain("w-(--sidebar-width)");
    expect(container).toContain("p-4");
  });

  test("an outline row wears the outline button's key, link or not", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenuButton variant="outline">One</SidebarMenuButton>
          <SidebarMenuButton
            variant="outline"
            size="lg"
            render={<a href="#a" />}
          >
            Two
          </SidebarMenuButton>
          <SidebarMenuButton size="lg">Three</SidebarMenuButton>
        </Sidebar>
      </SidebarProvider>,
    );
    const [small, large, plain] = [
      ...document.querySelectorAll("[data-slot=sidebar-menu-button]"),
    ].map((row) => row.className.split(" "));
    for (const [row, size] of [
      [small, "sm"],
      [large, "lg"],
    ] as const) {
      const key = cn(buttonVariants({ variant: "outline", size }))
        .split(" ")
        .filter((name) =>
          /key-|--face|--lip|--ring|^pb-|:pb-|^rounded-|^h-|^font-|^border|shadow-/.test(
            name,
          ),
        );
      expect(key.length).toBeGreaterThan(15);
      for (const name of key) expect(row).toContain(name);
      expect(row).toContain("text-sm");
      expect(row).toContain("justify-start");
      expect(row).toContain("aria-expanded:pb-0");
      expect(row).not.toContain("p-2");
      expect(row).not.toContain("active:translate-y-px");
    }
    expect(large).toContain("h-10");
    expect(plain).toContain("h-10");
    expect(plain).toContain("rounded-[calc(var(--radius)*0.6)]");
    expect(plain.join(" ")).not.toContain("key-");
  });

  test("only an outline row holds down while its menu or popover is open", () => {
    for (const [Root, Trigger] of [
      [DropdownMenu, DropdownMenuTrigger],
      [Popover, PopoverTrigger],
    ] as const)
      for (const [variant, holds] of [
        ["default", false],
        ["outline", true],
      ] as const) {
        const view = render(
          <SidebarProvider>
            <Root open>
              <Trigger render={<SidebarMenuButton variant={variant} />}>
                Open
              </Trigger>
            </Root>
          </SidebarProvider>,
        );
        const row = one("sidebar-wrapper").querySelector(
          "[aria-expanded]",
        ) as Element;
        expect(row.getAttribute("aria-expanded")).toBe("true");
        const held = [...row.classList].flatMap((name) => {
          const selector = name.match(/\[&(\[class~='[^']*'\])\]:/)?.[1];
          return selector ? [row.matches(selector)] : [];
        });
        expect(held).toEqual(Array(5).fill(holds));
        expect(row.classList.contains("aria-expanded:pb-0")).toBe(holds);
        view.unmount();
      }
  });

  test("a height of your own wins over lg", () => {
    render(
      <SidebarProvider>
        <SidebarMenuButton size="lg" className="h-12">
          Plain
        </SidebarMenuButton>
        <SidebarMenuButton size="lg" variant="outline" className="h-12">
          Key
        </SidebarMenuButton>
      </SidebarProvider>,
    );
    for (const row of document.querySelectorAll(
      "[data-slot=sidebar-menu-button]",
    )) {
      expect(row.classList).toContain("h-12");
      expect(row.classList).not.toContain("h-10");
    }
  });

  test("lg rows keep the same space on both sides", () => {
    render(
      <SidebarProvider>
        <SidebarMenuButton size="lg">Plain</SidebarMenuButton>
        <SidebarMenuButton size="lg" variant="outline">
          Key
        </SidebarMenuButton>
      </SidebarProvider>,
    );
    const [plain, key] = document.querySelectorAll(
      "[data-slot=sidebar-menu-button]",
    );
    expect(plain?.classList).toContain("p-2");
    expect(plain?.classList).toContain("pointer-coarse:px-3");
    expect(key?.classList).toContain("px-[7px]");
    expect(key?.classList).toContain("pointer-coarse:px-[11px]");
    for (const row of [plain, key])
      expect(row?.className).not.toMatch(/(^|\s)(pointer-coarse:)?p[se]-/);
  });

  test("the three variants and no collapsing differ", () => {
    const shape = (variant: "sidebar" | "floating" | "inset") => {
      const view = render(<App variant={variant} />);
      const out = one("sidebar-container").className;
      view.unmount();
      return out;
    };
    expect(shape("sidebar")).toContain("border-r");
    expect(shape("floating")).toContain("p-2");
    expect(shape("inset")).not.toMatch(/(^| )p-2( |$)|border-r/);
    render(<App collapsible="none" />);
    expect(panel()).toBeNull();
    expect(one("sidebar").className).toContain("w-(--sidebar-width)");
  });

  test("the side is physical and what is inside is logical", () => {
    render(<App side="right" />);
    expect(one("sidebar-container").getAttribute("data-side")).toBe("right");
    expect(panel()?.className).toContain("rtl:data-[side=right]:order-first");
    expect(one("sidebar-menu-sub").className).toContain("border-s");
    expect(one("sidebar-menu-action").className).toContain("end-1");
    expect(one("sidebar-menu-badge").className).toContain("end-1");
  });

  test("the skeleton is the same on every render", () => {
    const html = () => renderToString(<SidebarMenuSkeleton showIcon />);
    expect(html()).toBe(html());
    expect(html()).toMatch(/--skeleton-width:[5-8]\d%/);
  });

  test("useSidebar needs a provider", () => {
    const quiet = spyOn(console, "error").mockImplementation(() => {});
    expect(() => render(<Lost />)).toThrow("SidebarProvider");
    quiet.mockRestore();
  });
});

describe("open state", () => {
  test("toggles, writes the cookie and reads it on the next mount", () => {
    const view = render(<App />);
    expect(state()).toBe("expanded");
    fireEvent.click(one("sidebar-trigger"), { detail: 1 });
    expect(state()).toBe("collapsed");
    expect(panel()?.getAttribute("data-collapsible")).toBe("offcanvas");
    expect(document.cookie).toContain("sidebar_state=false");
    view.unmount();
    render(<App />);
    expect(state()).toBe("collapsed");
  });

  test("storageKey renames the cookie or turns it off", () => {
    const view = render(<App storageKey="other" />);
    ctrlB();
    expect(document.cookie).toContain("other=false");
    expect(document.cookie).not.toContain("sidebar_state");
    view.unmount();
    render(<App storageKey={false} />);
    expect(state()).toBe("expanded");
    ctrlB();
    expect(document.cookie).not.toContain("sidebar_state");
  });

  test("the open prop wins over the cookie and reports changes", () => {
    // biome-ignore lint/suspicious/noDocumentCookie: the test's own
    document.cookie = "sidebar_state=false; path=/";
    const seen: boolean[] = [];
    render(<App open onOpenChange={(open) => seen.push(open)} />);
    expect(state()).toBe("expanded");
    ctrlB();
    expect(seen).toEqual([false]);
    expect(state()).toBe("expanded");
  });

  test("defaultOpen yields to the cookie", () => {
    const view = render(<App defaultOpen={false} />);
    expect(state()).toBe("collapsed");
    view.unmount();
    // biome-ignore lint/suspicious/noDocumentCookie: the test's own
    document.cookie = "sidebar_state=true; path=/";
    render(<App defaultOpen={false} />);
    expect(state()).toBe("expanded");
  });

  test("motion is off by keyboard and on again for the mouse", async () => {
    render(<App />);
    await wait();
    const wrapper = one("sidebar-wrapper");
    expect(wrapper.hasAttribute("data-instant")).toBe(false);
    ctrlB();
    expect(wrapper.hasAttribute("data-instant")).toBe(true);
    await wait();
    fireEvent.click(one("sidebar-trigger"), { detail: 1 });
    expect(wrapper.hasAttribute("data-instant")).toBe(false);
    fireEvent.click(one("sidebar-trigger"), { detail: 0 });
    expect(wrapper.hasAttribute("data-instant")).toBe(true);
  });
});

describe("closing off canvas", () => {
  test("is inert, and focus inside goes to the trigger", () => {
    render(<App />);
    const container = one("sidebar-container");
    act(() => named("Inbox").focus());
    ctrlB();
    expect(one("sidebar-content").closest("[inert]")).not.toBeNull();
    expect(document.activeElement).toBe(one("sidebar-trigger"));
    const outside = named("Outside");
    act(() => outside.focus());
    ctrlB(outside);
    expect(one("sidebar-content").closest("[inert]")).toBeNull();
    expect(document.activeElement).toBe(outside);
    expect(one("sidebar-trigger").getAttribute("aria-expanded")).toBe("true");
    expect(one("sidebar-trigger").getAttribute("aria-controls")).toBe(
      container.id,
    );
  });

  test("an icon rail is not inert", () => {
    render(<App collapsible="icon" defaultOpen={false} />);
    expect(one("sidebar-container").hasAttribute("inert")).toBe(false);
  });
});

describe("the toggle shortcut", () => {
  test("stands down while someone is editing", () => {
    render(<App />);
    for (const target of [
      screen.getByRole("textbox", { name: "Name" }),
      screen.getByRole("textbox", { name: "Note" }),
      screen.getByRole("combobox", { name: "Pick" }),
      screen.getByText("editor"),
      screen.getByRole("textbox", { name: "Code" }),
    ]) {
      ctrlB(target);
      expect(state()).toBe("expanded");
    }
    ctrlB(named("Outside"));
    expect(state()).toBe("collapsed");
  });

  test("sees into an open shadow root", () => {
    render(<App />);
    const host = document.createElement("div");
    document.body.append(host);
    const field = document.createElement("input");
    host.attachShadow({ mode: "open" }).append(field);
    ctrlB(field, { composed: true });
    expect(state()).toBe("expanded");
    host.remove();
  });

  test("ignores taken, held, composed and extra keys", () => {
    render(<App />);
    const taken = (event: Event) => event.preventDefault();
    document.addEventListener("keydown", taken);
    ctrlB(document.body);
    document.removeEventListener("keydown", taken);
    for (const more of [
      { repeat: true },
      { isComposing: true },
      { keyCode: 229 },
      { shiftKey: true },
      { altKey: true },
      { metaKey: true },
    ])
      ctrlB(window, more);
    expect(state()).toBe("expanded");
  });

  test("works by position on a layout with no Latin b", () => {
    render(<App />);
    press(window, { key: "и", code: "KeyB", ctrlKey: true });
    expect(state()).toBe("collapsed");
    press(window, { key: "x", code: "KeyB", ctrlKey: true });
    expect(state()).toBe("collapsed");
  });

  test("is Command on a Mac, not Control", () => {
    const platform = spyOn(navigator, "platform", "get").mockReturnValue(
      "MacIntel",
    );
    render(<App />);
    ctrlB();
    expect(state()).toBe("expanded");
    press(window, { key: "b", code: "KeyB", metaKey: true });
    expect(state()).toBe("collapsed");
    expect(one("sidebar-trigger").getAttribute("aria-keyshortcuts")).toBe(
      "Meta+B",
    );
    platform.mockRestore();
  });

  test("can be changed or turned off", () => {
    const view = render(<App shortcut={["Alt", "S"]} />);
    ctrlB();
    expect(state()).toBe("expanded");
    press(window, { key: "ß", code: "KeyS", altKey: true });
    expect(state()).toBe("collapsed");
    view.unmount();
    render(<App shortcut={false} storageKey={false} />);
    ctrlB();
    expect(state()).toBe("expanded");
    expect(one("sidebar-trigger").hasAttribute("aria-keyshortcuts")).toBe(
      false,
    );
  });

  test("leaves another dialog alone", () => {
    render(
      <>
        <App />
        <div role="dialog" aria-label="Other">
          <button type="button">In it</button>
        </div>
      </>,
    );
    const inside = named("In it");
    act(() => inside.focus());
    ctrlB(inside);
    expect(state()).toBe("expanded");
    act(() => inside.blur());
    ctrlB();
    expect(state()).toBe("collapsed");
  });

  test("stands down behind a modal", () => {
    render(
      <>
        <App />
        <div role="dialog" aria-modal="true" aria-label="Over" />
      </>,
    );
    ctrlB();
    expect(state()).toBe("expanded");
  });
});

describe("item shortcuts", () => {
  test("click the row, show the key, and can be off", () => {
    let picked = 0;
    const onPick = () => picked++;
    const view = render(<App onPick={onPick} />);
    const row = named("Inbox");
    expect(row.getAttribute("aria-keyshortcuts")).toBe("Alt+1");
    expect(row.querySelectorAll("kbd[data-slot=kbd]")).toHaveLength(2);
    alt1();
    alt1(screen.getByRole("textbox", { name: "Name" }));
    expect(picked).toBe(1);
    view.unmount();
    alt1();
    expect(picked).toBe(1);
    render(<App onPick={onPick} item={false} />);
    alt1();
    expect(picked).toBe(1);
    expect(named("Inbox").querySelector("kbd")).toBeNull();
  });

  test("keep the row a link with its own text", () => {
    render(
      <SidebarProvider>
        <Sidebar>
          <SidebarMenuButton
            shortcut={["Alt", "1"]}
            render={<a href="#home">Home</a>}
          />
        </Sidebar>
      </SidebarProvider>,
    );
    const link = screen.getByRole("link", { name: "Home" });
    expect(link.querySelectorAll("kbd[data-slot=kbd]")).toHaveLength(2);
  });
});

// Which of a row's `opacity` rules apply. Hover and focus are stood in for by
// attributes; each peer or group variant is asked of the element as a selector.
const STATES: Record<string, string> = {
  hover: "[data-hover]",
  "focus-visible": "[data-focus]",
  "data-shortcut": "[data-shortcut]",
};
function applies(element: Element, name: string) {
  return name
    .split(":")
    .slice(0, -1)
    .every((variant) => {
      if (variant === "not-pointer-coarse") return true;
      const [, kind, state] =
        /^(peer|group)-(.+)\/menu-button$/.exec(variant) ?? [];
      const held = STATES[state ?? ""];
      if (!held) throw new Error(`Unread variant ${variant}`);
      const joint = kind === "peer" ? " ~ " : " ";
      return element.matches(`.${kind}\\/menu-button${held}${joint}*`);
    });
}
function opacity(element: Element) {
  let shown = element.classList.contains("opacity-0") ? 0 : 1;
  for (const name of element.classList) {
    const value = /:opacity-(0|100)$/.exec(name)?.[1];
    if (value && applies(element, name)) shown = Number(value) / 100;
  }
  return shown;
}

describe("the badge and the shortcut", () => {
  const rows = () => (
    <SidebarProvider>
      <Sidebar collapsible="icon">
        <SidebarMenu>
          {(
            [
              ["Both", ["Mod", "Shift", "K"], "1,284", false],
              ["Keys", ["Alt", "2"], null, false],
              ["Count", undefined, "3", false],
              ["Action", ["Alt", "4"], "4", true],
            ] as const
          ).map(([name, keys, count, action]) => (
            <SidebarMenuItem key={name}>
              <SidebarMenuButton shortcut={keys ? [...keys] : undefined}>
                <span>{name}</span>
              </SidebarMenuButton>
              {action && <SidebarMenuAction aria-label="More" showOnHover />}
              {count && <SidebarMenuBadge>{count}</SidebarMenuBadge>}
            </SidebarMenuItem>
          ))}
          <SidebarMenuItem>
            <SidebarMenuButton render={<a href="#mail" />} isActive>
              <span>Pasted</span>
            </SidebarMenuButton>
            <SidebarMenuBadge>24</SidebarMenuBadge>
          </SidebarMenuItem>
          <SidebarMenuItem>
            <SidebarMenuButton
              variant="outline"
              size="lg"
              shortcut={["Alt", "6"]}
              render={<a href="#out">Outline</a>}
            />
            <SidebarMenuBadge>6</SidebarMenuBadge>
          </SidebarMenuItem>
        </SidebarMenu>
      </Sidebar>
    </SidebarProvider>
  );
  const parts = (name: string) => {
    const row = screen
      .getByText(name)
      .closest("[data-slot=sidebar-menu-button]") as HTMLElement;
    const item = row.parentElement as HTMLElement;
    return {
      row,
      badge: item.querySelector("[data-slot=sidebar-menu-badge]") as Element,
      keys: row.querySelector("[data-slot=kbd-group]") as Element,
    };
  };

  for (const [state, shortcut] of [
    ["data-hover", "hover"],
    ["data-focus", "keyboard focus"],
  ] as const)
    test(`change places under ${shortcut}`, () => {
      render(rows());
      for (const name of ["Both", "Keys", "Count", "Action", "Pasted"]) {
        const { row, badge, keys } = parts(name);
        const has = name !== "Count" && name !== "Pasted";
        expect(row.hasAttribute("data-shortcut")).toBe(has);
        if (badge) expect(opacity(badge)).toBe(1);
        if (keys) expect(opacity(keys)).toBe(0);
        row.setAttribute(state, "");
        if (badge) expect(opacity(badge)).toBe(has ? 0 : 1);
        if (keys) expect(opacity(keys)).toBe(1);
        row.removeAttribute(state);
      }
      const { row, badge, keys } = parts("Outline");
      expect(row.getAttribute("href")).toBe("#out");
      row.setAttribute(state, "");
      expect([opacity(badge), opacity(keys)]).toEqual([0, 1]);
    });

  test("keep the badge read out and the keys announced", () => {
    render(rows());
    const { row, badge } = parts("Both");
    expect(badge.textContent).toBe("1,284");
    expect(badge.closest("[aria-hidden], [hidden]")).toBeNull();
    expect(badge.className).not.toMatch(
      /(^| |hover[^ ]*:)(invisible|hidden)( |$)/,
    );
    expect(badge.classList).toContain("pointer-events-none");
    expect(row.getAttribute("aria-keyshortcuts")).toMatch(/Shift\+K$/);
  });

  test("keep room for the wider of the two, on the same edge", () => {
    render(rows());
    const pads = (row: Element) =>
      [...row.classList].filter((name) => /:p[e]-/.test(name));
    const both = parts("Both");
    expect(both.keys.classList).toContain(
      "group-has-data-[sidebar=menu-badge]/menu-item:min-w-9",
    );
    expect(both.keys.classList).toContain("justify-end");
    expect(pads(both.row)).toContain(
      "not-pointer-coarse:group-has-data-[sidebar=menu-badge]/menu-item:pe-2",
    );
    expect(pads(parts("Outline").row)).toContain(
      "not-pointer-coarse:group-has-data-[sidebar=menu-badge]/menu-item:pe-[7px]",
    );
    // With no shortcut the badge keeps its own room.
    expect(pads(parts("Count").row).join(" ")).not.toContain("not-pointer");
    expect(parts("Action").badge.classList).toContain(
      "group-has-data-[sidebar=menu-action]/menu-item:end-7",
    );
  });
});

const Two = ({ onA, onB }: { onA: () => void; onB: () => void }) => (
  <>
    <SidebarProvider storageKey={false} onOpenChange={onA}>
      <button type="button">A</button>
    </SidebarProvider>
    <SidebarProvider storageKey={false} onOpenChange={onB}>
      <button type="button">B</button>
    </SidebarProvider>
  </>
);

describe("two providers", () => {
  test("never fire together, and focus picks", () => {
    let a = 0;
    let b = 0;
    render(<Two onA={() => a++} onB={() => b++} />);
    ctrlB();
    expect([a, b]).toEqual([1, 0]);
    act(() => named("B").focus());
    ctrlB(named("B"));
    expect([a, b]).toEqual([1, 1]);
  });

  test("the inner one wins when nested", () => {
    let outer = 0;
    let inner = 0;
    render(
      <SidebarProvider storageKey={false} onOpenChange={() => outer++}>
        <SidebarProvider storageKey={false} onOpenChange={() => inner++}>
          <button type="button">In</button>
        </SidebarProvider>
      </SidebarProvider>,
    );
    act(() => named("In").focus());
    ctrlB(named("In"));
    expect([outer, inner]).toEqual([0, 1]);
  });

  test("one listener, gone when both are", () => {
    const add = spyOn(window, "addEventListener");
    const remove = spyOn(window, "removeEventListener");
    const keys = (calls: unknown[][]) =>
      calls.filter(([type]) => type === "keydown").length;
    const view = render(<Two onA={() => {}} onB={() => {}} />);
    expect(keys(add.mock.calls)).toBe(1);
    view.unmount();
    expect(keys(remove.mock.calls)).toBe(1);
    add.mockRestore();
    remove.mockRestore();
  });
});

describe("the drawer on a narrow screen", () => {
  test("opens from the trigger, keeps focus and gives it back", async () => {
    narrow(true);
    render(<App />);
    expect(drawer()).toBeNull();
    const trigger = one("sidebar-trigger");
    expect(trigger.getAttribute("aria-expanded")).toBe("false");
    expect(trigger.hasAttribute("aria-controls")).toBe(false);
    act(() => trigger.focus());
    fireEvent.click(trigger, { detail: 1 });
    await wait();
    const popup = drawer() as HTMLElement;
    expect(popup.getAttribute("role")).toBe("dialog");
    expect(popup.id).toBe(trigger.getAttribute("aria-controls") as string);
    expect(popup.contains(document.activeElement)).toBe(true);
    expect(screen.getByRole("dialog", { name: "Menu" })).toBe(popup);
    press(document.activeElement as Element, { key: "Escape" });
    await wait();
    expect(drawer()).toBeNull();
    expect(document.activeElement).toBe(trigger);
  });

  test("closes by its key, the toggle and a link, not a button", async () => {
    narrow(true);
    render(<App />);
    const open = async () => {
      fireEvent.click(one("sidebar-trigger"), { detail: 1 });
      await wait();
    };
    await open();
    fireEvent.click(named("Close (Esc)"));
    await wait();
    expect(drawer()).toBeNull();
    await open();
    ctrlB(drawer() as HTMLElement);
    await wait();
    expect(drawer()).toBeNull();
    await open();
    fireEvent.click(named("Inbox"));
    await wait();
    expect(drawer()).not.toBeNull();
    fireEvent.click(screen.getByRole("link", { name: "Docs" }));
    await wait();
    expect(drawer()).toBeNull();
  });

  test("does not claim item shortcuts, closed or open", async () => {
    narrow(true);
    let picked = 0;
    render(<App onPick={() => picked++} />);
    alt1();
    fireEvent.click(one("sidebar-trigger"), { detail: 1 });
    await wait();
    alt1(drawer() as HTMLElement);
    expect(picked).toBe(0);
    expect(named("Inbox").querySelector("kbd")).toBeNull();
    expect(named("Inbox").hasAttribute("aria-keyshortcuts")).toBe(false);
  });
});

describe("server render and hydration", () => {
  async function hydrate(cookie: string, ui: React.ReactElement) {
    const html = renderToString(ui);
    const host = document.createElement("div");
    document.body.append(host);
    // biome-ignore lint/suspicious/noDocumentCookie: the test's own
    document.cookie = `${cookie}; path=/`;
    host.innerHTML = html;
    const script = host.querySelector("script");
    const box = () =>
      host.querySelector("[data-slot=sidebar][data-state]") as HTMLElement;
    const server = box().getAttribute("data-state");
    if (script) {
      // happy-dom drops a script's text on innerHTML; a browser keeps it.
      script.textContent =
        /<script[^>]*>([\s\S]*?)<\/script>/.exec(html)?.[1] ?? "";
      const own = Object.getOwnPropertyDescriptor(document, "currentScript");
      Object.defineProperty(document, "currentScript", {
        configurable: true,
        get: () => script,
      });
      new Function(script.textContent)();
      if (own) Object.defineProperty(document, "currentScript", own);
      else Reflect.deleteProperty(document, "currentScript");
    }
    const before = box().getAttribute("data-state");
    const node = box();
    const seen: (string | null)[] = [];
    new MutationObserver(() =>
      seen.push(node.getAttribute("data-state")),
    ).observe(node, { attributes: true, attributeFilter: ["data-state"] });
    const errors = spyOn(console, "error");
    const recovered: unknown[] = [];
    let root: ReturnType<typeof hydrateRoot> | undefined;
    await act(async () => {
      root = hydrateRoot(host, ui, {
        onRecoverableError: (error) => recovered.push(error),
      });
    });
    const result = {
      server,
      before,
      after: box().getAttribute("data-state"),
      collapsible: box().getAttribute("data-collapsible"),
      same: box() === node,
      script: !!host.querySelector("script"),
      flips: seen.filter((value) => value !== before),
      errors: errors.mock.calls,
      recovered,
    };
    errors.mockRestore();
    await act(async () => root?.unmount());
    host.remove();
    return result;
  }

  for (const [name, cookie, props, server, after] of [
    ["closed by cookie", "sidebar_state=false", {}, "expanded", "collapsed"],
    [
      "open by cookie over defaultOpen",
      "sidebar_state=true",
      { defaultOpen: false },
      "collapsed",
      "expanded",
    ],
    [
      "told by the server",
      "sidebar_state=false",
      { defaultOpen: false },
      "collapsed",
      "collapsed",
    ],
    ["no cookie", "unrelated=1", {}, "expanded", "expanded"],
  ] as const)
    test(`${name}: no error and no flip back`, async () => {
      const out = await hydrate(cookie, <App collapsible="icon" {...props} />);
      expect(out).toEqual({
        server,
        before: after,
        after,
        collapsible: after === "collapsed" ? "icon" : "",
        same: true,
        script: false,
        flips: [],
        errors: [],
        recovered: [],
      });
    });

  test("no script when the app holds the state or keeps none", () => {
    for (const props of [{ open: true }, { storageKey: false as const }])
      expect(renderToString(<App {...props} />)).not.toContain("<script");
    expect(renderToString(<App />)).toContain('data-key="sidebar_state"');
    expect(renderToString(<App nonce="abc" />)).toContain('nonce="abc"');
  });

  test("a client-only mount reads the cookie at once, with no script", () => {
    // biome-ignore lint/suspicious/noDocumentCookie: the test's own
    document.cookie = "sidebar_state=false; path=/";
    const errors = spyOn(console, "error");
    render(<App />);
    expect(state()).toBe("collapsed");
    expect(document.querySelector("script")).toBeNull();
    expect(errors.mock.calls).toEqual([]);
    errors.mockRestore();
  });
});

test("the theme's accent stands out from the shell", () => {
  const theme = registry.items.find((item) => item.name === "phake-theme");
  const lightness = (color?: string) => Number(color?.match(/[\d.]+/)?.[0]);
  for (const [mode, step] of [
    ["light", -0.055],
    ["dark", 0.055],
  ] as const) {
    const colors: Record<string, string | undefined> =
      theme?.cssVars?.[mode] ?? {};
    expect(lightness(colors["sidebar-accent"])).toBeCloseTo(
      lightness(colors.muted) + step,
      5,
    );
    expect(
      Math.abs(lightness(colors["sidebar-accent"]) - lightness(colors.sidebar)),
    ).toBeGreaterThan(0.05);
  }
});
