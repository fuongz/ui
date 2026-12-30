import { useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { CodeBlock } from "#/components/site/code-block";
import type { ShownFix } from "#/lib/highlighted";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "#/registry/ui/accordion";

// Each problem is a row that opens on its cause and fix. Without scripts no row
// can open, so every text shows, and the keys and buttons go (styles/app.css).
export function FixList({ fixes }: { fixes: ShownFix[] }) {
  const router = useRouter();
  const [open, setOpen] = useState<string[]>([]);

  // The URL's hash opens its row and moves focus there: on arrival, after the
  // router has scrolled and the page has taken focus, and from the search. The
  // row's button is there while closed, so focus need not wait for the opening.
  useEffect(() => {
    const reveal = () => {
      const id = location.hash.slice(1);
      if (!fixes.some((fix) => fix.id === id)) return;
      const row = document.getElementById(id);
      setOpen((now) => (now.includes(id) ? now : [...now, id]));
      row?.querySelector("button")?.focus({ preventScroll: true });
      return row;
    };
    // Asked for again on this page: the router may see nothing to scroll for.
    // Opening grows the row downwards only, so its top is already in place.
    const again = () => reveal()?.scrollIntoView();
    const frame = requestAnimationFrame(reveal);
    const unsubscribe = router.subscribe("onRendered", reveal);
    window.addEventListener("hashchange", again);
    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      window.removeEventListener("hashchange", again);
    };
  }, [fixes, router]);

  return (
    <Accordion
      multiple
      value={open}
      onValueChange={setOpen}
      className="noscript:**:data-[slot=accordion-key]:hidden noscript:**:data-[slot=accordion-trigger]:cursor-auto noscript:**:data-[slot=button]:hidden"
    >
      {fixes.map(({ id, title, about, block }) => (
        <AccordionItem key={id} id={id} value={id} className="scroll-mt-4">
          <AccordionTrigger>{title}</AccordionTrigger>
          <AccordionContent data-fix-panel="">
            <p>
              {about.split("`").map((part, index) =>
                index % 2 ? (
                  // biome-ignore lint/suspicious/noArrayIndexKey: fixed text, never reordered
                  <code key={index} className="font-mono wrap-anywhere">
                    {part}
                  </code>
                ) : (
                  part
                ),
              )}
            </p>
            {block && <CodeBlock block={block} flat />}
          </AccordionContent>
        </AccordionItem>
      ))}
    </Accordion>
  );
}
