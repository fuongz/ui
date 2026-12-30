export type CssVars = {
  light?: Record<string, string>;
  dark?: Record<string, string>;
};

export type CssRules = { [key: string]: string | CssRules };

// An item's `css`, which the shadcn CLI merges into a consumer's stylesheet.
export function itemCss(rules: CssRules, indent = ""): string {
  return Object.entries(rules)
    .map(([key, value]) =>
      typeof value === "string"
        ? `${indent}${key}: ${value};`
        : `${indent}${key} {\n${itemCss(value, `${indent}  `)}\n${indent}}`,
    )
    .join("\n");
}

function block(selector: string, vars: Record<string, string> = {}) {
  const lines = Object.entries(vars).map(([k, v]) => `  --${k}: ${v};`);
  return `${selector} {\n${lines.join("\n")}\n}\n`;
}

export function themeCss({ light, dark }: CssVars) {
  return `${block(":root", light)}\n${block(".dark", dark)}`;
}

// The shadcn CLI adds this mapping in consumer projects; the site needs its own.
export function themeMapping({ light = {} }: CssVars) {
  const lines = Object.keys(light)
    .filter((key) => key !== "radius")
    .map((key) => `  --color-${key}: var(--${key});`);
  return `@theme inline {\n${lines.join("\n")}\n  --radius-sm: calc(var(--radius) * 0.6);\n  --radius-md: calc(var(--radius) * 0.8);\n  --radius-lg: var(--radius);\n  --radius-xl: calc(var(--radius) * 1.4);\n}\n`;
}

// What the CLI writes into a stylesheet for an item's `cssVars` and `css`, for
// adding them by hand. Keyframes stay at the top level, where Tailwind always
// keeps them.
export function manualCss({
  cssVars,
  css,
}: {
  cssVars?: CssVars;
  css?: CssRules;
}) {
  const parts: string[] = [];
  if (cssVars) {
    const { light = {} } = cssVars;
    const lines = Object.keys(light)
      .filter((key) => key !== "radius")
      .map((key) => `  --color-${key}: var(--${key});`);
    if (light.radius)
      lines.push(
        ...Object.entries(RADII).map(
          ([step, times]) =>
            `  --radius-${step}: ${times === 1 ? "var(--radius)" : `calc(var(--radius) * ${times})`};`,
        ),
      );
    parts.push(
      "@custom-variant dark (&:is(.dark *));\n",
      themeCss(cssVars),
      `@theme inline {\n${lines.join("\n")}\n}\n`,
    );
  }
  if (css) parts.push(`${itemCss(css)}\n`);
  return parts.join("\n");
}

const RADII = {
  sm: 0.6,
  md: 0.8,
  lg: 1,
  xl: 1.4,
  "2xl": 1.8,
  "3xl": 2.2,
  "4xl": 2.6,
};
