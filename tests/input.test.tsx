import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { createRef, useState } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import InputDemo from "#/demos/input";
import { ButtonGroupText } from "@/registry/ui/button-group";
import { checkboxVariants } from "@/registry/ui/checkbox";
import { Input, inputVariants } from "@/registry/ui/input";
import { radioGroupItemVariants } from "@/registry/ui/radio-group";
import registry from "../registry.json";

describe("Input", () => {
  test("is an input named by its label, and passes its props on", () => {
    const seen: string[] = [];
    render(
      <label>
        Email
        <Input
          type="email"
          name="email"
          onChange={(event) => seen.push(event.target.value)}
        />
      </label>,
    );
    const input = screen.getByRole("textbox", { name: "Email" });
    expect(input.getAttribute("type")).toBe("email");
    expect(input.getAttribute("name")).toBe("email");
    expect(input.getAttribute("data-slot")).toBe("input");
    fireEvent.change(input, { target: { value: "a@b.co" } });
    expect(seen).toEqual(["a@b.co"]);
  });

  test("hands its ref to the input", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input ref={ref} aria-label="Name" />);
    expect(ref.current).toBe(screen.getByRole<HTMLInputElement>("textbox"));
  });

  test("each size has its height, and no native size is set", () => {
    const heights = { xs: "h-7", sm: "h-8", default: "h-9", lg: "h-10" };
    for (const size of Object.keys(heights) as (keyof typeof heights)[]) {
      const { container, unmount } = render(
        <Input size={size} aria-label="x" />,
      );
      const input = container.querySelector("input") as HTMLInputElement;
      expect(input.classList).toContain(heights[size]);
      expect(input.hasAttribute("size")).toBe(false);
      expect(input.getAttribute("data-size")).toBe(size);
      unmount();
    }
    expect(inputVariants()).toContain("h-9");
  });

  test("keeps 16px text except under a fine pointer", () => {
    for (const size of ["xs", "sm", "default", "lg"] as const) {
      const words = inputVariants({ size }).split(" ");
      expect(words).toContain("text-base");
      expect(words).toContain("sm:pointer-fine:text-sm");
    }
  });

  test("your classes win", () => {
    render(<Input aria-label="x" className="h-12" />);
    const input = screen.getByRole("textbox");
    expect(input.classList).toContain("h-12");
    expect(input.classList).not.toContain("h-9");
  });

  test("the demo names every field", () => {
    const { container } = render(<InputDemo />);
    for (const input of container.querySelectorAll("input"))
      expect(
        input.getAttribute("aria-label") ?? input.labels?.[0]?.textContent,
      ).toBeTruthy();
  });
});

const PICKERS = ["date", "time", "month", "week", "datetime-local", "file"];
const VALUES: Record<string, string> = {
  date: "2027-01-02",
  time: "13:45",
  month: "2027-01",
  week: "2027-W01",
  "datetime-local": "2027-01-02T13:45",
};

const tick = () => act(() => new Promise((done) => setTimeout(done, 5)));
const box = () => screen.getByLabelText<HTMLInputElement>("x");
const empty = () => box().hasAttribute("data-empty");

async function type(value: string) {
  fireEvent.input(box(), { target: { value } });
  await tick();
}

function Held({ refuse }: { refuse?: boolean }) {
  const [value, setValue] = useState("");
  return (
    <>
      <Input
        type="date"
        aria-label="x"
        value={value}
        onChange={(event) => !refuse && setValue(event.target.value)}
      />
      <button type="button" onClick={() => setValue("2027-03-04")}>
        Set
      </button>
    </>
  );
}

