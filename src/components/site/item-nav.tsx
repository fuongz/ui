import ArrowLeft02Icon from "@hugeicons/core-free-icons/ArrowLeft02Icon";
import ArrowRight02Icon from "@hugeicons/core-free-icons/ArrowRight02Icon";
import { Link } from "@tanstack/react-router";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { ordered, type RegistryItem } from "#/lib/registry";

const SIDES = {
  previous: {
    icon: ArrowLeft02Icon,
    box: "",
    text: "text-end",
    nudge: "motion-safe:arrow-point:[transform:translateX(-2px)]",
  },
  next: {
    icon: ArrowRight02Icon,
    box: "@min-[20rem]:col-start-2",
    text: "text-start",
    nudge: "motion-safe:arrow-point:[transform:translateX(2px)]",
  },
};

function ItemNavLink({
  side,
  item,
}: {
  side: keyof typeof SIDES;
  item: RegistryItem;
}) {
  const { icon, box, text, nudge } = SIDES[side];
  const direction = t.item.pager[side];
  const title = item.title ?? item.name;
  const arrow = (
    <Icon
      icon={icon}
      className={`size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] ${nudge}`}
    />
  );

  return (
    <Link
      to="/items/$name"
      params={{ name: item.name }}
      aria-label={t.item.pager.linkName(direction, title)}
      className={`group flex items-center gap-3 rounded-md border p-3 text-sm transition-[background-color,translate] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] hover:bg-muted active:translate-y-px active:bg-[color-mix(in_oklab,var(--muted),var(--foreground)_6%)] motion-reduce:active:translate-y-0 ${box}`}
    >
      {side === "previous" && arrow}
      <span className={`min-w-0 flex-1 wrap-anywhere ${text}`}>
        <span className="block text-muted-foreground">{direction}</span>
        <span className="block font-medium">{title}</span>
      </span>
      {side === "next" && arrow}
    </Link>
  );
}

export function ItemNav({ name }: { name: string }) {
  const index = ordered.findIndex((item) => item.name === name);
  const previous = ordered[index - 1];
  const next = ordered[index + 1];

  return (
    <nav aria-label={t.item.pager.label} className="@container border-t py-8">
      <div className="grid grid-cols-1 gap-3 @min-[20rem]:grid-cols-2">
        {previous && <ItemNavLink side="previous" item={previous} />}
        {next && <ItemNavLink side="next" item={next} />}
      </div>
    </nav>
  );
}
