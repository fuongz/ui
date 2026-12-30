import { describe, expect, test } from "bun:test";
import Loading03Icon from "@hugeicons/core-free-icons/Loading03Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { render, screen } from "@testing-library/react";
import { Spinner } from "@/registry/ui/spinner";
import registry from "../registry.json" with { type: "json" };

const variants = ["snake", "split", "wave"] as const;
const shapes = { snake: "circle", split: "circle, circle", wave: "rect" };

describe("Spinner", () => {
  test("is a status named Loading", () => {
    render(<Spinner />);
    const spinner = screen.getByRole("status", { name: "Loading" });
    expect(spinner.tagName.toLowerCase()).toBe("svg");
    expect(spinner.getAttribute("data-slot")).toBe("spinner");
  });

  test("takes className and props", () => {
    render(<Spinner className="size-8" aria-label="Saving" id="s" />);
    const spinner = screen.getByRole("status", { name: "Saving" });
    expect(spinner.id).toBe("s");
    expect(spinner.classList.contains("size-8")).toBe(true);
    expect(spinner.classList.contains("size-4")).toBe(false);
  });

  test("draws with the text color", () => {
    const { container } = render(<Spinner />);
    expect(container.innerHTML).toContain('stroke="currentColor"');
  });

  test("without variant is the stock markup", () => {
    const stock = render(
      <HugeiconsIcon
        icon={Loading03Icon}
        strokeWidth={2}
        data-slot="spinner"
        role="status"
        aria-label="Loading"
        className="size-4 animate-spin motion-reduce:animate-none motion-reduce:*:animate-pulse motion-reduce:[&>:nth-child(n+5)]:[animation-delay:-1s]"
      />,
    ).container.innerHTML;
    expect(render(<Spinner />).container.innerHTML).toBe(stock);
    expect(render(<Spinner variant="default" />).container.innerHTML).toBe(
      stock,
    );
  });

  for (const variant of variants) {
    describe(variant, () => {
      const spinner = () => document.querySelector("svg") as SVGSVGElement;

      test("is a status named Loading, drawn with the text color", () => {
        const { container } = render(<Spinner variant={variant} />);
        const svg = screen.getByRole("status", { name: "Loading" });
        expect(svg.getAttribute("data-slot")).toBe("spinner");
        expect(svg.getAttribute("viewBox")).toBe("0 0 24 24");
        expect(svg.getAttribute("variant")).toBeNull();
        expect(svg.querySelector(shapes[variant])).toBeTruthy();
        expect(container.innerHTML).toContain("currentColor");
      });

      test("takes className and props", () => {
        render(
          <Spinner
            variant={variant}
            className="size-8"
            aria-label="Saving"
            id="s"
          />,
        );
        const svg = screen.getByRole("status", { name: "Saving" });
        expect(svg.id).toBe("s");
        expect(svg.classList.contains("size-8")).toBe(true);
        expect(svg.classList.contains("size-4")).toBe(false);
      });

      test("can be made decorative", () => {
        render(
          <Spinner
            variant={variant}
            aria-hidden="true"
            aria-label={undefined}
            role="presentation"
          />,
        );
        expect(screen.queryByRole("status")).toBeNull();
        expect(spinner().hasAttribute("aria-label")).toBe(false);
      });

      test("ships its keyframes", () => {
        const item = registry.items.find(({ name }) => name === "spinner");
        const name = `phake-spinner-${variant}`;
        expect(Object.keys(item?.css ?? {})).toContain(`@keyframes ${name}`);
        render(<Spinner variant={variant} />);
        expect(spinner().outerHTML).toContain(`animate-[${name}_`);
      });
    });
  }

  test("strokeWidth reaches the snake", () => {
    render(<Spinner variant="snake" strokeWidth={3} />);
    expect(document.querySelector("circle")?.getAttribute("stroke-width")).toBe(
      "3",
    );
  });
});
