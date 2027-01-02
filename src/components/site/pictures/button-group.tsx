import { t } from "#/content/en";
import { buttonVariants } from "#/registry/ui/button";
import { ButtonGroup } from "#/registry/ui/button-group";

// Three keys in one group: each goes down alone, in turn.
export function ButtonGroupPicture() {
  return (
    <ButtonGroup>
      {t.demo.buttonGroup.keys.map((name, index) => (
        <span
          key={name}
          data-slot="button"
          data-press="button"
          data-beat={index + 1}
          className={buttonVariants({ variant: "outline", size: "sm" })}
        >
          {name}
        </span>
      ))}
    </ButtonGroup>
  );
}
