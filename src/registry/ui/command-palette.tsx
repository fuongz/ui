"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { Tooltip } from "@base-ui/react/tooltip";
import ArrowLeft01Icon from "@hugeicons/core-free-icons/ArrowLeft01Icon";
import MoreHorizontalIcon from "@hugeicons/core-free-icons/MoreHorizontalIcon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import {
  Children,
  type ComponentProps,
  createContext,
  isValidElement,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  type RefObject,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";
import { Kbd, KbdGroup } from "@/registry/ui/kbd";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

type Picked = { id: string; value: string };
type Level = {
  row: string | null;
  name: string;
  query: string;
  active: Picked | null;
};
type Current = { id: string; verb: string; actions: boolean };
type Cause = "keyboard" | "pointer";

type State = {
  stack: Level[];
  top: Level;
  shouldFilter: boolean;
  current: Current | null;
  slide: boolean;
  count: number | null;
  listId: string;
  actionsNode: HTMLElement | null;
  crumbNode: HTMLElement | null;
  emptyNode: HTMLElement | null;
  input: RefObject<HTMLInputElement | null>;
  list: RefObject<HTMLDivElement | null>;
  cause: RefObject<Cause>;
  pointer: RefObject<string>;
  setCurrent: (current: Current | null) => void;
  setCount: (count: number) => void;
  setActionsNode: (node: HTMLElement | null) => void;
  setCrumbNode: (node: HTMLElement | null) => void;
  setEmptyNode: (node: HTMLElement | null) => void;
  setQuery: (query: string) => void;
  activate: (row: HTMLElement, cause: Cause) => void;
  push: (depth: number, row: HTMLElement) => void;
  pop: (depth?: number, row?: string) => void;
};

const CommandContext = createContext<State | null>(null);
const DepthContext = createContext(0);
const MoreContext = createContext("Actions");

declare const process: { env: { NODE_ENV?: string } };

const report = (message: string) => {
  try {
    if (process.env.NODE_ENV !== "production") console.error(message);
  } catch {}
};

const picked = (row: HTMLElement): Picked => ({
  id: row.id,
  value: row.dataset.value as string,
});

const followKeyboard = (node: HTMLElement | null) => {
  const view = window.visualViewport;
  if (!node || !view) return;
  const measure = () => {
    const room = view.height * view.scale;
    if (document.documentElement.clientHeight - room > 100)
      node.style.setProperty("--command-room", `${room}px`);
    else node.style.removeProperty("--command-room");
  };
  measure();
  view.addEventListener("resize", measure);
  return () => view.removeEventListener("resize", measure);
};

function useCommand() {
  const state = useContext(CommandContext);
  if (!state) throw new Error("Command parts must be inside <Command>.");
  return state;
}

const fold = (text: string) =>
  text
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("đ", "d");

const label = (node: ReactNode): string =>
  Children.toArray(node)
    .map((child) => {
      if (!isValidElement<{ children?: ReactNode }>(child)) return child;
      const aside = [CommandDescription, CommandHint, CommandShortcut];
      return aside.some((part) => part === child.type)
        ? ""
        : label(child.props.children);
    })
    .join("");

const composing = (event: KeyboardEvent) =>
  event.nativeEvent.isComposing || event.keyCode === 229;

const modified = (event: KeyboardEvent) =>
  event.metaKey || event.ctrlKey || event.altKey || event.shiftKey;

const rows = (list: HTMLElement | null) => [
  ...(list?.querySelectorAll<HTMLElement>('[data-slot="command-item"]') ?? []),
];

const enabled = (list: HTMLElement | null) =>
  rows(list).filter((row) => row.getAttribute("aria-disabled") !== "true");

