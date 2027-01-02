"use client";

import { Drawer } from "@base-ui/react/drawer";
import { mergeProps } from "@base-ui/react/merge-props";
import { Separator } from "@base-ui/react/separator";
import { useRender } from "@base-ui/react/use-render";
import Cancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon";
import SidebarLeftIcon from "@hugeicons/core-free-icons/SidebarLeftIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import {
  Children,
  type ComponentProps,
  type CSSProperties,
  cloneElement,
  createContext,
  isValidElement,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button, buttonVariants } from "@/registry/ui/button";
import { Input } from "@/registry/ui/input";
import { Kbd, KbdGroup } from "@/registry/ui/kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/registry/ui/tooltip";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

const RESTORE = `(function(s){var p=s.parentElement,c=document.cookie.split("; "),k=s.dataset.key+"=",v;for(var i=0;i!==c.length;i++)if(c[i].indexOf(k)===0){v=c[i].slice(k.length);break}if(v!=="true"&&v!=="false")return;var o=v==="true";p.dataset.state=o?"expanded":"collapsed";p.dataset.collapsible=o?"":s.dataset.mode})(document.currentScript)`;

const colors =
  "[--sidebar-shell:oklch(from_var(--sidebar)_min(l,0.97)_c_h)] [--sidebar-held:oklch(from_var(--sidebar-shell)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.114_-_0.025)_c_h)] [--sidebar-held-edge:oklch(from_var(--sidebar-shell)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.224_-_0.08)_c_h)]";

const ease = "duration-200 ease-[cubic-bezier(0.23,1,0.32,1)]";

const focus =
  "outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-solid";

const current = [
  "data-active:translate-y-px data-active:bg-(--sidebar-held) data-active:font-medium data-active:shadow-[inset_0_0_0_1px_var(--sidebar-held-edge)]",
  "contrast-more:data-active:shadow-[inset_0_0_0_1px_var(--foreground)] forced-colors:data-active:outline forced-colors:data-active:-outline-offset-1 forced-colors:data-active:focus-visible:outline-2 forced-colors:data-active:focus-visible:-outline-offset-2",
];

type Chord = {
  meta: boolean;
  control: boolean;
  alt: boolean;
  shift: boolean;
  key: string;
};

const MODIFIERS: Record<string, "mod" | "meta" | "control" | "alt" | "shift"> =
  {
    mod: "mod",
    "⌘": "meta",
    cmd: "meta",
    meta: "meta",
    "⌃": "control",
    ctrl: "control",
    control: "control",
    "⌥": "alt",
    alt: "alt",
    option: "alt",
    "⇧": "shift",
    shift: "shift",
  };

const apple = () => /Mac|iP(hone|ad|od)/.test(navigator.platform);

function readChord(keys: string[], mac: boolean) {
  const chord: Chord = {
    meta: false,
    control: false,
    alt: false,
    shift: false,
    key: "",
  };
  for (const name of keys) {
    const lower = name.toLowerCase();
    const modifier = MODIFIERS[lower];
    if (modifier === "mod") chord[mac ? "meta" : "control"] = true;
    else if (modifier) chord[modifier] = true;
    else chord.key = lower;
  }
  return chord;
}

function chordNames(keys: string[], mac: boolean) {
  const chord = readChord(keys, mac);
  const key = chord.key.length === 1 ? chord.key.toUpperCase() : chord.key;
  const shown = [
    chord.control && (mac ? "⌃" : "Ctrl"),
    chord.alt && (mac ? "⌥" : "Alt"),
    chord.shift && (mac ? "⇧" : "Shift"),
    chord.meta && (mac ? "⌘" : "Meta"),
    key,
  ];
  const aria = [
    chord.control && "Control",
    chord.alt && "Alt",
    chord.shift && "Shift",
    chord.meta && "Meta",
    key,
  ];
  return {
    shown: shown.filter((name): name is string => !!name),
    aria: aria.filter(Boolean).join("+"),
  };
}

function pressed(event: KeyboardEvent, chord: Chord) {
  if (
    event.metaKey !== chord.meta ||
    event.ctrlKey !== chord.control ||
    event.altKey !== chord.alt ||
    event.shiftKey !== chord.shift
  )
    return false;
  if (event.key.toLowerCase() === chord.key) return true;
  if (/^[a-z0-9]$/i.test(event.key) || !/^[a-z0-9]$/.test(chord.key))
    return false;
  const code = /\d/.test(chord.key) ? "Digit" : "Key";
  return event.code === `${code}${chord.key.toUpperCase()}`;
}

const EDITABLE =
  "textarea, select, input:not([type=checkbox], [type=radio], [type=button], [type=submit], [type=reset], [type=range], [type=color], [type=file])";
const EDITORS =
  "[role=textbox], [role=searchbox], [role=combobox], [role=spinbutton], [role=application]";

function busy(event: KeyboardEvent) {
  if (event.defaultPrevented || event.repeat) return true;
  if (event.isComposing || event.keyCode === 229) return true;
  const target = event.composedPath()[0];
  return (
    target instanceof HTMLElement &&
    (target.isContentEditable ||
      target.matches(EDITABLE) ||
      !!target.closest(EDITORS))
  );
}

type Claim = { keys: string[]; run: () => void };
type Claimant = {
  wrapper: RefObject<HTMLElement | null>;
  drawer: RefObject<HTMLElement | null>;
  claims: Set<Claim>;
};

const claimants = new Set<Claimant>();

