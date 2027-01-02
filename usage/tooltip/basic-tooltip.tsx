import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function ArchiveButton() {
  return (
    <Tooltip>
      <TooltipTrigger render={<Button variant="outline" />}>
        Archive
      </TooltipTrigger>
      <TooltipContent>Hide it from the list</TooltipContent>
    </Tooltip>
  );
}
