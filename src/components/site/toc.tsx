import { useRouter } from "@tanstack/react-router";
import {
  type MouseEvent,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { t } from "#/content/en";

export type TocSection = { id: string; title: string };

// A section is being read once its top passes this line, in rem from the top of
// the window. As low as it can be: when the shortest section is brought to the
// top, the next one still starts below it.
const LINE = 11;

// A section chosen by a click or by the URL's hash. It stays current, wherever
// the jump to it could end, until the page leaves `at`.
type Pin = { id: string; at: number; arrived: boolean };

const near = (a: number, b: number) => Math.abs(a - b) <= 2;

const line = () =>
  LINE * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);

// Where the page ends up when `section` is scrolled into view.
function destination(section: Element) {
  const margin = Number.parseFloat(getComputedStyle(section).scrollMarginTop);
  const to = window.scrollY + section.getBoundingClientRect().top - margin;
  const end = document.documentElement.scrollHeight - window.innerHeight;
  return Math.max(0, Math.min(to, end));
}

// A 1px mark at one end of the document: in view means the page is there.
function mark(css: string) {
  const element = document.createElement("div");
  element.ariaHidden = "true";
  element.style.cssText = `height:1px;width:1px;${css}`;
  document.body.append(element);
  return element;
}

function useCurrentSection(ids: string[]) {
  const router = useRouter();
  // The server's answer too: a page starts at its top.
  const [current, setCurrent] = useState(ids[0] as string);
  const actions = useRef({
    choose: (_id: string) => {},
    scrolled: () => {},
  });

  useEffect(() => {
    const sections = ids.flatMap((id) => document.getElementById(id) ?? []);
    const passed = new Set<Element>();
    const ends = new Set<Element>();
    const top = mark("position:absolute;top:0;left:0");
    const bottom = mark("margin-top:-1px");
    let pin: Pin | undefined;

    const first = ids[0] as string;
    const atEnd = () => (ends.has(bottom) ? (ids.at(-1) as string) : undefined);
    const update = () =>
      setCurrent(
        pin?.id ??
          (ends.has(top) ? first : atEnd()) ??
          sections.findLast((section) => passed.has(section))?.id ??
          first,
      );
    const collect =
      (into: Set<Element>) => (entries: IntersectionObserverEntry[]) => {
        for (const { target, isIntersecting } of entries)
          if (isIntersecting) into.add(target);
          else into.delete(target);
        update();
      };
    // Counted from the top, in pixels, so made again when the window changes.
    let reading: IntersectionObserver;
    const read = () => {
      reading?.disconnect();
      passed.clear();
      reading = new IntersectionObserver(collect(passed), {
        rootMargin: `100000px 0px ${line() - window.innerHeight}px 0px`,
      });
      for (const section of sections) reading.observe(section);
    };
    read();
    addEventListener("resize", read);
    const edges = new IntersectionObserver(collect(ends));
    edges.observe(top);
    edges.observe(bottom);

    const release = () => {
      pin = undefined;
      update();
    };
    const onScroll = () => {
      if (!pin) return;
      if (near(window.scrollY, pin.at)) pin.arrived = true;
      else if (pin.arrived) release();
    };
    // A smooth scroll that the reader stopped on the way.
    const onScrollEnd = () => {
      if (pin && !pin.arrived && !near(window.scrollY, pin.at)) release();
    };
    // Not every browser ends a smooth scroll for a wheel or a finger.
    const byHand = () => {
      if (!pin || pin.arrived) return;
      window.scrollTo({ top: window.scrollY, behavior: "instant" });
      release();
    };
    const HAND = ["wheel", "touchstart"] as const;
    for (const type of HAND) addEventListener(type, byHand, { passive: true });
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("scrollend", onScrollEnd);

    // A code block that opens or closes moves the destination, or the page.
    const resized = new ResizeObserver(() => {
      const section = pin && document.getElementById(pin.id);
      if (!pin || !section) return;
      pin.at = pin.arrived ? window.scrollY : destination(section);
    });
    resized.observe(document.body);

    actions.current = {
      choose(id) {
        pin = { id, at: Number.NaN, arrived: false };
        update();
      },
      scrolled() {
        const section = pin && document.getElementById(pin.id);
        if (!pin || !section) return;
        pin.at = destination(section);
        pin.arrived = near(window.scrollY, pin.at);
      },
    };

    // A hash from a link, a reload, Back or Forward. The router has scrolled:
    // where the jump would have put the page, the hash counts as a click. A
    // reload or a return to some other place follows the scroll.
    const fromHash = () => {
      // A click's own navigation: the click decides.
      if (pin && Number.isNaN(pin.at)) return;
      pin = undefined;
      const id = location.hash.slice(1);
      const section = ids.includes(id) && document.getElementById(id);
      if (section && near(window.scrollY, destination(section)))
        pin = { id, at: window.scrollY, arrived: true };
      update();
    };
    const frame = requestAnimationFrame(fromHash);
    const unsubscribe = router.subscribe("onRendered", fromHash);

    return () => {
      cancelAnimationFrame(frame);
      unsubscribe();
      reading.disconnect();
      removeEventListener("resize", read);
      edges.disconnect();
      resized.disconnect();
      for (const type of HAND) removeEventListener(type, byHand);
      removeEventListener("scroll", onScroll);
      removeEventListener("scrollend", onScrollEnd);
      top.remove();
      bottom.remove();
    };
  }, [ids, router]);

  return [current, actions] as const;
}

