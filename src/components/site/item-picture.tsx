import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import File01Icon from "@hugeicons/core-free-icons/File01Icon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import UnfoldMoreIcon from "@hugeicons/core-free-icons/UnfoldMoreIcon";
import { cn } from "cn";
import { type ReactNode, useEffect, useState } from "react";
import { Icon } from "#/components/site/icon";
import { ButtonGroupPicture } from "#/components/site/pictures/button-group";
import { CheckboxPicture } from "#/components/site/pictures/checkbox";
import { ContextMenuPicture } from "#/components/site/pictures/context-menu";
import { DialogPicture } from "#/components/site/pictures/dialog";
import { DropdownMenuPicture } from "#/components/site/pictures/dropdown-menu";
import { InputPicture } from "#/components/site/pictures/input";
import { InputGroupPicture } from "#/components/site/pictures/input-group";
import { PopoverPicture } from "#/components/site/pictures/popover";
import { RadioGroupPicture } from "#/components/site/pictures/radio-group";
import { SidebarPicture } from "#/components/site/pictures/sidebar";
import { TooltipPicture } from "#/components/site/pictures/tooltip";
import { t } from "#/content/en";
import { setMode, useMode } from "#/lib/theme";
import { Button, buttonVariants } from "#/registry/ui/button";
import { Frame, FrameHeader, FramePanel } from "#/registry/ui/frame";
import { Kbd, KbdGroup } from "#/registry/ui/kbd";
import { Spinner } from "#/registry/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/registry/ui/tabs";
import { ThemeToggle } from "#/registry/ui/theme-toggle";

// What the cards do is in styles/home-motion.css: `data-press` marks a key the
// wave and a card may push down, `data-beat` its turn on its card.

// Nothing is pressed here, so <LiveKeys /> leaves these keys alone: the empty
// `data-key` matches no key.
function ShownKeys() {
  return (
    <>
      <KbdGroup>
        {["⌘", "K"].map((name, index) => (
          <Kbd key={name} data-key="" data-press="key" data-beat={index + 1}>
            {name}
          </Kbd>
        ))}
      </KbdGroup>
      {/* A flat key is the showcase's gray, so these sit on the page's color. */}
      <KbdGroup className="rounded-lg bg-background p-1">
        {["⇧", "⌘", "P"].map((name, index) => (
          <Kbd
            key={name}
            data-key=""
            data-press="flat"
            data-beat={index + 3}
            variant="flat"
          >
            {name}
          </Kbd>
        ))}
      </KbdGroup>
    </>
  );
}

// The keys a card types on its own, by their turn.
const TYPED: Record<string, number> = { T: 1, U: 2, H: 3, J: 4, I: 5 };

const liveKey = (name: string) => (
  <Kbd key={name} data-press="key" data-beat={TYPED[name]}>
    {name}
  </Kbd>
);

// The site mounts <LiveKeys /> once, and it finds these by their text.
function HeldKeys() {
  return (
    <>
      <span className="flex flex-col items-center gap-1">
        <KbdGroup>{["T", "Y", "U", "I"].map(liveKey)}</KbdGroup>
        {/* One key fewer, centred: half a key off the row above. */}
        <KbdGroup>{["G", "H", "J"].map(liveKey)}</KbdGroup>
      </span>
      <p className="text-center text-sm text-balance text-muted-foreground">
        {t.home.keysHint}
      </p>
    </>
  );
}

// 44px tall to hit.
const taller = "relative after:absolute after:inset-x-0 after:-inset-y-[3px]";

function Buttons() {
  const [state, setState] = useState<"idle" | "working" | "done">("idle");

  useEffect(() => {
    if (state !== "working") return;
    const timer = setTimeout(() => setState("done"), 2000);
    return () => clearTimeout(timer);
  }, [state]);

  return (
    <span className="flex flex-wrap items-center justify-center gap-2">
      <Button
        data-press="button"
        data-beat="1"
        variant="outline"
        size="lg"
        className={taller}
        onClick={() => setState("idle")}
      >
        {t.demo.button.names.outline}
      </Button>
      <Button
        data-press="button"
        data-beat="2"
        size="lg"
        className={taller}
        processing={state === "working"}
        onClick={() => setState("working")}
      >
        {t.demo.button.names.default}
      </Button>
      <span role="status" className="sr-only">
        {state === "working" && t.demo.button.working}
        {state === "done" && t.home.done}
      </span>
    </span>
  );
}

