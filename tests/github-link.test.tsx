import { describe, expect, test } from "bun:test";
import { fireEvent, render, screen } from "@testing-library/react";
import { GitHubLink } from "#/components/site/github-link";

const link = () => screen.getByRole("link");

describe("GitHubLink", () => {
  test("shows the count and names it", () => {
    render(<GitHubLink stars={4321} />);
    expect(link().getAttribute("aria-label")).toBe("GitHub, 4,321 stars");
    expect(link().textContent).toBe("GitHub4,321");
    expect(link().querySelector(".tabular-nums")?.textContent).toBe("4,321");
    expect(link().querySelectorAll("svg[aria-hidden=true]").length).toBe(2);
  });

  test("says star for one", () => {
    render(<GitHubLink stars={1} />);
    expect(link().getAttribute("aria-label")).toBe("GitHub, 1 star");
  });

  for (const [what, stars] of [
    ["0 stars", 0],
    ["no answer", null],
  ] as const) {
    test(`has a line but no number with ${what}`, () => {
      render(<GitHubLink stars={stars} />);
      expect(link().getAttribute("aria-label")).toBe("GitHub");
      expect(link().textContent).toBe("GitHub");
      expect(link().querySelector(".tabular-nums")).toBeNull();
      expect(link().querySelectorAll(".bg-border").length).toBe(1);
      expect(link().querySelectorAll("svg").length).toBe(2);
    });
  }

  test("is a link to the repository, not a button", () => {
    render(<GitHubLink stars={null} />);
    expect(link().tagName).toBe("A");
    expect(link().getAttribute("href")).toBe("https://github.com/fuongz/ui");
    for (const name of ["role", "type", "target"])
      expect(link().hasAttribute(name)).toBe(false);
    expect(screen.queryByRole("button")).toBeNull();
  });

  test("Space does not follow it", () => {
    let clicks = 0;
    render(<GitHubLink stars={null} />);
    link().addEventListener("click", (event) => {
      event.preventDefault();
      clicks++;
    });
    // Not prevented: the page may scroll, as on any link.
    expect(fireEvent.keyDown(link(), { key: " " })).toBe(true);
    fireEvent.keyUp(link(), { key: " " });
    expect(clicks).toBe(0);
  });
});
