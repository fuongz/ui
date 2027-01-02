// The Props section says what the code says: every prop, its type, variant
// values and default, read from src/registry with a parser.
import { describe, expect, test } from "bun:test";
import { parseSync } from "oxc-parser";
import registry from "../registry.json" with { type: "json" };
import { type ExportDoc, props } from "../src/content/en";

// biome-ignore lint/suspicious/noExplicitAny: walks the parser's tree
type Node = Record<string, any>;
type Prop = { type: string; default?: string; required?: boolean };

// What each exported component or function takes, by name.
function read(file: string, code: string) {
  const { program, errors } = parseSync(file, code);
  if (errors.length) throw new Error(`${file}: ${errors[0]?.message}`);
  const body = program.body as unknown as Node[];
  const text = (node: Node) => code.slice(node.start, node.end);
  const consts = new Map<string, Node>();
  const aliases = new Map<string, Node>();
  const functions = new Map<string, Node>();
  const exported: string[] = [];

  for (const statement of body) {
    const node = statement.declaration ?? statement;
    if (node.type === "FunctionDeclaration") functions.set(node.id.name, node);
    if (node.type === "TSTypeAliasDeclaration")
      aliases.set(node.id.name, node.typeAnnotation);
    if (node.type === "VariableDeclaration")
      for (const { id, init } of node.declarations)
        consts.set(id.name, init?.expression ?? init);
    if (statement.type !== "ExportNamedDeclaration") continue;
    if (statement.declaration) {
      const { id, declarations } = statement.declaration;
      exported.push(
        ...(id ? [id.name] : declarations.map((d: Node) => d.id.name)),
      );
    }
    for (const specifier of statement.specifiers)
      if (specifier.exportKind !== "type") exported.push(specifier.local.name);
  }

  const keys = (object: Node) =>
    object.properties.map((p: Node) => p.key.name ?? p.key.value) as string[];
  const union = (values: string[]) => values.map((v) => `"${v}"`).join(" | ");

  // A type as the docs write it: aliases of string unions spelled out.
  const typeText = (node: Node): string => {
    if (node.type === "TSTypeOperator" && node.operator === "keyof") {
      const name = node.typeAnnotation.exprName?.name;
      return union(keys(consts.get(name) as Node));
    }
    let out = text(node).replace(/\s+/g, " ").replace(/^\| /, "");
    for (const [name, alias] of aliases) {
      if (alias.type !== "TSUnionType") continue;
      out = out
        .replaceAll(`${name}[]`, `(${text(alias)})[]`)
        .replaceAll(new RegExp(`\\b${name}\\b`, "g"), text(alias));
    }
    return out;
  };

  // A default as the docs write it: a constant list is shown, not named.
  const valueText = (node: Node) => {
    const list = node.type === "Identifier" && consts.get(node.name);
    return list && list.type === "ArrayExpression" ? text(list) : text(node);
  };

  const cva = (name: string) => {
    const options = consts.get(name)?.arguments[1] as Node | undefined;
    if (!options) return [];
    const entry = (key: string) =>
      options.properties.find((p: Node) => p.key.name === key).value;
    const defaults = new Map<string, string>(
      entry("defaultVariants").properties.map((p: Node) => [
        p.key.name,
        text(p.value),
      ]),
    );
    return entry("variants").properties.map((p: Node) => [
      p.key.name,
      { type: union(keys(p.value)), default: defaults.get(p.key.name) },
    ]) as [string, Prop][];
  };

  // Members written here are ours; named types from elsewhere are inherited.
  function members(type: Node, found: Map<string, Prop>) {
    if (type.type === "TSIntersectionType")
      for (const part of type.types) members(part, found);
    else if (type.type === "TSTypeLiteral")
      for (const member of type.members)
        found.set(member.key.name, {
          type: typeText(member.typeAnnotation.typeAnnotation),
          required: !member.optional,
        });
    else if (type.type === "TSTypeReference") {
      const name = type.typeName.name;
      const alias = aliases.get(name);
      if (alias) members(alias, found);
      if (name === "VariantProps")
        for (const [key, prop] of cva(
          type.typeArguments.params[0].exprName.name,
        ))
          found.set(key, prop);
    }
  }

  function takes(fn: Node) {
    const found = new Map<string, Prop>();
    const [first] = fn.params;
    if (first?.type === "ObjectPattern") {
      members(first.typeAnnotation.typeAnnotation, found);
      for (const property of first.properties) {
        if (property.value?.type !== "AssignmentPattern") continue;
        const name = property.key.name;
        // A new default for an inherited prop is worth listing too.
        const prop = found.get(name) ?? { type: "as on Button" };
        prop.default = valueText(property.value.right);
        found.set(name, prop);
      }
      return found;
    }
    for (const param of fn.params) {
      const value =
        param.type === "AssignmentPattern" ? param.right : undefined;
      const id = value ? param.left : param;
      found.set(id.name, {
        type: id.typeAnnotation
          ? typeText(id.typeAnnotation.typeAnnotation)
          : typeof value.value,
        default: value && text(value),
        required: !value,
      });
    }
    return found;
  }

  return { exported, functions, takes, cva };
}