function reachable({ wrapper, drawer }: Claimant) {
  const node = wrapper.current;
  if (!node) return false;
  const active = document.activeElement;
  if (drawer.current?.isConnected)
    return drawer.current.contains(active) || active === document.body;
  if (node.checkVisibility?.() === false) return false;
  if (
    node.closest('[inert], [aria-hidden="true"], [data-base-ui-inert]') ||
    [...document.querySelectorAll('[aria-modal="true"]')].some(
      (modal) => !modal.contains(node),
    )
  )
    return false;
  const dialog = active?.closest("[role=dialog], [role=alertdialog], dialog");
  return !dialog || dialog.contains(node);
}

function claimant(event: KeyboardEvent) {
  if (busy(event)) return;
  const mac = apple();
  const active = document.activeElement;
  const found = [...claimants].flatMap((owner) => {
    const claim = [...owner.claims].find(({ keys }) =>
      pressed(event, readChord(keys, mac)),
    );
    return claim && reachable(owner) ? [{ owner, claim }] : [];
  });
  const node = ({ owner }: (typeof found)[number]) =>
    owner.wrapper.current as HTMLElement;
  found.sort((a, b) =>
    node(a).compareDocumentPosition(node(b)) & Node.DOCUMENT_POSITION_FOLLOWING
      ? -1
      : 1,
  );
  const focused = found.filter(
    (entry) =>
      node(entry).contains(active) ||
      entry.owner.drawer.current?.contains(active),
  );
  const chosen = focused.at(-1) ?? found[0];
  if (!chosen) return;
  event.preventDefault();
  chosen.claim.run();
}

function join(owner: Claimant) {
  if (!claimants.size) window.addEventListener("keydown", claimant);
  claimants.add(owner);
  return () => {
    claimants.delete(owner);
    if (!claimants.size) window.removeEventListener("keydown", claimant);
  };
}

const never = () => () => {};
const useMac = () => useSyncExternalStore(never, apple, () => true);
const useServerRender = () =>
  useSyncExternalStore(
    never,
    () => false,
    () => true,
  );

const NARROW = "not all and (min-width: 48rem)";
const watchNarrow = (change: () => void) => {
  const media = window.matchMedia(NARROW);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
};
const useNarrow = () =>
  useSyncExternalStore(
    watchNarrow,
    () => window.matchMedia(NARROW).matches,
    () => false,
  );

function readCookie(name: string) {
  const entry = document.cookie
    .split("; ")
    .find((part) => part.startsWith(`${name}=`));
  const value = entry?.slice(name.length + 1);
  if (value === "true") return true;
  if (value === "false") return false;
}

const RAIL = "[data-slot=sidebar-rail]";

function seal(root: Element) {
  const sealed = new Set<Element>();
  const walk = (parent: Element) => {
    for (const child of parent.children) {
      if (child.matches(RAIL)) continue;
      if (child.querySelector(RAIL)) {
        if (sealed.delete(child)) child.removeAttribute("inert");
        walk(child);
      } else if (!child.hasAttribute("inert")) {
        child.setAttribute("inert", "");
        sealed.add(child);
      }
    }
  };
  walk(root);
  const changes = new MutationObserver(() => walk(root));
  changes.observe(root, { childList: true, subtree: true });
  return () => {
    changes.disconnect();
    for (const node of sealed) node.removeAttribute("inert");
  };
}

type SidebarContextProps = {
  state: "expanded" | "collapsed";
  open: boolean;
  setOpen: (value: boolean | ((value: boolean) => boolean)) => void;
  openMobile: boolean;
  setOpenMobile: (value: boolean | ((value: boolean) => boolean)) => void;
  isMobile: boolean;
  toggleSidebar: (event?: { type?: string; detail?: number }) => void;
};

type Internal = {
  instant: boolean;
  setInstant: (instant: boolean) => void;
  claim: (claim: Claim) => () => void;
  panelId: string;
  triggers: Set<HTMLElement>;
  drawer: RefObject<HTMLDivElement | null>;
  shortcut: string[] | false;
  restore: string | false;
  nonce?: string;
  style?: CSSProperties;
};

const SidebarContext = createContext<(SidebarContextProps & Internal) | null>(
  null,
);

const PanelContext = createContext<{
  side: "left" | "right";
  collapsible: "offcanvas" | "icon" | "none";
}>({ side: "left", collapsible: "offcanvas" });

function useInternal() {
  const context = useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}

function useSidebar(): SidebarContextProps {
  return useInternal();
}

