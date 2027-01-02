import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { CheckboxGroup } from "@base-ui/react/checkbox-group";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { type ComponentProps, type ReactNode, useState } from "react";
import { createPortal } from "react-dom";
import { ItemShowcase } from "#/components/site/item-picture";
import ButtonGroupDemo from "#/demos/button-group";
import CheckboxDemo from "#/demos/checkbox";
import ContextMenuDemo from "#/demos/context-menu";
import DialogDemo from "#/demos/dialog";
import DropdownMenuDemo from "#/demos/dropdown-menu";
import InputGroupDemo from "#/demos/input-group";
import RadioGroupDemo from "#/demos/radio-group";
import { Button } from "@/registry/ui/button";
import { ButtonGroup } from "@/registry/ui/button-group";
import { Checkbox } from "@/registry/ui/checkbox";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/registry/ui/context-menu";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/registry/ui/dropdown-menu";
import { Input } from "@/registry/ui/input";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@/registry/ui/input-group";
import { Kbd } from "@/registry/ui/kbd";
import { Popover, PopoverContent, PopoverTrigger } from "@/registry/ui/popover";
import { RadioGroup, RadioGroupItem } from "@/registry/ui/radio-group";
import { SiteAddress } from "../usage/button-group/text-button-group";

const wait = (ms = 30) =>
  act(() => new Promise<void>((done) => setTimeout(done, ms)));
const click = async (target: Element) => {
  await act(async () => void fireEvent.click(target));
  await wait();
};
const source = (path: string) => readFileSync(path, "utf8");
const slot = (name: string) =>
  document.querySelector<HTMLElement>(`[data-slot="${name}"]`) as HTMLElement;

const inForm = (children: ReactNode, onReset?: (event: Event) => void) => {
  render(
    <form aria-label="f">
      {children}
      <button type="reset">Reset</button>
    </form>,
  );
  const form = screen.getByRole<HTMLFormElement>("form");
  if (onReset) form.addEventListener("reset", onReset);
  return form;
};
const sent = (form: HTMLFormElement) => [...new FormData(form)];
const reset = async (form: HTMLFormElement) => {
  await act(async () => form.reset());
  await wait();
};
const box = (name: string) => screen.getByRole("checkbox", { name });
const state = (name: string) => box(name).getAttribute("aria-checked");

function Saved() {
  const [saved, setSaved] = useState(false);
  return (
    <>
      <Checkbox name="a" aria-label="a" defaultChecked={saved} />
      <button type="button" onClick={() => setSaved(true)}>
        Save
      </button>
    </>
  );
}

