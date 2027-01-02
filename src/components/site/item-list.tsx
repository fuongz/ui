import ArrowUpRight01Icon from "@hugeicons/core-free-icons/ArrowUpRight01Icon";
import { Link } from "@tanstack/react-router";
import { useEffect } from "react";
import { Icon } from "#/components/site/icon";
import { ItemShowcase } from "#/components/site/item-picture";
import { startWave } from "#/lib/home-wave";
import type { RegistryItem } from "#/lib/registry";

export function ItemList({ items }: { items: RegistryItem[] }) {
  // Does something only on the first load of the home page.
  useEffect(startWave, []);

  return (
    <div className="@container">
      <ul className="grid grid-cols-1 gap-4 @min-[34rem]:grid-cols-2">
        {items.map((item) => (
          // An odd last card takes the whole row.
          <li
            key={item.name}
            data-card=""
            className="flex min-w-0 flex-col rounded-2xl border @min-[34rem]:last:odd:col-span-2"
          >
            <ItemShowcase name={item.name} />
            {/* The name is the one link; its ::after covers this strip. */}
            {/* Its ::before is the hover background and the focus ring, inset
                like the showcase. */}
            <div className="group relative isolate flex-1 before:absolute before:inset-1.5 before:-z-10 before:rounded-[calc(1rem-0.375rem-1px)] before:outline-(--focus) before:-outline-offset-2 has-focus-visible:before:outline-2 [@media(hover:hover)_and_(pointer:fine)]:hover:before:bg-muted/50 active:before:bg-muted!">
              <div className="flex items-start gap-3 px-4 py-3.5">
                <div className="min-w-0 flex-1">
                  <h2
                    data-name={item.name}
                    // As wide as the name, the shape the page's title has.
                    className="w-fit text-base font-medium wrap-anywhere"
                  >
                    <Link
                      to="/items/$name"
                      params={{ name: item.name }}
                      className="after:absolute after:inset-0 after:rounded-b-[calc(1rem-1px)] focus-visible:outline-hidden"
                    >
                      {item.title ?? item.name}
                    </Link>
                  </h2>
                  <p className="mt-1 text-sm text-balance text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                {/* Level with the name, so neighbours match. Gives its width to the
                    text when large type squeezes it. */}
                <Icon
                  icon={ArrowUpRight01Icon}
                  data-arrow=""
                  className="mt-1 size-4 shrink-0 text-muted-foreground transition-transform duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] row-lit:text-foreground motion-safe:row-lit:[transform:translate(2px,-2px)] @max-[16rem]:hidden"
                />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
