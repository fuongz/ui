import { Button } from "@/components/ui/button";

export function SaveButton({ saving }: { saving: boolean }) {
  return <Button processing={saving}>Save</Button>;
}
