// Also needs Button: shadcn@latest add https://ui.phake.app/r/button.json
import { Button } from "#/registry/ui/button";
import { Kbd, KbdGroup } from "#/registry/ui/kbd";

export default function KbdDemo() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <KbdGroup>
          <Kbd>⌥</Kbd>
          <Kbd>⇧</Kbd>
        </KbdGroup>
        <KbdGroup>
          <Kbd variant="flat">Tab</Kbd>
          <Kbd variant="flat">Enter</Kbd>
        </KbdGroup>
      </div>
      <div className="flex flex-wrap items-center justify-center gap-6">
        <KbdGroup>
          <Kbd>G</Kbd>
          <span className="text-muted-foreground">then</span>
          <Kbd>I</Kbd>
        </KbdGroup>
        <Button variant="outline">
          Search
          <KbdGroup aria-hidden="true">
            <Kbd>⌘</Kbd>
            <Kbd>K</Kbd>
          </KbdGroup>
        </Button>
      </div>
    </>
  );
}
