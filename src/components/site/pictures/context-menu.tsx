import { t } from "#/content/en";

const row =
  "flex h-8 items-center rounded-[calc(var(--radius)*1.2-0.25rem-1px)] px-2";

// An area to right-click, and the menu that grows from a point in it. What it
// does is in styles/home-motion/context-menu.css.
export function ContextMenuPicture() {
  const { area, rows, remove } = t.demo.contextMenu;
  return (
    <div data-act="context-menu" className="relative w-56 max-w-full text-sm">
      <div className="flex h-32 items-center justify-center rounded-lg border border-foreground/25 border-dashed text-muted-foreground">
        {area}
      </div>
      <div
        data-part="context-menu-popup"
        className="absolute start-14 top-3 w-32 rounded-[calc(var(--radius)*1.2)] border bg-popover p-1 shadow-sm dark:border-foreground/25 dark:shadow-none"
      >
        {rows.map((name) => (
          <div key={name} className={row}>
            {name}
          </div>
        ))}
        <div className="my-1 h-px bg-border" />
        <div className={`relative isolate text-destructive ${row}`}>
          <span
            data-part="context-menu-highlight"
            className="absolute inset-0 -z-10 rounded-[inherit] bg-foreground/8 before:absolute before:inset-y-2 before:start-0.5 before:w-0.5 before:rounded-full before:bg-foreground forced-colors:border"
          />
          {remove}
        </div>
      </div>
    </div>
  );
}
