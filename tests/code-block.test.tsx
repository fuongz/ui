import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { CodeBlock } from "#/components/site/code-block";
import type { Block } from "#/lib/highlighted";

const block = (lines: number, word = "line"): Block => {
  const code = Array.from({ length: lines }, (_, i) => `${word} ${i + 1}`);
  return {
    label: `src/${word}.ts`,
    // A final newline does not make another line.
    code: `${code.join("\n")}\n`,
    html: code.map((l) => `<span class="line">${l}</span>`).join("\n"),
    icon: "",
  };
};

const toggle = () => screen.getByRole("button", { name: /Show/ });
const pre = () => document.querySelector("pre") as HTMLPreElement;
const closed = () => pre().classList.contains("code-closed");

const clipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });

describe("CodeBlock", () => {
  test("shows 20 lines whole, with no button", () => {
    render(<CodeBlock block={block(20)} />);
    expect(closed()).toBe(false);
    expect(screen.queryByRole("button", { name: /Show/ })).toBeNull();
  });

  test("closes 21 lines, naming their number and the file", () => {
    render(<CodeBlock block={block(21)} />);
    expect(closed()).toBe(true);
    expect(toggle().textContent).toBe("Show all 21 lines of line.ts");
    expect(toggle().getAttribute("aria-expanded")).toBe("false");
    expect(toggle().getAttribute("aria-controls")).toBe(pre().id);
    expect(pre().style.getPropertyValue("--shown")).toBe("12");
  });

  test("the server sends every line, closed", () => {
    const html = renderToString(<CodeBlock block={block(40)} />);
    expect(html).toContain("line 40</span>");
    expect(html).toContain("code-closed");
    expect(html).toContain('aria-expanded="false"');
  });

  test("opens and closes, keeping focus on the button", () => {
    render(<CodeBlock block={block(30)} />);
    const button = toggle();
    button.focus();
    fireEvent.click(button);
    expect(closed()).toBe(false);
    expect(button.getAttribute("aria-expanded")).toBe("true");
    expect(button.textContent).toBe("Show less of line.ts");
    fireEvent.click(button);
    expect(closed()).toBe(true);
    expect(toggle()).toBe(button);
    expect(document.activeElement).toBe(button);
  });

  test("starts closed again for other code, also when reused", () => {
    const { rerender } = render(<CodeBlock block={block(30)} />);
    fireEvent.click(toggle());
    rerender(<CodeBlock block={block(31, "other")} />);
    expect(closed()).toBe(true);
    rerender(<CodeBlock block={block(30)} />);
    expect(closed()).toBe(true);
  });

  test("opens when something scrolls to a hidden line", () => {
    render(<CodeBlock block={block(30)} />);
    fireEvent.scroll(pre());
    // Sideways only: still closed.
    expect(closed()).toBe(true);
    pre().scrollTop = 100;
    fireEvent.scroll(pre());
    expect(closed()).toBe(false);
  });

  test("Copy takes all the code while closed", async () => {
    let copied = "";
    clipboard(async (text) => {
      copied = text;
    });
    const code = block(30);
    render(<CodeBlock block={code} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /^Copy/ }));
    });
    expect(copied).toBe(code.code);
    expect(closed()).toBe(true);
  });

  test("a failed Copy opens the block and selects everything", async () => {
    clipboard(() => Promise.reject());
    render(<CodeBlock block={block(30)} />);
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: /^Copy/ }));
    });
    expect(closed()).toBe(false);
    expect(window.getSelection()?.toString()).toContain("line 30");
  });
});
