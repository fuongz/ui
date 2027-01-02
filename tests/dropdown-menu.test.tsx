import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps, ReactElement } from "react";
import DropdownMenuDemo from "#/demos/dropdown-menu";
import { Button } from "@/registry/ui/button";
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/registry/ui/dropdown-menu";

type Props = ComponentProps<typeof DropdownMenu>;

const chosen: string[] = [];
const menu = (props: Props = {}) => (
  <DropdownMenu {...props}>
    <DropdownMenuTrigger render={<Button variant="outline" />}>
      Open
    </DropdownMenuTrigger>
    <DropdownMenuContent>
      <DropdownMenuLabel>ada@example.com</DropdownMenuLabel>
      <DropdownMenuGroup>
        <DropdownMenuLabel>Account</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => chosen.push("profile")}>
          Profile
          <DropdownMenuShortcut keys={["⌘", "P"]} />
        </DropdownMenuItem>
        <DropdownMenuItem render={<a href="#help" />}>Help</DropdownMenuItem>
        <DropdownMenuItem disabled onClick={() => chosen.push("no")}>
          Team
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive">Delete</DropdownMenuItem>
      </DropdownMenuGroup>
      <DropdownMenuCheckboxItem>Sidebar</DropdownMenuCheckboxItem>
      <DropdownMenuRadioGroup defaultValue="a">
        <DropdownMenuLabel>Sort</DropdownMenuLabel>
        <DropdownMenuRadioItem value="a">Name</DropdownMenuRadioItem>
        <DropdownMenuRadioItem value="b">Date</DropdownMenuRadioItem>
      </DropdownMenuRadioGroup>
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>More</DropdownMenuSubTrigger>
        <DropdownMenuSubContent>
          <DropdownMenuItem>Archive</DropdownMenuItem>
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </DropdownMenuContent>
  </DropdownMenu>
);

const wait = () => act(() => new Promise<void>((done) => setTimeout(done, 30)));
const key = async (name: string, target?: Element) => {
  await act(async () => {
    const on = target ?? (document.activeElement as Element);
    fireEvent.keyDown(on, { key: name });
    fireEvent.keyUp(on, { key: name });
  });
  await wait();
};
const press = async (target: Element, detail: number) => {
  await act(async () => {
    fireEvent.pointerDown(target, { pointerType: "mouse" });
    fireEvent.mouseDown(target, { detail });
    fireEvent.mouseUp(target, { detail });
    fireEvent.click(target, { detail });
  });
  await wait();
};
const trigger = () => screen.getByRole("button", { name: "Open" });
const openByKey = async () => {
  await act(async () => trigger().focus());
  await key("ArrowDown", trigger());
};
const popup = () =>
  document.querySelector("[data-slot=dropdown-menu-content]") as HTMLElement;
const item = (name: string | RegExp) => screen.getByRole("menuitem", { name });

