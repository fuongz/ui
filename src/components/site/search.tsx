import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import {
  type ComponentType,
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { createPortal, flushSync } from "react-dom";
import { Icon } from "#/components/site/icon";
import { Notice } from "#/components/site/notice";
import type { SearchPaletteProps } from "#/components/site/search-palette";
import { t } from "#/content/en";
import { Button } from "#/registry/ui/button";

type Palette = ComponentType<SearchPaletteProps>;

// Fetched once the page is idle, or on the first use. A failure is forgotten, so
// the next press tries again.
let loading: Promise<Palette> | undefined;
const fetchPalette = () => {
  loading ??= import("#/components/site/search-palette").then(
    (module) => module.SearchPalette,
    (error) => {
      loading = undefined;
      throw error;
    },
  );
  return loading;
};

// Runs once the page has loaded and has nothing better to do. Safari has no
// `requestIdleCallback`.
function whenIdle(run: () => void) {
  const idles = typeof requestIdleCallback === "function";
  let handle: number | undefined;
  const wait = () => {
    handle = idles ? requestIdleCallback(run) : window.setTimeout(run, 500);
  };
  if (document.readyState === "complete") wait();
  else window.addEventListener("load", wait, { once: true });
  return () => {
    window.removeEventListener("load", wait);
    if (handle === undefined) return;
    if (idles) cancelIdleCallback(handle);
    else clearTimeout(handle);
  };
}

// Only a wait longer than this shows that something is loading.
const PATIENCE = 400;

const never = () => () => {};
const modifierKey = () =>
  /Mac|iP(hone|ad|od)/.test(navigator.platform) ? "⌘" : "Ctrl";

const isShortcut = (event: KeyboardEvent) =>
  event.key?.toLowerCase() === "k" &&
  (event.metaKey || event.ctrlKey) &&
  !event.altKey &&
  !event.shiftKey &&
  !event.isComposing &&
  event.keyCode !== 229;

// A control on the page, such as a demo's button, that says ⌘K is its own.
// Read from the page, so it does not matter whose listener was added first.
const claimed = (own: Element | null) =>
  [...document.querySelectorAll('[aria-keyshortcuts~="Meta+K"]')].some(
    (element) => element !== own && !element.closest("[hidden]"),
  );

// The header's search button, ⌘K and Ctrl K, and the palette they open.
export function SiteSearch({
  load = fetchPalette,
}: {
  load?: () => Promise<Palette>;
}) {
  const [Palette, setPalette] = useState<Palette>();
  const [open, setOpen] = useState(false);
  const [waiting, setWaiting] = useState(false);
  // The wait got long enough to show, and stays so until the next press.
  const [slow, setSlow] = useState(false);
  const [failed, setFailed] = useState(false);
  const modifier = useSyncExternalStore(never, modifierKey, () => "⌘");
  const button = useRef<HTMLButtonElement>(null);
  // Takes what is typed while the palette is on its way.
  const holder = useRef<HTMLInputElement>(null);
  const wanted = useRef(false);
  const from = useRef<HTMLElement | null>(null);

  // Mounted closed, so that the first open looks like every other.
  const preload = () =>
    void load().then(
      (loaded) => setPalette(() => loaded),
      () => {},
    );

  const cancel = (back: boolean) => {
    wanted.current = false;
    if (back) from.current?.focus({ preventScroll: true });
    setWaiting(false);
  };

  const show = (opener?: HTMLElement) => {
    const active = document.activeElement;
    from.current =
      opener ??
      (active instanceof HTMLElement && active !== document.body
        ? active
        : null);
    setFailed(false);
    setSlow(false);
    if (Palette) return setOpen(true);
    wanted.current = true;
    flushSync(() => setWaiting(true));
    holder.current?.focus({ preventScroll: true });
    load().then(
      (loaded) => {
        if (!wanted.current) return;
        flushSync(() => setPalette(() => loaded));
        setOpen(true);
      },
      () => {
        if (!wanted.current) return;
        cancel(document.activeElement === holder.current);
        setFailed(true);
      },
    );
  };

  // While ours is open or on its way, ⌘K closes it. A capture listener runs
  // before the page's own, whenever either was added.
  const onHeld = useEffectEvent((event: KeyboardEvent) => {
    if (!(open || wanted.current) || !isShortcut(event)) return;
    if (event.defaultPrevented) return;
    event.preventDefault();
    event.stopPropagation();
    if (event.repeat) return;
    if (wanted.current) cancel(true);
    else setOpen(false);
  });
  const onShortcut = useEffectEvent((event: KeyboardEvent) => {
    if (!isShortcut(event) || event.repeat || event.defaultPrevented) return;
    if (claimed(button.current)) return;
    event.preventDefault();
    show();
  });

  const onIdle = useEffectEvent(preload);
  useEffect(() => whenIdle(() => onIdle()), []);

  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setSlow(true), PATIENCE);
    return () => clearTimeout(timer);
  }, [waiting]);

  useEffect(() => {
    const held = (event: KeyboardEvent) => onHeld(event);
    const shortcut = (event: KeyboardEvent) => onShortcut(event);
    window.addEventListener("keydown", held, true);
    window.addEventListener("keydown", shortcut);
    return () => {
      window.removeEventListener("keydown", held, true);
      window.removeEventListener("keydown", shortcut);
    };
  }, []);

  // The text typed so far, once. The palette's own field takes over here.
  const arrive = () => {
    if (!wanted.current) return "";
    wanted.current = false;
    setWaiting(false);
    return holder.current?.value ?? "";
  };

  return (
    <>
      <Button
        ref={button}
        variant="ghost"
        size="icon"
        aria-label={t.search.name}
        aria-haspopup="dialog"
        aria-keyshortcuts="Meta+K Control+K"
        // 36px to look at, 44px to hit.
        className="relative after:absolute after:-inset-[5px] noscript:hidden"
        onClick={(event) => show(event.currentTarget)}
        onPointerEnter={preload}
        onFocus={preload}
      >
        <Icon icon={Search01Icon} />
      </Button>
      {waiting &&
        createPortal(
          // Where the palette's field will be. It takes the typing at once, but
          // is only seen when the wait is long.
          <input
            ref={holder}
            aria-label={t.search.name}
            placeholder={t.search.loading}
            autoComplete="off"
            spellCheck={false}
            className={`fixed top-4 left-1/2 z-50 h-12 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 rounded-[calc(var(--radius)*1.6)] border bg-popover px-4.5 text-base text-popover-foreground shadow-xl placeholder:text-muted-foreground sm:top-[14%] sm:text-sm ${slow ? "" : "pointer-events-none opacity-0"}`}
            onKeyDown={(event) => {
              if (event.key !== "Escape") return;
              event.preventDefault();
              cancel(true);
            }}
            // Focus went elsewhere on the page: the visitor moved on.
            onBlur={(event) => {
              if (wanted.current && document.activeElement !== event.target)
                cancel(false);
            }}
          />,
          document.body,
        )}
      {failed && (
        <Notice
          onClose={() => {
            setFailed(false);
            button.current?.focus();
          }}
        >
          <Icon icon={AlertCircleIcon} className="mt-0.5 size-4 shrink-0" />
          <p role="alert">{t.search.loadFailed}</p>
        </Notice>
      )}
      {Palette && (
        <Palette
          open={open}
          onOpenChange={setOpen}
          arrive={arrive}
          atOnce={slow}
          from={from}
          modifier={modifier}
        />
      )}
    </>
  );
}
