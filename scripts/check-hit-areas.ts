// A button whose `after:` layer widens its hit area must reach 40px with it.
// The layer starts inside the border, so a 28px button with a 1px border and
// `after:-inset-1.5` is hit at 38px, not 40.
import { join, resolve } from "node:path";
import { parseSync, Visitor } from "oxc-parser";

const MINIMUM = 40;
const HEIGHTS: Record<string, number> = {
  xs: 28,
  sm: 32,
  default: 36,
  lg: 40,
  icon: 36,
  "icon-xs": 28,
  "icon-sm": 32,
  "icon-lg": 40,
  // InputGroupButton, whose sizes are not Button's. With none given it follows
  // its group, down to 20px.
  "input-group-default": 20,
  "input-group-xs": 24,
  "input-group-sm": 28,
  "input-group-icon": 20,
  "input-group-icon-xs": 24,
  "input-group-icon-sm": 28,
};
// Components drawn as a Button, with the size each has when none is given.
const BUTTONS: Record<string, string> = {
  Button: "default",
  SelectTrigger: "default",
  ThemeToggle: "icon",
  InputGroupButton: "default",
};

const toPx = (value: string) => {
  if (value === "px") return 1;
  const arbitrary = value.match(/^\[([\d.]+)px\]$/)?.[1];
  if (arbitrary) return Number(arbitrary);
  return /^[\d.]+$/.test(value) ? Number(value) * 4 : undefined;
};

// What the classes say. Only plain ones: a variant's size is not the resting one.
function measure(classes: string) {
  const found: { h?: number; w?: number; x?: number; y?: number } = {};
  let border = 0;
  for (const word of classes.split(/\s+/)) {
    const size = word.match(/^(min-h|h|size)-(.+)$/);
    const px = size && toPx(size[2] as string);
    if (size && px !== undefined && px !== null) {
      found.h = px;
      if (size[1] === "size") found.w = px;
    }
    if (word === "border") border = 1;
    const inset = word.match(/^after:(-?)inset-(?:([xy])-)?(.+)$/);
    if (!inset) continue;
    const [, minus, axis, value] = inset;
    const out = toPx(value as string);
    // Inward layers, other than 0, do not widen anything.
    if (out === undefined || (!minus && out !== 0)) continue;
    if (axis !== "y") found.x = out;
    if (axis !== "x") found.y = out;
  }
  return { ...found, border };
}

function shortSides(
  { h, w, x, y }: ReturnType<typeof measure>,
  border: number,
) {
  const short: string[] = [];
  for (const [side, size, out] of [
    ["high", h, y],
    ["wide", w, x],
  ] as const) {
    if (size === undefined || out === undefined) continue;
    const total = size - 2 * border + 2 * out;
    if (total < MINIMUM) short.push(`${total}px ${side}`);
  }
  return short;
}

export function shortHitAreas(file: string, code: string) {
  const { program, errors } = parseSync(file, code);
  if (errors.length) throw new Error(`${file}: ${errors[0]?.message}`);

  const strings: { start: number; end: number; text: string; key?: string }[] =
    [];
  const buttons: {
    start: number;
    size: string | undefined;
    from: number;
    to: number;
  }[] = [];
  const keys = new Map<number, string>();
  // Class lists kept in a variable, and where names are used.
  const held = new Map<string, number>();
  const uses: { start: number; end: number; name: string }[] = [];

  new Visitor({
    Property: (n) => {
      if (n.key.type === "Identifier") keys.set(n.value.start, n.key.name);
    },
    VariableDeclarator: (n) => {
      if (n.id.type === "Identifier" && n.init?.type === "Literal")
        held.set(n.id.name, n.init.start);
    },
    Identifier: (n) => {
      uses.push(n);
    },
    Literal: (n) => {
      if (typeof n.value === "string")
        strings.push({
          start: n.start,
          end: n.end,
          text: n.value,
          key: keys.get(n.start),
        });
    },
    TemplateElement: (n) => {
      strings.push({ start: n.start, end: n.end, text: n.value.raw });
    },
    JSXOpeningElement: (n) => {
      if (n.name.type !== "JSXIdentifier") return;
      let size: string | undefined = BUTTONS[n.name.name];
      if (size === undefined) return;
      let from = 0;
      let to = 0;
      for (const attribute of n.attributes) {
        if (attribute.type !== "JSXAttribute") continue;
        const { name, value } = attribute;
        if (name.name === "className" && value) {
          from = value.start;
          to = value.end;
        }
        // A size set at run time cannot be measured here.
        if (name.name === "size") {
          const given =
            value?.type === "JSXExpressionContainer" ? value.expression : value;
          size = given?.type === "Literal" ? String(given.value) : undefined;
        }
      }
      if (n.name.name === "InputGroupButton" && size !== undefined)
        size = `input-group-${size}`;
      buttons.push({ start: n.start, size, from, to });
    },
  }).visit(program);

  const problems: { line: number; message: string }[] = [];
  const report = (start: number, short: string[]) => {
    if (!short.length) return;
    problems.push({
      line: code.slice(0, start).split("\n").length,
      message: `hit area ${short.join(" and ")}, under ${MINIMUM}px`,
    });
  };

  const read = new Set<number>();
  for (const { start, size, from, to } of buttons) {
    const within = (s: { start: number; end: number }) =>
      s.start >= from && s.end <= to;
    const named = new Set(uses.filter(within).map((use) => held.get(use.name)));
    const own = strings.filter((s) => within(s) || named.has(s.start));
    for (const s of own.filter(within)) read.add(s.start);
    const height = size === undefined ? undefined : HEIGHTS[size];
    const classes = measure(own.map((s) => s.text).join(" "));
    // A Button has a 1px border.
    report(
      start,
      shortSides(
        {
          ...classes,
          h: classes.h ?? height,
          w: classes.w ?? (size?.includes("icon") ? height : undefined),
        },
        1,
      ),
    );
  }
  // Everything else: a class list that gives its own height, or one of a table
  // of Button sizes.
  for (const { start, text, key } of strings) {
    if (read.has(start) || !text.includes("after:")) continue;
    const classes = measure(text);
    const table =
      classes.h === undefined && key !== undefined ? HEIGHTS[key] : undefined;
    report(
      start,
      shortSides(
        { ...classes, h: classes.h ?? table },
        table === undefined ? classes.border : 1,
      ),
    );
  }
  return problems.sort((a, b) => a.line - b.line);
}

if (import.meta.main) {
  const root = resolve(import.meta.dir, "..");
  const problems: string[] = [];
  for (const file of [
    ...new Bun.Glob("{src,usage}/**/*.tsx").scanSync(root),
  ].sort()) {
    const code = await Bun.file(join(root, file)).text();
    for (const { line, message } of shortHitAreas(file, code))
      problems.push(`${file}:${line}: ${message}`);
  }
  if (problems.length) {
    console.error(problems.join("\n"));
    process.exit(1);
  }
  console.log("Every widened hit area reaches 40px.");
}
