import ArrowLeft01Icon from "@hugeicons/core-free-icons/ArrowLeft01Icon";
import Delete02Icon from "@hugeicons/core-free-icons/Delete02Icon";
import RefreshIcon from "@hugeicons/core-free-icons/RefreshIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
} from "#/registry/ui/context-menu";

export default function ContextMenuDemo() {
  const [grid, setGrid] = useState(true);
  const [zoom, setZoom] = useState("100");

  return (
    <ContextMenu>
      <ContextMenuTrigger className="flex h-36 w-full max-w-xs items-center justify-center rounded-lg border border-dashed px-4 text-center text-sm text-muted-foreground">
        Right-click or press and hold here
      </ContextMenuTrigger>
      <ContextMenuContent className="w-52">
        <ContextMenuItem>
          <HugeiconsIcon
            icon={ArrowLeft01Icon}
            strokeWidth={2}
            className="rtl:-scale-x-100"
          />
          Back
          <ContextMenuShortcut keys={["⌘", "["]} />
        </ContextMenuItem>
        <ContextMenuItem>
          <HugeiconsIcon icon={RefreshIcon} strokeWidth={2} />
          Reload
          <ContextMenuShortcut keys={["⌘", "R"]} />
        </ContextMenuItem>
        <ContextMenuSub>
          <ContextMenuSubTrigger inset>Zoom</ContextMenuSubTrigger>
          <ContextMenuSubContent>
            <ContextMenuRadioGroup value={zoom} onValueChange={setZoom}>
              <ContextMenuRadioItem value="75">75%</ContextMenuRadioItem>
              <ContextMenuRadioItem value="100">100%</ContextMenuRadioItem>
              <ContextMenuRadioItem value="150">150%</ContextMenuRadioItem>
            </ContextMenuRadioGroup>
          </ContextMenuSubContent>
        </ContextMenuSub>
        <ContextMenuSeparator />
        <ContextMenuGroup>
          <ContextMenuLabel>Show</ContextMenuLabel>
          <ContextMenuCheckboxItem checked={grid} onCheckedChange={setGrid}>
            Grid
          </ContextMenuCheckboxItem>
        </ContextMenuGroup>
        <ContextMenuSeparator />
        <ContextMenuItem variant="destructive">
          <HugeiconsIcon icon={Delete02Icon} strokeWidth={2} />
          Delete page
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
}
