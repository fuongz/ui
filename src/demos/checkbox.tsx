import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { useState } from "react";
import { Checkbox } from "#/registry/ui/checkbox";

const CHANNELS = ["Email", "Push", "Text message"];
const row = "flex min-h-10 items-center gap-3 text-sm";

export default function CheckboxDemo() {
  const [chosen, setChosen] = useState(["Email"]);
  const all = chosen.length === CHANNELS.length;

  return (
    <div className="flex w-full max-w-md flex-wrap justify-center gap-x-12 gap-y-4">
      <div className="flex flex-col">
        <label className={row}>
          <Checkbox
            checked={all}
            indeterminate={!all && chosen.length > 0}
            onCheckedChange={(next) => setChosen(next ? CHANNELS : [])}
          />
          All notifications
        </label>
        {CHANNELS.map((channel) => (
          <label key={channel} className={`${row} ps-8`}>
            <Checkbox
              checked={chosen.includes(channel)}
              onCheckedChange={(next) =>
                setChosen(
                  next
                    ? [...chosen, channel]
                    : chosen.filter((name) => name !== channel),
                )
              }
            />
            {channel}
          </label>
        ))}
      </div>

      <div className="flex flex-col">
        <label className={row}>
          <Checkbox aria-invalid="true" aria-describedby="checkbox-demo-why" />
          Accept the terms (required)
        </label>
        <p
          id="checkbox-demo-why"
          className="flex items-center gap-1.5 pb-2 text-sm"
        >
          <HugeiconsIcon
            icon={AlertCircleIcon}
            strokeWidth={2}
            aria-hidden="true"
            className="size-4 shrink-0 text-destructive"
          />
          Accept them to continue.
        </p>
        <label className={row}>
          <Checkbox disabled defaultChecked />
          <span className="opacity-50">Security alerts</span>
        </label>
        <label className={row}>
          <Checkbox disabled />
          <span className="opacity-50">Beta features</span>
        </label>
        <label className={row}>
          <Checkbox readOnly defaultChecked />
          Set by your admin
        </label>
      </div>
    </div>
  );
}
