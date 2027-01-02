// Also needs Button: shadcn@latest add https://ui.phake.app/r/button.json
// and Input: shadcn@latest add https://ui.phake.app/r/input.json
import { useState } from "react";
import { Button } from "#/registry/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "#/registry/ui/dialog";
import { Input } from "#/registry/ui/input";

const FIELDS = [
  { name: "name", label: "Name", value: "Alex Kim" },
  { name: "username", label: "Username", value: "alexkim" },
];

const TERMS = Array.from(
  { length: 14 },
  (_, index) =>
    `${index + 1}. Be kind to the other people on your team, and keep your password to yourself.`,
);

function EditProfile() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger render={<Button variant="outline" />}>
        Edit profile
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit profile</DialogTitle>
          <DialogDescription>Others on your team see these.</DialogDescription>
        </DialogHeader>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            setOpen(false);
          }}
        >
          <div className="flex flex-col gap-4">
            {FIELDS.map(({ name, label, value }) => (
              <label key={name} className="flex flex-col gap-2">
                <span className="font-medium">{label}</span>
                <Input name={name} defaultValue={value} />
              </label>
            ))}
          </div>
          <DialogFooter>
            <DialogClose render={<Button variant="outline" />}>
              Cancel
            </DialogClose>
            <Button type="submit" kbd="↵">
              Save
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default function DialogDemo() {
  return (
    <div className="flex flex-wrap items-center justify-center gap-3">
      <EditProfile />

      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          Read the terms
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Terms of use</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col gap-3 text-muted-foreground">
            {TERMS.map((term) => (
              <p key={term}>{term}</p>
            ))}
          </div>
          <DialogFooter showCloseButton />
        </DialogContent>
      </Dialog>

      <Dialog>
        <DialogTrigger render={<Button variant="outline" />}>
          Project settings
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Settings for quarterly-report-final-version-for-review
            </DialogTitle>
            <DialogDescription>Deleting asks you once more.</DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Dialog>
              <DialogTrigger render={<Button variant="destructive" />}>
                Delete project
              </DialogTrigger>
              <DialogContent showCloseButton={false}>
                <DialogHeader>
                  <DialogTitle>Delete this project?</DialogTitle>
                  <DialogDescription>You can’t undo this.</DialogDescription>
                </DialogHeader>
                <DialogFooter>
                  <DialogClose render={<Button variant="outline" />}>
                    Keep it
                  </DialogClose>
                  <DialogClose render={<Button variant="destructive" />}>
                    Delete project
                  </DialogClose>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