function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange,
  storageKey = "sidebar_state",
  shortcut = ["Mod", "B"],
  nonce,
  className,
  style,
  children,
  ...props
}: ComponentProps<"div"> & {
  defaultOpen?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  storageKey?: string | false;
  shortcut?: string[] | false;
  nonce?: string;
}) {
  const isMobile = useNarrow();
  const [openMobile, setOpenMobile] = useState(false);
  const [chosen, setChosen] = useState<boolean>();
  const read = useRef<{ key: string; value?: boolean }>(null);
  const stored = useSyncExternalStore(
    never,
    () => {
      if (!storageKey) return undefined;
      if (read.current?.key !== storageKey)
        read.current = { key: storageKey, value: readCookie(storageKey) };
      return read.current.value;
    },
    () => undefined,
  );
  const open = openProp ?? chosen ?? stored ?? defaultOpen;
  const latest = useRef(open);
  latest.current = open;

  const setOpen = useCallback(
    (value: boolean | ((value: boolean) => boolean)) => {
      const next = typeof value === "function" ? value(latest.current) : value;
      latest.current = next;
      setChosen(next);
      onOpenChange?.(next);
      if (storageKey)
        // biome-ignore lint/suspicious/noDocumentCookie: Cookie Store is not in every browser
        document.cookie = `${storageKey}=${next}; path=/; max-age=${COOKIE_MAX_AGE}; SameSite=Lax`;
    },
    [onOpenChange, storageKey],
  );

  const [instant, setInstant] = useState(true);
  useEffect(() => {
    if (!instant) return;
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => setInstant(false));
    });
    return () => cancelAnimationFrame(frame);
  }, [instant]);

  if (!isMobile && openMobile) setOpenMobile(false);

  const toggleSidebar = useCallback(
    (event?: { type?: string; detail?: number }) => {
      setInstant(
        event?.type === "keydown" ||
          (event?.type === "click" && event.detail === 0),
      );
      if (isMobile) setOpenMobile((value) => !value);
      else setOpen((value) => !value);
    },
    [isMobile, setOpen],
  );

  const wrapper = useRef<HTMLDivElement>(null);
  const drawer = useRef<HTMLDivElement>(null);
  const [triggers] = useState(() => new Set<HTMLElement>());
  const [claims] = useState(() => new Set<Claim>());
  const claim = useCallback(
    (entry: Claim) => {
      claims.add(entry);
      return () => {
        claims.delete(entry);
      };
    },
    [claims],
  );
  useEffect(() => join({ wrapper, drawer, claims }), [claims]);

  const toggle = useEffectEvent(() => toggleSidebar({ type: "keydown" }));
  const keys = shortcut ? shortcut.join(" ") : "";
  useEffect(() => {
    if (!keys) return;
    return claim({ keys: keys.split(" "), run: () => toggle() });
  }, [claim, keys]);

  const panelId = useId();

  return (
    <SidebarContext
      value={{
        state: open ? "expanded" : "collapsed",
        open,
        setOpen,
        openMobile,
        setOpenMobile,
        isMobile,
        toggleSidebar,
        instant,
        setInstant,
        claim,
        panelId,
        triggers,
        drawer,
        shortcut,
        restore: openProp === undefined && storageKey,
        nonce,
        style,
      }}
    >
      <div
        ref={wrapper}
        data-slot="sidebar-wrapper"
        data-instant={instant ? "" : undefined}
        style={style}
        className={cn(
          "group/sidebar-wrapper flex min-h-(--sidebar-height,100svh) w-full [--sidebar-width-icon:3rem] [--sidebar-width-mobile:18rem] [--sidebar-width:16rem] has-data-[variant=inset]:has-data-[slot=sidebar-inset]:bg-(--sidebar-shell) data-instant:**:transition-none! pointer-coarse:[--sidebar-width-icon:3.5rem]",
          colors,
          className,
        )}
        {...props}
      >
        {children}
      </div>
    </SidebarContext>
  );
}

function EdgeDrawer({
  side,
  open,
  onOpenChange,
  title,
  closeLabel,
  instant,
  className,
  children,
  ref,
  ...props
}: Omit<Drawer.Popup.Props, "title" | "className"> & {
  side: "left" | "right";
  open: boolean;
  onOpenChange: (open: boolean, byKeyboard: boolean) => void;
  title: string;
  closeLabel: string;
  instant: boolean;
  className?: string;
}) {
  const popup = useRef<HTMLDivElement>(null);
  const left = side === "left";

  return (
    <Drawer.Root
      open={open}
      onOpenChange={(next, { event }) => {
        const { type, detail } = event as globalThis.MouseEvent;
        onOpenChange(
          next,
          type === "keydown" || (type === "click" && detail === 0),
        );
      }}
      swipeDirection={side}
    >
      <Drawer.Portal>
        <Drawer.Backdrop
          data-slot="edge-drawer-overlay"
          className={cn(
            "fixed inset-0 z-50 bg-background/45 opacity-[calc(1-var(--drawer-swipe-progress))] backdrop-blur-xs transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none dark:bg-black/50",
            ease,
            instant && "transition-none!",
          )}
        />
        <Drawer.Viewport className="fixed inset-0 z-50 flex">
          <Drawer.Popup
            ref={(node: HTMLDivElement | null) => {
              popup.current = node;
              if (typeof ref === "function") ref(node);
              else if (ref) ref.current = node;
            }}
            initialFocus={popup}
            className={cn(
              "flex h-full w-[min(var(--drawer-width,18rem),calc(100%-3rem))] flex-col pt-[env(safe-area-inset-top)] pb-[env(safe-area-inset-bottom)] text-sm outline-none [transform:translateX(var(--drawer-swipe-movement-x))] transition-transform data-ending-style:duration-[calc(var(--drawer-swipe-strength)*200ms)] data-swiping:duration-0 data-swiping:select-none motion-reduce:transition-none forced-colors:border",
              ease,
              left
                ? "mr-auto rounded-r-[calc(var(--radius)*1.6)] pl-[env(safe-area-inset-left)] data-ending-style:[transform:translateX(-100%)] data-starting-style:[transform:translateX(-100%)]"
                : "ml-auto rounded-l-[calc(var(--radius)*1.6)] pr-[env(safe-area-inset-right)] data-ending-style:[transform:translateX(100%)] data-starting-style:[transform:translateX(100%)]",
              instant && "transition-none!",
              className,
            )}
            {...props}
          >
            <div className="flex shrink-0 items-center justify-between gap-3 ps-4 pe-2 pt-2">
              <Drawer.Title className="min-w-0 truncate text-sm font-medium">
                {title}
              </Drawer.Title>
              <Drawer.Close
                aria-label={closeLabel}
                render={
                  <Button
                    variant="outline"
                    size="xs"
                    className="relative w-10 shrink-0 px-0 after:absolute after:-inset-[7px]"
                  />
                }
              >
                <span aria-hidden="true" className="pointer-coarse:hidden">
                  Esc
                </span>
                <HugeiconsIcon
                  icon={Cancel01Icon}
                  strokeWidth={2}
                  aria-hidden="true"
                  className="hidden size-4 pointer-coarse:block"
                />
              </Drawer.Close>
            </div>
            {children}
          </Drawer.Popup>
        </Drawer.Viewport>
      </Drawer.Portal>
    </Drawer.Root>
  );
}

