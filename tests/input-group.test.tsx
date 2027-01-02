import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { createRef } from "react";
import InputGroupDemo from "#/demos/input-group";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "@/registry/ui/input-group";
import { Kbd } from "@/registry/ui/kbd";

const show = (pressed: string[] = []) =>
  render(
    <InputGroup size="lg">
      <InputGroupInput aria-label="Search" />
      <InputGroupAddon>
        <svg data-testid="icon" />
        <InputGroupText>Find</InputGroupText>
        <Kbd>K</Kbd>
      </InputGroupAddon>
      <InputGroupAddon align="inline-end">
        <InputGroupButton onClick={() => pressed.push("clear")}>
          <span>Clear</span>
        </InputGroupButton>
      </InputGroupAddon>
    </InputGroup>,
  );

const field = () => screen.getByRole("textbox", { name: "Search" });

describe("InputGroup", () => {
  test("is a group that says its size", () => {
    show();
    const group = screen.getByRole("group");
    expect(group.getAttribute("data-slot")).toBe("input-group");
    expect(group.getAttribute("data-size")).toBe("lg");
    expect(field().getAttribute("data-slot")).toBe("input-group-control");
  });

  test("a press on an icon, text or a key focuses the input", () => {
    show();
    for (const target of [
      screen.getByTestId("icon"),
      screen.getByText("Find"),
      screen.getByText("K"),
    ]) {
      field().blur();
      fireEvent.click(target);
      expect(document.activeElement).toBe(field());
    }
  });

  test("it keeps the focus where it is while the addon is pressed", () => {
    show();
    // `false`: the default, which would move the focus, is stopped.
    expect(fireEvent.mouseDown(screen.getByText("Find"))).toBe(false);
    expect(fireEvent.mouseDown(screen.getByText("Clear"))).toBe(true);
  });

  test("a press on a button does not focus the input", () => {
    const pressed: string[] = [];
    show(pressed);
    fireEvent.click(screen.getByText("Clear"));
    expect(pressed).toEqual(["clear"]);
    expect(document.activeElement).not.toBe(field());
  });

  test("focuses a textarea too, and an addon's own handler can stop it", () => {
    render(
      <InputGroup>
        <InputGroupTextarea aria-label="Note" />
        <InputGroupAddon align="block-end">
          <InputGroupText>Here</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon onClick={(event) => event.preventDefault()}>
          <InputGroupText>Not here</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    );
    const area = screen.getByRole("textbox", { name: "Note" });
    fireEvent.click(screen.getByText("Not here"));
    expect(document.activeElement).not.toBe(area);
    fireEvent.click(screen.getByText("Here"));
    expect(document.activeElement).toBe(area);
  });

  test("its button does not submit unless asked to", () => {
    let sent = 0;
    render(
      <form
        onSubmit={(event) => {
          event.preventDefault();
          sent += 1;
        }}
      >
        <InputGroupButton>Plain</InputGroupButton>
        <InputGroupButton type="submit">Send</InputGroupButton>
      </form>,
    );
    const plain = screen.getByRole("button", { name: "Plain" });
    expect(plain.getAttribute("type")).toBe("button");
    fireEvent.click(plain);
    expect(sent).toBe(0);
    fireEvent.click(screen.getByRole("button", { name: "Send" }));
    expect(sent).toBe(1);
  });

  test("a button follows the group unless it has a size of its own", () => {
    render(
      <>
        <InputGroupButton>a</InputGroupButton>
        <InputGroupButton size="icon-xs" aria-label="b" />
      </>,
    );
    const [follows, own] = screen.getAllByRole("button");
    const sets = (node?: Element) =>
      node?.className.includes("[--input-group-button:");
    expect(sets(follows)).toBe(false);
    expect(sets(own)).toBe(true);
    expect(follows?.getAttribute("data-slot")).toBe("input-group-button");
  });

  test("the reading order is the order written", () => {
    show();
    const group = screen.getByRole("group");
    expect(group.firstElementChild).toBe(field());
  });

  test("the demo names every control and button", () => {
    const { container } = render(<InputGroupDemo />);
    for (const control of container.querySelectorAll("input, textarea"))
      expect(control.getAttribute("aria-label")).toBeTruthy();
    for (const button of screen.getAllByRole("button"))
      expect(
        button.getAttribute("aria-label") ?? button.textContent,
      ).toBeTruthy();
  });

  test("text in the field's row takes the field's size, a row of its own is small", () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="Price" />
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon align="block-end">Before tax</InputGroupAddon>
      </InputGroup>,
    );
    const sign = screen.getByText("$");
    for (const node of [sign, sign.parentElement])
      expect(node?.className).not.toMatch(/(^|[\s:])text-(xs|sm|base)(\s|$)/);
    expect(screen.getByRole("group").classList).toContain("text-base");
    expect(screen.getByText("Before tax").classList).toContain("text-sm");
  });

  test("a long addon text is cut before the field disappears", () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="Site" />
        <InputGroupAddon align="inline-end">
          <InputGroupText>.a-long-domain.example.com</InputGroupText>
        </InputGroupAddon>
      </InputGroup>,
    );
    expect(screen.getByLabelText("Site").classList).toContain("min-w-16");
    const text = screen.getByText(".a-long-domain.example.com");
    for (const name of [
      "min-w-0",
      "text-ellipsis",
      "not-has-[>*]:block",
      "in-data-[align^=inline]:whitespace-nowrap",
    ])
      expect(text.classList).toContain(name);
    for (const name of ["min-w-0", "shrink"])
      expect(text.parentElement?.classList).toContain(
        `has-[>[data-slot=input-group-text]]:${name}`,
      );
  });

  test("a date or file inside is marked while empty", async () => {
    const ref = createRef<HTMLInputElement>();
    for (const type of [
      "date",
      "time",
      "month",
      "week",
      "datetime-local",
      "file",
    ]) {
      const { unmount } = render(
        <InputGroup>
          <InputGroupInput ref={ref} type={type} aria-label="x" />
        </InputGroup>,
      );
      const input = screen.getByLabelText<HTMLInputElement>("x");
      expect(ref.current).toBe(input);
      expect(input.getAttribute("data-slot")).toBe("input-group-control");
      expect(input.hasAttribute("data-empty")).toBe(true);
      expect(input.classList).toContain("data-empty:text-muted-foreground");
      unmount();
    }
  });
});
