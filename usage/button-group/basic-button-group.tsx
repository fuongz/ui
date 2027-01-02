import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

export function MessageActions() {
  return (
    <ButtonGroup aria-label="Message">
      <Button variant="outline">Archive</Button>
      <Button variant="outline">Report</Button>
      <Button variant="outline">Snooze</Button>
    </ButtonGroup>
  );
}
