import { describe, expect, test } from "bun:test";
import { parseSync } from "oxc-parser";
import { isLicenseLine } from "../scripts/license-line.ts";

const line =
  "// Copyright (c) 2026 Jakub Krehel, MIT: https://example.com/LICENSE";
const imports = 'import a from "a";\nimport b from "b";';

const allowed = (code: string) => {
  const { comments, program } = parseSync("a.tsx", code);
  return comments.map((comment) => isLicenseLine(comment, code, program.body));
};

describe("copyright line", () => {
  test("is allowed after the last import and one blank line", () => {
    expect(allowed(`${imports}\n\n${line}\n\nexport {};\n`)).toEqual([true]);
  });

  test("is refused anywhere else", () => {
    for (const code of [
      `${line}\n${imports}\n`,
      `import a from "a";\n\n${line}\nimport b from "b";\n`,
      `${imports} ${line}\n`,
      `${imports}\n${line}\n`,
      `${imports}\n\n\n${line}\n`,
      `${imports}\nexport {};\n${line}\n`,
      `${line}\nexport {};\n`,
    ]) {
      expect(allowed(code)).toEqual([false]);
    }
  });

  const other = line.replace("example.com", "example.org");

  test("is not required of a file that copies nothing", () => {
    expect(allowed(`${imports}\n\nexport {};\n`)).toEqual([]);
  });

  test("is allowed once per source", () => {
    expect(allowed(`${imports}\n\n${line}\n${line}\n`)).toEqual([true, false]);
    expect(allowed(`${imports}\n\n${line}\n${other}\n`)).toEqual([true, true]);
  });

  test("of a second source is refused apart from the first", () => {
    for (const between of ["\n", "// A note\n", "export {};\n"]) {
      const code = `${imports}\n\n${line}\n${between}${other}\n`;
      expect(allowed(code).at(-1)).toBe(false);
    }
  });

  test("is refused in any other form", () => {
    for (const comment of [
      "// A note",
      `/* ${line.slice(3)} */`,
      line.replace("2026 ", ""),
      line.replace("MIT", "Proprietary"),
      line.replace(/: https.*/, ""),
      `${line} and a note`,
    ]) {
      expect(allowed(`${imports}\n\n${comment}\n`)).toEqual([false]);
    }
  });
});
