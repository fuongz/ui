import { afterEach, describe, expect, test } from "bun:test";
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from "@testing-library/react";
import { type ComponentProps, useState } from "react";
import DialogDemo from "#/demos/dialog";
import { Button } from "@/registry/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/registry/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTitle,
  PopoverTrigger,
} from "@/registry/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/registry/ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/ui/tooltip";

const wait = () => act(() => new Promise<void>((done) => setTimeout(done, 20)));
const button = (name: string) => screen.getByRole("button", { name });
const popup = () =>
  document.querySelector<HTMLElement>("[data-slot=dialog-content]");
const overlay = () => document.querySelector("[data-slot=dialog-overlay]");
const instant = () => popup()?.hasAttribute("data-instant");
const click = async (target: Element) => {
  await act(async () => {
    fireEvent.pointerDown(target, { pointerType: "mouse" });
    fireEvent.click(target, { detail: 1 });
  });
  await wait();
};
const key = async (name: string, target?: Element) => {
  await act(
    async () =>
      void fireEvent.keyDown(target ?? (document.activeElement as Element), {
        key: name,
      }),
  );
  await wait();
};
const enter = async (target: Element) => {
  await act(async () => {
    fireEvent.keyDown(target, { key: "Enter" });
    fireEvent.click(target, { detail: 0 });
  });
  await wait();
};

const parts = (content: ComponentProps<typeof DialogContent> = {}) => (
  <DialogContent {...content}>
    <DialogHeader>
      <DialogTitle>Rename</DialogTitle>
      <DialogDescription>Pick a new name.</DialogDescription>
    </DialogHeader>
    <input aria-label="Name" />
  </DialogContent>
);
const show = (content: ComponentProps<typeof DialogContent> = {}) =>
  render(
    <Dialog>
      <DialogTrigger>Open</DialogTrigger>
      {parts(content)}
    </Dialog>,
  );

function Shortcut() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        onKeyDown={(event) => event.key === "k" && setOpen(true)}
        onClick={() => setOpen(true)}
      >
        Find
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        {parts()}
      </Dialog>
    </>
  );
}

