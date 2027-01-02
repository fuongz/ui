import {
  Command,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command-palette";

export default function Page() {
  return (
    <Command>
      <CommandInput />
      <CommandList>
        <CommandItem value="Calendar">
          Calendar
          <CommandHint>App</CommandHint>
        </CommandItem>
      </CommandList>
    </Command>
  );
}
