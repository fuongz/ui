import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { CopyButton } from "#/components/site/copy-button";
import { t } from "#/content/en";
import { Button } from "#/registry/ui/button";

const text = t.item.ai;

// The button, and what it shows when the clipboard says no: the Markdown,
// selected. Two parts, so the text can go under the description.
export function useCopyForAI(markdown: string) {
  const [shown, setShown] = useState(false);
  const root = useRef<HTMLSpanElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const id = useId();

  const select = () => {
    flushSync(() => setShown(true));
    field.current?.focus();
    field.current?.select();
    // Selecting scrolls to the end; show the start.
    if (field.current) field.current.scrollTop = 0;
  };
  const close = () => {
    setShown(false);
    // The button that had focus is leaving.
    root.current?.querySelector("button")?.focus();
  };

  const button = (
    // The click is the button's own, on its way up: a new try takes the last
    // failure's text away. The span also gives the button 44px to hit.
    <span
      ref={root}
      className="contents [&_button]:relative [&_button]:after:absolute [&_button]:after:-inset-x-px [&_button]:after:-inset-y-[9px]"
      onClickCapture={() => setShown(false)}
    >
      <CopyButton
        text={markdown}
        what={text.what}
        labels={text.labels}
        failedMessage={text.failed}
        onFail={select}
      />
    </span>
  );
  const fallback = shown && (
    <div className="-mt-6 space-y-2 pb-10">
      <label htmlFor={id} className="block text-sm font-medium">
        {text.field}
      </label>
      <p id={`${id}-hint`} className="text-sm text-pretty">
        {text.failed}
      </p>
      <textarea
        ref={field}
        id={id}
        aria-describedby={`${id}-hint`}
        readOnly
        value={markdown}
        spellCheck={false}
        className="block h-48 w-full rounded-md border border-input bg-background p-3 font-mono text-base sm:text-sm"
      />
      <Button
        variant="outline"
        size="xs"
        // 28px to look at, 44px to hit.
        className="relative after:absolute after:-inset-x-px after:-inset-y-[9px]"
        onClick={close}
      >
        {text.close}
      </Button>
    </div>
  );

  return { button, fallback };
}
