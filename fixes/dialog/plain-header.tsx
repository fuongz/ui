import {
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function RenameContent() {
  return (
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Rename file</DialogTitle>
        <DialogDescription>Everyone sees the new name.</DialogDescription>
      </DialogHeader>
      <DialogFooter showCloseButton />
    </DialogContent>
  );
}
