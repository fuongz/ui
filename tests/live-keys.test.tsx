import { describe, expect, spyOn, test } from "bun:test";
import { act, fireEvent, render } from "@testing-library/react";
import { StrictMode } from "react";
import { renderToString } from "react-dom/server";
import { Button } from "@/registry/ui/button";
import { Kbd } from "@/registry/ui/kbd";
import { LiveKeys } from "@/registry/ui/live-keys";

const NAMES = ["⌘", "⇧", "⌥", "Ctrl", "K", "1", "Esc", "↵", "Space", "↑"];

function setup(extra?: React.ReactNode) {
  return render(
    <>
      <LiveKeys />
      {NAMES.map((name) => (
        <Kbd key={name}>{name}</Kbd>
      ))}
      <Kbd data-key="k">Find</Kbd>
      <input aria-label="Name" />
      <input type="checkbox" aria-label="Flag" />
      {extra}
    </>,
  );
}
const held = () =>
  [...document.querySelectorAll("kbd[data-held]")].map((el) => el.textContent);
const down = (key: string, code: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyDown(document.body, { key, code, ...init });
const up = (key: string, code: string, init: KeyboardEventInit = {}) =>
  fireEvent.keyUp(document.body, { key, code, ...init });
const meta = { metaKey: true };

describe("LiveKeys", () => {
  test("holds a key while it is down, by text or data-key", () => {
    setup();
    down("k", "KeyK");
    expect(held()).toEqual(["K", "Find"]);
    up("k", "KeyK");
    expect(held()).toEqual([]);
  });

  test("knows the usual names", () => {
    setup();
    for (const [key, code, name] of [
      ["Escape", "Escape", "Esc"],
      ["Enter", "Enter", "↵"],
      [" ", "Space", "Space"],
      ["ArrowUp", "ArrowUp", "↑"],
    ] as const) {
      down(key, code);
      expect(held()).toEqual([name]);
      up(key, code);
    }
  });

  test("never cancels or stops an event", () => {
    setup();
    let seen = 0;
    const count = () => seen++;
    window.addEventListener("keydown", count);
    expect(down("k", "KeyK", meta)).toBe(true);
    expect(seen).toBe(1);
    window.removeEventListener("keydown", count);
  });

  test("releasing ⌘ releases the keys macOS never reports", () => {
    setup();
    down("Meta", "MetaLeft", meta);
    down("k", "KeyK", meta);
    expect(held()).toEqual(["⌘", "K", "Find"]);
    up("Meta", "MetaLeft");
    expect(held()).toEqual([]);
  });

  test("one side of a modifier stays held when the other is let go", () => {
    setup();
    down("Shift", "ShiftLeft", { shiftKey: true });
    down("Shift", "ShiftRight", { shiftKey: true });
    up("Shift", "ShiftLeft", { shiftKey: true });
    expect(held()).toEqual(["⇧"]);
    up("Shift", "ShiftRight");
    expect(held()).toEqual([]);
  });

  test("resyncs modifiers from any key event", () => {
    setup();
    down("k", "KeyK", { ctrlKey: true });
    expect(held()).toEqual(["Ctrl", "K", "Find"]);
    down("Escape", "Escape");
    expect(held()).toEqual(["K", "Esc", "Find"]);
  });

  test("survives Shift and Option changing the character", () => {
    setup();
    down("!", "Digit1", { shiftKey: true });
    expect(held()).toEqual(["⇧", "1"]);
    up("1", "Digit1");
    expect(held()).toEqual([]);
    down("˚", "KeyK", { altKey: true });
    expect(held()).toEqual(["⌥", "K", "Find"]);
  });

  test("in a field, reacts only with ⌘ or Ctrl", () => {
    const view = setup();
    const field = view.getByRole("textbox");
    fireEvent.keyDown(field, { key: "k", code: "KeyK" });
    expect(held()).toEqual([]);
    fireEvent.keyDown(field, { key: "k", code: "KeyK", metaKey: true });
    expect(held()).toEqual(["⌘", "K", "Find"]);
    fireEvent.keyUp(field, { key: "Meta", code: "MetaLeft" });
    expect(held()).toEqual([]);
    fireEvent.keyDown(view.getByRole("checkbox"), { key: "k", code: "KeyK" });
    expect(held()).toEqual(["K", "Find"]);
  });

  test("ignores IME composition", () => {
    setup();
    down("k", "KeyK", { isComposing: true });
    down("Process", "KeyK", { keyCode: 229 });
    expect(held()).toEqual([]);
  });

  test("ignores a key event with no key, as autofill sends", () => {
    setup();
    fireEvent(document.body, new Event("keydown", { bubbles: true }));
    expect(held()).toEqual([]);
  });

  test("releases everything on blur and when hidden", () => {
    setup();
    down("k", "KeyK");
    fireEvent.blur(window);
    expect(held()).toEqual([]);
    down("k", "KeyK");
    const hidden = spyOn(document, "hidden", "get").mockReturnValue(true);
    fireEvent(document, new Event("visibilitychange"));
    expect(held()).toEqual([]);
    hidden.mockRestore();
  });

  test("marks a key rendered while another is held", async () => {
    const view = setup();
    down("g", "KeyG");
    view.rerender(
      <>
        <LiveKeys />
        <Kbd>G</Kbd>
      </>,
    );
    await act(() => new Promise((resolve) => setTimeout(resolve)));
    expect(held()).toEqual(["G"]);
  });

  test("a key in a disabled or processing button stays still", async () => {
    const at = (props: { disabled?: boolean; processing?: boolean }) => (
      <>
        <LiveKeys />
        <Button kbd={["⌘", "S"]} {...props}>
          Save
        </Button>
      </>
    );
    const settle = () =>
      act(() => new Promise((resolve) => setTimeout(resolve)));
    const view = render(at({ disabled: true }));
    down("s", "KeyS", meta);
    expect(held()).toEqual([]);
    view.rerender(at({}));
    await settle();
    expect(held()).toEqual(["⌘", "S"]);
    view.rerender(at({ processing: true }));
    await settle();
    expect(held()).toEqual([]);
  });

  test("two mounts share one set of listeners, and unmounting removes all", () => {
    const add = spyOn(window, "addEventListener");
    const remove = spyOn(window, "removeEventListener");
    const listened = (spy: typeof add) =>
      spy.mock.calls.filter(([type]) =>
        ["keydown", "keyup", "blur"].includes(type),
      ).length;
    const first = render(<LiveKeys />, { wrapper: StrictMode });
    const before = listened(add) - listened(remove);
    const second = render(<LiveKeys />);
    render(<Kbd>K</Kbd>);
    expect(before).toBe(3);
    expect(listened(add) - listened(remove)).toBe(3);
    first.unmount();
    down("k", "KeyK");
    expect(held()).toEqual(["K"]);
    second.unmount();
    expect(listened(add)).toBe(listened(remove));
    expect(held()).toEqual([]);
    down("k", "KeyK");
    expect(held()).toEqual([]);
    add.mockRestore();
    remove.mockRestore();
  });

  test("renders nothing on the server", () => {
    expect(renderToString(<LiveKeys />)).toBe("");
  });
});
