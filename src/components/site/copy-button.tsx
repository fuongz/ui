import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import Copy01Icon from "@hugeicons/core-free-icons/Copy01Icon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import { useEffect, useState } from "react";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { Button, buttonVariants } from "#/registry/ui/button";

const STATES = ["action", "done", "failed"] as const;

const ICONS = { action: Copy01Icon, done: Tick02Icon, failed: AlertCircleIcon };

export function CopyButton({
  text,
  what,
  onFail,
  labels = t.copy,
  failedMessage = t.copy.failedMessage,
}: {
  text: string;
  what: string;
  onFail: () => void;
  labels?: Record<(typeof STATES)[number], string>;
  failedMessage?: string;
}) {
  const [state, setState] = useState<(typeof STATES)[number]>("action");

  // A failure stays until the next attempt: it says what to do instead.
  useEffect(() => {
    if (state !== "done") return;
    const timer = setTimeout(() => setState("action"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  async function copy() {
    // Cleared first, so a second failure is announced again.
    setState("action");
    try {
      await navigator.clipboard.writeText(text);
      setState("done");
    } catch {
      onFail();
      setState("failed");
    }
  }

  return (
    <>
      <span className="ms-auto grid shrink-0 justify-items-end">
        {/* Holds the widest state's room, so the file name never rewraps. */}
        {STATES.map((s) => (
          <span
            key={s}
            aria-hidden="true"
            className={buttonVariants({
              variant: "outline",
              size: "xs",
              className: "invisible col-start-1 row-start-1 h-0",
            })}
          >
            <span data-icon="inline-start" className="size-3" />
            {labels[s]}
          </span>
        ))}
        <Button
          variant="outline"
          size="xs"
          // 28px to look at, 44px to hit.
          className="relative col-start-1 row-start-1 after:absolute after:-inset-x-px after:-inset-y-[9px]"
          onClick={copy}
        >
          {/* All three stay mounted, so the icon cross-fades. */}
          <span data-icon="inline-start" className="grid">
            {STATES.map((s) => (
              <Icon
                key={s}
                icon={ICONS[s]}
                className={`col-start-1 row-start-1 transition-[opacity,scale,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] ${s === state ? "" : "scale-50 opacity-0 blur-xs"}`}
              />
            ))}
          </span>
          {labels[state]}
          <span className="sr-only"> {what}</span>
        </Button>
      </span>
      <span aria-live="polite" className="sr-only">
        {state === "done" && t.copy.doneMessage(what)}
        {state === "failed" && failedMessage}
      </span>
    </>
  );
}
