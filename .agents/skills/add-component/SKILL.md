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
| Text | 14px `text-sm`; 12px for secondary; 15px in buttons of 36px and up; `font-medium` at most. One size per row. Fields: `text-base sm:pointer-fine:text-sm`, as iOS zooms in on less than 16px |
| Spacing | 4, 6, 8, 12px inside a component; 12, 16, 32, 40px between blocks on a page. 12px from icon to text in a row |
| Heights | Buttons 28, 32, 36, 40px, border included; 36px is the default. Rows 32, 36 or 44px, and 40px or more on touch |
| Hit area | 40px or more, 44px on the site, with an `after:` layer that overlaps no neighbor. It starts inside the border: height − 2 + 2 × inset |
| Radius | From `--radius`: key 0.6, small part 0.8, control 1, popup 1.2, outer shell 1.6. Inner = outer − padding − border |
| Shadow | Dialog `shadow-xl`, small floating parts `shadow-sm dark:shadow-none`. None under buttons and keys |
| Color | Tokens only. Highlight `bg-foreground/8`, with a second cue that is not color |
| Field edge | `border-input`, the same light edge as Select and the outline Button, on fields, unticked checkboxes and radios. The owner chose it knowing it is below 3:1. `contrast-more:` raises `--input` past 3:1; `--input` is the one token to change |
| Icons | Hugeicons, `strokeWidth={2}`. `size-4` in a row; 12, 14 or 16px by button size. No hand-drawn SVG |
| Keys | `Kbd` and `KbdGroup`, one keycap per key |
| Press | `active:translate-y-px`, no scale |
| Focus | `focus-visible:outline-2 focus-visible:outline-offset-2`, in the color `Button` uses: `--ring` with 30% `--foreground` |
| Motion | CSS only. 150ms for color and presses; 200ms `cubic-bezier(0.23,1,0.32,1)` for what slides, turns or opens. Nothing on a keyboard shortcut. Each with a `motion-reduce:` form |
| Direction | Logical properties. Mirror arrows, and swap ← and → in right-to-left text |

These differ on purpose:

- **Padding:** 4px in a small popup or a frame, 8px in a dialog that holds a
  list. A dialog that holds a form: 20px (16px narrow), one left edge for text and fields.
- **Row height:** 32px in a popup, 36px in a dense list, 44px when the row is a
  heading that opens.
- **Row inset:** 8px in a popup, 10px in a dialog, 12px in a frame. Row text
  lines up with the trigger, field or label above it.
- **Row weight:** 500 for a heading that opens, 400 for data.

Each of these came back from the owner once:

- **A small popup has its own rhythm.** A dialog's spacing looks empty in it.
- **What floats over other parts gets `shadow-sm` in light and a stronger border
  in dark.** White on white with a gray border sticks to what is under it. Keys
  and buttons lie on the page, so they get no shadow.
- **Do not give one button a strip of its own.** Put it in a corner or at the
  end of a line that is already there.
- **An error is a red icon, text in the normal color, and a retry button beside
  it.** A whole red sentence shouts, and nobody should have to guess how to try
  again.
- **A tooltip shows only what cannot be seen already,** and must not look like a
  field.
- **Restyle what a library draws** before the owner sees it: font, sizes, colors
  and spacing. Its defaults look like another product.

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

First compare every size with the closest components here, and fix what differs
without a reason. When the look or the motion could go several ways, use the
`prototype` skill and let the owner pick on localhost. The drafts and the picker
never go into a commit.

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
