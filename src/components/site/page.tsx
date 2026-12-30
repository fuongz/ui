import type { ReactNode } from "react";
import { getItem } from "#/lib/registry";

export function PageTitle({
  title,
  action,
  children,
}: {
  title: ReactNode;
  action?: ReactNode;
  children?: ReactNode;
}) {
  const heading = (
    <h1 className="min-w-0 text-2xl font-medium break-words sm:text-3xl">
      {title}
    </h1>
  );

  return (
    <div className="pt-8 pb-10 sm:pt-14">
      {action ? (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3">
          {heading}
          {action}
        </div>
      ) : (
        heading
      )}
      {children && (
        <p className="mt-3 max-w-prose text-muted-foreground">{children}</p>
      )}
    </div>
  );
}

export function ItemName({ name }: { name: string }) {
  return (
    // In the card's font and as wide as the title: the one becomes the other.
    <span data-name={name} className="block w-fit">
      {getItem(name)?.title ?? name}
    </span>
  );
}
