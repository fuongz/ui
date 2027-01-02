import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { type ComponentType, useState } from "react";
import { ItemShowcase } from "#/components/site/item-picture";
import { props as docs } from "#/content/en";
import SidebarDemo from "#/demos/sidebar";
import { DropdownMenu, DropdownMenuTrigger } from "@/registry/ui/dropdown-menu";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarRail,
  SidebarTrigger,
} from "@/registry/ui/sidebar";
import registry from "../registry.json";

const wait = (ms = 30) =>
  act(() => new Promise<void>((done) => setTimeout(done, ms)));
const click = async (target: Element) => {
  await act(async () => void fireEvent.click(target));
  await wait();
};
const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${name}"]`) as HTMLElement;
const inert = (node: Element) => !!node.closest("[inert]");

function Later() {
  const [more, setMore] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setMore(true)}>
        More
      </button>
      {more && <div data-slot="late">late</div>}
    </>
  );
}

describe("closed off canvas", () => {
  test("the rail still opens it, and nothing else in it can be reached", async () => {
    render(
      <SidebarProvider defaultOpen={false} storageKey={false}>
        <Sidebar>
          <SidebarContent>rows</SidebarContent>
          <Later />
          <SidebarRail />
        </Sidebar>
      </SidebarProvider>,
    );
    await wait();
    expect(inert(slot("sidebar-rail"))).toBe(false);
    expect(inert(slot("sidebar-content"))).toBe(true);
    await act(async () => void fireEvent.click(screen.getByText("More")));
    await wait();
    expect(inert(slot("late"))).toBe(true);
    await click(slot("sidebar-rail"));
    expect(inert(slot("sidebar-content"))).toBe(false);
    expect(inert(slot("late"))).toBe(false);
  });

  test("focus goes to a trigger outside it", async () => {
    render(
      <SidebarProvider storageKey={false}>
        <header>
          <SidebarTrigger data-testid="outer" />
        </header>
        <Sidebar>
          <SidebarHeader>
            <SidebarTrigger />
            <button type="button">Row</button>
          </SidebarHeader>
        </Sidebar>
      </SidebarProvider>,
    );
    await wait();
    screen.getByText("Row").focus();
    await act(
      async () => void fireEvent.keyDown(window, { key: "b", ctrlKey: true }),
    );
    await wait();
    expect(document.activeElement).toBe(screen.getByTestId("outer"));
  });
});

