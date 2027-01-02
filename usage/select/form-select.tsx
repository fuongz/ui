import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export function InviteForm() {
  return (
    <form
      action="/invite"
      method="post"
      className="flex flex-col items-start gap-2"
    >
      <label htmlFor="role" className="text-sm font-medium">
        Role
      </label>
      <Select name="role" required>
        <SelectTrigger id="role" className="w-48">
          <SelectValue placeholder="Pick a role" />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="admin">Admin</SelectItem>
          <SelectItem value="member">Member</SelectItem>
          <SelectItem value="guest">Guest</SelectItem>
        </SelectContent>
      </Select>
      <Button type="submit">Send invite</Button>
    </form>
  );
}
