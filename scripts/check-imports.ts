// src/registry ships to other projects: only `@/` (rewritten by the shadcn CLI),
// packages and relative imports inside the same item survive installation.
import { existsSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { parseSync, Visitor } from "oxc-parser";
import components from "../components.json" with { type: "json" };
import registry from "../registry.json" with { type: "json" };
import { isLicenseLine } from "./license-line.ts";

type Item = { files?: { path: string }[] };

const root = resolve(import.meta.dir, "..");
const stem = (path: string) =>
  path.replace(/\.[cm]?[jt]sx?$/, "").replace(/\/index$/, "");

// What a registry file may reach through `@/`; the rest of src/ is site code.
const PORTABLE = /^@\/(registry\/|components\/ui\/|hooks\/|lib\/utils$)/;

const TOOL_COMMENT = /^[*\s]*(biome-ignore|@ts-|@vite-ignore|[@#]__PURE__)/;

function registryProblem(file: string, spec: string | null) {
  if (spec === null) return "dynamic import needs a string literal";
  if (spec.startsWith("#"))
    return "`#/` does not exist after install, use `@/`";
  if (spec.startsWith("/")) return "absolute path";
  if (spec.startsWith("@/") && !PORTABLE.test(spec)) return "imports site code";
  if (!spec.startsWith(".")) return;

  const target = relative(root, resolve(root, dirname(file), spec));
  const item = (registry.items as Item[]).find((i) =>
    i.files?.some((f) => f.path === file),
  );
  const inside = item
    ? item.files?.some((f) => stem(f.path) === stem(target))
    : target.startsWith(`${dirname(file)}/`);
  if (!inside) return "relative import leaves the item, use `@/registry/…`";
}

function siteProblem(spec: string | null) {
  if (spec?.startsWith("@/")) return "`@/` is for src/registry only, use `#/`";
}

function parse(file: string, code: string) {
  const found: (string | null)[] = [];
  const add = (node: unknown) => {
    const value = (node as { value?: unknown } | null)?.value;
    found.push(typeof value === "string" ? value : null);
  };
  const { program, errors, comments } = parseSync(file, code);
  if (errors.length) throw new Error(`${file}: ${errors[0]?.message}`);
  new Visitor({
    ImportDeclaration: (n) => add(n.source),
    ExportAllDeclaration: (n) => add(n.source),
    ExportNamedDeclaration: (n) => n.source && add(n.source),
    ImportExpression: (n) => add(n.source),
    TSImportType: (n) => add(n.source),
  }).visit(program);
  return { found, comments, body: program.body };
}

const problems: string[] = [];
const files = existsSync(join(root, "src"))
  ? [...new Bun.Glob("src/**/*.{ts,tsx,js,jsx,mts,mjs}").scanSync(root)]
  : [];

for (const file of files.sort()) {
  if (file === "src/routeTree.gen.ts") continue;
  const inRegistry = file.startsWith("src/registry/");
  const code = await Bun.file(join(root, file)).text();
  const { found, comments, body } = parse(file, code);
  // What ships is code only, apart from directives a tool reads and the
  // copyright line of borrowed code.
  for (const comment of inRegistry ? comments : []) {
    const { value } = comment;
    if (!TOOL_COMMENT.test(value) && !isLicenseLine(comment, code, body))
      problems.push(`${file}: comment "${value.trim()}": not in src/registry`);
  }
  for (const spec of found) {
    const why = inRegistry ? registryProblem(file, spec) : siteProblem(spec);
    if (why) problems.push(`${file}: "${spec ?? "<expression>"}": ${why}`);
  }
}

// `shadcn add` writes these prefixes into site code.
for (const [name, alias] of Object.entries(components.aliases)) {
  if (!alias.startsWith("#/"))
    problems.push(`components.json: aliases.${name} must start with "#/"`);
}

if (problems.length) {
  console.error(
    `Registry and import errors (${problems.length}):\n  ${problems.join("\n  ")}`,
  );
  process.exit(1);
}
console.log(`Imports OK (${files.length} files)`);