describe("the parts", () => {
  const show = (defaultOpen = true) =>
    render(
      <SidebarProvider defaultOpen={defaultOpen} storageKey={false}>
        <Sidebar collapsible="icon">
          <SidebarInput aria-label="Find" />
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel>Work</SidebarGroupLabel>
              <SidebarGroupAction aria-label="Add" />
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton>
                    <span>A</span>
                    <span>Acme</span>
                  </SidebarMenuButton>
                  <SidebarMenuAction aria-label="More" />
                  <SidebarMenuBadge>3</SidebarMenuBadge>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          </SidebarContent>
          <SidebarRail />
        </Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );

  test("take their colors from the sidebar's own", () => {
    show();
    const classes = slot("sidebar-wrapper").className;
    for (const name of ["held", "held-edge"])
      expect(classes).toContain(
        `[--sidebar-${name}:oklch(from_var(--sidebar-shell)_`,
      );
  });

  test("have targets of 24px, cut long headings and hide what does not fit", () => {
    show();
    for (const name of ["sidebar-group-action", "sidebar-menu-action"]) {
      const node = document.querySelector(
        `[data-sidebar="${name.slice(8)}"]`,
      ) as Element;
      expect(node.classList).toContain("pointer-fine:after:-inset-0.5");
    }
    const label = document.querySelector('[data-sidebar="group-label"]');
    for (const name of [
      "not-has-[>*]:truncate",
      "not-in-data-[collapsible=icon]:has-[+[data-sidebar=group-action]]:pe-9!",
    ])
      expect(label?.classList).toContain(name);
    expect(slot("sidebar-rail").classList).toContain("md:flex");
    expect(slot("sidebar-rail").classList).not.toContain("sm:flex");
    expect(slot("sidebar-input").classList).toContain(
      "group-data-[collapsible=icon]:invisible",
    );
    expect(slot("sidebar-menu-badge").className).toContain(
      "peer-[[aria-haspopup][aria-expanded=true]:not([data-active],[class~='[--lip:1px]'])]/menu-button:text-",
    );
  });

  test("the list fades its foot only while there is more below", async () => {
    show();
    const list = slot("sidebar-content");
    const size = async (scrollTop: number) => {
      Object.defineProperties(list, {
        scrollHeight: { configurable: true, value: 900 },
        clientHeight: { configurable: true, value: 400 },
        scrollTop: { configurable: true, value: scrollTop },
      });
      await act(async () => void fireEvent.scroll(list));
      return list.hasAttribute("data-more");
    };
    expect(await size(0)).toBe(true);
    expect(await size(500)).toBe(false);
    for (const name of ["contrast-more:mask-none!", "forced-colors:mask-none!"])
      expect(list.classList).toContain(name);
  });

  test("the rail's tooltip is the label, not the letter before it", async () => {
    show(false);
    await wait();
    const row = slot("sidebar-menu-button");
    await act(async () => {
      fireEvent.pointerEnter(row, { pointerType: "mouse" });
      fireEvent.mouseEnter(row);
      fireEvent.mouseMove(row);
    });
    await wait(700);
    expect(slot("tooltip-content").textContent).toBe("Acme");
  });

  test("a trigger always points at something", () => {
    render(
      <SidebarProvider storageKey={false}>
        <Sidebar collapsible="none">x</Sidebar>
        <SidebarTrigger />
      </SidebarProvider>,
    );
    const id = slot("sidebar-trigger").getAttribute("aria-controls") ?? "";
    expect(document.getElementById(id)).not.toBeNull();
  });

  test("a badge beside an open menu is marked darker", () => {
    render(
      <SidebarProvider storageKey={false}>
        <SidebarMenuItem>
          <DropdownMenu defaultOpen>
            <DropdownMenuTrigger render={<SidebarMenuButton />}>
              Row
            </DropdownMenuTrigger>
          </DropdownMenu>
          <SidebarMenuBadge>3</SidebarMenuBadge>
        </SidebarMenuItem>
      </SidebarProvider>,
    );
    const row = document.querySelector(
      '[data-sidebar="menu-button"]',
    ) as Element;
    expect(
      row.matches("[aria-haspopup][aria-expanded=true]:not([data-active])"),
    ).toBe(true);
  });
});

describe("the drawer", () => {
  test("is closed by a key named as it reads", async () => {
    const media = window.matchMedia;
    window.matchMedia = ((query: string) => ({
      matches: query.includes("48rem"),
      media: query,
      addEventListener() {},
      removeEventListener() {},
    })) as unknown as typeof window.matchMedia;
    try {
      render(
        <SidebarProvider storageKey={false}>
          <Sidebar>x</Sidebar>
          <SidebarTrigger />
        </SidebarProvider>,
      );
      await click(slot("sidebar-trigger"));
      expect(
        screen.getByRole("button", { name: "Close (Esc)" }),
      ).not.toBeNull();
    } finally {
      window.matchMedia = media;
    }
  });
});

describe("usage, docs and the site", () => {
  test("every sidebar example can be opened", async () => {
    const files = [
      ...new Bun.Glob("usage/sidebar/*.tsx").scanSync({ cwd: "." }),
    ];
    expect(files.length).toBeGreaterThan(1);
    for (const file of files) {
      if (!readFileSync(file, "utf8").includes("shortcut={[")) continue;
      const found = await import(`../${file}`);
      const Example = Object.values(found)[0] as ComponentType<{
        onSearch: () => void;
      }>;
      const view = render(<Example onSearch={() => {}} />);
      expect(
        screen.getByRole("button", { name: "Toggle Sidebar" }),
      ).not.toBeNull();
      view.unmount();
    }
  });

  test("the docs say what sizes do", () => {
    const text = JSON.stringify(docs.sidebar);
    expect(text).toContain("sm sets 12px text. Both are 32px high.");
    expect(text).toContain("sm is the same as default.");
    expect(text).toContain("One Sidebar per provider");
  });

  test("the card is as tall as its neighbors and comes after context menu", () => {
    const { container } = render(<ItemShowcase name="sidebar" />);
    expect(
      container.querySelector('[data-act="sidebar"]')?.classList,
    ).toContain("-my-4");
    const names = registry.items.map((item) => item.name);
    expect(names.indexOf("sidebar")).toBe(names.indexOf("context-menu") + 1);
  });

  test("the demo renders", () => {
    render(<SidebarDemo />);
    expect(slot("sidebar-content")).not.toBeNull();
  });
});
