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
| Every class in `src/` has CSS in the build                | `bun run gate` (after `build`)      |
| A button widened with `after:` is hit at 40px or more     | `bun run gate`                      |

Portable means: packages, files of the same item, or `@/registry/`,
`@/components/ui/`, `@/hooks/`, `@/lib/utils`. See `scripts/check-imports.ts`.

# Adding or changing a component

For every item in `src/registry/`, follow the `add-component` skill,
`.agents/skills/add-component/SKILL.md`: brief, survey and API, code, wiring,
gate, the owner's look, one `better-interface` review, commit.

No browser tests: do not write or run tests that drive Chrome. Say what changed
and where to look; the owner checks it on localhost.
