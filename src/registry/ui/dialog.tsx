"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import Cancel01Icon from "@hugeicons/core-free-icons/Cancel01Icon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import {
  type ComponentProps,
  createContext,
  type Ref,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button } from "@/registry/ui/button";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const InstantContext = createContext({
  instant: false,
  settle: (_instant: boolean) => {},
});

const instantly = (instant: boolean) => (instant ? "" : undefined);

const followKeyboard = (node: HTMLElement) => {
  const view = window.visualViewport;
  if (!view) return;
  const measure = () => {
    const room = view.height * view.scale;
    if (document.documentElement.clientHeight - room > 100) {
      node.style.setProperty("--dialog-room", `${room}px`);
      node.style.setProperty("--dialog-top", `${view.offsetTop}px`);
    } else {
      node.style.removeProperty("--dialog-room");
      node.style.removeProperty("--dialog-top");
    }
  };
  measure();
  view.addEventListener("resize", measure);
  view.addEventListener("scroll", measure);
  return () => {
    view.removeEventListener("resize", measure);
    view.removeEventListener("scroll", measure);
  };
};

const give = (ref: Ref<HTMLDivElement> | undefined, node: HTMLDivElement) => {
  if (typeof ref === "function") {
    const cleanup = ref(node);
    return typeof cleanup === "function" ? cleanup : () => void ref(null);
  }
  if (!ref) return;
  ref.current = node;
  return () => {
    ref.current = null;
  };
};

const topHeader =
  ":scope > [data-slot=dialog-header]:first-child:not(.sr-only), :scope > form:first-child > [data-slot=dialog-header]:first-child:not(.sr-only)";

const followLayout = (node: HTMLElement) => {
  const set = (name: string, value: string) => {
    if (value) node.style.setProperty(name, value);
    else node.style.removeProperty(name);
  };
  const fit = () => {
    const {
      paddingLeft: x,
      paddingTop: top,
      paddingBottom: bottom,
      rowGap,
    } = getComputedStyle(node);
    set("--dialog-x", x);
    set("--dialog-t", top);
    set("--dialog-b", bottom);
    set("--dialog-gap", rowGap);
    set("--dialog-text", Number.parseFloat(x) > 0 ? x : "");
    set("--dialog-head-top", Number.parseFloat(top) > 0 ? top : "");
    const header = node.querySelector<HTMLElement>(topHeader);
    const kind = header?.nextElementSibling?.matches(
      "[data-slot=dialog-footer]",
    )
      ? "panel"
      : "shell";
    const footer = node.querySelector<HTMLElement>("[data-slot=dialog-footer]");
    const held =
      (kind === "shell" ? (header?.offsetHeight ?? 0) : 0) +
      (footer?.offsetHeight ?? 0);
    node.toggleAttribute(
      "data-dialog-cramped",
      node.clientHeight > 0 && node.clientHeight - held < 120,
    );
    for (const old of node.querySelectorAll("[data-dialog-head]"))
      if (old !== header) old.removeAttribute("data-dialog-head");
    if (!header) return node.removeAttribute("data-dialog-head");
    header.setAttribute("data-dialog-head", kind);
    node.setAttribute("data-dialog-head", kind);
  };
  fit();
  const changes = new MutationObserver(fit);
  changes.observe(node, {
    childList: true,
    subtree: true,
    attributeFilter: ["class"],
  });
  const sizes = new ResizeObserver(fit);
  sizes.observe(node);
  return () => {
    changes.disconnect();
    sizes.disconnect();
  };
};

function Dialog<Payload>({
  open,
  onOpenChange,
  ...props
}: DialogPrimitive.Root.Props<Payload>) {
  const keyboard = useRef(false);
  const [instant, setInstant] = useState(false);
  const [seen, setSeen] = useState(open);
  const above = useContext(InstantContext);
  if (open !== seen) {
    setSeen(open);
    setInstant(keyboard.current);
  }

  useEffect(() => {
    const key = () => {
      keyboard.current = true;
    };
    const pointer = () => {
      keyboard.current = false;
    };
    window.addEventListener("keydown", key, true);
    window.addEventListener("pointerdown", pointer, true);
    return () => {
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("pointerdown", pointer, true);
    };
  }, []);

  return (
    <InstantContext.Provider value={{ instant, settle: setInstant }}>
      <DialogPrimitive.Root
        open={open}
        onOpenChange={(next, details) => {
          const { event } = details;
          if (event.type === "click" && (event as MouseEvent).detail === 0)
            keyboard.current = true;
          onOpenChange?.(next, details);
          if (details.isCanceled) return;
          setInstant(keyboard.current);
          above.settle(keyboard.current);
        }}
        {...props}
      />
    </InstantContext.Provider>
  );
}

