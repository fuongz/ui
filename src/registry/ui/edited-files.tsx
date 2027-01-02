"use client";

import { Tooltip } from "@base-ui/react/tooltip";
import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import ArrowRight02Icon from "@hugeicons/core-free-icons/ArrowRight02Icon";
import FileDiffIcon from "@hugeicons/core-free-icons/FileDiffIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { cn } from "cn";
import {
  Children,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/registry/ui/accordion";
import { Button } from "@/registry/ui/button";
import {
  Frame,
  FrameFooter,
  FrameHeader,
  FrameTitle,
} from "@/registry/ui/frame";
import { Spinner } from "@/registry/ui/spinner";

type FileOp = "added" | "modified" | "deleted" | "renamed";

type EditedFile = {
  path: string;
  id?: string;
  previousPath?: string;
  op: FileOp;
  added: number | null;
  removed: number | null;
  rev?: number;
  busy?: boolean;
};

type EditedFileDiff = {
  patch: string;
  numbered: boolean;
  partial: boolean;
  cut: boolean;
};

type LoadDiff<F extends EditedFile = EditedFile> = (
  file: F,
) => Promise<EditedFileDiff>;

type ColorMode = "light" | "dark" | "system";

type DiffProps<F extends EditedFile> = {
  loadDiff: LoadDiff<F> | null;
  renderActions?: (file: F, diff: EditedFileDiff) => ReactNode;
  colorMode?: ColorMode;
};

type EditedFilesItemProps<F extends EditedFile> = DiffProps<F> &
  Omit<ComponentProps<typeof AccordionItem>, "children"> & {
    file: F;
    headingLevel?: 2 | 3 | 4 | 5 | 6;
  };

const focusRing =
  "outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] focus-visible:outline-2 focus-visible:-outline-offset-2";

const tip =
  "origin-(--transform-origin) rounded-md bg-foreground text-xs text-background transition-[scale,opacity] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] data-ending-style:scale-97 data-ending-style:opacity-0 data-ending-style:duration-100 data-instant:transition-none data-starting-style:scale-97 data-starting-style:opacity-0 motion-reduce:transition-none forced-colors:border";

const GRAY_LABEL = "bg-foreground/8 text-foreground/70";

const OP_LABEL: Record<FileOp, readonly [string, string] | null> = {
  added: [
    "New",
    "bg-emerald-500/10 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-400",
  ],
  deleted: [
    "Deleted",
    "bg-rose-500/10 text-rose-700 dark:bg-rose-500/15 dark:text-rose-400",
  ],
  renamed: ["Renamed", GRAY_LABEL],
  modified: null,
};

const SPRITE_ID = "file-type-icon-sprite";

const TOKEN_HUE: Record<string, string> = {
  astro: "purple",
  babel: "yellow",
  bash: "green",
  biome: "blue",
  bootstrap: "indigo",
  browserslist: "yellow",
  bun: "mauve",
  c: "blue",
  claude: "orange",
  cpp: "blue",
  csharp: "purple",
  css: "indigo",
  database: "purple",
  docker: "blue",
  drizzle: "green",
  elixir: "purple",
  eslint: "indigo",
  git: "vermilion",
  go: "cyan",
  graphql: "pink",
  html: "orange",
  image: "pink",
  javascript: "yellow",
  "javascript-test": "red",
  json: "orange",
  kotlin: "pink",
  markdown: "green",
  mcp: "teal",
  mise: "purple",
  npm: "red",
  nuxt: "green",
  objc: "vermilion",
  oxc: "cyan",
  pnpm: "orange",
  postcss: "red",
  prettier: "teal",
  prisma: "cyan",
  "prisma-legacy": "indigo",
  python: "blue",
  react: "cyan",
  rolldown: "vermilion",
  ruby: "red",
  rust: "orange",
  sass: "pink",
  svelte: "red",
  svg: "orange",
  svgo: "green",
  swift: "orange",
  table: "teal",
  tailwind: "cyan",
  terraform: "indigo",
  typescript: "blue",
  "typescript-test": "red",
  vite: "purple",
  vitest: "green",
  vscode: "blue",
  vue: "green",
  wasm: "indigo",
  webpack: "blue",
  yml: "red",
  zig: "orange",
  zip: "orange",
};

async function importIcons() {
  const { createFileTreeIconResolver, getBuiltInSpriteSheet } = await import(
    "@pierre/trees"
  );
  const resolver = createFileTreeIconResolver({
    set: "complete",
    colored: true,
  });
  return {
    sprite: getBuiltInSpriteSheet("complete")
      .replace('id="a"', 'id="file-type-icon-gradient-a"')
      .replace("url(#a)", "url(#file-type-icon-gradient-a)"),
    resolve: (path: string) =>
      resolver.resolveIcon("file-tree-icon-file", path),
  };
}

let icons: ReturnType<typeof importIcons> | undefined;

function loadIcons() {
  icons ??= importIcons().catch((error) => {
    icons = undefined;
    throw error;
  });
  return icons;
}

function installSprite(near: Node, sprite: string) {
  const root = near.getRootNode();
  const into = root instanceof ShadowRoot ? root : document.body;
  if (into.querySelector(`#${SPRITE_ID}`)) return;
  const host = document.createElement("div");
  host.id = SPRITE_ID;
  host.setAttribute("aria-hidden", "true");
  host.style.cssText = "position:absolute;width:0;height:0;overflow:hidden";
  host.innerHTML = sprite;
  into.append(host);
}

function FileTypeIcon({
  path,
  className,
}: {
  path: string;
  className?: string;
}) {
  const svg = useRef<SVGSVGElement>(null);
  const [icon, setIcon] = useState<ReturnType<
    Awaited<ReturnType<typeof importIcons>>["resolve"]
  > | null>(null);
  useEffect(() => {
    let live = true;
    loadIcons()
      .then(({ sprite, resolve }) => {
        if (!live || !svg.current) return;
        installSprite(svg.current, sprite);
        setIcon(resolve(path));
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [path]);
  const hue = TOKEN_HUE[icon?.token ?? ""] ?? "gray";
  return (
    <svg
      ref={svg}
      data-slot="file-type-icon"
      viewBox={icon?.viewBox ?? "0 0 16 16"}
      className={cn("size-4 shrink-0", className)}
      style={{ color: `var(--file-icon-${hue})` }}
      aria-hidden="true"
    >
      {icon && <use href={`#${icon.name}`} />}
    </svg>
  );
}

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  roundingMode: "trunc",
});
const inFull = (count: number) => count;
const inShort = (count: number) =>
  count < 10_000 ? count : compact.format(count);

function ChangeCounts({ added, removed }: { added: number; removed: number }) {
  return <Counts added={added} removed={removed} write={inFull} />;
}

function Counts({
  added,
  removed,
  write,
}: {
  added: number;
  removed: number;
  write: (count: number) => ReactNode;
}) {
  return (
    <span dir="ltr" data-slot="change-counts" className="shrink-0 tabular-nums">
      {added > 0 && (
        <span className="text-emerald-800 dark:text-emerald-400">
          +{write(added)}
        </span>
      )}
      {added > 0 && removed > 0 && " "}
      {removed > 0 && (
        <span className="text-rose-700 dark:text-rose-400">
          −{write(removed)}
        </span>
      )}
    </span>
  );
}

function TotalCounts({ added, removed }: { added: number; removed: number }) {
  const counts = (
    <span aria-hidden="true">
      <Counts added={added} removed={removed} write={inShort} />
    </span>
  );
  if (inShort(added) === added && inShort(removed) === removed) return counts;
  return (
    <Tooltip.Root>
      <Tooltip.Trigger render={counts} />
      <Tooltip.Portal>
        <Tooltip.Positioner sideOffset={4} className="z-50">
          <Tooltip.Popup
            data-slot="edited-files-total"
            aria-hidden="true"
            className={cn(tip, "px-2 py-1.5 tabular-nums")}
          >
            <bdi dir="ltr">
              {[added && `+${added}`, removed && `−${removed}`]
                .filter(Boolean)
                .join(" ")}
            </bdi>
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
}

const SKELETON = ["w-[72%]", "w-[54%]", "w-[83%]", "w-[41%]"];
const pulse =
  "h-3 animate-pulse rounded-md bg-foreground/12 motion-reduce:animate-none forced-colors:border";

function DiffSkeleton() {
  return (
    <div
      data-slot="edited-file-skeleton"
      aria-hidden="true"
      className="border-t px-3 py-2"
    >
      {SKELETON.map((width) => (
        <div
          key={width}
          className="flex h-5 items-center gap-3 sm:h-[1.3125rem]"
        >
          <span className={cn(pulse, "w-5 shrink-0")} />
          <span className={cn(pulse, width)} />
        </div>
      ))}
    </div>
  );
}

const THEMES = [
  [
    "phake-diff-light",
    "pierre-light",
    {
      "#08c0ef": "#006490",
      "#16a994": "#006a58",
      "#17a5af": "#006872",
      "#18a46c": "#006c39",
      "#199f43": "#006d09",
      "#1a85d4": "#005fab",
      "#1ca1c7": "#006589",
      "#636363": "#5d5d5d",
      "#737373": "#5d5d5d",
      "#a631be": "#9920b1",
      "#d32a61": "#bb004f",
      "#d47628": "#9c4300",
      "#d5512f": "#b02d01",
      "#d5901c": "#8e4d00",
      "#d5a910": "#7f5500",
    },
  ],
  [
    "phake-diff-dark",
    "pierre-dark",
    {
      "#636363": "#aeaeae",
      "#69b1ff": "#6ab2ff",
      "#737373": "#aeaeae",
      "#9d6afb": "#c998ff",
      "#a3a3a3": "#aeaeae",
      "#d568ea": "#f183ff",
      "#ff678d": "#ff89ad",
      "#ff855e": "#ff9069",
    },
  ],
] as const;

const ROOM_START = "--edited-file-room-start";
const ROOM_END = "--edited-file-room-end";
const VIEWER_CSS = [
  ":host{--diffs-fg-number-addition-override:light-dark(#006045,#00d492);--diffs-fg-number-deletion-override:light-dark(#c70036,#ff637e)}",
  ":host{--diffs-addition-color-override:#00bc7d;--diffs-deletion-color-override:#ff2056}",
  ...["addition", "deletion"].flatMap((side) =>
    [
      [":is([data-line],[data-no-newline])", 10, 20],
      [":is([data-column-number],[data-gutter-buffer])", 8, 15],
    ].map(([part, light, dark]) => {
      const tint = (share: unknown) =>
        `color-mix(in srgb,var(--diffs-${side}-base) ${share}%,var(--diffs-bg))`;
      return `${part}[data-line-type=change-${side}]{--diffs-computed-diff-line-bg:light-dark(${tint(light)},${tint(dark)})}`;
    }),
  ),
  "@supports (scrollbar-color:auto){:host{--diffs-scrollbar-gutter-override:0px}}",
  "pre,code,[data-separator]{font-family:inherit}",
  `[data-line]{padding-inline:calc(2ch + var(${ROOM_START},0px)) calc(1ch + var(${ROOM_END},0px))}`,
  `[data-line]:before{left:var(${ROOM_START},0px)}`,
  "[data-line-type=change-addition]:before{color:var(--diffs-fg-number-addition-override)}",
  "[data-line-type=change-deletion]:before{color:var(--diffs-fg-number-deletion-override)}",
  "[data-code]{scrollbar-width:thin;scrollbar-color:color-mix(in oklab,var(--diffs-fg) 45%,var(--diffs-bg)) transparent}",
  "[data-code]:focus-visible{outline:2px solid color-mix(in oklab,var(--ring),var(--foreground) 30%);outline-offset:-2px}",
].join("");

let themed = false;

function addThemes({
  registerCustomTheme,
  resolveTheme,
}: typeof import("@pierre/diffs")) {
  if (themed) return;
  for (const [name, base, colors] of THEMES)
    registerCustomTheme(name, async () => {
      const { textmate } = await resolveTheme(base, "shiki-js");
      if (!textmate) throw new Error(`No TextMate theme: ${base}`);
      return {
        ...textmate,
        name,
        colorReplacements: { ...textmate.colorReplacements, ...colors },
      };
    });
  themed = true;
}

async function importViewer() {
  const [parse, View] = await Promise.all([
    import("@pierre/diffs").then((diffs) => {
      addThemes(diffs);
      return diffs.parsePatchFiles;
    }),
    import("@pierre/diffs/react").then(({ FileDiff }) => FileDiff),
  ]);
  return { parse, View };
}

let viewer: ReturnType<typeof importViewer> | undefined;

function loadViewer() {
  viewer ??= importViewer().catch((error) => {
    viewer = undefined;
    throw error;
  });
  return viewer;
}

function scrollCode(event: KeyboardEvent<HTMLElement>) {
  const step = { ArrowLeft: -40, ArrowRight: 40 }[event.key];
  if (!step || event.target !== event.currentTarget) return;
  const code = event.currentTarget
    .querySelector("diffs-container")
    ?.shadowRoot?.querySelector("[data-code]");
  if (!code) return;
  event.preventDefault();
  code.scrollLeft += step;
}

function splitPath(path: string) {
  const cut = path.lastIndexOf("/") + 1;
  return { dir: path.slice(0, cut), name: path.slice(cut) };
}

function diffNote(diff: EditedFileDiff, op: FileOp) {
  if (!diff.patch) {
    if (diff.partial) return "This change wasn’t saved.";
    return op === "renamed"
      ? "Renamed. No lines changed."
      : "No lines changed.";
  }
  if (diff.cut) return "Long diff. Showing the start.";
  if (diff.partial) return "Only part of this change was saved.";
  return null;
}

async function readDiff<F extends EditedFile>(file: F, loadDiff: LoadDiff<F>) {
  const key = file.id ?? file.path;
  const read = new Promise<EditedFileDiff>((resolve) =>
    resolve(loadDiff(file)),
  );
  const [{ parse, View }, diff] = await Promise.all([loadViewer(), read]);
  const parsed = diff.patch
    ? parse(diff.patch).flatMap((entry) => entry.files)[0]
    : undefined;
  if (diff.patch && !parsed) throw new Error("Unreadable patch");
  return { key, View, diff, parsed };
}

const LOAD_FAILED = "Couldn’t load this diff.";
const RELOAD_FAILED =
  "Couldn’t load the latest change. This is the earlier version.";

function Strip({
  icon,
  action,
  children,
}: {
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      data-slot="edited-file-strip"
      className="flex items-start gap-3 border-t px-3 py-1 @max-[20rem]/edited-file:gap-2 [[data-slot=edited-file-strip]+&]:border-t-0 [[data-slot=edited-file-strip]+&]:pt-0"
    >
      <span className="flex h-8 w-4 shrink-0 items-center">{icon}</span>
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        {children}
        {action}
      </div>
    </div>
  );
}

function Actions({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const node = ref.current;
    const frame = node?.parentElement;
    if (!node || !frame) return;
    const measure = () => {
      const rtl = getComputedStyle(node).direction === "rtl";
      const room = node.offsetWidth ? node.offsetWidth + 12 : 0;
      frame.style.setProperty(ROOM_START, `${rtl ? room : 0}px`);
      frame.style.setProperty(ROOM_END, `${rtl ? 0 : room}px`);
      frame.style.minHeight = node.offsetHeight
        ? `${node.offsetHeight + 16}px`
        : "";
    };
    measure();
    const sizes = new ResizeObserver(measure);
    sizes.observe(node);
    return () => {
      sizes.disconnect();
      frame.style.removeProperty(ROOM_START);
      frame.style.removeProperty(ROOM_END);
      frame.style.minHeight = "";
    };
  }, []);
  return (
    <div
      ref={ref}
      data-slot="edited-file-actions"
      className="absolute end-3 top-2 z-10 flex max-w-[calc(100%-1.5rem)] flex-wrap items-center justify-end gap-2 rounded-[calc(var(--radius-lg)*0.8)] bg-background empty:hidden"
    >
      {children}
    </div>
  );
}

function FileChanges<F extends EditedFile>({
  file,
  loadDiff,
  renderActions,
  colorMode,
  onSay,
}: DiffProps<F> & { file: F; onSay: (text: string) => void }) {
  const [loaded, setLoaded] = useState<Awaited<
    ReturnType<typeof readDiff>
  > | null>(null);
  const [failed, setFailed] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);
  const [retrying, setRetrying] = useState(false);
  const retry = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const noteText = useRef<HTMLParagraphElement>(null);
  const handOver = useRef(false);
  const { name } = splitPath(file.path);
  const key = file.id ?? file.path;
  const version = file.rev ?? `${file.added} ${file.removed} ${file.op}`;
  const ready = loadDiff !== null;

  // biome-ignore lint/correctness/useExhaustiveDependencies: `version` stands for the file's change; `loadDiff` may be a new function on every render.
  useEffect(() => {
    if (!loadDiff) return;
    let live = true;
    readDiff(file, loadDiff)
      .then((found) => {
        if (!live) return;
        const button = retry.current;
        const root = button?.getRootNode() as Document | ShadowRoot | undefined;
        handOver.current = !!button && root?.activeElement === button;
        setLoaded(found);
        setFailed(null);
        setRetrying(false);
      })
      .catch(() => {
        if (!live) return;
        setFailed(key);
        setRetrying(false);
      });
    return () => {
      live = false;
    };
  }, [ready, key, version, attempt]);

  useLayoutEffect(() => {
    if (!handOver.current || failed) return;
    handOver.current = false;
    (box.current ?? noteText.current)?.focus();
  });

  const numbered = loaded?.diff.numbered ?? false;
  const options = useMemo(
    () => ({
      theme: { light: THEMES[0][0], dark: THEMES[1][0] },
      themeType: colorMode ?? "light",
      diffStyle: "unified" as const,
      overflow: "scroll" as const,
      disableFileHeader: true,
      disableLineNumbers: !numbered,
      hunkSeparators: numbered
        ? ("line-info-basic" as const)
        : ("simple" as const),
      preferredHighlighter: "shiki-js" as const,
      unsafeCSS: VIEWER_CSS,
      diffIndicators: "classic" as const,
    }),
    [colorMode, numbered],
  );

  const processing = retrying && ready;
  const current = loaded?.key === key ? loaded : null;
  const message =
    failed === key ? (current ? RELOAD_FAILED : LOAD_FAILED) : null;
  const error = message && (
    <Strip
      icon={
        <HugeiconsIcon
          icon={AlertCircleIcon}
          strokeWidth={2}
          aria-hidden="true"
          className="size-4 text-destructive"
        />
      }
      action={
        <Button
          ref={retry}
          variant="outline"
          size="sm"
          className="relative after:absolute after:inset-x-0 after:-inset-y-[5px]"
          processing={processing}
          onClick={() => {
            setRetrying(true);
            setAttempt((count) => count + 1);
          }}
        >
          Try again<span className="sr-only"> {name}</span>
        </Button>
      }
    >
      <p aria-hidden="true" className="min-w-0 flex-[1_1_12rem] py-1.5">
        {message}
      </p>
    </Strip>
  );

  const said = processing
    ? ""
    : (message ?? (current ? "" : `Reading what changed in ${name}`));
  useEffect(() => {
    onSay(said);
  }, [said, onSay]);
  useEffect(() => () => onSay(""), [onSay]);

  function changes({ View, diff, parsed }: NonNullable<typeof current>) {
    const note = diffNote(diff, file.op);
    const actions = renderActions?.(file, diff);
    const acts = Children.toArray(actions).some((part) => part !== "");
    const rounded =
      !(message || note) &&
      "in-[li:last-child]:rounded-b-[max(0px,calc(var(--frame-radius,calc(var(--radius)*1.6))-0.25rem))]";
    return (
      <>
        {parsed && (
          <div className="relative isolate flex flex-col">
            {acts && <Actions>{actions}</Actions>}
            {/* biome-ignore lint/a11y/useSemanticElements: a fieldset is for form controls, and a section adds a landmark per open row. */}
            <div
              ref={box}
              role="group"
              dir="ltr"
              aria-label={`What changed in ${name}`}
              // biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling box the keyboard must reach.
              tabIndex={0}
              onKeyDown={scrollCode}
              className={cn(
                "peer max-h-96 min-w-0 grow overflow-auto border-t outline-none [scrollbar-color:color-mix(in_oklab,var(--foreground)_45%,var(--background))_transparent] [scrollbar-width:thin] print:max-h-none",
                rounded,
              )}
            >
              <View
                fileDiff={parsed}
                options={options}
                className={cn(
                  "font-mono [--diffs-font-size:0.75rem] [--diffs-line-height:1.25rem] sm:[--diffs-font-size:0.8125rem] sm:[--diffs-line-height:1.3125rem]",
                  !colorMode &&
                    "scheme-light dark:scheme-dark [--diffs-bg-separator-override:var(--muted)] [--diffs-bg:var(--background)] [--diffs-fg:var(--foreground)]",
                )}
              />
            </div>
            <span
              data-slot="edited-file-focus"
              aria-hidden="true"
              className={cn(
                "pointer-events-none absolute inset-0 z-[5] hidden outline-2 -outline-offset-2 outline-[color-mix(in_oklab,var(--ring),var(--foreground)_30%)] peer-focus-visible:block",
                rounded,
              )}
            />
          </div>
        )}
        {error}
        {note && (
          <Strip
            action={
              !parsed &&
              acts && (
                <div className="ms-auto flex flex-wrap justify-end gap-2">
                  {actions}
                </div>
              )
            }
          >
            <p
              ref={noteText}
              tabIndex={-1}
              className={cn(
                "min-w-0 flex-[1_1_12rem] rounded-sm py-1.5 text-muted-foreground",
                focusRing,
              )}
            >
              {note}
            </p>
          </Strip>
        )}
      </>
    );
  }

  return (
    <div className="flex min-w-0 flex-col">
      {current ? changes(current) : error || <DiffSkeleton />}
    </div>
  );
}

function previousOf({ op, path, previousPath }: EditedFile) {
  return op === "renamed" && previousPath !== path ? previousPath : undefined;
}

function spokenEdit(file: EditedFile) {
  const { path, op, added, removed, busy } = file;
  const previous = previousOf(file);
  const lines = (count: number) => `${count} ${count === 1 ? "line" : "lines"}`;
  return [
    `What changed in ${path}`,
    op === "added" && "new file",
    op === "deleted" && "deleted",
    op === "renamed" && (previous ? `renamed from ${previous}` : "renamed"),
    added !== null && added > 0 && `${lines(added)} added`,
    removed !== null && removed > 0 && `${lines(removed)} removed`,
    busy && "being edited now",
  ]
    .filter(Boolean)
    .join(", ");
}

const WORD_BREAK =
  /([-_.\s])|(?<=[\p{Ll}\p{N}])(?=\p{Lu})|(?<=\p{Lu})(?=\p{Lu}\p{Ll})/u;
const SEPARATOR = /^[-_.\s]$/;

function pathTokens(path: string) {
  const { dir, name } = splitPath(path);
  return [...dir.split(/(?<=\/)/), ...name.split(WORD_BREAK)].filter(Boolean);
}

function markChanged(tokens: string[], same: Set<number>) {
  const kept = (at: number) =>
    same.has(at) && !SEPARATOR.test(tokens[at] ?? "");
  const parts: { text: string; changed: boolean }[] = [];
  tokens.forEach((text, at) => {
    const changed = SEPARATOR.test(text)
      ? !same.has(at) || !(kept(at - 1) || kept(at + 1))
      : !same.has(at);
    const last = parts.at(-1);
    if (last?.changed === changed) last.text += text;
    else parts.push({ text, changed });
  });
  return parts;
}

function diffPaths(from: string, to: string) {
  const before = pathTokens(from);
  const after = pathTokens(to);
  const longest = Array.from({ length: before.length + 1 }, () =>
    new Array<number>(after.length + 1).fill(0),
  );
  const at = (i: number, j: number) => longest[i]?.[j] ?? 0;
  for (let i = before.length - 1; i >= 0; i--)
    for (let j = after.length - 1; j >= 0; j--)
      (longest[i] as number[])[j] =
        before[i] === after[j]
          ? at(i + 1, j + 1) + 1
          : Math.max(at(i + 1, j), at(i, j + 1));
  const removed = new Set<number>();
  const added = new Set<number>();
  for (let i = 0, j = 0; i < before.length && j < after.length; ) {
    if (before[i] === after[j]) {
      removed.add(i++);
      added.add(j++);
    } else if (at(i + 1, j) >= at(i, j + 1)) i++;
    else j++;
  }
  return [markChanged(before, removed), markChanged(after, added)] as const;
}

const TONES = {
  tooltip: {
    pad: "px-2.5",
    lit: "text-background",
    dim: "text-background/65",
    removed: [
      "bg-rose-900 dark:bg-rose-200",
      "text-rose-300 dark:text-rose-800",
    ],
    added: [
      "bg-emerald-900 dark:bg-emerald-200",
      "text-emerald-300 dark:text-emerald-800",
    ],
  },
  page: {
    pad: "px-3",
    lit: "text-foreground",
    dim: "text-foreground/65",
    removed: [
      "bg-rose-500/20 dark:bg-rose-500/25",
      "text-rose-800 dark:text-rose-400",
    ],
    added: [
      "bg-emerald-500/20 dark:bg-emerald-500/25",
      "text-emerald-800 dark:text-emerald-400",
    ],
  },
} as const;

function FullPath({
  file,
  tone,
}: {
  file: EditedFile;
  tone: keyof typeof TONES;
}) {
  const { pad, lit, dim, removed, added } = TONES[tone];
  const previous = previousOf(file);
  if (!previous) {
    const { dir, name } = splitPath(file.path);
    return (
      <bdi
        dir="ltr"
        className={cn("block py-1.5 [[dir=rtl]_&]:text-right", pad)}
      >
        <span className={dim}>{dir}</span>
        <span className={lit}>{name}</span>
      </bdi>
    );
  }
  const [before, after] = diffPaths(previous, file.path);
  return (
    <>
      {(
        [
          ["From", "−", before, removed],
          ["To", "+", after, added],
        ] as const
      ).map(([word, sign, parts, [band, ink]]) => {
        let end = 0;
        return (
          <span
            key={word}
            data-slot="edited-file-path-line"
            className={cn(
              "grid grid-cols-[1ch_minmax(0,1fr)] gap-x-2 py-1",
              pad,
              band,
            )}
          >
            <span aria-hidden="true" className={ink}>
              {sign}
            </span>
            <bdi dir="ltr" className="[[dir=rtl]_&]:text-right">
              <span className="sr-only">{word} </span>
              {parts.map(({ text, changed }) => {
                end += text.length;
                return (
                  <span
                    key={end}
                    data-changed={changed || undefined}
                    className={
                      changed ? cn(lit, "forced-colors:underline") : dim
                    }
                  >
                    {text}
                  </span>
                );
              })}
            </bdi>
          </span>
        );
      })}
    </>
  );
}

function Arrow({ className }: { className?: string }) {
  return (
    <HugeiconsIcon
      data-slot="edited-file-arrow"
      icon={ArrowRight02Icon}
      strokeWidth={2}
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 text-muted-foreground rtl:-scale-x-100",
        className,
      )}
    />
  );
}

