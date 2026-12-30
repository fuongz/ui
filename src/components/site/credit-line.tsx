import { creditSentence } from "#/lib/credits";
import type { Credit } from "#/lib/registry";

export function CreditLine({ credits }: { credits: Credit[] }) {
  return (
    <p className="text-sm text-pretty text-muted-foreground">
      {creditSentence(credits).map((part) =>
        typeof part === "string" ? (
          part
        ) : (
          <a
            key={part.href}
            href={part.href}
            className="text-foreground underline decoration-foreground/30 underline-offset-4 hover:decoration-foreground"
          >
            {part.text}
          </a>
        ),
      )}
    </p>
  );
}
