import { describe, expect, mock, test } from "bun:test";
import {
  getHighlighterThemeStyles,
  getSharedHighlighter,
  resolveTheme,
  wrapThemeCSS,
} from "@pierre/diffs";
import * as trees from "@pierre/trees";
import { act, fireEvent, render, screen } from "@testing-library/react";
import type { ReactNode } from "react";
import { hydrateRoot } from "react-dom/client";
import { renderToString } from "react-dom/server";
import { Accordion } from "#/registry/ui/accordion";
import {
  diffPaths,
  type EditedFile,
  type EditedFileDiff,
  EditedFiles,
  EditedFilesItem,
} from "#/registry/ui/edited-files";
import registry from "../registry.json" with { type: "json" };

// The real viewer draws in a shadow root; only what it is handed matters here.
const seen: {
  themeType?: string;
  disableLineNumbers?: boolean;
  unsafeCSS?: string;
  diffIndicators?: string;
}[] = [];
function FakeDiff({
  options,
  className,
}: {
  options: (typeof seen)[number];
  className?: string;
}) {
  seen.push(options);
  return <pre className={className}>diff</pre>;
}
mock.module("@pierre/diffs/react", () => ({ FileDiff: FakeDiff }));

// The icons' package, made to fail once on demand.
const createResolver = trees.createFileTreeIconResolver;
let iconsFail = false;
mock.module("@pierre/trees", () => ({
  ...trees,
  createFileTreeIconResolver: (
    ...args: Parameters<typeof createResolver>
  ): ReturnType<typeof createResolver> => {
    if (!iconsFail) return createResolver(...args);
    iconsFail = false;
    throw new Error("no icons");
  },
}));

// The diff package, made to fail once while the viewer loads.
const diffsPackage = { ...(await import("@pierre/diffs")) };
let viewerFails = false;
mock.module("@pierre/diffs", () => ({
  ...diffsPackage,
  registerCustomTheme: (
    ...args: Parameters<typeof diffsPackage.registerCustomTheme>
  ) => {
    if (viewerFails) {
      viewerFails = false;
      throw new Error("no viewer");
    }
    diffsPackage.registerCustomTheme(...args);
  },
}));

const PATCH = "--- a/a.ts\n+++ b/a.ts\n@@ -1 +1 @@\n-a\n+b\n";
const diff = (over: Partial<EditedFileDiff> = {}): EditedFileDiff => ({
  patch: PATCH,
  numbered: true,
  partial: false,
  cut: false,
  ...over,
});
const file = (over: Partial<EditedFile> = {}): EditedFile => ({
  path: "src/a.ts",
  op: "modified",
  added: 3,
  removed: 2,
  ...over,
});
const many = (count: number) =>
  Array.from({ length: count }, (_, i) => file({ path: `src/${i}.ts` }));

const load = mock(async () => diff());
const card = (
  files: EditedFile[],
  props: Partial<Parameters<typeof EditedFiles>[0]> = {},
) => <EditedFiles files={files} loadDiff={load} {...props} />;

const rows = () =>
  screen.queryAllByRole("button", { name: /^What changed in/ });
const wait = () =>
  act(() => new Promise<void>((resolve) => setTimeout(resolve, 20)));
const press = async (element = rows()[0] as HTMLElement) => {
  fireEvent.click(element);
  await wait();
};
const sprites = () =>
  document.querySelectorAll("#file-type-icon-sprite").length;

// First: the icons are read once for the whole file.
test("icons that fail to load leave an empty box, and load later", async () => {
  iconsFail = true;
  const first = render(card([file()]));
  await wait();
  expect(rows()).toHaveLength(1);
  expect(first.container.querySelector("use")).toBeNull();
  expect(sprites()).toBe(0);
  first.unmount();
  const second = render(card([file()]));
  await wait();
  expect(second.container.querySelector("use")).not.toBeNull();
  expect(sprites()).toBe(1);
});

// Before any row opens: a loaded viewer is kept.
test("a viewer that fails to load is loaded again by Try again", async () => {
  viewerFails = true;
  render(card([file()]));
  await press();
  expect(viewerFails).toBe(false);
  await press(screen.getByRole("button", { name: /^Try again/ }));
  expect(
    screen.getByRole("group", { name: "What changed in a.ts" }),
  ).toBeDefined();
});

