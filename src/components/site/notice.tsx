import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { t } from "#/content/en";
import { Button } from "#/registry/ui/button";

// A line over the foot of the window, for what has no control left to report on.
// In the body: the header is a container, which can hold a fixed box in.
type Content = { children: ReactNode; onClose?: () => void };

// Longer than the way out, so the timer never cuts it short. A timer rather
// than `transitionend`, which never comes with reduced motion or in a hidden tab.
const GONE_AFTER = 200;

export function Notice({
  open,
  children,
  onClose,
}: Content & { open: boolean }) {
  // `here` outlasts `open` by the way out. `turn` gives a notice that arrives
  // during it a box of its own, so it comes in and is announced as new.
  const [was, setWas] = useState({ open: false, here: false, turn: 0 });
  if (open !== was.open)
    setWas({
      open,
      here: open || was.here,
      turn: open && was.here ? was.turn + 1 : was.turn,
    });

  // What it said while open: the caller may have nothing left to pass.
  const last = useRef<Content>({ children });
  useLayoutEffect(() => {
    if (open) last.current = { children, onClose };
  });

  useEffect(() => {
    if (open || !was.here) return;
    const timer = setTimeout(
      () => setWas((now) => ({ ...now, here: false })),
      GONE_AFTER,
    );
    return () => clearTimeout(timer);
  }, [open, was.here]);

  if (!was.here) return null;
  const shown = open ? { children, onClose } : last.current;

  return createPortal(
    <div
      key={was.turn}
      // On its way out it takes no press and no focus.
      inert={!open}
      className={`fixed inset-x-4 bottom-4 z-50 mx-auto flex w-fit max-w-[min(28rem,calc(100%-2rem))] items-start gap-3 rounded-lg border bg-popover p-3 text-sm text-popover-foreground shadow-sm dark:border-foreground/25 dark:shadow-none transition-[opacity,translate] ease-[cubic-bezier(0.23,1,0.32,1)] starting:translate-y-2 starting:opacity-0 ${open ? "duration-200" : "translate-y-2 opacity-0 duration-150"}`}
    >
      {shown.children}
      {shown.onClose && (
        <Button
          variant="outline"
          size="xs"
          // 28px to look at, 44px to hit.
          className="relative after:absolute after:-inset-x-px after:-inset-y-[9px]"
          onClick={shown.onClose}
        >
          {t.search.close}
        </Button>
      )}
    </div>,
    document.body,
  );
}