// Every way the docs and the code disagree.
function problems(docs: ExportDoc[], file: string, code: string) {
  const { exported, functions, takes, cva } = read(file, code);
  const out: string[] = [];
  const documented = docs.map((doc) => doc.name);
  for (const name of exported)
    if (!documented.includes(name)) out.push(`${name}: not documented`);
  for (const doc of docs) {
    if (!exported.includes(doc.name)) {
      out.push(`${doc.name}: not exported`);
      continue;
    }
    const fn = functions.get(doc.name);
    // `buttonVariants` is no function declaration: it takes the variants.
    if (!fn) {
      cva(doc.name);
      continue;
    }
    const real = takes(fn);
    for (const name of real.keys())
      if (!doc.props.some((prop) => prop.name === name))
        out.push(`${doc.name}.${name}: not documented`);
    for (const prop of doc.props) {
      const found = real.get(prop.name);
      if (!found) {
        out.push(`${doc.name}.${prop.name}: no such prop`);
        continue;
      }
      if (prop.type !== found.type)
        out.push(`${doc.name}.${prop.name}: type is ${found.type}`);
      if (prop.default !== found.default)
        out.push(`${doc.name}.${prop.name}: default is ${found.default}`);
      if (!!prop.required !== !!found.required)
        out.push(`${doc.name}.${prop.name}: required is ${!!found.required}`);
    }
  }
  return out;
}

// Files an item ships beside its first, with nothing for its docs to list.
const INTERNAL: Record<string, string[]> = {
  input: ["src/registry/ui/input-picker.tsx"],
};

const items = registry.items.filter((item) => "files" in item && item.files);
const source = async (name: string) => {
  const path = items.find((item) => item.name === name)?.files?.[0]?.path;
  if (!path) throw new Error(`${name}: no file`);
  return [path, await Bun.file(path).text()] as const;
};

describe("Props docs", () => {
  test("cover every item with files, and nothing else", () => {
    expect(Object.keys(props).sort()).toEqual(
      items.map((item) => item.name).sort(),
    );
  });

  for (const { name, files } of items) {
    test(`${name} matches its code`, async () => {
      expect(files?.slice(1).map((file) => file.path)).toEqual(
        INTERNAL[name] ?? [],
      );
      expect(problems(props[name] ?? [], ...(await source(name)))).toEqual([]);
    });
  }

  // The check has to fail, or the tests above prove nothing.
  const changed = (
    name: string,
    change: (docs: ExportDoc[]) => void,
  ): ExportDoc[] => {
    const docs = structuredClone(props[name] ?? []);
    change(docs);
    return docs;
  };
  const prop = (docs: ExportDoc[], at: number) => {
    const found = docs[0]?.props[at];
    if (!found) throw new Error("no prop");
    return found;
  };

  test("a wrong name fails", async () => {
    const docs = changed("button", (d) => {
      prop(d, 2).name = "loading";
    });
    expect(problems(docs, ...(await source("button")))).toEqual([
      "Button.processing: not documented",
      "Button.loading: no such prop",
    ]);
  });

  test("a wrong variant value fails", async () => {
    for (const name of ["button", "spinner", "kbd"]) {
      const docs = changed(name, (d) => {
        prop(d, 0).type = prop(d, 0).type.replace(/"[a-z]+"$/, '"neon"');
      });
      expect(problems(docs, ...(await source(name)))[0]).toContain("type is");
    }
  });

  test("a wrong default fails", async () => {
    for (const [name, at] of [
      ["button", 1],
      ["spinner", 1],
      ["theme-toggle", 2],
      ["theme-toggle", 4],
    ] as const) {
      const docs = changed(name, (d) => {
        prop(d, at).default = '"other"';
      });
      expect(problems(docs, ...(await source(name)))[0]).toContain(
        "default is",
      );
    }
  });

  test("a change in the code fails", async () => {
    const [path, code] = await source("spinner");
    for (const [from, to] of [
      ["strokeWidth = 2", "strokeWidth = 3"],
      ['| "wave";', '| "ring";'],
      ["  variant?:", "  speed?: number;\n  variant?:"],
      ["export { Spinner };", "const dots = 1;\nexport { Spinner, dots };"],
    ] as const) {
      expect(code).toContain(from);
      const docs = props.spinner ?? [];
      expect(problems(docs, path, code.replace(from, to))).not.toEqual([]);
    }
  });
});
