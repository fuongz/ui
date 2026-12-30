import { useRef } from "react";
import { CopyButton } from "#/components/site/copy-button";
import { t } from "#/content/en";
import type { Commands } from "#/lib/highlighted";
import { setManager, useManager } from "#/lib/package-manager";
import { MANAGERS } from "#/lib/registry";
import { Frame, FrameHeader, FramePanel } from "#/registry/ui/frame";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "#/registry/ui/tabs";

// For a ghost list on a frame's header: the pill is the page's color there,
// since the header is already gray.
export const headerPill =
  "noscript:hidden *:data-[slot=tabs-indicator]:bg-background *:data-[slot=tabs-indicator]:shadow-sm dark:*:data-[slot=tabs-indicator]:bg-foreground/8 dark:*:data-[slot=tabs-indicator]:shadow-none";

// One command, with a choice of package manager that every such block shares.
export function CommandBlock({
  commands,
  what,
}: {
  commands: Commands;
  what: string;
}) {
  const manager = useManager();
  const shown = useRef<HTMLSpanElement>(null);

  const select = () => {
    if (shown.current) window.getSelection()?.selectAllChildren(shown.current);
  };

  return (
    <Tabs
      value={manager}
      onValueChange={setManager}
      render={<Frame render={<figure />} />}
      className="block"
    >
      <FrameHeader render={<figcaption />} className="pl-1">
        <TabsList
          variant="ghost"
          activateOnFocus
          aria-label={t.item.manager}
          className={headerPill}
        >
          {MANAGERS.map((name) => (
            <TabsTrigger key={name} value={name}>
              {name}
            </TabsTrigger>
          ))}
        </TabsList>
        <CopyButton
          key={manager}
          text={commands[manager].code}
          what={what}
          onFail={select}
        />
      </FrameHeader>
      <FramePanel className="p-0 pb-1.5">
        <TabsContent
          value={manager}
          render={<pre />}
          className="code overflow-x-auto overscroll-x-contain rounded-t-[inherit] px-3 pt-3 pb-1.5 font-mono text-xs leading-relaxed focus-visible:-outline-offset-2 sm:text-[0.8125rem]"
        >
          {/* All in one cell, so the block is as wide whichever shows. */}
          <code className="highlighted grid w-max min-w-full">
            {MANAGERS.map((name) => (
              <span
                key={name}
                ref={name === manager ? shown : undefined}
                className={`col-start-1 row-start-1 ${name === manager ? "" : "invisible"}`}
                // biome-ignore lint/security/noDangerouslySetInnerHtml: our own commands, highlighted and escaped at build
                dangerouslySetInnerHTML={{ __html: commands[name].html }}
              />
            ))}
          </code>
        </TabsContent>
      </FramePanel>
    </Tabs>
  );
}