function Sidebar({
  side = "left",
  variant = "inset",
  collapsible = "offcanvas",
  label = "Menu",
  className,
  children,
  dir,
  ...props
}: ComponentProps<"div"> & {
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "offcanvas" | "icon" | "none";
  label?: string;
}) {
  const sidebar = useInternal();
  const { state, isMobile, openMobile, restore } = sidebar;
  const server = useServerRender();
  const panel = useRef<HTMLDivElement>(null);
  const hidden = state === "collapsed" && collapsible === "offcanvas";

  useLayoutEffect(() => {
    const node = panel.current;
    if (!node || isMobile) return;
    if (!hidden) return;
    if (node.contains(document.activeElement)) {
      const back = [...sidebar.triggers]
        .reverse()
        .find((trigger) => trigger.isConnected && !node.contains(trigger));
      if (back) back.focus({ preventScroll: true });
      else (document.activeElement as HTMLElement).blur();
    }
    return seal(node);
  }, [hidden, isMobile, sidebar.triggers]);

  const within = { side, collapsible };

  if (collapsible === "none") {
    return (
      <PanelContext value={within}>
        <div
          id={sidebar.panelId}
          data-slot="sidebar"
          dir={dir}
          className={cn(
            "flex h-full w-(--sidebar-width) flex-col bg-(--sidebar-shell) text-sidebar-foreground",
            className,
          )}
          {...props}
        >
          <nav aria-label={label} className="flex min-h-0 flex-1 flex-col">
            {children}
          </nav>
        </div>
      </PanelContext>
    );
  }

  if (isMobile) {
    return (
      <PanelContext value={within}>
        <EdgeDrawer
          side={side}
          open={openMobile}
          onOpenChange={(open, byKeyboard) => {
            sidebar.setInstant(byKeyboard);
            sidebar.setOpenMobile(open);
          }}
          title={label}
          closeLabel="Close (Esc)"
          instant={sidebar.instant}
          ref={sidebar.drawer}
          id={sidebar.panelId}
          dir={dir}
          data-sidebar="sidebar"
          data-slot="sidebar"
          data-mobile="true"
          style={
            {
              "--sidebar-width-mobile": "18rem",
              ...sidebar.style,
              "--drawer-width": "var(--sidebar-width-mobile)",
              "--sidebar-width": "var(--sidebar-width-mobile)",
            } as CSSProperties
          }
          className={cn("bg-(--sidebar-shell) text-sidebar-foreground", colors)}
          onClick={(event) => {
            const link = (event.target as Element).closest("a[href]");
            const { button, metaKey, ctrlKey, shiftKey, altKey } = event;
            if (link && !(button || metaKey || ctrlKey || shiftKey || altKey))
              sidebar.setOpenMobile(false);
          }}
        >
          <nav
            aria-label={label}
            className={cn("flex min-h-0 flex-1 flex-col", className)}
            {...props}
          >
            {children}
          </nav>
        </EdgeDrawer>
      </PanelContext>
    );
  }

  return (
    <PanelContext value={within}>
      <div
        className={cn(
          "group peer hidden text-sidebar-foreground md:block",
          "ltr:data-[side=left]:order-first ltr:data-[side=right]:order-last rtl:data-[side=left]:order-last rtl:data-[side=right]:order-first",
        )}
        suppressHydrationWarning
        data-state={state}
        data-collapsible={state === "collapsed" ? collapsible : ""}
        data-variant={variant}
        data-side={side}
        data-slot="sidebar"
      >
        {server && restore && (
          <script
            suppressHydrationWarning
            nonce={sidebar.nonce}
            data-key={restore}
            data-mode={collapsible}
            // biome-ignore lint/security/noDangerouslySetInnerHtml: a constant, no input
            dangerouslySetInnerHTML={{ __html: RESTORE }}
          />
        )}
        <div
          data-slot="sidebar-gap"
          className={cn(
            "relative w-(--sidebar-width) bg-transparent transition-[width] motion-reduce:transition-none",
            ease,
            "group-data-[collapsible=offcanvas]:w-0",
            variant === "floating"
              ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
              : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
          )}
        />
        <div
          ref={panel}
          id={sidebar.panelId}
          dir={dir}
          data-slot="sidebar-container"
          data-side={side}
          className={cn(
            "fixed inset-y-0 z-10 hidden h-(--sidebar-height,100svh) w-(--sidebar-width) transition-[translate,width,visibility] motion-reduce:transition-none md:flex",
            ease,
            "data-[side=left]:left-0 data-[side=right]:right-0",
            "group-data-[collapsible=offcanvas]:invisible data-[side=left]:group-data-[collapsible=offcanvas]:-translate-x-full data-[side=right]:group-data-[collapsible=offcanvas]:translate-x-full",
            variant === "floating"
              ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]"
              : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)",
            variant === "sidebar" &&
              "border-sidebar-border group-data-[side=left]:border-r group-data-[side=right]:border-l",
            className,
          )}
          {...props}
        >
          <nav
            aria-label={label}
            data-sidebar="sidebar"
            data-slot="sidebar-inner"
            className="flex size-full min-h-0 flex-col bg-(--sidebar-shell) group-data-[variant=floating]:rounded-[calc(var(--radius)*1.6)] dark:group-data-[variant=floating]:shadow-[inset_0_1px_0_0_rgb(255_255_255/0.07)] forced-colors:group-data-[variant=floating]:border"
          >
            {children}
          </nav>
        </div>
      </div>
    </PanelContext>
  );
}

