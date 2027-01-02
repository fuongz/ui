# phake/ui

A personal, public shadcn registry under the `@phake` namespace, with a static docs site.

## Run

Requires [mise](https://mise.jdx.dev).

```sh
mise trust && mise install
bun install
bun run dev       # http://localhost:3210
bun run gate      # build, class check, lint, typecheck
bun run preview   # build, then serve with wrangler dev on port 3210
bun run format
bun run test      # builds first; `bun run test kbd` runs one component
```

The output is `dist/client`: HTML, `404.html` and `r/*.json`.

## Add an item

1. Write the code in `src/registry/`. Import project code with `@/…`.
   No comments there, except ones a tool needs and, for borrowed code, one
   copyright line per source, together directly after the imports
   (`bun run lint` checks). Also record
   each source in the item's `meta.credits`: `name`, `url`, `author`,
   `authorUrl`, `license`, and `adapted` when only some parts came from it. Its
   page and Copy for AI show them under “Inspired by”, except shadcn/ui, where
   the whole registry starts. Where only an idea came
   from it and no code, give `inspired` and no `license`.
   Registry files import each other with `@/registry/…`, which the shadcn CLI rewrites on install; the site shows `@/components/ui/…`, the path in a reader's project.
2. Add an entry to `registry.json`.
3. For a preview, add `src/demos/{name}.tsx` (default export). Its Code tab
   shows that file, so write it to run when pasted into a reader's project:
   import components from `#/registry/ui/…` (shown as `@/components/ui/…`),
   nothing else of this site, and keep its text in the file. Where it uses an
   item that installing this one does not bring, say so in a comment with the
   `shadcn@latest add` command. A prop may let this site pass its own in place of
   a default (`demoProps` in `src/lib/demos.ts`).
4. For usage code on the item page, add `usage/{name}/*.tsx`: short whole files,
   one example each, as a project that installed the item would write them. With
   more than one, head each in `examples` in `src/content/en.ts`.
5. Run `bun run gate`, then look at the page.

A Troubleshooting row can show code: `fixes/{name}/{file}.tsx`, named in
`src/content/fixes.ts`. End a line to remove with `// [!code --]`.

For an item with files, also describe its props in `props` in
`src/content/en.ts`; `tests/props.test.ts` fails when they differ from the code.

The home list, item page and prerender pick it up. Restart `dev` to rebuild payloads.

Tokens live in `phake-theme` in `registry.json`; the site CSS is generated from it.

Files in `src/components/ui/` only re-export the registry component, so that
`shadcn add` in this repo does not create a second one.
UI text is in `src/content/en.ts`, a demo's in its own file. Item titles and descriptions are in `registry.json`.

## Credits

`@phake/accordion`, `@phake/button`, `@phake/command-palette`, `@phake/kbd`,
`@phake/select`, `@phake/spinner`, `@phake/tabs` and the `@phake/phake-theme` tokens are based on [shadcn/ui](https://ui.shadcn.com) by
[shadcn](https://github.com/shadcn) (MIT). Thank you! The notice is in
`public/licenses/shadcn-ui.txt`, and `accordion.tsx`, `button.tsx`, `command-palette.tsx`,
`kbd.tsx`, `select.tsx`, `spinner.tsx` and `tabs.tsx` keep its copyright line.
`@phake/dropdown-menu` and `@phake/context-menu` are based on it too, and keep
the line as well.

`@phake/input`, `@phake/input-group`, `@phake/checkbox` and `@phake/radio-group`
are based on shadcn/ui too, and their files keep its copyright line.

`@phake/button-group` is based on [shadcn/ui](https://ui.shadcn.com) too, and
`button-group.tsx` keeps its copyright line.

`@phake/popover`, `@phake/tooltip` and `@phake/dialog` are based on shadcn/ui
too, and their files keep its copyright line.

`@phake/sidebar` is based on shadcn/ui too, and `sidebar.tsx` keeps its
copyright line.

The `snake`, `split` and `wave` variants of `@phake/spinner` are adapted from
[loading.dev](https://loading.dev) by [Jakub Krehel](https://x.com/jakubkrehel)
([source](https://github.com/jakubkrehel/loading), version 0.6.2, MIT). Thank
you! The notice is in `public/licenses/loading-dev.txt`, and `spinner.tsx`
keeps its copyright line.

The way `@phake/frame` is divided into parts is inspired by
[coss ui](https://coss.com/ui) by [coss](https://coss.com). No code was copied.
Thank you!

The floating bar and the submenus of `@phake/command-palette` are inspired by
[Raycast](https://www.raycast.com). No code was copied. Thank you!

The file-type icons on code blocks come from
[`@pierre/trees`](https://github.com/pierrecomputer/pierre) (Apache-2.0); the
artwork is [Pierre VS Code Icons](https://github.com/pierrecomputer/vscode-icons)
(MIT). They are embedded at build time, and the notice ships with the site in
`public/licenses/pierre-icons.txt`.

`@phake/edited-files` installs `@pierre/trees` for the same icons and
[`@pierre/diffs`](https://github.com/pierrecomputer/pierre) (Apache-2.0) for the
diff, with that package's light and dark themes recolored for contrast.

The GitHub mark in the header is from
[Octicons](https://github.com/primer/octicons) (MIT), with the notice in
`public/licenses/octicons.txt`.

The site's code font is
[Ioskeley Mono](https://github.com/ahatem/IoskeleyMono) by
[Ahmed Hatem](https://github.com/ahatem), built with
[Iosevka](https://github.com/be5invis/Iosevka) by
[Renzhi Li](https://github.com/be5invis) (SIL OFL 1.1), with the notice in
`public/licenses/ioskeley-mono.txt`. The file in `src/assets/fonts/` is a Latin
subset of the Regular weight, version 2.2.0, without ligatures, with the font’s
own narrow forms so that each character takes one column;
`scripts/subset-font.py` makes it from the release’s Regular file.

## Deploy

Cloudflare Workers static assets, configured in `wrangler.jsonc`.

Pushing to `main` deploys: Cloudflare runs `bun run build`, then `wrangler deploy`,
which puts it on `ui.phake.app`. Its build machine has no mise, so `registry` and
`build` are plain package scripts, and `packageManager` in `package.json` pins the
same Bun as `mise.toml`. Run the gate before you push.

Pages are static files. Only `/r/*` runs code, `worker/index.ts`, so that Workers
Logs shows which payloads are asked for. Page views go to the analytics in
`src/lib/analytics.ts`, on the live site only.
