import { cn } from "cn";
import { t } from "#/content/en";
import { buttonVariants } from "#/registry/ui/button";

// A popover: its key latched down, and the open panel under it, off to a side.
export function PopoverPicture() {
  const { trigger, title, body } = t.demo.popover;
  return (
    <div
      data-act="popover"
      className="flex w-52 max-w-full flex-col gap-1 text-sm"
    >
      <span
        data-part="popover-trigger"
        className={cn(
          buttonVariants({ variant: "outline" }),
          "pointer-events-none self-start [--key-fill:var(--key-hover)]",
        )}
      >
        {trigger}
      </span>
      <div
        data-part="popover-panel"
        className="ms-6 flex flex-col gap-1 rounded-[calc(var(--radius)*1.2)] border bg-popover p-3 shadow-sm dark:border-foreground/25 dark:shadow-none"
      >
        <span className="font-medium">{title}</span>
        <span className="text-muted-foreground">{body}</span>
      </div>
    </div>
  );
}