describe("a form reset", () => {
  test("puts checkboxes back, shown and sent alike, and keeps focus", async () => {
    const form = inForm(
      <>
        <Checkbox name="a" aria-label="a" />
        <Checkbox name="b" aria-label="b" defaultChecked uncheckedValue="off" />
      </>,
    );
    const first = sent(form);
    await click(box("a"));
    await click(box("b"));
    const button = screen.getByRole("button", { name: "Reset" });
    button.focus();
    await click(button);
    expect([state("a"), state("b")]).toEqual(["false", "true"]);
    expect(sent(form)).toEqual(first);
    expect(document.activeElement).toBe(button);
    await click(box("a"));
    expect(state("a")).toBe("true");
    await reset(form);
    expect(state("a")).toBe("false");
    expect(sent(form)).toEqual(first);
  });

  test("that React runs after a form action puts them back too", async () => {
    render(
      <form aria-label="f" action={() => {}}>
        <Checkbox name="a" aria-label="a" />
        <button type="submit">Send</button>
      </form>,
    );
    const form = screen.getByRole<HTMLFormElement>("form");
    await click(box("a"));
    await click(screen.getByRole("button", { name: "Send" }));
    await wait();
    expect(state("a")).toBe("false");
    expect(sent(form)).toEqual([]);
  });

  test("goes to the newest defaultChecked", async () => {
    const form = inForm(<Saved />);
    await click(box("a"));
    await click(screen.getByRole("button", { name: "Save" }));
    await reset(form);
    expect(state("a")).toBe("true");
    expect(sent(form)).toEqual([["a", "on"]]);
  });

  test("that is prevented changes nothing", async () => {
    const form = inForm(<Checkbox name="a" aria-label="a" />, (event) =>
      event.preventDefault(),
    );
    await click(box("a"));
    // The event alone: happy-dom's reset() restores even when prevented.
    await act(async () => void fireEvent.reset(form));
    await wait();
    expect(state("a")).toBe("true");
    expect(sent(form)).toEqual([["a", "on"]]);
  });

  test("leaves a controlled box to the app", async () => {
    const form = inForm(<Checkbox name="a" aria-label="a" checked />);
    await reset(form);
    expect(state("a")).toBe("true");
  });

  test("puts a radio group back, with or without a default", async () => {
    const form = inForm(
      <>
        <RadioGroup aria-label="Plan" name="plan" defaultValue="free">
          <RadioGroupItem value="free" aria-label="Free" />
          <RadioGroupItem value="team" aria-label="Team" />
        </RadioGroup>
        <RadioGroup aria-label="Pay" name="pay">
          <RadioGroupItem value="month" aria-label="Monthly" />
        </RadioGroup>
      </>,
    );
    const radio = (name: string) => screen.getByRole("radio", { name });
    const checked = () =>
      ["Free", "Team", "Monthly"].map((name) =>
        radio(name).getAttribute("aria-checked"),
      );
    await click(radio("Team"));
    await click(radio("Monthly"));
    await reset(form);
    expect(checked()).toEqual(["true", "false", "false"]);
    expect(sent(form)).toEqual([["plan", "free"]]);
    await click(radio("Team"));
    expect(sent(form)).toEqual([["plan", "team"]]);
  });

  test("keeps your inputRef and ref, and stops listening", async () => {
    const seen: (string | undefined)[] = [];
    const add = document.addEventListener;
    const remove = document.removeEventListener;
    let listening = 0;
    document.addEventListener = ((...args: Parameters<typeof add>) => {
      if (args[0] === "reset") listening += 1;
      add.apply(document, args);
    }) as typeof add;
    document.removeEventListener = ((...args: Parameters<typeof remove>) => {
      if (args[0] === "reset") listening -= 1;
      remove.apply(document, args);
    }) as typeof remove;
    try {
      const view = render(
        <>
          <Checkbox inputRef={(node) => void seen.push(node?.type)} />
          <RadioGroup ref={(node) => void seen.push(node?.role ?? undefined)} />
        </>,
      );
      expect(seen).toEqual(expect.arrayContaining(["checkbox", "radiogroup"]));
      expect(listening).toBeGreaterThan(0);
      view.unmount();
      expect(listening).toBe(0);
    } finally {
      document.addEventListener = add;
      document.removeEventListener = remove;
    }
  });
});

