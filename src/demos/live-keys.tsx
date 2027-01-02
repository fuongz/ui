// Also needs Button: shadcn@latest add https://ui.phake.app/r/button.json
import { Fragment } from "react";
import { Button } from "#/registry/ui/button";
import { Kbd, KbdGroup } from "#/registry/ui/kbd";
import { LiveKeys } from "#/registry/ui/live-keys";

const COMMANDS = [
  { name: "Find a file", chords: [["⌘", "K"]] },
  { name: "New item", chords: [["N"]] },
  { name: "Open reports", chords: [["G"], ["I"]] },
  { name: "Close", chords: [["Esc"]] },
] as const;

export default function LiveKeysDemo() {
  return (
    <>
      {/* Once in your app is enough. */}
      <LiveKeys />
      <p className="text-center text-pretty">
        Press these keys to see them go down.
      </p>
      <dl className="flex flex-wrap justify-center gap-x-6 gap-y-3">
        {COMMANDS.map(({ name, chords }) => (
          <div key={name} className="flex items-baseline gap-2">
            <dt>{name}</dt>
            <dd>
              <KbdGroup>
                {chords.map((chord, index) => (
                  <Fragment key={chord.join("+")}>
                    {index > 0 && (
                      <span className="text-muted-foreground">then</span>
                    )}
                    {chord.map((key) => (
                      <Kbd key={key}>{key}</Kbd>
                    ))}
                  </Fragment>
                ))}
              </KbdGroup>
            </dd>
          </div>
        ))}
      </dl>
      <div className="flex w-full flex-wrap items-center justify-center gap-3">
        <input
          aria-label="Type here to test keys"
          placeholder="Type here"
          className="h-9 w-full max-w-56 min-w-0 rounded-lg border border-input bg-background px-3 text-base placeholder:text-muted-foreground sm:pointer-fine:text-sm"
        />
        <Button kbd={["⌘", "↵"]}>Send</Button>
      </div>
    </>
  );
}
