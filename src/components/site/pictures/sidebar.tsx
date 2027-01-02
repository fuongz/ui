import Analytics01Icon from "@hugeicons/core-free-icons/Analytics01Icon";
import Home01Icon from "@hugeicons/core-free-icons/Home01Icon";
import InboxIcon from "@hugeicons/core-free-icons/InboxIcon";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";

const icons = [Home01Icon, InboxIcon, Analytics01Icon];

// A sidebar folding to its icons and back. What it does is in
// styles/home-motion/sidebar.css.
export function SidebarPicture() {
  const { team, rows } = t.demo.sidebar;
  return (
    <div
      data-act="sidebar"
      className="-my-4 flex h-44 w-72 max-w-full gap-1 rounded-[calc(var(--radius)*1.6)] border bg-muted p-1.5 text-sm"
    >
      <div
        data-part="sidebar-panel"
        className="flex shrink-0 flex-col gap-0.5 overflow-hidden"
      >
        <div className="flex h-8 shrink-0 items-center gap-2 px-1.5">
          <span className="size-5 shrink-0 rounded-[calc(var(--radius)*0.6)] bg-foreground" />
          <span data-part="sidebar-text">{team}</span>
        </div>
        {rows.map((name, index) => (
          <div
            key={name}
            className={
              index === 0
                ? "flex h-8 shrink-0 translate-y-px items-center gap-2 rounded-[calc(var(--radius)*0.6)] bg-[oklch(from_var(--muted)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.114_-_0.025)_c_h)] px-2 font-medium shadow-[inset_0_0_0_1px_oklch(from_var(--muted)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.224_-_0.08)_c_h)] contrast-more:shadow-[inset_0_0_0_1px_var(--foreground)] forced-colors:outline forced-colors:-outline-offset-1"
                : "flex h-8 shrink-0 items-center gap-2 px-2"
            }
          >
            <Icon icon={icons[index] ?? Home01Icon} className="size-4" />
            <span data-part="sidebar-text">{name}</span>
          </div>
        ))}
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2 rounded-[calc(var(--radius)*1.2)] border bg-background p-2 shadow-sm dark:shadow-none">
        <div className="h-2 w-1/3 rounded-full bg-muted" />
        <div className="flex-1 rounded-[var(--radius)] bg-muted" />
      </div>
    </div>
  );
}
