import { expect, test } from "bun:test";
import {
  createMemoryHistory,
  createRootRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { FixList } from "#/components/site/fix-list";
import { fixes } from "#/content/fixes";

const list = fixes["theme-toggle"] ?? [];

async function load() {
  const router = createRouter({
    routeTree: createRootRoute({ component: () => <FixList fixes={list} /> }),
    history: createMemoryHistory(),
  });
  await act(() => router.load());
  return <RouterProvider router={router} />;
}

test("each problem is a closed row of its own, with its fix inside", async () => {
  render(await load());
  for (const { id, title, about } of list) {
    const row = document.getElementById(id) as HTMLElement;
    const button = screen.getByRole("button", { name: title });
    expect(row.contains(button)).toBe(true);
    expect(button.parentElement?.tagName).toBe("H3");
    expect(button.getAttribute("aria-expanded")).toBe("false");
    const panel = row.querySelector("[data-fix-panel]");
    expect(panel?.getAttribute("hidden")).toBe("until-found");
    expect(panel?.textContent).toBe(about.replaceAll("`", ""));
  }
});

test("several rows can be open", async () => {
  render(await load());
  for (const { title } of list)
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: title }));
    });
  for (const { title } of list)
    expect(
      screen.getByRole("button", { name: title }).getAttribute("aria-expanded"),
    ).toBe("true");
});

test("the server sends every text, for a reader without scripts", async () => {
  const page = document.createElement("div");
  page.innerHTML = renderToString(await load());
  const panels = page.querySelectorAll("[data-fix-panel]");
  expect([...panels].map((panel) => panel.textContent)).toEqual(
    list.map(({ about }) => about.replaceAll("`", "")),
  );
  // Closed until the page comes alive: nothing flashes open.
  for (const panel of panels) expect(panel.hasAttribute("hidden")).toBe(true);
});
