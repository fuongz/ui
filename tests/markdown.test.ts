import { describe, expect, test } from "bun:test";
import type { Block } from "#/lib/highlighted";
import { fence, itemMarkdown, joinMarkdown } from "#/lib/markdown";
import { items } from "#/lib/registry";
import { props, t } from "../src/content/en";
import { fixes } from "../src/content/fixes";

const block = (label: string, code: string): Block => ({
  label,
  code,
  html: "",
  icon: "",
});

// The fenced blocks of a Markdown text, by CommonMark's rule: a fence ends at
// a line of at least as many backticks.
function fenced(markdown: string) {
  const found: string[] = [];
  let open = "";
  let lines: string[] = [];
  for (const line of markdown.split("\n")) {
    const ticks = /^(`{3,})([^`]*)$/.exec(line);
    if (!open && ticks) {
      open = ticks[1] as string;
      lines = [];
    } else if (open && ticks?.[1] && ticks[1].length >= open.length) {
      found.push(lines.join("\n"));
      open = "";
    } else if (open) lines.push(line);
  }
  expect(open).toBe("");
  return found;
}

describe("Markdown of an item page", () => {
  test("a fence outruns the backticks inside", () => {
    expect(fence("a.ts", "x").open).toBe("```ts\n");
    expect(fence("a.ts", "```\nx\n```").open).toBe("````ts\n");
    expect(fence("a.ts", "`````").open).toBe("``````ts\n");
    expect(fence("shell", "x").open).toBe("```sh\n");
  });

  test("code with fences and no final newline survives", () => {
    const item = items.find((i) => i.name === "spinner");
    if (!item) throw new Error("no spinner");
    const files = [block("a.md", "```js\nx\n```"), block("b.ts", "y\n")];
    const lists = { usage: [block("u.tsx", "const a = `b`;\n")], files };
    const css = block("CSS", "a {}\n");
    const markdown = joinMarkdown(
      itemMarkdown(item, { ...lists, css, props: [] }),
      lists,
    );
    // After the CLI and package commands and the CSS.
    expect(fenced(markdown).slice(3)).toEqual([
      "```js\nx\n```",
      "y",
      "const a = `b`;",
    ]);
    // Credit, and no Props heading with nothing under it.
    expect(markdown).toContain(
      "## Inspired by\n\nSnake, Split and Wave are adapted from [loading.dev](https://loading.dev) by [Jakub Krehel](https://x.com/jakubkrehel) (MIT). Thank you!\n",
    );
    expect(markdown).not.toContain("## Props");
  });

  test("an item that only starts from shadcn/ui names no source", () => {
    const item = items.find((i) => i.name === "button");
    if (!item) throw new Error("no button");
    const lists = { usage: [], files: [] };
    const markdown = joinMarkdown(
      itemMarkdown(item, { ...lists, props: [] }),
      lists,
    );
    expect(markdown).not.toContain("## Inspired by");
  });

  test("an idea credit says what it inspired, with no license", () => {
    const item = items.find((i) => i.name === "frame");
    if (!item) throw new Error("no frame");
    const lists = { usage: [], files: [] };
    const markdown = joinMarkdown(
      itemMarkdown(item, { ...lists, props: [] }),
      lists,
    );
    expect(markdown).toContain(
      "## Inspired by\n\nStructure inspired by [coss ui](https://coss.com/ui) by [coss](https://coss.com). Thank you!\n",
    );
  });

  test("an idea credit can name the floating bar and submenus", () => {
    const item = items.find((i) => i.name === "command-palette");
    if (!item) throw new Error("no command-palette");
    const lists = { usage: [], files: [] };
    const markdown = joinMarkdown(
      itemMarkdown(item, { ...lists, props: [] }),
      lists,
    );
    expect(markdown).toContain(
      "## Inspired by\n\nFloating bar and submenus inspired by [Raycast](https://www.raycast.com) by [Raycast Technologies](https://github.com/raycast). Thank you!\n",
    );
    expect(markdown).not.toContain("(MIT)");
  });

  test("each example has a heading when there are several", async () => {
    const paths = await Array.fromAsync(
      new Bun.Glob("*/*.tsx").scan(`${import.meta.dir}/../usage`),
    );
    let several = 0;
    for (const item of items) {
      const usage = paths
        .filter((path) => path.startsWith(`${item.name}/`))
        .map((path) => block(path.slice(item.name.length + 1), "x\n"));
      if (usage.length < 2) continue;
      several++;
      const lists = { usage, files: [] };
      const markdown = joinMarkdown(
        itemMarkdown(item, { ...lists, props: [] }),
        lists,
      );
      for (const { label } of usage) {
        expect(t.item.examples[label]).toBeTruthy();
        expect(markdown).toContain(`### ${t.item.examples[label]}\n\n`);
      }
    }
    expect(several).toBeGreaterThan(0);
  });

  test("only live-keys carries the macOS note, after its text", () => {
    const lists = { usage: [], files: [] };
    const note = props["live-keys"]?.[0]?.note as string;
    expect(note).toContain("until you release ⌘");
    for (const item of items) {
      const docs = props[item.name] ?? [];
      const markdown = joinMarkdown(
        itemMarkdown(item, { ...lists, props: docs }),
        lists,
      );
      expect(markdown.split(note).length - 1).toBe(
        item.name === "live-keys" ? 1 : 0,
      );
      if (item.name === "live-keys")
        expect(markdown).toContain(`don’t move.\n\n${note}\n\n`);
    }
  });

  test("troubleshooting is there only for the items that have it", () => {
    const lists = { usage: [], files: [] };
    const heading = `## ${t.item.troubleshooting}\n\n`;
    const names = items.map(({ name }) => name);
    // Links to a row, on a page with these sections.
    const ids = Object.values(fixes).flatMap((list) => list.map((f) => f.id));
    expect(new Set(ids).size).toBe(ids.length);
    for (const [name, list] of Object.entries(fixes)) {
      expect(names).toContain(name);
      for (const { about } of list) expect(about.split("`").length % 2).toBe(1);
    }
    for (const item of items) {
      const list = fixes[item.name];
      const markdown = joinMarkdown(
        itemMarkdown(item, { ...lists, props: [], fixes: list }),
        lists,
      );
      expect(markdown.includes(heading)).toBe(!!list);
      for (const { title, about } of list ?? [])
        expect(markdown).toContain(`### ${title}\n\n${about}\n\n`);
    }
  });

  test("code is referenced, not copied into the parts", () => {
    const item = items[1];
    if (!item) throw new Error("no item");
    const files = [block("a.ts", "UNIQUE_SOURCE\n")];
    const parts = itemMarkdown(item, { usage: [], files, props: [] });
    expect(JSON.stringify(parts)).not.toContain("UNIQUE_SOURCE");
    expect(joinMarkdown(parts, { usage: [], files })).toContain(
      "UNIQUE_SOURCE",
    );
  });
});
