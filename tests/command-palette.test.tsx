import { afterEach, describe, expect, spyOn, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { type ComponentProps, type ReactNode, useState } from "react";
import CommandPaletteDemo from "#/demos/command-palette";
import {
  Command,
  CommandBar,
  CommandDescription,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandSeparator,
  CommandShortcut,
} from "@/registry/ui/command-palette";

const ran: string[] = [];
afterEach(() => {
  ran.length = 0;
});
const run = (value: string) => ran.push(value);

function Rows({ extra, gone }: { extra?: boolean; gone?: boolean }) {
  return (
    <>
      <CommandInput />
      <CommandList>
        <CommandEmpty>Nothing here</CommandEmpty>
        <CommandGroup heading="One">
          <CommandItem value="Off first" disabled onSelect={run}>
            Off first
          </CommandItem>
          {extra && (
            <CommandItem value="Earlier" onSelect={run}>
              Earlier
            </CommandItem>
          )}
          <CommandItem value="Alpha" onSelect={run}>
            Alpha
          </CommandItem>
          <CommandItem value="Off" disabled onSelect={run}>
            Off
          </CommandItem>
          <CommandItem value="Bravo" verb="Run" onSelect={run}>
            Bravo
          </CommandItem>
        </CommandGroup>
        <CommandSeparator />
        <CommandGroup heading="Two">
          {!gone && (
            <CommandItem
              value="Đà Nẵng"
              keywords={["city"]}
              actions={
                <>
                  <CommandItem value="Copy" verb="Copy" onSelect={run}>
                    Copy
                  </CommandItem>
                  <CommandItem
                    value="More"
                    actions={
                      <CommandItem value="Deepest" onSelect={run}>
                        Deepest
                      </CommandItem>
                    }
                  >
                    More
                  </CommandItem>
                  <CommandItem value="Delete" destructive onSelect={run}>
                    Delete
                  </CommandItem>
                </>
              }
            >
              Đà Nẵng
            </CommandItem>
          )}
        </CommandGroup>
      </CommandList>
      <CommandBar>Left</CommandBar>
    </>
  );
}

const Inline = (props: ComponentProps<typeof Rows>) => (
  <Command>
    <Rows {...props} />
  </Command>
);

function Server() {
  const [query, setQuery] = useState("");
  return (
    <Command shouldFilter={false}>
      <CommandInput onValueChange={setQuery} />
      <CommandList>
        {"report".startsWith(query) && (
          <CommandItem
            value="Report"
            actions={["Copy", "Rename"].map((name) => (
              <CommandItem key={name} value={name}>
                {name}
              </CommandItem>
            ))}
          >
            Report
          </CommandItem>
        )}
      </CommandList>
    </Command>
  );
}

function Dialogged() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Opener
      </button>
      <CommandDialog open={open} onOpenChange={setOpen} title="Palette">
        <Command>
          <Rows />
        </Command>
      </CommandDialog>
    </>
  );
}

const input = () => screen.getByRole("combobox") as HTMLInputElement;
const names = () => screen.queryAllByRole("option").map((el) => el.textContent);
const active = () =>
  document.getElementById(
    input().getAttribute("aria-activedescendant") ?? "none",
  )?.textContent;
const selected = () =>
  screen
    .queryAllByRole("option")
    .filter((el) => el.getAttribute("aria-selected") === "true")
    .map((el) => el.textContent);
const option = (name: string) => screen.getByRole("option", { name });
const highlight = () =>
  document.querySelector('[data-slot="command-highlight"]') as HTMLElement;
const crumb = () =>
  document.querySelector("[data-slot=command-crumb]")?.textContent;
const slides = () => highlight().classList.contains("duration-150");
const key = (name: string, init: object = {}) =>
  act(async () => {
    fireEvent.keyDown(input(), { key: name, ...init });
  });
const type = (value: string) =>
  act(async () => {
    fireEvent.change(input(), { target: { value } });
  });
const move = (name: string, x: number) =>
  act(async () => {
    fireEvent.mouseMove(option(name), { clientX: x, clientY: 1 });
  });
const press = (name: string | RegExp) =>
  act(async () => {
    fireEvent.click(screen.getByRole("button", { name }));
  });
