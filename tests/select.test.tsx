import { describe, expect, test } from "bun:test";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { renderToString } from "react-dom/server";
import SelectDemo from "#/demos/select";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select";

type Props = ComponentProps<typeof Select<string, boolean>>;
type Content = ComponentProps<typeof SelectContent>;

const parts = (content: Content = {}) => (
  <>
    <SelectTrigger aria-label="Fruit">
      <SelectValue placeholder="Pick a fruit" />
    </SelectTrigger>
    <SelectContent {...content}>
      <SelectGroup>
        <SelectLabel>Soft</SelectLabel>
        <SelectItem value="a">Apple</SelectItem>
        <SelectItem value="b">Banana</SelectItem>
        <SelectItem value="c" disabled>
          Cherry
        </SelectItem>
      </SelectGroup>
    </SelectContent>
  </>
);
const show = (props: Props = {}, content: Content = {}) =>
  render(<Select {...props}>{parts(content)}</Select>);

const trigger = () => screen.getByRole("combobox", { name: "Fruit" });
const value = () =>
  trigger().querySelector("[data-slot=select-value]")?.textContent;
const wait = () => act(() => new Promise<void>((done) => setTimeout(done, 20)));
const key = async (target: Element, name: string) => {
  await act(async () => void fireEvent.keyDown(target, { key: name }));
  await wait();
};
const openList = async () => {
  await act(async () => trigger().focus());
  await key(trigger(), "ArrowDown");
};
const option = (name: string) => screen.getByRole("option", { name });
const choose = async (name: string) => {
  await act(async () => {
    fireEvent.pointerDown(option(name), { pointerType: "mouse" });
    fireEvent.click(option(name));
  });
  await wait();
};

// As from a Next.js server component: an item whose type is not SelectItem.
const Later = (props: ComponentProps<typeof SelectItem>) => (
  <SelectItem {...props} />
);
const Hint = (_: { value: string; children: string }) => null;