// The page's sections, in the margin to the right where there is one. It comes
// before the content, and its links jump without scripts.
export function Toc({ sections }: { sections: TocSection[] }) {
  const router = useRouter();
  const label = useId();
  // By value, so a render of the page does not start the observers again.
  const key = sections.map((section) => section.id).join(" ");
  const ids = useMemo(() => key.split(" "), [key]);
  const [current, actions] = useCurrentSection(ids);

  const jump = async (event: MouseEvent, id: string) => {
    const { button, metaKey, ctrlKey, shiftKey, altKey } = event;
    if (button || metaKey || ctrlKey || shiftKey || altKey) return;
    const section = document.getElementById(id);
    if (!section) return;
    event.preventDefault();
    actions.current.choose(id);
    // The router writes the URL, and remembers where each entry was left; the
    // scrolling is done here, after it has taken that note.
    if (location.hash !== `#${id}`)
      await router.navigate({
        to: ".",
        hash: id,
        resetScroll: false,
        hashScrollIntoView: false,
      });
    // A later click wins.
    if (location.hash !== `#${id}`) return;
    section.focus({ preventScroll: true });
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    section.scrollIntoView({ behavior: still ? "instant" : "smooth" });
    actions.current.scrolled();
  };

  return (
    <div className="absolute inset-y-0 start-full ms-4 hidden w-44 @min-[72rem]/page:block print:hidden">
      {/* Where it starts is where it sticks, so it does not move. A low window
          lets it rise, and scroll by itself. */}
      <nav
        aria-labelledby={label}
        className="sticky top-[min(6.625rem,25svh)] mt-10 max-h-[calc(100svh-min(6.625rem,25svh))] overflow-y-auto p-1 text-sm"
      >
        <p id={label} className="mb-2 px-2 text-xs text-muted-foreground">
          {t.item.onThisPage}
        </p>
        <ul>
          {sections.map(({ id, title }) => (
            <li key={id}>
              <a
                href={`#${id}`}
                aria-current={id === current ? "location" : undefined}
                onClick={(event) => jump(event, id)}
                className="flex min-h-8 pointer-coarse:min-h-10 items-center rounded-md px-2 py-1 text-muted-foreground transition-colors duration-150 hover:text-foreground aria-[current=location]:font-medium aria-[current=location]:text-foreground"
              >
                {/* The unseen bold copy holds the line's width. */}
                <span
                  data-title={title}
                  className="min-w-0 wrap-anywhere after:invisible after:block after:h-0 after:overflow-hidden after:font-medium after:content-[attr(data-title)]"
                >
                  {title}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}
