import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "@/components/ui/popover";

export function StoragePopover() {
  return (
    <Popover>
      <PopoverTrigger render={<Button variant="outline" />}>
        Storage
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Storage</PopoverTitle>
          <PopoverDescription>
            You have used 8 GB of your 10 GB.
          </PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}
