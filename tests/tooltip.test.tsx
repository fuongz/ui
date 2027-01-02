import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import TooltipDemo from "#/demos/tooltip";
import { Kbd } from "@/registry/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/ui/tooltip";

const wait = (time = 20) =>
  act(() => new Promise<void>((done) => setTimeout(done, time)));
const label = () => document.querySelector("[data-slot=tooltip-content]");
const button = () => screen.getByRole("button", { name: "Save" });
const hover = async () => {
  await act(async () => {
    fireEvent.pointerEnter(button(), { pointerType: "mouse" });
    fireEvent.mouseEnter(button());
    fireEvent.mouseMove(button(), { movementX: 1 });
  });
};

const show = (delay?: number) =>
  render(
    <Tooltip>
      <TooltipTrigger aria-label="Save" delay={delay}>
        S
      </TooltipTrigger>
      <TooltipContent>
        Save <Kbd variant="flat">S</Kbd>
      </TooltipContent>
    </Tooltip>,
  );

describe("Tooltip", () => {
  test("waits before it shows", async () => {
    show();
    await hover();
    await wait(300);
    expect(label()).toBeNull();
    await wait(400);
    expect(label()?.textContent).toBe("Save S");
  });

  test("Escape closes it at once", async () => {
    show(0);
    await hover();
    await wait();
    expect(label()).not.toBeNull();
    await act(
      async () => void fireEvent.keyDown(document.body, { key: "Escape" }),
    );
    await wait();
    expect(label()).toBeNull();
  });

  test("the button keeps its own name, and the label no role", async () => {
    show(0);
    await hover();
    await wait();
    expect(button().getAttribute("aria-label")).toBe("Save");
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  test("has no arrow, and gives a Kbd its colors", async () => {
    show(0);
    await hover();
    await wait();
    expect(label()?.children.length).toBe(1);
    expect(label()?.className).toContain("**:data-[slot=kbd]:text-background");
  });

  test("every icon button in the demo has a name", () => {
    render(<TooltipDemo />);
    for (const name of ["Save", "Copy", "Delete"])
      expect(screen.getByRole("button", { name })).toBeDefined();
  });
});
