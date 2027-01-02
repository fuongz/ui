import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { renderToString } from "react-dom/server";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/registry/ui/tabs";

type Props = React.ComponentProps<typeof Tabs> & {
  variant?: "default" | "line" | "ghost";
};

function Example({ variant, ...props }: Props) {
  return (
    <Tabs defaultValue="a" {...props}>
      <TabsList variant={variant} aria-label="Letters">
        <TabsTrigger value="a">A</TabsTrigger>
        <TabsTrigger value="b">B</TabsTrigger>
        <TabsTrigger value="c">C</TabsTrigger>
      </TabsList>
      <TabsContent value="a">First</TabsContent>
      <TabsContent value="b">Second</TabsContent>
      <TabsContent value="c">Third</TabsContent>
    </Tabs>
  );
}

function Stored() {
  const [value, setValue] = useState("a");
  return (
    <>
      <button type="button" onClick={() => setValue("c")}>
        restore
      </button>
      <Example value={value} onValueChange={setValue} />
    </>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });
const chosen = () =>
  screen
    .getAllByRole("tab")
    .filter((el) => el.getAttribute("aria-selected") === "true")
    .map((el) => el.textContent);
const marker = () =>
  document.querySelector('[data-slot="tabs-indicator"]') as HTMLElement;
const slides = () =>
  ["[--slide:200ms]", "duration-200"].some((name) =>
    marker().classList.contains(name),
  );
const key = (name: string) =>
  act(async () => {
    fireEvent.keyDown(document.activeElement as Element, { key: name });
  });
const click = (name: string) =>
  act(async () => {
    fireEvent.click(tab(name));
  });

