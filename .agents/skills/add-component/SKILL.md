---
name: add-component
description: Add a new component to this shadcn registry, or rework an existing one, from the brief to the live page. Covers the API survey, the house measurements, every file an item touches, the checks, the owner's look on localhost and the commit. Use when asked to add, port, extract or restyle an item in src/registry, or to give one a demo, usage examples or props docs.
---

# Add a component

Eight steps, in order. The notes under **Seen** come from building
`command-palette`; read that item as the worked example.

## 1. Settle the brief

Write down three things before any code: what to take from the source, what to
leave out, and what will differ on purpose. Ask the owner only for what the
source and this file do not answer. A picture the owner sends shows a style; it
is not a spec unless they say so.

**Seen:** the palette took Lanework's frame and keyboard handling, and left its
app data and motion library behind.

## 2. Survey, then fix the API

1. Read the current shadcn version and how one or two others solve it.
2. Keep shadcn's part names and the way its parts are written. Build on Base UI
   when it covers the behavior. Add a package only if nothing here does the job.
3. Write the basic usage example now, before the component. If it is longer than
   shadcn's, the API is wrong: fix it here.
4. Code pasted from the shadcn docs should run with only the import changed.

**Seen:** rows needed a `value` that shadcn reads from the text. It was found
after the docs were written, and cost a change to the core.

## 3. Write it in `src/registry/ui/`

No comments, except tool directives and a copyright line for borrowed code.
Import with `@/registry/…`.

| What | Value |
| --- | --- |
| Text | `text-sm`, and `text-xs` for secondary. Fields: `text-base sm:text-sm` |
| Heights | 28, 32, 36, 40px. 36px is the default for buttons and rows |
| Hit area | 40px or more, with an `after:` layer that overlaps no neighbor |
| Radius | From `--radius`. Outer shell `calc(var(--radius)*1.6)`, rows `rounded-md`. Outer = inner + padding |
| Shadow | Dialog `shadow-xl`, small floating parts `shadow-sm dark:shadow-none`. None under buttons and keys |
| Color | Tokens only. Highlight `bg-foreground/8`, with a second cue that is not color |
| Icons | Hugeicons, `strokeWidth={2}`, `size-4`. No hand-drawn SVG |
| Keys | `Kbd` and `KbdGroup`, one keycap per key |
| Press | `active:translate-y-px`, no scale |
| Focus | `outline-ring focus-visible:outline-2 focus-visible:outline-offset-2` |
| Motion | CSS only, 150ms, `cubic-bezier(0.23,1,0.32,1)` for what slides, with a `motion-reduce:` form |
| Direction | Logical properties. Mirror arrows, and swap ← and → in right-to-left text |

For anything with a field or a list, also handle: an IME that is still composing
(Enter must not run), held keys, disabled rows, focus on close, and text that
matches without accents.

**Seen:** the palette arrived with its source app's own shadows, radii, font
sizes and icon strokes, and all of them had to be redone.

## 4. Wire it up

| File | What to add |
| --- | --- |
| `registry.json` | The item: title, a description under 68 characters, dependencies, `meta.credits` |
| `src/components/ui/{name}.ts` | A re-export of the registry file |
| `src/demos/{name}.tsx` | The demo. It must run when pasted into another project |
| `usage/{name}/*.tsx` | One short file per example, the basic one first by name |
| `src/content/en.ts` | `props`, and a heading in `examples` for each file when there are several |
| `src/components/site/item-picture.tsx` | The picture on its home card |
| `src/routes/items.$name.tsx` | Its name in `DRAWS_KEYS`, if the demo shows key symbols |
| `README.md` | Credit for anything borrowed, code or idea |
| `tests/{name}.test.tsx` | Roles and names, keys, disabled, open and close, and each bug fixed |

Write docs for a developer who is skimming. One or two short sentences per prop,
in common words: say what it does, then the one catch. "Button style." is a good
description. Do not coin terms: it is a submenu, not a sublevel.

## 5. Check

```sh
bun run gate
bun test
```

Fix what fails and run both again. Do not drive a browser and do not take
screenshots.

## 6. The owner looks

Give the localhost link, what changed, and what nobody has seen yet. Name these,
since they are what usually comes back: spacing between groups, borders, the
arrow keys and Esc, submenus, a scrolled list, the dark theme, a narrow screen.

Fix from the owner's pictures, then repeat step 5. If a fix belongs to the API,
change the component, not only the example.

## 7. Review once

When the owner is happy with how it looks, run `better-interface` on the item by
reading the code. Fix every finding, `LOW` included, and repeat step 5. Tell the
owner about any fix that changes the look.

## 8. Commit and push

Ask before each commit and each push. The item is one commit; using it on this
site is another. Every commit passes step 5 by itself.

A push to `main` deploys the site by itself: never run a deploy. Then check the
live page and `https://ui.phake.app/r/{name}.json`.
