import Copy01Icon from "@hugeicons/core-free-icons/Copy01Icon";
import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import SentIcon from "@hugeicons/core-free-icons/SentIcon";
import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import ViewIcon from "@hugeicons/core-free-icons/ViewIcon";
import ViewOffIcon from "@hugeicons/core-free-icons/ViewOffIcon";
import { HugeiconsIcon } from "@hugeicons/react";
import { useEffect, useState } from "react";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupButton,
  InputGroupInput,
  InputGroupText,
  InputGroupTextarea,
} from "#/registry/ui/input-group";
import { Kbd, KbdGroup } from "#/registry/ui/kbd";

const SIZES = ["xs", "sm", "default", "lg"] as const;
const LINK = "https://example.com/invite/7Q2";

export default function InputGroupDemo() {
  const [shown, setShown] = useState(false);
  const [copied, setCopied] = useState<string>();

  useEffect(() => {
    if (!copied) return;
    const timer = setTimeout(setCopied, 2000, undefined);
    return () => clearTimeout(timer);
  }, [copied]);

  const copy = (what: string, text: string) =>
    navigator.clipboard?.writeText(text).then(
      () => setCopied(what),
      () => {},
    );

  return (
    <div className="flex w-full max-w-sm flex-col gap-4">
      <InputGroup>
        <InputGroupInput aria-label="Search" placeholder="Search…" />
        <InputGroupAddon>
          <HugeiconsIcon icon={Search01Icon} strokeWidth={2} />
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <KbdGroup>
            <Kbd variant="flat">⌘</Kbd>
            <Kbd variant="flat">K</Kbd>
          </KbdGroup>
        </InputGroupAddon>
      </InputGroup>

      {SIZES.map((size) => (
        <InputGroup key={size} size={size}>
          <InputGroupInput
            type={shown ? "text" : "password"}
            aria-label={`Password, size ${size}`}
            defaultValue="correct horse"
          />
          <InputGroupAddon align="inline-end">
            <InputGroupButton
              size="icon"
              aria-label="Show password"
              aria-pressed={shown}
              onClick={() => setShown(!shown)}
            >
              <HugeiconsIcon
                icon={shown ? ViewOffIcon : ViewIcon}
                strokeWidth={2}
              />
            </InputGroupButton>
            <InputGroupButton
              size="icon"
              aria-label="Copy password"
              onClick={() => copy(size, "correct horse")}
            >
              <HugeiconsIcon
                icon={copied === size ? Tick02Icon : Copy01Icon}
                strokeWidth={2}
              />
            </InputGroupButton>
          </InputGroupAddon>
        </InputGroup>
      ))}

      <InputGroup>
        <InputGroupInput aria-label="Invite link" readOnly value={LINK} />
        <InputGroupAddon align="inline-end">
          <InputGroupButton onClick={() => copy("link", LINK)}>
            {copied === "link" && (
              <HugeiconsIcon icon={Tick02Icon} strokeWidth={2} />
            )}
            {copied === "link" ? "Copied" : "Copy"}
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput
          aria-label="Price"
          aria-describedby="input-group-demo-currency"
          inputMode="decimal"
          placeholder="0"
        />
        <InputGroupAddon>
          <InputGroupText>$</InputGroupText>
        </InputGroupAddon>
        <InputGroupAddon align="inline-end">
          <InputGroupText id="input-group-demo-currency">USD</InputGroupText>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupTextarea
          aria-label="Message"
          placeholder="Write a message…"
        />
        <InputGroupAddon align="block-end">
          <InputGroupText>Supports Markdown</InputGroupText>
          <InputGroupButton size="icon" aria-label="Send" className="ms-auto">
            <HugeiconsIcon icon={SentIcon} strokeWidth={2} />
          </InputGroupButton>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput
          aria-label="Username"
          aria-invalid="true"
          aria-describedby="input-group-demo-taken"
          defaultValue="ada"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText id="input-group-demo-taken">Taken</InputGroupText>
        </InputGroupAddon>
      </InputGroup>

      <InputGroup>
        <InputGroupInput
          aria-label="Domain"
          aria-describedby="input-group-demo-ending"
          disabled
          placeholder="example"
        />
        <InputGroupAddon align="inline-end">
          <InputGroupText id="input-group-demo-ending">.com</InputGroupText>
        </InputGroupAddon>
      </InputGroup>
      <span role="status" className="sr-only">
        {copied ? "Copied" : ""}
      </span>
    </div>
  );
}
