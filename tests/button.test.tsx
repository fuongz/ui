import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { Button } from "@/registry/ui/button";
import { Kbd } from "@/registry/ui/kbd";
import { sizes, variants } from "./cases.ts";

const button = () => screen.getByRole<HTMLButtonElement>("button");
const attributes = (el: Element) =>
  el
    .getAttributeNames()
    .filter((name) => name !== "class")
    .sort();

describe("Button", () => {
  test("no size pads one physical side", () => {
    for (const size of sizes) {
      const { unmount } = render(<Button size={size}>Save</Button>);
      expect(screen.getByRole("button").className).not.toMatch(/(^| |:)p[lr]-/);
      unmount();
    }
  });

  for (const variant of variants) {
    for (const size of sizes) {
      test(`${variant} ${size} renders and takes className and props`, () => {
        render(
          <Button variant={variant} size={size} className="mt-7" id="b">
            Save
          </Button>,
        );
        expect(button().textContent).toBe("Save");
        expect(button().id).toBe("b");
        expect(button().dataset.slot).toBe("button");
        expect(button().classList.contains("mt-7")).toBe(true);
      });
    }
  }

  test("adds nothing without processing or kbd", () => {
    render(<Button>Save</Button>);
    expect(attributes(button())).toEqual([
      "data-button",
      "data-slot",
      "tabindex",
      "type",
    ]);
    expect(button().childNodes).toHaveLength(1);
  });

  test("processing={false} renders like no prop", () => {
    const plain = render(<Button>Save</Button>).container.innerHTML;
    const off = render(<Button processing={false}>Save</Button>);
    expect(off.container.innerHTML).toBe(plain);
  });

  test("disabled blocks clicks and leaves the tab order", () => {
    let clicks = 0;
    render(
      <Button disabled onClick={() => clicks++}>
        Save
      </Button>,
    );
    button().click();
    expect(clicks).toBe(0);
    expect(button().disabled).toBe(true);
  });

  test("processing is busy and aria-disabled, not natively disabled", () => {
    render(<Button processing>Save</Button>);
    expect(button().getAttribute("aria-busy")).toBe("true");
    expect(button().getAttribute("aria-disabled")).toBe("true");
    expect(button().disabled).toBe(false);
  });

  test("processing wins over disabled, so focus is not lost", () => {
    render(
      <Button processing disabled>
        Save
      </Button>,
    );
    expect(button().disabled).toBe(false);
    expect(button().getAttribute("aria-disabled")).toBe("true");
  });

  test("a className colour still replaces the link colour", () => {
    render(
      <Button variant="link" className="text-destructive">
        Save
      </Button>,
    );
    expect(button().classList.contains("text-destructive")).toBe(true);
    expect(button().classList.contains("text-(--link-text)")).toBe(false);
  });

  test("processing dims only when it is also disabled", () => {
    const view = render(<Button processing>Save</Button>);
    expect(button().classList.contains("opacity-50")).toBe(false);
    view.rerender(
      <Button processing disabled>
        Save
      </Button>,
    );
    expect(button().classList.contains("opacity-50")).toBe(true);
    view.rerender(<Button disabled>Save</Button>);
    expect(button().getAttribute("aria-busy")).toBeNull();
  });

  test("processing blocks clicks, then lets them through again", () => {
    let clicks = 0;
    const view = render(<Button onClick={() => clicks++}>Save</Button>);
    const node = button();
    view.rerender(
      <Button processing onClick={() => clicks++}>
        Save
      </Button>,
    );
    fireEvent.click(node);
    fireEvent.click(node);
    expect(clicks).toBe(0);
    view.rerender(
      <Button processing={false} onClick={() => clicks++}>
        Save
      </Button>,
    );
    fireEvent.click(node);
    expect(clicks).toBe(1);
    expect(button()).toBe(node);
    expect(node.getAttribute("aria-busy")).toBeNull();
  });

  test("keeps a consumer's aria props", () => {
    render(
      <Button aria-busy="true" aria-keyshortcuts="Meta+S" aria-label="Store">
        Save
      </Button>,
    );
    expect(button().getAttribute("aria-busy")).toBe("true");
    expect(button().getAttribute("aria-keyshortcuts")).toBe("Meta+S");
    expect(button().getAttribute("aria-label")).toBe("Store");
  });

  test("keeps the label as the name, without spinner or shortcut", () => {
    render(
      <Button processing kbd="⌘S">
        Save
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
    expect(screen.queryByRole("status")).toBeNull();
  });

  test("kbd shows the key and binds nothing", () => {
    let clicks = 0;
    render(
      <Button kbd="S" onClick={() => clicks++}>
        Save
      </Button>,
    );
    expect(button().querySelector("kbd")?.textContent).toBe("S");
    fireEvent.keyDown(document.body, { key: "s" });
    fireEvent.keyDown(document.body, { key: "s", metaKey: true });
    expect(clicks).toBe(0);
    expect(button().getAttribute("aria-keyshortcuts")).toBeNull();
  });

  test("renders no key for an empty kbd", () => {
    for (const empty of [false, "", [], null]) {
      const view = render(<Button kbd={empty}>Save</Button>);
      expect(button().querySelector("kbd")).toBeNull();
      view.unmount();
    }
  });

  const tiles = () =>
    [...button().querySelectorAll('[data-slot="kbd"]')].map(
      (el) => el.textContent,
    );

  test("an array is one tile per entry, repeats included", () => {
    render(<Button kbd={["G", "G"]}>Go</Button>);
    expect(tiles()).toEqual(["G", "G"]);
    expect(button().querySelector('[data-slot="kbd-group"]')).toBeTruthy();
  });

  test("a string stays one tile and is never split", () => {
    for (const value of ["Esc", "⌘S"]) {
      const view = render(<Button kbd={value}>Close</Button>);
      expect(tiles()).toEqual([value]);
      view.unmount();
    }
  });

  test("a node array with an element stays one tile", () => {
    render(<Button kbd={[<i key="i">⌘</i>, "S"]}>Save</Button>);
    expect(tiles()).toEqual(["⌘S"]);
  });

  test("the accessible name has no key symbols", () => {
    render(<Button kbd={["⌘", "S"]}>Save</Button>);
    expect(screen.getByRole("button", { name: "Save" })).toBeTruthy();
  });

  test("takes a Kbd as a child", () => {
    render(
      <Button>
        Search
        <Kbd>K</Kbd>
      </Button>,
    );
    expect(tiles()).toEqual(["K"]);
  });

  test("a processing link does not navigate", () => {
    render(
      <Button nativeButton={false} render={<a href="/next">Docs</a>} processing>
        {undefined}
      </Button>,
    );
    const link = screen.getByRole("button", { name: "Docs" });
    expect(link.tagName).toBe("A");
    expect(link.querySelector("[data-processing]")).toBeTruthy();
    expect(fireEvent.click(link)).toBe(false);
  });
});
