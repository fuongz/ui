import AlertCircleIcon from "@hugeicons/core-free-icons/AlertCircleIcon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import { useNavigate, useRouter } from "@tanstack/react-router";
import { type RefObject, useEffect, useRef, useState } from "react";
import { Icon } from "#/components/site/icon";
import { Notice } from "#/components/site/notice";
import { t } from "#/content/en";
import { fixes } from "#/content/fixes";
import { REPOSITORY_URL } from "#/lib/github";
import { useManager } from "#/lib/package-manager";
import { addCommand, components, getItem } from "#/lib/registry";
import { MODES, setMode, useMode } from "#/lib/theme";
import {
  Command,
  CommandBar,
  CommandDescription,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandHint,
  CommandInput,
  CommandItem,
  CommandItemText,
  CommandList,
} from "#/registry/ui/command-palette";

export type SearchPaletteProps = {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  // What was typed before the palette was here.
  arrive: () => string;
  // A field already stands in its place: fading in from nothing would blink.
  atOnce: boolean;
  // What had focus when it was asked for.
  from: RefObject<HTMLElement | null>;
  modifier: string;
};

type Said = {
  message: string;
  // Only said to a screen reader when the change is plain to see.
  shown?: boolean;
  // The command to copy by hand.
  failed?: string;
};

const text = t.search;

const problems = Object.entries(fixes).flatMap(([name, list]) => {
  const item = getItem(name)?.title ?? name;
  return list.map((fix) => ({ ...fix, name, item }));
});

const write = async (command: string): Promise<Said> => {
  try {
    await navigator.clipboard.writeText(command);
    return { message: t.copy.doneMessage(t.copy.command), shown: true };
  } catch {
    return { message: text.copyFailed, shown: true, failed: command };
  }
};

// The field takes focus, and what was typed while it was on its way.
function take(field: HTMLInputElement, typed: string) {
  field.focus();
  if (!typed) return;
  // Past React's own setter, so that its onChange hears of it.
  Object.getOwnPropertyDescriptor(
    HTMLInputElement.prototype,
    "value",
  )?.set?.call(field, typed);
  field.dispatchEvent(new Event("input", { bubbles: true }));
}

