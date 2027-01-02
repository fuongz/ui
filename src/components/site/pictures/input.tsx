import { cn } from "cn";
import type { CSSProperties } from "react";
import { t } from "#/content/en";
import { inputVariants } from "#/registry/ui/input";

// A labelled field that is typed into and cleared again.
export function InputPicture() {
  const { label, placeholder, typed } = t.demo.input;
  const letters = [...typed];
  return (
    <div
      data-act="input"
      className="flex w-44 max-w-full flex-col gap-1.5 text-sm"
    >
      {label}
      <span className={cn(inputVariants(), "relative flex items-center")}>
        <span
          data-part="input-placeholder"
          className="absolute start-3 text-muted-foreground"
        >
          {placeholder}
        </span>
        <span className="whitespace-pre">
          {letters.map((letter, index) => (
            <span
              // biome-ignore lint/suspicious/noArrayIndexKey: the letters of one word, never reordered
              key={index}
              data-part="input-letter"
              style={
                {
                  "--input-at": (index + 1) / letters.length,
                } as CSSProperties
              }
            >
              {letter}
            </span>
          ))}
        </span>
      </span>
    </div>
  );
}
