import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { Notice } from "#/components/site/notice";
import { t } from "#/content/en";

const wait = () =>
  act(() => new Promise<void>((done) => setTimeout(done, 250)));
const box = (text: string) => screen.queryByText(text)?.parentElement;
const close = () => screen.queryByRole("button", { name: t.search.close });

describe("Notice", () => {
  test("keeps what it said while leaving, takes no focus, then goes", async () => {
    let closed = 0;
    const view = render(
      <Notice open onClose={() => closed++}>
        <p>First</p>
      </Notice>,
    );
    expect(box("First")?.hasAttribute("inert")).toBe(false);
    fireEvent.click(close() as HTMLElement);
    expect(closed).toBe(1);
    view.rerender(<Notice open={false}>{undefined}</Notice>);
    expect(box("First")?.hasAttribute("inert")).toBe(true);
    expect(box("First")?.classList).toContain("opacity-0");
    expect(close()).not.toBeNull();
    await wait();
    expect(screen.queryByText("First")).toBeNull();
    expect(close()).toBeNull();
  });

  test("a new one during the way out comes in as usual and stays", async () => {
    const view = render(
      <Notice open>
        <p>First</p>
      </Notice>,
    );
    const first = box("First");
    view.rerender(<Notice open={false}>{undefined}</Notice>);
    view.rerender(
      <Notice open>
        <p>Second</p>
      </Notice>,
    );
    expect(screen.queryByText("First")).toBeNull();
    expect(box("Second")).not.toBe(first);
    expect(box("Second")?.hasAttribute("inert")).toBe(false);
    expect(box("Second")?.classList).not.toContain("opacity-0");
    await wait();
    expect(box("Second")).toBeTruthy();
  });

  test("renders nothing before it is first open", () => {
    render(
      <Notice open={false}>
        <p>Unsaid</p>
      </Notice>,
    );
    expect(screen.queryByText("Unsaid")).toBeNull();
  });
});
