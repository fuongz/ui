import ArrowRight01Icon from "@hugeicons/core-free-icons/ArrowRight01Icon";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";

const menu =
  "rounded-[calc(var(--radius)*1.2)] border bg-popover p-1 shadow-sm dark:border-foreground/25 dark:shadow-none";
const row = "flex h-8 items-center justify-between px-2";

// An open menu, and the submenu its last row opens. What it does is in
// styles/home-motion/dropdown-menu.css.
export function DropdownMenuPicture() {
  const { rows, more } = t.demo.dropdownMenu;
  return (
    <div data-act="dropdown-menu" className="relative w-60 max-w-full text-sm">
      <div className={`relative isolate w-36 ${menu}`}>
        <div
          data-part="dropdown-menu-highlight"
          className="absolute inset-x-1 top-1 -z-10 h-8 rounded-[calc(var(--radius)*1.2-0.25rem-1px)] bg-foreground/8 before:absolute before:inset-y-2 before:start-0.5 before:w-0.5 before:rounded-full before:bg-foreground forced-colors:border"
        />
        {rows.map((name, index) => (
          <div key={name} className={row}>
            {name}
            {index === rows.length - 1 && (
              <Icon
                icon={ArrowRight01Icon}
                className="size-4 text-muted-foreground rtl:-scale-x-100"
              />
            )}
          </div>
        ))}
      </div>
      <div
        data-part="dropdown-menu-sub"
        className={`absolute start-36 top-16 w-24 ${menu}`}
      >
        {more.map((name) => (
          <div key={name} className={row}>
            {name}
          </div>
        ))}
      </div>
    </div>
  );
}
