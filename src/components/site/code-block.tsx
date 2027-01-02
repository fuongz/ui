import ArrowDown01Icon from "@hugeicons/core-free-icons/ArrowDown01Icon";
import {
  type CSSProperties,
  Fragment,
  type MouseEvent,
  type Ref,
  useEffect,
  useId,
  useImperativeHandle,
  useRef,
  useState,
} from "react";
import { flushSync } from "react-dom";
import { CopyButton } from "#/components/site/copy-button";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import type { Block } from "#/lib/highlighted";
import { Button } from "#/registry/ui/button";
import { Frame, FrameHeader, FramePanel } from "#/registry/ui/frame";

// A block longer than the first starts closed, showing the second.
const COLLAPSE_ABOVE = 20;
const COLLAPSED_LINES = 12;

// True when a line is wider than the block, so only those join the Tab order.
// The server renders false; the browser measures after hydration.
function useOverflowsX() {
  const ref = useRef<HTMLPreElement>(null);
  const [overflows, setOverflows] = useState(false);

  useEffect(() => {
    const box = ref.current;
    const content = box?.firstElementChild;
    if (!box || !content) return;
    // The content too: a late web font widens it and leaves the box alone.
    const observer = new ResizeObserver(() =>
      setOverflows(box.scrollWidth > box.clientWidth),
    );
    observer.observe(box);
    observer.observe(content);
    return () => observer.disconnect();
  }, []);

  return [ref, overflows] as const;
}

type CodeBlockProps = {
  block: Block;
  // Ends the buttons' names; the file name unless given.
  what?: string;
  // Inside another panel: a thin border for a box, and no line numbers.
  flat?: boolean;
};

// Keyed, so other code starts closed again and with a fresh Copy button.
export function CodeBlock(props: CodeBlockProps) {
  return <Figure key={props.block.code} {...props} />;
}

function Figure({
  block,
  what = block.label.slice(block.label.lastIndexOf("/") + 1),
  flat,
}: CodeBlockProps) {
  const { label, code, icon, diff } = block;
  const body = useRef<CodeHandle>(null);

  const header = (
    <>
      <span className="flex min-w-0 flex-1 basis-32 items-center gap-1.5 font-mono text-xs text-muted-foreground">
        <span
          aria-hidden="true"
          className="shrink-0 [&>svg]:block [&>svg]:size-3.5"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: from the icon package, at build
          dangerouslySetInnerHTML={{ __html: icon }}
        />
        <span className="min-w-0 wrap-anywhere">
          {/* A long path wraps after a slash first. */}
          {label.split(/(?<=\/)/).map((part) => (
            <Fragment key={part}>
              {part}
              <wbr />
            </Fragment>
          ))}
        </span>
      </span>
      <CopyButton
        text={code}
        what={what}
        // Beside a diff, say which of the two it takes.
        labels={diff ? { ...t.copy, action: t.copy.fixed } : undefined}
        onFail={() => body.current?.select()}
      />
    </>
  );

  if (flat)
    return (
      <figure className="scroll-mt-4 rounded-md border">
        <figcaption className="flex min-h-9 flex-wrap items-center gap-x-3 gap-y-1 border-b py-1 ps-3 pe-1">
          {header}
        </figcaption>
        <div className="pb-1.5">
          <CodeBody ref={body} block={block} what={what} numbered={false} />
        </div>
      </figure>
    );

  return (
    <Frame render={<figure />} className="scroll-mt-4">
      <FrameHeader render={<figcaption />}>{header}</FrameHeader>
      {/* The space under the code keeps a scrollbar clear of the corners. */}
      <FramePanel className="p-0 pb-1.5">
        <CodeBody ref={body} block={block} what={what} />
      </FramePanel>
    </Frame>
  );
}

export type CodeHandle = {
  // For a Copy that failed: opens the block and selects all of it.
  select: () => void;
};

// The code itself, for a panel with no padding in a `figure` or a `section`.
export function CodeBody({
  block: { label, code, html, diff },
  what,
  ref: handle,
  numbered = true,
}: {
  block: Block;
  what: string;
  numbered?: boolean;
  ref?: Ref<CodeHandle>;
}) {
  const [ref, overflows] = useOverflowsX();
  const id = useId();
  const [expanded, setExpanded] = useState(false);
  // A final newline does not make another line.
  const lines = code.replace(/\n$/, "").split("\n").length;
  const long = lines > COLLAPSE_ABOVE;
  const closed = long && !expanded;

  // Find in page and screen readers scroll a closed block to a hidden line:
  // open it, and leave that line where they put it.
  const reveal = () => {
    const by = ref.current?.scrollTop;
    if (!closed || !by) return;
    // Absolute: the browser's scroll anchoring may move the page too.
    const to = window.scrollY + by;
    flushSync(() => setExpanded(true));
    window.scrollTo(window.scrollX, to);
  };
  // The same, when that happened before the page came alive.
  useEffect(() => {
    if (ref.current?.scrollTop) setExpanded(true);
  }, [ref]);

  const toggle = ({ currentTarget }: MouseEvent<HTMLElement>) => {
    if (closed) return setExpanded(true);
    const { top } = currentTarget.getBoundingClientRect();
    flushSync(() => setExpanded(false));
    // The button stays under the reader, unless the block then starts above
    // the window.
    window.scrollBy(0, currentTarget.getBoundingClientRect().top - top);
    const frame = currentTarget.closest("figure, section");
    if (frame && frame.getBoundingClientRect().top < 0) frame.scrollIntoView();
    // In a short window that can leave the focused button below it.
    currentTarget.scrollIntoView({ block: "nearest" });
  };

  useImperativeHandle(handle, () => ({
    select() {
      // Open first: a selection nobody can see cannot be checked.
      flushSync(() => setExpanded(true));
      const content = ref.current?.firstElementChild;
      if (content) window.getSelection()?.selectAllChildren(content);
    },
  }));
  const scrollRegion = overflows
    ? { tabIndex: 0, role: "region", "aria-label": `${label} ${t.code}` }
    : {};

  return (
    <>
      <pre
        ref={ref}
        id={id}
        {...scrollRegion}
        onScroll={reveal}
        className={`code overflow-x-auto overscroll-x-contain ${closed ? "code-closed" : ""} rounded-t-[inherit] pt-3 pr-3 pb-1.5 font-mono text-xs leading-relaxed focus-visible:-outline-offset-2 sm:text-[0.8125rem] ${diff ? "code-diff" : ""} ${numbered && lines > 1 ? "code-numbered" : "pl-3"}`}
        style={
          {
            "--digits": String(lines).length,
            "--shown": COLLAPSED_LINES,
          } as CSSProperties
        }
      >
        <code
          className="highlighted block w-max min-w-full"
          // biome-ignore lint/security/noDangerouslySetInnerHtml: our own files, highlighted and escaped at build
          dangerouslySetInnerHTML={{ __html: html }}
        />
      </pre>
      {long && (
        <div className="code-more flex justify-center pt-2 pb-[3px] print:hidden">
          <Button
            variant="outline"
            size="xs"
            aria-expanded={expanded}
            aria-controls={id}
            // 28px to look at, 44px to hit.
            className="relative after:absolute after:-inset-x-px after:-inset-y-[9px]"
            onClick={toggle}
          >
            {expanded ? t.collapse.less : t.collapse.more(lines)}
            <span className="sr-only"> {t.collapse.of(what)}</span>
            <Icon
              data-icon="inline-end"
              icon={ArrowDown01Icon}
              className={`transition-[rotate] duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none ${expanded ? "rotate-180" : ""}`}
            />
          </Button>
        </div>
      )}
    </>
  );
}
