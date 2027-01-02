// Also needs Button: shadcn@latest add https://ui.phake.app/r/button.json
// Also needs Kbd: shadcn@latest add https://ui.phake.app/r/kbd.json
import Copy01Icon from "@hugeicons/core-free-icons/Copy01Icon";
import Delete02Icon from "@hugeicons/core-free-icons/Delete02Icon";
import FloppyDiskIcon from "@hugeicons/core-free-icons/FloppyDiskIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "#/registry/ui/button";
import { Kbd, KbdGroup } from "#/registry/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "#/registry/ui/tooltip";

const TOOLS = [
  { label: "Save", icon: FloppyDiskIcon, keys: ["⌘", "S"] },
  { label: "Copy", icon: Copy01Icon },
  { label: "Delete", icon: Delete02Icon },
];

const SIDES = ["top", "right", "bottom", "left"] as const;

export default function TooltipDemo() {
  return (
    <TooltipProvider>
      <div className="flex flex-col items-center gap-4">
        <div className="flex items-center gap-3">
          {TOOLS.map(({ label, icon, keys }) => (
            <Tooltip key={label}>
              <TooltipTrigger
                aria-label={label}
                render={<Button variant="outline" size="icon" />}
              >
                <HugeiconsIcon icon={icon} strokeWidth={2} />
              </TooltipTrigger>
              <TooltipContent>
                {label}
                {keys && (
                  <KbdGroup>
                    {keys.map((key) => (
                      <Kbd key={key} variant="flat">
                        {key}
                      </Kbd>
                    ))}
                  </KbdGroup>
                )}
              </TooltipContent>
            </Tooltip>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          {SIDES.map((side) => (
            <Tooltip key={side}>
              <TooltipTrigger render={<Button variant="outline" />}>
                {side}
              </TooltipTrigger>
              <TooltipContent side={side}>Opens on the {side}</TooltipContent>
            </Tooltip>
          ))}
        </div>
      </div>
    </TooltipProvider>
  );
}
