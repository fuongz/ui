import { describe, expect, test } from "bun:test";
import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import {
  Frame,
  FrameDescription,
  FrameFooter,
  FrameHeader,
  FramePanel,
  FrameTitle,
} from "@/registry/ui/frame";

const slot = (name: string) =>
  [...document.querySelectorAll(`[data-slot="${name}"]`)] as HTMLElement[];

describe("Frame", () => {
  test("its parts are plain elements, each with its slot", () => {
    render(
      <Frame>
        <FrameHeader>
          <FrameTitle>Title</FrameTitle>
          <FrameDescription>About</FrameDescription>
        </FrameHeader>
        <FramePanel>One</FramePanel>
        <FramePanel>Two</FramePanel>
        <FrameFooter>Foot</FrameFooter>
      </Frame>,
    );
    expect(
      [
        "frame",
        "frame-header",
        "frame-title",
        "frame-description",
        "frame-panel",
        "frame-footer",
      ].map((name) => slot(name).map((el) => el.tagName)),
    ).toEqual([["DIV"], ["DIV"], ["DIV"], ["P"], ["DIV", "DIV"], ["DIV"]]);
  });

  test("render changes the element, and attributes and refs reach it", () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <Frame
        render={<section />}
        ref={ref}
        id="box"
        tabIndex={-1}
        aria-labelledby="name"
        data-frame="x"
      >
        <FrameHeader>
          <FrameTitle render={<h2 id="name">Named</h2>} />
        </FrameHeader>
        <FramePanel render={<ul />}>
          <li>Row</li>
        </FramePanel>
      </Frame>,
    );
    const box = screen.getByRole("region", { name: "Named" });
    expect(box).toBe(ref.current as HTMLElement);
    expect([box.id, box.tabIndex, box.dataset.frame]).toEqual(["box", -1, "x"]);
    expect(screen.getByRole("heading", { level: 2 }).textContent).toBe("Named");
    expect(slot("frame-panel")[0]?.tagName).toBe("UL");
  });

  test("the panel's corners sit inside the shell's, never below zero", () => {
    render(
      <Frame>
        <FramePanel />
      </Frame>,
    );
    expect(slot("frame")[0]?.className).toContain(
      "[--frame-radius:calc(var(--radius)*1.6)]",
    );
    expect(slot("frame-panel")[0]?.className).toContain("rounded-[max(0px,");
  });

  test("header and footer padding follows the text direction", () => {
    render(
      <Frame>
        <FrameHeader className="ps-1">Head</FrameHeader>
        <FrameFooter className="px-3">Foot</FrameFooter>
      </Frame>,
    );
    const names = (name: string) => [...(slot(name)[0]?.classList ?? [])];
    // A site's own value replaces the component's, rather than join it.
    expect(names("frame-header").filter((n) => /^p[se]-/.test(n))).toEqual([
      "pe-1.5",
      "ps-1",
    ]);
    expect(names("frame-footer").filter((n) => /^p[xse]-/.test(n))).toEqual([
      "px-3",
    ]);
  });

  test("className wins over the component's", () => {
    render(
      <Frame className="bg-background">
        <FramePanel className="p-0" />
      </Frame>,
    );
    expect(slot("frame")[0]?.classList.contains("bg-muted")).toBe(false);
    expect(slot("frame-panel")[0]?.classList.contains("p-3")).toBe(false);
  });
});
