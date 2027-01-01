import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import File01Icon from "@hugeicons/core-free-icons/File01Icon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import { cn } from "cn";
import { type PointerEvent, type ReactNode, useEffect, useState } from "react";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { setMode, useMode } from "#/lib/theme";
import { Button } from "#/registry/ui/button";
import { Frame, FrameHeader, FramePanel } from "#/registry/ui/frame";
import { Kbd, KbdGroup } from "#/registry/ui/kbd";
import { Spinner } from "#/registry/ui/spinner";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/registry/ui/tabs";
import { ThemeToggle } from "#/registry/ui/theme-toggle";

// Kbd's `data-held` look, while the pointer is over the showcase.
const sunkKey =
  "arrow-point:translate-y-px arrow-point:border-[oklch(from_var(--card)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.395_-_0.185)_c_h)] arrow-point:bg-[oklch(from_var(--card)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.2_-_0.1)_c_h)] arrow-point:pb-0 arrow-point:shadow-none motion-reduce:arrow-point:translate-y-0 motion-reduce:arrow-point:pb-0.5";

// Nothing is pressed here, so <LiveKeys /> leaves these keys alone: the empty
// `data-key` matches no key.
function ShownKeys() {
  return (
    <>
      <KbdGroup>
        <Kbd data-key="" className={sunkKey}>
          ⌘
        </Kbd>
        <Kbd data-key="" className={cn(sunkKey, "arrow-point:delay-[80ms]")}>
          K
        </Kbd>
      </KbdGroup>
      {/* A flat key is the showcase's gray, so these sit on the page's color. */}
      <KbdGroup className="rounded-lg bg-background p-1">
        {["⇧", "⌘", "P"].map((name) => (
          <Kbd key={name} data-key="" variant="flat">
            {name}
          </Kbd>
        ))}
      </KbdGroup>
    </>
  );
}

// The site mounts <LiveKeys /> once, and it finds these by their text.
function HeldKeys() {
  return (
    <>
      <span className="flex flex-col items-center gap-1">
        <KbdGroup>
          {["T", "Y", "U", "I"].map((name) => (
            <Kbd key={name}>{name}</Kbd>
          ))}
        </KbdGroup>
        {/* One key fewer, centred: half a key off the row above. */}
        <KbdGroup>
          {["G", "H", "J"].map((name) => (
            <Kbd key={name}>{name}</Kbd>
          ))}
        </KbdGroup>
      </span>
      <p className="text-center text-sm text-balance text-muted-foreground">
        {t.home.keysHint}
      </p>
    </>
  );
}

// 44px tall to hit.
const taller = "relative after:absolute after:inset-x-0 after:-inset-y-1";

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
        variant="outline"
        size="lg"
        className={taller}
        onClick={() => setState("idle")}
      >
        {t.demo.button.names.outline}
      </Button>
      <Button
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

// Stopped until asked: a mouse over the showcase runs them, a tap runs them for
// a while, and so does keyboard focus on the card's link, for as long as it
// stays. Important, or the snake's `motion-safe:animate-spin` shorthand starts
// it.
const stopped =
  "[&:not(li:has(:focus-visible)_*)]:[animation-play-state:paused]! [&:not(li:has(:focus-visible)_*)]:**:[animation-play-state:paused]";

function Spinners() {
  const [over, setOver] = useState(false);
  // Also on a move: a mouse that was there before the page came alive never
  // enters.
  const point = (event: PointerEvent) => {
    if (event.pointerType !== "touch") setOver(true);
  };
  // Counted, so that each tap starts the time again.
  const [taps, setTaps] = useState(0);

  useEffect(() => {
    if (!taps) return;
    const timer = setTimeout(() => setTaps(0), 4000);
    return () => clearTimeout(timer);
  }, [taps]);

  return (
    // Fills the showcase. A finger that scrolls ends in `pointercancel`, so it
    // is no tap; a finger has no hover to run them with.
    <span
      className="-mx-2 -my-6 flex flex-1 flex-wrap content-center items-center justify-center gap-6 self-stretch px-2 py-6"
      onPointerEnter={point}
      onPointerMove={point}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch") setOver(false);
      }}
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
            !over && !taps && stopped,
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
        className="justify-center bg-foreground/5 dark:bg-muted"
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

// The accordion's key, latched down under an open row.
const latched =
  "translate-y-px border-[oklch(from_var(--card)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.345_-_0.14)_c_h)] bg-[oklch(from_var(--card)_calc(l_+_clamp(0,(0.4_-_l)*1000,1)*0.15_-_0.055)_c_h)] pb-0 shadow-none";

// Two still rows: one closed, its key up, and one open.
function Rows() {
  const [closed, open] = t.demo.accordion.rows;
  return (
    <Frame className="w-44 max-w-full bg-foreground/5 dark:bg-muted">
      <FramePanel className="divide-y p-0 text-sm font-medium">
        {[closed, open].map((row) => (
          <div key={row} className="flex h-11 items-center gap-3 px-3">
            {row}
            <Kbd
              data-key=""
              className={cn(
                "ms-auto size-6 px-0 text-muted-foreground",
                row === open && latched,
              )}
            >
              <Icon
                icon={ArrowDown01Icon}
                className={cn("size-4", row === open && "rotate-180")}
              />
            </Kbd>
          </div>
        ))}
      </FramePanel>
    </Frame>
  );
}

// A still card: its title and two closed rows, each with its key up.
function Edited() {
  const { title, rows } = t.demo.editedFiles;
  return (
    <Frame className="w-52 max-w-full bg-foreground/5 dark:bg-muted">
      <FrameHeader className="text-sm font-medium">{title}</FrameHeader>
      <FramePanel className="divide-y p-0 text-sm">
        {rows.map((row) => (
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
            <span className="min-w-0 flex-1 truncate">{row.name}</span>
            <span className="tabular-nums">
              <span className="text-emerald-800 dark:text-emerald-400">
                {row.added}
              </span>{" "}
              <span className="text-rose-700 dark:text-rose-400">
                {row.removed}
              </span>
            </span>
            <Kbd data-key="" className="size-6 px-0 text-muted-foreground">
              <Icon icon={ArrowDown01Icon} className="size-4" />
            </Kbd>
          </div>
        ))}
      </FramePanel>
    </Frame>
  );
}

// A still palette: the field, the highlighted row and one below it.
function Palette() {
  return (
    <div className="w-52 max-w-full overflow-hidden rounded-xl border bg-popover text-sm shadow-lg">
      <div className="flex h-9 items-center gap-2 px-3.5 text-muted-foreground">
        <Icon icon={Search01Icon} className="size-3.5 shrink-0" />
        <span className="min-w-0 flex-1 truncate">{t.demo.palette.search}</span>
        <KbdGroup>
          <Kbd data-key="" variant="flat">
            ⌘
          </Kbd>
          <Kbd data-key="" variant="flat">
            K
          </Kbd>
        </KbdGroup>
      </div>
      <div className="px-1.5 pb-1.5">
        {t.demo.palette.rows.map((row, index) => (
          <div
            key={row}
            className={cn(
              "truncate rounded-md px-2 py-1.5",
              index === 0 &&
                "relative bg-foreground/8 before:absolute before:inset-y-2 before:start-0 before:w-0.5 before:rounded-full before:bg-foreground forced-colors:border",
            )}
          >
            {row}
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
      className="group relative m-1.5 mb-0 flex min-h-48 flex-col items-center justify-center gap-4 rounded-[calc(1rem-0.375rem-1px)] bg-muted px-2 py-6 dark:bg-muted/40"
    >
      {content}
    </div>
  );
}
