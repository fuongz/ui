// The code the site shows, as the build makes it.
import { beforeAll, describe, expect, test } from "bun:test";
import { join } from "node:path";
import type { Block, ItemBlocks } from "#/lib/highlighted";
import { joinMarkdown } from "#/lib/markdown";
import { homepage, items, requiredItems } from "#/lib/registry";

const root = join(import.meta.dir, "..");

// The build's plugin, in a process of its own: the preload's DOM replaces the
// Response that the highlighter loads with. It prints each item page's data,
// and each registry file highlighted under a stand-in path, which is left alone.
const build = `
  import { highlight, highlightedCode } from "./scripts/highlight.ts";
  import { items } from "./src/lib/registry.ts";
  const { load } = highlightedCode();
  const pages = {};
  const plain = {};
  for (const { name, files = [] } of items) {
    const module = await load("\\0virtual:highlighted/items/" + name);
    pages[name] = JSON.parse(module.slice("export default ".length, -1));
    for (const { path } of files) {
      const file = await Bun.file(path).text();
      const standIn = file.replaceAll("@/registry/ui/", "@/stand-in/ui/");
      plain[path] = (await highlight("stand-in.tsx", standIn)).html;
    }
  }
  console.log(JSON.stringify({ pages, plain }));
`;

let pages: Record<string, ItemBlocks>;
let plain: Record<string, string>;

beforeAll(() => {
  const run = Bun.spawnSync([process.execPath, "-e", build], { cwd: root });
  if (!run.success) throw new Error(run.stderr.toString());
  ({ pages, plain } = JSON.parse(run.stdout.toString()));
}, 30_000);

const registryPath = /(@|src)\/registry\//;
const lines = (code: string) => code.split("\n").length;

describe("shown code", () => {
  test("no item page or item Markdown names the registry's folder", () => {
    for (const { name } of items) {
      const blocks = pages[name] as ItemBlocks;
      expect(JSON.stringify(blocks)).not.toMatch(registryPath);
      expect(joinMarkdown(blocks.markdown, blocks)).not.toMatch(registryPath);
    }
  });

  test("only the paths differ from the file: same lines, same highlighting", async () => {
    let rewritten = 0;
    for (const { name, files = [] } of items) {
      for (const [index, { path }] of files.entries()) {
        const block = pages[name]?.files[index] as Block;
        const file = await Bun.file(join(root, path)).text();
        expect(block.label).toBe(path.replace("src/registry/", "components/"));
        expect(block.code).toBe(
          file.replaceAll("@/registry/ui/", "@/components/ui/"),
        );
        expect(lines(block.code)).toBe(lines(file));
        expect(block.html).toBe(
          plain[path]?.replaceAll("@/stand-in/ui/", "@/components/ui/") ?? "",
        );
        if (block.code !== file) rewritten++;
      }
    }
    expect(rewritten).toBeGreaterThan(0);
  });
});

describe("the code of each preview", () => {
  const registryUi = /from "@\/components\/ui\/([^"]+)"/g;

  test("is the demo file, importing as a reader's project does", async () => {
    for (const { name } of items) {
      const file = await Bun.file(join(root, `src/demos/${name}.tsx`)).text();
      const shown = pages[name]?.demo as Block;
      expect(shown.label).toBe(`${name}-demo.tsx`);
      expect(shown.code).toBe(
        file.replaceAll("#/registry/ui/", "@/components/ui/"),
      );
      expect(shown.code).not.toMatch(/["'](#\/|@\/registry\/|\.)/);
    }
  });

  test("needs only the item's own components, or says which more", () => {
    for (const item of items) {
      const code = (pages[item.name] as ItemBlocks).demo?.code ?? "";
      const installed = [item.name, ...requiredItems(item)];
      for (const [, used = ""] of code.matchAll(registryUi)) {
        if (!installed.includes(used))
          expect(code).toContain(
            `shadcn@latest add ${homepage}/r/${used}.json\n`,
          );
      }
    }
  });
});