describe("fields", () => {
  test("a press inside an addon's portal stays there", () => {
    render(
      <InputGroup>
        <InputGroupInput aria-label="Search" />
        <InputGroupAddon>
          {createPortal(<div>inside</div>, document.body)}
        </InputGroupAddon>
      </InputGroup>,
    );
    const target = screen.getByText("inside");
    expect(fireEvent.mouseDown(target)).toBe(true);
    fireEvent.click(target);
    expect(document.activeElement).not.toBe(screen.getByRole("textbox"));
  });

  test("changing type keeps the node, focus and value", () => {
    const view = render(<Input aria-label="When" type="text" />);
    const input = screen.getByLabelText<HTMLInputElement>("When");
    input.focus();
    view.rerender(<Input aria-label="When" type="date" />);
    expect(screen.getByLabelText("When")).toBe(input);
    expect(document.activeElement).toBe(input);
    expect(input.hasAttribute("data-empty")).toBe(true);
    view.rerender(<Input aria-label="When" type="text" />);
    expect(screen.getByLabelText("When")).toBe(input);
    expect(input.hasAttribute("data-empty")).toBe(false);
  });

  test("invalid shows in forced colors", () => {
    render(
      <>
        <Input aria-label="a" />
        <Checkbox aria-label="b" />
        <RadioGroup>
          <RadioGroupItem value="c" aria-label="c" />
        </RadioGroup>
        <InputGroup>
          <InputGroupInput aria-label="d" />
        </InputGroup>
      </>,
    );
    for (const node of [
      screen.getByLabelText("a"),
      box("b"),
      screen.getByRole("radio"),
    ])
      expect(node.className).toContain(
        "forced-colors:aria-invalid:border-dashed",
      );
    expect(slot("input-group").className).toContain(
      "[aria-invalid=true]]:border-dashed",
    );
  });

  test("read only is flat, at full strength", () => {
    render(
      <>
        <Checkbox readOnly aria-label="a" />
        <RadioGroup readOnly>
          <RadioGroupItem value="b" />
        </RadioGroup>
      </>,
    );
    for (const node of [box("a"), screen.getByRole("radio")]) {
      expect(node.hasAttribute("data-readonly")).toBe(true);
      expect(node.classList).toContain(
        "not-data-disabled:data-readonly:shadow-none",
      );
      expect(node.className).not.toContain("data-readonly:opacity");
    }
  });

  test("every invalid demo control says why, once described", () => {
    for (const Demo of [CheckboxDemo, RadioGroupDemo, InputGroupDemo]) {
      const { container, unmount } = render(<Demo />);
      const invalid = container.querySelectorAll('[aria-invalid="true"]');
      expect(invalid.length).toBeGreaterThan(0);
      for (const node of invalid) {
        const id = node.getAttribute("aria-describedby") ?? "none";
        expect(document.getElementById(id)?.textContent).toBeTruthy();
      }
      unmount();
    }
    const { container } = render(<ButtonGroupDemo />);
    expect(container.querySelector('[aria-invalid="true"]')).toBeNull();
  });

  test("the input group demo reads its text and says when it copied", async () => {
    const original = Object.getOwnPropertyDescriptor(navigator, "clipboard");
    let fail = true;
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: () =>
          fail ? Promise.reject(new Error()) : Promise.resolve(),
      },
    });
    try {
      const { container } = render(<InputGroupDemo />);
      for (const name of ["Price", "Domain", "Username"]) {
        const id = screen.getByLabelText(name).getAttribute("aria-describedby");
        expect(document.getElementById(id ?? "none")).not.toBeNull();
      }
      const status = container.querySelector('[role="status"]');
      expect(status?.textContent).toBe("");
      const [copy] = screen.getAllByRole("button", { name: "Copy password" });
      await click(copy as Element);
      expect(status?.textContent).toBe("");
      fail = false;
      await click(copy as Element);
      expect(status?.textContent).toBe("Copied");
    } finally {
      if (original) Object.defineProperty(navigator, "clipboard", original);
    }
  });

  test("a group of button groups wraps, and the address field says so", () => {
    render(<ButtonGroup />);
    expect(slot("button-group").classList).toContain(
      "has-[>[data-slot=button-group]]:flex-wrap",
    );
    render(<SiteAddress />);
    expect(screen.getByRole("textbox", { name: /address/i })).not.toBeNull();
    expect(screen.getByRole("group", { name: "Site address" })).not.toBeNull();
  });
});

