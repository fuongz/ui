import { cn } from "cn";
import { t } from "#/content/en";
import type { CssVars } from "#/lib/theme-css";
import { Frame, FrameHeader, FramePanel } from "#/registry/ui/frame";

const columns = "grid grid-cols-2 gap-x-3 sm:grid-cols-3";

// Every token in both modes, read straight from the item's own values.
export function TokenList({ vars }: { vars: CssVars }) {
  const { light = {}, dark = {} } = vars;
  const tokens = Object.keys(light).filter((key) => key !== "radius");

  return (
    <Frame>
      <FrameHeader
        aria-hidden="true"
        className={cn("px-3 text-xs text-muted-foreground", columns)}
      >
        <span className="hidden sm:block">{t.item.token}</span>
        <span>{t.item.light}</span>
        <span>{t.item.dark}</span>
      </FrameHeader>
      <FramePanel render={<ul />} className="divide-y p-0 font-mono text-xs">
        {tokens.map((token) => (
          <li
            key={token}
            className={cn("items-center gap-y-1 px-3 py-2", columns)}
          >
            <span className="col-span-2 break-words sm:col-span-1">
              {token}
            </span>
            <Swatch mode={t.item.light} value={light[token]} />
            <Swatch mode={t.item.dark} value={dark[token]} />
          </li>
        ))}
      </FramePanel>
    </Frame>
  );
}

function Swatch({ mode, value }: { mode: string; value?: string }) {
  return (
    <span className="flex min-w-0 items-center gap-2 text-muted-foreground">
      <span
        aria-hidden="true"
        className="size-5 shrink-0 rounded-sm border border-muted-foreground/50"
        style={{ background: value }}
      />
      <span className="sr-only">{mode}: </span>
      <span className="min-w-0 wrap-anywhere">{value}</span>
    </span>
  );
}
