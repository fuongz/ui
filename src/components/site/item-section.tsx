import { type ReactNode, useId } from "react";

// A section of an item page: a heading above its content. The contents
// list links to `id` and moves focus to it.
export function ItemSection({
  id,
  title,
  children,
}: {
  id: string;
  title: string;
  children: ReactNode;
}) {
  const heading = useId();

  return (
    <section id={id} tabIndex={-1} aria-labelledby={heading} className="pt-10">
      <h2 id={heading} className="mb-4 text-lg font-medium">
        {title}
      </h2>
      <div className="min-w-0 space-y-3">{children}</div>
    </section>
  );
}
