import { describe, expect, test } from "bun:test";
import { render } from "@testing-library/react";
import { ComponentGrid } from "#/components/site/component-grid";
import { ItemShowcase } from "#/components/site/item-picture";
import { t } from "#/content/en";

const focusable = "a, button, input, select, textarea, [tabindex]";
const show = (name: string) =>
  render(<ItemShowcase name={name} />).container.firstElementChild as Element;

describe("ItemShowcase", () => {
  test("a hidden showcase has nothing to focus", () => {
    for (const name of [
      "spinner",
      "kbd",
      "frame",
      "accordion",
      "command-palette",
      "edited-files",
      "select",
      "button-group",
      "popover",
      "tooltip",
      "dialog",
      "sidebar",
      "not-made-yet",
    ]) {
      const showcase = show(name);
      expect(showcase.getAttribute("aria-hidden")).toBe("true");
      expect(showcase.querySelector(focusable)).toBeNull();
    }
  });

  test("a showcase to use is not hidden and holds no link", () => {
    for (const name of ["button", "live-keys", "theme-toggle", "tabs"]) {
      const showcase = show(name);
      expect(showcase.getAttribute("aria-hidden")).toBeNull();
      expect(showcase.querySelector("a")).toBeNull();
    }
  });

  test("an item without a showcase still fills its card", () => {
    const showcase = show("not-made-yet");
    expect(showcase.querySelectorAll("span > span").length).toBe(8);
    expect(showcase.textContent).toBe("");
  });
});

describe("words that depend on the registry", () => {
  test("an empty list says where the theme is", () => {
    const { container } = render(<ComponentGrid items={[]} />);
    expect(container.textContent).toContain(t.home.emptyTitle);
    expect(container.querySelector("a")?.getAttribute("href")).toBe(
      "/items/phake-theme",
    );
    expect(container.textContent).not.toContain("above");
  });
});

describe("the form fields' showcases", () => {
  test("are hidden and hold nothing to focus", () => {
    for (const name of ["input", "input-group", "checkbox", "radio-group"]) {
      const showcase = show(name);
      expect(showcase.getAttribute("aria-hidden")).toBe("true");
      expect(showcase.querySelector(focusable)).toBeNull();
    }
  });
});

describe("menu showcases", () => {
  test("are hidden, with nothing to focus", () => {
    for (const name of ["dropdown-menu", "context-menu"]) {
      const showcase = show(name);
      expect(showcase.getAttribute("aria-hidden")).toBe("true");
      expect(showcase.querySelector(focusable)).toBeNull();
      expect(showcase.querySelector(`[data-act="${name}"]`)).not.toBeNull();
    }
  });
});

describe("the sidebar showcase", () => {
  test("marks its row by fill, edge and weight, with no bar", () => {
    const row = show("sidebar").querySelector(".font-medium") as Element;
    expect(row.textContent).toBe(t.demo.sidebar.rows[0] as string);
    expect(row.className).not.toContain("before:");
    expect(row.className).toContain("shadow-[inset_0_0_0_1px_");
    expect(row.className).toContain("forced-colors:outline");
  });
});