describe("Select", () => {
  test("is a named combobox that shows its placeholder", () => {
    show();
    expect(trigger().tagName).toBe("BUTTON");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(trigger().getAttribute("aria-haspopup")).toBe("listbox");
    expect(trigger().hasAttribute("data-placeholder")).toBe(true);
    expect(value()).toBe("Pick a fruit");
  });

  test("shows the item's text without items, on the server too", () => {
    const html = renderToString(<Select defaultValue="b">{parts()}</Select>);
    expect(html).toContain(">Banana</span>");
    show({ defaultValue: "b" });
    expect(value()).toBe("Banana");
  });

  test("items given to it win over the elements", () => {
    show({ defaultValue: "b", items: { b: "Yellow one" } });
    expect(value()).toBe("Yellow one");
  });

  test("opens by key into a named group and chooses", async () => {
    const seen: unknown[] = [];
    show({ onValueChange: (next) => seen.push(next) });
    await openList();
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("group", { name: "Soft" })).toBeTruthy();
    expect(screen.getAllByRole("option")).toHaveLength(3);
    await choose("Banana");
    expect(seen).toEqual(["b"]);
    expect(value()).toBe("Banana");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger());
  });

  test("marks the chosen item", async () => {
    show({ defaultValue: "b" });
    await openList();
    expect(option("Banana").getAttribute("aria-selected")).toBe("true");
    expect(option("Banana").querySelector("svg")).toBeTruthy();
    expect(option("Apple").querySelector("svg")).toBeNull();
  });

  test("arrows move, and Escape closes back to the button", async () => {
    show();
    await openList();
    expect(document.activeElement).toBe(option("Apple"));
    await key(option("Apple"), "ArrowDown");
    expect(option("Banana").hasAttribute("data-highlighted")).toBe(true);
    await key(option("Banana"), "Escape");
    expect(trigger().getAttribute("aria-expanded")).toBe("false");
    expect(document.activeElement).toBe(trigger());
  });

  test("typing jumps to an item", async () => {
    show();
    await openList();
    await key(option("Apple"), "b");
    expect(option("Banana").hasAttribute("data-highlighted")).toBe(true);
  });

  test("a disabled item is not chosen", async () => {
    show();
    await openList();
    expect(option("Cherry").getAttribute("aria-disabled")).toBe("true");
    await choose("Cherry");
    expect(value()).toBe("Pick a fruit");
  });

  test("a disabled select does not open", async () => {
    show({ disabled: true });
    expect((trigger() as HTMLButtonElement).disabled).toBe(true);
    await openList();
    expect(screen.queryByRole("listbox")).toBeNull();
  });

  test("takes several and lists their text", async () => {
    const { container } = render(
      <form>
        <Select multiple name="fruit" defaultValue={["a"]}>
          {parts()}
        </Select>
      </form>,
    );
    await openList();
    expect(
      screen.getByRole("listbox").getAttribute("aria-multiselectable"),
    ).toBe("true");
    await choose("Banana");
    expect(trigger().getAttribute("aria-expanded")).toBe("true");
    expect(value()).toBe("Apple, Banana");
    const form = container.querySelector("form") as HTMLFormElement;
    expect(new FormData(form).getAll("fruit")).toEqual(["a", "b"]);
  });

  test("sends its value with a form and is required", async () => {
    const { container } = render(
      <form>
        <Select name="fruit" required>
          {parts()}
        </Select>
      </form>,
    );
    const form = container.querySelector("form") as HTMLFormElement;
    const input = form.querySelector("input") as HTMLInputElement;
    expect(input.required).toBe(true);
    expect(trigger().getAttribute("aria-required")).toBe("true");
    await openList();
    await choose("Apple");
    expect(new FormData(form).get("fruit")).toBe("a");
  });

  test("a label names it", () => {
    render(
      <>
        <label htmlFor="size">Size</label>
        <Select>
          <SelectTrigger id="size">
            <SelectValue />
          </SelectTrigger>
        </Select>
      </>,
    );
    expect(screen.getByRole("combobox", { name: "Size" }).id).toBe("size");
  });

  test("reads items it can't recognize, and trusts real ones first", () => {
    const list = (items: ReactNode) => (
      <Select defaultValue="b">
        <SelectTrigger aria-label="Fruit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>{items}</SelectContent>
      </Select>
    );
    const later = list(
      <SelectGroup>
        <Later value="a">Apple</Later>
        <Later value="b">Banana</Later>
      </SelectGroup>,
    );
    expect(renderToString(later)).toContain(">Banana</span>");
    render(
      list(
        <>
          <Hint value="b">Hint</Hint>
          <SelectItem value="b">Banana</SelectItem>
        </>,
      ),
    );
    expect(value()).toBe("Banana");
  });

  test("an item's icon shows in the button", () => {
    render(
      <Select defaultValue="a">
        <SelectTrigger aria-label="Fruit">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">
            <svg data-testid="icon" />
            Apple
          </SelectItem>
        </SelectContent>
      </Select>,
    );
    expect(trigger().querySelector("[data-testid=icon]")).toBeTruthy();
  });

  test("opens under the button unless asked to lie over it", async () => {
    for (const [content, over] of [
      [{}, "false"],
      [{ position: "popper" }, "false"],
      [{ position: "item-aligned" }, "true"],
      [{ alignItemWithTrigger: true }, "true"],
    ] as const) {
      show({}, content);
      expect(trigger().dataset.size).toBe("default");
      await openList();
      const popup = document.querySelector("[data-slot=select-content]");
      expect(popup?.getAttribute("data-align-trigger")).toBe(over);
      cleanup();
    }
  });

  test("shows there is more when items arrive in an open list", async () => {
    show();
    await openList();
    const list = screen.getByRole("listbox");
    Object.defineProperties(list, {
      clientHeight: { configurable: true, value: 100 },
      scrollHeight: { configurable: true, value: 300 },
    });
    expect(list.hasAttribute("data-more")).toBe(false);
    await act(async () => void list.append(document.createElement("div")));
    await wait();
    expect(list.hasAttribute("data-more")).toBe(true);
  });

  test("the demo names every select", () => {
    render(<SelectDemo />);
    for (const box of screen.getAllByRole("combobox"))
      expect(box.getAttribute("aria-label")).toBeTruthy();
  });
});
