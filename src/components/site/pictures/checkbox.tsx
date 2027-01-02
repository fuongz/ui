import Tick02Icon from "@hugeicons/core-free-icons/Tick02Icon";
import { Icon } from "#/components/site/icon";
import { t } from "#/content/en";
import { checkboxVariants } from "#/registry/ui/checkbox";

// Not the component, which takes the focus: its classes and state attributes,
// so the picture looks as the component does.
function Box({ checked, part }: { checked?: boolean; part?: string }) {
  return (
    <span
      data-part={part}
      data-checked={checked ? "" : undefined}
      className={checkboxVariants()}
    >
      {checked && <Icon icon={Tick02Icon} className="size-3.5" />}
    </span>
  );
}

export function CheckboxPicture() {
  const [first, ...rest] = t.demo.checkbox.rows;
  return (
    <div className="flex w-36 max-w-full flex-col gap-3 text-sm">
      <span className="flex items-center gap-3">
        <Box checked />
        {first}
      </span>
      {rest.map((row, index) => (
        <span
          key={row}
          data-act={`checkbox-${index + 2}`}
          className="flex items-center gap-3"
        >
          <span className="relative flex">
            <Box part="checkbox-off" />
            <span data-part="checkbox-on" className="absolute inset-0 flex">
              <Box checked />
            </span>
          </span>
          {row}
        </span>
      ))}
    </div>
  );
}
