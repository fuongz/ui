import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { RadioGroup, RadioGroupItem } from "#/registry/ui/radio-group";

const GROUPS = [
  { label: "Plan", names: ["Free", "Team", "Business"] },
  { label: "Billing", names: ["Monthly", "Yearly"], invalid: true },
  { label: "Region", names: ["Europe", "Asia"], disabled: true },
];

export default function RadioGroupDemo() {
  return (
    <div className="flex w-full max-w-md flex-wrap justify-center gap-x-12 gap-y-6">
      {GROUPS.map(({ label, names, invalid, disabled }) => (
        <div key={label} className="flex flex-col">
          <p id={`radio-demo-${label}`} className="text-sm font-medium">
            {label}
          </p>
          <RadioGroup
            aria-labelledby={`radio-demo-${label}`}
            defaultValue={names[0]}
            disabled={disabled}
            className="gap-0"
          >
            {names.map((name) => (
              <label
                key={name}
                className="flex min-h-10 items-center gap-3 text-sm"
              >
                <RadioGroupItem
                  value={name}
                  aria-invalid={invalid}
                  aria-describedby={invalid ? "radio-demo-why" : undefined}
                />
                <span className={disabled ? "opacity-50" : undefined}>
                  {name}
                </span>
              </label>
            ))}
          </RadioGroup>
          {invalid && (
            <p
              id="radio-demo-why"
              className="flex items-center gap-1.5 text-sm"
            >
              <HugeiconsIcon
                icon={AlertCircleIcon}
                strokeWidth={2}
                aria-hidden="true"
                className="size-4 shrink-0 text-destructive"
              />
              Pick how to pay.
            </p>
          )}
        </div>
      ))}
    </div>
  );
}
