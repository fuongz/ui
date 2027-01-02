import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export function TextTools() {
  return (
    <TooltipProvider>
      <div className="flex gap-2">
        <Tooltip>
          <TooltipTrigger
            aria-label="Bold"
            render={<Button variant="outline" size="icon" />}
          >
            B
          </TooltipTrigger>
          <TooltipContent>
            Bold <Kbd variant="flat">B</Kbd>
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger
            aria-label="Italic"
            render={<Button variant="outline" size="icon" />}
          >
            I
          </TooltipTrigger>
          <TooltipContent>
            Italic <Kbd variant="flat">I</Kbd>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}
