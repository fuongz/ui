// Every class in src/ must have CSS in the build. Tailwind drops a name it does
// not know without a word, such as two names that lost the space between them.
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { parseSync, Visitor } from "oxc-parser";

// Names that only mark an element for others to read.
const MARKER = /^(group|peer)(\/|$)/;

export function classNames(css: string) {
  const names = css.matchAll(/\.(?!\d)((?:\\[^\n]|[\w-]|\P{ASCII})+)/gu);
  return new Set([...names].map(([, name]) => name?.replace(/\\(.)/g, "$1")));
}

// A string counts as a class list when at least half of its words have CSS.
export function unknownClasses(file: string, code: string, css: Set<unknown>) {
  const found = new Set<string>();
  const read = (text: string) => {
    const words = text.split(/\s+/).filter((w) => w && !MARKER.test(w));
    const unknown = words.filter((word) => !css.has(word));
    if (words.length > 1 && unknown.length <= words.length / 2)
      for (const word of unknown) found.add(word);
  };
  const { program, errors } = parseSync(file, code);
  if (errors.length) throw new Error(`${file}: ${errors[0]?.message}`);
  new Visitor({
    Literal: (n) => typeof n.value === "string" && read(n.value),
    // Words that touch a `${…}` are only part of a name.
    TemplateLiteral: (n) => {
      for (const [index, { value }] of n.quasis.entries()) {
        let text = value.cooked ?? "";
        if (index > 0) text = text.replace(/^\S+/, "");
        if (index < n.quasis.length - 1) text = text.replace(/\S+$/, "");
        read(text);
      }
    },
  }).visit(program);
  return [...found];
}

if (import.meta.main) {
  const root = resolve(import.meta.dir, "..");
  const built = join(root, "dist/client");
  if (!existsSync(built)) throw new Error("No build: run `bun run build`.");
  const sheets = [...new Bun.Glob("**/*.css").scanSync(built)];
  const css = classNames(
    (
      await Promise.all(sheets.map((f) => Bun.file(join(built, f)).text()))
    ).join("\n"),
  );
  const problems: string[] = [];
  for (const file of [...new Bun.Glob("src/**/*.tsx").scanSync(root)].sort()) {
    const code = await Bun.file(join(root, file)).text();
    for (const name of unknownClasses(file, code, css))
      problems.push(`${file}: no CSS for "${name}"`);
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log("Every class has CSS.");
}
