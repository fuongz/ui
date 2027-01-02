import Cancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon";
import { cn } from "cn";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { buttonVariants } from "#/registry/ui/button";
import { inputVariants } from "#/registry/ui/input";
import { Kbd } from "#/registry/ui/kbd";

// A small dialog: the frame, the panel in it, and its keys.
export function DialogPicture() {
  const { title, body, cancel, save } = t.demo.dialog;
  return (
    <div
      data-act="dialog"
      className="w-56 max-w-full rounded-[calc(var(--radius)*1.6)] text-sm"
    >
      <div
        data-part="dialog-panel"
        className="rounded-[calc(var(--radius)*1.6)] border-4 border-muted bg-popover shadow-xl ring-1 ring-foreground/10 [--dialog-inner:calc(var(--radius)*1.6-0.25rem)]"
      >
        <div className="relative flex items-center justify-between gap-3 bg-muted py-1 ps-3 pe-2 after:absolute after:inset-x-0 after:top-full after:h-(--dialog-inner) after:rounded-t-(--dialog-inner) after:shadow-[0_0_0_var(--dialog-inner)_var(--muted)] after:[clip-path:inset(0)]">
          <span className="font-medium">{title}</span>
          <span
            data-slot="button"
            data-press="button"
            data-beat="1"
            className={cn(
              buttonVariants({ variant: "outline", size: "xs" }),
              "pointer-events-none w-10 px-0 pointer-coarse:size-7 pointer-coarse:border-transparent pointer-coarse:bg-transparent pointer-coarse:pb-0 pointer-coarse:shadow-none",
            )}
          >
            <span className="pointer-coarse:hidden">Esc</span>
            <Icon
              icon={Cancel01Icon}
              className="hidden size-4 pointer-coarse:block"
            />
          </span>
        </div>
        <div className="p-3">
          <span
            className={cn(
              inputVariants({ size: "sm" }),
              "relative flex items-center",
            )}
          >
            {body}
          </span>
        </div>
        <div className="relative flex justify-end gap-2 bg-muted p-1.5 before:absolute before:inset-x-0 before:bottom-full before:h-(--dialog-inner) before:rounded-b-(--dialog-inner) before:shadow-[0_0_0_var(--dialog-inner)_var(--muted)] before:[clip-path:inset(0)]">
          <span
            data-slot="button"
            className={cn(
              buttonVariants({ variant: "outline", size: "sm" }),
              "pointer-events-none",
            )}
          >
            {cancel}
          </span>
          <span
            data-slot="button"
            className={cn(
              buttonVariants({ size: "sm" }),
              "pointer-events-none pointer-coarse:pe-3!",
            )}
          >
            {save}
            <Kbd variant="flat" className="pointer-coarse:hidden">
              ↵
            </Kbd>
          </span>
        </div>
      </div>
    </div>
  );
}
