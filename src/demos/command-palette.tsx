// Also needs Button: shadcn@latest add https://ui.phake.app/r/button.json
import Calculator01Icon from "@hugeicons/core-free-icons/Calculator01Icon";
import Calendar03Icon from "@hugeicons/core-free-icons/Calendar03Icon";
import Copy01Icon from "@hugeicons/core-free-icons/Copy01Icon";
import Delete02Icon from "@hugeicons/core-free-icons/Delete02Icon";
import File01Icon from "@hugeicons/core-free-icons/File01Icon";
import PencilEdit01Icon from "@hugeicons/core-free-icons/PencilEdit01Icon";
import Settings01Icon from "@hugeicons/core-free-icons/Settings01Icon";
import SmileIcon from "@hugeicons/core-free-icons/SmileIcon";
import UserIcon from "@hugeicons/core-free-icons/UserIcon";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react";
import { useEffect, useRef, useState } from "react";
import { Button } from "#/registry/ui/button";
import {
  Command,
  CommandBar,
  CommandDescription,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandShortcut,
} from "#/registry/ui/command-palette";
import { Kbd, KbdGroup } from "#/registry/ui/kbd";

const icon = (svg: IconSvgElement) => (
  <HugeiconsIcon icon={svg} strokeWidth={2} aria-hidden="true" />
);

export default function CommandPaletteDemo() {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState("");
  const trigger = useRef<HTMLButtonElement>(null);

  // ⌘K or Ctrl K, unless this button is in a hidden panel.
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== "k" || !(event.metaKey || event.ctrlKey))
        return;
      if (event.altKey || event.shiftKey || event.repeat || event.isComposing)
        return;
      if (!trigger.current || trigger.current.closest("[hidden]")) return;
      event.preventDefault();
      setOpen((open) => !open);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const run = (what: string) => {
    setOpen(false);
    setDone(`Chose “${what}”.`);
  };

  return (
    <>
      <Button
        ref={trigger}
        variant="outline"
        aria-keyshortcuts="Meta+K Control+K"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
      >
        Open palette
        <KbdGroup aria-hidden="true">
          <Kbd variant="flat">⌘</Kbd>
          <Kbd variant="flat">K</Kbd>
        </KbdGroup>
      </Button>
      <p role="status" className="min-h-5 text-sm text-muted-foreground">
        {done}
      </p>
      <CommandDialog open={open} onOpenChange={setOpen}>
        <Command>
          <CommandInput shortcut={["⌘", "K"]} />
          <CommandList>
            <CommandEmpty>No results. Try another word.</CommandEmpty>
            <CommandGroup heading="Suggestions">
              <CommandItem onSelect={run}>
                {icon(Calendar03Icon)}
                <CommandItemText>
                  Calendar
                  <CommandDescription>See your week</CommandDescription>
                </CommandItemText>
              </CommandItem>
              <CommandItem verb="Search" onSelect={run}>
                {icon(SmileIcon)}
                Search emoji
                <CommandHint>Extension</CommandHint>
              </CommandItem>
              <CommandItem disabled>
                {icon(Calculator01Icon)}
                Calculator
                <CommandHint>Unavailable</CommandHint>
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading="Files">
              <CommandItem
                onSelect={run}
                crumb={
                  <>
                    {icon(File01Icon)}
                    Report.pdf
                  </>
                }
                actions={
                  <>
                    <CommandItem verb="Copy" onSelect={run}>
                      {icon(Copy01Icon)}
                      Copy link
                    </CommandItem>
                    <CommandItem verb="Rename" onSelect={run}>
                      {icon(PencilEdit01Icon)}
                      Rename
                    </CommandItem>
                    <CommandItem verb="Delete" destructive onSelect={run}>
                      {icon(Delete02Icon)}
                      Delete
                    </CommandItem>
                  </>
                }
              >
                {icon(File01Icon)}
                <CommandItemText>
                  Report.pdf
                  <CommandDescription>Has more actions</CommandDescription>
                </CommandItemText>
              </CommandItem>
            </CommandGroup>
            <CommandGroup heading="Settings">
              <CommandItem onSelect={run}>
                {icon(UserIcon)}
                Profile
                <CommandShortcut keys={["⌘", "P"]} />
              </CommandItem>
              <CommandItem onSelect={run}>
                {icon(Settings01Icon)}
                Preferences
                <CommandShortcut keys={["⌘", ","]} />
              </CommandItem>
            </CommandGroup>
          </CommandList>
          <CommandBar />
        </Command>
      </CommandDialog>
    </>
  );
}
