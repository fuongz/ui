import { describe, expect, test } from "bun:test";
import { classNames, unknownClasses } from "../scripts/check-classes.ts";

const css = classNames(
  ".flex{display:flex}.rounded-lg{}.px-2\\.5{}.hover\\:flex:hover{}.w-\\[calc\\(100\\%-2rem\\)\\]{}",
);
const unknown = (code: string) => unknownClasses("a.tsx", code, css);

describe("classes without CSS", () => {
  test("names are read out of the CSS unescaped", () => {
    for (const name of ["px-2.5", "hover:flex", "w-[calc(100%-2rem)]"])
      expect(css.has(name)).toBe(true);
  });

  test("two names that lost their space are found", () => {
    expect(unknown('cn("flex rounded-lgpx-2.5 hover:flex")')).toEqual([
      "rounded-lgpx-2.5",
    ]);
  });

  test("text, markers and parts of a name are not", () => {
    expect(unknown('const a = "Type a command or search";')).toEqual([]);
    expect(unknown('const a = "group/row flex px-2.5";')).toEqual([]);
    // biome-ignore lint/suspicious/noTemplateCurlyInString: code to read
    expect(unknown("const a = `flex px-2.5 w-${n} rounded-lg`;")).toEqual([]);
  });
});