const caret = (at: number, to = at) => input().setSelectionRange(at, to);
const toSub = async () => {
  await key("End");
  await type("đà");
  caret(2);
  await key("ArrowRight");
};

describe("Command Palette", () => {
  test("combobox, listbox, options and named groups", () => {
    render(<Inline />);
    const list = screen.getByRole("listbox", { name: "Results" });
    expect(input().getAttribute("aria-controls")).toBe(list.id);
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(input().getAttribute("aria-autocomplete")).toBe("list");
    expect(screen.getByRole("group", { name: "One" })).toBeTruthy();
    expect(option("Off").getAttribute("aria-disabled")).toBe("true");
    for (const child of list.querySelectorAll("[role=status]"))
      throw new Error(`a status inside the listbox: ${child.textContent}`);
  });

  test("a row is named by its text", async () => {
    const row = (children: ReactNode) => (
      <Command>
        <CommandInput />
        <CommandList>
          <CommandItem onSelect={run}>{children}</CommandItem>
        </CommandList>
      </Command>
    );
    const view = render(row("Calendar"));
    await type("cal");
    await key("Enter");
    view.rerender(
      row(
        <>
          <svg aria-hidden="true" />
          <CommandItemText>
            Calendar {2}
            <CommandDescription>Your week</CommandDescription>
          </CommandItemText>
          <CommandHint>App</CommandHint>
          <CommandShortcut keys={["⌘", "P"]}>P</CommandShortcut>
        </>,
      ),
    );
    await key("Enter");
    expect(ran).toEqual(["Calendar", "Calendar 2"]);
    view.unmount();
  });

  for (const [what, value, children] of [
    ["only an icon", undefined, <svg key="icon" aria-hidden="true" />],
    ["an empty name", undefined, "  "],
    ['value=""', "", "Shown"],
  ] as const) {
    test(`a row with ${what} gets an id as its value, and says so`, async () => {
      const errors = spyOn(console, "error").mockImplementation(() => {});
      render(
        <Command>
          <CommandInput />
          <CommandList>
            <CommandItem value={value} onSelect={run}>
              {children}
            </CommandItem>
          </CommandList>
        </Command>,
      );
      expect(errors.mock.calls).toEqual([
        ["A CommandItem with no text needs a value."],
      ]);
      await key("Enter");
      expect(ran).toEqual([screen.getByRole("option").id]);
      // The made-up value is not searched.
      await type(screen.getByRole("option").id);
      expect(names()).toEqual([]);
      errors.mockRestore();
    });
  }

  test("a production build says nothing about a row with no name", () => {
    const errors = spyOn(console, "error").mockImplementation(() => {});
    const mode = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    try {
      render(
        <Command>
          <CommandList>
            <CommandItem value="" />
          </CommandList>
        </Command>,
      );
      expect(errors).not.toHaveBeenCalled();
    } finally {
      if (mode === undefined) delete process.env.NODE_ENV;
      else process.env.NODE_ENV = mode;
      errors.mockRestore();
    }
  });

  const twins = (
    <Command>
      <CommandInput />
      <CommandList>
        {["first", "second", "third"].map((which) => (
          <CommandItem
            key={which}
            data-which={which}
            onSelect={() => run(which)}
          >
            Untitled
          </CommandItem>
        ))}
      </CommandList>
      <CommandBar />
    </Command>
  );
  const which = () =>
    document.getElementById(
      input().getAttribute("aria-activedescendant") ?? "none",
    )?.dataset.which;

  test("rows with one name: ↓ and ↑ walk all of them", async () => {
    render(twins);
    const seen = [which()];
    for (const name of ["ArrowDown", "ArrowDown", "ArrowUp", "ArrowUp"]) {
      await key(name);
      seen.push(which());
    }
    expect(seen).toEqual(["first", "second", "third", "second", "first"]);
  });

  test("rows with one name: the pointer and Enter take that row", async () => {
    render(twins);
    const [, second] = screen.getAllByRole("option") as HTMLElement[];
    for (const clientX of [1, 2])
      await act(async () => {
        fireEvent.mouseMove(second as HTMLElement, { clientX, clientY: 1 });
      });
    expect(which()).toBe("second");
    expect(selected()).toHaveLength(1);
    await key("Enter");
    expect(ran).toEqual(["second"]);
  });

  test("rows with one name: each opens its own actions, and back", async () => {
    render(
      <Command>
        <CommandInput />
        <CommandList>
          {["one", "two"].map((which) => (
            <CommandItem
              key={which}
              data-which={which}
              actions={<CommandItem>Delete {which}</CommandItem>}
            >
              Untitled
            </CommandItem>
          ))}
        </CommandList>
      </Command>,
    );
    await key("ArrowDown");
    await key("ArrowRight");
    expect(names()).toEqual(["Delete two"]);
    await key("Escape");
    expect(which()).toBe("two");
  });

  test("a row you give an id can open its actions", async () => {
    render(
      <Command>
        <CommandInput />
        <CommandList>
          <CommandItem id="mine" actions={<CommandItem>Inside</CommandItem>}>
            Outer
          </CommandItem>
        </CommandList>
      </Command>,
    );
    expect(selected()).toEqual(["Outer"]);
    await key("Enter");
    expect(names()).toEqual(["Inside"]);
  });

  test("⋯ opens its own row's actions and leaves the row alone", async () => {
    render(
      <Command>
        <CommandInput />
        <CommandList actionsLabel="More">
          <CommandItem onSelect={run}>Plain</CommandItem>
          <CommandItem disabled actions={<CommandItem>No</CommandItem>}>
            Off
          </CommandItem>
          <CommandItem
            onSelect={run}
            actions={<CommandItem>Rename</CommandItem>}
          >
            Report
          </CommandItem>
        </CommandList>
      </Command>,
    );
    const more = screen.getByRole("button", { name: "More" });
    expect(more.getAttribute("aria-describedby")).toBe(option("Report").id);
    expect(option("Report").contains(more)).toBe(false);
    expect(option("Report").textContent).toBe("Report");
    expect(more.tabIndex).toBe(-1);
    // A mouse never sees it.
    expect(more.classList).toContain("hidden");
    expect(more.classList).toContain("pointer-coarse:flex");
    expect(fireEvent.mouseDown(more)).toBe(false);
    await act(async () => void fireEvent.click(more));
    expect(names()).toEqual(["Rename"]);
    expect(ran).toEqual([]);
    expect(document.activeElement).toBe(input());
    await key("Escape");
    expect(active()).toBe("Report");
  });

  test("a long label in the bar can be cut, the key cannot", () => {
    render(<Inline />);
    const button = screen.getByRole("button", { name: "Open" });
    expect(button.classList).toContain("min-w-0");
    expect(button.querySelector("span")?.className).toBe("truncate");
    expect(button.querySelector("kbd")?.classList).toContain("shrink-0");
    expect(button.parentElement?.classList).toContain("max-w-full");
  });

  const barTip = () =>
    document.querySelector("[data-slot=command-bar-tooltip]");
  // Base UI opens at once for keyboard focus only.
  const focusBar = async (button: HTMLElement) => {
    fireEvent.keyDown(document.body, { key: "Tab" });
    await act(async () => button.focus());
    await act(() => new Promise((done) => setTimeout(done, 20)));
  };
  const cut = (button: HTMLElement, full: number) => {
    const text = button.querySelector("span") as HTMLElement;
    Object.defineProperty(text, "clientWidth", {
      configurable: true,
      value: 100,
    });
    Object.defineProperty(text, "scrollWidth", {
      configurable: true,
      value: full,
    });
  };

  test("a label in the bar has a tooltip only when cut off", async () => {
    render(<Inline />);
    const button = screen.getByRole("button", { name: "Open" });
    cut(button, 100);
    await focusBar(button);
    expect(barTip()).toBeNull();
    await act(async () => button.blur());
    cut(button, 200);
    await focusBar(button);
    expect(barTip()?.textContent).toBe("Open");
    expect(barTip()?.getAttribute("aria-hidden")).toBe("true");
    expect(document.activeElement).toBe(button);
    // Another row, another label: the old one does not stay, nor come back.
    await key("ArrowDown");
    expect(button.textContent).toContain("Run");
    expect(barTip()?.textContent ?? "").not.toContain("Run");
    expect(button.hasAttribute("data-popup-open")).toBe(false);
    await key("ArrowUp");
    expect(button.hasAttribute("data-popup-open")).toBe(false);
  });

  for (const from of ["the field", "the button"]) {
    test(`one Escape from ${from} closes the dialog over a tooltip`, async () => {
      render(<Dialogged />);
      await press("Opener");
      const button = screen.getByRole("button", { name: "Open" });
      cut(button, 200);
      await focusBar(button);
      expect(barTip()).not.toBeNull();
      if (from === "the field") await act(async () => input().focus());
      await act(async () => {
        fireEvent.keyDown(from === "the field" ? input() : button, {
          key: "Escape",
        });
      });
      expect(screen.queryByRole("dialog")).toBeNull();
    });
  }

  test("with a keyboard over the page, the dialog takes the room left", async () => {
    const own = Object.getOwnPropertyDescriptor(window, "visualViewport");
    const heard = new Set<() => void>();
    const view = {
      height: 800,
      scale: 1,
      addEventListener: (_: string, run: () => void) => heard.add(run),
      removeEventListener: (_: string, run: () => void) => heard.delete(run),
    };
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: view,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: 800,
    });
    try {
      render(<Dialogged />);
      await press("Opener");
      const room = () =>
        screen.getByRole("dialog").style.getPropertyValue("--command-room");
      const resize = (height: number, scale = 1) => {
        Object.assign(view, { height, scale });
        for (const run of heard) run();
      };
      expect(room()).toBe("");
      resize(450);
      expect(room()).toBe("450px");
      // Pinched in, with no keyboard.
      resize(400, 2);
      expect(room()).toBe("");
      resize(800);
      expect(room()).toBe("");
      await press("Close");
      expect(heard.size).toBe(0);
    } finally {
      Reflect.deleteProperty(document.documentElement, "clientHeight");
      if (own) Object.defineProperty(window, "visualViewport", own);
      else Reflect.deleteProperty(window, "visualViewport");
    }
  });

  test("the first enabled row is active, with no slide yet", () => {
    render(<Inline />);
    expect(active()).toBe("Alpha");
    expect(selected()).toEqual(["Alpha"]);
    expect(highlight()).toBeTruthy();
    expect(slides()).toBe(false);
  });

  test("arrows skip disabled rows, stop at the ends and jump", async () => {
    render(<Inline />);
    await key("ArrowUp");
    expect(active()).toBe("Alpha");
    await key("ArrowDown");
    expect(active()).toBe("Bravo");
    expect(slides()).toBe(false);
    await key("ArrowDown");
    await key("ArrowDown");
    expect(active()).toBe("Đà Nẵng");
  });

  test("a new query makes the first row active, without a slide", async () => {
    render(<Inline />);
    await key("ArrowDown");
    await type("a");
    expect(active()).toBe("Alpha");
    expect(slides()).toBe(false);
    await type("brav");
    expect(names()).toEqual(["Bravo"]);
    expect(active()).toBe("Bravo");
  });

  test("filtering ignores case and accents and reads keywords", async () => {
    render(<Inline />);
    await type("DA NANG");
    expect(names()).toEqual(["Đà Nẵng"]);
    await type("city");
    expect(names()).toEqual(["Đà Nẵng"]);
    expect(document.querySelector("[data-slot=command-separator]")).toBeNull();
    const [one] = document.querySelectorAll("[data-slot=command-group]");
    expect(one?.querySelector("[role=option]")).toBeNull();
    expect(one?.className).toContain("not-has-[[role=option]]:hidden");
  });

  test("no result: a status says so, and nothing is active", async () => {
    render(<Inline />);
    expect(screen.queryByText("Nothing here")).toBeNull();
    await type("zzz");
    const empty = screen.getByText("Nothing here");
    expect(empty.closest("[role=status]")).toBeTruthy();
    expect(empty.closest("[role=listbox]")).toBeNull();
    expect(input().getAttribute("aria-activedescendant")).toBeNull();
    expect(screen.queryByRole("button", { name: "Open" })).toBeNull();
    await key("Enter");
    expect(ran).toEqual([]);
    await type("");
    expect(screen.queryByText("Nothing here")).toBeNull();
    expect(active()).toBe("Alpha");
  });

  test("rows that change under the list keep or move the active row", async () => {
    const view = render(<Inline />);
    await key("ArrowDown");
    view.rerender(<Inline extra />);
    expect(active()).toBe("Bravo");
    await type("");
    await type("e");
    await type("");
    expect(active()).toBe("Earlier");
  });

  test("Enter and the pill run the active row, named by its verb", async () => {
    render(<Inline />);
    await key("Enter");
    await key("ArrowDown");
    await press("Run");
    await key("Enter", { repeat: true });
    expect(ran).toEqual(["Alpha", "Bravo"]);
  });

  test("nothing runs while composing", async () => {
    render(<Inline />);
    await key("Enter", { isComposing: true });
    await key("Enter", { keyCode: 229 });
    await key("ArrowDown", { isComposing: true });
    expect(ran).toEqual([]);
    expect(active()).toBe("Alpha");
    await type("đà");
    caret(2);
    await key("ArrowRight", { keyCode: 229 });
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    await key("ArrowRight");
    await type("");
    await key("Backspace", { isComposing: true });
    await key("Escape", { keyCode: 229 });
    expect(screen.getByRole("button", { name: "Back" })).toBeTruthy();
  });

  test("a still pointer does not take the selection; a move does", async () => {
    render(<Inline />);
    await act(async () => {
      fireEvent.mouseEnter(option("Bravo"));
      fireEvent.mouseOver(option("Bravo"));
    });
    expect(active()).toBe("Alpha");
    // The first report is where the pointer already was.
    await move("Bravo", 4);
    expect(active()).toBe("Alpha");
    await move("Bravo", 5);
    expect(active()).toBe("Bravo");
    expect(slides()).toBe(true);
    expect(highlight().classList).toContain("motion-reduce:transition-none");
    await key("ArrowUp");
    expect(slides()).toBe(false);
    // The same place again, as a browser may report when rows move under it.
    await move("Bravo", 5);
    expect(active()).toBe("Alpha");
    await move("Off", 9);
    expect(active()).toBe("Alpha");
    // Back to the mouse, back to the slide.
    await move("Bravo", 12);
    expect(active()).toBe("Bravo");
    expect(slides()).toBe(true);
  });

  test("a disabled row never runs", async () => {
    render(<Inline />);
    await act(async () => {
      fireEvent.click(option("Off"));
    });
    expect(ran).toEqual([]);
  });

  test("→ needs the caret at the end and no selection", async () => {
    render(<Inline />);
    await type("đà");
    for (const [from, to] of [
      [1, 1],
      [0, 2],
      [0, 0],
    ] as const) {
      caret(from, to);
      await key("ArrowRight");
      expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    }
    caret(2);
    await key("ArrowRight", { shiftKey: true });
    await key("ArrowRight", { metaKey: true });
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    await key("ArrowRight");
    expect(names()).toEqual(["Copy", "More", "Delete"]);
  });

  test("a sublevel, and back with the text and the row restored", async () => {
    render(<Inline />);
    await type("a");
    await key("ArrowDown");
    await key("ArrowDown");
    expect(active()).toBe("Đà Nẵng");
    caret(1);
    await key("ArrowRight");
    expect(input().value).toBe("");
    expect(input().getAttribute("aria-label")).toBe("Đà Nẵng, Search actions…");
    expect(input().placeholder).toBe("Search actions…");
    expect(crumb()).toBe("Đà Nẵng");
    expect(screen.getByRole("listbox", { name: "Đà Nẵng" })).toBeTruthy();
    expect(screen.queryByText("Left")).toBeNull();
    expect(active()).toBe("Copy");
    expect(slides()).toBe(false);
    await type("del");
    expect(names()).toEqual(["Delete"]);
    await type("");
    await key("Backspace");
    expect(input().value).toBe("a");
    expect(active()).toBe("Đà Nẵng");
    expect(crumb()).toBeUndefined();
    expect(screen.getByText("Left")).toBeTruthy();
  });

  test("Backspace goes back only from an empty field, once per press", async () => {
    render(<Inline />);
    await toSub();
    await type("c");
    await key("Backspace");
    await type("");
    await key("Backspace", { repeat: true });
    expect(names()).toEqual(["Copy", "More", "Delete"]);
    await key("Backspace");
    expect(input().value).toBe("đà");
  });

  test("← goes back only from the start of the text, once per press", async () => {
    render(<Inline />);
    await key("ArrowLeft");
    expect(active()).toBe("Alpha");
    await toSub();
    await type("c");
    for (const [from, to] of [
      [1, 1],
      [0, 1],
    ] as const) {
      caret(from, to);
      await key("ArrowLeft");
      expect(names()).toEqual(["Copy"]);
    }
    caret(0);
    await key("ArrowLeft");
    expect(input().value).toBe("đà");
    caret(2);
    await key("ArrowRight");
    await key("ArrowLeft", { repeat: true });
    await key("ArrowLeft", { isComposing: true });
    expect(names()).toEqual(["Copy", "More", "Delete"]);
    await key("ArrowLeft");
    expect(input().value).toBe("đà");
    expect(active()).toBe("Đà Nẵng");
  });

  test("right to left: ← opens a row's actions and → goes back", async () => {
    render(<Inline />);
    input().style.direction = "rtl";
    await type("đà");
    caret(2);
    await key("ArrowRight");
    expect(names()).toEqual(["Đà Nẵng"]);
    await key("ArrowLeft");
    expect(names()).toEqual(["Copy", "More", "Delete"]);
    await key("ArrowRight");
    expect(input().value).toBe("đà");
  });

  test("two levels deep, and back one at a time by Back and Esc", async () => {
    render(<Inline />);
    await toSub();
    await key("ArrowDown");
    await key("Enter");
    expect(names()).toEqual(["Deepest"]);
    expect(crumb()).toBe("More");
    await press("Back");
    expect(crumb()).toBe("Đà Nẵng");
    expect(active()).toBe("More");
    expect(document.activeElement).toBe(input());
    await key("Escape");
    expect(active()).toBe("Đà Nẵng");
  });

  test("Enter, the Actions button and a right click open a row's actions", async () => {
    render(<Inline />);
    await type("đà");
    await key("Enter");
    expect(names()).toEqual(["Copy", "More", "Delete"]);
    await press("Back");
    // The bar's, not the row's ⋯.
    await act(async () => {
      fireEvent.click(
        screen
          .getAllByRole("button", { name: "Actions" })
          .find((el) => el.closest("[data-slot=command-bar]")) as HTMLElement,
      );
    });
    expect(names()).toEqual(["Copy", "More", "Delete"]);
    await press("Back");
    await act(async () => {
      fireEvent.contextMenu(option("Đà Nẵng"));
    });
    expect(names()).toEqual(["Copy", "More", "Delete"]);
  });

  test("rows you filter yourself: a sublevel's text is its own", async () => {
    render(<Server />);
    await type("rep");
    await key("Enter");
    await type("ren");
    expect(names()).toEqual(["Rename"]);
    await key("Escape");
    expect(input().value).toBe("rep");
    expect(names()).toEqual(["Report"]);
  });

  test("a level closes when its row is gone", async () => {
    const view = render(<Inline />);
    await toSub();
    await act(async () => view.rerender(<Inline gone />));
    expect(screen.queryByRole("button", { name: "Back" })).toBeNull();
    expect(input().value).toBe("đà");
  });

  test("the keyboard scrolls the active row into view, the pointer not", async () => {
    const seen: [string, unknown][] = [];
    const spy = spyOn(
      HTMLElement.prototype,
      "scrollIntoView",
    ).mockImplementation(function (this: HTMLElement, options) {
      seen.push([this.textContent ?? "", options]);
    });
    render(<Inline />);
    await key("ArrowDown");
    expect(seen).toEqual([["Bravo", { block: "nearest" }]]);
    await move("Đà Nẵng", 2);
    await move("Đà Nẵng", 3);
    expect(active()).toBe("Đà Nẵng");
    expect(seen).toHaveLength(1);
    spy.mockRestore();
    // Clear of the floating bar.
    expect(
      document.querySelector("[data-slot=command-scroller]")?.className,
    ).toContain("group-has-data-[slot=command-bar]/command:scroll-pb-16");
  });

  test("the list says when rows are left below", () => {
    render(<Inline />);
    const list = document.querySelector<HTMLElement>(
      "[data-slot=command-scroller]",
    ) as HTMLElement;
    Object.defineProperties(list, {
      scrollHeight: { value: 500 },
      clientHeight: { value: 200 },
    });
    fireEvent.scroll(list);
    expect(list.dataset.more).toBe("");
    list.scrollTop = 300;
    fireEvent.scroll(list);
    expect(list.dataset.more).toBeUndefined();
    expect(list.dataset.scrolled).toBe("");
  });

  test("the dialog is named, takes focus, and Esc goes by level", async () => {
    render(<Dialogged />);
    const opener = screen.getByRole("button", { name: "Opener" });
    opener.focus();
    await act(async () => {
      fireEvent.click(opener);
    });
    expect(screen.getByRole("dialog", { name: "Palette" })).toBeTruthy();
    expect(document.activeElement).toBe(input());
    await toSub();
    await key("Escape");
    expect(screen.queryByRole("dialog")).toBeTruthy();
    expect(input().value).toBe("đà");
    await key("Escape", { keyCode: 229 });
    expect(screen.queryByRole("dialog")).toBeTruthy();
    await key("Escape");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(document.activeElement).toBe(opener);
    // Reopened from the start.
    await act(async () => {
      fireEvent.click(opener);
    });
    expect(input().value).toBe("");
  });

  test("a row with actions says so, and the dialog has a Close button", async () => {
    render(<Dialogged />);
    await press("Opener");
    const id = option("Đà Nẵng").getAttribute("aria-describedby") as string;
    expect(document.getElementById(id)?.textContent).toBe(
      "Has actions: press the right arrow key",
    );
    expect(option("Alpha").getAttribute("aria-describedby")).toBeNull();
    await press("Close");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  test("leaving while a level is open raises nothing", async () => {
    const errors = spyOn(console, "error");
    const view = render(<Dialogged />);
    await press("Opener");
    await toSub();
    view.unmount();
    expect(document.querySelector("[role=dialog]")).toBeNull();
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});

describe("Command Palette demo", () => {
  const combo = (init: object) =>
    act(async () => {
      fireEvent.keyDown(window, { key: "k", ...init });
    });
  const open = () => screen.queryByRole("dialog") !== null;

  test("⌘K and Ctrl K open and close it", async () => {
    render(<CommandPaletteDemo />);
    await combo({ metaKey: true });
    expect(open()).toBe(true);
    await combo({ ctrlKey: true });
    expect(open()).toBe(false);
    await combo({});
    await combo({ metaKey: true, isComposing: true });
    expect(open()).toBe(false);
  });

  test("not from a hidden panel, and not after leaving", async () => {
    const view = render(
      <div hidden>
        <CommandPaletteDemo />
      </div>,
    );
    await combo({ metaKey: true });
    expect(open()).toBe(false);
    view.unmount();
    const removed = spyOn(window, "removeEventListener");
    render(<CommandPaletteDemo />).unmount();
    expect(removed.mock.calls.map(([name]) => name)).toContain("keydown");
    removed.mockRestore();
    await combo({ metaKey: true });
    expect(open()).toBe(false);
  });

  test("choosing closes and says what was chosen", async () => {
    render(<CommandPaletteDemo />);
    await combo({ metaKey: true });
    await key("Enter");
    expect(open()).toBe(false);
    expect(screen.getByRole("status").textContent).toBe("Chose “Calendar”.");
  });
});

describe("Command Palette bar keys", () => {
  const halves = () => [
    ...document.querySelectorAll<HTMLElement>("[data-slot=command-bar] button"),
  ];

  test("a short line between the halves, and none with one half", async () => {
    render(<Inline />);
    const line = () =>
      document.querySelector('[data-slot="command-bar-separator"]');
    expect(line()).toBeNull();
    await type("đà");
    const [run, actions] = halves();
    expect(line()?.previousElementSibling).toBe(run as Element);
    expect(line()?.nextElementSibling).toBe(actions as Element);
  });

  test("a modified Enter, or no match, runs nothing", async () => {
    render(<Inline />);
    await key("Enter", { metaKey: true });
    await type("zzz");
    await key("Enter");
    expect(ran).toEqual([]);
  });
});
