import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { Input } from "#/registry/ui/input";

const SIZES = ["xs", "sm", "default", "lg"] as const;

const TYPES = [
  { type: "email", label: "Email", placeholder: "you@example.com" },
  { type: "password", label: "Password", placeholder: "8 characters or more" },
  { type: "search", label: "Search", placeholder: "Search projects" },
  { type: "number", label: "Seats", placeholder: "5" },
  { type: "date", label: "Start date", placeholder: undefined },
  {
    type: "date",
    label: "End date",
    placeholder: undefined,
    defaultValue: "2026-03-31",
  },
  { type: "file", label: "Avatar", placeholder: undefined },
];

export default function InputDemo() {
  return (
    <div className="flex w-full max-w-md flex-col gap-6">
      <div className="flex flex-col gap-3">
        {SIZES.map((size) => (
          <Input
            key={size}
            size={size}
            aria-label={`Name, size ${size}`}
            placeholder={`Size ${size}`}
          />
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {TYPES.map(({ type, label, placeholder, defaultValue }) => (
          <label key={label} className="flex min-w-0 flex-col gap-1.5 text-sm">
            {label}
            <Input
              type={type}
              placeholder={placeholder}
              defaultValue={defaultValue}
            />
          </label>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex min-w-0 flex-col gap-1.5">
          <label htmlFor="input-demo-error" className="text-sm">
            Work email
          </label>
          <Input
            id="input-demo-error"
            defaultValue="ada@"
            aria-invalid="true"
            aria-describedby="input-demo-why"
          />
          <p id="input-demo-why" className="flex items-center gap-1.5 text-sm">
            <HugeiconsIcon
              icon={AlertCircleIcon}
              strokeWidth={2}
              aria-hidden="true"
              className="size-4 shrink-0 text-destructive"
            />
            Enter a full address.
          </p>
        </div>
        <label className="flex min-w-0 flex-col gap-1.5 text-sm">
          Account ID
          <Input disabled defaultValue="acct_7Q2M" />
        </label>
      </div>
    </div>
  );
}
