import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { CodeBlock } from "#/components/site/code-block";
import { CommandBlock } from "#/components/site/command-block";
import { t } from "#/content/en";
import type { ItemBlocks } from "#/lib/highlighted";
import { getItem, usesAlias } from "#/lib/registry";

const text = t.item.manual;

type Step = { title: string; id?: string; content?: ReactNode };

// Installing by hand, in order: only the steps the item needs. The id "source"
// is where links to the old Source section land.
export function ManualSteps({
  blocks: { packages, requires, css, files },
}: {
  blocks: ItemBlocks;
}) {
  const steps: (Step | false)[] = [
    !!packages && {
      title: text.packages,
      content: <CommandBlock commands={packages} what={t.copy.packages} />,
    },
    requires.length > 0 && {
      title: text.requires,
      content: (
        <ul className="flex flex-wrap gap-x-4 gap-y-6 text-sm">
          {requires.map((name) => (
            <li key={name}>
              <Link
                to="/items/$name"
                params={{ name }}
                hash="manual"
                // 44px tall to hit.
                className="relative underline underline-offset-4 after:absolute after:inset-x-0 after:-inset-y-3"
              >
                {getItem(name)?.title}
              </Link>
            </li>
          ))}
        </ul>
      ),
    },
    !!css && {
      title: text.css,
      id: files.length > 0 ? undefined : "source",
      content: <CodeBlock block={css} />,
    },
    files.length > 0 && {
      title: text.files(files.length),
      id: "source",
      content: files.map((block) => (
        <CodeBlock key={block.label} block={block} />
      )),
    },
    usesAlias(files) && { title: text.paths },
  ];

  return (
    <ol className="space-y-6">
      {steps
        .filter((step) => !!step)
        .map(({ title, id, content }, index) => (
          <li key={title} id={id} className="scroll-mt-4 space-y-3">
            <p className="flex items-start gap-3 text-sm text-pretty">
              <span className="flex size-6 shrink-0 items-center justify-center rounded-full bg-muted font-mono text-xs tabular-nums">
                {index + 1}
              </span>
              <span className="min-w-0 pt-0.5">{title}</span>
            </p>
            {content && (
              <div className="min-w-0 space-y-3 sm:ms-9">{content}</div>
            )}
          </li>
        ))}
    </ol>
  );
}
