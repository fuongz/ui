import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function AboutDialog() {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>About</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>About this app</DialogTitle>
          <DialogDescription>Version 2.4, updated today.</DialogDescription>
        </DialogHeader>
        <DialogFooter showCloseButton />
      </DialogContent>
    </Dialog>
  );
}
