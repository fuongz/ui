import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import CheckboxDemo from "#/demos/checkbox";
import { Checkbox } from "@/registry/ui/checkbox";

const box = (name?: string) => screen.getByRole("checkbox", { name });
const checked = (name?: string) => box(name).getAttribute("aria-checked");
const click = (target: Element) =>
  act(async () => void fireEvent.click(target));
const key = (target: Element, name: string) =>
  act(async () => {
    fireEvent.keyDown(target, { key: name });
    fireEvent.keyUp(target, { key: name });
  });

describe("Checkbox", () => {
  test("a label around it names it and ticks it", async () => {
    render(
      <label>
        <Checkbox />
        Terms
      </label>,
    );
    expect(checked("Terms")).toBe("false");
    await click(screen.getByText("Terms"));
    expect(checked("Terms")).toBe("true");
  });

  test("a label pointing at its id does too", async () => {
    render(
      <>
        <Checkbox id="terms" />
        <label htmlFor="terms">Terms</label>
      </>,
    );
    await click(screen.getByText("Terms"));
    expect(checked("Terms")).toBe("true");
  });

  test("Space ticks it", async () => {
    render(<Checkbox aria-label="Terms" />);
    await key(box(), " ");
    expect(checked()).toBe("true");
  });

  test("sends its value in a form, and nothing when empty", async () => {
    render(
      <form aria-label="f">
        <Checkbox name="a" aria-label="a" />
        <Checkbox name="b" value="yes" defaultChecked aria-label="b" />
        <Checkbox name="c" uncheckedValue="off" aria-label="c" />
      </form>,
    );
    const data = () => [
      ...new FormData(screen.getByRole<HTMLFormElement>("form")),
    ];
    expect(data()).toEqual([
      ["b", "yes"],
      ["c", "off"],
    ]);
    await click(box("a"));
    expect(data()[0]).toEqual(["a", "on"]);
  });

  test("indeterminate is mixed and drawn with its own mark", async () => {
    const seen: boolean[] = [];
    render(
      <Checkbox
        indeterminate
        aria-label="All"
        onCheckedChange={(next) => seen.push(next)}
      />,
    );
    expect(checked()).toBe("mixed");
    expect(box().hasAttribute("data-indeterminate")).toBe(true);
    expect(box().querySelectorAll("svg").length).toBe(2);
    await click(box());
    expect(seen).toEqual([true]);
    // Still mixed: the prop says so.
    expect(checked()).toBe("mixed");
  });

  test("the demo's first box sums up the others", async () => {
    render(<CheckboxDemo />);
    expect(checked("All notifications")).toBe("mixed");
    await click(screen.getByText("All notifications"));
    for (const name of ["Email", "Push", "Text message", "All notifications"])
      expect(checked(name)).toBe("true");
    await click(screen.getByText("Push"));
    expect(checked("All notifications")).toBe("mixed");
  });

  test("required, read only and disabled are said and kept", async () => {
    render(
      <>
        <Checkbox required aria-label="required" />
        <Checkbox readOnly aria-label="readonly" />
        <Checkbox disabled aria-label="disabled" />
      </>,
    );
    expect(box("required").getAttribute("aria-required")).toBe("true");
    expect(box("readonly").getAttribute("aria-readonly")).toBe("true");
    expect(box("disabled").getAttribute("aria-disabled")).toBe("true");
    for (const name of ["readonly", "disabled"]) {
      await click(box(name));
      expect(checked(name)).toBe("false");
    }
  });
});