function Command({
  className,
  shouldFilter = true,
  onKeyDown,
  onMouseDown,
  ...props
}: ComponentProps<"div"> & {
  shouldFilter?: boolean;
}) {
  const [stack, setStack] = useState<Level[]>([
    { row: null, name: "", query: "", active: null },
  ]);
  const [current, setCurrent] = useState<Current | null>(null);
  const [slide, setSlide] = useState(false);
  const [count, setCount] = useState<number | null>(null);
  const [actionsNode, setActionsNode] = useState<HTMLElement | null>(null);
  const [crumbNode, setCrumbNode] = useState<HTMLElement | null>(null);
  const [emptyNode, setEmptyNode] = useState<HTMLElement | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const cause = useRef<Cause>("keyboard");
  const pointer = useRef("");
  const listId = useId();

  const top = stack[stack.length - 1] as Level;

  const change = (next: (stack: Level[]) => Level[], by: Cause) => {
    cause.current = by;
    setStack(next);
  };
  const patch = (levels: Level[], part: Partial<Level>) =>
    levels.map((level, at) =>
      at === levels.length - 1 ? { ...level, ...part } : level,
    );

  const state: State = {
    stack,
    top,
    shouldFilter,
    current,
    slide,
    count,
    listId,
    actionsNode,
    crumbNode,
    emptyNode,
    input,
    list,
    cause,
    pointer,
    setCurrent,
    setCount,
    setActionsNode,
    setCrumbNode,
    setEmptyNode,
    setQuery(query) {
      setSlide(false);
      change((levels) => patch(levels, { query, active: null }), "keyboard");
    },
    activate(row, by) {
      const active = picked(row);
      setSlide(by === "pointer");
      change((levels) => patch(levels, { active }), by);
    },
    push(depth, row) {
      const active = picked(row);
      const name = row.dataset.name ?? "";
      setSlide(false);
      change(
        (levels) => [
          ...patch(levels.slice(0, depth + 1), { active }),
          { row: active.id, name, query: "", active: null },
        ],
        "keyboard",
      );
      input.current?.focus();
    },
    pop(depth = stack.length - 2, row) {
      setSlide(false);
      change((levels) => {
        if (depth < 0 || levels.length <= depth + 1) return levels;
        if (row !== undefined && levels[depth + 1]?.row !== row) return levels;
        return levels.slice(0, depth + 1);
      }, "keyboard");
      if (row === undefined) input.current?.focus();
    },
  };

  return (
    <CommandContext value={state}>
      {/* biome-ignore lint/a11y/noStaticElementInteractions: keys bubbling from the parts */}
      <div
        data-slot="command"
        className={cn(
          "group/command relative flex w-full min-w-0 flex-col overflow-hidden text-popover-foreground",
          className,
        )}
        onKeyDown={(event) => {
          onKeyDown?.(event);
          if (event.defaultPrevented || event.key !== "Escape") return;
          if (stack.length === 1 || composing(event)) return;
          event.preventDefault();
          event.stopPropagation();
          state.pop();
        }}
        onMouseDown={(event) => {
          onMouseDown?.(event);
          const target = event.target as HTMLElement;
          if (
            !target.closest("input, textarea, select, button, a") &&
            target.dataset.slot !== "command-scroller"
          )
            event.preventDefault();
        }}
        {...props}
      />
    </CommandContext>
  );
}