function SidebarTrigger({
  className,
  onClick,
  ref,
  ...props
}: ComponentProps<typeof Button>) {
  const sidebar = useInternal();
  const { isMobile, open, openMobile, shortcut } = sidebar;
  const mac = useMac();
  const chord = shortcut ? chordNames(shortcut, mac) : undefined;
  const { triggers } = sidebar;
  const attach = useCallback(
    (node: HTMLButtonElement | null) => {
      for (const old of triggers) if (!old.isConnected) triggers.delete(old);
      if (node) triggers.add(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [triggers, ref],
  );

  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <Button
            ref={attach}
            data-sidebar="trigger"
            data-slot="sidebar-trigger"
            variant="ghost"
            size="icon-sm"
            aria-expanded={isMobile ? openMobile : open}
            aria-controls={
              !isMobile || openMobile ? sidebar.panelId : undefined
            }
            aria-keyshortcuts={chord?.aria}
            className={cn(
              "relative after:absolute after:-inset-[5px]",
              className as string | undefined,
            )}
            onClick={(event) => {
              onClick?.(event);
              if (!event.defaultPrevented)
                sidebar.toggleSidebar(event.nativeEvent);
            }}
            {...props}
          />
        }
      >
        <HugeiconsIcon
          icon={SidebarLeftIcon}
          strokeWidth={2}
          aria-hidden="true"
          className="rtl:-scale-x-100"
        />
        <span className="sr-only">Toggle Sidebar</span>
      </TooltipTrigger>
      <TooltipContent side="bottom">
        Toggle sidebar
        {chord && !isMobile && (
          <KbdGroup aria-hidden="true" className="pointer-coarse:hidden">
            {chord.shown.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </KbdGroup>
        )}
      </TooltipContent>
    </Tooltip>
  );
}

function SidebarRail({
  className,
  onClick,
  ...props
}: ComponentProps<"button">) {
  const { toggleSidebar } = useSidebar();

  return (
    <button
      type="button"
      data-sidebar="rail"
      data-slot="sidebar-rail"
      aria-label="Toggle Sidebar"
      tabIndex={-1}
      title="Toggle Sidebar"
      onClick={(event: MouseEvent<HTMLButtonElement>) => {
        onClick?.(event);
        if (!event.defaultPrevented) toggleSidebar(event.nativeEvent);
      }}
      className={cn(
        "absolute inset-y-0 z-20 hidden w-4 cursor-pointer group-data-[side=left]:-right-4 group-data-[side=right]:left-0 after:absolute after:inset-y-2 after:left-1/2 after:w-0.5 after:rounded-full hover:after:bg-sidebar-foreground/40 md:flex ltr:-translate-x-1/2 rtl:-translate-x-1/2",
        "group-data-[side=left]:cursor-w-resize group-data-[side=right]:cursor-e-resize group-data-[side=left]:group-data-[state=collapsed]:cursor-e-resize group-data-[side=right]:group-data-[state=collapsed]:cursor-w-resize",
        "group-data-[collapsible=offcanvas]:visible group-data-[collapsible=offcanvas]:translate-x-0 group-data-[collapsible=offcanvas]:after:left-full group-data-[side=left]:group-data-[collapsible=offcanvas]:-right-2 group-data-[side=right]:group-data-[collapsible=offcanvas]:-left-2",
        className,
      )}
      {...props}
    />
  );
}

function SidebarInset({
  className,
  render,
  ...props
}: useRender.ComponentProps<"main">) {
  return useRender({
    defaultTagName: "main",
    render,
    props: mergeProps<"main">(
      {
        tabIndex: -1,
        className: cn(
          "relative flex w-full min-w-0 flex-1 flex-col bg-background outline-none transition-[margin] motion-reduce:transition-none",
          ease,
          "md:peer-data-[variant=inset]:m-1 md:peer-data-[variant=inset]:overflow-clip md:peer-data-[variant=inset]:rounded-[calc(var(--radius)*1.2)] md:peer-data-[variant=inset]:peer-data-[side=left]:ml-0 md:peer-data-[variant=inset]:peer-data-[side=right]:mr-0",
          "md:peer-data-[variant=inset]:peer-data-[side=left]:peer-data-[collapsible=offcanvas]:ml-1 md:peer-data-[variant=inset]:peer-data-[side=right]:peer-data-[collapsible=offcanvas]:mr-1",
          "forced-colors:border",
          className as string | undefined,
        ),
      },
      { "data-slot": "sidebar-inset", ...props } as ComponentProps<"main">,
    ),
  });
}

function SidebarInput({ className, ...props }: ComponentProps<typeof Input>) {
  return (
    <Input
      data-slot="sidebar-input"
      data-sidebar="input"
      size="sm"
      className={cn(
        "bg-background group-data-[collapsible=icon]:invisible pointer-coarse:h-10",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

function SidebarHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-header"
      data-sidebar="header"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  );
}

function SidebarFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-footer"
      data-sidebar="footer"
      className={cn("flex flex-col gap-2 p-2", className)}
      {...props}
    />
  );
}

function SidebarSeparator({
  className,
  ...props
}: ComponentProps<typeof Separator>) {
  return (
    <Separator
      data-slot="sidebar-separator"
      data-sidebar="separator"
      className={cn(
        "mx-2 h-px w-auto shrink-0 bg-sidebar-border forced-colors:bg-[CanvasText]",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

const measureMore = (list: HTMLElement) => {
  const measure = () => {
    list.toggleAttribute(
      "data-more",
      list.scrollHeight - list.clientHeight - list.scrollTop > 1,
    );
  };
  const sizes =
    typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
  sizes?.observe(list);
  const changes = new MutationObserver(measure);
  changes.observe(list, {
    attributes: true,
    childList: true,
    subtree: true,
    characterData: true,
  });
  list.addEventListener("scroll", measure, { passive: true });
  list.addEventListener("transitionend", measure);
  measure();
  return () => {
    sizes?.disconnect();
    changes.disconnect();
    list.removeEventListener("scroll", measure);
    list.removeEventListener("transitionend", measure);
  };
};

function SidebarContent({ className, ref, ...props }: ComponentProps<"div">) {
  const list = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      const stop = measureMore(node);
      const cleanup = typeof ref === "function" ? ref(node) : undefined;
      if (ref && typeof ref !== "function") ref.current = node;
      return () => {
        stop();
        if (typeof cleanup === "function") cleanup();
        else if (typeof ref === "function") ref(null);
        else if (ref) ref.current = null;
      };
    },
    [ref],
  );

  return (
    <div
      ref={list}
      data-slot="sidebar-content"
      data-sidebar="content"
      className={cn(
        "flex min-h-0 flex-1 flex-col gap-0 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none]",
        "data-more:mask-[linear-gradient(to_bottom,black_calc(100%-24px),transparent)] has-focus-visible:mask-none! contrast-more:mask-none! forced-colors:mask-none!",
        className,
      )}
      {...props}
    />
  );
}

function SidebarGroup({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group"
      data-sidebar="group"
      className={cn("relative flex w-full min-w-0 flex-col p-2", className)}
      {...props}
    />
  );
}

function SidebarGroupLabel({
  className,
  render,
  ...props
}: useRender.ComponentProps<"div">) {
  return useRender({
    defaultTagName: "div",
    render,
    props: mergeProps<"div">(
      {
        className: cn(
          "relative flex h-8 shrink-0 items-center overflow-hidden rounded-[calc(var(--radius)*0.6)] px-2 text-xs font-medium whitespace-nowrap text-muted-foreground transition-colors duration-150 motion-reduce:transition-none pointer-coarse:px-3 [&>svg]:size-4 [&>svg]:shrink-0",
          "not-has-[>*]:block not-has-[>*]:truncate not-has-[>*]:leading-8 not-in-data-[collapsible=icon]:has-[+[data-sidebar=group-action]]:pe-9!",
          "group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:text-transparent group-data-[collapsible=icon]:*:invisible",
          "after:absolute after:left-1/2 after:h-px after:w-4 after:-translate-x-1/2 after:bg-sidebar-foreground/25 after:opacity-0 group-data-[collapsible=icon]:after:opacity-100",
          focus,
          className as string | undefined,
        ),
      },
      props,
    ),
    state: { slot: "sidebar-group-label", sidebar: "group-label" },
  });
}

function SidebarGroupAction({
  className,
  render,
  ...props
}: useRender.ComponentProps<"button">) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute end-3 top-3.5 flex aspect-square w-5 cursor-pointer items-center justify-center rounded-[calc(var(--radius)*0.6)] p-0 text-sidebar-foreground after:absolute after:-inset-2.5 group-data-[collapsible=icon]:hidden hover:bg-sidebar-foreground/8 pointer-fine:after:-inset-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
          focus,
          className as string | undefined,
        ),
      },
      props,
    ),
    state: { slot: "sidebar-group-action", sidebar: "group-action" },
  });
}

