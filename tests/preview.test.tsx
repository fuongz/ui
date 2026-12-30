import { afterEach, describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Preview } from "#/components/site/preview";
import { demoProps, getDemo } from "#/lib/demos";
import type { Block } from "#/lib/highlighted";

const code: Block = {
  label: "x-demo.tsx",
  code: "const x = 1;\n",
  html: '<span class="line">const x = 1;</span>',
  icon: "",
};

function Page({ name }: { name: string }) {
  const Demo = getDemo(name);
  if (!Demo) throw new Error(`No demo for ${name}`);
  return (
    <Preview id="preview" title="Preview" name={name} code={code}>
      <Demo {...demoProps[name]} />
    </Preview>
  );
}

const tab = (name: string) => screen.getByRole("tab", { name });
const click = (element: Element) =>
  act(async () => void fireEvent.click(element));

// The panel of the Preview tab, shown or not.
const demoPanel = () =>
  document.getElementById(
    tab("Preview").getAttribute("aria-controls") as string,
  ) as HTMLElement;

const clipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });

afterEach(() => {
  localStorage.clear();
  document.documentElement.className = "";
  delete document.documentElement.dataset.themeMode;
});

describe("Preview", () => {
  test("starts on the demo, under a section named for it", () => {
    render(<Page name="button" />);
    expect(tab("Preview").getAttribute("aria-selected")).toBe("true");
    expect(screen.getByRole("region", { name: "Preview" }).id).toBe("preview");
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe(
      "Preview",
    );
    expect(document.querySelector("pre")).toBeNull();
    expect(screen.queryByRole("button", { name: /^Copy/ })).toBeNull();
  });

  test("the server sends the demo, not the code", () => {
    const html = renderToString(<Page name="button" />);
    expect(html).toContain("Destructive");
    expect(html).not.toContain("const x = 1;");
  });

  test("Code shows the code and copies it", async () => {
    let copied = "";
    clipboard(async (text) => {
      copied = text;
    });
    render(<Page name="button" />);
    await click(tab("Code"));
    expect(document.querySelector("pre")?.textContent).toBe("const x = 1;");
    await click(screen.getByRole("button", { name: "Copy preview code" }));
    expect(copied).toBe(code.code);
  });

  test("a failed Copy selects the code", async () => {
    clipboard(() => Promise.reject());
    render(<Page name="button" />);
    await click(tab("Code"));
    await click(screen.getByRole("button", { name: "Copy preview code" }));
    expect(window.getSelection()?.toString()).toBe("const x = 1;");
  });

  test("the demo keeps its state, out of reach while hidden", async () => {
    render(<Page name="button" />);
    const processing = screen.getByRole("button", { name: "Reject" });
    await click(processing);
    await click(tab("Code"));
    expect(processing.isConnected).toBe(true);
    // `hidden` takes all of it out of the page: nothing there takes focus.
    expect(demoPanel().hidden).toBe(true);
    expect(demoPanel().contains(processing)).toBe(true);
    expect(screen.queryByRole("button", { name: "Reject" })).toBeNull();
    await click(tab("Preview"));
    expect(demoPanel().hidden).toBe(false);
    expect(screen.getByRole("button", { name: "Reject" })).toBe(processing);
  });

  test("tabs inside the demo are their own", async () => {
    render(<Page name="tabs" />);
    await click(tab("Password"));
    expect(tab("Preview").getAttribute("aria-selected")).toBe("true");
    await act(async () => tab("Password").focus());
    await act(
      async () =>
        void fireEvent.keyDown(tab("Password"), { key: "ArrowRight" }),
    );
    expect(document.activeElement).toBe(tab("Team"));
    expect(tab("Preview").getAttribute("aria-selected")).toBe("true");
    await click(tab("Code"));
    await click(tab("Preview"));
    expect(tab("Team").getAttribute("aria-selected")).toBe("true");
  });

  test("the theme demo changes this site's theme", async () => {
    render(<Page name="theme-toggle" />);
    await click(
      screen.getAllByRole("button", { name: /^Theme/ })[0] as HTMLElement,
    );
    expect(localStorage.getItem("phake-mode")).not.toBeNull();
    expect(localStorage.getItem("theme")).toBeNull();
  });

  test("the theme demo keeps a theme of its own when given none", async () => {
    const Demo = getDemo("theme-toggle");
    if (!Demo) throw new Error("No demo");
    render(<Demo />);
    await click(
      screen.getAllByRole("button", { name: "Theme: System" })[0] as Element,
    );
    expect(localStorage.getItem("theme")).toBe("light");
    expect(document.documentElement.dataset.themeMode).toBe("light");
    expect(localStorage.getItem("phake-mode")).toBeNull();
    expect(
      screen.getAllByRole("button", { name: "Theme: Light" }),
    ).toHaveLength(2);
  });
});
