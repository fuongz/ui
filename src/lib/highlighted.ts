// What scripts/highlight.ts puts in `virtual:highlighted`.
import type { ExportDoc } from "../content/en.ts";
import type { Fix } from "../content/fixes.ts";
import type { MarkdownPart } from "./markdown.ts";
import type { Manager } from "./registry.ts";

export type Block = {
  label: string;
  code: string;
  html: string;
  // File-type icon, as SVG markup.
  icon: string;
  // For code with lines to remove: the whole diff. `code` is the fixed file.
  diff?: string;
};
// One command, as each package manager says it.
export type Commands = Record<Manager, Block>;
export type ShownFix = Fix & { block?: Block };

export type ItemBlocks = {
  install: Commands;
  // The manual install: only what the item needs.
  packages?: Commands;
  requires: string[];
  css?: Block;
  files: Block[];
  usage: Block[];
  // The demo the Preview runs.
  demo?: Block;
  props: ExportDoc[];
  fixes: ShownFix[];
  markdown: MarkdownPart[];
};
export type InstallationBlocks = {
  add: Commands;
  config: Block;
  addByName: Commands;
};
