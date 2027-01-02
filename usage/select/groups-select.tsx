import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function TimeZoneSelect() {
  return (
    <Select defaultValue="ict">
      <SelectTrigger aria-label="Time zone" className="w-56">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectGroup>
          <SelectLabel>Asia</SelectLabel>
          <SelectItem value="ict">Indochina</SelectItem>
          <SelectItem value="jst">Japan</SelectItem>
        </SelectGroup>
        <SelectSeparator />
        <SelectGroup>
          <SelectLabel>Europe</SelectLabel>
          <SelectItem value="gmt">Greenwich</SelectItem>
          <SelectItem value="cet">Central Europe</SelectItem>
        </SelectGroup>
      </SelectContent>
    </Select>
  );
}