function CommandDialog({
  title = "Command Palette",
  description = "Search for a command to run…",
  closeLabel = "Close",
  className,
  children,
  ...props
}: Omit<DialogPrimitive.Root.Props, "children"> & {
  title?: string;
  description?: string;
  closeLabel?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <DialogPrimitive.Root {...props}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Backdrop
          data-slot="command-overlay"
          className="fixed inset-0 z-50 bg-background/45 backdrop-blur-xs"
        />
        <DialogPrimitive.Popup
          ref={followKeyboard}
          data-slot="command-dialog"
          className={cn(
            "fixed top-4 left-1/2 z-50 w-[calc(100%-2rem)] max-w-xl -translate-x-1/2 overflow-hidden rounded-[calc(var(--radius)*1.6)] border bg-popover text-popover-foreground shadow-xl outline-none sm:top-[min(14%,max(0.5rem,calc(var(--command-room,200dvh)*0.5_-_10rem)))]",
            className,
          )}
        >
          <DialogPrimitive.Title className="sr-only">
            {title}
          </DialogPrimitive.Title>
          <DialogPrimitive.Description className="sr-only">
            {description}
          </DialogPrimitive.Description>
          {children}
          <DialogPrimitive.Close className="sr-only cursor-pointer rounded-md text-sm outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] focus-visible:not-sr-only focus-visible:absolute focus-visible:end-2 focus-visible:top-2 focus-visible:z-10 focus-visible:border focus-visible:bg-popover focus-visible:px-2.5 focus-visible:py-1.5 focus-visible:outline-2 focus-visible:outline-offset-2">
            {closeLabel}
          </DialogPrimitive.Close>
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}

function CommandInput({
  className,
  placeholder = "Type a command or search…",
  actionsPlaceholder = "Search actions…",
  backLabel = "Back",
  shortcut,
  onValueChange,
  onKeyDown,
  ...props
}: Omit<ComponentProps<"input">, "value" | "onChange" | "ref"> & {
  placeholder?: string;
  actionsPlaceholder?: string;
  backLabel?: string;
  shortcut?: string[];
  onValueChange?: (value: string) => void;
}) {
  const { stack, top, current, listId, input, list, ...command } = useCommand();
  const depth = stack.length - 1;
  const hint = depth ? actionsPlaceholder : placeholder;

  const keys = (event: KeyboardEvent<HTMLInputElement>) => {
    onKeyDown?.(event);
    if (event.defaultPrevented || composing(event) || modified(event)) return;
    const { key, currentTarget: field } = event;
    const row = current && document.getElementById(current.id);
    const rtl = getComputedStyle(field).direction === "rtl";
    if (key === "ArrowDown" || key === "ArrowUp") {
      event.preventDefault();
      const all = enabled(list.current);
      const at = row ? all.indexOf(row) : -1;
      const next = all[at + (key === "ArrowDown" ? 1 : -1)];
      if (next) command.activate(next, "keyboard");
    } else if (key === "Enter") {
      event.preventDefault();
      if (!event.repeat) row?.click();
    } else if (key === (rtl ? "ArrowLeft" : "ArrowRight")) {
      const end = field.value.length;
      if (
        row &&
        current?.actions &&
        field.selectionStart === end &&
        field.selectionEnd === end
      ) {
        event.preventDefault();
        command.push(depth, row);
      }
    } else if (depth && !event.repeat) {
      const back =
        key === (rtl ? "ArrowRight" : "ArrowLeft")
          ? field.selectionStart === 0 && field.selectionEnd === 0
          : key === "Backspace" && !field.value;
      if (!back) return;
      event.preventDefault();
      command.pop();
    }
  };

  return (
    <div
      data-slot="command-input-wrapper"
      className="flex h-12 shrink-0 items-center gap-3 px-4.5"
    >
      {depth ? (
        <button
          type="button"
          aria-label={backLabel}
          onClick={() => command.pop()}
          className="relative -mx-1.5 flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] transition-[background-color,color,translate] duration-150 ease-out after:absolute after:-inset-1.5 hover:bg-foreground/8 hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 active:translate-y-px motion-reduce:transition-none motion-reduce:active:translate-y-0"
        >
          <HugeiconsIcon
            icon={ArrowLeft01Icon}
            strokeWidth={2}
            className="size-4 rtl:-scale-x-100"
            aria-hidden="true"
          />
        </button>
      ) : (
        <HugeiconsIcon
          icon={Search01Icon}
          strokeWidth={2}
          className="size-4 shrink-0 text-muted-foreground"
          aria-hidden="true"
        />
      )}
      <input
        data-slot="command-input"
        role="combobox"
        aria-expanded="true"
        aria-autocomplete="list"
        aria-controls={listId}
        aria-activedescendant={current?.id}
        aria-label={top.name ? `${top.name}, ${hint}` : hint}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        placeholder={hint}
        className={cn(
          "h-full min-w-0 flex-1 bg-transparent text-base text-ellipsis outline-hidden placeholder:text-muted-foreground sm:pointer-fine:text-sm",
          className,
        )}
        {...props}
        ref={input}
        value={top.query}
        onChange={(event) => {
          command.setQuery(event.target.value);
          if (!depth) onValueChange?.(event.target.value);
        }}
        onKeyDown={keys}
      />
      {shortcut && !depth && (
        <KbdGroup aria-hidden="true" className="hidden shrink-0 sm:inline-flex">
          {shortcut.map((key) => (
            <Kbd key={key}>{key}</Kbd>
          ))}
        </KbdGroup>
      )}
      <span role="status" className="sr-only">
        {top.name}
      </span>
    </div>
  );
}

function CommandList({
  className,
  children,
  label = "Results",
  actionsDescription = "Has actions: press the right arrow key",
  actionsLabel = "Actions",
  onScroll,
  ...props
}: ComponentProps<"div"> & {
  label?: string;
  actionsDescription?: string;
  actionsLabel?: string;
}) {
  const command = useCommand();
  const { top, current, slide, list, cause, listId } = command;
  const scroller = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  const [more, setMore] = useState(false);
  const [box, setBox] = useState<{
    x: number;
    y: number;
    width: number;
    height: number;
  } | null>(null);

  const measureScroll = () => {
    const node = scroller.current;
    if (!node) return;
    setScrolled(node.scrollTop > 0);
    setMore(node.scrollHeight - node.clientHeight - node.scrollTop > 1);
  };

  const measure = (row: HTMLElement | null | undefined) => {
    const next = row
      ? {
          x: row.offsetLeft,
          y: row.offsetTop,
          width: row.offsetWidth,
          height: row.offsetHeight,
        }
      : null;
    setBox((last) =>
      last?.x === next?.x &&
      last?.y === next?.y &&
      last?.width === next?.width &&
      last?.height === next?.height
        ? last
        : next,
    );
  };

  const sync = () => {
    const all = enabled(list.current);
    const { active } = top;
    const kept =
      active &&
      (all.find((el) => el.id === active.id) ??
        all.find((el) => el.dataset.value === active.value));
    const row = kept ?? all[0];
    const next = row
      ? {
          id: row.id,
          verb: row.dataset.verb as string,
          actions: row.dataset.actions !== undefined,
        }
      : null;
    if (
      next?.id !== current?.id ||
      next?.verb !== current?.verb ||
      next?.actions !== current?.actions
    )
      command.setCurrent(next);
    command.setCount(rows(list.current).length);
    measure(row);
    measureScroll();
  };

  const latest = useRef(sync);
  useLayoutEffect(() => {
    latest.current = sync;
    sync();
  });

  useEffect(() => {
    const node = list.current;
    if (!node) return;
    const changed = () => latest.current();
    const mutations = new MutationObserver(changed);
    mutations.observe(node, {
      subtree: true,
      childList: true,
      characterData: true,
      attributeFilter: [
        "aria-disabled",
        "data-value",
        "data-verb",
        "data-actions",
      ],
    });
    const sizes =
      typeof ResizeObserver === "undefined"
        ? null
        : new ResizeObserver(changed);
    sizes?.observe(node);
    if (scroller.current) sizes?.observe(scroller.current);
    return () => {
      mutations.disconnect();
      sizes?.disconnect();
    };
  }, [list]);

  const depth = command.stack.length;
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new query or level starts at the top
  useLayoutEffect(() => {
    if (scroller.current) scroller.current.scrollTop = 0;
  }, [top.query, depth]);

  useLayoutEffect(() => {
    if (!current || cause.current === "pointer") return;
    const row = document.getElementById(current.id);
    if (!row) return;
    if (row === enabled(list.current)[0]) {
      if (scroller.current) scroller.current.scrollTop = 0;
    } else row.scrollIntoView({ block: "nearest" });
  }, [current, cause, list]);

  return (
    // biome-ignore lint/a11y/useKeyWithClickEvents: only returns focus to the field
    // biome-ignore lint/a11y/noStaticElementInteractions: only returns focus to the field
    <div
      ref={scroller}
      data-slot="command-scroller"
      data-scrolled={scrolled ? "" : undefined}
      data-more={more ? "" : undefined}
      onScroll={(event) => {
        onScroll?.(event);
        measureScroll();
      }}
      onClick={() => command.input.current?.focus()}
      className={cn(
        "relative isolate max-h-[min(26rem,max(calc(var(--command-room,100dvh)*0.86_-_4rem),min(9rem,calc(var(--command-room,0px)_-_3.75rem))))] scroll-py-6 overflow-x-hidden overflow-y-auto overscroll-contain [scrollbar-width:none] contrast-more:[scrollbar-width:thin] forced-colors:[scrollbar-width:thin] [&::-webkit-scrollbar]:hidden contrast-more:[&::-webkit-scrollbar]:block contrast-more:[&::-webkit-scrollbar]:w-1.5 contrast-more:[&::-webkit-scrollbar-thumb]:rounded-full contrast-more:[&::-webkit-scrollbar-thumb]:bg-muted-foreground forced-colors:[&::-webkit-scrollbar]:block forced-colors:[&::-webkit-scrollbar]:w-1.5 forced-colors:[&::-webkit-scrollbar-thumb]:bg-[CanvasText] mask-[linear-gradient(to_bottom,transparent,black_var(--top,0px),black_calc(100%-var(--foot,0px)),transparent_calc(100%-var(--end,0px)))] px-2 pb-2 group-has-data-[slot=command-bar]/command:scroll-pb-16 group-has-data-[slot=command-bar]/command:pb-16 group-has-data-[slot=command-bar]/command:[--end:2.75rem] group-has-data-[slot=command-bar]/command:[--foot:4rem] data-scrolled:[--top:1.25rem] data-more:not-group-has-data-[slot=command-bar]/command:[--foot:1.25rem] contrast-more:mask-none! forced-colors:mask-none!",
        className,
      )}
      {...props}
    >
      {box && (
        <div
          aria-hidden="true"
          data-slot="command-highlight"
          className={cn(
            "pointer-events-none absolute top-0 left-0 -z-10 rounded-[max(0px,calc(var(--radius)*1.6_-_0.5rem_-_1px))] bg-foreground/8 before:absolute before:inset-y-2 before:start-0.5 before:w-0.5 before:rounded-full before:bg-foreground",
            slide &&
              "transition-[translate,width,height] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none",
          )}
          style={{
            width: box.width,
            height: box.height,
            translate: `${box.x}px ${box.y}px`,
          }}
        />
      )}
      {top.name && (
        <div
          aria-hidden="true"
          data-slot="command-level"
          className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground wrap-anywhere group-has-data-[slot=command-bar]/command:hidden"
        >
          {top.name}
        </div>
      )}
      <span id={`${listId}-actions`} hidden>
        {actionsDescription}
      </span>
      <div
        ref={list}
        id={listId}
        role="listbox"
        aria-label={top.name || label}
        tabIndex={-1}
        data-slot="command-list"
      >
        <MoreContext value={actionsLabel}>{children}</MoreContext>
        <div ref={command.setActionsNode} role="presentation" />
      </div>
      <div ref={command.setEmptyNode} role="status" />
    </div>
  );
}

function CommandEmpty({ className, ...props }: ComponentProps<"div">) {
  const { count, emptyNode } = useCommand();
  if (count !== 0 || !emptyNode) return null;
  return createPortal(
    <div
      data-slot="command-empty"
      className={cn(
        "py-6 text-center text-sm text-muted-foreground wrap-anywhere",
        className,
      )}
      {...props}
    />,
    emptyNode,
  );
}

function CommandGroup({
  className,
  heading,
  children,
  ...props
}: ComponentProps<"div"> & {
  heading?: ReactNode;
}) {
  const id = useId();
  return (
    // biome-ignore lint/a11y/useSemanticElements: a group of options, not of form fields
    <div
      role="group"
      aria-labelledby={heading ? id : undefined}
      data-slot="command-group"
      className={cn(
        "not-has-[[role=option]]:hidden [[data-slot=command-group]:has([role=option])~&]:pt-4",
        className,
      )}
      {...props}
    >
      {heading && (
        <div
          id={id}
          role="presentation"
          className="px-2.5 pt-2 pb-1 text-xs font-medium text-muted-foreground wrap-anywhere"
        >
          {heading}
        </div>
      )}
      {children}
    </div>
  );
}

function CommandItem({
  className,
  children,
  value: given,
  keywords,
  verb = "Open",
  disabled,
  destructive,
  actions,
  crumb,
  onSelect,
  onClick,
  onMouseMove,
  onContextMenu,
  ...props
}: Omit<ComponentProps<"div">, "onSelect"> & {
  value?: string;
  keywords?: string[];
  verb?: string;
  disabled?: boolean;
  destructive?: boolean;
  actions?: ReactNode;
  crumb?: ReactNode;
  onSelect?: (value: string) => void;
}) {
  const command = useCommand();
  const depth = useContext(DepthContext);
  const moreLabel = useContext(MoreContext);
  const own = useId();
  const id = props.id ?? own;
  const named = given ?? label(children).trim();
  const value = named || id;
  const level = command.stack[depth];
  const open = command.stack[depth + 1]?.row === id;
  const visible =
    depth === command.stack.length - 1 &&
    ((depth === 0 && !command.shouldFilter) ||
      fold([named, ...(keywords ?? [])].join(" ")).includes(
        fold(level?.query.trim() ?? ""),
      ));
  const selected = command.current?.id === id;
  const more = !!actions && !disabled;

  useEffect(() => {
    if (!named) report("A CommandItem with no text needs a value.");
  }, [named]);

  const pop = useRef(command.pop);
  useLayoutEffect(() => {
    pop.current = command.pop;
  });
  // biome-ignore lint/correctness/useExhaustiveDependencies: a renamed row closes its level
  useEffect(() => {
    if (open) return () => pop.current(depth, id);
  }, [open, depth, id, value]);

  return (
    <>
      {visible && (
        <div
          role="presentation"
          className={
            actions ? "contents pointer-coarse:grid grid-cols-1" : "contents"
          }
        >
          {/* biome-ignore lint/a11y/useKeyWithClickEvents: the field has the keys */}
          <div
            id={id}
            role="option"
            tabIndex={-1}
            aria-selected={selected}
            aria-disabled={disabled || undefined}
            data-slot="command-item"
            data-value={value}
            data-name={named}
            data-verb={verb}
            data-actions={actions ? "" : undefined}
            aria-describedby={actions ? `${command.listId}-actions` : undefined}
            data-destructive={destructive ? "" : undefined}
            className={cn(
              "flex min-h-9 w-full min-w-0 cursor-pointer items-center gap-3 rounded-[max(0px,calc(var(--radius)*1.6_-_0.5rem_-_1px))] px-2.5 py-2 text-sm wrap-anywhere select-none pointer-coarse:min-h-10 pointer-coarse:active:not-aria-disabled:bg-foreground/8 aria-disabled:cursor-default aria-disabled:opacity-50 data-destructive:text-destructive contrast-more:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] contrast-more:aria-selected:outline-2 contrast-more:aria-selected:-outline-offset-2 forced-colors:aria-selected:outline-2 forced-colors:aria-selected:-outline-offset-2 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&>svg]:text-muted-foreground data-destructive:[&>svg]:text-destructive",
              more && "[grid-area:1/1] pointer-coarse:pe-12",
              className,
            )}
            onClick={(event: MouseEvent<HTMLDivElement>) => {
              onClick?.(event);
              if (disabled || event.defaultPrevented) return;
              if (onSelect) onSelect(value);
              else if (actions) command.push(depth, event.currentTarget);
            }}
            onMouseMove={(event) => {
              onMouseMove?.(event);
              const at = `${event.clientX},${event.clientY}`;
              const last = command.pointer.current;
              command.pointer.current = at;
              if (!last || last === at) return;
              if (!disabled && !selected)
                command.activate(event.currentTarget, "pointer");
            }}
            onContextMenu={(event) => {
              onContextMenu?.(event);
              if (!actions || disabled || event.defaultPrevented) return;
              event.preventDefault();
              command.push(depth, event.currentTarget);
            }}
            {...props}
          >
            {children}
          </div>
          {more && (
            <button
              type="button"
              tabIndex={-1}
              data-slot="command-item-more"
              aria-label={moreLabel}
              aria-describedby={id}
              className="relative me-2.5 hidden size-7 cursor-pointer items-center justify-center self-center justify-self-end rounded-md text-muted-foreground transition-[background-color,color,translate] duration-150 ease-out outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] select-none [grid-area:1/1] after:absolute after:-inset-1.5 active:translate-y-px active:bg-foreground/8 active:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none motion-reduce:active:translate-y-0 pointer-coarse:flex"
              onMouseDown={(event) => event.preventDefault()}
              onClick={() => {
                const row = document.getElementById(id);
                if (row) command.push(depth, row);
              }}
            >
              <HugeiconsIcon
                icon={MoreHorizontalIcon}
                strokeWidth={2}
                className="size-4"
                aria-hidden="true"
              />
            </button>
          )}
        </div>
      )}
      {open &&
        command.actionsNode &&
        createPortal(
          <DepthContext value={depth + 1}>{actions}</DepthContext>,
          command.actionsNode,
        )}
      {open &&
        depth + 2 === command.stack.length &&
        command.crumbNode &&
        createPortal(crumb ?? named, command.crumbNode)}
    </>
  );
}

function CommandItemText({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="command-item-text"
      className={cn("flex min-w-0 flex-1 flex-col wrap-anywhere", className)}
      {...props}
    />
  );
}

function CommandDescription({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="command-description"
      className={cn("text-xs text-muted-foreground", className)}
      {...props}
    />
  );
}

function CommandHint({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      data-slot="command-hint"
      className={cn(
        "ms-auto max-w-2/5 shrink-0 text-end text-sm text-muted-foreground wrap-anywhere",
        className,
      )}
      {...props}
    />
  );
}

function CommandShortcut({
  className,
  keys,
  children,
  ...props
}: ComponentProps<typeof KbdGroup> & { keys?: string[] }) {
  return (
    <KbdGroup
      data-slot="command-shortcut"
      className={cn(
        "-my-0.5 ms-auto shrink-0 [[data-slot=command-hint]~&]:ms-0",
        className,
      )}
      {...props}
    >
      {keys ? (
        keys.map((key) => <Kbd key={key}>{key}</Kbd>)
      ) : (
        <Kbd>{children}</Kbd>
      )}
    </KbdGroup>
  );
}

function CommandSeparator({ className, ...props }: ComponentProps<"div">) {
  const { stack, top } = useCommand();
  const depth = useContext(DepthContext);
  if (depth !== stack.length - 1 || top.query) return null;
  return (
    <div
      role="presentation"
      data-slot="command-separator"
      className={cn("-mx-2 my-1 h-px bg-border", className)}
      {...props}
    />
  );
}

const surface = "pointer-events-auto flex h-9 items-center border";

const chip = cn(
  surface,
  "rounded-[max(0px,calc(var(--radius)*1.6_-_0.5rem_-_1px))] border-border/60 bg-popover",
);

const keyHalf = cn(
  surface,
  "relative min-w-0 cursor-pointer gap-2 rounded-s-[max(0px,calc(var(--radius)*1.6_-_0.5rem_-_1px))] font-medium select-none border-(--key-ring) bg-(--key-fill) px-3.5 pb-0.5 text-sm text-(--key-text) shadow-[inset_0_-2px_0_0_var(--key-lip)] outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] transition-[background-color,border-color,box-shadow,translate] duration-150 ease-out not-last:border-e-0 not-last:pe-[9px] last:rounded-e-[max(0px,calc(var(--radius)*1.6_-_0.5rem_-_1px))] after:absolute after:inset-x-0 after:-inset-y-[5px] focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none",
  "[--face:var(--key-fill)] [--key-base:var(--popover)] [--key-fill:var(--key-base)] [--key-text:var(--popover-foreground)]",
  "[--key-push:oklch(from_var(--key-text)_calc((0.6_-_l)*1000)_0_0)]",
  "[--key-hover:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_12%)_clamp(0.3,l,max(0.87,l_-_0.055))_c_h)]",
  "[--key-active:oklch(from_color-mix(in_oklab,var(--key-base),var(--key-push)_20%)_clamp(0.36,l,max(0.83,l_-_0.09))_c_h)]",
  "[--key-ring:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.195_-_0.085)_c_h)]",
  "[--key-lip:oklch(from_var(--key-fill)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.11_-_0.05)_c_h)]",
  "hover:[--key-fill:var(--key-hover)] active:[--key-fill:var(--key-active)]",
  "active:translate-y-px active:pb-0 active:shadow-[inset_0_0_0_0_var(--key-lip)] motion-reduce:active:translate-y-0 motion-reduce:active:pb-0.5",
);

const context = cn(
  chip,
  "h-auto min-h-9 min-w-0 gap-2 px-3 py-1 text-sm text-muted-foreground wrap-anywhere [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
);

const crumbChip = cn(
  chip,
  "block min-w-0 truncate px-3 text-sm empty:hidden leading-8.5 text-muted-foreground [&_svg]:me-2 [&_svg]:inline [&_svg]:align-[-0.1875em] [&_svg:not([class*='size-'])]:size-4",
);

function BarKey({
  label,
  children,
  ...props
}: ComponentProps<"button"> & { label: string }) {
  const text = useRef<HTMLSpanElement>(null);
  const [tip, setTip] = useState<{ label: string; dir: string } | null>(null);
  if (tip && tip.label !== label) setTip(null);

  return (
    <Tooltip.Root
      open={tip?.label === label}
      onOpenChange={(open, details) => {
        if (details.reason === "escape-key") {
          details.allowPropagation();
          details.cancel();
        }
        const node = text.current;
        setTip(
          open && node && node.scrollWidth > node.clientWidth
            ? { label, dir: getComputedStyle(node).direction }
            : null,
        );
      }}
    >
      <Tooltip.Trigger data-slot="button" {...props}>
        <span ref={text} className="truncate">
          {label}
        </span>
        {children}
      </Tooltip.Trigger>
      <Tooltip.Portal>
        <Tooltip.Positioner
          dir={tip?.dir}
          side="top"
          sideOffset={4}
          className="z-50"
        >
          <Tooltip.Popup
            data-slot="command-bar-tooltip"
            aria-hidden="true"
            className="max-w-[min(28rem,var(--available-width))] origin-(--transform-origin) rounded-md bg-foreground px-2 py-1.5 text-xs text-background wrap-anywhere transition-[scale,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-100 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-none forced-colors:border"
          >
            {label}
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

function CommandBar({
  className,
  children,
  actionsLabel = "Actions",
  ...props
}: ComponentProps<"div"> & {
  actionsLabel?: string;
}) {
  const { current, input, stack, push, setCrumbNode } = useCommand();
  const row = () => current && document.getElementById(current.id);

  return (
    <div
      data-slot="command-bar"
      className={cn(
        "pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-2",
        className,
      )}
      {...props}
    >
      {stack.length > 1 ? (
        <div
          key="crumb"
          ref={setCrumbNode}
          aria-hidden="true"
          data-slot="command-crumb"
          className={crumbChip}
        />
      ) : (
        children && (
          <div key="context" className={context}>
            {children}
          </div>
        )
      )}
      {current && (
        <Tooltip.Provider>
          <div className="ms-auto flex max-w-full shrink-0 not-only:max-w-[calc(100%-4.5rem)]">
            <BarKey
              label={current.verb}
              className={keyHalf}
              onClick={() => {
                row()?.click();
                input.current?.focus();
              }}
            >
              <Kbd aria-hidden="true" variant="flat" className="shrink-0">
                ↵
              </Kbd>
            </BarKey>
            {current.actions && (
              <>
                <span
                  aria-hidden="true"
                  data-slot="command-bar-separator"
                  className="relative -ms-px mb-0.5 h-4 w-px shrink-0 self-center bg-border forced-colors:bg-[CanvasText]"
                />
                <BarKey
                  label={actionsLabel}
                  className={cn(keyHalf, "rounded-s-none border-s-0 ps-2")}
                  onClick={() => {
                    const target = row();
                    if (target) push(stack.length - 1, target);
                  }}
                >
                  <Kbd aria-hidden="true" variant="flat" className="shrink-0">
                    <span className="rtl:-scale-x-100">→</span>
                  </Kbd>
                </BarKey>
              </>
            )}
          </div>
        </Tooltip.Provider>
      )}
    </div>
  );
}

export {
  Command,
  CommandBar,
  CommandDescription,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
  CommandSeparator,
  CommandShortcut,
};