// Stopped until asked. A mouse or keyboard focus on the card runs them once,
// from styles/home-motion.css; a finger has neither, so a tap runs them for a
// while.
function Spinners() {
  // Counted, so that each tap starts the time again.
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    if (!taps) return;
    const timer = setTimeout(() => setTaps(0), 4000);
    return () => clearTimeout(timer);
  }, [taps]);

  return (
    // Fills the showcase. A finger that scrolls ends in `pointercancel`, so it
    // is no tap.
    <span
      data-act="spin"
      data-tapped={taps ? "" : undefined}
      className="-mx-2 -my-6 flex flex-1 flex-wrap content-center items-center justify-center gap-6 self-stretch px-2 py-6"
      onPointerUp={(event) => {
        if (event.pointerType !== "mouse") setTaps((count) => count + 1);
      }}
    >
      {(["default", "snake", "split", "wave"] as const).map((variant) => (
        <Spinner
          key={variant}
          variant={variant}
          role="presentation"
          aria-label={undefined}
          className={cn(
            "size-7 motion-reduce:animate-none motion-reduce:**:animate-none",
            // The frame it rests on: at 0 a snake or a split is a single dot.
            (variant === "snake" || variant === "split") &&
              "**:[animation-delay:-0.7s]",
          )}
        />
      ))}
    </span>
  );
}

const LIGHT_DARK = ["light", "dark"] as const;

// The site's own theme, so this and the header's button always agree. Light and
// dark only: on System the first press goes to the other side of what shows.
function Theme() {
  const mode = useMode();
  return (
    <ThemeToggle
      data-press="button"
      data-beat="1"
      value={mode}
      onValueChange={setMode}
      getLabel={t.home.themeDemo}
      modes={LIGHT_DARK}
      size="icon-lg"
      // 44px, the touch target.
      className="size-11 [&_svg:not([class*='size-'])]:size-5"
    />
  );
}

function Settings() {
  const text = t.demo.tabs;
  const tabs = [text.account, text.password, text.team];
  return (
    <Tabs defaultValue={text.account.name} className="items-center gap-1">
      {/* The list's gray is the showcase's own in light: a shade more here. */}
      <TabsList
        activateOnFocus
        aria-label={text.settings}
        // Equal widths, so the pill's next place is its own width along.
        className="grid grid-cols-3 bg-foreground/5 dark:bg-muted"
      >
        {tabs.map(({ name }) => (
          <TabsTrigger key={name} value={name}>
            {name}
          </TabsTrigger>
        ))}
      </TabsList>
      {tabs.map(({ name, body }) => (
        <TabsContent
          key={name}
          value={name}
          className="text-center text-muted-foreground"
        >
          {body}
        </TabsContent>
      ))}
    </Tabs>
  );
}

// A small frame. Its shell's gray is the showcase's own in light: a shade more.
function Parts() {
  const text = t.demo.frame;
  return (
    <Frame className="w-44 max-w-full bg-foreground/5 dark:bg-muted">
      <FrameHeader className="text-sm font-medium">{text.header}</FrameHeader>
      <FramePanel className="text-sm text-muted-foreground">
        {text.panel}
      </FramePanel>
    </Frame>
  );
}

function RowHead({ title, open }: { title: string; open?: boolean }) {
  return (
    <div className="flex h-11 items-center gap-3 px-3">
      {title}
      <Kbd
        data-key=""
        data-part={open ? "key-closes" : "key-opens"}
        className="ms-auto size-6 px-0 text-muted-foreground"
      >
        <span data-part={open ? "chevron-closes" : "chevron-opens"}>
          <Icon icon={ArrowDown01Icon} className="size-4" />
        </span>
      </Kbd>
    </div>
  );
}

