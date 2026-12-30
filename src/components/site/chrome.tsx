import { cn } from "cn";
import { t } from "#/content/en";

// What the header and the footer share.

export function Wordmark() {
  return (
    <>
      <span className="text-muted-foreground">ui/</span>
      {t.site}
    </>
  );
}

// The signature: a step wedge from background to foreground, like the
// calibration strip on a print sheet. Built from tokens, so it flips with them.
const STEPS = [6, 12, 20, 32, 46, 62, 80, 100];

// It opens the page and, turned round, closes it.
export function Wedge({ closing }: { closing?: boolean }) {
  return (
    <div
      aria-hidden="true"
      className={cn("flex h-1.5", closing && "flex-row-reverse")}
    >
      {STEPS.map((step, index) => (
        <span
          key={step}
          className={cn(
            "flex-1",
            !closing &&
              "motion-safe:animate-[strip-in_300ms_cubic-bezier(0.23,1,0.32,1)_backwards]",
          )}
          style={{
            animationDelay: closing ? undefined : `${index * 40}ms`,
            background: `color-mix(in oklab, var(--foreground) ${step}%, var(--background))`,
          }}
        />
      ))}
    </div>
  );
}

// 44px tall to hit; larger text is already taller than that.
export const tall =
  "relative after:absolute after:inset-x-0 after:inset-y-[min(0px,calc((100%-44px)/2))]";
