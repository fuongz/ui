import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { CodeBlock } from "#/components/site/code-block";
import { t } from "#/content/en";
import { fixes } from "#/content/fixes";
import type { Block } from "#/lib/highlighted";
import { itemMarkdown, joinMarkdown } from "#/lib/markdown";
import { getItem } from "#/lib/registry";
import { ThemeModeScript } from "../fixes/theme-toggle/theme-mode-script";

// In a process of its own, as in highlight.test.ts: the preload's DOM replaces
// the Response that the highlighter loads with.
const build = `
  import { fixBlock } from "./scripts/highlight.ts";
  const blocks = {};
  for (const file of ["theme-provider.tsx", "theme-mode-script.tsx"])
    blocks[file] = await fixBlock("theme-toggle", file);
  console.log(JSON.stringify(blocks));
`;

let blocks: Record<string, Block>;

beforeAll(() => {
  const run = Bun.spawnSync([process.execPath, "-e", build], {
    cwd: join(import.meta.dir, ".."),
  });
  if (!run.success) throw new Error(run.stderr.toString());
  blocks = JSON.parse(run.stdout.toString());
}, 30_000);

const block = (file: string) => {
  const found = blocks[file];
  if (!found) throw new Error(file);
  return found;
};
const provider = () => block("theme-provider.tsx");
const headScript = () => block("theme-mode-script.tsx");

describe("a fix with a line to remove", () => {
  test("Copy gets the fixed file: no line, no marker, no minus", async () => {
    const shown = provider();
    expect(shown.code).not.toContain("disableTransitionOnChange");
    expect(shown.code).not.toContain("[!code");
    expect(shown.code).toContain("      enableSystem\n    >");
    let copied = "";
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: {
        writeText: async (text: string) => {
          copied = text;
        },
      },
    });
    render(<CodeBlock block={shown} flat />);
    await act(async () => {
      fireEvent.click(
        screen.getByRole("button", {
          name: `${t.copy.fixed} theme-provider.tsx`,
        }),
      );
    });
    expect(copied).toBe(shown.code);
  });

  test("shows the line, and says that it is removed", async () => {
    const page = document.createElement("div");
    page.innerHTML = provider().html;
    const removed = page.querySelectorAll(".line-removed");
    expect(removed).toHaveLength(1);
    expect(removed[0]?.querySelector("del")?.textContent?.trim()).toBe(
      "disableTransitionOnChange",
    );
    expect(removed[0]?.querySelector(".sr-only")?.textContent).toBe(
      `${t.item.removedLine} `,
    );
    expect(page.textContent).not.toContain("[!code");
    // The break after it is its own, so a selection keeps no empty line.
    expect(removed[0]?.textContent?.endsWith("\n")).toBe(true);
    expect(removed[0]?.nextSibling?.nodeType).toBe(Node.ELEMENT_NODE);
  });

  test("is a diff block in the Markdown; other code is not", async () => {
    const item = getItem("theme-toggle");
    if (!item) throw new Error("no item");
    const shown = (fixes["theme-toggle"] ?? []).map((fix) =>
      fix.file ? { ...fix, block: block(fix.file) } : fix,
    );
    const lists = { usage: [], files: [] };
    const markdown = joinMarkdown(
      itemMarkdown(item, { ...lists, props: [], fixes: shown }),
      lists,
    );
    expect(markdown).toContain("`theme-provider.tsx`:\n\n```diff\n");
    expect(markdown).toContain("\n-      disableTransitionOnChange\n");
    expect(markdown).toContain("\n       enableSystem\n");
    expect(markdown).toContain(
      `\`theme-mode-script.tsx\`:\n\n\`\`\`tsx\n${headScript().code}\n\`\`\``,
    );
    const quiet = markdown.split("### The circle doesn’t play")[1];
    expect(quiet?.split("###")[0]).not.toContain("```");
  });
});

describe("the head script", () => {
  const source = () => {
    const box = document.createElement("div");
    box.innerHTML = renderToStaticMarkup(<ThemeModeScript />);
    return box.querySelector("script")?.textContent ?? "";
  };
  const run = (getItem: (key: string) => string | null) => {
    const root = { dataset: {} as Record<string, string> };
    new Function("localStorage", "document", source())(
      { getItem },
      { documentElement: root },
    );
    return root.dataset.themeMode;
  };

  test("takes the saved mode, or system", () => {
    for (const mode of ["light", "dark", "system"])
      expect(run((key) => (key === "theme" ? mode : null))).toBe(mode);
    for (const stored of [null, "", "sepia", "Dark"])
      expect(run(() => stored)).toBe("system");
  });

  test("is system where storage is blocked", () => {
    expect(
      run(() => {
        throw new Error("blocked");
      }),
    ).toBe("system");
  });
});
