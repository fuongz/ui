// Vite plugin behind `virtual:highlighted`: every code block the site shows is
// highlighted here, at build time, so no highlighter reaches the browser. Each
// page gets its own module, and so its own chunk.
import { existsSync } from "node:fs";
import { glob, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import {
  createFileTreeIconResolver,
  getBuiltInSpriteSheet,
} from "@pierre/trees";
import {
  type BundledLanguage,
  bundledLanguages,
  codeToHast,
  hastToHtml,
} from "shiki";
import type { Plugin } from "vite";
import { props } from "../src/content/en.ts";
import type {
  Block,
  Commands,
  InstallationBlocks,
  ItemBlocks,
} from "../src/lib/highlighted.ts";
import { itemMarkdown } from "../src/lib/markdown.ts";
import {
  addByNameCommand,
  addCommand,
  configSnippet,
  items,
  MANAGERS,
  type Manager,
  packageCommand,
  type RegistryItem,
  requiredItems,
} from "../src/lib/registry.ts";
import { manualCss } from "../src/lib/theme-css.ts";

const ID = "virtual:highlighted";
const root = resolve(import.meta.dirname, "..");

const themes = {
  light: "github-light-default",
  dark: "github-dark-default",
} as const;
// Colors these themes mean to sit on a tinted background, which is not drawn
// here: use the plain text color instead.
const colorReplacements = {
  [themes.light]: { "#f6f8fa": "#1f2328", "#e6eaef": "#1f2328" },
  [themes.dark]: { "#151b23": "#e6edf3" },
};

// File-type icons come from @pierre/trees. Only the SVG in use goes into a
// block's data, so neither the sprite nor the package reaches the browser.
const sprite = getBuiltInSpriteSheet("complete");
const { resolveIcon } = createFileTreeIconResolver("complete");
// The set's colors live in its stylesheet, which the package does not export.
const palette = await readFile(
  resolve(root, "node_modules/@pierre/trees/dist/style.js"),
  "utf8",
);
// Labels that are not file names.
const ICON_FILES: Record<string, string> = { CSS: "a.css", shell: "a.sh" };

function paletteValue(name: string) {
  const value = palette.match(new RegExp(`${name}: ([^;]+);`))?.[1];
  if (!value) throw new Error(`@pierre/trees: no ${name}`);
  return value;
}

function fileIcon(label: string) {
  const file = ICON_FILES[label] ?? label;
  const { name, token } = resolveIcon("file-tree-icon-file", file);
  const [, viewBox, body] =
    sprite.match(
      new RegExp(
        `<symbol id="${name}"[^>]*viewBox="([^"]+)"[^>]*>([\\s\\S]*?)</symbol>`,
      ),
    ) ?? [];
  // Several are inlined on one page: nothing may point at an id.
  if (!body || /\bid=|<use|url\(#/.test(body))
    throw new Error(`@pierre/trees: cannot inline ${name}`);
  // `var(--trees-file-icon-color, var(--trees-icon-x))`, or a plain color.
  const own = paletteValue(`--trees-file-icon-color-${token}`);
  const shared = own.match(/(--trees-icon-[a-z]+)\)/)?.[1];
  const color = shared
    ? paletteValue(shared)
    : (own.match(/#[0-9a-f]{6}|currentColor/)?.[0] ?? "currentColor");
  return `<svg viewBox="${viewBox}" data-file-icon="${token}" style="color:${color}">${body.trim()}</svg>`;
}

// Where a registry file, and an import of one, are in a reader's project: what
// the CLI rewrites on install, for code copied by hand. The registry has only
// `ui`.
const readerPaths = (text: string) =>
  text
    .replaceAll("@/registry/ui/", "@/components/ui/")
    // Demos are site code, so they reach the registry through `#/`.
    .replaceAll("#/registry/ui/", "@/components/ui/")
    .replaceAll("src/registry/ui/", "components/ui/");

// The language is the label's extension: "button.tsx", "CSS", "shell".
export async function highlight(path: string, source: string): Promise<Block> {
  // Everything shown, copied or put into the Markdown comes from here.
  const label = readerPaths(path);
  const code = readerPaths(source);
  const ext = label.slice(label.lastIndexOf(".") + 1).toLowerCase();
  const lang = Object.hasOwn(bundledLanguages, ext)
    ? (ext as BundledLanguage)
    : "text";
  const tree = await codeToHast(code, {
    lang,
    themes,
    colorReplacements,
    defaultColor: false,
  });
  // Only what is inside <pre><code>: CodeBlock owns the frame.
  const [pre] = tree.children;
  const inner = pre?.type === "element" ? pre.children[0] : undefined;
  if (inner?.type !== "element") throw new Error(`${label}: no <code> output`);
  const html = hastToHtml({ type: "root", children: inner.children });
  return { label, code, html, icon: fileIcon(label) };
}

const commands = async (command: (manager: Manager) => string) =>
  Object.fromEntries(
    await Promise.all(
      MANAGERS.map(async (manager) => [
        manager,
        await highlight("shell", command(manager)),
      ]),
    ),
  ) as Commands;

async function manual(item: RegistryItem) {
  const { dependencies = [], files = [] } = item;
  const css = manualCss(item);
  return {
    packages: dependencies.length
      ? await commands((manager) => packageCommand(dependencies, manager))
      : undefined,
    requires: requiredItems(item),
    css: css ? await highlight("CSS", css) : undefined,
    files: await Promise.all(
      files.map(async ({ path }) =>
        highlight(path, await readFile(resolve(root, path), "utf8")),
      ),
    ),
  };
}

// usage/{item name}/*.tsx: how to wire an item up, as files a project can hold.
async function usage(item: RegistryItem) {
  const files = await Array.fromAsync(
    glob(`usage/${item.name}/*.tsx`, { cwd: root }),
  );
  return Promise.all(
    files.sort().map(async (path) => {
      const label = path.slice(path.lastIndexOf("/") + 1);
      return highlight(label, await readFile(resolve(root, path), "utf8"));
    }),
  );
}

// The demo the Preview runs, src/demos/{item name}.tsx, for its Code tab.
async function demo({ name }: RegistryItem) {
  const path = resolve(root, `src/demos/${name}.tsx`);
  if (!existsSync(path)) return;
  return highlight(`${name}-demo.tsx`, await readFile(path, "utf8"));
}

async function installation(): Promise<InstallationBlocks> {
  return {
    add: await commands((manager) => addCommand("phake-theme", manager)),
    config: await highlight("components.json", configSnippet),
    addByName: await commands((manager) => addByNameCommand("button", manager)),
  };
}

async function itemPage(item: RegistryItem): Promise<ItemBlocks> {
  const blocks = {
    install: await commands((manager) => addCommand(item.name, manager)),
    ...(await manual(item)),
    usage: await usage(item),
    demo: await demo(item),
    props: props[item.name] ?? [],
  };
  return { ...blocks, markdown: itemMarkdown(item, blocks) };
}

const lazy = (id: string) => `() => import(${JSON.stringify(`${ID}/${id}`)})`;

export function highlightedCode(): Plugin {
  const registryFiles = new Set(
    items.flatMap((i) => i.files ?? []).map((f) => resolve(root, f.path)),
  );

  return {
    name: "highlighted-code",
    resolveId(id) {
      if (id === ID || id.startsWith(`${ID}/`)) return `\0${id}`;
    },
    async load(id) {
      if (!id.startsWith(`\0${ID}`)) return;
      const page = id.slice(ID.length + 2);
      if (!page) {
        const pages = items.map(
          ({ name }) => `${JSON.stringify(name)}: ${lazy(`items/${name}`)}`,
        );
        return `export default { installation: ${lazy("installation")}, items: { ${pages} } };`;
      }
      const item = items.find((i) => page === `items/${i.name}`);
      if (!item && page !== "installation") return;
      const data = item ? await itemPage(item) : await installation();
      return `export default ${JSON.stringify(data)};`;
    },
    // Dev: an edited source that is shown has to be highlighted again. (Edits to
    // registry.json restart the server, vite.config.ts imports it.)
    hotUpdate({ file }) {
      const shown = [`${root}/usage/`, `${root}/src/demos/`];
      if (
        !registryFiles.has(file) &&
        !shown.some((dir) => file.startsWith(dir))
      )
        return;
      const { moduleGraph, hot } = this.environment;
      for (const [id, module] of moduleGraph.idToModuleMap) {
        if (id.startsWith(`\0${ID}/`)) moduleGraph.invalidateModule(module);
      }
      hot.send({ type: "full-reload" });
    },
  };
}
