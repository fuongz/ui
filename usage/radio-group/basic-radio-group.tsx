import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const row = "flex min-h-10 items-center gap-3 text-sm";

export function PlanPicker() {
  return (
    <RadioGroup aria-label="Plan" defaultValue="free" className="gap-0">
      <label className={row}>
        <RadioGroupItem value="free" />
        Free
      </label>
      <label className={row}>
        <RadioGroupItem value="team" />
        Team
      </label>
    </RadioGroup>
  );
}
