import Search01Icon from "@hugeicons/core-free-icons/Search01Icon";
import { cn } from "cn";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { inputVariants } from "#/registry/ui/input";
import { Kbd, KbdGroup } from "#/registry/ui/kbd";

// A search field: ⌘ then K go down, and the field takes the focus ring.
export function InputGroupPicture() {
  return (
    <div
      data-act="input-group"
      data-part="input-group-field"
      className={cn(
        inputVariants(),
        "flex w-52 max-w-full items-center gap-3 pe-[7px]",
      )}
    >
      <Icon
        icon={Search01Icon}
        className="size-4 shrink-0 text-muted-foreground"
      />
      <span className="min-w-0 flex-1 truncate text-muted-foreground">
        {t.demo.inputGroup.placeholder}
      </span>
      <KbdGroup>
        {["⌘", "K"].map((name, index) => (
          <Kbd
            key={name}
            data-key=""
            data-press="flat"
            data-beat={index + 1}
            variant="flat"
          >
            {name}
          </Kbd>
        ))}
      </KbdGroup>
    </div>
  );
}
