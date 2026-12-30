// The "Inspired by" sentence, for the page and for its Markdown.
import { t } from "../content/en.ts";
import type { Credit, RegistryItem } from "./registry.ts";

export type Part = string | { text: string; href: string };

// What an item names as its sources. Not shadcn/ui: the whole registry starts
// there, and the files that hold its code keep its copyright line.
export const shownCredits = (item: RegistryItem) =>
  item.meta?.credits?.filter(({ name }) => name !== "shadcn/ui") ?? [];

export function creditSentence(credits: Credit[]): Part[] {
  const text = t.item.credit;
  const lead = ({ inspired, adapted }: Credit) => {
    if (inspired) return text.inspired[inspired];
    return adapted ? text.adapted(adapted) : text.based;
  };
  const clauses = credits.flatMap((credit, index): Part[] => [
    `${index ? "; " : ""}${lead(credit)} `,
    { text: credit.name, href: credit.url },
    ` ${text.by} `,
    { text: credit.author, href: credit.authorUrl },
    credit.license ? ` (${credit.license})` : "",
  ]);
  return [...clauses, `. ${text.thanks}`];
}
