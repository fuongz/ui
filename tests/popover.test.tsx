import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactElement } from "react";
import PopoverDemo from "#/demos/popover";
import { Button } from "@/registry/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/ui/popover";

const wait = () => act(() => new Promise<void>((done) => setTimeout(done, 20)));
const trigger = () => screen.getByRole("button", { name: "Open" });
const panel = () => screen.queryByRole("dialog");
const press = async (target: Element, detail = 1) => {
  await act(async () => void fireEvent.click(target, { detail }));
  await wait();
};
const pressEscape = async () => {
  await act(
    async () =>
      void fireEvent.keyDown(document.activeElement as Element, {
        key: "Escape",
      }),
  );
  await wait();
};

const show = () =>
  render(
    <Popover>
      <PopoverTrigger>Open</PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Size</PopoverTitle>
          <PopoverDescription>Of the panel.</PopoverDescription>
        </PopoverHeader>
        <input aria-label="Width" />
      </PopoverContent>
    </Popover>,
  );

describe("Popover", () => {
  test("opens a panel named by its title and described", async () => {
    show();
    expect(panel()).toBeNull();
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    await press(trigger());
    const dialog = screen.getByRole("dialog", { name: "Size" });
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    const about = dialog.getAttribute("aria-describedby") as string;
    expect(document.getElementById(about)?.textContent).toBe("Of the panel.");
  });

  test("a mouse opens it with motion, a key at once", async () => {
    show();
    await press(trigger());
    expect(panel()?.hasAttribute("data-instant")).toBe(false);
    await press(trigger());
    expect(panel()).toBeNull();
    await press(trigger(), 0);
    expect(panel()?.hasAttribute("data-instant")).toBe(true);
  });

  test("Escape closes it and focus goes back to the button", async () => {
    show();
    await act(async () => trigger().focus());
    await press(trigger(), 0);
    expect(panel()?.contains(document.activeElement)).toBe(true);
    await pressEscape();
    expect(panel()).toBeNull();
    expect(document.activeElement).toBe(trigger());
  });

  test("scrolls inside the room it has", async () => {
    show();
    await press(trigger());
    const classes = panel()?.className ?? "";
    expect(classes).toContain("var(--available-height)");
    expect(classes).toContain("overflow-y-auto");
  });

  test("the demo's disabled button opens nothing", async () => {
    render(<PopoverDemo />);
    await press(screen.getByRole("button", { name: "Disabled" }));
    expect(panel()).toBeNull();
  });

  test("the button stays down while the panel is open", async () => {
    render(
      <Popover>
        <PopoverTrigger render={<Button />}>Open</PopoverTrigger>
        <PopoverContent>Panel</PopoverContent>
      </Popover>,
    );
    expect(trigger().classList).toContain(
      "[&[class~='[--lip:1px]']]:aria-expanded:pb-0",
    );
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    await press(trigger());
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    await pressEscape();
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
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
      <Popover open>
        <PopoverTrigger render={button}>Open</PopoverTrigger>
      </Popover>,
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
