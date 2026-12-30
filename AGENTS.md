# Checked rules

Run `bun run gate` before reporting done.

| Rule                                                      | Checked by                          |
| --------------------------------------------------------- | ----------------------------------- |
| Registry imports stay portable (see below)                | `bun run lint`                      |
| Site code (outside `src/registry/`) uses `#/`, never `@/` | `bun run lint`                      |
| Aliases in `components.json` start with `#/`              | `bun run lint`                      |
| Biome format and lint                                     | `bun run lint`                      |
| Strict TypeScript                                         | `bun run typecheck` (after `build`) |
| `registry.json` is valid and `phake-theme` has `cssVars`  | `bun run build`                     |
| Every item page prerenders                                | `bun run build`                     |

Portable means: packages, files of the same item, or `@/registry/`,
`@/components/ui/`, `@/hooks/`, `@/lib/utils`. See `scripts/check-imports.ts`.

# Adding or changing a component

In this order, for every item in `src/registry/`:

1. **Survey, then build.** Look at the current shadcn version and how others
   solve it. Start from the shadcn source and keep its API.
2. **Run the gate.** No browser tests: do not write or run tests that drive
   Chrome. Say what changed and where to look; the owner checks it on localhost.
3. **Review with the `better-*` skills** (start with `better-interface`), fix
   what they find, then repeat step 2.