describe("the read-only fill", () => {
  // Whether the element takes the fill, by the variants on the class that sets it.
  const filled = (node: Element) => {
    const name = [...node.classList].find((item) =>
      item.endsWith(":[--key-fill:var(--muted)]"),
    ) as string;
    return name
      .split(":[")[0]
      ?.split(":")
      .every((variant) =>
        variant.startsWith("not-")
          ? !node.hasAttribute(variant.slice(4))
          : node.hasAttribute(variant),
      );
  };

  test("is on an unchecked box only", () => {
    render(
      <>
        <Checkbox aria-label="unchecked" readOnly />
        <Checkbox aria-label="checked" readOnly defaultChecked />
        <Checkbox aria-label="mixed" readOnly indeterminate />
        <Checkbox aria-label="disabled" readOnly disabled />
        <Checkbox aria-label="enabled" />
      </>,
    );
    expect(
      ["unchecked", "checked", "mixed", "disabled", "enabled"].map((name) =>
        filled(box(name)),
      ),
    ).toEqual([true, false, false, false, false]);
  });

  test("is on an unchecked radio only", () => {
    render(
      <>
        <RadioGroup readOnly defaultValue="a">
          <RadioGroupItem value="a" aria-label="checked" />
          <RadioGroupItem value="b" aria-label="unchecked" />
          <RadioGroupItem value="c" aria-label="disabled" disabled />
        </RadioGroup>
        <RadioGroup>
          <RadioGroupItem value="d" aria-label="enabled" />
        </RadioGroup>
      </>,
    );
    expect(
      ["unchecked", "checked", "disabled", "enabled"].map((name) =>
        filled(screen.getByRole("radio", { name })),
      ),
    ).toEqual([true, false, false, false]);
  });
});

describe("in a Base UI CheckboxGroup", () => {
  const names = ["a", "b"];
  const group = (props: ComponentProps<typeof CheckboxGroup>) => (
    <CheckboxGroup allValues={names} {...props}>
      <Checkbox parent aria-label="all" />
      {names.map((name) => (
        <Checkbox key={name} name="pick" value={name} aria-label={name} />
      ))}
    </CheckboxGroup>
  );
  const shown = () => ["all", ...names].map(state);

  test("defaultValue, each box and the parent work", async () => {
    const seen: string[][] = [];
    const form = inForm(
      group({
        defaultValue: ["a"],
        onValueChange: (value) => seen.push(value),
      }),
    );
    expect(shown()).toEqual(["mixed", "true", "false"]);
    await click(box("b"));
    expect(shown()).toEqual(["true", "true", "true"]);
    expect(sent(form)).toEqual([
      ["pick", "a"],
      ["pick", "b"],
    ]);
    await click(box("all"));
    expect(shown()).toEqual(["false", "false", "false"]);
    await click(box("all"));
    expect(shown()).toEqual(["true", "true", "true"]);
    expect(seen).toEqual([["a", "b"], [], ["a", "b"]]);
    await reset(form);
    expect(shown()).toEqual(["true", "true", "true"]);
    expect(sent(form)).toEqual([
      ["pick", "a"],
      ["pick", "b"],
    ]);
  });

  test("a controlled value decides", async () => {
    const seen: string[][] = [];
    const onValueChange = (value: string[]) => void seen.push(value);
    const view = render(group({ value: ["b"], onValueChange }));
    expect(shown()).toEqual(["mixed", "false", "true"]);
    await click(box("a"));
    expect(seen).toEqual([["b", "a"]]);
    expect(shown()).toEqual(["mixed", "false", "true"]);
    view.rerender(group({ value: ["a", "b"], onValueChange }));
    expect(shown()).toEqual(["true", "true", "true"]);
  });
});

