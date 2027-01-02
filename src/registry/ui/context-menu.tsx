"use client";

import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";
import {
  DirectionProvider,
  useDirection,
} from "@base-ui/react/direction-provider";
import { cn } from "cn";
import {
  type ComponentProps,
  createContext,
  type SyntheticEvent,
  useContext,
  useState,
} from "react";
import {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuPortal,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
} from "@/registry/ui/dropdown-menu";

// Copyright (c) 2023 shadcn, MIT: https://github.com/shadcn-ui/ui/blob/shadcn@4.24.1/LICENSE.md

const Opening = createContext({
  keyed: false,
  from: (_event: SyntheticEvent, _keyed: boolean) => {},
});

function ContextMenu({ ...props }: ContextMenuPrimitive.Root.Props) {
  const outer = useDirection();
  const [found, setFound] = useState<"ltr" | "rtl">();
  const [keyed, setKeyed] = useState(false);
  const from = (event: SyntheticEvent, byKey: boolean) => {
    setKeyed(byKey);
    setFound(
      getComputedStyle(event.currentTarget).direction === "rtl" ? "rtl" : "ltr",
    );
  };

  return (
    <Opening value={{ keyed, from }}>
      <DirectionProvider direction={found ?? outer}>
        <ContextMenuPrimitive.Root {...props} />
      </DirectionProvider>
    </Opening>
  );
}

function ContextMenuTrigger({
  className,
  onKeyDown,
  onPointerDown,
  ...props
}: ContextMenuPrimitive.Trigger.Props) {
  const { from } = useContext(Opening);

  return (
    <ContextMenuPrimitive.Trigger
      data-slot="context-menu-trigger"
      tabIndex={0}
      className={cn(
        "outline-none pointer-coarse:select-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] focus-visible:outline-solid",
        className as string | undefined,
      )}
      onKeyDown={(event) => {
        if (
          event.key === "ContextMenu" ||
          (event.shiftKey && event.key === "F10")
        )
          from(event, true);
        onKeyDown?.(event);
      }}
      onPointerDown={(event) => {
        from(event, false);
        onPointerDown?.(event);
      }}
      {...props}
    />
  );
}

function ContextMenuContent({
  className,
  side,
  sideOffset = side ? 0 : -5,
  align = "start",
  alignOffset = side ? 0 : 2,
  ...props
}: ComponentProps<typeof DropdownMenuContent> & {
  side?: "top" | "bottom" | "left" | "right" | "inline-start" | "inline-end";
  sideOffset?: number;
  align?: "start" | "center" | "end";
  alignOffset?: number;
}) {
  const { keyed } = useContext(Opening);

  return (
    <DropdownMenuContent
      data-slot="context-menu-content"
      data-opened-by={keyed ? "keyboard" : "pointer"}
      side={side}
      sideOffset={sideOffset}
      align={align}
      alignOffset={alignOffset}
      className={cn(
        "data-[opened-by=keyboard]:transition-none data-[opened-by=pointer]:data-open:data-[instant=click]:transition-[scale,opacity]",
        className as string | undefined,
      )}
      {...props}
    />
  );
}

function ContextMenuPortal({
  ...props
}: ComponentProps<typeof DropdownMenuPortal>) {
  return <DropdownMenuPortal data-slot="context-menu-portal" {...props} />;
}

function ContextMenuGroup({
  ...props
}: ComponentProps<typeof DropdownMenuGroup>) {
  return <DropdownMenuGroup data-slot="context-menu-group" {...props} />;
}

function ContextMenuLabel({
  ...props
}: ComponentProps<typeof DropdownMenuLabel>) {
  return <DropdownMenuLabel data-slot="context-menu-label" {...props} />;
}

function ContextMenuItem({
  ...props
}: ComponentProps<typeof DropdownMenuItem>) {
  return <DropdownMenuItem data-slot="context-menu-item" {...props} />;
}

function ContextMenuCheckboxItem({
  ...props
}: ComponentProps<typeof DropdownMenuCheckboxItem>) {
  return (
    <DropdownMenuCheckboxItem
      data-slot="context-menu-checkbox-item"
      {...props}
    />
  );
}

function ContextMenuRadioGroup({
  ...props
}: ComponentProps<typeof DropdownMenuRadioGroup>) {
  return (
    <DropdownMenuRadioGroup data-slot="context-menu-radio-group" {...props} />
  );
}

function ContextMenuRadioItem({
  ...props
}: ComponentProps<typeof DropdownMenuRadioItem>) {
  return (
    <DropdownMenuRadioItem data-slot="context-menu-radio-item" {...props} />
  );
}

function ContextMenuSeparator({
  ...props
}: ComponentProps<typeof DropdownMenuSeparator>) {
  return (
    <DropdownMenuSeparator data-slot="context-menu-separator" {...props} />
  );
}

function ContextMenuShortcut({
  ...props
}: ComponentProps<typeof DropdownMenuShortcut>) {
  return <DropdownMenuShortcut data-slot="context-menu-shortcut" {...props} />;
}

function ContextMenuSub({ ...props }: ComponentProps<typeof DropdownMenuSub>) {
  return <DropdownMenuSub {...props} />;
}

function ContextMenuSubTrigger({
  ...props
}: ComponentProps<typeof DropdownMenuSubTrigger>) {
  return (
    <DropdownMenuSubTrigger data-slot="context-menu-sub-trigger" {...props} />
  );
}

function ContextMenuSubContent({
  ...props
}: ComponentProps<typeof DropdownMenuSubContent>) {
  return (
    <DropdownMenuSubContent data-slot="context-menu-sub-content" {...props} />
  );
}

export {
  ContextMenu,
  ContextMenuCheckboxItem,
  ContextMenuContent,
  ContextMenuGroup,
  ContextMenuItem,
  ContextMenuLabel,
  ContextMenuPortal,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuShortcut,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger,
  ContextMenuTrigger,
};
