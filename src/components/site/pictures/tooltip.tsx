import Copy01Icon from "@hugeicons/core-free-icons/Copy01Icon";
import { cn } from "cn";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { buttonVariants } from "#/registry/ui/button";

// One icon key. Its label shows while the card plays.
export function TooltipPicture() {
  return (
    <div data-act="tooltip" className="flex flex-col items-center gap-1">
      <span
        data-part="tooltip-label"
        className="rounded-md bg-foreground px-2 py-1.5 text-xs text-background forced-colors:border"
      >
        {t.demo.tooltip.label}
      </span>
      <span
        className={cn(
          buttonVariants({ variant: "outline", size: "icon" }),
          "pointer-events-none",
        )}
      >
        <Icon icon={Copy01Icon} />
      </span>
    </div>
  );
}
