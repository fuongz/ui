import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "#/registry/ui/accordion";

type Props = Parameters<typeof Accordion>[0];

const show = (props: Props = {}) =>
  render(
    <Accordion {...props}>
      {["One", "Two"].map((name) => (
        <AccordionItem key={name} value={name}>
          <AccordionTrigger>{name}</AccordionTrigger>
          <AccordionContent>{`${name} body`}</AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>,
  );
const button = (name: string) => screen.getByRole("button", { name });
const press = (name: string) =>
  act(async () => void fireEvent.click(button(name)));
const open = () =>
  screen
    .getAllByRole("button")
    .filter((b) => b.getAttribute("aria-expanded") === "true")
    .map((b) => b.textContent);

describe("Accordion", () => {
  test("each row is a button in a heading that opens a region", async () => {
    show();
    expect(screen.getAllByRole("heading", { level: 3 })).toHaveLength(2);
    expect(open()).toEqual([]);
    await press("One");
    const region = screen.getByRole("region", { name: "One" });
    expect(region.textContent).toBe("One body");
    expect(button("One").getAttribute("aria-controls")).toBe(region.id);
    await press("One");
    expect(open()).toEqual([]);
  });

  test("takes the heading level of the page around it", () => {
    render(
      <Accordion>
        <AccordionItem value="a">
          <AccordionTrigger headingLevel={4}>A</AccordionTrigger>
        </AccordionItem>
      </Accordion>,
    );
    const heading = screen.getByRole("heading", { level: 4 });
    expect(heading.getAttribute("data-slot")).toBe("accordion-header");
    expect(heading.firstElementChild).toBe(button("A"));
  });

  test("one row at a time, or several with multiple", async () => {
    const { unmount } = show();
    await press("One");
    await press("Two");
    expect(open()).toEqual(["Two"]);
    unmount();
    show({ multiple: true });
    await press("One");
    await press("Two");
    expect(open()).toEqual(["One", "Two"]);
  });

  test("takes a value, or a default, and reports changes", async () => {
    const seen: unknown[] = [];
    show({ value: ["Two"], onValueChange: (value) => seen.push(value) });
    await press("One");
    expect(seen).toEqual([["One"]]);
    expect(open()).toEqual(["Two"]);
  });

  test("starts with its default open", () => {
    show({ defaultValue: ["One"] });
    expect(open()).toEqual(["One"]);
  });

  test("a disabled group does not open", async () => {
    show({ disabled: true });
    expect((button("One") as HTMLButtonElement).disabled).toBe(true);
    await press("One");
    expect(open()).toEqual([]);
  });

  test("closed text is there for find in page, unless turned off", () => {
    const { container, unmount } = show();
    const panels = container.querySelectorAll("[data-slot=accordion-content]");
    expect(panels).toHaveLength(2);
    for (const panel of panels)
      expect(panel.getAttribute("hidden")).toBe("until-found");
    unmount();
    expect(show({ hiddenUntilFound: false }).container.textContent).toBe(
      "OneTwo",
    );
  });

  test("the key is decoration, not a key or a second button", () => {
    const { container } = show();
    const keys = container.querySelectorAll("[data-slot=accordion-key]");
    expect(keys).toHaveLength(2);
    for (const key of keys)
      expect(key.getAttribute("aria-hidden")).toBe("true");
    expect(screen.getAllByRole("button")).toHaveLength(2);
    expect(container.querySelector("kbd")).toBeNull();
  });
});
