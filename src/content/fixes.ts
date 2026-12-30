// The Troubleshooting section of an item page, of its Markdown, and of the site's
// search. Apart from en.ts, which every page loads. The title is what the reader
// sees go wrong; backticks mark code; `id` is the row's link and must not change.
// `file` is the code under the text, fixes/{item}/{file}. A line there that ends
// in `// [!code --]` is one to remove: shown in the diff, left out of Copy.
export type Fix = { id: string; title: string; about: string; file?: string };

export const fixes: Record<string, Fix[]> = {
  "theme-toggle": [
    {
      id: "icon-does-not-turn",
      title: "The icon doesn’t turn",
      about:
        "Remove `disableTransitionOnChange` from your next-themes `ThemeProvider`. It also stops the icon from turning.",
      file: "theme-provider.tsx",
    },
    {
      id: "circle-does-not-play",
      title: "The circle doesn’t play",
      about:
        "It plays only when the page changes between light and dark. It also needs a browser with view transition types, and reduced motion off.",
    },
    {
      id: "system-icon-shows-first",
      title: "The System icon shows first",
      about:
        "In a `<head>` script, set `data-theme-mode` on `<html>` to the saved mode: `system`, `light` or `dark`. If React renders `<html>`, add `suppressHydrationWarning` to it.",
      file: "theme-mode-script.tsx",
    },
  ],
};