const ROOT = "./";
const folderOf = (dir: string) =>
  dir === ROOT ? dir : dir.replace(/(.)\/$/, "$1");

function Folder({ dir, className }: { dir: string; className?: string }) {
  return (
    <span
      data-clip=""
      dir="rtl"
      className={cn(
        "truncate text-left text-muted-foreground [[dir=rtl]_&]:text-right",
        className,
      )}
    >
      <bdi dir="ltr">{folderOf(dir)}</bdi>
    </span>
  );
}

function EditedFilesItem<F extends EditedFile>({
  file,
  loadDiff,
  renderActions,
  colorMode,
  headingLevel = 3,
  ...props
}: EditedFilesItemProps<F>) {
  const { dir, name } = splitPath(file.path);
  const previous = previousOf(file);
  const from = previous ? splitPath(previous) : null;
  const oldName = from && from.name !== name ? from.name : null;
  const oldDir = from && !oldName && from.dir !== dir ? from.dir : null;
  const label = previous ? null : OP_LABEL[file.op];
  const changed = file.op !== "modified" && file.added !== null;
  const level = { headingLevel };
  const trigger = useRef<HTMLButtonElement>(null);
  const oldText = useRef<HTMLSpanElement>(null);
  const nameText = useRef<HTMLSpanElement>(null);
  const [open, setOpen] = useState(false);
  const [said, setSaid] = useState("");
  const [direction, setDirection] = useState<"ltr" | "rtl">("ltr");

  function showTip(next: boolean) {
    const row = trigger.current;
    const clipped = [
      ...(row?.querySelectorAll<HTMLElement>("[data-clip]") ?? []),
    ].some(
      (text) =>
        text.textContent &&
        (!text.clientWidth || text.scrollWidth > text.clientWidth),
    );
    if (!next || !row || !(previous || clipped)) return setOpen(false);
    setDirection(getComputedStyle(row).direction === "rtl" ? "rtl" : "ltr");
    setOpen(true);
  }
  return (
    <AccordionItem
      render={
        <li className="@container/edited-file [contain-intrinsic-inline-size:20rem]" />
      }
      value={file.id ?? file.path}
      {...props}
    >
      <Tooltip.Root open={open} onOpenChange={showTip}>
        <Tooltip.Trigger
          ref={trigger}
          render={
            <AccordionTrigger
              {...level}
              aria-label={spokenEdit(file)}
              className="min-h-9 py-1.5 font-normal @max-[20rem]/edited-file:gap-2"
            />
          }
        >
          {file.busy ? (
            <Spinner
              role="presentation"
              aria-label={undefined}
              aria-hidden="true"
              className="shrink-0"
            />
          ) : (
            <FileTypeIcon path={file.path} />
          )}
          {oldName && (
            <>
              <span
                ref={oldText}
                data-clip=""
                data-slot="edited-file-old-name"
                dir="ltr"
                className="shrink-[1000000] truncate text-muted-foreground @max-[24rem]/edited-file:hidden"
                style={{ minWidth: `${Math.min(oldName.length, 8)}ch` }}
              >
                {oldName}
              </span>
              <Arrow className="-mx-2 @max-[24rem]/edited-file:hidden" />
            </>
          )}
          <span
            ref={nameText}
            data-clip=""
            dir="ltr"
            className={cn(
              "max-w-[70%] min-w-0 truncate @max-[20rem]/edited-file:min-w-[4ch]",
              file.op === "deleted" && "line-through",
            )}
          >
            {name}
          </span>
          {oldName && (
            <span
              aria-hidden="true"
              data-slot="edited-file-label"
              className={cn(
                "hidden shrink-0 rounded-sm px-1.5 @max-[24rem]/edited-file:block",
                GRAY_LABEL,
              )}
            >
              Renamed
            </span>
          )}
          {label && (
            <span
              aria-hidden="true"
              data-slot="edited-file-label"
              className={cn("shrink-0 rounded-sm px-1.5", label[1])}
            >
              {label[0]}
            </span>
          )}
          {oldDir === null ? (
            <Folder
              dir={dir}
              className={cn(
                "min-w-0 grow shrink-[1000]",
                changed && "@max-[20rem]/edited-file:hidden",
              )}
            />
          ) : (
            <span className="flex min-w-0 grow shrink-[1000] items-center gap-1 overflow-hidden">
              <Folder
                dir={oldDir || ROOT}
                className="min-w-[3ch] shrink-[100]"
              />
              <Arrow />
              <Folder dir={dir || ROOT} className="min-w-[3ch]" />
            </span>
          )}
          {file.added !== null && file.removed !== null && (
            <ChangeCounts added={file.added} removed={file.removed} />
          )}
        </Tooltip.Trigger>
        <Tooltip.Portal>
          <Tooltip.Positioner
            dir={direction}
            anchor={() =>
              oldText.current?.clientWidth ? oldText.current : nameText.current
            }
            align="start"
            sideOffset={4}
            className="z-50"
          >
            <Tooltip.Popup
              data-slot="edited-file-path"
              className={cn(
                tip,
                "max-w-[min(28rem,var(--available-width))] overflow-hidden break-all",
              )}
            >
              <FullPath file={file} tone="tooltip" />
            </Tooltip.Popup>
          </Tooltip.Positioner>
        </Tooltip.Portal>
      </Tooltip.Root>
      <AccordionContent
        hiddenUntilFound={false}
        className="p-0 [&_p:not(:last-child)]:mb-0"
      >
        <div
          data-slot="edited-file-full-path"
          className="hidden border-t text-xs break-all pointer-coarse:block"
        >
          <FullPath file={file} tone="page" />
        </div>
        <FileChanges
          file={file}
          loadDiff={loadDiff}
          renderActions={renderActions}
          colorMode={colorMode}
          onSay={setSaid}
        />
      </AccordionContent>
      <span
        data-slot="edited-file-status"
        aria-live="polite"
        className="sr-only"
      >
        {said}
      </span>
    </AccordionItem>
  );
}

