import type { CssRules, CssVars } from "#/lib/theme-css";
import registry from "../../registry.json" with { type: "json" };

// Work an item builds on.
export type Credit = {
  name: string;
  url: string;
  repo?: string;
  author: string;
  authorUrl: string;
  // Absent when nothing was copied.
  license?: string;
  version?: string;
  // Only an idea came from it, no code: which idea.
  inspired?: "parts" | "launcher";
  // The parts that came from it; all of the item started there when absent.
  adapted?: string[];
};

export type RegistryItem = {
  name: string;
  type: string;
  title?: string;
  description?: string;
  files?: { path: string; type: string; target?: string }[];
  dependencies?: string[];
  registryDependencies?: string[];
  css?: CssRules;
  cssVars?: CssVars;
  meta?: { credits?: Credit[] };
};

export const items = registry.items as RegistryItem[];
const themes = items.filter((item) => item.type === "registry:theme");
export const components = items.filter(
  (item) => item.type !== "registry:theme",
);

// The order of the item pages' previous and next links.
export const ordered = [...themes, ...components];

export const getItem = (name: string) =>
  items.find((item) => item.name === name);

// Every item this one needs, directly or through another, each once.
export function requiredItems(item: RegistryItem) {
  const found = new Set<string>();
  const visit = ({ registryDependencies = [] }: RegistryItem) => {
    for (const url of registryDependencies) {
      const name = url.slice(url.lastIndexOf("/") + 1).replace(/\.json$/, "");
      const needed = getItem(name);
      if (!needed) throw new Error(`"${url}" is not in registry.json`);
      if (found.has(name)) continue;
      found.add(name);
      visit(needed);
    }
  };
  visit(item);
  return [...found];
}

// Whether any of an item's files imports through the reader's alias.
export const usesAlias = (files: { code: string }[]) =>
  files.some(({ code }) => /from "@\//.test(code));

export const MANAGERS = ["bun", "npm", "pnpm", "yarn"] as const;
export type Manager = (typeof MANAGERS)[number];

const RUN = { bun: "bunx", npm: "npx", pnpm: "pnpm dlx", yarn: "yarn dlx" };
const ADD = {
  bun: "bun add",
  npm: "npm install",
  pnpm: "pnpm add",
  yarn: "yarn add",
};

const add = (what: string, manager: Manager) =>
  `${RUN[manager]} shadcn@latest add ${what}`;

// By address: it works in any project, with nothing to set up first.
export const addCommand = (name: string, manager: Manager = "bun") =>
  add(`${homepage}/r/${name}.json`, manager);

// By name, once the project has `configSnippet`.
export const addByNameCommand = (name: string, manager: Manager = "bun") =>
  add(`@phake/${name}`, manager);

export const packageCommand = (packages: string[], manager: Manager = "bun") =>
  `${ADD[manager]} ${packages.join(" ")}`;

export const homepage = registry.homepage;

export const configSnippet = JSON.stringify(
  { registries: { "@phake": `${registry.homepage}/r/{name}.json` } },
  null,
  2,
);
