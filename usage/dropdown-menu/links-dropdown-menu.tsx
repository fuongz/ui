import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function AccountMenu() {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="outline" />}>
        Account
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem render={<a href="/profile" />}>
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem render={<a href="/billing" />}>
          Billing
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
