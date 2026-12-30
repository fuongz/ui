import {
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { t } from "#/content/en";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/registry/ui/tabs";

const METHODS = ["cli", "manual"] as const;
type Method = (typeof METHODS)[number];

// Links that lead into the manual steps. "source" was a section of its own.
const MANUAL_HASHES = ["manual", "source"];

// The two ways to install. Both are in the page: without scripts both show, and
// find in page opens the other one where the browser can.
export function InstallTabs({
  cli,
  manual,
}: {
  cli: ReactNode;
  manual: ReactNode;
}) {
  const [method, setMethod] = useState<Method>("cli");
  const panels = useRef<Partial<Record<Method, HTMLDivElement | null>>>({});
  const content = { cli, manual };

  // React only writes `hidden` as a boolean, so "until-found" is set here.
  useLayoutEffect(() => {
    for (const name of METHODS)
      if (name !== method)
        panels.current[name]?.setAttribute("hidden", "until-found");
  }, [method]);

  useEffect(() => {
    const found = METHODS.map((name) => {
      const panel = panels.current[name];
      // Now, not later: the browser scrolls to the match next.
      const open = () => flushSync(() => setMethod(name));
      panel?.addEventListener("beforematch", open);
      return () => panel?.removeEventListener("beforematch", open);
    });

    let frame = 0;
    const fromHash = (scroll: boolean) => {
      const id = location.hash.slice(1);
      if (!MANUAL_HASHES.includes(id)) return;
      setMethod("manual");
      // The browser, or the router, could not jump to what was hidden. A frame
      // later, when the router has put a new page at its top.
      frame = requestAnimationFrame(() => {
        if (scroll || window.scrollY === 0)
          document.getElementById(id)?.scrollIntoView();
      });
    };
    // On arrival, a page that has its place back keeps it.
    fromHash(false);
    const follow = () => fromHash(true);
    window.addEventListener("hashchange", follow);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("hashchange", follow);
      for (const stop of found) stop();
    };
  }, []);

  return (
    <Tabs value={method} onValueChange={setMethod} className="block">
      <TabsList
        variant="line"
        activateOnFocus
        aria-label={t.item.method}
        className="noscript:hidden"
      >
        {METHODS.map((name) => (
          <TabsTrigger key={name} value={name}>
            {t.item.manual[name]}
          </TabsTrigger>
        ))}
      </TabsList>
      {METHODS.map((name) => (
        <TabsContent
          key={name}
          value={name}
          keepMounted
          ref={(element) => {
            panels.current[name] = element;
          }}
          data-install-panel=""
          hidden={name !== method}
          // Or find in page would skip what is hidden.
          inert={false}
          className="rounded-sm text-base"
        >
          {/* The space is inside: a hidden panel keeps its own box. */}
          <div
            id={name === "manual" ? name : undefined}
            className="scroll-mt-24 space-y-3 pt-2"
          >
            <h3 className="hidden text-sm font-medium noscript:block">
              {t.item.manual[name]}
            </h3>
            {content[name]}
          </div>
        </TabsContent>
      ))}
    </Tabs>
  );
}