const rowBody =
  "h-7 truncate px-3 text-xs font-normal text-muted-foreground leading-5";

// Two rows, the second open. The card opens the first instead, and the second
// moves down into the room its own text leaves.
function Rows() {
  const [closed, open] = t.demo.accordion.rows;
  const [opens, closes] = t.demo.accordion.bodies;
  return (
    <Frame className="w-44 max-w-full bg-foreground/5 dark:bg-muted">
      <FramePanel data-act="accordion" className="p-0 text-sm font-medium">
        <RowHead title={closed} />
        <div className="relative">
          <div
            data-part="body-opens"
            className={cn(rowBody, "absolute inset-x-0 top-0")}
          >
            {opens}
          </div>
          <div data-part="rows-below">
            <div className="border-t">
              <RowHead title={open} open />
            </div>
            <div data-part="body-closes" className={rowBody}>
              {closes}
            </div>
          </div>
        </div>
      </FramePanel>
    </Frame>
  );
}

// A card: its title and two closed rows, each with its key up. The second file
// takes another name while the card plays.
function Edited() {
  const { title, rows, renamed } = t.demo.editedFiles;
  return (
    <Frame className="w-52 max-w-full bg-foreground/5 dark:bg-muted">
      <FrameHeader className="text-sm font-medium">{title}</FrameHeader>
      <FramePanel className="divide-y p-0 text-sm">
        {rows.map((row, index) => (
          <div key={row.name} className="flex h-9 items-center gap-3 px-3">
            <Icon
              icon={File01Icon}
              className={cn(
                "size-4 shrink-0",
                row.name.endsWith(".tsx")
                  ? "text-(--file-icon-cyan)"
                  : "text-(--file-icon-blue)",
              )}
            />
            {index === 1 ? (
              <span
                data-act="rename"
                className="relative min-w-0 flex-1 overflow-clip"
              >
                <span data-part="name-old" className="block truncate">
                  {row.name}
                </span>
                <span
                  data-part="name-new"
                  className="absolute inset-0 truncate"
                >
                  {renamed}
                </span>
              </span>
            ) : (
              <span className="min-w-0 flex-1 truncate">{row.name}</span>
            )}
            <span className="tabular-nums">
              <span className="text-emerald-800 dark:text-emerald-400">
                {row.added}
              </span>{" "}
              <span className="text-rose-700 dark:text-rose-400">
                {row.removed}
              </span>
            </span>
            <Kbd
              data-key=""
              data-press="key"
              className="size-6 px-0 text-muted-foreground"
            >
              <Icon icon={ArrowDown01Icon} className="size-4" />
            </Kbd>
          </div>
        ))}
      </FramePanel>
    </Frame>
  );
}

// A palette at its real sizes: the field, the highlighted row and two below it.
// It takes some of the showcase's padding, so its card is no taller.
function Palette() {
  return (
    <div className="-my-3 w-56 max-w-full overflow-hidden rounded-[calc(var(--radius)*1.6)] border bg-popover text-sm shadow-xl">
      <div className="flex h-12 items-center gap-3 px-4.5 text-muted-foreground">
        <Icon icon={Search01Icon} className="size-4 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{t.demo.palette.search}</span>
        <KbdGroup>
          {["⌘", "K"].map((name) => (
            <Kbd key={name} data-key="" data-press="flat" variant="flat">
              {name}
            </Kbd>
          ))}
        </KbdGroup>
      </div>
      <div data-act="palette" className="relative isolate px-2 pb-2">
        <div
          data-part="highlight"
          className="absolute inset-x-2 top-0 -z-10 h-9 rounded-[max(0px,calc(var(--radius)*1.6_-_0.5rem_-_1px))] bg-foreground/8 before:absolute before:inset-y-2 before:start-0.5 before:w-0.5 before:rounded-full before:bg-foreground forced-colors:border"
        />
        {t.demo.palette.rows.map((row) => (
          <div key={row} className="truncate px-2.5 py-2">
            {row}
          </div>
        ))}
      </div>
    </div>
  );
}

