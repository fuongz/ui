import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps } from "react";
import RadioGroupDemo from "#/demos/radio-group";
import { RadioGroup, RadioGroupItem } from "@/registry/ui/radio-group";

const show = (props: ComponentProps<typeof RadioGroup> = {}) =>
  render(
    <form aria-label="f">
      <RadioGroup aria-label="Plan" name="plan" defaultValue="a" {...props}>
        <label>
          <RadioGroupItem value="a" />
          Free
        </label>
        <RadioGroupItem value="b" id="team" />
        <label htmlFor="team">Team</label>
        <label>
          <RadioGroupItem value="c" />
          Business
        </label>
      </RadioGroup>
    </form>,
  );

const radio = (name: string) => screen.getByRole("radio", { name });
const checked = (name: string) => radio(name).getAttribute("aria-checked");
const data = () => [...new FormData(screen.getByRole<HTMLFormElement>("form"))];
const click = (target: Element) =>
  act(async () => void fireEvent.click(target));
const wait = () => act(() => new Promise<void>((done) => setTimeout(done, 20)));
const key = async (target: Element, name: string) => {
  await act(async () => void fireEvent.keyDown(target, { key: name }));
  await wait();
};

describe("RadioGroup", () => {
  test("is a named group with one tab stop", () => {
    show();
    expect(screen.getByRole("radiogroup", { name: "Plan" })).toBeTruthy();
    expect(screen.getAllByRole("radio").map((node) => node.tabIndex)).toEqual([
      0, -1, -1,
    ]);
    expect(data()).toEqual([["plan", "a"]]);
  });

  test("both kinds of label choose", async () => {
    show();
    await click(screen.getByText("Team"));
    expect(checked("Team")).toBe("true");
    expect(data()).toEqual([["plan", "b"]]);
    await click(screen.getByText("Business"));
    expect(checked("Business")).toBe("true");
    expect(checked("Team")).toBe("false");
  });

  test("arrow keys move and choose", async () => {
    show();
    await act(async () => radio("Free").focus());
    await key(radio("Free"), "ArrowDown");
    expect(document.activeElement).toBe(radio("Team"));
    expect(checked("Team")).toBe("true");
    await key(radio("Team"), "ArrowUp");
    expect(checked("Free")).toBe("true");
  });

  test("read only and disabled keep the choice", async () => {
    for (const props of [{ readOnly: true }, { disabled: true }]) {
      const { unmount } = show(props);
      await click(radio("Business"));
      expect(checked("Free")).toBe("true");
      unmount();
    }
  });

  test("required is said", () => {
    show({ required: true });
    expect(screen.getByRole("radiogroup").getAttribute("aria-required")).toBe(
      "true",
    );
  });

  test("a chosen item is told by a dot, not by color alone", () => {
    show();
    expect(
      radio("Free").querySelector("[data-slot=radio-group-indicator]"),
    ).toBeTruthy();
    expect(radio("Team").childElementCount).toBe(0);
  });

  test("the demo names every group", () => {
    render(<RadioGroupDemo />);
    for (const name of ["Plan", "Billing", "Region"])
      expect(screen.getByRole("radiogroup", { name })).toBeTruthy();
  });
});
