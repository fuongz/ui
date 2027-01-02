import ComputerIcon from "@hugeicons/core-free-icons/ComputerIcon";
import Moon02Icon from "@hugeicons/core-free-icons/Moon02Icon";
import Sun03Icon from "@hugeicons/core-free-icons/Sun03Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "#/registry/ui/select";

const SIZES = ["xs", "sm", "default", "lg"] as const;

const THEMES = [
  { value: "light", label: "Light", icon: Sun03Icon },
  { value: "dark", label: "Dark", icon: Moon02Icon },
  { value: "system", label: "System", icon: ComputerIcon },
];

const ZONES = [
  "Auckland",
  "Bangkok",
  "Berlin",
  "Cairo",
  "Chicago",
  "Delhi",
  "Dubai",
  "Hanoi",
  "Istanbul",
  "Lagos",
  "Lima",
  "London",
  "Madrid",
  "Manila",
  "Mexico City",
  "Nairobi",
  "New York",
  "Paris",
  "Seoul",
  "Singapore",
  "Sydney",
  "Tokyo",
  "Toronto",
  "Zurich",
];

export default function SelectDemo() {
  return (
    <div className="flex w-full max-w-md flex-col items-center gap-4">
      <div className="flex flex-wrap items-center justify-center gap-3">
        {SIZES.map((size) => (
          <Select key={size} defaultValue="week">
            <SelectTrigger size={size} aria-label={`Range, size ${size}`}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="week">This week</SelectItem>
              <SelectItem value="month">This month</SelectItem>
            </SelectContent>
          </Select>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Select defaultValue="system">
          <SelectTrigger aria-label="Theme" className="w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {THEMES.map(({ value, label, icon }) => (
              <SelectItem key={value} value={value}>
                <HugeiconsIcon icon={icon} strokeWidth={2} />
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select>
          <SelectTrigger aria-label="Food" className="w-44">
            <SelectValue placeholder="Pick a food" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup>
              <SelectLabel>Fruit</SelectLabel>
              <SelectItem value="apple">Apple</SelectItem>
              <SelectItem value="banana">Banana</SelectItem>
              <SelectItem value="cherry" disabled>
                Cherry (sold out)
              </SelectItem>
            </SelectGroup>
            <SelectSeparator />
            <SelectGroup>
              <SelectLabel>Vegetables</SelectLabel>
              <SelectItem value="carrot">Carrot</SelectItem>
              <SelectItem value="potato">Potato</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select>
          <SelectTrigger aria-label="City" className="w-40">
            <SelectValue placeholder="Pick a city" />
          </SelectTrigger>
          <SelectContent>
            {ZONES.map((zone) => (
              <SelectItem key={zone} value={zone}>
                {zone}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        <Select multiple defaultValue={["email", "push"]}>
          <SelectTrigger aria-label="Notify by" className="w-44">
            <SelectValue placeholder="No alerts" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="email">Email</SelectItem>
            <SelectItem value="push">Push</SelectItem>
            <SelectItem value="sms">Text message</SelectItem>
          </SelectContent>
        </Select>

        <Select disabled defaultValue="free">
          <SelectTrigger aria-label="Plan" className="w-32">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="free">Free</SelectItem>
          </SelectContent>
        </Select>

        <div className="flex flex-col items-center gap-1.5">
          <Select>
            <SelectTrigger
              aria-label="Role"
              aria-invalid="true"
              aria-describedby="select-demo-error"
              className="w-40"
            >
              <SelectValue placeholder="Pick a role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="admin">Admin</SelectItem>
              <SelectItem value="member">Member</SelectItem>
            </SelectContent>
          </Select>
          <p id="select-demo-error" className="text-xs text-destructive">
            Pick a role.
          </p>
        </div>
      </div>
    </div>
  );
}
