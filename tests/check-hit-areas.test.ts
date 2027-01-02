import { describe, expect, test } from "bun:test";
import { shortHitAreas } from "../scripts/check-hit-areas.ts";

const found = (code: string) => shortHitAreas("a.tsx", code);

describe("hit areas under 40px", () => {
  test("the layer starts inside a Button's border", () => {
    const code = `const a = (
      <Button size="icon-xs" className="relative after:absolute after:-inset-1.5" />
    );`;
    expect(found(code)).toEqual([
      { line: 2, message: "hit area 38px high and 38px wide, under 40px" },
    ]);
    expect(found(code.replace("-inset-1.5", "-inset-[7px]"))).toEqual([]);
  });

  test("the size, and a height of its own, are read", () => {
    const button = (attributes: string) =>
      found(`const a = <Button ${attributes} />;`).length;
    const grown = 'className={cn("after:absolute after:-inset-y-[3px]", a)}';
    expect(button(grown)).toBe(0);
    expect(button(`size="sm" ${grown}`)).toBe(1);
    expect(button(`size="sm" className="h-9 after:-inset-y-[3px]"`)).toBe(0);
    // Set at run time: nothing to measure.
    expect(button(`size={size} ${grown}`)).toBe(0);
    expect(button('size="xs"')).toBe(0);
  });

  test("classes kept in a variable, and a size in braces", () => {
    const code = (size: string) =>
      found(`const wide = "after:absolute after:-inset-y-[3px]";
        const a = <Button size=${size} className={cn(wide, b)} />;`).length;
    expect(code('{"sm"}')).toBe(1);
    expect(code('"lg"')).toBe(0);
  });

  test("a table of Button sizes, and a class list with its height", () => {
    expect(found('const a = { sm: "after:-inset-y-[3px]" };')).toHaveLength(1);
    expect(found('const a = { sm: "after:-inset-y-[5px]" };')).toEqual([]);
    expect(found('const a = "h-7 after:-inset-y-1";')).toHaveLength(1);
    expect(
      found('const a = "min-h-7 after:inset-x-0 after:-inset-y-2";'),
    ).toEqual([]);
    // No height to go by, and a variant's size is not the resting one.
    expect(found('const a = "after:inset-x-0 after:-inset-y-3";')).toEqual([]);
  });
});

describe("InputGroupButton", () => {
  test("is measured at its own heights", () => {
    const button = (attributes: string) =>
      shortHitAreas("a.tsx", `const a = <InputGroupButton ${attributes} />;`)
        .length;
    const grown = 'className="after:absolute after:-inset-y-[7px]"';
    // With no size it may be 20px high: 18 + 14.
    expect(button(grown)).toBe(1);
    expect(button(`size="sm" ${grown}`)).toBe(0);
    expect(button(`size="xs" ${grown}`)).toBe(1);
    expect(button(`size="icon-sm" ${grown}`)).toBe(0);
    expect(button("")).toBe(0);
  });
});
