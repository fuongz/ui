import { ItemList } from "#/components/site/item-list";
import { t } from "#/content/en";
import type { RegistryItem } from "#/lib/registry";

export function ComponentGrid({ items }: { items: RegistryItem[] }) {
  if (items.length) return <ItemList items={items} />;
  return (
    <div className="rounded-md border border-dashed px-3 py-6 text-sm">
      <p>{t.home.emptyTitle}</p>
      <p className="mt-1 text-muted-foreground">
        {t.home.emptyHint}{" "}
        <a
          href="/items/phake-theme"
          className="text-foreground underline underline-offset-4"
        >
          {t.installation.themeLink}
        </a>
      </p>
    </div>
  );
}
