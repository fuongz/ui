import BrowserIcon from "@hugeicons/core-free-icons/BrowserIcon";
import SourceCodeIcon from "@hugeicons/core-free-icons/SourceCodeIcon";
import { type ReactNode, useId, useRef, useState } from "react";
import { CodeBody, type CodeHandle } from "#/components/site/code-block";
import { headerPill } from "#/components/site/command-block";
import { CopyButton } from "#/components/site/copy-button";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import type { Block } from "#/lib/highlighted";
import { Button } from "#/registry/ui/button";
import { Frame, FrameHeader, FramePanel } from "#/registry/ui/frame";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/registry/ui/tabs";

// The demo in its frame, and the code it runs.
export function Preview({
  id,
  title,
  name,
  code,
  pausable,
  children,
}: {
  id: string;
  title: string;
  // Pairs the frame with the home page's card, see lib/page-change.ts.
  name: string;
  code: Block;
  // Endless motion needs a way to stop it (WCAG 2.2.2).
  pausable?: boolean;
  children: ReactNode;
}) {
  const heading = useId();
  const [view, setView] = useState("preview");
  const [paused, setPaused] = useState(false);
  const body = useRef<CodeHandle>(null);

  return (
    // At least 12rem: the contents list needs 11rem between sections.
    <Frame
      render={<section />}
      id={id}
      data-frame={name}
      tabIndex={-1}
      aria-labelledby={heading}
      className="flex min-h-48 scroll-mt-4 flex-col"
    >
      <Tabs value={view} onValueChange={setView} className="flex-1 gap-0">
        <FrameHeader className="pl-1">
          {/* Seen only without scripts, where there are no tabs. */}
          <h2
            id={heading}
            className="sr-only noscript:not-sr-only noscript:ps-2 noscript:text-sm noscript:font-medium"
          >
            {title}
          </h2>
          <TabsList
            variant="ghost"
            activateOnFocus
            aria-label={t.item.view}
            className={headerPill}
          >
            <TabsTrigger value="preview">
              <Icon icon={BrowserIcon} data-icon="inline-start" />
              {t.item.preview}
            </TabsTrigger>
            <TabsTrigger value="code">
              <Icon icon={SourceCodeIcon} data-icon="inline-start" />
              {t.item.code}
            </TabsTrigger>
          </TabsList>
          {view === "code" ? (
            <CopyButton
              text={code.code}
              what={t.copy.preview}
              onFail={() => body.current?.select()}
            />
          ) : (
            pausable && (
              <Button
                variant="outline"
                size="xs"
                // 28px to look at, 44px to hit.
                className="relative ms-auto after:absolute after:-inset-x-px after:-inset-y-[9px]"
                onClick={() => setPaused(!paused)}
              >
                {paused ? t.demo.motion.play : t.demo.motion.pause}
              </Button>
            )
          )}
        </FrameHeader>
        <FramePanel className="flex flex-1 flex-col p-0">
          {/* Stays mounted, so the demo keeps its state. */}
          <TabsContent
            value="preview"
            keepMounted
            className={`flex flex-col items-center justify-center gap-5 px-[min(0.5rem,2vw)] rounded-[inherit] py-8 ${paused ? "**:[animation-play-state:paused]!" : ""}`}
          >
            {children}
          </TabsContent>
          <TabsContent value="code" className="rounded-[inherit] pb-1.5">
            <CodeBody ref={body} block={code} what={t.copy.preview} />
          </TabsContent>
        </FramePanel>
      </Tabs>
    </Frame>
  );
}
