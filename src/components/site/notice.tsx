import type { ReactNode } from "react";
import { createPortal } from "react-dom";
import { t } from "#/content/en";
import { Button } from "#/registry/ui/button";

// A line over the foot of the window, for what has no control left to report on.
// In the body: the header is a container, which can hold a fixed box in.
export function Notice({
  children,
  onClose,
}: {
  children: ReactNode;
  onClose?: () => void;
}) {
  return createPortal(
    <div className="fixed inset-x-4 bottom-4 z-50 mx-auto flex w-fit max-w-[min(28rem,calc(100%-2rem))] items-start gap-3 rounded-lg border bg-popover p-3 text-sm text-popover-foreground shadow-lg transition-[opacity,translate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-2 starting:opacity-0">
      {children}
      {onClose && (
        <Button
          variant="outline"
          size="xs"
          // 28px to look at, 44px to hit.
          className="relative after:absolute after:-inset-x-px after:-inset-y-[9px]"
          onClick={onClose}
        >
          {t.search.close}
        </Button>
      )}
    </div>,
    document.body,
  );
}
