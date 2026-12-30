// An item page as Markdown, for "Copy for AI". Made at build time; code the
// page already holds is left as a reference, so it is not sent twice.
import { type ExportDoc, type PropDoc, t } from "../content/en.ts";
import { creditSentence, shownCredits } from "./credits.ts";
import type { Block, ItemBlocks, ShownFix } from "./highlighted.ts";
import {
  addCommand,
  homepage,
  packageCommand,
  type RegistryItem,
  requiredItems,
  usesAlias,
} from "./registry.ts";

type Lists = { usage: Block[]; files: Block[] };
export type MarkdownPart = string | [keyof Lists, number];

const LANGUAGES: Record<string, string> = { shell: "sh", CSS: "css" };

// A fence longer than any run of backticks in the code, so none can close it.
export function fence(label: string, code: string) {
  const runs = code.match(/`+/g) ?? [];
  const ticks = "`".repeat(Math.max(3, ...runs.map((run) => run.length + 1)));
  const lang = LANGUAGES[label] ?? label.slice(label.lastIndexOf(".") + 1);
  return {
    open: `${ticks}${lang}\n`,
    close: `${code.endsWith("\n") ? "" : "\n"}${ticks}\n\n`,
  };
}

const block = (label: string, code: string) => {
  const { open, close } = fence(label, code);
  return `${open}${code}${close}`;
};

// A tag in a sentence would be read as HTML.
const prose = (text: string) => text.replace(/<[^<>]+>/g, "`$&`");

function propLine({ name, type, default: value, required, about }: PropDoc) {
  const facts = [
    `\`${type}\``,
    required && t.item.prop.required.toLowerCase(),
    value && `${t.item.prop.default.toLowerCase()} \`${value}\``,
  ].filter(Boolean);
  return `- \`${name}\` (${facts.join(", ")}): ${prose(about)}\n`;
}

function exportDoc(doc: ExportDoc) {
  const { name, about, note, inherits, props } = doc;
  return [
    `### ${name}\n\n`,
    about && `${prose(about)}\n\n`,
    note && `${prose(note)}\n\n`,
    props.length > 0 && `${props.map(propLine).join("")}\n`,
    inherits && `${prose(inherits)}\n\n`,
  ]
    .filter(Boolean)
    .join("");
}

export function itemMarkdown(
  item: RegistryItem,
  {
    usage,
    files,
    css,
    props,
    fixes = [],
  }: Lists &
    Pick<ItemBlocks, "css"> & { props: ExportDoc[]; fixes?: ShownFix[] },
): MarkdownPart[] {
  const parts: MarkdownPart[] = [];
  const add = (text: string) => parts.push(text);
  const code = (list: keyof Lists, blocks: Block[], heading: string) => {
    for (const [index, { label, code }] of blocks.entries()) {
      const { open, close } = fence(label, code);
      const example = list === "usage" && blocks.length > 1;
      const title = example ? t.item.examples[label] : label;
      parts.push(`${heading} ${title}\n\n${open}`, [list, index], close);
    }
  };
  const install = t.item.manual;
  let step = 0;
  const next = (text: string) => add(`${++step}. ${text}\n\n`);

  add(`# @phake/${item.name}\n\n${prose(item.description ?? "")}\n\n`);
  add(`## ${t.item.install}\n\n### ${install.cli}\n\n`);
  add(block("shell", addCommand(item.name)));
  add(`### ${install.manual}\n\n`);
  if (item.dependencies?.length) {
    next(install.packages);
    add(block("shell", packageCommand(item.dependencies)));
  }
  const requires = requiredItems(item);
  if (requires.length) {
    next(install.requires);
    add(
      `${requires.map((name) => `- ${homepage}/items/${name}#manual`).join("\n")}\n\n`,
    );
  }
  if (css) {
    next(install.css);
    add(block("CSS", css.code));
  }
  if (files.length) {
    next(install.files(files.length));
    code("files", files, "####");
  }
  if (usesAlias(files)) next(install.paths);
  if (usage.length) {
    add(`## ${t.item.usage}\n\n`);
    code("usage", usage, "###");
  }
  if (props.length) {
    add(`## ${t.item.props}\n\n${props.map(exportDoc).join("")}`);
  }
  if (fixes.length) {
    add(`## ${t.item.troubleshooting}\n\n`);
    for (const { title, about, block: shown } of fixes) {
      add(`### ${title}\n\n${about}\n\n`);
      if (!shown) continue;
      // Named for its fence: a diff is read as one.
      const label = shown.diff ? "fix.diff" : shown.label;
      add(`\`${shown.label}\`:\n\n${block(label, shown.diff ?? shown.code)}`);
    }
  }
  add(`${t.item.payload}: ${homepage}/r/${item.name}.json\n`);
  add(`${t.item.ai.page}: ${homepage}/items/${item.name}\n`);

  const credits = shownCredits(item);
  if (credits.length) {
    const sentence = creditSentence(credits)
      .map((part) =>
        typeof part === "string" ? part : `[${part.text}](${part.href})`,
      )
      .join("");
    add(`\n## ${t.item.credit.title}\n\n${sentence}\n`);
  }
  return parts;
}

export const joinMarkdown = (parts: MarkdownPart[], lists: Lists) =>
  parts
    .map((part) =>
      typeof part === "string" ? part : lists[part[0]][part[1]]?.code,
    )
    .join("");
