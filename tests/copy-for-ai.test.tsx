import { describe, expect, test } from "bun:test";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { useCopyForAI } from "#/components/site/copy-for-ai";
import { t } from "#/content/en";

const markdown = "# @phake/x\n\n```sh\nbunx\n```\n";

function CopyForAI({ markdown }: { markdown: string }) {
  const { button, fallback } = useCopyForAI(markdown);
  return (
    <>
      {button}
      {fallback}
    </>
  );
}
const clipboard = (writeText: (text: string) => Promise<void>) =>
  Object.defineProperty(navigator, "clipboard", {
    configurable: true,
    value: { writeText },
  });
const button = () => screen.getByRole("button", { name: /as Markdown$/ });
const field = () => screen.queryByRole("textbox") as HTMLTextAreaElement | null;
const press = () => act(async () => void fireEvent.click(button()));

describe("Copy for AI", () => {
  test("copies the Markdown and says so", async () => {
    let copied = "";
    clipboard(async (text) => {
      copied = text;
    });
    render(<CopyForAI markdown={markdown} />);
    expect(button().textContent).toBe("Copy for AI as Markdown");
    await press();
    expect(copied).toBe(markdown);
    expect(button().textContent).toBe("Copied as Markdown");
    expect(screen.getByText("Copied as Markdown.")).toBeTruthy();
    expect(field()).toBeNull();
  });

  test("a later success takes the failure's text away", async () => {
    let fail = true;
    clipboard(async () => {
      if (fail) throw new Error("no");
    });
    render(<CopyForAI markdown={markdown} />);
    await press();
    expect(field()).not.toBeNull();
    fail = false;
    await press();
    expect(button().textContent).toBe("Copied as Markdown");
    expect(field()).toBeNull();
  });

  test("when copying fails, shows the text, selected, and says what to do", async () => {
    clipboard(() => Promise.reject());
    render(<CopyForAI markdown={markdown} />);
    await press();
    const box = field() as HTMLTextAreaElement;
    expect(box.value).toBe(markdown);
    expect(box.readOnly).toBe(true);
    expect(document.activeElement).toBe(box);
    expect([box.selectionStart, box.selectionEnd]).toEqual([
      0,
      markdown.length,
    ]);
    expect(button().textContent).toBe("Failed as Markdown");
    // Seen beside the field, and said aloud by the button.
    expect(screen.getAllByText(t.item.ai.failed).length).toBe(2);
    // The hint is the field's description.
    const hint = box.getAttribute("aria-describedby") as string;
    expect(document.getElementById(hint)?.textContent).toBe(t.item.ai.failed);
    fireEvent.click(screen.getByRole("button", { name: t.item.ai.close }));
    expect(field()).toBeNull();
    expect(document.activeElement).toBe(button());
  });
});
