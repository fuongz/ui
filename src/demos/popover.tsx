// Also needs Button: shadcn@latest add https://ui.phake.app/r/button.json
import { Button } from "#/registry/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "#/registry/ui/popover";

const FIELDS = [
  { name: "width", label: "Width", value: "320px" },
  { name: "height", label: "Height", value: "auto" },
];

const CHANGES = Array.from({ length: 16 }, (_, index) => ({
  version: `1.${16 - index}`,
  note: "Small fixes and faster loading.",
}));

export default function PopoverDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          Dimensions
        </PopoverTrigger>
        <PopoverContent>
          <PopoverHeader>
            <PopoverTitle>Dimensions</PopoverTitle>
            <PopoverDescription>The size of the panel.</PopoverDescription>
          </PopoverHeader>
          {FIELDS.map(({ name, label, value }) => (
            <label key={name} className="flex items-center gap-3">
              <span className="w-14 shrink-0">{label}</span>
              <input
                name={name}
                defaultValue={value}
                className="h-8 min-w-0 flex-1 rounded-[calc(var(--radius)*0.9)] border border-input bg-background px-3 text-base outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] focus-visible:outline-2 focus-visible:outline-offset-2 sm:pointer-fine:text-sm dark:bg-card"
              />
            </label>
          ))}
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger render={<Button variant="outline" />}>
          What’s new
        </PopoverTrigger>
        <PopoverContent align="start">
          <PopoverTitle>What’s new</PopoverTitle>
          <ul className="flex flex-col gap-2">
            {CHANGES.map(({ version, note }) => (
              <li key={version} className="flex gap-3">
                <span className="w-9 shrink-0 tabular-nums">{version}</span>
                <span className="text-muted-foreground">{note}</span>
              </li>
            ))}
          </ul>
        </PopoverContent>
      </Popover>

      <Popover>
        <PopoverTrigger disabled render={<Button variant="outline" />}>
          Disabled
        </PopoverTrigger>
        <PopoverContent>
          <PopoverTitle>Nothing here</PopoverTitle>
        </PopoverContent>
      </Popover>
    </div>
  );
}
