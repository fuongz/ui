import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { Kbd, KbdGroup } from "@/registry/ui/kbd";

describe("Kbd", () => {
  test("renders a kbd element that takes className and props", () => {
    const { container } = render(
      <Kbd className="h-8" title="Escape">
        Esc
      </Kbd>,
    );
    const key = container.querySelector("kbd");
    expect(key?.textContent).toBe("Esc");
    expect(key?.title).toBe("Escape");
    expect(key?.dataset.slot).toBe("kbd");
    expect(key?.classList.contains("h-8")).toBe(true);
    expect(key?.classList.contains("h-5")).toBe(false);
  });

  test("is raised unless flat", () => {
    const { container } = render(
      <>
        <Kbd>A</Kbd>
        <Kbd variant="flat">B</Kbd>
      </>,
    );
    const [raised, flat] = container.querySelectorAll("kbd");
    expect(raised?.classList.contains("bg-card")).toBe(true);
    expect(flat?.classList.contains("bg-muted")).toBe(true);
    expect(flat?.classList.contains("bg-card")).toBe(false);
    expect(flat?.hasAttribute("variant")).toBe(false);
  });

  test("renders as static markup on the server", () => {
    expect(renderToString(<Kbd>A</Kbd>)).not.toContain("data-held=");
  });

  test("groups keys", () => {
    const { container } = render(
      <KbdGroup className="gap-2" id="g">
        <Kbd>Ctrl</Kbd>
        <Kbd>K</Kbd>
      </KbdGroup>,
    );
    const group = container.querySelector<HTMLElement>(
      '[data-slot="kbd-group"]',
    );
    expect(group?.id).toBe("g");
    expect(group?.classList.contains("gap-2")).toBe(true);
    expect(group?.querySelectorAll('[data-slot="kbd"]')).toHaveLength(2);
  });
});
