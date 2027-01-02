import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import ButtonGroupDemo from "#/demos/button-group";
import { Button } from "@/registry/ui/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
  buttonGroupVariants,
} from "@/registry/ui/button-group";
import { Input } from "@/registry/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
} from "@/registry/ui/input-group";

describe("ButtonGroup", () => {
  test("is a named group, horizontal unless told otherwise", () => {
    render(
      <ButtonGroup aria-label="Message">
        <Button>Archive</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group", { name: "Message" });
    expect(group.dataset.slot).toBe("button-group");
    expect(group.dataset.orientation).toBe("horizontal");
  });

  test("takes a direction and classes", () => {
    render(
      <ButtonGroup orientation="vertical" className="w-full" aria-label="Zoom">
        <Button>In</Button>
      </ButtonGroup>,
    );
    const group = screen.getByRole("group");
    expect(group.dataset.orientation).toBe("vertical");
    expect(group.classList).toContain("flex-col");
    expect(group.classList).toContain("w-full");
    expect(group.classList).not.toContain("w-fit");
  });

  test("uses no physical side, so right to left mirrors it", () => {
    for (const orientation of ["horizontal", "vertical"] as const)
      expect(buttonGroupVariants({ orientation })).not.toMatch(
        /(rounded|border|:-?m|:p)-?[lr]-/,
      );
  });

  test("keys keep their own presses", () => {
    const pressed: string[] = [];
    render(
      <ButtonGroup>
        {["One", "Two"].map((name) => (
          <Button key={name} onClick={() => pressed.push(name)}>
            {name}
          </Button>
        ))}
      </ButtonGroup>,
    );
    fireEvent.click(screen.getByRole("button", { name: "Two" }));
    expect(pressed).toEqual(["Two"]);
  });

  test("the text part can be a label", () => {
    render(
      <ButtonGroup>
        <ButtonGroupText render={<label htmlFor="address">https://</label>} />
        <input id="address" data-slot="input" />
      </ButtonGroup>,
    );
    const input = screen.getByRole("textbox", { name: "https://" });
    expect(input.previousElementSibling?.tagName).toBe("LABEL");
    expect(input.previousElementSibling?.getAttribute("data-slot")).toBe(
      "button-group-text",
    );
  });

  test("the separator says which way it runs", () => {
    render(
      <>
        <ButtonGroupSeparator />
        <ButtonGroupSeparator orientation="horizontal" />
      </>,
    );
    expect(
      screen
        .getAllByRole("separator")
        .map((line) => line.getAttribute("aria-orientation")),
    ).toEqual(["vertical", "horizontal"]);
  });

  test("the demo renders on the server and in the page", () => {
    expect(renderToString(<ButtonGroupDemo />)).toContain(
      'data-slot="button-group"',
    );
    render(<ButtonGroupDemo />);
    expect(
      screen.getByRole("button", { name: "Saving" }).getAttribute("aria-busy"),
    ).toBe("true");
    expect(
      screen.getByRole("combobox", { name: "Currency" }).dataset.slot,
    ).toBe("select-trigger");
  });

  test("small fields round their corners like the keys beside them", () => {
    for (const size of ["xs", "sm"] as const) {
      const { container, unmount } = render(
        <ButtonGroup>
          <Button size={size}>Go</Button>
          <Input size={size} aria-label="Path" />
          <InputGroup size={size}>
            <InputGroupInput aria-label="Query" />
            <InputGroupAddon align="inline-end">
              <InputGroupButton>Clear</InputGroupButton>
            </InputGroupAddon>
          </InputGroup>
        </ButtonGroup>,
      );
      const corner = "in-data-[slot=button-group]:rounded-lg";
      const parts = container.querySelectorAll("[data-slot=button-group] > *");
      expect(parts).toHaveLength(3);
      for (const part of parts) expect(part.classList).toContain(corner);
      const inner = screen.getByRole("button", { name: "Clear" }).classList;
      expect(inner).not.toContain(corner);
      expect(inner).toContain(
        "in-data-[slot=button-group]:rounded-(--input-group-button-radius)",
      );
      unmount();
    }
  });

  test("the text part is as large as the field beside it on touch", () => {
    render(
      <ButtonGroup>
        <ButtonGroupText>https://</ButtonGroupText>
        <Input aria-label="Address" />
      </ButtonGroup>,
    );
    const classes = screen.getByText("https://").classList;
    expect(classes).toContain(
      "in-[[data-slot=button-group]:has(>input,>[data-slot=input-group])]:text-base",
    );
    expect(classes).toContain("sm:pointer-fine:text-sm");
  });

  test("in a row the field takes the room left, and keeps a usable width", () => {
    const row = buttonGroupVariants({ orientation: "horizontal" }).split(" ");
    const fills = [
      "[&>:where([data-slot^=input].w-full)]:flex-1",
      "[&>:where([data-slot=input].w-full.min-w-0)]:min-w-24",
      "[&>:where([data-slot=input-group].w-full.min-w-0)]:min-w-36",
    ];
    for (const name of fills) expect(row).toContain(name);
    const column = buttonGroupVariants({ orientation: "vertical" });
    for (const name of fills) expect(column).not.toContain(name);

    render(
      <ButtonGroup>
        <Input aria-label="From" />
        <Input aria-label="Days" className="w-14" />
        <InputGroup aria-label="Search">
          <InputGroupInput aria-label="Query" />
        </InputGroup>
      </ButtonGroup>,
    );
    for (const field of [
      screen.getByLabelText("From"),
      screen.getByRole("group", { name: "Search" }),
    ])
      expect(field.matches(".w-full.min-w-0")).toBe(true);
    expect(screen.getByLabelText("Days").matches(".w-full")).toBe(false);
  });

  test("text that has no room ends in an ellipsis", () => {
    render(
      <ButtonGroup>
        <ButtonGroupText>/ month</ButtonGroupText>
        <Input aria-label="Amount" />
      </ButtonGroup>,
    );
    const classes = screen.getByText("/ month").classList;
    for (const name of [
      "overflow-hidden",
      "text-ellipsis",
      "whitespace-nowrap",
      "not-has-[>*]:block",
    ])
      expect(classes).toContain(name);
  });
});
