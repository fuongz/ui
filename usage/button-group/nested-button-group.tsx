import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

export function Pager() {
  return (
    <ButtonGroup aria-label="Pages">
      <ButtonGroup>
        <Button variant="outline">1</Button>
        <Button variant="outline">2</Button>
        <Button variant="outline">3</Button>
      </ButtonGroup>
      <ButtonGroup>
        <Button variant="outline">Previous</Button>
        <Button variant="outline">Next</Button>
      </ButtonGroup>
    </ButtonGroup>
  );
}
