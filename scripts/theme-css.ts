import registry from "../registry.json" with { type: "json" };
import {
  type CssRules,
  type CssVars,
  itemCss,
  themeCss,
  themeMapping,
} from "../src/lib/theme-css.ts";

const items = registry.items as unknown as {
  name: string;
  css?: CssRules;
  cssVars?: CssVars;
}[];
const theme = items.find((item) => item.name === "phake-theme");
if (!theme?.cssVars)
  throw new Error("registry.json: phake-theme has no cssVars");

// The site does not install its own items, so it needs their CSS and tokens from
// here.
const tokens = items
  .flatMap((item) =>
    item !== theme && item.cssVars ? themeCss(item.cssVars) : [],
  )
  .join("\n");
const rules = items
  .map((item) => (item.css ? itemCss(item.css) : ""))
  .filter(Boolean)
  .join("\n");

await Bun.write(
  new URL("../src/styles/theme.generated.css", import.meta.url),
  `/* Generated from registry.json. Do not edit. */\n${themeCss(theme.cssVars)}\n${themeMapping(theme.cssVars)}\n${tokens}\n${rules}\n`,
);
