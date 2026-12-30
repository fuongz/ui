import { CodeBlock } from "#/components/site/code-block";
import { t } from "#/content/en";
import type { Block } from "#/lib/highlighted";

// One example stands alone; more than one each get a heading.
export function UsageList({ blocks }: { blocks: Block[] }) {
  return (
    <div className="space-y-8">
      {blocks.map((block) => (
        <div key={block.label} className="space-y-3">
          {blocks.length > 1 && (
            <h3 className="text-sm font-medium">
              {t.item.examples[block.label]}
            </h3>
          )}
          <CodeBlock block={block} what={block.label} />
        </div>
      ))}
    </div>
  );
}