describe("dialog", () => {
  const height = (name: "clientHeight" | "offsetHeight", value: number) => {
    const original = Object.getOwnPropertyDescriptor(
      HTMLElement.prototype,
      name,
    );
    Object.defineProperty(HTMLElement.prototype, name, {
      configurable: true,
      get: () => value,
    });
    return () => {
      if (original)
        Object.defineProperty(HTMLElement.prototype, name, original);
      else Reflect.deleteProperty(HTMLElement.prototype, name);
    };
  };
  const parts = (
    <Dialog defaultOpen>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Rename</DialogTitle>
        </DialogHeader>
        <p>Body</p>
        <DialogFooter>Footer</DialogFooter>
      </DialogContent>
    </Dialog>
  );

  test("lets go of the header and footer when they leave no room", async () => {
    for (const [room, cramped] of [
      [200, true],
      [600, false],
    ] as const) {
      const restore = [
        height("clientHeight", room),
        height("offsetHeight", 60),
      ];
      const view = render(parts);
      await wait();
      expect(slot("dialog-content").hasAttribute("data-dialog-cramped")).toBe(
        cramped,
      );
      view.unmount();
      for (const undo of restore) undo();
    }
  });

  test("wraps long words and long footer buttons", async () => {
    render(parts);
    await wait();
    expect(slot("dialog-content").classList).toContain("wrap-anywhere");
    for (const name of ["sm:flex-wrap", "max-sm:[&>.h-9]:whitespace-normal"])
      expect(slot("dialog-footer").classList).toContain(name);
  });

  test("names the corner key with what it shows", async () => {
    render(
      <Dialog defaultOpen>
        <DialogContent closeLabel="Dismiss">x</DialogContent>
      </Dialog>,
    );
    await wait();
    expect(
      screen.getByRole("button", { name: "Dismiss (Esc)" }),
    ).not.toBeNull();
  });

  test("the demo's delete button says what it deletes", async () => {
    render(<DialogDemo />);
    await click(screen.getByRole("button", { name: "Project settings" }));
    await click(screen.getByRole("button", { name: "Delete project" }));
    expect(screen.queryByRole("button", { name: "Delete" })).toBeNull();
  });
});

describe("a Kbd in a Button used as a trigger", () => {
  const inButton = (kbd: Element) => {
    const name = [...kbd.classList].find(
      (item) => item.startsWith("in-[") && item.endsWith(":h-5"),
    ) as string;
    return !!kbd.parentElement?.closest(name.slice(4, -5));
  };

  test("keeps the in-button keycap, and nothing else gains it", () => {
    render(
      <>
        <Button>
          <Kbd>a</Kbd>
        </Button>
        <Dialog>
          <DialogTrigger render={<Button />}>
            <Kbd>b</Kbd>
          </DialogTrigger>
        </Dialog>
        <button
          type="button"
          data-slot="select-trigger"
          className="group/button"
        >
          <Kbd>c</Kbd>
        </button>
        <Button data-slot="input-group-button">
          <Kbd>d</Kbd>
        </Button>
        <Button data-slot="popover-close">
          <Kbd>e</Kbd>
        </Button>
      </>,
    );
    expect(
      ["a", "b", "c", "d", "e"].map((key) => inButton(screen.getByText(key))),
    ).toEqual([true, true, false, false, true]);
  });
});

describe("menus", () => {
  test("Tab closes with no motion, and your handler still runs", async () => {
    for (const shiftKey of [false, true]) {
      const seen: string[] = [];
      const view = render(
        <DropdownMenu defaultOpen>
          <DropdownMenuTrigger>Open</DropdownMenuTrigger>
          <DropdownMenuContent onKeyDown={(event) => seen.push(event.key)}>
            <DropdownMenuItem>One</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>,
      );
      await wait();
      const popup = slot("dropdown-menu-content");
      const style = popup.style;
      let set = "";
      const proto = Object.getOwnPropertyDescriptor(popup, "style");
      Object.defineProperty(popup, "style", {
        configurable: true,
        value: new Proxy(style, {
          get: (target, key) => Reflect.get(target, key),
          set: (target, key, value) => {
            if (key === "transition" && value) set = value;
            return Reflect.set(target, key, value);
          },
        }),
      });
      await act(
        async () =>
          void fireEvent.keyDown(screen.getByRole("menuitem"), {
            key: "Tab",
            shiftKey,
          }),
      );
      expect(set).toBe("none");
      expect(seen).toEqual(["Tab"]);
      if (proto) Object.defineProperty(popup, "style", proto);
      else Reflect.deleteProperty(popup, "style");
      await wait(60);
      expect(popup.style.transition).toBe("");
      view.unmount();
    }
  });

  test("text in a context menu area can be selected with a mouse", () => {
    render(
      <ContextMenu>
        <ContextMenuTrigger>Page</ContextMenuTrigger>
        <ContextMenuContent>
          <ContextMenuItem>x</ContextMenuItem>
        </ContextMenuContent>
      </ContextMenu>,
    );
    const area = screen.getByText("Page");
    expect(area.classList).toContain("pointer-coarse:select-none");
    expect(area.classList).not.toContain("select-none");
  });

  test("the demos' labels name a group", async () => {
    render(<ContextMenuDemo />);
    await act(async () => {
      const area = screen.getByText("Right-click or press and hold here");
      fireEvent.contextMenu(area);
    });
    await wait();
    expect(screen.getByRole("group", { name: "Show" })).not.toBeNull();
    render(<DropdownMenuDemo />);
    await click(screen.getByRole("button", { name: "More actions" }));
    expect(
      screen.getByRole("group", { name: "ada@example.com" }),
    ).not.toBeNull();
  });
});