function DialogTrigger<Payload>({
  ...props
}: DialogPrimitive.Trigger.Props<Payload>) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ ...props }: DialogPrimitive.Portal.Props) {
  return <DialogPrimitive.Portal data-slot="dialog-portal" {...props} />;
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({
  className,
  ...props
}: DialogPrimitive.Backdrop.Props) {
  const { instant } = useContext(InstantContext);
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      data-instant={instantly(instant)}
      className={cn(
        "fixed inset-0 z-50 bg-background/45 backdrop-blur-xs transition-opacity duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:opacity-0 data-instant:transition-none data-starting-style:opacity-0",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

function DialogContent({
  className,
  children,
  showCloseButton = true,
  closeLabel = "Close",
  ref,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  closeLabel?: string;
}) {
  const { instant } = useContext(InstantContext);
  const popup = useCallback(
    (node: HTMLDivElement | null) => {
      if (!node) return;
      const stop = followKeyboard(node);
      const settle = followLayout(node);
      const release = give(ref, node);
      return () => {
        stop?.();
        settle();
        release?.();
      };
    },
    [ref],
  );

  return (
    <DialogPortal>
      <DialogOverlay />
      <DialogPrimitive.Popup
        ref={popup}
        data-slot="dialog-content"
        data-instant={instantly(instant)}
        className={cn(
          "group/dialog fixed top-[calc(var(--dialog-top,0px)+var(--dialog-room,100dvh)/2)] left-1/2 z-50 flex max-h-[calc(var(--dialog-room,100dvh)-2rem-env(safe-area-inset-top)-env(safe-area-inset-bottom))] w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 flex-col gap-4 overflow-x-hidden overflow-y-auto overscroll-contain scroll-py-20 data-dialog-cramped:scroll-py-4 rounded-[calc(var(--radius)*1.6)] border-4 border-(--dialog-shell) bg-popover p-(--dialog-pad) text-sm text-popover-foreground shadow-xl ring-1 ring-foreground/10 outline-none wrap-anywhere *:shrink-0",
          "[--dialog-inner:calc(var(--radius)*1.6-0.25rem)] [--dialog-pad:--spacing(4)] [--dialog-shell:var(--muted)] sm:[--dialog-pad:--spacing(5)]",
          "[:where(&>form)]:flex [:where(&>form)]:flex-col [:where(&>form)]:gap-4",
          "transition-[scale,opacity,filter] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:opacity-0 data-instant:transition-none data-starting-style:opacity-0 motion-safe:data-ending-style:scale-95 motion-safe:data-starting-style:scale-95",
          "data-nested-dialog-open:brightness-95 motion-safe:data-nested-dialog-open:scale-95 dark:data-nested-dialog-open:brightness-70",
          className as string | undefined,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <div
            data-slot="dialog-close-corner"
            className="sticky top-0 z-20 order-first -mb-(--dialog-gap,1rem) h-0 group-not-data-dialog-head/dialog:h-[calc(var(--dialog-head-top,var(--dialog-pad))-var(--dialog-t,var(--dialog-pad))+2.25rem)]"
          >
            <DialogClose
              aria-label={`${closeLabel} (Esc)`}
              render={
                <Button
                  variant="outline"
                  size="xs"
                  className={cn(
                    "absolute end-[calc(var(--dialog-text,var(--dialog-pad))-0.25rem-var(--dialog-x,var(--dialog-pad)))] top-[calc(var(--dialog-head-top,var(--dialog-pad))-0.25rem-var(--dialog-t,var(--dialog-pad)))] w-10 px-0 after:absolute after:-inset-[7px]",
                    "group-data-[dialog-head=shell]/dialog:end-[calc(0.75rem-var(--dialog-x,var(--dialog-pad)))] group-data-[dialog-head=shell]/dialog:top-[calc(0.75rem-var(--dialog-t,var(--dialog-pad)))]",
                    "pointer-coarse:end-[calc(var(--dialog-text,var(--dialog-pad))-0.375rem-var(--dialog-x,var(--dialog-pad)))] pointer-coarse:top-[calc(var(--dialog-head-top,var(--dialog-pad))-0.375rem-var(--dialog-t,var(--dialog-pad)))] pointer-coarse:size-8 pointer-coarse:border-transparent pointer-coarse:bg-popover pointer-coarse:pb-0 pointer-coarse:shadow-none",
                    "pointer-coarse:group-data-[dialog-head=shell]/dialog:end-[calc(0.625rem-var(--dialog-x,var(--dialog-pad)))] pointer-coarse:group-data-[dialog-head=shell]/dialog:top-[calc(0.625rem-var(--dialog-t,var(--dialog-pad)))] pointer-coarse:group-data-[dialog-head=shell]/dialog:bg-(--dialog-shell)",
                  )}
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
            </DialogClose>
          </div>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-header"
      className={cn(
        "flex flex-col gap-1 wrap-anywhere",
        "data-dialog-head:-mx-(--dialog-x,var(--dialog-pad)) data-dialog-head:-mt-(--dialog-t,var(--dialog-pad)) data-dialog-head:group-has-data-[slot=dialog-close-corner]/dialog:pe-16 pointer-coarse:data-dialog-head:group-has-data-[slot=dialog-close-corner]/dialog:pe-14",
        "[:where(&[data-dialog-head])]:px-(--dialog-text,var(--dialog-pad)) [:where(&[data-dialog-head=panel])]:pt-(--dialog-head-top,var(--dialog-pad)) [:where(&[data-dialog-head=shell])]:pt-4",
        "data-[dialog-head=shell]:sticky data-[dialog-head=shell]:-top-(--dialog-t,var(--dialog-pad)) data-[dialog-head=shell]:z-10 data-[dialog-head=shell]:mb-[calc(var(--dialog-pad)-1rem)] data-[dialog-head=shell]:bg-(--dialog-shell) data-[dialog-head=shell]:pb-4! forced-colors:data-[dialog-head=shell]:border-b",
        "group-data-dialog-cramped/dialog:relative! group-data-dialog-cramped/dialog:top-auto!",
        "data-[dialog-head=shell]:after:pointer-events-none data-[dialog-head=shell]:after:absolute data-[dialog-head=shell]:after:inset-x-0 data-[dialog-head=shell]:after:top-full data-[dialog-head=shell]:after:h-(--dialog-inner) data-[dialog-head=shell]:after:rounded-t-(--dialog-inner) data-[dialog-head=shell]:after:shadow-[0_0_0_var(--dialog-inner)_var(--dialog-shell)] data-[dialog-head=shell]:after:[clip-path:inset(0)]",
        className,
      )}
      {...props}
    />
  );
}

function DialogFooter({
  className,
  children,
  showCloseButton = false,
  closeLabel = "Close",
  ...props
}: ComponentProps<"div"> & {
  showCloseButton?: boolean;
  closeLabel?: string;
}) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn(
        "sticky -bottom-(--dialog-b,var(--dialog-pad)) z-10 -mx-(--dialog-x,var(--dialog-pad)) -mb-(--dialog-b,var(--dialog-pad)) flex flex-col-reverse gap-2 bg-(--dialog-shell) p-3 not-first:mt-[calc(var(--dialog-pad)-1rem)] sm:flex-row sm:flex-wrap sm:justify-end forced-colors:border-t",
        "group-data-dialog-cramped/dialog:relative! group-data-dialog-cramped/dialog:top-auto! group-data-dialog-cramped/dialog:bottom-auto!",
        "max-sm:[&>.h-9]:h-auto max-sm:[&>.h-9]:min-h-9 max-sm:[&>.h-9]:py-1.5 max-sm:[&>.h-9]:text-center max-sm:[&>.h-9]:whitespace-normal",
        "before:pointer-events-none before:absolute before:inset-x-0 before:bottom-full before:h-(--dialog-inner) before:rounded-b-(--dialog-inner) before:shadow-[0_0_0_var(--dialog-inner)_var(--dialog-shell)] before:[clip-path:inset(0)]",
        "pointer-coarse:**:data-[slot^=kbd]:hidden",
        "pointer-coarse:[&_.h-7:has(>[data-slot^=kbd])]:pe-2.5! pointer-coarse:[&_.h-8:has(>[data-slot^=kbd])]:pe-3! pointer-coarse:[&_.h-9:has(>[data-slot^=kbd])]:pe-[1.0625rem]! pointer-coarse:[&_.h-10:has(>[data-slot^=kbd])]:pe-5!",
        "pointer-coarse:[&_.size-7:has(>[data-slot^=kbd])]:pe-[0.4375rem]! pointer-coarse:[&_.size-8:has(>[data-slot^=kbd])]:pe-2! pointer-coarse:[&_.size-9:has(>[data-slot^=kbd])]:pe-[0.5625rem]! pointer-coarse:[&_.size-10:has(>[data-slot^=kbd])]:pe-[0.6875rem]!",
        className,
      )}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogClose render={<Button variant="outline" />}>
          {closeLabel}
        </DialogClose>
      )}
    </div>
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("font-medium", className as string | undefined)}
      {...props}
    />
  );
}

function DialogDescription({
  className,
  ...props
}: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn("text-muted-foreground", className as string | undefined)}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