describe("Input, a date, time or file with nothing in it", () => {
  test("is marked, and only these types are", () => {
    for (const kind of PICKERS) {
      const { unmount } = render(<Input type={kind} aria-label="x" />);
      expect(empty()).toBe(true);
      expect(box().classList).toContain("data-empty:text-muted-foreground");
      unmount();
    }
    render(<Input aria-label="x" />);
    expect(empty()).toBe(false);
    expect(box().className).not.toContain("data-empty");
  });

  test("follows typing and clearing, and still calls your handlers", async () => {
    for (const [kind, value] of Object.entries(VALUES)) {
      const seen: string[] = [];
      const { unmount } = render(
        <Input
          type={kind}
          aria-label="x"
          onChange={() => seen.push("change")}
          onKeyUp={() => seen.push("keyup")}
          onBlur={() => seen.push("blur")}
        />,
      );
      await type(value);
      expect(empty()).toBe(false);
      await type("");
      expect(empty()).toBe(true);
      fireEvent.keyUp(box(), { key: "Tab" });
      fireEvent.focus(box());
      fireEvent.blur(box());
      expect(seen).toEqual(["change", "change", "keyup", "blur"]);
      unmount();
    }
  });

  test("a value from the start, given or default, is not marked", () => {
    for (const props of [
      { defaultValue: VALUES.date },
      { value: VALUES.date, onChange: () => {} },
    ]) {
      const { unmount } = render(
        <Input type="date" aria-label="x" {...props} />,
      );
      expect(empty()).toBe(false);
      unmount();
    }
  });

  test("follows a controlled value, and one that is refused", async () => {
    const first = render(<Held />);
    fireEvent.click(screen.getByText("Set"));
    expect(empty()).toBe(false);
    await type("");
    expect(empty()).toBe(true);
    first.unmount();

    render(<Held refuse />);
    await type("2027-01-02");
    expect(box().value).toBe("");
    expect(empty()).toBe(true);
  });

  // happy-dom clears before it sends `reset`, and cannot cancel it. A browser
  // sends the event first, so it is sent by hand here, and the clearing after.
  test("reads the value only after a form reset is over", async () => {
    render(
      <form>
        <Input type="date" aria-label="x" />
      </form>,
    );
    const form = box().form as HTMLFormElement;
    await type("2027-01-02");
    fireEvent(form, new Event("reset", { bubbles: true }));
    await tick();
    expect(empty()).toBe(false);
    fireEvent(form, new Event("reset", { bubbles: true }));
    box().value = "";
    await tick();
    expect(empty()).toBe(true);
  });

  test("hands over your ref, and sees a value set through it on the next render", () => {
    const ref = createRef<HTMLInputElement>();
    const view = render(<Input ref={ref} type="date" aria-label="x" />);
    expect(ref.current).toBe(box());
    box().value = "2027-01-02";
    expect(empty()).toBe(true);
    view.rerender(<Input ref={ref} type="date" aria-label="x" />);
    expect(empty()).toBe(false);
    view.unmount();
    expect(ref.current).toBe(null);

    const seen: (HTMLInputElement | null)[] = [];
    render(
      <Input
        ref={(node) => {
          seen.push(node);
          if (node) node.value = "2027-01-02";
        }}
        type="date"
        aria-label="x"
      />,
    );
    expect(seen).toEqual([box()]);
    expect(empty()).toBe(false);
  });

  test("a date typed in part is not empty", async () => {
    render(<Input type="date" aria-label="x" />);
    let badInput = true;
    Object.defineProperty(box(), "validity", { get: () => ({ badInput }) });
    fireEvent.keyUp(box(), { key: "1" });
    await tick();
    expect(empty()).toBe(false);
    badInput = false;
    fireEvent.keyUp(box(), { key: "Backspace" });
    await tick();
    expect(empty()).toBe(true);
  });

  test("a file chosen, then cleared", async () => {
    render(<Input type="file" aria-label="x" />);
    let value = "C:\\fakepath\\a.png";
    Object.defineProperty(box(), "value", { get: () => value });
    fireEvent.change(box());
    await tick();
    expect(empty()).toBe(false);
    value = "";
    fireEvent.change(box());
    await tick();
    expect(empty()).toBe(true);
  });

  test("the server marks it, and hydrating changes nothing", async () => {
    const page = (
      <>
        <Input type="date" aria-label="x" />
        <Input type="date" aria-label="y" defaultValue="2027-01-02" />
      </>
    );
    const host = document.body.appendChild(document.createElement("div"));
    host.innerHTML = renderToString(page);
    const marks = () =>
      [...host.querySelectorAll("input")].map((node) =>
        node.hasAttribute("data-empty"),
      );
    expect(marks()).toEqual([true, false]);
    const errors: unknown[] = [];
    const original = console.error;
    console.error = (...args) => errors.push(args);
    const root = await act(async () =>
      hydrateRoot(host, page, {
        onRecoverableError: (error) => errors.push(error),
      }),
    );
    console.error = original;
    expect(errors).toEqual([]);
    expect(marks()).toEqual([true, false]);
    act(() => root.unmount());
    host.remove();
  });

  test("takes its listeners with it", () => {
    const live = new Set<string>();
    const { addEventListener, removeEventListener } = document;
    document.addEventListener = (name: string, ...rest: unknown[]) => {
      live.add(name);
      addEventListener.call(document, name, ...(rest as [EventListener]));
    };
    document.removeEventListener = (name: string, ...rest: unknown[]) => {
      live.delete(name);
      removeEventListener.call(document, name, ...(rest as [EventListener]));
    };
    const view = render(<Input type="date" aria-label="x" />);
    const own: string[] = [];
    const input = box();
    const remove = input.removeEventListener.bind(input);
    input.removeEventListener = (name: string, fn: EventListener) => {
      own.push(name);
      remove(name, fn);
    };
    expect(live.has("reset")).toBe(true);
    view.unmount();
    document.addEventListener = addEventListener;
    document.removeEventListener = removeEventListener;
    expect(live.has("reset")).toBe(false);
    expect(own).toEqual(
      expect.arrayContaining(["input", "change", "keyup", "blur"]),
    );
  });
});

describe("The edge of a field", () => {
  test("is the one Select and the outline button draw", () => {
    const theme = registry.items.find((item) => item.name === "phake-theme");
    const light: Record<string, string | undefined> =
      theme?.cssVars?.light ?? {};
    const dark: Record<string, string | undefined> = theme?.cssVars?.dark ?? {};
    const lightness = (color?: string) => Number(color?.match(/[\d.]+/)?.[0]);
    expect(lightness(light.input)).toBeCloseTo(
      lightness(light.background) - 0.085,
      5,
    );
    expect(lightness(dark.input)).toBeCloseTo(lightness(dark.card) + 0.11, 5);
  });

  test("follows --input, which goes up when more contrast is asked for", () => {
    const more = /contrast-more:\[--input:color-mix\(/;
    expect(inputVariants()).toContain("border-input");
    expect(inputVariants()).toMatch(more);
    for (const box of [checkboxVariants(), radioGroupItemVariants()]) {
      expect(box).toContain("[--edge:color-mix(in_oklab,var(--input),");
      expect(box).toMatch(more);
    }
    render(<ButtonGroupText>USD</ButtonGroupText>);
    expect(screen.getByText("USD").classList).toContain("border-input");
    expect(screen.getByText("USD").className).toMatch(more);
  });
});