describe("EditedFiles", () => {
  test("is a region named by its title, holding a list", async () => {
    render(card(many(1)));
    await wait();
    expect(screen.getByRole("region", { name: "1 file edited" })).toBeDefined();
    expect(screen.getAllByRole("listitem")).toHaveLength(1);
  });

  test("a row is its heading's button and names the region it opens", async () => {
    render(card([file()]));
    await press();
    const row = rows()[0] as HTMLElement;
    const region = document.getElementById(
      row.getAttribute("aria-controls") ?? "",
    );
    expect(region?.getAttribute("aria-labelledby")).toBe(row.id);
    expect(row.parentElement?.tagName).toBe("H4");
  });

  test("passes section props on", async () => {
    render(card([file()], { id: "changes" } as object));
    await wait();
    expect(screen.getByRole("region", { name: "1 file edited" }).id).toBe(
      "changes",
    );
  });

  test("rows work in your own accordion, several open", async () => {
    render(
      <Accordion multiple>
        <ul>
          {many(2).map((found) => (
            <EditedFilesItem key={found.path} file={found} loadDiff={load} />
          ))}
        </ul>
      </Accordion>,
    );
    load.mockClear();
    await wait();
    expect(load).toHaveBeenCalledTimes(0);
    await press(rows()[0]);
    await press(rows()[1]);
    expect(load).toHaveBeenCalledTimes(2);
    expect(rows().map((row) => row.getAttribute("aria-expanded"))).toEqual([
      "true",
      "true",
    ]);
  });

  test("puts rows one heading level under its title", async () => {
    for (const [headingLevel, title] of [
      [undefined, 3],
      [2, 2],
      [5, 5],
    ] as const) {
      const { unmount } = render(card([file()], { headingLevel }));
      await wait();
      expect(
        screen.getAllByRole("heading").map((found) => found.tagName),
      ).toEqual([`H${title}`, `H${title + 1}`]);
      unmount();
    }
    const { unmount } = render(
      <Accordion>
        <ul>
          <EditedFilesItem file={file()} loadDiff={load} />
        </ul>
      </Accordion>,
    );
    await wait();
    expect(screen.getByRole("heading").tagName).toBe("H3");
    unmount();
  });

  test("shows the full path in an open row for touch screens", async () => {
    const { container } = render(
      card([file({ previousPath: "old/a.ts", op: "renamed" })]),
    );
    await press();
    const line = container.querySelector(
      "[data-slot=edited-file-full-path]",
    ) as HTMLElement;
    expect(line.textContent).toBe("−From old/a.ts+To src/a.ts");
    expect(line.className).toContain("pointer-coarse:block");
  });

  test("the arrow keys scroll the code from the diff box", async () => {
    render(card([file()]));
    await press();
    const box = screen.getByRole("group", { name: "What changed in a.ts" });
    const host = document.createElement("diffs-container");
    const code = document.createElement("code");
    code.setAttribute("data-code", "");
    box.append(host);
    (host.shadowRoot ?? host.attachShadow({ mode: "open" })).append(code);
    fireEvent.keyDown(box, { key: "ArrowRight" });
    expect(code.scrollLeft).toBe(40);
    fireEvent.keyDown(box, { key: "ArrowLeft" });
    expect(code.scrollLeft).toBe(0);
    host.remove();
  });

  test("draws nothing without files", () => {
    expect(render(card([])).container.textContent).toBe("");
  });

  test("shows three rows, then all, and moves focus to the first new one", async () => {
    for (const count of [3, 4, 50]) {
      const { unmount } = render(card(many(count)));
      await wait();
      expect(rows()).toHaveLength(3);
      if (count === 3) {
        expect(screen.queryByText(/Show/)).toBeNull();
      } else {
        await press(
          screen.getByRole("button", {
            name: `Show ${count - 3} more ${count === 4 ? "file" : "files"}`,
          }),
        );
        expect(rows()).toHaveLength(count);
        expect(document.activeElement).toBe(rows()[3] as HTMLElement);
      }
      unmount();
    }
  });

  test("totals two or more files, and only when all are counted", async () => {
    const total = async (files: EditedFile[]) => {
      const { container, unmount } = render(card(files));
      await wait();
      const found = container.querySelector(
        "[data-slot=frame-header] [data-slot=change-counts]",
      )?.textContent;
      unmount();
      return found;
    };
    expect(await total(many(2))).toBe("+6 −4");
    expect(await total(many(1))).toBeUndefined();
    expect(
      await total([file(), file({ path: "b", added: null, removed: null })]),
    ).toBeUndefined();
  });

  test("a total of 10,000 or more is shortened, never rounded up", async () => {
    const header = async (added: number, removed: number) => {
      const { container, unmount } = render(
        card([
          file({ added, removed }),
          file({ path: "b", added: 0, removed: 0 }),
        ]),
      );
      await wait();
      const box = container.querySelector("[data-slot=frame-header]");
      const found = [
        box?.querySelector("[data-slot=change-counts]")?.textContent,
        box?.querySelector("span.sr-only")?.textContent,
        container.querySelector("li [data-slot=change-counts]")?.textContent,
      ];
      unmount();
      return found;
    };
    expect(await header(9999, 10_000)).toEqual([
      "+9999 −10K",
      "Lines added: 9999, removed: 10000",
      "+9999 −10000",
    ]);
    expect((await header(12_999, 128_400))[0]).toBe("+12K −128K");
    expect((await header(999_999, 1_290_000))[0]).toBe("+999K −1.2M");
  });

  test("a shortened total has the full one in a tooltip, and no tab stop", async () => {
    const total = async (added: number, removed: number) => {
      const view = render(
        card([
          file({ added, removed }),
          file({ path: "b", added: 0, removed: 0 }),
        ]),
      );
      await wait();
      const header = view.container.querySelector(
        "[data-slot=frame-header]",
      ) as HTMLElement;
      const shown = header.querySelector(
        "[data-slot=change-counts]",
      )?.parentElement;
      return { header, shown: shown as HTMLElement, unmount: view.unmount };
    };
    const plain = await total(9999, 12);
    expect(plain.shown.getAttributeNames()).toEqual(["aria-hidden"]);
    plain.unmount();

    const { header, shown } = await total(12_999, 0);
    expect(header.querySelector("[tabindex], button, a")).toBeNull();
    expect(shown.getAttribute("aria-hidden")).toBe("true");
    await act(async () => {
      fireEvent.pointerEnter(shown, { pointerType: "mouse" });
      fireEvent.mouseEnter(shown);
      fireEvent.mouseMove(shown);
    });
    await act(() => new Promise((done) => setTimeout(done, 700)));
    const tip = document.querySelector("[data-slot=edited-files-total]");
    expect(tip?.textContent).toBe("+12999");
    expect(tip?.getAttribute("aria-hidden")).toBe("true");
  });

  test("a row's name says all it shows", async () => {
    render(
      card(
        [
          file({ op: "added", added: 1, removed: 0 }),
          file({ path: "b.ts", previousPath: "c.ts", op: "renamed" }),
          file({ path: "d.ts", op: "deleted", added: null, removed: null }),
          file({ path: "e.ts", busy: true, added: 0, removed: 0 }),
        ],
        { initialCount: 4 },
      ),
    );
    await wait();
    expect(rows().map((row) => row.getAttribute("aria-label"))).toEqual([
      "What changed in src/a.ts, new file, 1 line added",
      "What changed in b.ts, renamed from c.ts, 3 lines added, 2 lines removed",
      "What changed in d.ts, deleted",
      "What changed in e.ts, being edited now",
    ]);
    expect(rows().map((row) => row.textContent)).toEqual([
      "a.tsNewsrc+1",
      "c.tsb.tsRenamed+3 −2",
      "d.tsDeleted",
      "e.ts",
    ]);
    expect(rows()[3]?.querySelector("[data-slot=spinner]")).not.toBeNull();
    expect(screen.queryByRole("status")).toBeNull();
  });

  const row = async (over: Partial<EditedFile>) => {
    const view = render(card([file(over)]));
    await wait();
    const found = rows()[0] as HTMLElement;
    const all = (selector: string) =>
      [...found.querySelectorAll<HTMLElement>(selector)].map(
        (part) => part.textContent,
      );
    return {
      ...view,
      button: found,
      text: found.textContent,
      labels: all("[data-slot=edited-file-label]"),
      old: all("[data-slot=edited-file-old-name]"),
      folders: all("[data-clip][dir=rtl]"),
      arrows: found.querySelectorAll("[data-slot=edited-file-arrow]"),
    };
  };

  test("draws each kind of row", async () => {
    for (const [over, labels, old, folders] of [
      [{}, [], [], ["src"]],
      [{ op: "added" }, ["New"], [], ["src"]],
      [{ op: "deleted" }, ["Deleted"], [], ["src"]],
      [{ op: "renamed" }, ["Renamed"], [], ["src"]],
      [
        { op: "renamed", previousPath: "src/b.ts" },
        ["Renamed"],
        ["b.ts"],
        ["src"],
      ],
      [
        { op: "renamed", previousPath: "lib/b.ts" },
        ["Renamed"],
        ["b.ts"],
        ["src"],
      ],
      [{ op: "renamed", previousPath: "lib/a.ts" }, [], [], ["lib", "src"]],
      [{ op: "renamed", previousPath: "a.ts" }, [], [], ["./", "src"]],
      [
        { op: "renamed", path: "a.ts", previousPath: "lib/a.ts" },
        [],
        [],
        ["lib", "./"],
      ],
    ] as const) {
      const found = await row(over);
      expect([found.labels, found.old, found.folders]).toEqual([
        [...labels],
        [...old],
        [...folders],
      ]);
      expect(found.arrows).toHaveLength(
        old.length || folders.length > 1 ? 1 : 0,
      );
      for (const part of found.button.querySelectorAll(
        "[data-slot=edited-file-label], [data-slot=edited-file-arrow]",
      ))
        expect(part.getAttribute("aria-hidden")).toBe("true");
      // A renamed file's label is there only where its old name is not.
      if (old.length)
        expect(
          found.button.querySelector("[data-slot=edited-file-label]")
            ?.className,
        ).toMatch(/hidden .*@max-\[24rem\]\/edited-file:block/);
      found.unmount();
    }
  });

  test("shows a tooltip only for a rename or cut-off text", async () => {
    const tip = () => document.querySelector("[data-slot=edited-file-path]");
    const focus = async (over: Partial<EditedFile>, widths = [100, 100]) => {
      const found = await row(over);
      for (const part of found.button.querySelectorAll("[data-clip]")) {
        Object.defineProperty(part, "clientWidth", { value: widths[0] });
        Object.defineProperty(part, "scrollWidth", { value: widths[1] });
      }
      // Base UI opens at once for keyboard focus only.
      fireEvent.keyDown(document.body, { key: "Tab" });
      await act(async () => found.button.focus());
      await wait();
      const text = tip()?.textContent ?? null;
      found.unmount();
      return text;
    };
    expect(await focus({})).toBeNull();
    expect(await focus({ path: "a.ts" })).toBeNull();
    expect(await focus({}, [50, 100])).toBe("src/a.ts");
    expect(await focus({}, [0, 0])).toBe("src/a.ts");
    expect(await focus({ op: "renamed" })).toBeNull();
    expect(await focus({ op: "renamed", previousPath: "src/old.ts" })).toBe(
      "−From src/old.ts+To src/a.ts",
    );
  });

  test("lights only the parts of a path that changed", () => {
    for (const [from, to, before, after] of [
      ["src/old-name.ts", "src/new-name.ts", ["old"], ["new"]],
      ["src/theme.ts", "src/lib/theme.ts", [], ["lib/"]],
      ["src/lib/theme.ts", "src/theme.ts", ["lib/"], []],
      ["useTheme.ts", "useColorTheme.ts", [], ["Color"]],
      ["XMLParser.ts", "XMLReader.ts", ["Parser"], ["Reader"]],
      ["a.md", "b.ts", ["a.md"], ["b.ts"]],
      ["lib/old-a.ts", "src/new-a.ts", ["lib/old"], ["src/new"]],
      ["a.ts", "src/a.ts", [], ["src/"]],
      ["src/a.ts", "a.ts", ["src/"], []],
      ["/etc/a.conf", "etc/a.conf", ["/"], []],
      ["tệp-cũ.ts", "tệp-mới.ts", ["cũ"], ["mới"]],
    ] as const) {
      const sides = diffPaths(from, to);
      expect(sides.map((side) => side.map((p) => p.text).join(""))).toEqual([
        from,
        to,
      ]);
      expect(
        sides.map((side) => side.filter((p) => p.changed).map((p) => p.text)),
      ).toEqual([[...before], [...after]]);
    }
  });

  test("draws a rename as two signed lines, and one path as one", async () => {
    const draw = async (over: Partial<EditedFile>) => {
      const view = render(card([file(over)]));
      await press();
      const line = view.container.querySelector(
        "[data-slot=edited-file-full-path]",
      ) as HTMLElement;
      const found = {
        lines: line.querySelectorAll("[data-slot=edited-file-path-line]")
          .length,
        lit: [...line.querySelectorAll("[data-changed]")].map(
          (part) => part.textContent,
        ),
        signs: [...line.querySelectorAll("[aria-hidden=true]")].map(
          (part) => part.textContent,
        ),
        text: line.textContent,
        ltr: line.querySelectorAll("bdi[dir=ltr]").length,
      };
      view.unmount();
      return found;
    };
    expect(await draw({ op: "renamed", previousPath: "src/b.ts" })).toEqual({
      lines: 2,
      lit: ["b", "a"],
      signs: ["−", "+"],
      text: "−From src/b.ts+To src/a.ts",
      ltr: 2,
    });
    expect(await draw({})).toEqual({
      lines: 0,
      lit: [],
      signs: [],
      text: "src/a.ts",
      ltr: 1,
    });
  });

  test("reads a diff only for an open row, and again after a change", async () => {
    load.mockClear();
    const { rerender } = render(card([file({ rev: 1 })]));
    await wait();
    expect(load).toHaveBeenCalledTimes(0);
    await press();
    expect(rows()[0]?.getAttribute("aria-expanded")).toBe("true");
    expect(load).toHaveBeenCalledTimes(1);
    rerender(card([file({ rev: 1 })]));
    await wait();
    expect(load).toHaveBeenCalledTimes(1);
    rerender(card([file({ rev: 2 })]));
    await wait();
    expect(load).toHaveBeenCalledTimes(2);
    await press();
    await press();
    expect(load).toHaveBeenCalledTimes(3);
  });

  test("without rev, new counts read again", async () => {
    load.mockClear();
    const { rerender } = render(card([file()]));
    await press();
    rerender(card([file({ added: 4 })]));
    await wait();
    expect(load).toHaveBeenCalledTimes(2);
  });

  test("drops an answer that a newer one overtook", async () => {
    const answers: ((value: EditedFileDiff) => void)[] = [];
    const slow = () =>
      new Promise<EditedFileDiff>((resolve) => answers.push(resolve));
    const { rerender } = render(card([file({ rev: 1 })], { loadDiff: slow }));
    await press();
    rerender(card([file({ rev: 2 })], { loadDiff: slow }));
    await wait();
    await act(async () => answers[1]?.(diff({ cut: true })));
    await act(async () => answers[0]?.(diff({ partial: true })));
    await wait();
    expect(screen.getByText("Long diff. Showing the start.")).toBeDefined();
  });

  const announced = () =>
    document.querySelector("[data-slot=edited-file-status]")?.textContent;
  const retryButton = () =>
    screen.queryByRole("button", { name: /^Try again/ }) as HTMLElement;
  const slowLoad = () => {
    const answers: {
      resolve: (value: EditedFileDiff) => void;
      reject: (error: Error) => void;
    }[] = [];
    const loadDiff = () =>
      new Promise<EditedFileDiff>((resolve, reject) =>
        answers.push({ resolve, reject }),
      );
    const settle = async (run: () => void) => {
      await act(async () => run());
      await wait();
    };
    return { answers, loadDiff, settle };
  };

  test("Try again keeps the strip, and says so again when it fails", async () => {
    const { answers, loadDiff, settle } = slowLoad();
    render(card([file()], { loadDiff }));
    await press();
    await settle(() => answers[0]?.reject(new Error("no")));
    expect(announced()).toBe("Couldn’t load this diff.");
    const button = retryButton();
    await act(async () => button.focus());

    await press(button);
    expect(answers).toHaveLength(2);
    expect(retryButton()).toBe(button);
    expect(
      screen.getByRole("button", { name: "Try again a.ts" }),
    ).toBeDefined();
    expect(button.getAttribute("aria-busy")).toBe("true");
    expect(button.getAttribute("aria-disabled")).toBe("true");
    expect(document.activeElement).toBe(button);
    expect(screen.queryByRole("status")).toBeNull();
    expect(announced()).toBe("");
    await press(button);
    expect(answers).toHaveLength(2);

    await settle(() => answers[1]?.reject(new Error("no")));
    expect(announced()).toBe("Couldn’t load this diff.");
    expect(button.getAttribute("aria-busy")).toBeNull();
    expect(document.activeElement).toBe(button);
  });

  test("hands focus on from Try again only if it is still there", async () => {
    for (const [patch, moved] of [
      [PATCH, false],
      ["", false],
      [PATCH, true],
    ] as const) {
      const { answers, loadDiff, settle } = slowLoad();
      const { unmount } = render(card([file()], { loadDiff }));
      await press();
      await settle(() => answers[0]?.reject(new Error("no")));
      await act(async () => retryButton().focus());
      await press(retryButton());
      if (moved) await act(async () => (rows()[0] as HTMLElement).focus());
      await settle(() => answers[1]?.resolve(diff({ patch })));
      expect(retryButton()).toBeNull();
      expect(announced()).toBe("");
      expect(document.activeElement).toBe(
        moved
          ? (rows()[0] as HTMLElement)
          : patch
            ? screen.getByRole("group", { name: "What changed in a.ts" })
            : screen.getByText("No lines changed."),
      );
      unmount();
    }
  });

  test("drops a retry that a new version overtook", async () => {
    const { answers, loadDiff, settle } = slowLoad();
    const { rerender } = render(card([file({ rev: 1 })], { loadDiff }));
    await press();
    await settle(() => answers[0]?.reject(new Error("no")));
    await press(retryButton());
    rerender(card([file({ rev: 2 })], { loadDiff }));
    await wait();
    await settle(() => answers[1]?.resolve(diff({ cut: true })));
    expect(screen.queryByText(/Long diff/)).toBeNull();
    await settle(() => answers[2]?.resolve(diff()));
    expect(retryButton()).toBeNull();
    expect(screen.queryByText(/Long diff/)).toBeNull();
  });

  test("puts actions in the corner of a diff, or after the note", async () => {
    const open = async (
      read: Partial<EditedFileDiff>,
      action: ReactNode = <button type="button">Act</button>,
    ) => {
      const view = render(
        card([file()], {
          loadDiff: async () => diff(read),
          renderActions: () => action,
        }),
      );
      await press();
      const corner = view.container.querySelector(
        "[data-slot=edited-file-actions]",
      );
      const strips = [
        ...view.container.querySelectorAll("[data-slot=edited-file-strip]"),
      ].map((strip) => strip.textContent);
      const box = screen.queryByRole("group", {
        name: "What changed in a.ts",
      });
      const found = {
        corner: corner?.textContent ?? null,
        beforeBox: corner ? corner.nextElementSibling === box : null,
        strips,
      };
      view.unmount();
      return found;
    };
    expect(await open({})).toEqual({
      corner: "Act",
      beforeBox: true,
      strips: [],
    });
    expect(await open({ cut: true })).toEqual({
      corner: "Act",
      beforeBox: true,
      strips: ["Long diff. Showing the start."],
    });
    expect(await open({ patch: "" })).toEqual({
      corner: null,
      beforeBox: null,
      strips: ["No lines changed.Act"],
    });
    for (const nothing of [null, "", false, true, []]) {
      expect((await open({}, nothing)).corner).toBeNull();
      expect((await open({ patch: "" }, nothing)).strips).toEqual([
        "No lines changed.",
      ]);
    }
  });

  test("keeps the old diff and says so when a re-read fails", async () => {
    const answers: {
      resolve: (value: EditedFileDiff) => void;
      reject: (error: Error) => void;
    }[] = [];
    const slow = () =>
      new Promise<EditedFileDiff>((resolve, reject) =>
        answers.push({ resolve, reject }),
      );
    const show = (rev: number) =>
      card([file({ rev })], {
        loadDiff: slow,
        renderActions: () => <button type="button">Open file</button>,
      });
    const settle = async (run: () => void) => {
      await act(async () => run());
      await wait();
    };
    const stale = () =>
      screen.queryByText(
        "Couldn’t load the latest change. This is the earlier version.",
        { selector: "p" },
      );
    const kept = () => {
      expect(
        screen.getByRole("group", { name: "What changed in a.ts" }),
      ).toBeDefined();
      expect(screen.getByText(/Long diff/)).toBeDefined();
      expect(screen.getByRole("button", { name: "Open file" })).toBeDefined();
    };

    const { rerender } = render(show(1));
    await press();
    await settle(() => answers[0]?.resolve(diff({ cut: true })));
    expect(stale()).toBeNull();

    rerender(show(2));
    await wait();
    await settle(() => answers[1]?.reject(new Error("no")));
    kept();
    expect(announced()).toBe(
      "Couldn’t load the latest change. This is the earlier version.",
    );
    expect(screen.queryByRole("alert")).toBeNull();

    rerender(show(3));
    await wait();
    await settle(() => answers[2]?.resolve(diff({ patch: "not a patch" })));
    kept();
    expect(stale()).not.toBeNull();

    rerender(show(4));
    await wait();
    await settle(() => answers[3]?.resolve(diff({ partial: true })));
    expect(stale()).toBeNull();
    expect(screen.getByText(/Only part/)).toBeDefined();

    // A failure that a newer answer overtook says nothing.
    rerender(show(5));
    await wait();
    rerender(show(6));
    await wait();
    await settle(() => answers[5]?.resolve(diff()));
    await settle(() => answers[4]?.reject(new Error("late")));
    expect(stale()).toBeNull();
  });

  test("keeps the placeholder while loadDiff is null", async () => {
    const { rerender } = render(card([file()], { loadDiff: null }));
    await press();
    const skeleton = () =>
      document.querySelector("[data-slot=edited-file-skeleton]");
    expect(skeleton()?.getAttribute("aria-hidden")).toBe("true");
    expect(announced()).toBe("Reading what changed in a.ts");
    rerender(card([file()]));
    await wait();
    expect(skeleton()).toBeNull();
    expect(announced()).toBe("");
  });

  test("says when a diff cannot be read", async () => {
    for (const loadDiff of [
      async () => {
        throw new Error("no");
      },
      () => {
        throw new Error("no");
      },
      async () => diff({ patch: "not a patch" }),
    ]) {
      const { unmount } = render(card([file()], { loadDiff }));
      await press();
      expect(announced()).toBe("Couldn’t load this diff.");
      expect(retryButton()).not.toBeNull();
      unmount();
    }
  });

  test("says what the diff does not show", async () => {
    for (const [over, op, note, drawn] of [
      [{}, "modified", null, true],
      [{ cut: true }, "modified", "Long diff. Showing the start.", true],
      [
        { partial: true },
        "modified",
        "Only part of this change was saved.",
        true,
      ],
      [
        { partial: true, patch: "" },
        "modified",
        "This change wasn’t saved.",
        false,
      ],
      [{ patch: "" }, "renamed", "Renamed. No lines changed.", false],
      [{ patch: "" }, "modified", "No lines changed.", false],
    ] as const) {
      const { container, unmount } = render(
        card([file({ op })], { loadDiff: async () => diff(over) }),
      );
      await press();
      expect(container.querySelector("p")?.textContent ?? null).toBe(note);
      const box = screen.queryByRole("group", {
        name: "What changed in a.ts",
      });
      expect(box !== null).toBe(drawn);
      if (box) expect(box.tabIndex).toBe(0);
      unmount();
    }
  });

  test("hands the viewer the color mode and the line numbers", async () => {
    render(
      card([file()], {
        loadDiff: async () => diff({ numbered: false }),
        colorMode: "dark",
      }),
    );
    await press();
    expect(seen.at(-1)).toMatchObject({
      themeType: "dark",
      disableLineNumbers: true,
    });
  });

  test("follows the app’s dark variant unless told a color mode", async () => {
    for (const [colorMode, themeType, followsApp] of [
      [undefined, "light", true],
      ["light", "light", false],
      ["dark", "dark", false],
      ["system", "system", false],
    ] as const) {
      const { container, unmount } = render(card([file()], { colorMode }));
      await press();
      expect(seen.at(-1)?.themeType).toBe(themeType);
      const host = container.querySelector("pre") as HTMLElement;
      expect(host.classList.contains("scheme-light")).toBe(followsApp);
      expect(host.classList.contains("dark:scheme-dark")).toBe(followsApp);
      // In the page's CSS a build may rewrite light-dark(), so it goes inside.
      expect(host.className).not.toContain("light-dark(");
      for (const side of ["addition", "deletion"])
        expect(seen.at(-1)?.unsafeCSS).toContain(
          `--diffs-fg-number-${side}-override:light-dark(`,
        );
      unmount();
    }
  });

  test("its theme CSS asks the device only for “system”", async () => {
    render(card([file()]));
    await press();
    const theme = { light: "phake-diff-light", dark: "phake-diff-dark" };
    const highlighter = await getSharedHighlighter({
      themes: Object.values(theme),
      langs: [],
    });
    const styles = getHighlighterThemeStyles({ theme, highlighter });
    const followed = wrapThemeCSS(styles, "light");
    expect(followed).not.toContain("prefers-color-scheme");
    expect(followed).toContain("color-scheme: light;");
    expect(wrapThemeCSS(styles, "system")).toContain("prefers-color-scheme");
    // One set of token font styles serves both, so neither theme may differ.
    const fonts = async (name: string) =>
      (await resolveTheme(name, "shiki-js")).textmate?.settings
        ?.filter((entry) => entry.settings?.fontStyle !== undefined)
        .map((entry) => [entry.scope, entry.settings.fontStyle]);
    expect(await fonts(theme.dark)).toEqual(await fonts(theme.light));
  });

  test("gives the actions the file and its diff", async () => {
    render(
      card([file()], {
        renderActions: (found, read) => (
          <button type="button">
            {found.path} {read.patch.length}
          </button>
        ),
      }),
    );
    await press();
    expect(
      screen.getByRole("button", { name: `src/a.ts ${PATCH.length}` }),
    ).toBeDefined();
  });

  test("draws the diff with signs, the code font and the theme's colors", async () => {
    for (const colorMode of [undefined, "dark"] as const) {
      const { container, unmount } = render(card([file()], { colorMode }));
      await press();
      expect(seen.at(-1)).toMatchObject({ diffIndicators: "classic" });
      const host = container.querySelector("pre") as HTMLElement;
      expect(host.classList.contains("font-mono")).toBe(true);
      expect(host.className.includes("[--diffs-bg:var(--background)]")).toBe(
        !colorMode,
      );
      const box = screen.getByRole("group", { name: "What changed in a.ts" });
      expect(box.tabIndex).toBe(0);
      expect(box.nextElementSibling?.getAttribute("data-slot")).toBe(
        "edited-file-focus",
      );
      unmount();
    }
  });

  test("its diff themes keep code at 4.5:1 or more", async () => {
    render(card([file()]));
    await press();
    const luminance = (hex: string) =>
      [0.2126, 0.7152, 0.0722].reduce((sum, weight, i) => {
        const c = Number.parseInt(hex.slice(1 + i * 2, 3 + i * 2), 16) / 255;
        return (
          sum +
          weight * (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
        );
      }, 0);
    const ratio = (a: string, b: string) => {
      const [low = 0, high = 0] = [luminance(a), luminance(b)].sort(
        (x, y) => x - y,
      );
      return (high + 0.05) / (low + 0.05);
    };
    // The diff sits on the theme's background; phake-theme's are grays.
    const gray = (oklch = "") => {
      const linear = Number(/oklch\(([\d.]+)/.exec(oklch)?.[1]) ** 3;
      const byte = Math.round(
        255 *
          (linear <= 0.0031308
            ? 12.92 * linear
            : 1.055 * linear ** (1 / 2.4) - 0.055),
      );
      return `#${byte.toString(16).padStart(2, "0").repeat(3)}`;
    };
    const themeVars = registry.items.find((item) => item.name === "phake-theme")
      ?.cssVars as unknown as Record<string, Record<string, string>>;
    expect(gray(themeVars.light?.background)).toBe("#ffffff");
    expect(gray(themeVars.dark?.background)).toBe("#0a0a0a");
    // The +/− signs and the changed line numbers, on those lines.
    const css = (seen.at(-1)?.unsafeCSS ?? "").toLowerCase();
    for (const [side, lines] of [
      ["addition", ["#e6f8f2", "#082e21"]],
      ["deletion", ["#ffe9ee", "#3b0e19"]],
    ] as const) {
      const [, light = "", dark = ""] =
        new RegExp(
          `--diffs-fg-number-${side}-override:light-dark\\((#\\w+),(#\\w+)`,
        ).exec(css) ?? [];
      expect(ratio(light, lines[0])).toBeGreaterThanOrEqual(4.5);
      expect(ratio(dark, lines[1])).toBeGreaterThanOrEqual(4.5);
    }
    // Rose and emerald 500, mixed as the row's labels are.
    for (const [side, color] of [
      ["addition", "#00bc7d"],
      ["deletion", "#ff2056"],
    ]) {
      const base = `var(--diffs-${side}-base)`;
      const mix = (share: number) =>
        `color-mix(in srgb,${base} ${share}%,var(--diffs-bg))`;
      expect(css).toContain(`--diffs-${side}-color-override:${color}`);
      expect(css).toContain(`light-dark(${mix(10)},${mix(20)})`);
    }
    // Changed lines, then changed words: the viewer lays 15% or 20% over them.
    for (const [name, backgrounds] of [
      ["light", ["#ffffff", "#e6f8f2", "#ffe9ee", "#c3efe0", "#ffcbd7"]],
      ["dark", ["#0a0a0a", "#082e21", "#3b0e19", "#064a33", "#621225"]],
    ] as const) {
      const theme = await resolveTheme(`phake-diff-${name}`, "shiki-js");
      const { settings = [], colorReplacements = {} } = theme.textmate ?? {};
      expect(settings.length).toBeGreaterThan(10);
      for (const { settings: style } of settings) {
        const color = style?.foreground?.toLowerCase();
        if (!color) continue;
        const shown = colorReplacements[color] ?? color;
        for (const background of backgrounds)
          expect(ratio(shown, background)).toBeGreaterThanOrEqual(4.49);
      }
    }
  });
});

describe("FileTypeIcon's sprite", () => {
  test("importing and rendering on a server touch no page", () => {
    const run = Bun.spawnSync([
      "bun",
      "-e",
      `const { renderToString } = await import("react-dom/server");
      const { createElement } = await import("react");
      const { FileTypeIcon } = await import("./src/registry/ui/edited-files.tsx");
      if (typeof document !== "undefined") throw new Error("has a DOM");
      console.log(renderToString(createElement(FileTypeIcon, { path: "a.ts" })));`,
    ]);
    expect(run.stderr.toString()).toBe("");
    // The box is there at its size; the drawing comes after hydration.
    expect(run.stdout.toString()).toContain("size-4");
    expect(run.stdout.toString()).not.toContain("<use");
  });

  test("goes into a shadow root that holds the card", async () => {
    const host = document.createElement("div");
    document.body.append(host);
    const shadow = host.attachShadow({ mode: "open" });
    const container = document.createElement("div");
    shadow.append(container);
    const { unmount } = render(card([file()]), { container });
    await wait();
    expect(shadow.querySelector("#file-type-icon-sprite")).not.toBeNull();
    unmount();
    host.remove();
  });

  test("is added once, after hydration, with no mismatch", async () => {
    document.getElementById("file-type-icon-sprite")?.remove();
    const ui = (
      <>
        {card([file()])}
        {card([file({ path: "b.tsx" })])}
      </>
    );
    const host = document.createElement("div");
    host.innerHTML = renderToString(ui);
    document.body.append(host);
    expect(sprites()).toBe(0);
    const errors: unknown[] = [];
    const root = await act(async () =>
      hydrateRoot(host, ui, {
        onRecoverableError: (error) => errors.push(error),
      }),
    );
    await wait();
    expect(errors).toEqual([]);
    expect(sprites()).toBe(1);
    expect(host.querySelectorAll("use")).toHaveLength(2);
    for (const use of host.querySelectorAll("use"))
      expect(
        document.querySelector(use.getAttribute("href") as string),
      ).not.toBeNull();
    act(() => root.unmount());
    host.remove();
  });
});
