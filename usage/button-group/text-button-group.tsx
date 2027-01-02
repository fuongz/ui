import { Button } from "@/components/ui/button";
import { ButtonGroup, ButtonGroupText } from "@/components/ui/button-group";
import { Input } from "@/components/ui/input";

export function SiteAddress() {
  return (
    <ButtonGroup aria-label="Site address">
      <ButtonGroupText render={<label htmlFor="address">https://</label>} />
      <Input
        id="address"
        aria-label="Site address, after https://"
        placeholder="example.com"
      />
      <Button variant="outline">Visit</Button>
    </ButtonGroup>
  );
}
