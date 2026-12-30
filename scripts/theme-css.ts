import registry from "../registry.json" with { type: "json" };
import {
  type CssRules,
  itemCss,
  themeCss,
  themeMapping,
} from "../src/lib/theme-css.ts";

const theme = registry.items.find((item) => item.name === "phake-theme");
if (!theme?.cssVars)
  throw new Error("registry.json: phake-theme has no cssVars");

// The site does not install its own items, so it needs their CSS from here.
const rules = registry.items
  .map((item) =>
    "css" in item ? itemCss(item.css as unknown as CssRules) : "",
  )
  .filter(Boolean)
  .join("\n");

await Bun.write(
  new URL("../src/styles/theme.generated.css", import.meta.url),
  `/* Generated from registry.json. Do not edit. */\n${themeCss(theme.cssVars)}\n${themeMapping(theme.cssVars)}\n${rules}\n`,
);
