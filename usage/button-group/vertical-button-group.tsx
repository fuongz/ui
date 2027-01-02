import Add01Icon from "@hugeicons/core-free-icons/Add01Icon";
import MinusSignIcon from "@hugeicons/core-free-icons/MinusSignIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { Button } from "@/components/ui/button";
import { ButtonGroup } from "@/components/ui/button-group";

export function Zoom() {
  return (
    <ButtonGroup orientation="vertical" aria-label="Zoom">
      <Button variant="outline" size="icon" aria-label="Zoom in">
        <HugeiconsIcon icon={Add01Icon} strokeWidth={2} />
      </Button>
      <Button variant="outline" size="icon" aria-label="Zoom out">
        <HugeiconsIcon icon={MinusSignIcon} strokeWidth={2} />
      </Button>
    </ButtonGroup>
  );
}