describe("Tabs", () => {
  test("has the roles and names of tabs", () => {
    render(<Example />);
    expect(screen.getByRole("tablist", { name: "Letters" })).toBeTruthy();
    expect(screen.getAllByRole("tab")).toHaveLength(3);
    const panel = screen.getByRole("tabpanel", { name: "A" });
    expect(panel.textContent).toBe("First");
    expect(tab("A").getAttribute("aria-controls")).toBe(panel.id);
  });

  for (const [orientation, next, previous] of [
    ["horizontal", "ArrowRight", "ArrowLeft"],
    ["vertical", "ArrowDown", "ArrowUp"],
  ] as const) {
    test(`${orientation}: the arrows, Home and End move focus`, async () => {
      render(<Example orientation={orientation} />);
      expect(screen.getByRole("tablist").getAttribute("aria-orientation")).toBe(
        orientation === "vertical" ? "vertical" : null,
      );
      for (const slot of ["tabs", "tabs-list", "tabs-indicator"])
        expect(
          document
            .querySelector(`[data-slot="${slot}"]`)
            ?.getAttribute("data-orientation"),
        ).toBe(orientation);
      await act(async () => tab("A").focus());
      await key(next);
      expect(document.activeElement).toBe(tab("B"));
      // Focus alone does not choose, as in shadcn.
      expect(chosen()).toEqual(["A"]);
      await key(previous);
      expect(document.activeElement).toBe(tab("A"));
      await key("End");
      expect(document.activeElement).toBe(tab("C"));
      await key("Home");
      expect(document.activeElement).toBe(tab("A"));
    });
  }

  test("uncontrolled: a click chooses, and only then does the marker slide", async () => {
    const changes: unknown[] = [];
    render(<Example onValueChange={(value) => changes.push(value)} />);
    expect(slides()).toBe(false);
    await click("B");
    expect(chosen()).toEqual(["B"]);
    expect(changes).toEqual(["b"]);
    expect(slides()).toBe(true);
    expect(marker().classList.contains("motion-reduce:transition-none")).toBe(
      true,
    );
  });

  test("uncontrolled: an automatic first choice does not count", () => {
    const changes: unknown[] = [];
    render(
      <Example
        defaultValue={undefined}
        onValueChange={(value) => changes.push(value)}
      />,
    );
    expect(chosen()).toEqual(["A"]);
    expect(changes).toEqual(["a"]);
    expect(slides()).toBe(false);
  });

  test("a choice by keyboard counts", async () => {
    render(
      <Tabs defaultValue="a">
        <TabsList activateOnFocus>
          <TabsTrigger value="a">A</TabsTrigger>
          <TabsTrigger value="b">B</TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    await act(async () => tab("A").focus());
    await key("ArrowRight");
    expect(chosen()).toEqual(["B"]);
    expect(slides()).toBe(true);
  });

  test("controlled: no slide for a value set for the reader", async () => {
    render(<Stored />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "restore" }));
    });
    expect(chosen()).toEqual(["C"]);
    expect(slides()).toBe(false);
    await click("B");
    expect(chosen()).toEqual(["B"]);
    expect(slides()).toBe(true);
  });

  test("a canceled choice changes nothing", async () => {
    render(<Example onValueChange={(_, details) => details.cancel()} />);
    await click("B");
    expect(chosen()).toEqual(["A"]);
    expect(slides()).toBe(false);
  });

  test("the default is a pill on a gray list, line is an underline", () => {
    for (const [variant, list, mark] of [
      [undefined, "bg-muted", "bg-(--key-fill)"],
      ["line", "gap-2", "border-b-2"],
    ] as const) {
      const { unmount } = render(<Example variant={variant} />);
      const box = screen.getByRole("tablist");
      expect(box.dataset.variant).toBe(variant ?? "default");
      expect(box.classList.contains(list)).toBe(true);
      expect(marker().classList.contains(mark)).toBe(true);
      // 44px to hit: by the tab itself, or by what reaches past it.
      expect(
        tab("A").classList.contains(variant ? "min-h-11" : "after:-inset-y-2"),
      ).toBe(true);
      unmount();
    }
  });

  test("ghost is the default's pill size, flat and with no box", () => {
    const { unmount } = render(<Example />);
    unmount();
    render(<Example variant="ghost" orientation="vertical" />);
    const list = screen.getByRole("tablist");
    expect(list.dataset.variant).toBe("ghost");
    for (const box of ["bg-muted", "p-1"])
      expect(list.classList.contains(box)).toBe(false);
    expect(list.className).not.toContain("rounded");
    for (const shared of ["min-h-7", "after:-inset-y-2"])
      expect(tab("A").classList.contains(shared)).toBe(true);
    expect(tab("A").className).not.toContain("before:");
    expect(marker().className).not.toContain("shadow-");
    expect(marker().classList.contains("bg-foreground/8")).toBe(true);
    expect(marker().classList.contains("bg-(--key-fill)")).toBe(false);
  });

  test("any tab of the default sinks under the pointer, box unmoved", () => {
    render(<Example />);
    const sunk =
      "group-has-[[data-active]:active:not([data-disabled])]/tabs-list:";
    for (const name of ["top-px", "shadow-none", "[--rise:0s]"])
      expect(marker().classList.contains(`${sunk}${name}`)).toBe(true);
    for (const el of [tab("A"), tab("B")]) {
      for (const name of [
        "active:not-data-disabled:before:opacity-100",
        "motion-reduce:active:not-data-disabled:pb-[5px]",
      ])
        expect(el.classList.contains(name)).toBe(true);
      // Base UI measures the tab as drawn, so a moved tab would move the key.
      expect(el.className).not.toContain("translate");
    }
  });

  test("ghost slides after a choice too", async () => {
    render(<Example variant="ghost" />);
    expect(slides()).toBe(false);
    await click("B");
    expect(slides()).toBe(true);
  });

  test("className wins over the component's", () => {
    render(
      <Tabs defaultValue="a" className="block">
        <TabsList className="bg-transparent p-0">
          <TabsTrigger value="a" className="h-9">
            A
          </TabsTrigger>
        </TabsList>
      </Tabs>,
    );
    const list = screen.getByRole("tablist");
    expect(list.classList.contains("bg-muted")).toBe(false);
    expect(tab("A").classList.contains("min-h-7")).toBe(true);
    expect(list.parentElement?.classList.contains("flex")).toBe(false);
  });

  test("a long label wraps, and a pressed tab keeps its height", () => {
    for (const variant of ["default", "line", "ghost"] as const) {
      const { unmount } = render(<Example variant={variant} />);
      const names = tab("A").classList;
      for (const name of [
        "whitespace-normal",
        "wrap-break-word",
        "select-none",
      ])
        expect(names.contains(name)).toBe(true);
      // A fixed height would cut a second line off.
      expect([...names].filter((n) => /^h-|:h-/.test(n))).toEqual([]);
      unmount();
    }
    render(<Example />);
    // The same padding in all, at rest and pressed: only the text moves.
    for (const name of [
      "pt-[3px]",
      "pb-[5px]",
      "active:not-data-disabled:pt-1",
      "active:not-data-disabled:pb-1",
    ])
      expect(tab("A").classList.contains(name)).toBe(true);
  });

  test("the server sends the marker and its script", () => {
    const html = renderToString(<Example />);
    expect(html).toContain('data-slot="tabs-indicator"');
    expect(html).toContain("<script");
  });
});
