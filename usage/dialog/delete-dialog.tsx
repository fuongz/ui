import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export function DeleteDialog({ onDelete }: { onDelete: () => void }) {
  return (
    <Dialog>
      <DialogTrigger render={<Button variant="outline" />}>
        Delete project
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Delete this project?</DialogTitle>
          <DialogDescription>You can’t undo this.</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose render={<Button variant="outline" />}>
            Keep it
          </DialogClose>
          <DialogClose
            render={<Button variant="destructive" />}
            onClick={onDelete}
          >
            Delete project
          </DialogClose>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
