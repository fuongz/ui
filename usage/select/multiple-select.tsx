import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function AlertSelect() {
  return (
    <Select multiple defaultValue={["email"]}>
      <SelectTrigger aria-label="Notify by" className="w-56">
        <SelectValue placeholder="No alerts" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="email">Email</SelectItem>
        <SelectItem value="push">Push</SelectItem>
        <SelectItem value="sms">Text message</SelectItem>
      </SelectContent>
    </Select>
  );
}
