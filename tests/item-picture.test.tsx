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