describe("DropdownMenu", () => {
  test("the trigger says it has a menu and holds while it is open", async () => {
    render(menu());
    expect(trigger().getAttribute("aria-haspopup")).toBe("menu");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    await openByKey();
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(trigger().className).toContain("aria-expanded:pb-0");
    expect(screen.getByRole("menu", { name: "Open" })).toBeTruthy();
  });

  test("opens by key at once, and by mouse with motion", async () => {
    render(menu());
    await openByKey();
    expect(popup().getAttribute("data-instant")).toBe("click");
    await key("Escape");
    expect(screen.queryByRole("menu")).toBeNull();
    await press(trigger(), 1);
    expect(popup().hasAttribute("data-instant")).toBe(false);
  });

  test("arrows move, and Escape goes back to the trigger", async () => {
    render(menu());
    await openByKey();
    expect(document.activeElement).toBe(item(/Profile/));
    await key("ArrowDown");
    expect(document.activeElement).toBe(item("Help"));
    await key("Escape");
    expect(document.activeElement).toBe(trigger());
  });

  test("an item runs and closes; a disabled one does neither", async () => {
    render(menu());
    chosen.length = 0;
    await openByKey();
    await press(item("Team"), 1);
    expect(item("Team").getAttribute("aria-disabled")).toBe("true");
    expect(chosen).toEqual([]);
    await press(item(/Profile/), 1);
    expect(chosen).toEqual(["profile"]);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("a link is a menu item and stays a link", async () => {
    render(menu());
    await openByKey();
    expect(item("Help").tagName).toBe("A");
    expect(item("Help").getAttribute("href")).toBe("#help");
  });

  test("marks a destructive item and draws one keycap a key", async () => {
    render(menu());
    await openByKey();
    expect(item("Delete").dataset.variant).toBe("destructive");
    const shortcut = item(/Profile/).querySelector(
      "[data-slot=dropdown-menu-shortcut]",
    ) as Element;
    expect(shortcut.querySelectorAll("[data-slot=kbd]")).toHaveLength(2);
  });

  test("ticks and picks without closing", async () => {
    render(menu());
    await openByKey();
    const box = screen.getByRole("menuitemcheckbox", { name: "Sidebar" });
    await press(box, 1);
    expect(box.getAttribute("aria-checked")).toBe("true");
    expect(box.querySelector("svg")).toBeTruthy();
    const date = screen.getByRole("menuitemradio", { name: "Date" });
    await press(date, 1);
    expect(date.getAttribute("aria-checked")).toBe("true");
    expect(screen.getByRole("menu", { name: "Open" })).toBeTruthy();
  });

  test("a label names its group, and may stand alone", async () => {
    render(menu());
    await openByKey();
    expect(screen.getByRole("group", { name: "Account" })).toBeTruthy();
    expect(screen.getByRole("group", { name: "Sort" })).toBeTruthy();
    expect(screen.getByText("ada@example.com").dataset.slot).toBe(
      "dropdown-menu-label",
    );
  });

  for (const [dir, into, out] of [
    ["ltr", "ArrowRight", "ArrowLeft"],
    ["rtl", "ArrowLeft", "ArrowRight"],
  ] as const) {
    test(`a submenu opens and closes with the arrows, ${dir}`, async () => {
      render(<div style={{ direction: dir }}>{menu()}</div>);
      await openByKey();
      await act(async () => item("More").focus());
      await key("End", item(/Profile/));
      expect(document.activeElement).toBe(item("More"));
      await key(into);
      expect(document.activeElement).toBe(item("Archive"));
      await key(out);
      expect(screen.queryByRole("menuitem", { name: "Archive" })).toBeNull();
      expect(document.activeElement).toBe(item("More"));
    });
  }

  test("a disabled menu does not open", async () => {
    render(menu({ disabled: true }));
    await openByKey();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("the demo names every trigger", () => {
    render(<DropdownMenuDemo />);
    expect(screen.getByRole("button", { name: "More actions" })).toBeTruthy();
    expect(screen.getAllByRole("button")).toHaveLength(3);
  });
});

const heldBy = (element: Element) =>
  [...element.classList].flatMap((name) => {
    const selector = name.match(/\[&(\[class~='[^']*'\])\]:/)?.[1];
    return selector ? [element.matches(`${selector}[aria-expanded=true]`)] : [];
  });

describe("what holds down while open", () => {
  const opened = (button: ReactElement) => {
    render(
      <DropdownMenu open>
        <DropdownMenuTrigger render={button}>Open</DropdownMenuTrigger>
      </DropdownMenu>,
    );
    return document.querySelector("[aria-expanded]") as Element;
  };

  test.each([
    ["an outline button", <Button key="a" variant="outline" />],
    ["a default button", <Button key="b" />],
    [
      "an outline button with its own fill",
      <Button key="c" variant="outline" className="bg-muted" />,
    ],
  ])("%s does", (_, button) => {
    const element = opened(button);
    expect(element.getAttribute("aria-expanded")).toBe("true");
    expect(heldBy(element)).toEqual([true, true, true, true, true]);
  });

  test.each([
    ["a ghost button", <Button key="a" variant="ghost" />],
    ["a link button", <Button key="b" variant="link" />],
    ["a button by hand", <button key="c" type="button" className="p-2" />],
  ])("%s does not", (_, button) => {
    const element = opened(button);
    expect(element.getAttribute("aria-expanded")).toBe("true");
    expect(heldBy(element)).toEqual([false, false, false, false, false]);
  });
});
