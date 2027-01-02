// The Troubleshooting section of an item page, of its Markdown, and of the site's
// search. Apart from en.ts, which every page loads. The title is what the reader
// sees go wrong; backticks mark code; `id` is the row's link and must not change.
// `file` is the code under the text, fixes/{item}/{file}. A line there that ends
// in `// [!code --]` is one to remove: shown in the diff, left out of Copy.
export type Fix = { id: string; title: string; about: string; file?: string };

export const fixes: Record<string, Fix[]> = {
  "command-palette": [
    {
      id: "hint-in-the-name",
      title: "A row’s name includes its hint",
      about:
        "Search, `onSelect` and the submenu’s title get `CalendarApp`, not `Calendar`. In a server component, a row can’t tell its label from a `CommandHint`, `CommandDescription` or `CommandShortcut` text inside it. Give such a row a `value`.",
      file: "row-value.tsx",
    },
  ],
  dialog: [
    {
      id: "header-not-on-the-frame",
      title: "The header or footer doesn’t sit on the frame",
      about:
        "Put `DialogHeader` and `DialogFooter` directly in `DialogContent`, or in a `<form>` directly inside it. The header also has to come first. Inside your own wrapper, the header stays plain, and a padded wrapper pushes the footer out of line.",
      file: "plain-header.tsx",
    },
  ],
  select: [
    {
      id: "trigger-shows-the-value",
      title: "The button shows the value, not the text",
      about:
        "`Select` finds the text in the `SelectItem` elements written inside it. It can’t see items added by your own component or by a slow server component. In a server component, another component with the same `value` can also take an item’s place. In these cases, pass `items` to `Select`.",
      file: "own-items.tsx",
    },
  ],
  "theme-toggle": [
    {
      id: "icon-does-not-turn",
      title: "The icon doesn’t turn",
      about:
        "Remove `disableTransitionOnChange` from your next-themes `ThemeProvider`. That setting also stops the icon from turning.",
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