export function SearchPalette({
  open,
  onOpenChange,
  arrive,
  atOnce,
  from,
  modifier,
}: SearchPaletteProps) {
  const navigate = useNavigate();
  const router = useRouter();
  const manager = useManager();
  const mode = useMode();
  const [said, setSaid] = useState<Said>();
  const [typed, setTyped] = useState("");
  const command = useRef<HTMLElement>(null);
  // Run once the palette is gone: a page change never pictures it.
  const next = useRef<{ run: () => void; leaves: boolean }>(null);

  // Made once: a new function on each render would take focus back each time.
  const [attach] = useState(() => (node: HTMLDivElement | null) => {
    if (!node) return;
    // After this render, and before the next key press.
    queueMicrotask(() => {
      const field = node.querySelector("input");
      if (field) take(field, arrive());
    });
  });

  // Back or Forward under an open palette: it belongs to the page left.
  useEffect(
    () =>
      router.subscribe("onBeforeNavigate", ({ pathChanged }) => {
        if (pathChanged) onOpenChange(false);
      }),
    [router, onOpenChange],
  );

  useEffect(() => {
    if (open) {
      next.current = null;
      setSaid(undefined);
      setTyped("");
    }
  }, [open]);

  useEffect(() => {
    if (said?.failed && command.current)
      window.getSelection()?.selectAllChildren(command.current);
    // A failure stays: it says what to do instead.
    if (!said || said.failed) return;
    const timer = setTimeout(() => setSaid(undefined), 2000);
    return () => clearTimeout(timer);
  }, [said]);

  const close = (run: () => void, leaves = false) => {
    next.current = { run, leaves };
    onOpenChange(false);
  };

  const go = (
    to: "/" | "/installation" | "/items/$name",
    name?: string,
    hash?: string,
  ) => {
    const options = { to, params: name ? { name } : undefined, hash };
    const leaves =
      router.buildLocation(options).pathname !== router.state.location.pathname;
    close(async () => {
      await navigate(options);
      // The router says nothing when the hash is already there.
      if (hash && !leaves) window.dispatchEvent(new Event("hashchange"));
    }, leaves);
  };

  const closed = () => {
    const then = next.current;
    next.current = null;
    // After the dialog has given focus back, or failed to.
    setTimeout(() => {
      // A new page takes focus itself, as after a link.
      if (!then?.leaves && document.activeElement === document.body)
        from.current?.focus({ preventScroll: true });
      then?.run();
    });
  };

  const copy = (name: string) => {
    // Written now, while the press still allows it; reported once closed.
    const result = write(addCommand(name, manager));
    close(() => void result.then(setSaid));
  };

  const dismiss = () => {
    setSaid(undefined);
    from.current?.focus();
  };

  const pages = [
    { value: text.home, open: () => go("/") },
    { value: t.nav.installation, open: () => go("/installation") },
    {
      value: t.nav.theme,
      keywords: text.themeWords,
      open: () => go("/items/$name", "phake-theme"),
    },
  ];

  return (
    <>
      <CommandDialog
        open={open}
        onOpenChange={onOpenChange}
        onOpenChangeComplete={(open) => {
          if (!open) closed();
        }}
        title={text.name}
        description={text.description}
        closeLabel={text.close}
        className={atOnce ? "data-starting-style:opacity-100" : undefined}
      >
        <Command ref={attach}>
          <CommandInput
            onValueChange={setTyped}
            placeholder={text.placeholder}
            actionsPlaceholder={text.actionsPlaceholder}
            backLabel={text.back}
            shortcut={[modifier, "K"]}
          />
          <CommandList
            label={text.results}
            actionsDescription={text.hasActions}
          >
            <CommandEmpty>{text.empty}</CommandEmpty>
            <CommandGroup heading={t.home.components}>
              {components.map((item) => {
                const title = item.title ?? item.name;
                return (
                  <CommandItem
                    key={item.name}
                    value={title}
                    keywords={[item.name, item.description ?? ""]}
                    verb={text.open}
                    onSelect={() => go("/items/$name", item.name)}
                    actions={
                      <>
                        <CommandItem
                          value={text.open}
                          verb={text.open}
                          onSelect={() => go("/items/$name", item.name)}
                        >
                          {text.open}
                        </CommandItem>
                        <CommandItem
                          value={text.copy}
                          verb={t.copy.action}
                          onSelect={() => copy(item.name)}
                        >
                          {text.copy}
                          <CommandHint>{manager}</CommandHint>
                        </CommandItem>
                      </>
                    }
                  >
                    <CommandItemText>
                      {title}
                      <CommandDescription>
                        {item.description}
                      </CommandDescription>
                    </CommandItemText>
                  </CommandItem>
                );
              })}
            </CommandGroup>
            {/* Only once something is typed: unasked, they are in the way. */}
            {typed.trim() && (
              <CommandGroup heading={t.item.troubleshooting}>
                {problems.map(({ id, name, item, title, about }) => (
                  <CommandItem
                    key={`${name} ${id}`}
                    value={`${title} ${item}`}
                    keywords={[name, about.replaceAll("`", "")]}
                    verb={text.open}
                    onSelect={() => go("/items/$name", name, id)}
                  >
                    <CommandItemText>
                      {title}
                      <CommandDescription>{item}</CommandDescription>
                    </CommandItemText>
                  </CommandItem>
                ))}
              </CommandGroup>
            )}
            <CommandGroup heading={text.pages}>
              {pages.map((page) => (
                <CommandItem
                  key={page.value}
                  value={page.value}
                  keywords={page.keywords}
                  verb={text.open}
                  onSelect={page.open}
                >
                  {page.value}
                </CommandItem>
              ))}
            </CommandGroup>
            <CommandGroup heading={text.settings}>
              {MODES.map((choice) => (
                <CommandItem
                  key={choice}
                  value={text.theme[choice]}
                  verb={text.use}
                  onSelect={() => {
                    setMode(choice);
                    close(() =>
                      setSaid({ message: t.themeToggle.label(choice) }),
                    );
                  }}
                >
                  {text.theme[choice]}
                  {choice === mode && <CommandHint>{text.current}</CommandHint>}
                </CommandItem>
              ))}
              <CommandItem
                value={t.github.name}
                keywords={text.githubWords}
                verb={text.open}
                onSelect={() =>
                  close(() => window.location.assign(REPOSITORY_URL), true)
                }
              >
                {t.github.name}
              </CommandItem>
            </CommandGroup>
          </CommandList>
          <CommandBar actionsLabel={text.actions} />
        </Command>
      </CommandDialog>
      <span aria-live="polite" className="sr-only">
        {said?.message}
      </span>
      {said?.shown && (
        <Notice onClose={said.failed ? dismiss : undefined}>
          <Icon
            icon={said.failed ? AlertCircleIcon : Tick02Icon}
            className="mt-0.5 size-4 shrink-0"
          />
          <span className="min-w-0 wrap-anywhere">
            {/* Said by the live region above. */}
            <span aria-hidden="true">{said.message}</span>
            {said.failed && (
              <code ref={command} className="mt-2 block font-mono text-xs">
                {said.failed}
              </code>
            )}
          </span>
        </Notice>
      )}
    </>
  );
}