describe("Dialog", () => {
  test("is named and described, and takes focus", async () => {
    show();
    await click(button("Open"));
    const dialog = screen.getByRole("dialog", { name: "Rename" });
    const about = dialog.getAttribute("aria-describedby") as string;
    expect(document.getElementById(about)?.textContent).toBe(
      "Pick a new name.",
    );
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  test("the close button closes it, under its own name", async () => {
    show({ closeLabel: "Đóng" });
    await click(button("Open"));
    await click(button("Đóng (Esc)"));
    expect(popup()).toBeNull();
  });

  test("the close button can be left out", async () => {
    show({ showCloseButton: false });
    await click(button("Open"));
    expect(screen.queryByRole("button", { name: "Close (Esc)" })).toBeNull();
  });

  test("the footer can add its own close button", async () => {
    render(
      <Dialog defaultOpen>
        <DialogContent showCloseButton={false}>
          <DialogTitle>About</DialogTitle>
          <DialogFooter showCloseButton closeLabel="Done" />
        </DialogContent>
      </Dialog>,
    );
    await wait();
    await click(button("Done"));
    expect(popup()).toBeNull();
  });

  test("the close button stays in the corner while the rest scrolls", async () => {
    show();
    await click(button("Open"));
    expect(popup()?.className).toContain("overflow-y-auto");
    const corner = button("Close (Esc)").parentElement;
    expect(corner?.className).toContain("sticky top-0");
    // Last in the page, so that focus starts in the content.
    const input = screen.getByRole("textbox", { name: "Name" });
    expect(
      input.compareDocumentPosition(button("Close (Esc)")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      screen.getByText("Pick a new name.").parentElement?.className,
    ).toContain("wrap-anywhere");
  });

  test("a mouse opens and closes it with motion", async () => {
    show();
    await click(button("Open"));
    expect(instant()).toBe(false);
    expect(overlay()?.hasAttribute("data-instant")).toBe(false);
  });

  test("a key opens it at once, and Escape closes it at once", async () => {
    const seen: boolean[] = [];
    render(
      <Dialog
        onOpenChange={(open) => {
          if (!open) seen.push(true);
        }}
      >
        <DialogTrigger>Open</DialogTrigger>
        {parts()}
      </Dialog>,
    );
    await enter(button("Open"));
    expect(instant()).toBe(true);
    expect(overlay()?.hasAttribute("data-instant")).toBe(true);
    await key("Escape");
    expect(popup()).toBeNull();
    expect(seen).toEqual([true]);
    await click(button("Open"));
    expect(instant()).toBe(false);
  });

  test("controlled by a shortcut it is instant, by the mouse it is not", async () => {
    render(<Shortcut />);
    await key("k", button("Find"));
    expect(instant()).toBe(true);
    await click(button("Close (Esc)"));
    expect(popup()).toBeNull();
    await click(button("Find"));
    expect(instant()).toBe(false);
  });

  test("a change that is canceled keeps it open", async () => {
    render(
      <Dialog defaultOpen onOpenChange={(_, details) => details.cancel()}>
        {parts()}
      </Dialog>,
    );
    await wait();
    await key("Escape");
    expect(popup()).not.toBeNull();
    expect(instant()).toBe(false);
  });

  test("a key opens a second dialog with the first one still", async () => {
    render(<DialogDemo />);
    await click(button("Project settings"));
    await enter(button("Delete project"));
    const first = document.querySelector("[data-slot=dialog-content]");
    expect(first?.hasAttribute("data-instant")).toBe(true);
  });

  test("dialogs stack, and one Escape closes the top one", async () => {
    render(<DialogDemo />);
    await click(button("Project settings"));
    await click(button("Delete project"));
    expect(document.querySelectorAll("[role=dialog]").length).toBe(2);
    expect(popup()?.hasAttribute("data-nested-dialog-open")).toBe(true);
    await key("Escape");
    expect(document.querySelectorAll("[role=dialog]").length).toBe(1);
    await key("Escape");
    expect(popup()).toBeNull();
  });
});

const head = (node: Element | null) => node?.getAttribute("data-dialog-head");
const header = () =>
  document.querySelector<HTMLElement>("[data-slot=dialog-header]");
const open = async (
  children: React.ReactNode,
  content: ComponentProps<typeof DialogContent> = {},
) => {
  const view = render(
    <Dialog defaultOpen>
      <DialogContent {...content}>{children}</DialogContent>
    </Dialog>,
  );
  await wait();
  return view;
};
const title = (
  <DialogHeader>
    <DialogTitle>Rename</DialogTitle>
  </DialogHeader>
);

describe("the layout of what is inside a dialog", () => {
  test("a header that is first sits on the frame", async () => {
    await open(
      <>
        {title}
        <p>Body</p>
        <DialogFooter />
      </>,
    );
    expect(head(header())).toBe("shell");
    expect(head(popup())).toBe("shell");
  });

  test("with only a footer under it, it sits on the panel", async () => {
    await open(
      <>
        {title}
        <DialogFooter />
      </>,
    );
    expect(head(header())).toBe("panel");
  });

  test("a form may wrap every part", async () => {
    await open(
      <form>
        {title}
        <input aria-label="Name" />
        <DialogFooter />
      </form>,
    );
    expect(head(header())).toBe("shell");
  });

  test("a header that is not first stays plain", async () => {
    await open(
      <>
        <img alt="" />
        {title}
      </>,
    );
    expect(head(header())).toBeNull();
    expect(head(popup())).toBeNull();
    const corner = button("Close (Esc)").parentElement;
    expect(corner?.className).toContain(
      "group-not-data-dialog-head/dialog:h-[",
    );
  });

  test("a header for screen readers only, or none, leaves the key a row", async () => {
    await open(
      <DialogHeader className="sr-only">
        <DialogTitle>Rename</DialogTitle>
      </DialogHeader>,
    );
    expect(head(popup())).toBeNull();
    cleanup();
    await open(<DialogTitle>Rename</DialogTitle>);
    expect(head(popup())).toBeNull();
  });

  test("it follows content that arrives later", async () => {
    const tree = (late: boolean) => (
      <Dialog defaultOpen>
        <DialogContent>
          {late && <p>Notice</p>}
          {title}
        </DialogContent>
      </Dialog>
    );
    const view = render(tree(false));
    await wait();
    expect(head(header())).not.toBeNull();
    view.rerender(tree(true));
    await wait();
    expect(head(header())).toBeNull();
    expect(head(popup())).toBeNull();
  });

  test.each(["p-0", "p-4", "p-6", "px-8", "gap-0", "sm:p-6"])(
    "%s on the content is kept",
    async (name) => {
      await open(title, { className: name });
      const classes = popup()?.className.split(" ");
      expect(classes).toContain(name);
      expect(classes?.includes("p-(--dialog-pad)")).toBe(
        !["p-0", "p-4", "p-6"].includes(name),
      );
    },
  );

  test("padding classes on the header and footer win over its own", async () => {
    await open(
      <>
        <DialogHeader className="p-6 pb-0">
          <DialogTitle>Rename</DialogTitle>
        </DialogHeader>
        <DialogFooter className="px-6" />
      </>,
    );
    expect(header()?.className.split(" ")).toContain("p-6");
    const footer = document.querySelector("[data-slot=dialog-footer]");
    expect(footer?.className.split(" ")).toContain("px-6");
  });

  test("it measures the padding, and gives the head some when there is none", async () => {
    await open(title, { style: { padding: "0px" } });
    const read = (name: string) => popup()?.style.getPropertyValue(name);
    expect(read("--dialog-x")).toBe("0px");
    expect(read("--dialog-text")).toBe("");
    cleanup();
    await open(title, { style: { padding: "24px" } });
    expect(read("--dialog-x")).toBe("24px");
    expect(read("--dialog-text")).toBe("24px");
  });
});

describe("Esc is written once", () => {
  const written = (dialog: Element) =>
    dialog.textContent?.match(/Esc/g)?.length ?? 0;

  test("on the corner key, which is named with the key it shows", async () => {
    await open(title);
    expect(written(popup() as Element)).toBe(1);
    expect(button("Close (Esc)").textContent).toBe("Esc");
  });

  test("not at all without the corner key", async () => {
    await open(title, { showCloseButton: false });
    expect(written(popup() as Element)).toBe(0);
  });

  test("once in each dialog of the demo", async () => {
    for (const name of ["Edit profile", "Read the terms", "Project settings"]) {
      render(<DialogDemo />);
      await click(button(name));
      expect(written(popup() as Element)).toBe(1);
      cleanup();
    }
    render(<DialogDemo />);
    await click(button("Project settings"));
    await click(button("Delete project"));
    const top = [...document.querySelectorAll("[role=dialog]")].at(-1);
    expect(written(top as Element)).toBe(0);
  });
});

describe("the footer on touch", () => {
  // The footer evens out a button's padding once its Kbd is hidden, and knows
  // each size by its height.
  test.each([
    ["xs", "h-7"],
    ["sm", "h-8"],
    ["default", "h-9"],
    ["lg", "h-10"],
    ["icon-xs", "size-7"],
    ["icon-sm", "size-8"],
    ["icon", "size-9"],
    ["icon-lg", "size-10"],
  ] as const)("knows the %s button", async (size, height) => {
    await open(
      <DialogFooter>
        <Button size={size} kbd="↵">
          Go
        </Button>
      </DialogFooter>,
    );
    const go = screen.getByRole("button", { name: "Go" });
    expect(go.className.split(" ")).toContain(height);
    const footer = go.parentElement?.className;
    expect(footer).toContain(
      `pointer-coarse:[&_.${height}:has(>[data-slot^=kbd])]:pe-`,
    );
  });
});

describe("one Escape closes only the top layer", () => {
  const inside = (layer: React.ReactNode) =>
    render(
      <Dialog defaultOpen>
        <DialogContent>
          <DialogTitle>Outer</DialogTitle>
          {layer}
        </DialogContent>
      </Dialog>,
    );

  test("with a popover in a dialog", async () => {
    inside(
      <Popover>
        <PopoverTrigger>More</PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Inner</PopoverTitle>
          <input aria-label="Width" />
        </PopoverContent>
      </Popover>,
    );
    await wait();
    await click(button("More"));
    expect(screen.queryByRole("dialog", { name: "Inner" })).not.toBeNull();
    await key("Escape");
    expect(screen.queryByRole("dialog", { name: "Inner" })).toBeNull();
    expect(popup()).not.toBeNull();
    await key("Escape");
    expect(popup()).toBeNull();
  });

  test("with a select in a dialog", async () => {
    inside(
      <Select>
        <SelectTrigger aria-label="Role">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="a">Admin</SelectItem>
        </SelectContent>
      </Select>,
    );
    await wait();
    const role = screen.getByRole("combobox", { name: "Role" });
    await act(async () => role.focus());
    await key("ArrowDown", role);
    expect(screen.queryByRole("listbox")).not.toBeNull();
    await key("Escape");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(popup()).not.toBeNull();
  });

  test("with a tooltip in a dialog", async () => {
    inside(
      <Tooltip>
        <TooltipTrigger delay={0}>Save</TooltipTrigger>
        <TooltipContent>Save it</TooltipContent>
      </Tooltip>,
    );
    await wait();
    const save = button("Save");
    await act(async () => {
      fireEvent.pointerEnter(save, { pointerType: "mouse" });
      fireEvent.mouseEnter(save);
      fireEvent.mouseMove(save, { movementX: 1 });
    });
    await wait();
    const tip = () => document.querySelector("[data-slot=tooltip-content]");
    expect(tip()).not.toBeNull();
    await key("Escape");
    expect(tip()).toBeNull();
    expect(popup()).not.toBeNull();
    await key("Escape");
    expect(popup()).toBeNull();
  });
});

describe("Dialog and the on-screen keyboard", () => {
  const original = Object.getOwnPropertyDescriptor(window, "visualViewport");
  const height = Object.getOwnPropertyDescriptor(
    Element.prototype,
    "clientHeight",
  );
  afterEach(() => {
    cleanup();
    if (original) Object.defineProperty(window, "visualViewport", original);
    else Reflect.deleteProperty(window, "visualViewport");
    Reflect.deleteProperty(document.documentElement, "clientHeight");
    if (height)
      Object.defineProperty(Element.prototype, "clientHeight", height);
  });

  const fake = () => {
    const listening = new Set<string>();
    const view = Object.assign(new EventTarget(), {
      height: 800,
      scale: 1,
      offsetTop: 0,
    });
    const add = view.addEventListener.bind(view);
    const remove = view.removeEventListener.bind(view);
    view.addEventListener = (type, listener) => {
      listening.add(type);
      add(type, listener);
    };
    view.removeEventListener = (type, listener) => {
      listening.delete(type);
      remove(type, listener);
    };
    Object.defineProperty(window, "visualViewport", {
      configurable: true,
      value: view,
    });
    Object.defineProperty(document.documentElement, "clientHeight", {
      configurable: true,
      value: 800,
    });
    const change = async (next: Partial<typeof view>, type = "resize") => {
      Object.assign(view, next);
      await act(async () => void view.dispatchEvent(new Event(type)));
    };
    return { listening, change };
  };
  const room = () => popup()?.style.getPropertyValue("--dialog-room");
  const top = () => popup()?.style.getPropertyValue("--dialog-top");

  test("keeps to the part of the screen still in view", async () => {
    const { change } = fake();
    show();
    await click(button("Open"));
    expect(room()).toBe("");
    await change({ height: 420, offsetTop: 0 });
    expect(room()).toBe("420px");
    await change({ offsetTop: 90 }, "scroll");
    expect(top()).toBe("90px");
    await change({ height: 800, offsetTop: 0 });
    expect(room()).toBe("");
    expect(top()).toBe("");
  });

  test("stops listening when it closes, and keeps your ref", async () => {
    const { listening } = fake();
    const nodes: (HTMLElement | null)[] = [];
    const ref = (node: HTMLDivElement | null) => void nodes.push(node);
    show({ ref });
    await click(button("Open"));
    expect([...listening].sort()).toEqual(["resize", "scroll"]);
    expect(nodes.at(-1)).toBe(popup());
    await click(button("Close (Esc)"));
    expect(listening.size).toBe(0);
    expect(nodes.at(-1)).toBeNull();
  });
});