function SidebarGroupContent({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-group-content"
      data-sidebar="group-content"
      className={cn("w-full text-sm", className)}
      {...props}
    />
  );
}

function SidebarMenu({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu"
      data-sidebar="menu"
      className={cn("flex w-full min-w-0 flex-col gap-0.5", className)}
      {...props}
    />
  );
}

function SidebarMenuItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-item"
      data-sidebar="menu-item"
      className={cn("group/menu-item relative", className)}
      {...props}
    />
  );
}

const sidebarMenuButtonVariants = cva(
  [
    "peer/menu-button group/menu-button flex w-full cursor-pointer items-center gap-3 overflow-hidden text-start text-sm select-none motion-reduce:transition-none pointer-coarse:min-h-10",
    "group-has-data-[sidebar=menu-action]/menu-item:pe-8 group-has-data-[sidebar=menu-badge]/menu-item:pe-8 group-has-data-[sidebar=menu-badge]/menu-item:group-has-data-[sidebar=menu-action]/menu-item:pe-14 group-data-[collapsible=icon]:size-8! pointer-coarse:group-data-[collapsible=icon]:size-10!",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 [&_svg]:size-4 [&_svg]:shrink-0 [&>span:last-of-type]:truncate",
    current,
  ],
  {
    variants: {
      variant: {
        default: [
          "rounded-[calc(var(--radius)*0.6)] p-2 font-normal transition-[width,height,padding] active:translate-y-px pointer-coarse:px-3 group-data-[collapsible=icon]:p-2! pointer-coarse:group-data-[collapsible=icon]:p-3!",
          focus,
          "hover:bg-sidebar-foreground/4 [&[aria-haspopup][aria-expanded=true]]:bg-sidebar-foreground/8",
        ],
        outline: [
          "justify-start px-[7px] transition-[width,height,padding-inline,background-color,border-color,color,box-shadow,opacity,translate] pointer-coarse:px-[11px] group-data-[collapsible=icon]:px-[7px]! pointer-coarse:group-data-[collapsible=icon]:px-[11px]! [&_svg:not([class*='size-'])]:size-4",
          "aria-expanded:pb-0 aria-expanded:shadow-[inset_0_0_0_0_var(--key-lip)] aria-expanded:active:[--key-fill:var(--key-active)] motion-reduce:aria-expanded:pb-0.5",
          "data-active:border-(--sidebar-held-edge) data-active:shadow-none forced-colors:border-b-2 forced-colors:active:border-b forced-colors:aria-expanded:border-b",
        ],
      },
      size: {
        default: "h-8",
        sm: "h-8",
        lg: "h-10 gap-2",
      },
    },
    compoundVariants: [
      {
        variant: "default",
        size: "lg",
        class:
          "py-1 group-data-[collapsible=icon]:p-1! pointer-coarse:group-data-[collapsible=icon]:p-2! group-data-[collapsible=icon]:has-[>.size-8:first-child]:p-0! pointer-coarse:group-data-[collapsible=icon]:has-[>.size-8:first-child]:p-1!",
      },
      {
        variant: "outline",
        size: "lg",
        class:
          "group-data-[collapsible=icon]:rounded-[calc(var(--radius-lg)*0.9)] group-data-[collapsible=icon]:px-[3px]! pointer-coarse:group-data-[collapsible=icon]:rounded-[calc(var(--radius-lg)*1.1)] pointer-coarse:group-data-[collapsible=icon]:px-[7px]! group-data-[collapsible=icon]:has-[>.size-8:first-child]:px-0! pointer-coarse:group-data-[collapsible=icon]:has-[>.size-8:first-child]:px-[3px]!",
      },
    ],
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

const textOf = (node: ReactNode): string =>
  Children.toArray(node)
    .map((child) => {
      if (typeof child === "string" || typeof child === "number")
        return String(child);
      return isValidElement<{ children?: ReactNode }>(child)
        ? textOf(child.props.children)
        : "";
    })
    .join("")
    .trim();

const labelOf = (node: ReactNode) => {
  const parts = Children.toArray(node);
  const loose = parts.some((part) => typeof part === "string" && part.trim());
  const span = parts.findLast(
    (part) => isValidElement(part) && part.type === "span" && textOf(part),
  );
  return textOf(loose || !span ? node : span);
};

const isLink = (props: object, render: unknown) =>
  "href" in props ||
  (isValidElement<object>(render) &&
    ("href" in render.props || "to" in render.props));

function SidebarMenuButton({
  render,
  ref,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  shortcut,
  className,
  children,
  ...props
}: useRender.ComponentProps<"button"> &
  VariantProps<typeof sidebarMenuButtonVariants> & {
    isActive?: boolean;
    tooltip?: string | ComponentProps<typeof TooltipContent>;
    shortcut?: string[] | false;
  }) {
  const sidebar = useInternal();
  const { isMobile, state, claim } = sidebar;
  const { side, collapsible } = useContext(PanelContext);
  const mac = useMac();
  const own = useRef<HTMLButtonElement>(null);
  const keys = !isMobile && shortcut ? shortcut.join(" ") : "";
  const chord = keys ? chordNames(keys.split(" "), mac) : undefined;

  useEffect(() => {
    if (!keys) return;
    return claim({
      keys: keys.split(" "),
      run: () => {
        const node = own.current;
        if (node?.getAttribute("aria-disabled") !== "true") node?.click();
      },
    });
  }, [claim, keys]);

  const inside = isValidElement<{ children?: ReactNode }>(render)
    ? render.props.children
    : undefined;
  const content = inside ?? children;
  const withKeys = chord ? (
    <>
      {content}
      <KbdGroup
        aria-hidden="true"
        className="ms-auto shrink-0 justify-end opacity-0 group-hover/menu-button:opacity-100 group-focus-visible/menu-button:opacity-100 group-has-data-[sidebar=menu-badge]/menu-item:min-w-9 group-data-[collapsible=icon]:hidden pointer-coarse:hidden"
      >
        {chord.shown.map((name) => (
          <Kbd
            key={name}
            variant="flat"
            className="not-data-held:bg-sidebar-foreground/8 not-data-held:text-[color-mix(in_oklab,var(--muted-foreground),var(--foreground)_30%)]"
          >
            {name}
          </Kbd>
        ))}
      </KbdGroup>
    </>
  ) : (
    content
  );
  const element =
    chord && inside !== undefined && isValidElement(render)
      ? cloneElement(render, undefined, withKeys)
      : render;

  const given = typeof tooltip === "string" ? { children: tooltip } : tooltip;
  const name = given ? undefined : labelOf(content);
  const tip = given ?? (name ? { children: name } : undefined);
  const rail = !isMobile && state === "collapsed" && collapsible === "icon";

  const button = useRender({
    defaultTagName: "button",
    ref: [own, ref ?? null],
    render: tip ? <TooltipTrigger render={element} /> : element,
    props: mergeProps<"button">(
      {
        className: cn(
          variant === "outline" &&
            buttonVariants({
              variant: "outline",
              size: size === "lg" ? "lg" : "sm",
            }),
          sidebarMenuButtonVariants({ variant, size }),
          chord && [
            "not-pointer-coarse:group-has-data-[sidebar=menu-badge]/menu-item:group-has-data-[sidebar=menu-action]/menu-item:pe-8",
            variant === "outline"
              ? "not-pointer-coarse:group-has-data-[sidebar=menu-badge]/menu-item:pe-[7px]"
              : "not-pointer-coarse:group-has-data-[sidebar=menu-badge]/menu-item:pe-2",
          ],
          className as string | undefined,
        ),
        "aria-current": isActive
          ? isLink(props, render)
            ? "page"
            : "true"
          : undefined,
        "aria-keyshortcuts": chord?.aria,
        children: inside === undefined ? withKeys : undefined,
      },
      props,
    ),
    state: {
      slot: "sidebar-menu-button",
      sidebar: "menu-button",
      size,
      active: isActive,
      shortcut: !!chord,
    },
  });

  if (!tip) return button;

  return (
    <Tooltip disabled={!rail}>
      {button}
      <TooltipContent
        side={side === "left" ? "right" : "left"}
        align="center"
        hidden={!rail}
        {...tip}
      >
        {tip.children}
        {chord && (
          <KbdGroup aria-hidden="true">
            {chord.shown.map((key) => (
              <Kbd key={key}>{key}</Kbd>
            ))}
          </KbdGroup>
        )}
      </TooltipContent>
    </Tooltip>
  );
}

function SidebarMenuAction({
  className,
  render,
  showOnHover = false,
  ...props
}: useRender.ComponentProps<"button"> & { showOnHover?: boolean }) {
  return useRender({
    defaultTagName: "button",
    render,
    props: mergeProps<"button">(
      {
        className: cn(
          "absolute end-1 top-1.5 flex aspect-square w-5 cursor-pointer items-center justify-center rounded-[calc(var(--radius)*0.6)] p-0 text-muted-foreground group-data-[collapsible=icon]:hidden peer-data-[size=lg]/menu-button:top-2.5 after:absolute after:-inset-2.5 hover:bg-sidebar-foreground/8 hover:text-sidebar-foreground aria-expanded:bg-sidebar-foreground/8 pointer-coarse:top-2.5 pointer-fine:after:-inset-0.5 [&>svg]:size-4 [&>svg]:shrink-0",
          focus,
          showOnHover &&
            "group-focus-within/menu-item:opacity-100 group-hover/menu-item:opacity-100 aria-expanded:opacity-100 pointer-fine:opacity-0",
          className as string | undefined,
        ),
      },
      props,
    ),
    state: { slot: "sidebar-menu-action", sidebar: "menu-action" },
  });
}

function SidebarMenuBadge({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="sidebar-menu-badge"
      data-sidebar="menu-badge"
      className={cn(
        "pointer-events-none absolute end-1 top-1.5 flex h-5 min-w-5 items-center justify-center px-1 text-xs text-muted-foreground tabular-nums select-none group-has-data-[sidebar=menu-action]/menu-item:end-7 group-data-[collapsible=icon]:hidden peer-active/menu-button:translate-y-px peer-data-[size=lg]/menu-button:top-2.5 peer-data-active/menu-button:translate-y-px peer-data-active/menu-button:text-sidebar-foreground pointer-coarse:top-2.5",
        "peer-[[aria-haspopup][aria-expanded=true]:not([data-active],[class~='[--lip:1px]'])]/menu-button:text-[color-mix(in_oklab,var(--muted-foreground),var(--sidebar-foreground)_30%)]",
        "not-pointer-coarse:peer-data-shortcut/menu-button:peer-hover/menu-button:opacity-0 not-pointer-coarse:peer-data-shortcut/menu-button:peer-focus-visible/menu-button:opacity-0",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuSkeleton({
  className,
  showIcon = false,
  ...props
}: ComponentProps<"div"> & { showIcon?: boolean }) {
  const id = useId();
  const seed = [...id].reduce(
    (sum, letter) => sum * 31 + letter.charCodeAt(0),
    7,
  );
  const bone =
    "animate-pulse rounded-[calc(var(--radius)*0.6)] bg-sidebar-foreground/10 motion-reduce:animate-none";

  return (
    <div
      data-slot="sidebar-menu-skeleton"
      data-sidebar="menu-skeleton"
      className={cn("flex h-8 items-center gap-3 px-2", className)}
      {...props}
    >
      {showIcon && (
        <div className={cn(bone, "size-4")} data-sidebar="menu-skeleton-icon" />
      )}
      <div
        className={cn(bone, "h-4 max-w-(--skeleton-width) flex-1")}
        data-sidebar="menu-skeleton-text"
        style={{ "--skeleton-width": `${50 + (seed % 40)}%` } as CSSProperties}
      />
    </div>
  );
}

function SidebarMenuSub({ className, ...props }: ComponentProps<"ul">) {
  return (
    <ul
      data-slot="sidebar-menu-sub"
      data-sidebar="menu-sub"
      className={cn(
        "ms-4 flex min-w-0 flex-col gap-0.5 border-s border-sidebar-border py-0.5 ps-[7px] group-data-[collapsible=icon]:hidden pointer-coarse:ms-5",
        className,
      )}
      {...props}
    />
  );
}

function SidebarMenuSubItem({ className, ...props }: ComponentProps<"li">) {
  return (
    <li
      data-slot="sidebar-menu-sub-item"
      data-sidebar="menu-sub-item"
      className={cn("group/menu-sub-item relative", className)}
      {...props}
    />
  );
}

function SidebarMenuSubButton({
  render,
  size = "md",
  isActive = false,
  className,
  ...props
}: useRender.ComponentProps<"a"> & {
  size?: "sm" | "md";
  isActive?: boolean;
}) {
  return useRender({
    defaultTagName: "a",
    render,
    props: mergeProps<"a">(
      {
        className: cn(
          "flex h-8 w-full min-w-0 cursor-pointer items-center gap-3 overflow-hidden rounded-[calc(var(--radius)*0.6)] px-3 text-start text-sidebar-foreground group-data-[collapsible=icon]:hidden hover:bg-sidebar-foreground/4 active:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[size=md]:text-sm data-[size=sm]:text-xs pointer-coarse:min-h-10 [&>span:last-of-type]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
          focus,
          current,
          className as string | undefined,
        ),
        "aria-current": isActive
          ? isLink(props, render)
            ? "page"
            : "true"
          : undefined,
      },
      props,
    ),
    state: {
      slot: "sidebar-menu-sub-button",
      sidebar: "menu-sub-button",
      size,
      active: isActive,
    },
  });
}

export {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupAction,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInput,
  SidebarInset,
  SidebarMenu,
  SidebarMenuAction,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSkeleton,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  SidebarProvider,
  SidebarRail,
  SidebarSeparator,
  SidebarTrigger,
  useSidebar,
};