describe("a popover that scrolls", () => {
  const open = async (children: ReactNode, style = { overflowY: "auto" }) => {
    render(
      <Popover defaultOpen>
        <PopoverTrigger>Open</PopoverTrigger>
        <PopoverContent style={style as object}>{children}</PopoverContent>
      </Popover>,
    );
    await wait();
    return slot("popover-content");
  };
  const size = async (popup: HTMLElement, scrollTop: number, tall = 900) => {
    Object.defineProperties(popup, {
      scrollHeight: { configurable: true, value: tall },
      clientHeight: { configurable: true, value: 400 },
      scrollTop: { configurable: true, value: scrollTop },
    });
    await act(async () => void fireEvent.scroll(popup));
    return [
      popup.hasAttribute("data-scrolled"),
      popup.hasAttribute("data-more"),
    ];
  };

  test("fades only the edges with more", async () => {
    const popup = await open("text");
    expect(await size(popup, 0)).toEqual([false, true]);
    expect(await size(popup, 100)).toEqual([true, true]);
    expect(await size(popup, 500)).toEqual([true, false]);
    expect(await size(popup, 0, 400)).toEqual([false, false]);
    for (const name of [
      "contrast-more:mask-none!",
      "forced-colors:mask-none!",
      "has-focus-visible:mask-none!",
    ])
      expect(popup.classList).toContain(name);
  });

  test("leaves one that does not scroll, and a stuck edge, alone", async () => {
    const shown = await open("text", { overflowY: "visible" });
    expect(await size(shown, 100)).toEqual([false, false]);
  });

  test("does not fade a sticky child", async () => {
    const popup = await open(
      <div style={{ position: "sticky", top: "0px" }}>Head</div>,
    );
    expect(await size(popup, 100)).toEqual([false, true]);
  });
});

describe("home pictures", () => {
  const motionless =
    "@media (prefers-reduced-motion: reduce), not all and (hover: hover) and (pointer: fine)";

  test("tooltip and context menu rest open without a mouse or motion", () => {
    for (const name of ["tooltip", "context-menu"]) {
      const css = source(`src/styles/home-motion/${name}.css`);
      expect(css.replace(/\s+/g, " ")).toContain(`${motionless} {`);
    }
  });

  test("forced colors keep the dot and drop the resting ring", () => {
    const { container } = render(<ItemShowcase name="radio-group" />);
    expect(container.innerHTML).toContain("forced-colors:bg-[CanvasText]");
    expect(source("src/styles/home-motion/input-group.css")).toContain(
      "@media (forced-colors: active)",
    );
  });

  test("the context menu's rows are as tall as the real ones", () => {
    const { container } = render(<ItemShowcase name="context-menu" />);
    expect(container.innerHTML).toContain("flex h-8 items-center");
    expect(container.innerHTML).not.toContain("h-7");
  });
});