// A select: its key latched down, and the open list under it.
function Choices() {
  const { chosen, rows } = t.demo.select;
  return (
    <div
      data-act="select"
      className="flex w-44 max-w-full flex-col gap-1 text-sm"
    >
      <span
        data-part="trigger"
        className={cn(
          buttonVariants({ variant: "outline" }),
          "pointer-events-none justify-between ps-3 pe-3 [--key-fill:var(--key-hover)]",
        )}
      >
        {chosen}
        <Icon icon={UnfoldMoreIcon} className="text-muted-foreground" />
      </span>
      <div
        data-part="list"
        className="rounded-[calc(var(--radius)*1.2)] border bg-popover p-1 shadow-sm dark:border-foreground/25 dark:shadow-none"
      >
        {rows.map((row) => (
          <div
            key={row}
            className={cn(
              "flex min-h-8 items-center justify-between rounded-[calc(var(--radius)*1.2-0.25rem-1px)] px-2 py-1.5",
              row === chosen &&
                "relative bg-foreground/8 before:absolute before:inset-y-2 before:start-0.5 before:w-0.5 before:rounded-full before:bg-foreground forced-colors:border",
            )}
          >
            {row}
            {row === chosen && <Icon icon={Tick02Icon} className="size-4" />}
          </div>
        ))}
      </div>
    </div>
  );
}

// For an item with no showcase yet: the header's step wedge, in blocks.
const wedge = (
  <span className="flex">
    {[6, 12, 20, 32, 46, 62, 80, 100].map((step) => (
      <span
        key={step}
        className="size-6 forced-colors:[forced-color-adjust:none]"
        style={{
          background: `color-mix(in oklab, var(--foreground) ${step}%, var(--background))`,
        }}
      />
    ))}
  </span>
);

// `hidden`: nothing to use and nothing the name and description do not say.
const SHOWCASES: Record<string, { content: ReactNode; hidden?: boolean }> = {
  button: { content: <Buttons /> },
  spinner: { content: <Spinners />, hidden: true },
  kbd: { content: <ShownKeys />, hidden: true },
  "live-keys": { content: <HeldKeys /> },
  "theme-toggle": { content: <Theme /> },
  tabs: { content: <Settings /> },
  frame: { content: <Parts />, hidden: true },
  accordion: { content: <Rows />, hidden: true },
  "edited-files": { content: <Edited />, hidden: true },
  "command-palette": { content: <Palette />, hidden: true },
  select: { content: <Choices />, hidden: true },
  input: { content: <InputPicture />, hidden: true },
  "input-group": { content: <InputGroupPicture />, hidden: true },
  checkbox: { content: <CheckboxPicture />, hidden: true },
  "radio-group": { content: <RadioGroupPicture />, hidden: true },
  "button-group": { content: <ButtonGroupPicture />, hidden: true },
  popover: { content: <PopoverPicture />, hidden: true },
  tooltip: { content: <TooltipPicture />, hidden: true },
  dialog: { content: <DialogPicture />, hidden: true },
  "dropdown-menu": { content: <DropdownMenuPicture />, hidden: true },
  sidebar: { content: <SidebarPicture />, hidden: true },
  "context-menu": { content: <ContextMenuPicture />, hidden: true },
};

// The radius is the card's, less its border and the margin here.
export function ItemShowcase({ name }: { name: string }) {
  const { content, hidden } = SHOWCASES[name] ?? {
    content: wedge,
    hidden: true,
  };
  return (
    <div
      aria-hidden={hidden || undefined}
      data-showcase={name}
      data-frame={name}
      className="relative m-1.5 mb-0 flex min-h-48 flex-col items-center justify-center gap-4 rounded-[calc(1rem-0.375rem-1px)] bg-muted px-2 py-6 dark:bg-muted/40"
    >
      {content}
    </div>
  );
}
