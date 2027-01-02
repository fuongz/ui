import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import ContextMenuDemo from "#/demos/context-menu";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuTrigger,
} from "@/registry/ui/context-menu";

const menu = (disabled = false) => (
  <ContextMenu disabled={disabled}>
    <ContextMenuTrigger>Page</ContextMenuTrigger>
    <ContextMenuContent>
      <ContextMenuLabel>Actions</ContextMenuLabel>
      <ContextMenuItem>Back</ContextMenuItem>
      <ContextMenuItem>Reload</ContextMenuItem>
    </ContextMenuContent>
  </ContextMenu>
);

const wait = (ms = 30) =>
  act(() => new Promise<void>((done) => setTimeout(done, ms)));
const area = () => screen.getByText("Page");
const popup = () =>
  document.querySelector("[data-slot=context-menu-content]") as HTMLElement;
const rightClick = async () => {
  await act(async () => {
    fireEvent.pointerDown(area(), { button: 2, pointerType: "mouse" });
    fireEvent.contextMenu(area(), { button: 2, clientX: 10, clientY: 10 });
  });
  await wait();
};
const key = async (name: string) => {
  await act(
    async () =>
      void fireEvent.keyDown(document.activeElement as Element, { key: name }),
  );
  await wait();
};

describe("ContextMenu", () => {
  test("opens on a right click, as the pointer's", async () => {
    render(menu());
    expect(screen.queryByRole("menu")).toBeNull();
    await rightClick();
    expect(screen.getByRole("menu")).toBeTruthy();
    expect(screen.getAllByRole("menuitem")).toHaveLength(2);
    expect(popup().dataset.openedBy).toBe("pointer");
    expect(area().dataset.slot).toBe("context-menu-trigger");
  });

  test("opens after a long press", async () => {
    render(menu());
    await act(async () => {
      fireEvent.pointerDown(area(), { pointerType: "touch" });
      fireEvent.touchStart(area(), { touches: [{ clientX: 5, clientY: 5 }] });
    });
    await wait(600);
    expect(popup().dataset.openedBy).toBe("pointer");
  });

  test("the area takes focus, and a key opening is marked", async () => {
    render(menu());
    expect(area().getAttribute("tabindex")).toBe("0");
    await act(async () => area().focus());
    await act(async () => {
      fireEvent.keyDown(area(), { key: "F10", shiftKey: true });
      // What the browser sends after that key.
      fireEvent.contextMenu(area(), { button: 0, detail: 0 });
    });
    await wait();
    expect(popup().dataset.openedBy).toBe("keyboard");
    expect(popup().getAttribute("data-instant")).toBe("click");
    await key("ArrowDown");
    expect(document.activeElement).toBe(
      screen.getByRole("menuitem", { name: "Back" }),
    );
    await key("Escape");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(document.activeElement).toBe(area());
  });

  test("a disabled one leaves the browser's menu alone", async () => {
    render(menu(true));
    let kept = false;
    await act(async () => {
      kept = fireEvent.contextMenu(area());
    });
    expect(kept).toBe(true);
    expect(screen.queryByRole("menu")).toBeNull();
  });

  test("the demo says how to open it", () => {
    render(<ContextMenuDemo />);
    expect(screen.getByText(/press and hold/)).toBeTruthy();
  });
});
