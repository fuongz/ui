// Also needs Button: shadcn@latest add https://ui.phake.app/r/button.json
// and Input: shadcn@latest add https://ui.phake.app/r/input.json
// and Select: shadcn@latest add https://ui.phake.app/r/select.json
import Add01Icon from "@hugeicons/core-free-icons/Add01Icon";
import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import MinusSignIcon from "@hugeicons/core-free-icons/MinusSignIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "#/registry/ui/button";
import {
  ButtonGroup,
  ButtonGroupSeparator,
  ButtonGroupText,
} from "#/registry/ui/button-group";
import { Input } from "#/registry/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "#/registry/ui/select";

const VARIANTS = ["outline", "default", "secondary", "destructive"] as const;

export default function ButtonGroupDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      {VARIANTS.map((variant) => (
        <ButtonGroup key={variant} aria-label={`Message, ${variant}`}>
          <Button variant={variant}>Archive</Button>
          <Button variant={variant}>Report</Button>
          <Button variant={variant}>Snooze</Button>
        </ButtonGroup>
      ))}

      <ButtonGroup aria-label="Save">
        <Button>Save</Button>
        <ButtonGroupSeparator />
        <Button size="icon" aria-label="More ways to save">
          <HugeiconsIcon icon={ArrowDown01Icon} strokeWidth={2} />
        </Button>
      </ButtonGroup>

      <ButtonGroup className="w-full" aria-label="Price">
        <Select defaultValue="usd">
          <SelectTrigger aria-label="Currency">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="usd">USD</SelectItem>
            <SelectItem value="eur">EUR</SelectItem>
            <SelectItem value="vnd">VND</SelectItem>
          </SelectContent>
        </Select>
        <Input aria-label="Amount" inputMode="decimal" placeholder="0.00" />
        <ButtonGroupText>/ month</ButtonGroupText>
      </ButtonGroup>

      <div className="flex flex-wrap items-start justify-center gap-4">
        <ButtonGroup aria-label="Pages">
          <ButtonGroup>
            <Button variant="outline" size="sm">
              1
            </Button>
            <Button variant="outline" size="sm">
              2
            </Button>
          </ButtonGroup>
          <ButtonGroup>
            <Button variant="outline" size="sm">
              Previous
            </Button>
            <Button variant="outline" size="sm">
              Next
            </Button>
          </ButtonGroup>
        </ButtonGroup>

        <ButtonGroup orientation="vertical" aria-label="Zoom">
          <Button variant="outline" size="icon" aria-label="Zoom in">
            <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
          </Button>
          <Button variant="outline" size="icon" aria-label="Zoom out">
            <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />
          </Button>
        </ButtonGroup>
      </div>

      <ButtonGroup aria-label="Draft">
        <Button variant="outline" disabled>
          Undo
        </Button>
        <Button variant="outline" processing>
          Saving
        </Button>
        <Button variant="outline">Publish</Button>
      </ButtonGroup>
    </div>
  );
}