function totalOf(files: readonly EditedFile[]) {
  if (files.length < 2) return null;
  let added = 0;
  let removed = 0;
  for (const file of files) {
    if (file.added === null || file.removed === null) return null;
    added += file.added;
    removed += file.removed;
  }
  return { added, removed };
}

function EditedFiles<F extends EditedFile>({
  files,
  initialCount = 3,
  loadDiff,
  renderActions,
  colorMode,
  headingLevel = 3,
  className,
  ...props
}: DiffProps<F> &
  Omit<ComponentProps<"section">, "children"> & {
    files: readonly F[];
    initialCount?: number;
    headingLevel?: 2 | 3 | 4 | 5;
  }) {
  const [all, setAll] = useState(false);
  const titleId = useId();
  const list = useRef<HTMLUListElement>(null);
  if (!files.length) return null;
  const shown = all ? files : files.slice(0, initialCount);
  const more = files.length - shown.length;
  const total = totalOf(files);
  const Heading = `h${headingLevel}` as const;
  const rowLevel = (headingLevel + 1) as 3 | 4 | 5 | 6;
  return (
    <Frame
      render={<section {...props} />}
      data-slot="edited-files"
      aria-labelledby={titleId}
      className={cn(
        "w-full min-w-0 [--frame-radius:min(calc(var(--radius)*1.6),1.375rem)]",
        className,
      )}
    >
      <FrameHeader className="@container/edited-files flex-nowrap gap-3 px-3">
        <HugeiconsIcon
          icon={FileDiffIcon}
          strokeWidth={2}
          aria-hidden="true"
          className="size-4 shrink-0 text-muted-foreground"
        />
        <FrameTitle
          id={titleId}
          render={(heading) => <Heading {...heading} />}
          className="truncate"
        >
          {files.length === 1
            ? "1 file edited"
            : `${files.length} files edited`}
        </FrameTitle>
        {total && (
          <span className="ms-auto me-9 flex shrink-0 text-sm @max-[18.5rem]/edited-files:me-8">
            <TotalCounts added={total.added} removed={total.removed} />
            <span className="sr-only">
              {`Lines added: ${total.added}, removed: ${total.removed}`}
            </span>
          </span>
        )}
      </FrameHeader>
      <Tooltip.Provider>
        <Accordion multiple render={<div />}>
          <ul ref={list}>
            {shown.map((file) => (
              <EditedFilesItem
                key={file.id ?? file.path}
                file={file}
                loadDiff={loadDiff}
                renderActions={renderActions}
                colorMode={colorMode}
                headingLevel={rowLevel}
              />
            ))}
          </ul>
        </Accordion>
      </Tooltip.Provider>
      {more > 0 && (
        <FrameFooter className="px-3">
          <Button
            variant="outline"
            size="sm"
            className="relative after:absolute after:inset-x-0 after:-inset-y-[5px]"
            onClick={() => {
              flushSync(() => setAll(true));
              list.current?.children[shown.length]
                ?.querySelector("button")
                ?.focus();
            }}
          >
            Show {more} more {more === 1 ? "file" : "files"}
          </Button>
        </FrameFooter>
      )}
    </Frame>
  );
}

export {
  ChangeCounts,
  type ColorMode,
  diffPaths,
  type EditedFile,
  type EditedFileDiff,
  EditedFiles,
  EditedFilesItem,
  type EditedFilesItemProps,
  type FileOp,
  FileTypeIcon,
  type LoadDiff,
};
